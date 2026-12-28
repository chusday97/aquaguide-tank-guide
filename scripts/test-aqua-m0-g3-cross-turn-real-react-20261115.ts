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
 AQUA_G3_CROSS_TURN_EVIDENCE_CANARY:'1'
};
for(const [key,value] of Object.entries(flags))process.env[key]=value;
process.env.DISABLE_HMR='true';
const questions=[
 '我鱼缸里的过滤器积累了不少杂质，最近过滤效率明显下降，可能是什么原因？',
 '补充：我又核对了记录，是先看到杂质逐渐积累，几天以后出水才慢慢变弱。这个结果更支持还是削弱刚才的积污解释？为什么？',
 '补充：刚才的观察需要纠正：出水已经明显变弱了好几天，我后来才第一次看到有杂质。这能排除积污原因吗？为什么？'
];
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
  const update=recent.find(x=>x.stage==='g3_cross_turn_evidence_update')?.detail??null;
  const sseEvents=sse.slice(sseStart);
  const row={turn:i+1,http:response.status(),
   historyCount:request.postDataJSON()?.history?.length??-1,
   ms:Date.now()-begin,answer,urls,alert,update,
   modelCalls:recent.filter(x=>x.stage==='qwen_model_call_timing').map(x=>x.detail),
   sseEvents:sseEvents.map(x=>x.event),visibleTurns:await page.locator('[data-care-qa-turn]').count()};
  rows.push(row);console.log('AQUA_G3_LEDGER_REAL_REACT_TURN',JSON.stringify(row));
  if(row.http!==200)issues.push('HTTP_'+(i+1));
  if(row.historyCount!==2*i)issues.push('HISTORY_'+(i+1));
  if(!answer||answer.length<60||!urls.length||alert)issues.push('VISIBLE_'+(i+1));
  if(i===1&&(!/更值得考虑|相容|更支持/u.test(answer)
    ||(update as any)?.status!=='supports'))issues.push('POSITIVE_COMPARISON');
  if(i===2&&(!/不足|不能.*排除|不等于|尚不/u.test(answer)
    ||(update as any)?.status!=='unresolved'))issues.push('NEGATIVE_COMPARISON');
  if(i>0&&/必须先积累到一定程度|生物负荷|泵故障|已确诊为/u.test(answer))
    issues.push('UNREVIEWED_EXTRA_CAUSE_'+(i+1));
  if(alert)break; // failed turn is NOT recorded as assistant history
 }
 if(pageErrors.filter(e=>e!=='WebSocket closed without opened.').length)
  issues.push('REACT_PAGE_ERROR');
 console.log('AQUA_G3_LEDGER_REAL_REACT_SUMMARY',JSON.stringify({
  turns:rows.length,issues,jsErrors:pageErrors.slice(0,4),
  productionChanged:false,model:'real_local_qwen3.5:9b'}));
 assert.deepEqual(issues,[]);
}finally{
 await browser.close();
 await new Promise<void>(r=>server.close(()=>r()));
 await preview.close();
}
