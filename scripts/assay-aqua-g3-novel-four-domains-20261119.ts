/**
 * 2026-11-19 four unseen aquarium domain tasks, TRUE local Express SSE.
 * No scripted source answers, no invented previous assistant response.
 * Only a successful actual first result may be passed into history2.
 * G3 scientific quality remains a separate gate from HTTP 200.
 */
import {createAquaV2FrontendPreviewApp} from './serve-aqua-v2-frontend-preview';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {getAquaModelScopeConfig} from '../apps/api/src/aquarium-qa-modelscope-provider';
import {createHash} from 'node:crypto';
import {writeFileSync} from 'node:fs';
import {isAquaG3AcceptedCausalFirstTurn} from './aqua-g3-crossdomain-acceptance-gate';

Object.assign(process.env,{
 AQUA_M0_INTENT_FIRST_RAG_PILOT:'1',
 AQUA_M0_FOCUS_COVERAGE_PILOT:'1',
 AQUA_G3_DOCUMENT_FIRST_CANARY:'1',
 AQUA_G3_FUSED_RANK_WRITE_CANARY:'1',
 AQUA_G3_SEPARATE_GAP_RANK_CANARY:'1',
 AQUA_G3_MISSING_REVIEWER_ATOM_CANARY:'1',
 AQUA_G3_REVIEW_COMPACT_CANARY:'1',
 AQUA_G3_TASK_EFFECT_PROOF_CANARY:'1',
 AQUA_G3_DISCRIMINATING_CHECK_CANARY:'1',
 AQUA_G3_EVIDENCE_TASK_RELATION_CANARY:'1',
 AQUA_G3_ANSWER_PROVIDER:'modelscope',
 AQUA_G3_MODELSCOPE_REVIEWER_BOUNDED_CANARY:'1',
 AQUA_G3_MODELSCOPE_TRANSPORT_RETRY_CANARY:'0',
 AQUA_G3_MULTI_REVIEWED_EXPLANATION_CANARY:'1',
 AQUA_G3_UNIFIED_REVIEWED_FACT_CANARY:'1',
 AQUA_G3_DYNAMIC_PUBLISHER_CANARY:'0',
 AQUA_G3_CROSS_TURN_EVIDENCE_CANARY:'1',
 AQUA_G3_REAL_WRITER_ATOMIC_REVIEW_CANARY:'1',
 AQUA_G3_MULTI_SOURCE_FOLLOWUP_REVIEW_CANARY:'1',
 AQUA_G3_OUTCOME_RELATION_SECOND_REVIEW_CANARY:'1',
 AQUA_G3_MULTI_VISIBLE_OUTCOME_AUDIT_CANARY:'1',
 AQUA_G3_FOLLOWUP_DIAG_CANARY:'1'
});
const cfg=getAquaModelScopeConfig();
if(!cfg.apiKey)throw Error('REAL_MODELSCOPE_KEY_REQUIRED');
const tasks=[
 {domain:'fish_health',
  first:'同一缸红绿灯鱼中只有一条一直缩着鱼鳍，暂时没有白点、擦伤，也还能进食。它可能说明什么？怎样把水环境问题和单鱼异常区分开？',
  follow:'补充：今天那条鱼的鳍仍然收拢，其他鱼展开正常；而且这条鱼不再主动争食。和昨天的情况相比，这两个新结果会改变什么判断？'},
 {domain:'plant',
  first:'一株椒草新长出的叶子很小、颜色发浅，旧叶却还是深绿色，没有明显破洞。能从专业资料判断哪些可能性，又该如何区分？',
  follow:'补充：一周后新叶仍偏小、较浅，旧叶开始在边缘发黄，旁边另一株椒草的新叶大小正常。这会支持或削弱什么解释？'},
 {domain:'water',
  first:'运行半年的鱼缸在清理过滤棉后出现淡白色雾状浑浊，鱼没有浮头。怎样区分细悬浮颗粒和生物过滤变化，而不是立即把它当成新缸问题？',
  follow:'补充：24小时后可见漂浮小颗粒少了，但是淡白色雾气仍在；水温和鱼呼吸看起来没有新变化。这个新结果应该怎样改变判断？'},
 {domain:'equipment',
  first:'同一鱼缸的两个温度计读数相差三度，但加热器显示灯还正常。怎么安全地区分测温位置差异和设备本身的异常，不做带电拆装？',
  follow:'补充：把两个温度计放到同一处以后读数依然相差三度，鱼没有明显异常。下一步应该更相信哪一类证据？'}
] as const;
const observations:Array<{stage:string;detail?:unknown}>=[];
const app=await createAquaV2FrontendPreviewApp({
 enabled:true,withVite:false,maxPreviewRequests:12,
 runner:createAquaM0TypedRunner({onTrace:t=>observations.push(t)})
});
const server=app.app.listen(0,'127.0.0.1');
await new Promise<void>((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject)});
const addr=server.address();if(!addr||typeof addr==='string')throw Error('NO_LOCAL_ADDRESS');
const endpoint='http://127.0.0.1:'+addr.port+'/api/v1/aquarium-qa/ask/stream';
const rows=[];
const send=async(domain:string,phase:'first'|'followup',question:string,
 history:Array<{role:'user'|'assistant';content:string}>)=>{
 const since=Date.now(),at=observations.length;
 let http=0,body='';
 try{
  const response=await fetch(endpoint,{method:'POST',
   headers:{'content-type':'application/json','accept':'text/event-stream'},
   body:JSON.stringify({question,history}),signal:AbortSignal.timeout(110000)});
  http=response.status;body=await response.text();
 }catch(e){body='TRANSPORT_ERROR:'+String(e instanceof Error?e.name:'unknown');}
 const data=new Map<string,unknown>(),events:string[]=[];
 for(const part of body.split(/\r?\n\r?\n/u)){
  const event=part.match(/^event: ([a-z_]+)/mu)?.[1];
  const raw=part.match(/^data: (.+)$/mu)?.[1];
  if(!event||!raw)continue;
  events.push(event);
  try{data.set(event,JSON.parse(raw))}catch{}
 }
 const answer=(data.get('result') as {answer?:string}|undefined)?.answer??'';
 const result=data.get('result') as {sources?:Array<{url:string}>;qualityGate?:{status?:string,issueCodes?:string[]}}|undefined;
 const trace=observations.slice(at);
 const audits=trace.filter(t=>[
  'g3_cross_turn_independent_condition_effect_audit',
  'g3_cross_turn_second_reviewer_outcome_audit',
  'g3_cross_turn_multi_source_review',
  'g3_verified_source_continuation_route_audit',
  'g3_first_answer_evidence_task',
  'g3_multi_reviewed_retrieval',
  'g3_multi_reviewed_independent_new_claim_audit',
  'g3_document_first_task_quality',
  'g3_verified_publisher_corpus',
  'g3_source_passage_rank',
  'g3_source_relevance_audit',
  'g3_document_first_runtime',
  'g3_writer_claim_admission',
  'g3_multi_reviewed_call_budget',
  'g3_modelscope_transport_attempt'
 ].includes(t.stage));
 const taskAudit=trace.find(t=>t.stage==='g3_first_answer_evidence_task')
  ?.detail as {complete?:boolean;hasSourceSupportedCause?:boolean}|undefined;
 const multiReview=trace.find(t=>t.stage==='g3_multi_reviewed_independent_new_claim_audit')
  ?.detail as {approved?:number}|undefined;
 const independentNewClaimReviewPerformed=trace.some(t=>
  t.stage==='g3_independent_source_review_attempt'
  ||t.stage==='g3_multi_reviewed_independent_new_claim_audit');
 const independentlyReviewedUserTaskComplete=Boolean(
  taskAudit?.complete===true&&taskAudit?.hasSourceSupportedCause===true
  ||multiReview?.approved&&multiReview.approved>0);
 const machineQualityStatus=result?.qualityGate?.status??'no_quality_result';
 const causalAccepted=isAquaG3AcceptedCausalFirstTurn({
  http,answer,qualityStatus:machineQualityStatus,
  sourceURLs:(result?.sources??[]).map(s=>s.url),events,
  independentNewClaimReviewPerformed,
  independentlyReviewedUserTaskComplete
 });
 const r={domain,phase,http,elapsedMs:Date.now()-since,
  questionSha:createHash('sha256').update(question).digest('hex').slice(0,12),
  historyTurns:history.length,answerChars:answer.length,
  answerExcerpt:answer.slice(0,500),
  sourceURLs:(result?.sources??[]).map(s=>s.url),
  qualityStatus:machineQualityStatus,
  issueCodes:result?.qualityGate?.issueCodes??[],
  machineUtilityPass:machineQualityStatus==='pass',
  independentNewClaimReviewPerformed,
  independentlyReviewedUserTaskComplete,
  userTaskCompleted:causalAccepted,
  evidenceLinks:(result?.sources??[]).length>0,
  events,reviewerAudits:audits.map(t=>({stage:t.stage,detail:t.detail})),
  allTraceStageNames:[...new Set(trace.map(t=>t.stage))],
  modelTrace:trace.filter(t=>/model_call_timing|reviewer_error|review_unavailable|g3_multi_reviewed_model_failure|g3_modelscope_api_usage/.test(t.stage))
   .map(t=>({stage:t.stage,detail:t.detail}))};
 console.log('AQUA_G3_NEW_DOMAIN_COVERAGE_HTTP_TWO_TURN',JSON.stringify(r));
 rows.push(r);
 return{answer,accepted:causalAccepted};
};
try{
 const filtered=tasks.filter(t=>!process.env.AQUA_G3_NEW_DOMAIN
  ||t.domain===process.env.AQUA_G3_NEW_DOMAIN);
 if(!filtered.length)throw Error('NO_MATCHING_UNSEEN_DOMAIN');
 for(const t of filtered){
  const first=await send(t.domain,'first',t.first,[]);
  if(first.accepted){
   const followed=await send(t.domain,'followup',t.follow,[
    {role:'user',content:t.first},{role:'assistant',content:first.answer}
   ]);
   rows[rows.length-1]={...rows.at(-1),validTwoTurn:followed.accepted,priorFirstAccepted:true};
  }else{
   const diagnostic=await send(t.domain,'followup',t.follow,[
    {role:'user',content:t.first}
   ]);
   rows[rows.length-1]={...rows.at(-1),
    acceptanceClass:'DIAGNOSTIC_USER_CONTEXT_ONLY_NOT_VALID_HISTORY2',
    validTwoTurn:false,priorFirstAccepted:false};
   console.log('AQUA_G3_NEW_DOMAIN_COVERAGE_DIAGNOSTIC_FOLLOWUP',JSON.stringify({
    domain:t.domain,reason:'FIRST_USER_QUALITY_NOT_PASS',
    modelAnswerChars:diagnostic.answer.length,acceptanceNotCounted:true}));
  }
 }
 writeFileSync('evals/aquarium-qa/AQUA_NEW_FOUR_DOMAIN_REAL_SSE_20261119.json',
  JSON.stringify({at:new Date().toISOString(),model:cfg.model,
   successfulFullUserPaths:rows.filter(r=>'validTwoTurn' in r&&r.validTwoTurn).length,
   meaningOfDiagnostic:'followup with user-only context, not an actual valid USER/ASSISTANT prior pair',
   rows},null,2)+'\n');
 console.log('AQUA_G3_NEW_DOMAIN_COVERAGE_CROSSDOMAIN_SUMMARY',JSON.stringify(rows.map(r=>({
  domain:r.domain,phase:r.phase,status:'status' in r?r.status:r.qualityStatus,
  answerChars:'answerChars' in r?r.answerChars:0,elapsedMs:'elapsedMs' in r?r.elapsedMs:0
 }))));
}finally{
 await new Promise<void>(resolve=>server.close(()=>resolve()));
 await app.close();
}
