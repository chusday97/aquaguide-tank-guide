/**
 * One real browser question through Aqua local Lab → real V2 RAG → real Ollama.
 * 1 user question, <=3 provider calls, strict 55 s/provider.
 * No synthetic model answers, no cloud, no public route. Saves every stage.
 */
import fs from 'node:fs';
import {chromium} from 'playwright';
import {createAquaV2LocalLabApp} from './serve-aqua-v2-local-lab';
import type {AquaV2ShadowEvent} from '../apps/api/src/aquarium-qa-v2-shadow';
const multi=process.argv.includes('--three-turn');
const desktopGap=process.argv.includes('--desktop-gap');
if(multi&&desktopGap)throw new Error('MUTUALLY_EXCLUSIVE_BROWSER_MODES');
const questions=desktopGap?['迷你鹦鹉鱼为什么不产卵？']:multi?[
 '红绿灯鱼的社交习性是什么？',
 '我已经有五条了，鱼缸空间不大，是不是应该马上再买三条？',
 '如果暂时不加鱼，我先观察什么能降低风险？',
]:['红绿灯鱼的社交习性是什么？'];
const question=questions[0];
const afterContextFix=process.argv.includes('--after-context-fix');
if(afterContextFix&&!multi)throw new Error('CONTEXT_FIX_VALIDATION_REQUIRES_MULTITURN');
const variant=desktopGap?'DESKTOP_GAP_REAL_BROWSER':multi?(afterContextFix?'THREE_REAL_BROWSER_CONTEXT_FIX':'THREE_REAL_BROWSER'):'ONE_REAL_BROWSER';
const base='evals/aquarium-qa/AQUA_RAG_M0_'+variant+'_2026-11-07';
const started=Date.now();
const modelEvents:Array<Record<string,unknown>>=[];
const sseEvents:AquaV2ShadowEvent[]=[];
const browserEvents:Array<{type:string;detail:string;ms:number}>=[];
const trace=(event:Record<string,unknown>)=>{
 const record={ms:Date.now()-started,...event};
 fs.appendFileSync(base+'.trace.jsonl',JSON.stringify(record)+'\n');
 console.log('M0_ONE_QUESTION_STEP',JSON.stringify({ms:record.ms,stage:event.stage??event.kind??event.type,phase:event.phase??'',chars:event.chars??0}));
};
const app=createAquaV2LocalLabApp({
 localOllama:{
   model:'qwen3.5:9b',maxModelCalls:multi?9:3,perCallTimeoutMs:55000,answerTokenLimit:520,  onCall:event=>{
   modelEvents.push(event);
   trace({type:'provider',kind:event.kind,phase:event.phase,elapsed:event.elapsedMs,chars:event.responseChars,error:event.error,rawAnswer:event.phase==='completed'?event.rawResponse:''});
  },
 },
 onSseEventForTesting:event=>{
  sseEvents.push(event);
  trace({type:'sse',stage:event.type==='stage'?event.stage:event.type,
   chars:event.type==='token'?event.text.length:event.type==='result'?event.text.length:0,
   event});
 },
});
let server:ReturnType<typeof app.listen>|null=null;
let browser:Awaited<ReturnType<typeof chromium.launch>>|null=null;
let page:Awaited<ReturnType<Awaited<ReturnType<typeof chromium.launch>>['newPage']>>|null=null;
const report:Record<string,unknown>={
 evidenceClass:'REAL_LOCAL_QWEN_BROWSER_NOT_SCIENTIFICALLY_REVIEWED',question,questions,startedAt:'2026-11-07',
 provider:'local-qwen3.5:9b',requestBudget:questions.length,providerBudget:multi?9:3,providerTimeoutMs:55000, userRoute:'ISOLATED_LOCAL_V2_ONLY',production:'BLOCKED',M0:'FAILED',
 status:'STARTING',steps:[],errors:[],
};
const write=()=>fs.writeFileSync(base+'.json',JSON.stringify(report,null,2)+'\n');
const mark=(stage:string,other:Record<string,unknown>={})=>{report.status=stage;Object.assign(report,other);write();trace({type:'checkpoint',stage});};
const bound=async<T>(p:Promise<T>,ms:number,step:string):Promise<T>=>{
 let timer:ReturnType<typeof setTimeout>|null=null;
 try{return await Promise.race([p,new Promise<never>((_,reject)=>{timer=setTimeout(()=>reject(new Error(step+'_TIMEOUT')),ms);})]);}
 finally{if(timer)clearTimeout(timer);}
};
try{
 server=app.listen(0,'127.0.0.1');
 await bound(new Promise<void>(resolve=>server!.once('listening',resolve)),5000,'LOCAL_LISTEN');
 const address=server.address();if(!address||typeof address==='string')throw Error('LAB_BIND_INVALID');
 const url='http://127.0.0.1:'+address.port;
 browser=await bound(chromium.launch({headless:true}),12000,'CHROMIUM_LAUNCH');
  page=await browser.newPage({viewport:{width:desktopGap?1280:390,height:desktopGap?820:844}});
 page.on('pageerror',e=>{browserEvents.push({type:'pageerror',detail:e.message,ms:Date.now()-started});trace({type:'pageerror',detail:e.message})});
  page.on('request',r=>{if(r.url().endsWith('/ask')){
   const historyCount=r.postDataJSON()?.history?.length??-1;
   browserEvents.push({type:'http_request_history',detail:String(historyCount),ms:Date.now()-started});
   trace({type:'http_request',stage:'POST /ask',payload:r.postDataJSON()});
  }}); page.on('response',r=>{if(r.url().endsWith('/ask'))trace({type:'http_response_headers',status:r.status(),contentType:r.headers()['content-type']})});
 await bound(page.goto(url,{waitUntil:'domcontentloaded'}),12000,'CHROMIUM_GOTO');
 const health=await (await bound(page.request.get(url+'/health'),5000,'LOCAL_HEALTH')).json() as {provider:string;model:string;publicRoute:boolean};
 if(health.provider!=='ollama_loopback'||health.model!=='qwen3.5:9b'||health.publicRoute!==false)throw Error('MODEL_PROVIDER_GATE');
 mark('REAL_BROWSER_OPENED',{health});
  const turnRecords:Array<Record<string,unknown>>=[];
  for(let i=0;i<questions.length;i++){
   const currentQuestion=questions[i]!;
   const startEventIndex=sseEvents.length;
   const startModelEventIndex=modelEvents.length;
   await page.locator('#question').fill(currentQuestion);
   await page.locator('#send').click();
   mark('TURN_SUBMITTED',{turnIndex:i+1,question:currentQuestion,turnRecords});
   let pageCompletion:'completed'|'error'='error';
   try{
    await page.waitForFunction(()=>{
     const s=document.getElementById('status');
     return s?.textContent==='回答已完成'||s?.classList.contains('error')===true;
    },undefined,{timeout:115000});
    pageCompletion=await page.locator('#status').innerText()==='回答已完成'?'completed':'error';
   }catch(e){browserEvents.push({type:'browser_wait',detail:e instanceof Error?e.message:String(e),ms:Date.now()-started});}
   const pageStatus=await page.locator('#status').innerText();
   const pageAnswer=await page.locator('[data-answer-text]').last().innerText();
   const events=sseEvents.slice(startEventIndex);
   const calls=modelEvents.slice(startModelEventIndex);
   const result=events.find(e=>e.type==='result');
   const errors=events.filter(e=>e.type==='error');
   const sourceEvent=events.find(e=>e.type==='sources');
   const citation=result?.type==='result'?result.citedSourceIds:[];
   const sourceIds=sourceEvent?.type==='sources'?sourceEvent.sources.map(s=>({id:s.id,sourceIds:s.sourceIds,citationAllowed:s.citationAllowed,reviewStatus:s.reviewStatus})):[];
   const historyTrace=browserEvents.filter(e=>e.type==='http_request_history');
   const historyCount=historyTrace.at(-1)?.detail==null?-1:Number(historyTrace.at(-1)?.detail);
   const answerCitations=[...pageAnswer.matchAll(/\[S\d+\]/gu)].map(m=>m[0].slice(1,-1));
   const issues=[
    ...(!result?['SSE_RESULT_MISSING']:[]),
    ...(pageCompletion!=='completed'?['BROWSER_NOT_COMPLETED']:[]),
    ...(errors.length?['SSE_ERROR']:[]),
     ...(!desktopGap&&i===0&&!sourceIds.some(s=>s.sourceIds?.includes('seriouslyfish-paracheirodon-innesi'))?['KNOWN_REVIEWED_SOURCE_NOT_FOUND']:[]),
     ...(!desktopGap&&i===0&&!citation.includes('S1')?['KNOWN_REVIEWED_CITATION_NOT_ADMITTED']:[]),
     ...(desktopGap&&citation.length?['NO_REVIEWED_BREEDING_SOURCE_BUT_CITED']:[]),
    ...(result?.type==='result'&&pageAnswer!==result.text.replace(/\*\*/gu,'')?['BROWSER_FINAL_ANSWER_MISMATCH']:[]),
    ...(answerCitations.some(id=>!citation.includes(id))?['UNAPPROVED_CITATION_VISIBLE']:[]),
    ...(multi&&historyCount!==i*2?['MULTITURN_HISTORY_MISMATCH']:[]),
    ...(pageAnswer.length<55?['ANSWER_NOT_USEFUL_LENGTH']:[]),
    ...(browserEvents.some(e=>e.type==='pageerror')?['BROWSER_JS_ERROR']:[]),
   ];
   const record={turn:i+1,question:currentQuestion,historyCount,pageStatus,pageCompletion,
    pageAnswer,sourceIds,citation,modelCalls:calls,sseEvents:events,
    rawModelAnswer:calls.filter(e=>e.phase==='completed'&&e.kind==='answer').map(e=>e.rawResponse),issues};
   turnRecords.push(record);
   mark('TURN_REVIEWED',{turnIndex:i+1,turnRecords});
   if(issues.length)break;
  }
  const screenshot=base+'.png';
  await bound(page.screenshot({path:screenshot,fullPage:false}),5000,'SCREENSHOT');
  const allIssues=turnRecords.flatMap(r=>r.issues as string[]);
  const allPassed=turnRecords.length===questions.length && allIssues.length===0;
  mark('RUN_REVIEWED',{
   elapsedMs:Date.now()-started,turnRecords,providerCallEvents:modelEvents,
   sseEvents,browserEvents,issues:allIssues,screenshot,
    status:allPassed?(desktopGap?'DESKTOP_GAP_REAL_QUESTION_PASS_NOT_M0':multi?'THREE_REAL_TURNS_PASS_NOT_M0':'ONE_REAL_QUESTION_PASS_NOT_M0'):'FAILED_FIRST_DIVERGENCE_RECORDED',
  });
  console.log('AQUA_REAL_BROWSER_RESULT',JSON.stringify({
   outcome:report.status,elapsedMs:report.elapsedMs,
   providerCalls:modelEvents.filter(e=>e.phase==='started').length,
   perTurn:turnRecords.map(r=>({turn:r.turn,history:r.historyCount,status:r.pageStatus,
    answerChars:(r.pageAnswer as string).length,citations:r.citation,issues:r.issues})),
   reportPath:base+'.json',screenshot,
  }));
  if(!allPassed)process.exitCode=2;}catch(e){
 const error=e instanceof Error?e.message:String(e);
 mark('FAILED_EXCEPTION',{error,elapsedMs:Date.now()-started,
  providerCallEvents:modelEvents,sseEvents,browserEvents});
 console.log('AQUA_ONE_REAL_BROWSER_ERROR',JSON.stringify({error,elapsedMs:report.elapsedMs,sseCount:sseEvents.length,providerEventCount:modelEvents.length,reportPath:base+'.json'}));
 process.exitCode=2;
}finally{
 // Keep proof even if a browser or SSE connection refuses to finish.
 try{if(page)await bound(page.close({runBeforeUnload:false}),2500,'PAGE_CLOSE')}catch{}
 try{if(browser)await bound(browser.close(),3500,'BROWSER_CLOSE')}catch{}
 try{
  if(server){
   server.closeAllConnections();
   await bound(new Promise<void>(resolve=>server!.close(()=>resolve())),3500,'SERVER_CLOSE');
  }
 }catch{}
 write();
}
