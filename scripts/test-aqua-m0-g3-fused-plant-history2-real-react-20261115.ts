/** Real React/Chrome → SSE → actual local Qwen → source NLI,
 * user history 0 → 2. Fused canary is opt-in, no Production/Git/DB.
 * Never substitute mocked answers for this acceptance task.
 */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createAquaV2FrontendPreviewApp} from './serve-aqua-v2-frontend-preview';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
process.env.DISABLE_HMR='true';
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
process.env.AQUA_G3_DOCUMENT_FIRST_CANARY='1';
process.env.AQUA_G3_FUSED_RANK_WRITE_CANARY='1';
const questions=[
 '一株刚放进缸里的水草，老叶片越来越透明，但还长嫩芽，这是什么情况？',
 '补充：新长的芽还是绿色，变透明的主要是旧叶。这样能确定是缺肥了吗？'
];
const traces:{stage:string;detail?:unknown;ms:number}[]=[];
const sse:{event:string;value:unknown;ms:number}[]=[];
const started=Date.now();
const preview=await createAquaV2FrontendPreviewApp({
 enabled:true,withVite:true,maxPreviewRequests:4,
 runner:createAquaM0TypedRunner({onTrace:e=>traces.push({...e,ms:Date.now()-started})}),
 onLegacyEventForTesting:(event,value)=>sse.push({event,value,ms:Date.now()-started})
});
const server=preview.app.listen(3136,'127.0.0.1');
const browser=await chromium.launch({headless:true,
 executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const rows:unknown[]=[];
const issues:string[]=[];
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
   .first().click({timeout:18000});
 await page.locator('[data-care-qa-panel]').waitFor({timeout:16000});
 for(let i=0;i<questions.length;i++){
  const t0=Date.now(),traceAt=traces.length,sseAt=sse.length;
  await page.locator('#care-qa-question').fill(questions[i]);
  const reqP=page.waitForRequest(r=>r.url().includes('/api/v1/aquarium-qa/ask/stream')
   &&r.method()==='POST',{timeout:26000});
  const resP=page.waitForResponse(r=>r.url().includes('/api/v1/aquarium-qa/ask/stream')
   &&r.request().method()==='POST',{timeout:26000});
  await page.locator('[data-care-qa-composer] button[type=submit]').click();
  const request=await reqP,response=await resP;
  await page.waitForFunction(previous=>
   !document.querySelector('[data-care-qa-progress]')
   &&(document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length>previous
     ||Boolean(document.querySelector('[data-care-qa-panel] [role="alert"]'))),
   i,{timeout:78000});
  const alert=await page.locator('[data-care-qa-panel] [role="alert"]')
   .last().innerText().catch(()=>'');
  const last=page.locator('[data-care-qa-result]').last();
  const answer=await last.count()?await last.innerText():'';
  const urls=await last.locator('[data-care-qa-cited-sources] a')
   .evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href'))).catch(()=>[]);
  const events=sse.slice(sseAt);
  const doc=traces.slice(traceAt).find(x=>x.stage==='g3_document_first_canary')?.detail??null;
  const modelCalls=traces.slice(traceAt).filter(x=>x.stage==='qwen_model_call_timing');
  const final=events.filter(x=>x.event==='result').at(-1)?.value as
   {qualityGate?:{status?:string;issueCodes?:string[]}}|undefined;
  const row={turn:i+1,question:questions[i],http:response.status(),
   historyCount:request.postDataJSON()?.history?.length??-1,
   elapsedMs:Date.now()-t0,answer,urls,alert,doc,modelCalls,
   sseEvents:events.map(x=>({event:x.event,ms:x.ms})).slice(-8),
   quality:final?.qualityGate??null,
   visibleTurns:await page.locator('[data-care-qa-turn]').count()};
  rows.push(row);
  console.log('AQUA_G3_FUSED_REAL_REACT_HISTORY2_TURN',JSON.stringify(row));
   // Collect BOTH real turns before failing product acceptance. A premature
   // assertion after turn one would erase the actual history2 evidence.
   if(row.http!==200)issues.push('TURN_'+(i+1)+'_HTTP_'+row.http);
   if(row.historyCount!==2*i)issues.push('TURN_'+(i+1)+'_HISTORY_NOT_0_TO_2');
   if(alert)issues.push('TURN_'+(i+1)+'_VISIBLE_ERROR_'+alert.slice(0,80));
   if(!doc||typeof doc!=='object')issues.push('TURN_'+(i+1)+'_NOT_DOCUMENT_FIRST');
   if(answer.length<=60)issues.push('TURN_'+(i+1)+'_NO_FULL_VISIBLE_ANSWER');
   if(!urls.length)issues.push('TURN_'+(i+1)+'_NO_SOURCE');
   if(final?.qualityGate?.status!=='pass')issues.push(
    'TURN_'+(i+1)+'_QUALITY_'+(final?.qualityGate?.status??'NOT_RUN'));
 }
  if(pageErrors.filter(e=>e!=='WebSocket closed without opened.').length)
   issues.push('REACT_APP_ERRORS');
  console.log('AQUA_G3_FUSED_REAL_REACT_HISTORY2_SUMMARY',JSON.stringify({
   turns:rows.length,history2:rows.length===2,issues,productionChanged:false
  }));
  assert.deepEqual(issues,[],'product-level first answer and history2 remain separate from transport');
}finally{
 await browser.close();
 await new Promise<void>(r=>server.close(()=>r()));
 await preview.close();
}
