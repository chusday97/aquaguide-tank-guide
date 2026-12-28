/** Real localhost Express SSE + ModelScope:
 * 1st USER question, actual ASSISTANT answer, changed USER observation.
 * No prewritten model answers, no extra publisher fetch, no production.
 */
import {createAquaV2FrontendPreviewApp} from './serve-aqua-v2-frontend-preview';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {getAquaModelScopeConfig} from '../apps/api/src/aquarium-qa-modelscope-provider';

process.env.AQUA_G3_DOCUMENT_FIRST_CANARY='1';
const config=getAquaModelScopeConfig();
if(!config.apiKey)throw Error('REAL_MODELSCOPE_KEY_REQUIRED');
Object.assign(process.env,{
 AQUA_M0_INTENT_FIRST_RAG_PILOT:'1',
 AQUA_G3_DOCUMENT_FIRST_CANARY:'1',
 AQUA_G3_MULTI_REVIEWED_EXPLANATION_CANARY:'1',
 AQUA_G3_UNIFIED_REVIEWED_FACT_CANARY:'1',
 AQUA_G3_UNIFIED_FACT_WRITER_CANARY:'0',
 AQUA_G3_ANSWER_PROVIDER:'modelscope',
 AQUA_G3_MODELSCOPE_TRANSPORT_RETRY_CANARY:'1',
 AQUA_G3_MODELSCOPE_REVIEWER_BOUNDED_CANARY:'1',
 AQUA_G3_DYNAMIC_PUBLISHER_CANARY:'0',
 AQUA_G3_LOCAL_FIELD_DIAGNOSTIC:'1',
 AQUA_G3_FUSED_RANK_WRITE_CANARY:'1'
});
const turns=[
 {name:'first_brief_stopped',q:'鱼缸里两条鱼刚才短暂追咬了一下就停了，能证明鱼缸拥挤吗？从专业资料能区分什么？'},
 {name:'followup_new_persistent_observation',q:'我后来确认新的观察：两条鱼又开始持续追咬，过了一段时间仍没有停。这对刚才关于拥挤的判断意味着什么？'},
 {name:'followup_now_stopped',q:'我刚重新观察：刚才持续追咬的两条鱼现在已经停了，没有再继续追逐。这种新变化会怎样影响刚才的判断？'}
];
// Fresh QA language variants are test requests only, never user-facing
// prebuilt answers or source additions.
const novelVariants:Record<string,typeof turns>={
 alternate_contrast:[
  {name:'fresh_contrast',q:'水族箱里两条鱼追了一阵便分开了，没有继续咬。依据现有专业资料，怎样区分短暂追逐和真正持续攻击？又能否认定空间太挤？'},
  {name:'followup_new_persistent_observation',q:'我又看到两条鱼不停追咬，已经由短暂变成持续。跟前次相比，资料现在支持哪些新判断？'},
  {name:'followup_now_stopped',q:'刚刚两条鱼终于分开、没有再追咬。相比持续攻击的前一轮，现在有哪些判断应当改变？'}
 ],
 next_observation:[
  {name:'fresh_next_observation',q:'同缸鱼偶尔追一下就停，单凭这样能判断拥挤吗？接下来我应该看什么才能区分短暂互动和持续攻击？'},
  {name:'followup_new_persistent_observation',q:'我继续观察后发现追咬没有停止，现在请根据这个新观察更新判断，不要直接断定拥挤。'},
  {name:'followup_now_stopped',q:'今天它们又停下来不再追咬了；对前面的判断有什么新的影响？'}
 ]
};
const requestedVariant=process.env.AQUA_G3_CARE_ASSAY_VARIANT;
const activeTurns=requestedVariant?(novelVariants[requestedVariant]??turns):turns;
const traces:Array<{stage:string;detail?:unknown}>=[];
const selectedTurns=activeTurns.slice(0,process.env.AQUA_G3_CARE_ASSAY_MAX_TURNS
 ?Math.max(1,Math.min(3,Number(process.env.AQUA_G3_CARE_ASSAY_MAX_TURNS))):turns.length);
const preview=await createAquaV2FrontendPreviewApp({
 enabled:true,withVite:false,maxPreviewRequests:6,
 runner:createAquaM0TypedRunner({onTrace:t=>traces.push(t)})
});
const server=preview.app.listen(0,'127.0.0.1');
await new Promise<void>((resolve,reject)=>{
 server.once('listening',resolve);server.once('error',reject);
});
const address=server.address();
if(!address||typeof address==='string')throw Error('LOCAL_SSE_START_FAILED');
const url='http://127.0.0.1:'+address.port+'/api/v1/aquarium-qa/ask/stream';
let history:Array<{role:'user'|'assistant';content:string}>=[];
const rows:Array<Record<string,unknown>>=[];
try{
 for(const [turnIndex,turn] of selectedTurns.entries()){
  const started=Date.now(),start=traces.length;
  let http=0,raw='',error='';
  try{
   const resp=await fetch(url,{method:'POST',headers:{
    'content-type':'application/json',accept:'text/event-stream'},
    body:JSON.stringify({question:turn.q,history}),
    signal:AbortSignal.timeout(130000)});
   http=resp.status;raw=await resp.text();
  }catch(e){error=e instanceof Error?e.message:String(e);}
  const eventMap=new Map<string,unknown>();
  for(const section of raw.split(/\r?\n\r?\n/u)){
   const name=section.match(/^event: ([a-z_]+)/mu)?.[1];
   const item=section.match(/^data: (.+)$/mu)?.[1];
   if(name&&item){try{eventMap.set(name,JSON.parse(item));}catch{}}
  }
  const result=eventMap.get('result') as {answer?:string;
   sources?:Array<{url?:string}>;
   qualityGate?:{status?:string;issueCodes?:string[];
    contextIncrement?:string;usefulNextStep?:string}}|undefined;
  const answer=result?.answer??'';
  const arr=traces.slice(start);
  const lookup=arr.find(x=>x.stage==='g3_multi_reviewed_retrieval')?.detail;
  const writer=arr.find(x=>x.stage==='g3_multi_reviewed_writer_contract')?.detail;
  const writerDiagnostic=arr.find(x=>x.stage==='g3_multi_reviewed_writer_field_diagnostic')?.detail;
  const reviewer=arr.find(x=>x.stage==='g3_multi_reviewed_independent_new_claim_audit')?.detail;
  const field=arr.find(x=>x.stage==='g3_multi_reviewed_field_level_evidence')?.detail;
  const reviewSchemaDiagnostic=arr.find(x=>x.stage==='g3_multi_reviewed_reviewer_schema_diagnostic')?.detail;
  const task=arr.find(x=>x.stage==='g3_multi_reviewed_task_completeness')?.detail;
  const model=arr.filter(x=>x.stage==='qwen_model_call_timing').map(x=>x.detail);
  const callBudgets=arr.filter(x=>x.stage==='g3_multi_reviewed_call_budget')
   .map(x=>x.detail);
  const transportAttempts=arr.filter(x=>x.stage==='g3_modelscope_transport_attempt')
   .map(x=>x.detail);
  const modelFailure=arr.find(x=>x.stage==='g3_multi_reviewed_model_failure')?.detail;
  const noExtraSearch=!arr.some(x=>x.stage==='g3_dynamic_publisher_candidates');
  const recognized=JSON.stringify(lookup).includes('professional_care');
  const approvedCount=(reviewer&&typeof reviewer==='object'
   &&'approved' in reviewer&&typeof reviewer.approved==='number')
   ?reviewer.approved:0;
  const elapsedMs=Date.now()-started;
  const boundedElapsed=elapsedMs<=42_000;
  const passed=http===200&&recognized&&boundedElapsed
   &&approvedCount>0
   &&result?.qualityGate?.status==='pass'&&!answer.includes('PARTIAL')
   &&noExtraSearch
   // A fresh language variant has a different name but is STILL turn 0.
   // Historical harness accidentally treated first questions as followups.
   &&(turnIndex===0
    ||(result.qualityGate?.contextIncrement==='pass'
     &&(turn.name==='followup_new_persistent_observation'
      ?/(?:持续|没停|未停|攻击)/u.test(answer)
      :/(?:停止|停了|已停|不再|没有再继续)/u.test(answer))));
  const row={turn:turn.name,variant:requestedVariant??'baseline',http,
   elapsedMs,boundedElapsed,callBudgets,transportAttempts,modelFailure,
   lookup,writer,writerDiagnostic,reviewer,reviewSchemaDiagnostic,field,task,model,
   quality:result?.qualityGate??null,
   sourceUrls:(result?.sources??[]).map(s=>s.url),
   noExtraSearch,productQAPass:passed,
   answerExcerpt:answer.slice(0,1200),error};
  rows.push(row);
  console.log('AQUA_G3_CARE_REVIEWED_REAL_HISTORY2',JSON.stringify(row));
  history=[...history,{role:'user',content:turn.q},
   {role:'assistant',content:answer}];
 }
 const passed=rows.filter(x=>x.productQAPass).length;
 console.log('AQUA_G3_CARE_REVIEWED_REAL_HISTORY2_SUMMARY',JSON.stringify({
  passed,total:rows.length,physicalOperationsAuthorized:0,
  note:'Local independent reviewer only; professional care physical actions remain HOLD'
 }));
 if(passed!==selectedTurns.length)process.exitCode=2;
}finally{
 await new Promise<void>(resolve=>server.close(()=>resolve()));
 await preview.close();
}
