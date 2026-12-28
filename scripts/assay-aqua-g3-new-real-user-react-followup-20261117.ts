/**
 * Aqua G3 P0 real-user blind task acceptance.
 * NEW user questions only. Real React 390px + Chrome + HTTP/SSE +
 * actual configured ModelScope rank/Writer/independent Reviewer.
 * No prewritten Writer answer, mock source, reviewer or manual overrides.
 * Each task uses fresh browser context; one plant task has a genuine
 * second USER observation. Logs observed product output, not fake PASS.
 */
import {chromium} from 'playwright';
import {createAquaV2FrontendPreviewApp} from './serve-aqua-v2-frontend-preview';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
Object.assign(process.env,{
 AQUA_M0_INTENT_FIRST_RAG_PILOT:'1',AQUA_G3_DOCUMENT_FIRST_CANARY:'1',
 AQUA_G3_FUSED_RANK_WRITE_CANARY:'1',AQUA_G3_REVIEW_COMPACT_CANARY:'1',
 AQUA_G3_TASK_EFFECT_PROOF_CANARY:'1',AQUA_G3_DISCRIMINATING_CHECK_CANARY:'1',
 AQUA_G3_CROSS_TURN_EVIDENCE_CANARY:'1',
 AQUA_G3_EVIDENCE_TASK_RELATION_CANARY:'1',
 AQUA_G3_FOLLOWUP_OBSERVATION_DELTA_CANARY:'1',
 // Align REAL React review with the frozen independent model call assay:
 // strict original quote/schema, bounded output, no costly reasoning loop.
 AQUA_G3_MODELSCOPE_REVIEWER_BOUNDED_CANARY:'1',
 AQUA_G3_ANSWER_PROVIDER:'modelscope',DISABLE_HMR:'true'
});
const scenarios=[
 {area:'plant',questions:[
  '我从店里买回的水草，外层几片老叶慢慢发黄透亮，中心新芽还绿，这更可能是什么变化？',
  '补充：过了两天，旧叶变得更透明，但新长的叶片依然是绿色。这条信息会改变之前的判断吗？']},
 {area:'fish',questions:[
  '鱼有时停下来会慢慢往下沉，游几下又能回到原来深度。鱼鳔在控制深度时起什么作用？']},
 {area:'equipment',questions:[
  '气泵放在柜子边运行时会轻微挪动，偶尔碰到柜壁发出敲击声，这种声音可能从哪里来？',
  '补充：我发现敲击声只在气泵碰到柜壁时出现，没有碰到柜壁的时候就没有这个声音。这更支持哪一种原因？']}
] as const;
const selectedArea=process.env.AQUA_G3_REAL_USER_AREA??'all';
const selectedScenarios=scenarios.filter(s=>selectedArea==='all'||s.area===selectedArea);
const started=Date.now();
const traces:{stage:string;detail?:unknown;ms:number}[]=[];
const sse:{event:string;value:unknown;ms:number}[]=[];
const preview=await createAquaV2FrontendPreviewApp({
 enabled:true,withVite:true,maxPreviewRequests:8,
 runner:createAquaM0TypedRunner({onTrace:e=>traces.push({
  ...e,ms:Date.now()-started})}),
 onLegacyEventForTesting:(event,value)=>sse.push({event,value,ms:Date.now()-started})
});
// 3136 is an authorized concise React QA preview port. 3137 used
// the old clinical-card presentation and hid clickable source links.
const port=3136;
const server=preview.app.listen(port,'127.0.0.1');
const browser=await chromium.launch({headless:true,
 executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
type Row=Record<string,unknown>;
const rows:Row[]=[];
try{
 for(const scenario of selectedScenarios){
  const context=await browser.newContext({
   viewport:{width:390,height:844},locale:'zh-CN'});
  const page=await context.newPage();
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
  try{
   await page.goto('http://127.0.0.1:3136/care?focus=ask',
    {waitUntil:'domcontentloaded',timeout:35000});
   if(!await page.locator('[data-care-qa-panel]').count())
    await page.getByRole('button',{name:/Ask Aqua AI|症状搜索|AI 诊断/i})
     .first().click({timeout:18000});
   await page.locator('[data-care-qa-panel]').waitFor({timeout:18000});
   for(let i=0;i<scenario.questions.length;i++){
    const question=scenario.questions[i],at=Date.now();
    const traceStart=traces.length,sseStart=sse.length;
    const before=await page.locator('[data-care-qa-turn]').count();
    let row:Row={area:scenario.area,turn:i+1,question};
    try{
     await page.locator('#care-qa-question').fill(question);
     const reqP=page.waitForRequest(r=>r.url().includes('/api/v1/aquarium-qa/ask/stream')
       &&r.method()==='POST',{timeout:22000});
     const resP=page.waitForResponse(r=>r.url().includes('/api/v1/aquarium-qa/ask/stream')
       &&r.request().method()==='POST',{timeout:22000});
     await page.locator('[data-care-qa-composer] button[type=submit]').click();
     const [request,response]=await Promise.all([reqP,resP]);
     await page.waitForFunction(prev=>
       !document.querySelector('[data-care-qa-progress]')
       &&(document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length>prev
        ||Boolean(document.querySelector('[data-care-qa-panel] [role="alert"]'))),
       before,{timeout:95000});
     const last=page.locator('[data-care-qa-result]').last();
     const answer=await last.count()?await last.innerText():'';
     const urls=await last.locator('[data-care-qa-cited-sources] a')
      .evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href'))).catch(()=>[]);
     const alerts=page.locator('[data-care-qa-panel] [role="alert"]');
     const alert=await alerts.count()?await alerts.last().innerText().catch(()=>''):'';
     const recent=traces.slice(traceStart);
     const timed=recent.filter(x=>x.stage==='qwen_model_call_timing');
     const domain=recent.filter(x=>x.stage==='g3_first_answer_evidence_task');
     const reviewed=recent.filter(x=>x.stage==='g3_independent_source_review_attempt');
     row={...row,ms:Date.now()-at,http:response.status(),
      historyCount:request.postDataJSON()?.history?.length??null,
      answer,answerChars:answer.length,
      urls,alert,pageErrors:pageErrors.slice(-5),
      reviewerAttempts:reviewed.map(x=>x.detail),
      taskDecision:domain.map(x=>x.detail),
      modelCalls:timed.map(x=>x.detail),
      phaseNames:recent.map(x=>x.stage).filter(x=>
       /document_first|qwen_model_call|g3_first_answer|g3_followup|g3_independent/u.test(x)),
      sseEvents:sse.slice(sseStart).map(x=>x.event),
      pageTurns:await page.locator('[data-care-qa-turn]').count()};
     console.log('AQUA_G3_NEW_USER_REAL_REACT_RESULT',JSON.stringify(row));
     rows.push(row);
     if(alert||!answer)break;
    }catch(e){
     row={...row,ms:Date.now()-at,error:String(e),
      pageErrors:pageErrors.slice(-5),
      phaseNames:traces.slice(traceStart).map(x=>x.stage)};
     console.log('AQUA_G3_NEW_USER_REAL_REACT_RESULT',JSON.stringify(row));
     rows.push(row);
     break;
    }
   }
  }catch(e){
   const row={area:scenario.area,setupError:String(e)};
   rows.push(row);console.log('AQUA_G3_NEW_USER_REAL_REACT_RESULT',JSON.stringify(row));
  }finally{await context.close();}
 }
}finally{
 await browser.close();
 await new Promise<void>(r=>server.close(()=>r()));
 await preview.close();
}
const summary={
 kind:'AQUA_G3_NEW_USER_REAL_REACT_SUMMARY',
 totalTasks:selectedScenarios.length,totalTurns:rows.length,
 visibleAnswers:rows.filter(r=>typeof r.answer==='string'&&r.answer.length>0).length,
 validCitations:rows.filter(r=>Array.isArray(r.urls)&&r.urls.length>0).length,
 alerts:rows.filter(r=>Boolean(r.alert)||Boolean(r.error)||Boolean(r.setupError)).length,
 followupTurnObserved:rows.some(r=>r.turn===2),
 totalElapsedMs:Date.now()-started,
 model:'real_modelscope_qwen3.5_35b_independent_review',
 reviewerOnly:false,noPresets:true,localPreviewOnly:true,
 productionChanged:false};
console.log(JSON.stringify(summary));
const targetTurns=selectedScenarios.reduce((n,s)=>n+s.questions.length,0);
if(summary.visibleAnswers!==targetTurns||summary.validCitations!==targetTurns
 ||summary.alerts>0||!summary.followupTurnObserved)process.exitCode=2;
