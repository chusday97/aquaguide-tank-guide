/**
 * Aqua reviewed conditional behavioral evidence, REAL React+Chrome+SSE.
 * Uses the local isolated preview bridge and actual Qwen Reviewer. Never
 * touches Production, DB or remote user data; no answer/model mocks.
 */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createAquaV2FrontendPreviewApp} from './serve-aqua-v2-frontend-preview';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
process.env.AQUA_G3_LOCAL_REVIEW_DRAFT_TRACE='0';
process.env.DISABLE_HMR='true';
const questions=[
 '鱼打架怎么办',
 '我看到两只鱼一直追咬不停止，该怎么处理？',
 '两条鱼只是短暂追逐了一下，现在已经停止，要马上隔离吗？'
];
const expected=['unknown','persistent','brief_or_stopped'];
const traces:Array<{stage:string;detail?:unknown}>=[];
const sse:Array<{event:string;value:unknown}>=[];
const preview=await createAquaV2FrontendPreviewApp({
 enabled:true,withVite:true,maxPreviewRequests:8,
 runner:createAquaM0TypedRunner({onTrace:e=>traces.push(e)}),
 onLegacyEventForTesting:(event,value)=>sse.push({event,value})
});
const listener=preview.app.listen(0,'127.0.0.1');
await new Promise<void>((resolve,reject)=>{
 listener.once('listening',resolve);listener.once('error',reject);
});
const address=listener.address();
assert.ok(address&&typeof address!=='string');
const base='http://127.0.0.1:'+address.port;
const browser=await chromium.launch({headless:true,
 executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const rows=[];
try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:844},locale:'zh-CN'});
  const errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
   const u=route.request().url();
   if(u.startsWith(base+'/')||u.startsWith('data:')||u.startsWith('blob:'))
    return route.continue();
   return route.abort('blockedbyclient');
  });
  await page.goto(base+'/care?focus=ask',
   {waitUntil:'domcontentloaded',timeout:45000});
  if(!await page.locator('[data-care-qa-panel]').count()){
   await page.getByRole('button',{name:/Ask Aqua AI|症状搜索|AI 诊断/i})
    .first().click({timeout:22000});
  }
  await page.locator('[data-care-qa-panel]').waitFor({timeout:24000});
  for(let i=0;i<questions.length;i++){
   const traceFrom=traces.length,sseFrom=sse.length,t0=Date.now();
   await page.locator('#care-qa-question').fill(questions[i]);
   const reqP=page.waitForRequest(r=>
    r.url().includes('/api/v1/aquarium-qa/ask/stream')&&r.method()==='POST',
    {timeout:25000});
   const resP=page.waitForResponse(r=>
    r.url().includes('/api/v1/aquarium-qa/ask/stream')&&r.request().method()==='POST',
    {timeout:25000});
   await page.locator('[data-care-qa-composer] button[type=submit]').click();
   const req=await reqP,res=await resP;
   await page.waitForFunction((index:number)=>
    !document.querySelector('[data-care-qa-progress]')
    &&(document.querySelector('[data-care-qa-current-question]')
      ?.getAttribute('data-care-qa-turn')===String(index)
     ||Boolean(document.querySelector('[data-care-qa-panel] [role="alert"]'))),
    i,{timeout:75000});
   const output=page.locator('[data-care-qa-result]').last();
   const visible=await output.count()?await output.innerText():'';
   const sourceConditionText=await output.locator('[data-care-answer-source-condition]')
    .innerText({timeout:15000});
   const urls=await output.locator('[data-care-qa-cited-sources] a')
    .evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href'))).catch(()=>[]);
   const alert=await page.locator('[data-care-qa-panel] [role="alert"]')
    .allInnerTexts();
   const condition=traces.slice(traceFrom).find(t=>
    t.stage==='merck_reviewed_condition_final_admission')?.detail as
     {state?:string;independentReviewerPass?:boolean;
      productAnswerQualityPass?:boolean;otherCare18ActionsApproved?:number}|undefined;
   const state=traces.slice(traceFrom).find(t=>
    t.stage==='merck_reviewed_condition_state')?.detail as
     {state?:string}|undefined;
   const result=(sse.slice(sseFrom).filter(e=>e.event==='result')
    .at(-1)?.value??{}) as {qualityGate?:{status?:string}};
   const row={viewport:width,turn:i+1,elapsedMs:Date.now()-t0,
    http:res.status(),historyCount:req.postDataJSON()?.history?.length??-1,
    state:state?.state??null,independentReviewerPass:condition?.independentReviewerPass??false,
    qaPass:condition?.productAnswerQualityPass??false,
    sseQuality:result.qualityGate?.status??null,
    sourceUrls:urls,visibleAnswer:visible.slice(0,900),alerts:alert};
   rows.push(row);
   console.log('AQUA_MERCK_REAL_REACT_CHROME_SOURCE_CONDITION',JSON.stringify(row));
   assert.equal(row.http,200,'real UI HTTP');
   assert.equal(row.historyCount,i*2,'genuine chronological SSE history');
   assert.equal(row.state,expected[i]);
   assert.equal(row.independentReviewerPass,true,'independent Qwen Reviewer must pass');
   assert.equal(row.qaPass,true,'local server answer quality must pass');
   assert.equal(row.alerts.length,0,'no React error alert');
   assert.ok(await output.locator('[data-care-answer-source-condition]').isVisible(),
    'Merck reviewed condition must be visibly included in first answer');
   assert.match(sourceConditionText,/攻击持续.*透明隔板/u);
   assert.match(visible,/透明隔板/u);
   assert.ok(await output.locator('[data-care-answer-boundary]').isVisible(),
    'Merck applicability boundary must remain visible');
   assert.ok(row.visibleAnswer.includes('攻击持续')||row.visibleAnswer.includes('持续追咬'));
   assert.ok(urls.some(u=>u?.includes('merckvetmanual.com')));
   if(i===2)assert.match(visible,/不能仅凭这次追逐.*马上隔离/u);
   assert.equal(condition?.otherCare18ActionsApproved,0);
  }
  assert.deepEqual(errors.filter(e=>e!=='WebSocket closed without opened.'),[]);
  await page.close();
 }
 console.log('AQUA_MERCK_REAL_REACT_SSE_3_STATE_2_VIEWPORT_PASS',JSON.stringify({
  realChrome:true,qaTurns:rows.length,independentReviewerPass:rows.length,
  mobileAndDesktop:true,published:false,productionWrites:0,
  durationsMs:rows.map(r=>r.elapsedMs)
 }));
}finally{
 await browser.close();
 await new Promise<void>(resolve=>listener.close(()=>resolve()));
 await preview.close();
}
