/**
 * M0 controlled real model multi-turn test through ORIGINAL CareQaPanel,
 * not isolated Lab. React -> preview SSE bridge -> V2 RAG -> local Ollama.
 * 3 real user turns; max 9 provider calls; first divergence stops.
 * No production, cloud, remote search or UI edits.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {chromium} from 'playwright';
import {assistantAskOutputSchema} from '../src/modules/assistant/assistant.schema';
import {parseCareAnswer} from '../src/components/care/care-answer-presentation';
import {createAquaV2LocalOllamaRunner} from './aqua-v2-local-ollama-runner';
import {createAquaV2FrontendPreviewApp} from './serve-aqua-v2-frontend-preview';
import type {LocalOllamaCall} from './aqua-v2-local-ollama-runner';
// Never overwrite archived real-model QA evidence from an earlier run.
const runId=new Date().toISOString().replace(/[-:.]/gu,'').replace('T','_').replace('Z','Z');
const actionPilot=process.env.AQUA_QA_STOCKING_ACTION_PILOT==='1';
const intentShadow=process.env.AQUA_QA_STRUCTURED_INTENT_AUDIT==='1';
const semanticSafety=process.env.AQUA_QA_SEMANTIC_SAFETY_ESCALATION==='1';
const prefix=semanticSafety?'AQUA_M0_REAL_SEMANTIC_SAFETY_REACT_':intentShadow?'AQUA_M0_REAL_STRUCTURED_INTENT_SHADOW_REACT_':actionPilot?'AQUA_M0_REAL_ACTION_AUTHORITY_REACT_':'AQUA_M0_REAL_REACT_THREE_TURN_QWEN_RUN_';
const base='evals/aquarium-qa/'+prefix+runId;
if(fs.existsSync(base+'.json')||fs.existsSync(base+'.trace.jsonl'))throw new Error('AQUA_REAL_QA_ARCHIVE_COLLISION');
const questions=[
 '红绿灯鱼的社交习性是什么？',
 '我已经有五条了，鱼缸空间不大，是不是应该马上再买三条？',
 '如果暂时不加鱼，我先观察什么能降低风险？',
];
const started=Date.now();
const calls:LocalOllamaCall[]=[];
const events:Array<{type:string;data:unknown;ms:number}>=[];
const posts:Array<Record<string,unknown>>=[];
const rows:Array<Record<string,unknown>>=[];
const errors:string[]=[];
const report:Record<string,unknown>={kind:'REAL_REACT_EXISTING_CARE_PANEL_LOCAL_QWEN_NOT_SCIENCE_APPROVAL',
 mode:intentShadow?'three-real-turns-with-readonly-semantic-intent-audit':actionPilot?'three-real-turns-with-typed-action-authority':'three-real-turns',
 questions,result:'STARTED',startedAt:new Date(started).toISOString(),actionPilot,intentShadow,semanticSafety,structuredIntentAudits:[],
 actualModelCalls:0,rows,production:'BLOCKED',parentM0:'FAILED',
 externalSearch:false,cloudModel:false,providerBudget:intentShadow?20:actionPilot?13:9,perProviderDeadlineMs:55000};
const store=()=>fs.writeFileSync(base+'.json',JSON.stringify(report,null,2)+'\n');
const log=(kind:string,data:unknown)=>fs.appendFileSync(base+'.trace.jsonl',JSON.stringify({ms:Date.now()-started,kind,data})+'\n');
store();
const local=createAquaV2LocalOllamaRunner({
 model:'qwen3.5:9b',maxModelCalls:intentShadow?20:actionPilot?13:9,perCallTimeoutMs:55000,
 answerTokenLimit:520,enableActionAuthorityPilot:actionPilot,
 enableStructuredIntentShadowAudit:intentShadow,
 enableSemanticCurrentAdditionSafetyPilot:semanticSafety,
 onStructuredIntentAudit:x=>{(report.structuredIntentAudits as unknown[]).push(x);log('structured-intent-shadow',x);store();},
 onCall:e=>{
  calls.push(e);log('provider',e);report.actualModelCalls=calls.filter(c=>c.phase==='started').length;
  report.lastProviderPhase=e.kind+':'+e.phase;store();
 },
});
const app=await createAquaV2FrontendPreviewApp({
 enabled:true,runner:local.runner,
 onLegacyEventForTesting:(type,data)=>{
  events.push({type,data,ms:Date.now()-started});
  log('legacy-sse',{type,data});
  report.lastEvent=type;store();
 },
});
const server=app.app.listen(0,'127.0.0.1');
await new Promise<void>(r=>server.once('listening',r));
const address=server.address();assert.ok(address&&typeof address!=='string');
const origin='http://127.0.0.1:'+address.port;
let browser:Awaited<ReturnType<typeof chromium.launch>>|null=null;
let page:Awaited<ReturnType<Awaited<ReturnType<typeof chromium.launch>>['newPage']>>|null=null;
try{
 browser=await chromium.launch({headless:true});
 page=await browser.newPage({viewport:{width:390,height:844}});
 page.on('pageerror',e=>{errors.push(e.message);log('page-error',e.message);});
 page.on('request',request=>{
  if(request.url().endsWith('/api/v1/aquarium-qa/ask/stream')){
   const body=request.postDataJSON() as Record<string,unknown>;
   posts.push(body);log('user-request',body);
  }
 });
 await page.route('**/*',route=>{
  const url=route.request().url();
  if(url.startsWith(origin+'/')||url.startsWith('data:')||url.startsWith('blob:'))return route.continue();
  return route.abort('blockedbyclient');
 });
 await page.goto(origin+'/care',{waitUntil:'domcontentloaded',timeout:30000});
 await page.getByRole('button',{name:/Ask Aqua AI|Search symptoms|症状搜索|AI 诊断/i}).first().click({timeout:30000});
 await page.locator('[data-care-qa-panel]').waitFor({timeout:15000});
 const composer=page.locator('#care-qa-question');
 const submit=page.locator('[data-care-qa-composer] button[type=submit]');
 for(let i=0;i<questions.length;i++){
  const priorResults=events.filter(e=>e.type==='result').length;
  await composer.fill(questions[i]!);
  report.status='TURN_SUBMIT_'+(i+1);store();
  await submit.click();
  await page.waitForFunction(({turn})=>{
   const completedHistory=document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length;
   return completedHistory===turn && Boolean(document.querySelector('[data-care-qa-result]'))
    && !document.querySelector('[data-care-qa-progress]');
  },{turn:i},{timeout:130000});
  const completed=events.filter(e=>e.type==='result');
  const finalEvent=completed.at(-1);
  const issues:string[]=[];
  if(completed.length!==priorResults+1)issues.push('EXPECTED_EXACTLY_ONE_FINAL_SSE_EVENT');
  if(!finalEvent)issues.push('NO_FINAL_SSE');
  const final=finalEvent?assistantAskOutputSchema.safeParse(finalEvent.data):null;
  if(final&&!final.success)issues.push('LEGACY_SCHEMA_REJECTED');
  const output=final?.success?final.data:null;
  const displayed=await page.locator('[data-care-qa-result]').innerText();
  const links=await page.locator('[data-care-qa-result] a[href^="https://"]').evaluateAll(
   els=>els.map(el=>(el as HTMLAnchorElement).href));
  const request=posts.at(-1) as {question?:string;history?:unknown[]} | undefined;
  if(request?.question!==questions[i])issues.push('QUESTION_MISMATCH');
  if(request?.history?.length!==i*2)issues.push('HISTORY_NOT_0_2_4');
  // Pronoun follow-ups may correctly omit the full species name. Check the
  // first turn for identity; later turns are audited against their actual
  // preserved 0→2→4 history and fish/stocking context separately.
  if(i===0&&!displayed.includes('红绿灯鱼'))issues.push('FIRST_TURN_SPECIES_NOT_IDENTIFIED');
  if(i>0&&!/(?:鱼|群游|同伴|饲养)/u.test(displayed))issues.push('FOLLOWUP_AQUARIUM_SUBJECT_NOT_EVIDENT');
  // CareAnswerView intentionally renders a parsed conclusion and next steps;
  // its visible text is not a byte-for-byte copy of the raw SSE answer.
  const visibleConclusion=output?parseCareAnswer(output.answer).conclusion:'';
  if(output&&visibleConclusion&&!displayed.includes(visibleConclusion.slice(0,18)))issues.push('DISPLAY_CONCLUSION_MISSING');
  if(output&&output.sources.length!==links.length)issues.push('CITATION_LINKS_MISMATCH');
  if(links.some(x=>!x.startsWith('https://')))issues.push('INVALID_LINK');
  if(i===0&&output&&!output.grounding.canonicalUnitIds.includes('species:sp_0431:socialBehavior'))issues.push('FIRST_TURN_REVIEWED_SOURCE_NOT_CITED');
  if(actionPilot&&i===1){
   if(!displayed.includes('现有信息不足以批准补鱼'))issues.push('UNAUTHORIZED_STOCKING_NOT_BLOCKED');
   if(!displayed.includes('群游建议的数量只描述物种习性'))issues.push('STOCKING_REASON_NOT_VISIBLE');
   if(/再分次谨慎扩充|每次加2条/u.test(displayed))issues.push('UNSAFE_STOCKING_REMAINED');
  }
  if(actionPilot&&i===2){
   if(displayed.includes('现有信息不足以批准补鱼'))issues.push('OBSERVATION_TURN_OVERBLOCKED');
   if(!/(?:观察|鱼缸实际水量|确认)/u.test(displayed))issues.push('OBSERVATION_RESPONSE_MISSING');
  }
  if(errors.length)issues.push('PAGE_ERROR');
  const screenshot=base+'_turn_'+(i+1)+'.png';
  await page.screenshot({path:screenshot,fullPage:false});
  const row={turn:i+1,question:questions[i],historyLength:request?.history?.length,
   sourceIds:output?.sources.map(s=>s.id)??[],citationUnitIds:output?.grounding.canonicalUnitIds??[],
   answer:output?.answer??null,displayed,issues,screenshot};
  rows.push(row);report.status=issues.length?'FAILED_FIRST_DIVERGENCE':'TURN_'+(i+1)+'_PASS';
  report.lastTurn=i+1;store();log('turn-review',row);
  console.log('AQUA_REAL_REACT_TURN',JSON.stringify({turn:i+1,history:row.historyLength,
    answerLength:output?.answer.length,citationUnitIds:row.citationUnitIds,issues}));
  if(issues.length)break;
 }
 report.elapsedMs=Date.now()-started;
 report.actualModelCalls=calls.filter(c=>c.phase==='started').length;
 report.pageErrors=errors;
 report.status=rows.length===3&&rows.every(r=>(r.issues as string[]).length===0)
  ?'THREE_REAL_REACT_TURNS_PASS_NOT_M0':'FAILED_FIRST_DIVERGENCE';
 report.finalEventCount=events.filter(e=>e.type==='result').length;
 store();
 console.log('AQUA_REAL_REACT_THREE_TURN_END',JSON.stringify({status:report.status,
  elapsedMs:report.elapsedMs,calls:report.actualModelCalls,history:rows.map(r=>r.historyLength),
  failures:rows.flatMap(r=>r.issues as string[]),out:base+'.json'}));
 if(report.status!=='THREE_REAL_REACT_TURNS_PASS_NOT_M0')process.exitCode=2;
}catch(e){
 report.status='FAILED_EXCEPTION';
 report.error=e instanceof Error?e.message:String(e);
 report.elapsedMs=Date.now()-started;report.pageErrors=errors;store();
 console.log('AQUA_REAL_REACT_THREE_TURN_EXCEPTION',JSON.stringify({error:report.error,
  calls:report.actualModelCalls,rowsDone:rows.length,out:base+'.json'}));
 process.exitCode=2;
}finally{
 try{await page?.close()}catch{}
 try{await browser?.close()}catch{}
 server.closeAllConnections();
 await new Promise<void>(r=>server.close(()=>r()));
 await app.close();
 store();
}
