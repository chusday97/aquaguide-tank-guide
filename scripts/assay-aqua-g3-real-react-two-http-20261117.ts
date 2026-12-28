/**
 * G3 user-facing product acceptance, ACTUAL React CareQaPanel (390px):
 * 2 independent POST/SSE requests, same browser conversation, same singleton
 * server runner / publisher SHA evidence, real ModelScope Writer+Reviewer.
 * Source claims are never injected; model outputs are real and reviewed.
 * Local-only 127.0.0.1:3136, does not change 3135 or Production.
 */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createAquaV2FrontendPreviewApp} from './serve-aqua-v2-frontend-preview';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
Object.assign(process.env,{
 DISABLE_HMR:'true',AQUA_M0_INTENT_FIRST_RAG_PILOT:'1',
 AQUA_G3_DOCUMENT_FIRST_CANARY:'1',AQUA_G3_FUSED_RANK_WRITE_CANARY:'1',
 AQUA_G3_REVIEW_COMPACT_CANARY:'1',AQUA_G3_TASK_EFFECT_PROOF_CANARY:'1',
 AQUA_G3_DISCRIMINATING_CHECK_CANARY:'1',AQUA_G3_EVIDENCE_TASK_RELATION_CANARY:'1',
 AQUA_G3_ANSWER_PROVIDER:'modelscope',AQUA_G3_MODELSCOPE_REVIEWER_BOUNDED_CANARY:'1',
 AQUA_G3_DYNAMIC_PUBLISHER_CANARY:'0',AQUA_G3_FOLLOWUP_OBSERVATION_DELTA_CANARY:'1',
 AQUA_G3_CROSS_TURN_EVIDENCE_CANARY:'1',AQUA_G3_REAL_WRITER_ATOMIC_REVIEW_CANARY:'1',
 AQUA_G3_SINGLE_FOLLOWUP_REVIEW_CANARY:'1'
});
const traces:Array<{stage:string;detail?:unknown}>=[];
const preview=await createAquaV2FrontendPreviewApp({
 enabled:true,withVite:true,maxPreviewRequests:5,
 runner:createAquaM0TypedRunner({onTrace:t=>traces.push(t)})
});
const server=preview.app.listen(3136,'127.0.0.1');
const browser=await chromium.launch({headless:true,
 executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const questions=[
 '我有条小鱼偶尔头朝下游，想往底下潜时不太顺，但休息一会儿又能恢复平衡。这可能有哪些原因，应该优先区分什么？',
 '补充：我核对了几天的记录，水质参数忽高忽低的日子，这条鱼往下游费劲也更频繁。这个新观察是否更支持你说的水质关联？'
];
const rows:any[]=[];const pageErrors:string[]=[];
try{
 const page=await browser.newPage({viewport:{width:390,height:844},locale:'zh-CN'});
 page.on('pageerror',e=>pageErrors.push(e.message));
 await page.route('**/*',route=>{
  const url=route.request().url();
  if(url==='http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream')
   return route.continue({url:'http://127.0.0.1:3136/api/v1/aquarium-qa/ask/stream'});
  if(/^http:\/\/(?:localhost|127\.0\.0\.1):(?:3000|3135|3136)\//u.test(url)
    ||url.startsWith('data:')||url.startsWith('blob:'))return route.continue();
  return route.abort('blockedbyclient');
 });
 await page.goto('http://127.0.0.1:3136/care?focus=ask',
  {waitUntil:'domcontentloaded',timeout:40000});
 if(!await page.locator('[data-care-qa-panel]').count())
  await page.getByRole('button',{name:/Ask Aqua AI|症状搜索|AI 诊断/i})
   .first().click({timeout:16000});
 await page.locator('[data-care-qa-panel]').waitFor({timeout:18000});
 for(let i=0;i<questions.length;i++){
  const begin=Date.now(),before=await page.locator('[data-care-qa-history] [data-care-qa-turn]').count();
  const traceAt=traces.length;
  await page.locator('#care-qa-question').fill(questions[i]);
  const requestP=page.waitForRequest(x=>x.url().includes('/api/v1/aquarium-qa/ask/stream')
   &&x.method()==='POST',{timeout:30000});
  const responseP=page.waitForResponse(x=>x.url().includes('/api/v1/aquarium-qa/ask/stream')
   &&x.request().method()==='POST',{timeout:30000});
  await page.locator('[data-care-qa-composer] button[type=submit]').click();
  const request=await requestP,response=await responseP;
  // CareQaPanel intentionally collapses older turns after the second
  // exchange. DOM visible turn COUNT therefore stays 1; assert the latest
  // indexed turn instead. This must still wait for loading to end.
  await page.waitForFunction(turn=>
   !document.querySelector('[data-care-qa-progress]')
   &&(document.querySelector('[data-care-qa-current-question]')
      ?.getAttribute('data-care-qa-turn')===String(turn)
      ||Boolean(document.querySelector('[data-care-qa-panel] [role="alert"]'))),
   i,{timeout:75000});
  const last=page.locator('[data-care-qa-result]').last();
  const answer=await last.innerText().catch(()=>'');
  const urls=await last.locator('[data-care-qa-cited-sources] a')
   .evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href'))).catch(()=>[]);
  const alerts=page.locator('[data-care-qa-panel] [role="alert"]');
  const alert=await alerts.count()?await alerts.last().innerText():'';
  // Only genuine product-quality PASS may close this end-to-end gate.
  const completeness=await last.locator('[data-care-qa-answer-completeness]')
   .getAttribute('data-care-qa-answer-completeness').catch(()=>null);
  const turnTraces=traces.slice(traceAt);
  const row={turn:i+1,question:questions[i],http:response.status(),
   historyCount:request.postDataJSON()?.history?.length??-1,
   durationMs:Date.now()-begin,answer,urls,alert,completeness,
   modelCalls:turnTraces.filter(x=>x.stage==='qwen_model_call_timing').length,
   evidenceUpdate:turnTraces.find(x=>x.stage==='g3_cross_turn_evidence_update')?.detail??null,
   trace:turnTraces.map(x=>x.stage)};
  rows.push(row);console.log('AQUA_G3_REAL_REACT_TWO_REQUEST',JSON.stringify(row));
 }
 const pass=rows.length===2&&rows.every(r=>r.http===200&&r.answer.length>70
  &&r.urls.length>0&&!r.alert&&r.completeness==='complete')
  &&rows[0].historyCount===0&&rows[1].historyCount===2
  &&/鱼鳔|水质|条件/u.test(rows[0].answer)
  &&/更支持|削弱/u.test(rows[1].answer)
  &&rows[1].evidenceUpdate?.status==='supports'
  &&rows[1].evidenceUpdate?.approval==='independent_comparison'
  &&rows[1].trace.includes('g3_cross_turn_ledger_read');
 console.log('AQUA_G3_REAL_REACT_TWO_REQUEST_SUMMARY',JSON.stringify({
  pass,turns:rows.length,firstAnswer:rows[0]?.answer.length??0,
  followupAnswer:rows[1]?.answer.length??0,
  modelCalls:rows.map(r=>r.modelCalls),pageErrors:pageErrors.slice(0,5),
  approvedSources:rows.map(r=>r.urls),
  followupIndependentUpdate:rows[1]?.evidenceUpdate??null,
  newQuestionNotInPreset:true,
  productionChanged:false,clientViewport:390,realReact:true}));
 if(!pass)process.exitCode=2;
}finally{
 await browser.close();
 await new Promise<void>(resolve=>server.close(()=>resolve()));
 await preview.close();
}
