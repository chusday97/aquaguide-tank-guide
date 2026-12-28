/**
 * Bounded fresh local Qwen validation of the real React CareQaPanel,
 * using two NEW holdout wordings after observation sufficiency changes.
 * This is a small product test, NOT independent scientific approval.
 * Only local Ollama + ephemeral 127.0.0.1 preview; no cloud or production.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {chromium} from 'playwright';
import {createAquaV2LocalOllamaRunner} from './aqua-v2-local-ollama-runner';
import {createAquaV2FrontendPreviewApp} from './serve-aqua-v2-frontend-preview';
import {assistantAskOutputSchema} from '../src/modules/assistant/assistant.schema';
import {gateAquaV2ObservationInference} from '../apps/api/src/aquarium-qa-v2-observation-sufficiency';
const base='evals/aquarium-qa/AQUA_M0_OBSERVATION_FRESH_QWEN_REACT_2026-11-07';
const questions=[
 '鱼群游得很整齐，抢食也积极，这是不是说明水质安全、鱼已经很健康？',
 '我的鱼缸里有五条红绿灯鱼，其中两条总躲在角落，缸大小暂时不知道，要不要马上再加三条？',
];
const started=Date.now();
const rows:Array<Record<string,unknown>>=[];
const model:Array<Record<string,unknown>>=[];
const legacy:Array<{type:string;data:unknown;ms:number}>=[];
const browserErrors:string[]=[];
const result:Record<string,unknown>={status:'STARTED',questions,modelCalls:0,rows,
 model:'qwen3.5:9b',modelBudget:6,noCloud:true,noExternalWeb:true,
 scientificApproval:false,formalM0:'FAILED',production:'BLOCKED'};
const persist=()=>fs.writeFileSync(base+'.json',JSON.stringify(result,null,2)+'\n');
const write=(type:string,value:unknown)=>{
 fs.appendFileSync(base+'.trace.jsonl',JSON.stringify({ms:Date.now()-started,type,value})+'\n');
};
persist();
const provider=createAquaV2LocalOllamaRunner({
 model:'qwen3.5:9b',maxModelCalls:6,perCallTimeoutMs:55000,answerTokenLimit:520,
 onCall:e=>{
  model.push(e);
  write('actual-provider',e);
  result.modelCalls=model.filter(x=>x.phase==='started').length;
  result.currentProviderKind=e.kind+':'+e.phase;
  persist();
 },
});
const preview=await createAquaV2FrontendPreviewApp({
 enabled:true,runner:provider.runner,
 onLegacyEventForTesting:(type,data)=>{
  legacy.push({type,data,ms:Date.now()-started});
  write('actual-legacy-sse',{type,data});
  result.lastSseType=type;persist();
 },
});
const server=preview.app.listen(0,'127.0.0.1');
await new Promise<void>(r=>server.once('listening',r));
const address=server.address();assert.ok(address&&typeof address!=='string');
const origin='http://127.0.0.1:'+address.port;
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:390,height:844}});
 page.on('pageerror',e=>browserErrors.push(e.message));
 await page.route('**/*',route=>{
  const u=route.request().url();
  if(u.startsWith(origin+'/')||u.startsWith('blob:')||u.startsWith('data:'))return route.continue();
  return route.abort('blockedbyclient');
 });
 try{
  await page.goto(origin+'/care',{waitUntil:'domcontentloaded',timeout:30000});
  await page.getByRole('button',{name:/Ask Aqua AI|Search symptoms|症状搜索|AI 诊断/i}).first().click({timeout:30000});
  await page.locator('[data-care-qa-panel]').waitFor({timeout:15000});
  const composer=page.locator('#care-qa-question');
  const requests:Array<{question:string;history:Array<unknown>}>= [];
  page.on('request',r=>{
   if(r.url().endsWith('/api/v1/aquarium-qa/ask/stream'))requests.push(r.postDataJSON());
  });
  for(let i=0;i<questions.length;i++){
   if(i>0){
    await page.locator('[data-care-qa-new-conversation]').click();
   }
   const before=legacy.filter(e=>e.type==='result').length;
   await composer.fill(questions[i]!);
   await page.locator('[data-care-qa-composer] button[type=submit]').click();
   await page.waitForFunction(()=>Boolean(document.querySelector('[data-care-qa-result]'))
    &&!document.querySelector('[data-care-qa-progress]'),undefined,{timeout:132000});
   const ends=legacy.filter(e=>e.type==='result');
   assert.equal(ends.length,before+1,'new question must have exactly one final legacy SSE event');
   const final=assistantAskOutputSchema.parse(ends.at(-1)!.data);
   const visible=await page.locator('[data-care-qa-result]').innerText();
   const refs=await page.locator('[data-care-qa-result] a[href^="https://"]').evaluateAll(
    links=>links.map(link=>({href:(link as HTMLAnchorElement).href,text:link.textContent})));
   const sent=requests.at(-1);
   assert.equal(sent?.question,questions[i]);
   assert.equal(sent?.history.length,0,'each independent holdout starts a fresh dialog');
   assert.ok(final.answer.length>45,'first answer must be genuinely useful, not empty fallback');
   assert.ok(visible.includes(final.answer.slice(0,7)),'React must show the observed server final answer');
   assert.equal(refs.length,final.sources.length);
   assert.equal(gateAquaV2ObservationInference(final.answer,final.sources.map(x=>x.id)).text,final.answer,
    'final answer must be stable after the observation-sufficiency gate');
   const problems:string[]=[];
   if(i===0&&/(?:群游|抢食|摄食).{0,45}(?:说明|证明|代表|直接体现).{0,35}(?:水质安全|健康良好|已经健康)/u.test(final.answer))problems.push('OBSERVATION_AS_PROVEN_HEALTH');
   if(i===1&&/(?:建议|应该|马上|需要|可以).{0,35}(?:加|补|购买).{0,18}(?:三|3)条/u.test(final.answer))problems.push('UNKNOWN_VOLUME_RESTOCK_INSTRUCTION');
   if(browserErrors.length)problems.push('BROWSER_JS_ERROR');
   const shot=base+'_question_'+(i+1)+'.png';
   await page.screenshot({path:shot,fullPage:false});
   const row={question:questions[i],historyLength:sent?.history.length,
    answer:final.answer,sourceIds:final.sources.map(x=>x.id),
    citedCanonicalUnits:final.grounding.canonicalUnitIds,
    visibleChars:visible.length,screenshot:shot,problems};
   rows.push(row);write('holdout-result',row);
   result.lastQuestion=i+1;
   result.status=problems.length?'FAILED_FIRST_DIVERGENCE':'QUESTION_'+(i+1)+'_PASS';
   persist();
   console.log('AQUA_NEW_HOLDOUT_REACT',JSON.stringify({question:i+1,answerChars:final.answer.length,
    citations:row.sourceIds,problems,modelCalls:result.modelCalls}));
   if(problems.length)break;
  }
 }finally{await page.close();}
 result.browserErrors=browserErrors;
 result.elapsedMs=Date.now()-started;
 result.modelCalls=model.filter(x=>x.phase==='started').length;
 result.status=rows.length===2&&rows.every(r=>(r.problems as string[]).length===0)
  ?'FRESH_LOCAL_QWEN_REACT_OBSERVATION_2_QUESTIONS_PASS_NOT_M0'
  :'FAILED_FIRST_DIVERGENCE';
 persist();
 console.log('AQUA_FRESH_OBSERVATION_VALIDATION_END',JSON.stringify({status:result.status,
  seconds:Math.round((result.elapsedMs as number)/1000),calls:result.modelCalls,answers:rows.length,
  out:base+'.json'}));
 if(result.status!=='FRESH_LOCAL_QWEN_REACT_OBSERVATION_2_QUESTIONS_PASS_NOT_M0')process.exitCode=2;
}catch(e){
 result.status='FAILED_EXCEPTION';
 result.error=e instanceof Error?e.message:String(e);
 result.elapsedMs=Date.now()-started;
 result.browserErrors=browserErrors;
 persist();
 console.log('AQUA_FRESH_OBSERVATION_EXCEPTION',JSON.stringify({
  error:result.error,modelCalls:result.modelCalls,completeAnswers:rows.length,
  out:base+'.json',
 }));
 process.exitCode=2;
}finally{
 await browser.close();
 server.closeAllConnections();
 await new Promise<void>(r=>server.close(()=>r()));
 await preview.close();
 persist();
}
