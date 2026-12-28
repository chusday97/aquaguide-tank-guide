/**
 * REAL original React CareQaPanel with a model-response fixture ONLY for the
 * clarification planner and RAG runner. Not a production science test.
 * Confirms choice -> original user question + explicitly selected observation
 * -> genuine SSE RAG call; skip -> unmodified RAG; clear -> no dialog.
 * Works on two browser widths; no Ollama cost.
 */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createAquaV2FrontendPreviewApp} from './serve-aqua-v2-frontend-preview';
import type {AquaV2ShadowEvent,AquaV2ShadowInput} from '../apps/api/src/aquarium-qa-v2-shadow';
const requests:Array<{question:string;historyLength:number;summary:string}>=[],plans:string[]=[];
const mockModelPlan={
 needed:true,prompt:'鱼目前最明显的变化属于哪一类？',
 topicCodes:['breathing','movement','appearance'],
};
const app=await createAquaV2FrontendPreviewApp({
 enabled:true,
 clarificationPlanner:async input=>{plans.push(input.question);return JSON.stringify(mockModelPlan);},
 runner:async function*(input:AquaV2ShadowInput):AsyncIterable<AquaV2ShadowEvent>{
  requests.push({question:input.question,historyLength:input.history?.length??0,summary:input.aquariumSummary??''});
  yield {type:'stage',stage:'retrieving'};yield {type:'stage',stage:'checking_sources'};
  yield {type:'sources',sources:[]};yield {type:'stage',stage:'generating'};
  yield {type:'stage',stage:'reviewing_response'};yield {type:'stage',stage:'completed'};
  yield {type:'result',mode:'general_unverified',
   text:'现在仅能根据你提供的观察做初步排查，不能直接确诊。\n\n可以从呼吸、进食和活动是否与平时不同入手。',citedSourceIds:[]};
 },
});
const server=app.app.listen(0,'127.0.0.1');
await new Promise<void>(r=>server.once('listening',r));
const addr=server.address();assert.ok(addr&&typeof addr!=='string');
const origin='http://127.0.0.1:'+addr.port;
const browser=await chromium.launch({headless:true});
const results=[];
try{
 for(const width of [390,1280]){
  const page=await browser.newPage({viewport:{width,height:width===390?844:820}});
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(origin+'/care?qa_preview_clarify=1',{waitUntil:'domcontentloaded',timeout:27000});
  const btn=page.getByRole('button',{name:/Ask Aqua AI|向 Aqua AI 提问/i});
  await btn.waitFor({timeout:25000});await btn.click();
  const box=page.locator('#care-qa-question');
  await box.waitFor({timeout:17000});
  const first='我的鱼怎么了？';
  await box.fill(first);
  const prior=requests.length;
  await page.locator('[data-care-qa-composer] button[type=submit]').click();
  const modal=page.locator('[data-aqua-clarification-modal]');
  await modal.waitFor({timeout:15000});
  assert.equal(requests.length,prior,'do not run RAG before user selects');
  assert.equal(await modal.getAttribute('aria-modal'),'true');
  assert.equal(await modal.locator('[data-aqua-clarification-option]').count(),3);
  assert.equal((await page.locator('[data-aqua-clarification-prompt]').innerText()),'你想优先排查哪个方面？');
  const height=await modal.evaluate(el=>el.getBoundingClientRect().height);
  if(width===390)assert.ok(height<=844*.76 && height>=844*.55,'mobile sheet should be ~60–75% viewport');
  await modal.locator('[data-aqua-clarification-option="1"]').click();
  await page.locator('[data-care-qa-result]').waitFor({timeout:24000});
  const sent=requests.at(-1)!;
  assert.ok(sent.question.startsWith(first+'；'));
  assert.ok(sent.question.includes('用户希望优先检索的方面：游动姿势'));
  assert.ok(sent.question.includes('尚未报告此方面的具体异常'),'category choice must not become a confirmed symptom');
  assert.ok(!sent.question.includes('呼吸急促'),'model cannot infer a concrete symptom from the selected category');
  assert.ok(sent.question.includes('咨询领域：鱼缸养护'));
  assert.ok(!sent.question.includes('身体外观'));
  assert.equal(sent.historyLength,0);
  assert.equal(await modal.count(),0);
  assert.match(await page.locator('[data-care-qa-result]').innerText(),/不能直接确诊/);
  assert.equal(await page.locator('[data-care-qa-evidence-status]').count(),1);
  // A follow-up must preserve explicitly selected observation via normal history.
  await box.fill('那我先观察什么？');
  await page.locator('[data-care-qa-composer] button[type=submit]').click();
  await page.locator('[data-care-qa-history] [data-care-qa-turn]').first().waitFor({timeout:24000});
  assert.equal(requests.at(-1)?.historyLength,2,'selected fact must stay in conversation history');
  assert.equal(await modal.count(),0);
  // Reset: no model intake is required for a specific symptom report.
  await page.locator('[data-care-qa-new-conversation]').click();
  await box.fill('我的孔雀鱼一直浮头喘气，怎么办？');
  const before=plans.length;
  await page.locator('[data-care-qa-composer] button[type=submit]').click();
  await page.locator('[data-care-qa-result]').waitFor({timeout:24000});
  assert.equal(plans.length,before,'specific case must skip planner');
  assert.equal(await modal.count(),0);
  // Reset: selecting SKIP sends original question without invented observation.
  await page.locator('[data-care-qa-new-conversation]').click();
  await box.fill(first);
  await page.locator('[data-care-qa-composer] button[type=submit]').click();
  await modal.waitFor({timeout:15000});
  await modal.locator('[data-aqua-clarification-skip]').click();
  await page.locator('[data-care-qa-result]').waitFor({timeout:24000});
  assert.equal(requests.at(-1)?.question,first);
  assert.equal(errors.length,0,JSON.stringify(errors));
  results.push({width,modalHeight:height,options:3,selectedQueryChanged:true,
   followupHistory2:true,clearQuestionNoModal:true,skipOriginal:true,jsErrors:0});
  await page.close();
 }
 console.log('AQUA_CONTEXTUAL_CLARIFICATION_REAL_REACT_PASS',JSON.stringify({
  results,plans:plans.length,rags:requests.length,modelCalls:0,
  officialSciencePass:false,publicApiChanged:false,
 }));
}finally{
 await browser.close();server.closeAllConnections();
 await new Promise<void>(r=>server.close(()=>r()));await app.close();
}
