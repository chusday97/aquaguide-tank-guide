/**
 * Real Chromium -> real local Express -> real V2 canonical retrieval ->
 * real Ollama qwen3.5:9b -> SSE -> rendered UI.
 * STRICT BOUNDED: 390px same-topic 3 turns + 1280px no-direct-KB 1 turn.
 * No cloud, external retrieval, DB, production route, auto retry or mocks.
 */
import fs from 'node:fs';
import crypto from 'node:crypto';
import {chromium} from 'playwright';
import {createAquaV2LocalLabApp} from './serve-aqua-v2-local-lab';
import type {LocalOllamaCall} from './aqua-v2-local-ollama-runner';
const output='evals/aquarium-qa/AQUA_RAG_M0_REAL_BROWSER_LOOP_2026-11-07.json';
const modelRawCalls:LocalOllamaCall[]=[];
const app=createAquaV2LocalLabApp({
 localOllama:{model:'qwen3.5:9b',maxModelCalls:12,onCall:row=>{
  modelRawCalls.push(row);
  fs.appendFileSync(output+'.provider-trace.jsonl',JSON.stringify(row)+'\n');
 }},
});
const server=app.listen(0,'127.0.0.1');
await new Promise<void>(resolve=>server.once('listening',resolve));
const addr=server.address();
if(!addr||typeof addr==='string')throw Error('LOOPBACK_BIND_FAILED');
const origin='http://127.0.0.1:'+addr.port;
const browser=await chromium.launch({headless:true});
const cases=[
 {width:390,height:844,questions:[
  '红绿灯鱼至少应该养几条一起群游？',
  '我现在只养了五条，鱼缸比较小，是不是应该立刻再买三条？',
  '我暂时不加鱼的话，先观察哪些情况比较重要？',
 ]},
 {width:1280,height:820,questions:['迷你鹦鹉鱼为什么不产卵？']},
] as const;
const rows:Array<Record<string,unknown>>=[];
const problems:string[]=[];
const screenshots:string[]=[];
const started=Date.now();
const persistProgress=(step:string,details:Record<string,unknown>={})=>fs.writeFileSync(output+'.progress.json',JSON.stringify({evidenceClass:'INCOMPLETE_REAL_BROWSER_RUN_NOT_PASS',step,details,modelEvents:modelRawCalls.length,rowsDone:rows.length,problems,elapsedMs:Date.now()-started},null,2)+'\n');
persistProgress('BROWSER_STARTED');
const bounded=async<T>(promise:Promise<T>,maxMs:number,code:string):Promise<T>=>{
 let timer:ReturnType<typeof setTimeout>|undefined;
 try{return await Promise.race([promise,new Promise<never>((_resolve,reject)=>{timer=setTimeout(()=>reject(new Error(code)),maxMs);})]);}
 finally{if(timer)clearTimeout(timer);}
};
const sha=(value:string)=>crypto.createHash('sha256').update(value).digest('hex');
try{
 for(const scenario of cases){
  const page=await browser.newPage({viewport:{width:scenario.width,height:scenario.height}});
  const pageErrors:string[]=[];
  page.on('pageerror',e=>pageErrors.push(e.message));
  await page.goto(origin+'/',{waitUntil:'domcontentloaded',timeout:20000});
  const h=await (await page.request.get(origin+'/health')).json() as Record<string,unknown>;
  if(h.provider!=='ollama_loopback'||h.model!=='qwen3.5:9b'||h.publicRoute!==false)
   throw Error('WRONG_MODEL_PROVIDER_IN_ACTUAL_LAB_BROWSER');
  for(let i=0;i<scenario.questions.length;i++){
   const question=scenario.questions[i]!;
   const responseReady=page.waitForResponse(r=>r.url().endsWith('/ask')&&r.request().method()==='POST',{timeout:20000});
   persistProgress('QUESTION_SUBMITTED',{width:scenario.width,turn:i+1,question});
   await page.locator('#question').fill(question);
   const beforeCalls=modelRawCalls.length;
   await page.locator('#send').click();
   const response=await responseReady;
   const requestPayload=response.request().postDataJSON();
   let terminalError='';
   try{
    await page.waitForFunction(()=>{
     const text=document.getElementById('status')?.textContent||'';
     return text==='回答已完成'||Boolean(document.getElementById('status')?.classList.contains('error'));
    },undefined,{timeout:150000});
   }catch(e){terminalError=e instanceof Error?e.message:String(e);}
   const terminalStatus=await page.locator('#status').innerText();
   let body='';
   try{
    await bounded(response.finished(),10000,'SSE_FINISH_DEADLINE');
    body=await bounded(response.text(),10000,'SSE_BODY_READ_DEADLINE');
   }catch(e){terminalError+=' SSE:'+String(e);}
   const events=body.split('\n\n').filter(Boolean).flatMap(part=>{
    const row=part.split('\n').find(line=>line.startsWith('data: '));
    if(!row)return [];
    try{return [JSON.parse(row.slice(6))];}catch{return [];}
   });
   const result=events.find(e=>e.type==='result')??null;
   const sourceEvents=events.filter(e=>e.type==='sources').flatMap(e=>e.sources??[]);
   const tokenText=events.filter(e=>e.type==='token').map(e=>e.text).join('');
   const answer=await page.locator('[data-answer-text]').last().innerText();
   const cited=result?.citedSourceIds??[];
   const responseErrors=events.filter(e=>e.type==='error');
   const citationsPrinted=[...answer.matchAll(/\[S\d+\]/gu)].map(m=>m[0].slice(1,-1));
   const issues=[
    ...(terminalError?['TRANSPORT_TIMEOUT_OR_READ_FAILED']:[]),
    ...(terminalStatus!=='回答已完成'?['NOT_COMPLETED']:[]),
    ...(!result?['NO_FINAL_SSE_RESULT']:[]),
    ...(responseErrors.length?['SSE_ERROR']:[]),
    ...(result&&tokenText!==result.text?['SSE_TOKENS_DIFFER_FINAL']:[]),
    ...(result&&answer.replace(/\*\*/gu,'')!==result.text.replace(/\*\*/gu,'')?['BROWSER_RENDER_DIFFERS_RESULT']:[]),
    ...(citationsPrinted.some(id=>!cited.includes(id))?['UNAPPROVED_CITATION_RENDERED']:[]),
    ...(scenario.width===390&&i>0&&requestPayload.history?.length!==i*2?['SAME_TOPIC_HISTORY_LOST']:[]),
    ...(scenario.width===390&&i===0&&!sourceEvents.some(s=>(s.sourceIds??[]).includes('seriouslyfish-paracheirodon-innesi'))?['KNOWN_SOURCE_NOT_RETRIEVED']:[]),
    ...(scenario.width===390&&i===0&&!cited.includes('S1')?['KNOWN_FACT_NOT_CITED']:[]),
    ...(scenario.width===1280&&cited.length!==0?['UNREVIEWED_BREEDING_CITED']:[]),
   ];
   problems.push(...issues.map(code=>scenario.width+'px-T'+(i+1)+':'+code));
   rows.push({
    width:scenario.width,turn:i+1,question,
    requestHistoryLength:requestPayload.history?.length??-1,
    terminalStatus,terminalError,issues,sourceCandidates:sourceEvents,
    actualCitations:cited,stages:events.filter(e=>e.type==='stage').map(e=>e.stage),
    resultMode:result?.mode??null,
    rawSseSha256:sha(body),rawSseEvents:events,
    displayedAnswer:answer,finalModelAnswer:result?.text??null,
    modelCalls:modelRawCalls.slice(beforeCalls),
   });
    persistProgress('QUESTION_EVALUATED',{width:scenario.width,turn:i+1,terminalStatus,issues});
    if(issues.length)break; // first divergence first, do not generate more.
  }
  const shot='evals/aquarium-qa/screenshots/M0_V2_REAL_OLLAMA_'+scenario.width+'_2026-11-07.png';
  await page.screenshot({path:shot,fullPage:false});
  screenshots.push(shot);
  if(pageErrors.length)problems.push(...pageErrors.map(e=>'PAGE_JS_ERROR:'+e));
  await page.close();
  if(problems.length)break; // fail closed: do not use more provider quota
 }
}finally{
 const h=await (await fetch(origin+'/health')).json() as {modelCalls:number};
 const report={
  schemaVersion:1,stageId:'AQUA-RAG-M0-RESUME-01',
  evidenceClass:'REAL_OLLAMA_CHROMIUM_LOOPBACK_END_TO_END_NOT_SCIENTIFICALLY_APPROVED',
  model:'qwen3.5:9b',realModelCalls:h.modelCalls,providerCallLimit:12,
  runtimeMs:Date.now()-started,
  offlineFailureRecoveryPreviouslyTested:true,
  productionRouteTouched:false,externalWebCalls:0,paidCloudCalls:0,
  testCases:rows,rawModelCalls:modelRawCalls,
  screenshots,problems,
  flowStatus:problems.length||rows.length!==4?'FAILED_FIRST_DIVERGENCE_RECORDED':'TECHNICAL_LOOP_CANDIDATE_PASS',
  scientificAnswersApproved:false,independentBlind12:'NOT_TESTED',realPublicUserRoute:'LEGACY',
  parentM0:'FAILED',production:'BLOCKED',
 };
 fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');
  persistProgress('FINAL_REPORT_WRITTEN',{flowStatus:report.flowStatus});
  await browser.close();
  server.closeAllConnections();
  await bounded(new Promise<void>((resolve,reject)=>server.close(e=>e?reject(e):resolve())),5000,'SERVER_SHUTDOWN_DEADLINE');
 console.log('AQUA_REAL_MODEL_BROWSER_RAG_LOOP='+JSON.stringify({
  outputFile:output,flowStatus:report.flowStatus,turns:rows.length,
  modelCalls:h.modelCalls,problems,turnBrief:rows.map(x=>({
   width:x.width,turn:x.turn,status:x.terminalStatus,
   history:x.requestHistoryLength,citations:x.actualCitations,
   issues:x.issues,answerChars:(x.displayedAnswer as string).length,
  })),screenshots,production:'BLOCKED',
 }));
 if(report.flowStatus!=='TECHNICAL_LOOP_CANDIDATE_PASS')process.exitCode=2;
}
