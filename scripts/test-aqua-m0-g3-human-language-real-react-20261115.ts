import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createAquaV2FrontendPreviewApp} from './serve-aqua-v2-frontend-preview';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';

process.env.DISABLE_HMR='true';
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
process.env.AQUA_G3_DOCUMENT_FIRST_CANARY='1';
const traces:{stage:string;detail?:unknown}[]=[];
const preview=await createAquaV2FrontendPreviewApp({
 enabled:true,withVite:true,maxPreviewRequests:4,
 runner:createAquaM0TypedRunner({onTrace:row=>traces.push(row)})
});
const server=preview.app.listen(3136,'127.0.0.1');
const browser=await chromium.launch({headless:true,
 executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const appErrors:string[]=[];
try{
 const page=await browser.newPage({viewport:{width:390,height:844},locale:'zh-CN'});
 page.on('pageerror',e=>appErrors.push(e.message));
 await page.route('**/*',route=>{
  const url=route.request().url();
  if(url==='http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream')
   return route.continue({url:'http://127.0.0.1:3136/api/v1/aquarium-qa/ask/stream'});
  if(/^http:\/\/(?:localhost|127\.0\.0\.1):(?:3000|3135|3136)\//u.test(url)
   ||url.startsWith('data:')||url.startsWith('blob:'))return route.continue();
  return route.abort('blockedbyclient');
 });
 await page.goto('http://127.0.0.1:3136/care?focus=ask',{waitUntil:'domcontentloaded',timeout:35000});
 if(!await page.locator('[data-care-qa-panel]').count())
  await page.getByRole('button',{name:/Ask Aqua AI|症状搜索|AI 诊断/i}).first().click({timeout:16000});
 const questions=[
  '我养的一条小鱼时不时侧着翻一下，过一会儿又能游正，要怎么办？',
  '补充：这条鱼现在会自己游正，但是隔一会儿又侧着翻。接下来最重要的观察是什么？'
 ];
 for(let i=0;i<questions.length;i++){
  const started=Date.now(),traceAt=traces.length;
  await page.locator('#care-qa-question').fill(questions[i]);
  const requestP=page.waitForRequest(x=>x.url().includes('/api/v1/aquarium-qa/ask/stream')
   &&x.method()==='POST',{timeout:30000});
  const responseP=page.waitForResponse(x=>x.url().includes('/api/v1/aquarium-qa/ask/stream')
   &&x.request().method()==='POST',{timeout:30000});
  await page.locator('[data-care-qa-composer] button[type=submit]').click();
  const request=await requestP,response=await responseP;
  await page.waitForFunction(n=>document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length>=n
   &&!document.querySelector('[data-care-qa-progress]'),i+1,{timeout:75000});
  const last=page.locator('[data-care-qa-result]').last();
  const answer=await last.innerText();
  const lead=await last.locator('[data-care-answer-key-point]').innerText();
  const steps=await last.locator('[data-care-answer-steps]').innerText();
  const cause=last.locator('[data-care-answer-hypotheses]');
  const decisionRect=await last.locator('[data-care-answer-decision]').boundingBox();
  const stepRect=await last.locator('[data-care-answer-steps]').boundingBox();
  const causeRect=await cause.count()?await cause.boundingBox():null;
  const qualityStatus=await last.locator('[data-care-qa-quality-status]').count();
  const row={turn:i+1,ms:Date.now()-started,http:response.status(),
   history:request.postDataJSON()?.history?.length,lead,steps,
   qualityDisclosureBelow:qualityStatus===0||await last.evaluate(el=>{
     const q=el.querySelector('[data-care-qa-quality-status]');
     const d=el.querySelector('[data-care-answer-decision]');
     return !q||Boolean(d&&d.compareDocumentPosition(q)&Node.DOCUMENT_POSITION_FOLLOWING);
   }),
   UIOrder:{decision:decisionRect?.y,step:stepRect?.y,detail:causeRect?.y},
   sourceFreeStages:traces.slice(traceAt).filter(x=>x.stage.includes('symptom')).map(x=>x.stage),
   errors:appErrors};
  console.log('AQUA_G3_REAL_REACT_HUMAN_LANGUAGE',JSON.stringify(row));
  assert.equal(row.http,200);
  assert.equal(row.history,i*2);
  assert.ok(lead.length>26&&lead.length<205,'first screen requires a meaningful short answer');
  assert.ok(/侧|翻|游正|直立|恢复/u.test(lead),'no answer drifting away from user-reported symptom');
  assert.ok(steps.includes('现在先看什么'),'first action label must be understandable');
  assert.ok(/观察|记录|看/u.test(steps),'user needs a concrete next observation');
  assert.ok((decisionRect?.y??0)<(stepRect?.y??0));
  if(causeRect)assert.ok((stepRect?.y??0)<causeRect.y,
   'action must precede speculative detail on mobile');
  assert.equal(row.qualityDisclosureBelow,true);
  assert.doesNotMatch(answer,/内耳损伤|神经系统问题|氨氮等氮素累积|需要进一步区分的可见异常/u);
  assert.doesNotMatch(answer,/已确诊|必须用药|停泵后|断电拆机/u);
  if(i===0)await page.screenshot({
   path:'evals/aquarium-qa/AQUA_G3_HUMAN_LANGUAGE_FIRST_TURN_20261115.png',
   fullPage:false});
 }
 assert.deepEqual(appErrors.filter(e=>e!=='WebSocket closed without opened.'),[]);
 console.log('AQUA_G3_REAL_REACT_HUMAN_LANGUAGE_HISTORY2_PASS');
}finally{
 await browser.close();
 await new Promise<void>(resolve=>server.close(()=>resolve()));
 await preview.close();
}
