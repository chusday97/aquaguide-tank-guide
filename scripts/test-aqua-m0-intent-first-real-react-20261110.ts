/**
 * Ask Aqua REAL React/local SSE/real Qwen gate, isolated from 3000/Production.
 * Reuses the site's actual CareQaPanel UI and the currently existing preview
 * Express adapter. No fake model text, no Playwright mocked server replies.
 * Three turns: verified RAG fact → source gap → context-follow-up.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {chromium} from 'playwright';
import {createAquaV2FrontendPreviewApp} from './serve-aqua-v2-frontend-preview';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {assistantAskOutputSchema} from '../src/modules/assistant/assistant.schema';
import {parseCareAnswer} from '../src/components/care/care-answer-presentation';

const questions=[
 '孔雀鱼成体怎样辨别公母？',
 '孔雀鱼拉长大便，是不是消化不良？',
 '那如果只是偶尔这样，它也照常吃食，我先留意什么？',
];
const prior=process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
const prevOnepass=process.env.AQUA_M0_ONEPASS_TASK_PILOT;
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
delete process.env.AQUA_M0_ONEPASS_TASK_PILOT;

const id=new Date().toISOString().replace(/[-:.]/g,'').replace('T','_');
const base='evals/aquarium-qa/AQUA_INTENT_FIRST_REAL_REACT_THREE_TURN_'+id;
const eventLog:Array<{event:string;value:unknown;elapsedMs:number}>=[];
const traces:Array<{stage:string;detail?:unknown;elapsedMs:number}>=[];
const requests:Array<{question?:string;history?:unknown[]}>=[];
const pageErrors:string[]=[];
const turns:any[]=[];
const started=Date.now();
let browser:Awaited<ReturnType<typeof chromium.launch>>|null=null;
let server:ReturnType<Awaited<ReturnType<typeof createAquaV2FrontendPreviewApp>>['app']['listen']>|null=null;
let preview:Awaited<ReturnType<typeof createAquaV2FrontendPreviewApp>>|null=null;
const report:any={
 kind:'AQUA_INTENT_FIRST_ACTUAL_REACT_LOCAL_QWEN_REAL_HTTP',
 status:'STARTED',questions,startedAt:new Date().toISOString(),
 turns,productionApproved:false,scientificExpertSigned:false,
  port:'ephemeral bridge via Playwright network route',old3000Untouched:true,};
const save=()=>fs.writeFileSync(base+'.json',JSON.stringify(report,null,2)+'\n');
save();
try{
  preview=await createAquaV2FrontendPreviewApp({
   enabled:true,withVite:false,maxPreviewRequests:6,  runner:createAquaM0TypedRunner({onTrace:e=>{
   traces.push({...e,elapsedMs:Date.now()-started});
   fs.appendFileSync(base+'.trace.jsonl',JSON.stringify({kind:'runner',ms:Date.now()-started,...e})+'\n');
  }}),
  onLegacyEventForTesting:(event,value)=>{
   eventLog.push({event,value,elapsedMs:Date.now()-started});
   fs.appendFileSync(base+'.trace.jsonl',JSON.stringify({kind:'sse',event,value,ms:Date.now()-started})+'\n');
  },
 });
 server=preview.app.listen(0,'127.0.0.1');
 await new Promise<void>(resolve=>server!.once('listening',resolve));
 const address=server.address();assert.ok(address&&typeof address!=='string');
 const origin='http://127.0.0.1:'+address.port;
  const userUiOrigin='http://127.0.0.1:3000';
  report.origin=origin;report.actualUiOrigin=userUiOrigin;save();
  browser=await chromium.launch({headless:true}); const page=await browser.newPage({viewport:{width:390,height:844}});
 page.on('pageerror',error=>pageErrors.push(error.message));
 page.on('request',r=>{
  if(r.method()==='POST'&&r.url().endsWith('/api/v1/aquarium-qa/ask/stream')){
   const body=r.postDataJSON() as {question?:string;history?:unknown[]};
   requests.push(body);
  }
 });
  await page.route('**/*',route=>{
   const url=route.request().url();
   if(url.endsWith('/api/v1/aquarium-qa/ask/stream')
    &&route.request().method()==='POST'){
    return route.continue({url:origin+'/api/v1/aquarium-qa/ask/stream'});
   }
   if(url.startsWith(userUiOrigin+'/')||url.startsWith(origin+'/')
    ||url.startsWith('data:')||url.startsWith('blob:'))return route.continue();
   return route.abort('blockedbyclient');
  });
  await page.goto(userUiOrigin+'/care',{waitUntil:'domcontentloaded',timeout:30000});
  await page.getByRole('button',{name:/Ask Aqua AI|Search symptoms|症状搜索|AI 诊断/i}).first().click({timeout:20000}); await page.locator('[data-care-qa-panel]').waitFor({timeout:15000});
 const composer=page.locator('#care-qa-question');
 const submit=page.locator('[data-care-qa-composer] button[type=submit]');
 for(let i=0;i<questions.length;i++){
  const t0=Date.now(),priorFinals=eventLog.filter(x=>x.event==='result').length;
  await composer.fill(questions[i]);
  await submit.click();
  let waitError='';
  try{
   await page.waitForFunction(({turn})=>{
    const historyCount=document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length;
    return historyCount===turn&&!document.querySelector('[data-care-qa-progress]')
      &&Boolean(document.querySelector('[data-care-qa-result]'));
    },{turn:i+1},{timeout:105000});
   }catch(e){waitError=String(e);}  const finals=eventLog.filter(x=>x.event==='result');
  const latest=finals.at(-1);
  const final=latest?assistantAskOutputSchema.safeParse(latest.value):null;
  const out=final?.success?final.data:null;
  const visible=await page.locator('[data-care-qa-result]').count()
   ?await page.locator('[data-care-qa-result]').innerText():'';
  const urls=await page.locator('[data-care-qa-result] a[href^="https://"]').evaluateAll(
   els=>els.map(el=>(el as HTMLAnchorElement).href));
  const body=requests.at(-1);
  const issues:string[]=[];
  if(waitError)issues.push('BROWSER_WAIT_ERROR');
  if(finals.length!==priorFinals+1)issues.push('NO_SINGLE_FINAL_SSE');
  if(!out)issues.push('SCHEMA_OR_FINAL_NOT_AVAILABLE');
  if(body?.question!==questions[i])issues.push('REQUEST_QUESTION_MISMATCH');
  if(body?.history?.length!==2*i)issues.push('HISTORY_LENGTH_NOT_0_2_4');
  if(out&&(!visible.includes(parseCareAnswer(out.answer).conclusion.slice(0,12))))
   issues.push('VISIBLE_CONCLUSION_MISMATCH');
  if(i===0&&out){
   if(out.answerMode!=='kb_answer')issues.push('REVIEWED_SOURCE_MISSING_IN_REAL_REACT');
   if(!out.grounding.canonicalUnitIds.some(x=>x.endsWith('sexIdentification')))
    issues.push('REVIEWED_SPECIES_FACT_NOT_BOUND');
   if(out.sources.length===0||urls.length===0)issues.push('NO_CLICKABLE_SOURCE_LINK');
  }
  if(i===1&&out){
   if(out.answerMode==='kb_answer'||out.grounding.canonicalUnitIds.length)
    issues.push('UNREVIEWED_DIAGNOSIS_MISLABELED_RAG');
   if(out.sources.length||urls.length)issues.push('UNCITED_AI_HAS_FAKE_SOURCES');
  }
  if(out&&out.sources.length!==urls.length)issues.push('CITATION_LINK_COUNT_DISAGREEMENT');
   if(pageErrors.some(x=>x!=='WebSocket closed without opened.'))issues.push('PAGE_JAVASCRIPT_ERRORS');  const shot=base+'_turn_'+(i+1)+'.png';
  await page.screenshot({path:shot,fullPage:false});
  const row={turn:i+1,question:questions[i],ms:Date.now()-t0,
   requestHistoryCount:body?.history?.length??null,answerMode:out?.answerMode??null,
   answer:out?.answer??null,sourceCount:out?.sources.length??0,
   sources:out?.sources??[],displayed:visible.slice(0,1800),
   urls,stages:eventLog.filter(x=>x.event==='progress'&&x.elapsedMs>=t0-started)
    .map(x=>(x.value as any).stage),
   errors:issues,waitError,screenshot:shot};
   turns.push(row);
   report.status=issues.length?'FAILED_FIRST_DIVERGENCE':'TURN_'+(i+1)+'_PASS';
   save();  console.log('AQUA_ACTUAL_REACT_INTENT_FIRST_TURN',JSON.stringify({
   turn:row.turn,ms:row.ms,question:row.question,history:row.requestHistoryCount,
   answerMode:row.answerMode,sources:row.sourceCount,
   visibleSnippet:row.displayed.slice(0,240),errors:row.errors,
  }));
  if(issues.length)break;
 }
 report.pageErrors=pageErrors;
 report.totalMs=Date.now()-started;
 report.status=turns.length===3&&turns.every(t=>t.errors.length===0)
  ?'REAL_REACT_THREE_TURN_TECH_PASS_SCIENCE_HOLD':'FAILED_FIRST_DIVERGENCE';
 save();
 console.log('AQUA_ACTUAL_REACT_INTENT_FIRST_FINAL',JSON.stringify({
  status:report.status,turns:turns.length,totalMs:report.totalMs,
  history:turns.map(t=>t.requestHistoryCount),issues:turns.flatMap(t=>t.errors),
  file:base+'.json',previewOrigin:origin,
 }));
 if(report.status!=='REAL_REACT_THREE_TURN_TECH_PASS_SCIENCE_HOLD')process.exitCode=2;
}finally{
 await browser?.close();
 if(server)await new Promise<void>(resolve=>server!.close(()=>resolve()));
 await preview?.close();
 if(prior===undefined)delete process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
 else process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT=prior;
 if(prevOnepass===undefined)delete process.env.AQUA_M0_ONEPASS_TASK_PILOT;
 else process.env.AQUA_M0_ONEPASS_TASK_PILOT=prevOnepass;
}
