/** REAL React + Chrome + local SSE + Qwen G3 evidence continuity.
 * No mocks, no GitHub, no Production mutations. Three visible user turns. */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createAquaV2FrontendPreviewApp} from './serve-aqua-v2-frontend-preview';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
const flags={
 AQUA_M0_INTENT_FIRST_RAG_PILOT:'1',AQUA_G3_DOCUMENT_FIRST_CANARY:'1',
 AQUA_G3_FUSED_RANK_WRITE_CANARY:'1',AQUA_G3_REVIEW_COMPACT_CANARY:'1',
 AQUA_G3_TASK_EFFECT_PROOF_CANARY:'1',AQUA_G3_DISCRIMINATING_CHECK_CANARY:'1',
 AQUA_G3_CROSS_TURN_EVIDENCE_CANARY:'1',
 AQUA_G3_EVIDENCE_TASK_RELATION_CANARY:'1'
};
for(const [key,value] of Object.entries(flags))process.env[key]=value;
process.env.DISABLE_HMR='true';
const caseName=process.env.AQUA_G3_REACT_TASK_CASE==='fish'?'fish':'plant';
const questions=[caseName==='fish'
 ?'我注意到鱼缸里的小型鱼白天活动，晚上多数停在水草附近休息，这是为什么？'
 :'刚入缸的新水草叶片逐渐发黄、变得半透明，这种变化更可能和什么有关？'];
const traces:{stage:string;detail?:unknown;ms:number}[]=[];
const sse:{event:string;value:unknown;ms:number}[]=[];
const start=Date.now();
const preview=await createAquaV2FrontendPreviewApp({
 enabled:true,withVite:true,maxPreviewRequests:5,
 runner:createAquaM0TypedRunner({onTrace:e=>traces.push({...e,ms:Date.now()-start})}),
 onLegacyEventForTesting:(event,value)=>sse.push({event,value,ms:Date.now()-start})
});
const port=3136;
const server=preview.app.listen(port,'127.0.0.1');
const browser=await chromium.launch({headless:true,
 executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
let rows:unknown[]=[];let issues:string[]=[];
try{
 const page=await browser.newPage({viewport:{width:390,height:844},locale:'zh-CN'});
 const pageErrors:string[]=[];
 page.on('pageerror',e=>pageErrors.push(e.message));
 await page.route('**/*',route=>{
  const u=route.request().url();
  if(u.endsWith('/api/v1/aquarium-qa/ask/stream')
    &&route.request().method()==='POST')
   return route.continue({url:'http://127.0.0.1:3136/api/v1/aquarium-qa/ask/stream'});
  if(/^http:\/\/(?:localhost|127\.0\.0\.1):(?:3000|3135|3136)\//u.test(u)
    ||u.startsWith('data:')||u.startsWith('blob:'))return route.continue();
  return route.abort('blockedbyclient');
 });
 await page.goto('http://127.0.0.1:3136/care?focus=ask',
  {waitUntil:'domcontentloaded',timeout:32000});
 if(!await page.locator('[data-care-qa-panel]').count())
  await page.getByRole('button',{name:/Ask Aqua AI|症状搜索|AI 诊断/i})
   .first().click({timeout:16000});
 await page.locator('[data-care-qa-panel]').waitFor({timeout:16000});
 for(let i=0;i<questions.length;i++){
  const begin=Date.now(),traceStart=traces.length,sseStart=sse.length;
  await page.locator('#care-qa-question').fill(questions[i]);
  const reqP=page.waitForRequest(r=>r.url().includes('/api/v1/aquarium-qa/ask/stream')
    &&r.method()==='POST',{timeout:25000});
  const resP=page.waitForResponse(r=>r.url().includes('/api/v1/aquarium-qa/ask/stream')
    &&r.request().method()==='POST',{timeout:25000});
  await page.locator('[data-care-qa-composer] button[type=submit]').click();
  const request=await reqP,response=await resP;
  await page.waitForFunction(previous=>
   !document.querySelector('[data-care-qa-progress]')
   &&(document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length>previous
    ||Boolean(document.querySelector('[data-care-qa-panel] [role="alert"]'))),
   i,{timeout:100000});
  const last=page.locator('[data-care-qa-result]').last();
  const answer=await last.count()?await last.innerText():'';
  const urls=await last.locator('[data-care-qa-cited-sources] a')
   .evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href'))).catch(()=>[]);
  const alertLocator=page.locator('[data-care-qa-panel] [role="alert"]');
  const alert=await alertLocator.count()
   ?await alertLocator.last().innerText().catch(()=>''):'';
  const recent=traces.slice(traceStart);
  const update=recent.find(x=>x.stage==='g3_first_answer_evidence_task')?.detail??null;
  const sseEvents=sse.slice(sseStart);
  const row={turn:i+1,http:response.status(),
   historyCount:request.postDataJSON()?.history?.length??-1,
   ms:Date.now()-begin,answer,urls,alert,update,
   modelCalls:recent.filter(x=>x.stage==='qwen_model_call_timing').map(x=>x.detail),
   sseEvents:sseEvents.map(x=>x.event),visibleTurns:await page.locator('[data-care-qa-turn]').count()};
  rows.push(row);console.log('AQUA_G3_FIRST_ANSWER_REAL_REACT_TURN',JSON.stringify(row));
  if(row.http!==200)issues.push('HTTP_'+(i+1));
  if(row.historyCount!==2*i)issues.push('HISTORY_'+(i+1));
  if(!answer||answer.length<60||!urls.length||alert)issues.push('VISIBLE_'+(i+1));
  if(!update)issues.push('NO_TASK_RELATION_TRACE');
  if(caseName==='fish'){
   if((update as any)?.level!=='bounded_explanation'
      ||!/昼行性|昼夜/u.test(answer)||!/一般规律/u.test(answer))
    issues.push('FISH_GENERAL_RELATION_MISSING');
   if((update as any)?.complete===true)issues.push('FISH_FALSE_CAUSAL_COMPLETE');
  }else{
   if((update as any)?.level!=='complete_explanation'
      ||!/融叶|融化|melting/iu.test(answer)
      ||!/提示性线索/u.test(answer))
    issues.push('PLANT_SOURCE_INDICATION_MISSING');
   if(/已经确诊|肯定是缺氮|必然是融化/u.test(answer))
    issues.push('PLANT_INDIVIDUAL_DIAGNOSIS_OVERSOLD');
  }
  if(alert)break; // failed turn is NOT recorded as assistant history
 }
 if(pageErrors.filter(e=>e!=='WebSocket closed without opened.').length)
  issues.push('REACT_PAGE_ERROR');
 console.log('AQUA_G3_FIRST_ANSWER_REAL_REACT_SUMMARY',JSON.stringify({
  caseName,turns:rows.length,issues,jsErrors:pageErrors.slice(0,4),
  productionChanged:false,model:'real_local_qwen3.5:9b'}));
 assert.deepEqual(issues,[]);
}finally{
 await browser.close();
 await new Promise<void>(r=>server.close(()=>r()));
 await preview.close();
}
