/**
 * G3 P0: actual React Ask Aqua form -> SSE typed runner ->
 * original English source retrieval -> independent Qwen reviewer -> UI
 * -> real history=2 follow-up. Local port 3136; no Production/DB/Git.
 */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createAquaV2FrontendPreviewApp} from './serve-aqua-v2-frontend-preview';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';

process.env.DISABLE_HMR='true';
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
process.env.AQUA_G3_DOCUMENT_FIRST_CANARY='1';
const traces:{stage:string;detail?:unknown}[]=[];
const preview=await createAquaV2FrontendPreviewApp({
 enabled:true,withVite:true,maxPreviewRequests:5,
 runner:createAquaM0TypedRunner({onTrace:x=>traces.push(x)})
});
const server=preview.app.listen(3136,'127.0.0.1');
// Reuse installed Chrome; Playwright's pinned headless-shell cache was
// intentionally cleaned and must not be re-downloaded into the Mac.
const browser=await chromium.launch({headless:true,
 executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const output:any[]=[];
const errors:string[]=[];
try{
 const page=await browser.newPage({viewport:{width:390,height:844},locale:'zh-CN'});
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',route=>{
  const url=route.request().url();
  if(url==='http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream')
   return route.continue({url:'http://127.0.0.1:3136/api/v1/aquarium-qa/ask/stream'});
  if(/^http:\/\/(?:localhost|127\.0\.0\.1):(?:3000|3135|3136)\//u.test(url)
   ||url.startsWith('data:')||url.startsWith('blob:'))return route.continue();
  return route.abort('blockedbyclient');
 });
 await page.goto('http://127.0.0.1:3136/care?focus=ask',
  {waitUntil:'domcontentloaded',timeout:35000});
 if(!await page.locator('[data-care-qa-panel]').count())
  await page.getByRole('button',{name:/Ask Aqua AI|症状搜索|AI 诊断/i})
   .first().click({timeout:16000});
 await page.locator('[data-care-qa-panel]').waitFor({timeout:18000});
 const questions=[
  '我新开了一个没放鱼的鱼缸，两天后水开始泛白，这能证明过滤器坏了吗？',
  '补充：鱼缸的水仍然泛白，而且还没有养鱼；能确认过滤器已经损坏了吗？'
 ];
 for(let i=0;i<questions.length;i++){
  const start=Date.now(),before=await page.locator('[data-care-qa-history] [data-care-qa-turn]').count();
  const traceAt=traces.length;
  await page.locator('#care-qa-question').fill(questions[i]);
  const requestP=page.waitForRequest(x=>x.url().includes('/api/v1/aquarium-qa/ask/stream')
   &&x.method()==='POST',{timeout:30000});
  const responseP=page.waitForResponse(x=>x.url().includes('/api/v1/aquarium-qa/ask/stream')
   &&x.request().method()==='POST',{timeout:30000});
  await page.locator('[data-care-qa-composer] button[type=submit]').click();
  const request=await requestP;
  const response=await responseP;
  await page.waitForFunction(previous=>
    !document.querySelector('[data-care-qa-progress]')
    &&(document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length>previous
     ||Boolean(document.querySelector('[data-care-qa-panel] [role="alert"]'))),
   before,{timeout:65000});
  const last=page.locator('[data-care-qa-result]').last();
  const answer=await last.innerText().catch(()=>'');
  const urls=await last.locator('[data-care-qa-cited-sources] a')
   .evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href'))).catch(()=>[]);
  const alerts=page.locator('[data-care-qa-panel] [role="alert"]');
  const alert=await alerts.count()?await alerts.last().innerText():'';
  const turnTraces=traces.slice(traceAt);
  const doc=turnTraces.find(x=>x.stage==='g3_document_first_canary')?.detail??null;
  const row={turn:i+1,question:questions[i],http:response.status(),
   historyCount:request.postDataJSON()?.history?.length??-1,
   durationMs:Date.now()-start,answer,urls,alert,documentFirst:doc,
   modelCalls:turnTraces.filter(x=>x.stage==='qwen_model_call_timing').length};
  output.push(row);
  console.log('AQUA_G3_REAL_REACT_DOCUMENT_FIRST_TURN',JSON.stringify(row));
  assert.equal(row.http,200);
  assert.equal(row.historyCount,i===0?0:2,'same real React conversation must persist history');
  assert.ok(answer.length>45&&!alert,'user must actually see non-empty complete explanation');
  assert.ok(urls.some((u:string|null)=>u?.includes('aqueon.com/')),'visible citation to publisher original');
  assert.ok(doc&&typeof doc==='object','real document-first canary reached actual SSE runner');
  assert.equal((doc as any).status,'complete','verified content must address cause/decision');
 }
 assert.deepEqual(errors.filter(e=>e!=='WebSocket closed without opened.'),[],
  'real page errors must be absent; isolated Vite HMR close is unrelated');
 console.log('AQUA_G3_REAL_REACT_DOCUMENT_FIRST_SUMMARY',JSON.stringify({
  firstAnswer:true,history2:true,sourceUrls:output.flatMap(x=>x.urls),
  totalCalls:output.reduce((a,x)=>a+x.modelCalls,0),
  applicationErrors:errors.length,productionChanged:false
 }));
}finally{
 await browser.close();
 await new Promise<void>(resolve=>server.close(()=>resolve()));
 await preview.close();
}
