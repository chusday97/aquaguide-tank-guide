/** Real 3136 React question -> SSE -> audited publisher corpus -> Qwen
 * independent reviewer. Local only, does not deploy or mutate user data. */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createAquaV2FrontendPreviewApp} from './serve-aqua-v2-frontend-preview';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';

process.env.DISABLE_HMR='true';
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
process.env.AQUA_G3_DOCUMENT_FIRST_CANARY='1';
const benchStarted=Date.now();
const traces:{stage:string;detail?:unknown;ms?:number}[]=[];
const sse:{event:string;ms:number}[]=[];
const preview=await createAquaV2FrontendPreviewApp({
 enabled:true,withVite:true,maxPreviewRequests:3,
 runner:createAquaM0TypedRunner({onTrace:x=>traces.push({...x,ms:Date.now()-benchStarted})}),
 onLegacyEventForTesting:(event)=>sse.push({event,ms:Date.now()-benchStarted})
});
const server=preview.app.listen(3136,'127.0.0.1');
const browser=await chromium.launch({headless:true,
 executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},locale:'zh-CN'});
 await page.route('**/*',route=>{
  const url=route.request().url();
  if(url==='http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream')
   return route.continue({url:'http://127.0.0.1:3136/api/v1/aquarium-qa/ask/stream'});
  if(/^http:\/\/(?:localhost|127\.0\.0\.1):(?:3000|3135|3136)\//u.test(url)
   ||url.startsWith('data:')||url.startsWith('blob:'))return route.continue();
  return route.abort('blockedbyclient');
 });
 await page.goto('http://127.0.0.1:3136/care?focus=ask',
  {waitUntil:'domcontentloaded',timeout:30000});
 if(!await page.locator('[data-care-qa-panel]').count())
  await page.getByRole('button',{name:/Ask Aqua AI|症状搜索|AI 诊断/i})
   .first().click({timeout:16000});
 await page.locator('[data-care-qa-panel]').waitFor({timeout:18000});
  const question=process.env.AQUA_G3_TEST_QUESTION??'我鱼缸里有一条小鱼经常侧翻，过一会儿又能游正，怎么回事？';
 await page.locator('#care-qa-question').fill(question);
 const sent=page.waitForRequest(r=>r.url().includes('/api/v1/aquarium-qa/ask/stream')
  &&r.method()==='POST',{timeout:30000});
 const http=page.waitForResponse(r=>r.url().includes('/api/v1/aquarium-qa/ask/stream')
  &&r.request().method()==='POST',{timeout:30000});
 const started=Date.now();
 await page.locator('[data-care-qa-composer] button[type=submit]').click();
 const request=await sent,response=await http;
  // An honest failure is also a completed USER task state. The old test
  // awaited only a successful conversation turn, masking the browser's
  // 65s AbortController error until its own 90s timeout.
  await page.waitForFunction(()=>!document.querySelector('[data-care-qa-progress]')
   &&(document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length>=1
     ||Boolean(document.querySelector('[data-care-qa-panel] [role="alert"]'))),
    undefined,{timeout:100000});
  const last=page.locator('[data-care-qa-result]').last();
  const answer=await last.count()?await last.innerText():'';
  const sources=await last.locator('[data-care-qa-cited-sources] a')
   .evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href'))).catch(()=>[]);
   // Never await a NONEXISTENT alert's innerText: Playwright waits its
   // default ~30s and silently inflates perceived React completion time.
   const alerts=page.locator('[data-care-qa-panel] [role="alert"]');
   const errorAlert=await alerts.count()?await alerts.last().innerText():'';
 const doc=traces.find(x=>x.stage==='g3_document_first_canary')?.detail as
  {status?:string;finalAnswerComplete?:boolean;sourcePassages?:number;
   admittedClaims?:number;rejectedClaims?:number;retrievalAttempts?:number} | undefined;
 const row={question,ms:Date.now()-started,http:response.status(),
  history:request.postDataJSON()?.history?.length??-1,
  sources,answer,errorAlert,doc,usedDocumentFirst:Boolean(doc),
  modelSteps:traces.filter(x=>x.stage==='qwen_model_call_timing'),
  lastStages:traces.filter(x=>x.stage==='document_first_phase').slice(-6),
  lastSseEvents:sse.slice(-8),
  hasConcreteCause:/水质不稳定|鱼鳔|浮力|氨|亚硝酸盐/u.test(answer),
  hasDifferentiation:/上浮|下沉|头朝下|侧翻|游动费力|游正/u.test(answer),
  hasNextStep:answer.includes('现在先看什么')};
 console.log('AQUA_G3_REAL_REACT_PUBLISHER_FISH',JSON.stringify(row));
  assert.equal(row.http,200);
  assert.equal(errorAlert,'','React request must show a completed answer, not browser timeout');
  assert.equal(row.history,0);
  assert.ok(doc,'actual React/SSE must reach document-first branch');
  if(process.env.AQUA_G3_TEST_QUESTION){
   console.log('AQUA_G3_CROSS_DOMAIN_FIRST_REACT',JSON.stringify(row));
    const followup=process.env.AQUA_G3_TEST_FOLLOWUP;
    // Even a partial first answer must permit a REAL follow-up. Record the
    // full history and second source audit before asserting both quality gates.
    if(!followup){
     assert.ok(answer.length>35,'first answer must have direct value');
     assert.ok(sources.length>0,'a real publisher original must be cited');
     assert.equal(doc.finalAnswerComplete,true,
      'first turn must fully answer the user');
    }
    if(followup){
    const before=traces.filter(x=>x.stage==='g3_document_first_canary').length;
    const beforeDelta=traces.filter(x=>x.stage==='g3_followup_observation_evidence_update').length;
    await page.locator('#care-qa-question').fill(followup);
    const nextSent=page.waitForRequest(r=>r.url().includes('/api/v1/aquarium-qa/ask/stream')
      &&r.method()==='POST',{timeout:30000});
    const nextHttp=page.waitForResponse(r=>r.url().includes('/api/v1/aquarium-qa/ask/stream')
      &&r.request().method()==='POST',{timeout:30000});
    const t=Date.now();
    await page.locator('[data-care-qa-composer] button[type=submit]').click();
    const followRequest=await nextSent,followResponse=await nextHttp;
    await page.waitForFunction(()=>!document.querySelector('[data-care-qa-progress]')
     &&(document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length>=2
      ||Boolean(document.querySelector('[data-care-qa-panel] [role="alert"]'))),
     undefined,{timeout:110000});
    const lastResult=page.locator('[data-care-qa-result]').last();
    const followAnswer=await lastResult.innerText().catch(()=>'');
    const followAlerts=page.locator('[data-care-qa-panel] [role="alert"]');
    const followError=await followAlerts.count()?await followAlerts.last().innerText():'';
    const followDoc=traces.filter(x=>x.stage==='g3_document_first_canary')
     .slice(before).at(-1)?.detail as typeof doc;
    const delta=traces.filter(x=>x.stage==='g3_followup_observation_evidence_update')
     .slice(beforeDelta).at(-1)?.detail as
     {status?:string;affects?:string;userTaskComplete?:boolean}|undefined;
    const row2={question:followup,history:followRequest.postDataJSON()?.history?.length??-1,
     http:followResponse.status(),ms:Date.now()-t,answer:followAnswer,
     errorAlert:followError,doc:followDoc,delta,
     sources:await lastResult.locator('[data-care-qa-cited-sources] a')
      .evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href'))).catch(()=>[])};
    console.log('AQUA_G3_CROSS_DOMAIN_FOLLOWUP_REACT',JSON.stringify(row2));
    assert.ok(row2.history>=2,'actual user/assistant history must be sent to second call');
    assert.equal(row2.http,200);
    assert.equal(row2.errorAlert,'');
     if(process.env.AQUA_G3_FOLLOWUP_OBSERVATION_DELTA_CANARY==='1'){
     assert.equal(row2.delta?.affects,'observed_sign_only',
      'live followup must compare a verified observable, not infer a cause');
     assert.equal(row2.delta?.userTaskComplete,true,
      'live followup must combine independently verified fact AND user-result update');
     assert.ok(followAnswer.includes('补充说明：'));
     assert.ok(/(?:线索更明确|削弱的是)/u.test(followAnswer));
    }
    assert.ok(row2.doc?.finalAnswerComplete===true,
      'followup must be useful and source audited, not a legacy fallback');
     assert.ok(doc.finalAnswerComplete===true,
      'first answer is independently useful even without followup');
    }
    console.log('AQUA_G3_CROSS_DOMAIN_REAL_REACT_PASS');
  }else{
   assert.ok(sources.some(url=>/petmd\.com|vetofish\.com|merckvetmanual\.com/u.test(url??'')),
    'user must see genuine publisher source');
   assert.ok(row.hasConcreteCause&&row.hasDifferentiation,
    'visible answer must include bounded reason and distinguishing sign');
   assert.equal(doc.finalAnswerComplete,true);
   assert.equal(row.hasNextStep,true);
   console.log('AQUA_G3_REAL_REACT_PUBLISHER_FISH_PASS');
  }
}finally{
 await browser.close();
 await new Promise<void>(resolve=>server.close(()=>resolve()));
 await preview.close();
}
