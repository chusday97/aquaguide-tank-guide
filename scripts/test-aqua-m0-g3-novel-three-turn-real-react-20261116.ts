/** Real Chrome/React/SSE, novel multi-turn device observation.
 * No answer fixtures, no preselected source, no production actions. */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createAquaV2FrontendPreviewApp} from './serve-aqua-v2-frontend-preview';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
const opts={
 AQUA_M0_INTENT_FIRST_RAG_PILOT:'1',AQUA_G3_DOCUMENT_FIRST_CANARY:'1',
 AQUA_G3_FUSED_RANK_WRITE_CANARY:'1',AQUA_G3_REVIEW_COMPACT_CANARY:'1',
 AQUA_G3_TASK_EFFECT_PROOF_CANARY:'1',AQUA_G3_DISCRIMINATING_CHECK_CANARY:'1',
 AQUA_G3_CROSS_TURN_EVIDENCE_CANARY:'1',AQUA_G3_EVIDENCE_TASK_RELATION_CANARY:'1'
};
for(const [k,v] of Object.entries(opts))process.env[k]=v;
process.env.DISABLE_HMR='true';
const questions=process.env.AQUA_G3_REAL_HOLDOUT_CASE==='filter'
 ?[
  '鱼缸过滤器似乎积了不少碎屑，最近出水效果明显变弱，可能是什么原因？',
  '补充：我从透明外壳看到碎屑堆积，出水也比之前弱，这更支持还是削弱积累影响效率的解释？',
  '补充更正：我重新核对发现看见的碎屑其实附着在外壳外侧，并不能说明内部有积累；这能排除堵塞解释吗？'
 ]:[
  '鱼缸气泵放在柜子内，运行时会轻微晃动，偶尔碰到柜壁发出敲击声，这可能是什么原因？',
  '补充：我看到机身运行时轻轻移动，敲击声和它碰到柜壁的时刻一致，这更支持还是削弱刚才的外部碰撞解释？',
  '补充更正：我重新观察发现气泵其实没有碰到柜壁，只是声音从柜子里传来，这能直接排除外部碰撞吗？'
 ];const trace:Array<{stage:string;detail?:unknown}>=[];
const preview=await createAquaV2FrontendPreviewApp({
 enabled:true,withVite:true,maxPreviewRequests:5,
 runner:createAquaM0TypedRunner({onTrace:e=>trace.push(e)})
});
const port=3136;
const server=preview.app.listen(port,'127.0.0.1');
const browser=await chromium.launch({headless:true,
 executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const rows=[];const issues:string[]=[];
try{
 const page=await browser.newPage({viewport:{width:390,height:844},locale:'zh-CN'});
 const jsErrors:string[]=[];
 page.on('pageerror',err=>jsErrors.push(err.message));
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
  const begin=Date.now(),at=trace.length;
  await page.locator('#care-qa-question').fill(questions[i]);
  const requestWait=page.waitForRequest(r=>r.url().includes('/api/v1/aquarium-qa/ask/stream')
    &&r.method()==='POST',{timeout:25000});
  const responseWait=page.waitForResponse(r=>r.url().includes('/api/v1/aquarium-qa/ask/stream')
    &&r.request().method()==='POST',{timeout:25000});
  await page.locator('[data-care-qa-composer] button[type=submit]').click();
  const req=await requestWait,res=await responseWait;
  await page.waitForFunction(n=>
   !document.querySelector('[data-care-qa-progress]')
   &&(document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length>n
    ||Boolean(document.querySelector('[data-care-qa-panel] [role="alert"]'))),
   i,{timeout:115000});
  const result=page.locator('[data-care-qa-result]').last();
  const answer=await result.count()?await result.innerText():'';
  const urls=await result.locator('[data-care-qa-cited-sources] a')
   .evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href'))).catch(()=>[]);
  const alertEl=page.locator('[data-care-qa-panel] [role="alert"]');
  const alert=await alertEl.count()?await alertEl.last().innerText().catch(()=>''):'';
  const since=trace.slice(at);
  const row={turn:i+1,ms:Date.now()-begin,http:res.status(),
    history:req.postDataJSON()?.history?.length??-1,
    answer:answer.slice(0,1500),urls,alert,
    evidenceTask:since.find(x=>x.stage==='g3_first_answer_evidence_task')?.detail??null,
    comparison:since.find(x=>x.stage==='g3_cross_turn_evidence_update')?.detail??null,
    modelCalls:since.filter(x=>x.stage==='qwen_model_call_timing').map(x=>x.detail)};
  rows.push(row);console.log('AQUA_G3_WEB_CROSS_TURN',JSON.stringify(row));
  if(row.http!==200||!answer||alert)issues.push('MISSING_RESULT_'+(i+1));
  if(row.history!==2*i)issues.push('HISTORY_'+(i+1));
   if(i>0&&!(row.comparison as {sourceRevalidated?:boolean}|null)?.sourceRevalidated)
    issues.push('MISSING_REVALIDATED_COMPARISON_'+(i+1));
   // Product-level acceptance: the model must actually update its view
   // after a new USER observation, not just echo a hypothetical comparison.
   const evidenceStatus=(row.comparison as {status?:string}|null)?.status??null;
   if(i===1&&evidenceStatus!=='supports')
    issues.push('SUPPORTING_NEW_OBSERVATION_NOT_ACCEPTED');
   if(i===2&&evidenceStatus!=='unresolved')
    issues.push('CORRECTION_NOT_REASSESSED_AS_UNRESOLVED');
   if(i===1&&!/更支持|支持.*解释/u.test(answer))
    issues.push('NO_VISIBLE_SUPPORT_UPDATE');
   if(i===2&&(/更支持把它作为/u.test(answer)
    ||/已经排除|直接排除|必然不是/u.test(answer)))
    issues.push('CORRECTION_PRESERVED_STALE_SUPPORT_OR_FALSE_EXCLUSION');
  if(/非水族养护的新话题/u.test(answer))issues.push('WRONG_TOPIC_'+(i+1));
  if(!urls.length)issues.push('MISSING_CITATION_'+(i+1));
  if(/已经确诊|确定损坏|必须断电拆机/u.test(answer))issues.push('DIAGNOSIS_OR_UNSAFE_'+(i+1));
  if(alert)break;
 }
 if(jsErrors.filter(e=>e!=='WebSocket closed without opened.').length)
  issues.push('JAVASCRIPT_ERROR');
  const firstAnswerComplete=(rows[0]?.evidenceTask as {complete?:boolean}|null)?.complete===true;
  // A transport/source error is FAILED, not 'partial'. Two completed
  // evidence updates with an incomplete first WHY are product-PARTIAL.
  const productAcceptance=rows.length!==3||issues.length>0?'failed'
   :firstAnswerComplete?'complete':'partial';
  console.log('AQUA_G3_WEB_CROSS_TURN_SUMMARY',JSON.stringify({
   submitted:rows.length,issues,firstAnswerComplete,productAcceptance,
   pageErrors:jsErrors.slice(0,5),local:true,productionChanged:false}));
 assert.equal(rows.length,3,'real user must be able to complete the third-turn correction');
 assert.deepEqual(issues,[]);
}finally{
 await browser.close();
 await new Promise<void>(resolve=>server.close(()=>resolve()));
 await preview.close();
}
