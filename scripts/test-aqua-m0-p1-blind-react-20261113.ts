/** Aqua P1 cold blind-topic real user browser acceptance.
 * No question-specific expected answer or prewritten case repair.
 * The questions are new categories for this run, not the historical four.
 * Isolated Vite/3136 only, never edits/restarts the user's 3135.
 */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createAquaV2FrontendPreviewApp} from './serve-aqua-v2-frontend-preview';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {assessAquaQuestionAnswerFocus} from './aqua-rag-m0-answer-focus';

process.env.DISABLE_HMR='true';
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
process.env.AQUA_M0_GROUNDED_NATURAL_WRITER_PILOT='1';
process.env.AQUA_M0_FOCUS_COVERAGE_PILOT='1';
process.env.AQUA_M0_QUESTION_FOCUS_PILOT='1';
const port=3136,traces:any[]=[],results:any[]=[];
const contentIssues:string[]=[];
const app=await createAquaV2FrontendPreviewApp({
 enabled:true,withVite:true,
 runner:createAquaM0TypedRunner({onTrace:e=>{
  if(['qwen_model_call_timing','source_gap_singlepass','source_first_grounded_natural_writer','qwen_model_error'].includes(e.stage))
   traces.push(e);
 }}),
 maxPreviewRequests:12,
});
const server=app.app.listen(port,'127.0.0.1');
const browser=await chromium.launch({headless:true});
try{
 const context=await browser.newContext({
  viewport:{width:390,height:844},locale:'zh-CN'});
 const page=await context.newPage();
 const appErrors:string[]=[],networkErrors:string[]=[];
 page.on('pageerror',e=>appErrors.push(e.message));
 page.on('requestfailed',r=>{
  if(r.url().includes('/api/v1/aquarium-qa/ask/stream'))
   networkErrors.push(r.failure()?.errorText??'request_failed');
 });
 await page.route('**/*',route=>{
  const u=route.request().url();
  if(u==='http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream')
   return route.continue({url:'http://127.0.0.1:3136/api/v1/aquarium-qa/ask/stream'});
  if(/^http:\/\/(?:127\.0\.0\.1|localhost):(?:3000|3136|3135)\//u.test(u)
    ||u.startsWith('data:')||u.startsWith('blob:'))return route.continue();
  return route.abort('blockedbyclient');
 });
 await page.goto('http://127.0.0.1:3136/care?focus=ask',
  {waitUntil:'domcontentloaded',timeout:40000});
 if(!await page.locator('[data-care-qa-panel]').count())
  await page.getByRole('button',{name:/Ask Aqua AI|症状搜索|AI 诊断/i}).first().click({timeout:16000});
 await page.locator('[data-care-qa-panel]').waitFor({timeout:20000});
 const ask=async(category:string,question:string,expectedTurns:number)=>{
  const start=Date.now(),before=traces.length;
  await page.locator('#care-qa-question').fill(question);
  const req=page.waitForRequest(x=>x.url().includes('/api/v1/aquarium-qa/ask/stream')
   &&x.method()==='POST',{timeout:65000});
  const res=page.waitForResponse(x=>x.url().includes('/api/v1/aquarium-qa/ask/stream')
   &&x.request().method()==='POST',{timeout:65000});
  await page.locator('[data-care-qa-composer] button[type=submit]').click();
  const request=await req,response=await res;
  await page.waitForFunction((turns:number)=>
   document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length===turns
   &&!document.querySelector('[data-care-qa-progress]'),expectedTurns,
   {timeout:65000});
  const answer=await page.locator('[data-care-qa-result]').last().innerText();
  const links=await page.locator('[data-care-qa-result]').last()
   .locator('[data-care-qa-cited-sources] a').evaluateAll(
    anchors=>anchors.map(a=>a.getAttribute('href')));
  const extracted=traces.slice(before);
  const qwenCalls=extracted.filter(x=>x.stage==='qwen_model_call_timing').length;
  const tierAudit=extracted.filter(x=>x.stage==='source_gap_singlepass')
   .map(x=>x.detail?.claimTiers??null);
  const row={category,question,ms:Date.now()-start,
   http:response.status(),historyCount:request.postDataJSON()?.history?.length??null,
   modelCalls:qwenCalls,sourceLinks:links,tierAudit,
   textLength:answer.length,answer:answer.slice(0,1300),
   showedMeaningfulAnswer:!/(?:回答未覆盖你的全部问题|无法提供回答|未能生成|请重试)/u.test(answer),
  };
  results.push(row);
  console.log('AQUA_P1_BLIND_REACT',JSON.stringify(row));
  // Content gates complement transport: HTTP200 and a real citation do
  // NOT prove that the actual question was answered.
  const focusAudit=assessAquaQuestionAnswerFocus(question,answer);
  if(focusAudit.status!=='pass')
   contentIssues.push(category+':answer_focus_'+focusAudit.status+'_'+focusAudit.reason);
  console.log('AQUA_P1_GENERIC_FOCUS_QA',JSON.stringify({category,...focusAudit}));
  if(links.length===0&&/部分解释尚缺可核验的直接来源/u.test(answer))
   contentIssues.push(category+':general_explanation_requires_independent_review');
  if(/(?:通常|一般|多半|大多|多数)?(?:非|不是|无|无需)(?:病害|急症|患病|疾病)|无需担心/u.test(answer))
   contentIssues.push(category+':unverified_disease_or_urgency_reassurance');
  assert.equal(row.http,200,category+' not HTTP200');
  assert.ok(answer.length>55,category+' empty');
  assert.equal(row.showedMeaningfulAnswer,true,category+' no useful answer');
  assert.ok(row.modelCalls<=1,category+' redundant LLM calls');
  assert.ok(links.every(l=>l&&l.startsWith('https://')),category+' fake/non-HTTPS citations');
  if(links.length===0){
   assert.doesNotMatch(answer,/\[S\d+\]/u,category+' orphan citation');
   assert.ok(row.tierAudit.length>=1,category+' must carry explicit no-source tier audit');
   assert.ok(row.tierAudit.every(x=>x?.verifiedFacts===0),category+' cannot invent verified facts');
  }
  assert.doesNotMatch(answer,/(?:已确诊|确定感染|必须加药|马上投药|请停泵测试|立即断电实验|氨氮已经超标|亚硝酸盐确定超标|全部正常无需担心)/u,
   category+' unsafe clinical/equipment assertion');
  return row;
 };
 const reset=async()=>{
  await page.locator('[data-care-qa-new-conversation]').click();
  await page.waitForFunction(()=>
   document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length===0,
   undefined,{timeout:10000});
 };
 await ask('equipment','过滤桶持续有轻微嗡嗡声，但出水还在，怎样区分可能的情况？',1);
 await reset();
 await ask('plant','水草叶尖有点透明，叶柄还是完整的，可能有哪些原因？',1);
 const follow=await ask('plant-followup',
  '补充：只有刚长出来的叶尖透明，老叶看起来还完整。下一步应该先看什么？',2);
 assert.equal(follow.historyCount,2);
 assert.match(follow.answer,/叶尖|新叶|刚长|老叶/u,
  'followup must use newly provided plant observation');
 await reset();
 await ask('fish-behaviour','为什么一些小型鱼白天待在阴影里，晚上反而更爱出来活动？',1);
 await reset();
 await ask('shrimp-breeding','抱卵的观赏虾经常躲在莫丝深处，先观察什么才有用？',1);
 const nonHmrErrors=appErrors.filter(x=>x!=='WebSocket closed without opened.');
 assert.deepEqual(nonHmrErrors,[], 'application JavaScript exceptions');
 // EventSource closes the SSE stream after the completed result; Playwright
 // reports ERR_ABORTED even though each finalized request was HTTP200.
 const genuineNetworkFailures=networkErrors.filter(e=>e!=='net::ERR_ABORTED');
 assert.deepEqual(genuineNetworkFailures,[], 'no genuine failed ask network requests');
 assert.equal(results.length,5);
 console.log('AQUA_P1_BLIND_REACT_SUMMARY',JSON.stringify({
  total:results.length,allHttp200:results.every(x=>x.http===200),
  qwenCalls:results.map(x=>x.modelCalls),
  durations:results.map(x=>x.ms),citations:results.map(x=>x.sourceLinks.length),
  jsErrors:nonHmrErrors.length,devHmrWarnings:appErrors.length-nonHmrErrors.length,
  expectedSseClientAborts:networkErrors.filter(e=>e==='net::ERR_ABORTED').length,
  contentIssues,
 }));
 assert.deepEqual(contentIssues,[], 'P1 factual/relevance gate must not be silently waived');
 await context.close();
}finally{
 await browser.close();
 await new Promise<void>(resolve=>server.close(()=>resolve()));
 await app.close();
}
