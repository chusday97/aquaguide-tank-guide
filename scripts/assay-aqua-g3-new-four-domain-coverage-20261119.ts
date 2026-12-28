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
import {isAquaG3AcceptedFirstTurn} from './aqua-g3-crossdomain-acceptance-gate';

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
  first:'一条新入缸的鱼白天躲在角落，但夜里偶尔出来，呼吸却一直很急促。怎样区分适应环境的紧张与需要重视的异常？',
  follow:'补充：把房间灯光调暗后它会游出来一会儿，但呼吸仍显得急促，其他鱼没有这个现象。这两条新观察分别支持什么？'},
 {domain:'plant',
  first:'水榕旧叶开始泛黄、有一些针孔，新长出的叶子却暂时完整。怎么根据现有专业资料区分营养问题和叶片自然变化？',
  follow:'补充：三天后旧叶的孔洞变多，新叶还是完整的；同缸另一株水草也出现了旧叶发黄，但没有孔洞。这些新结果会怎样改变判断？'},
 {domain:'water',
  first:'已经运行几个月的鱼缸突然变成乳白色，看不出明显颗粒，也不是刚开缸。有哪些可靠原因，以及怎样区分微生物与细小漂浮物？',
  follow:'补充：隔了一个晚上，光照下能看到少量极细悬浮颗粒减少，但乳白雾状浑浊仍没消失。这能分别支持或削弱哪些方向？'},
 {domain:'equipment',
  first:'过滤器出水一直看着正常，但鱼缸柜体时不时出现轻微嗡响。为了安全不拆电器，怎样从外部区分震动传递与内部异常？',
  follow:'补充：再次响起时我从外面看见泵体轻微移动，紧贴柜板就有明显嗡鸣，而出水量看起来没有下降。这项新观察会改变什么判断？'}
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
  'g3_source_relevance_audit'
 ].includes(t.stage));
 const r={domain,phase,http,elapsedMs:Date.now()-since,
  questionSha:createHash('sha256').update(question).digest('hex').slice(0,12),
  historyTurns:history.length,answerChars:answer.length,
  answerExcerpt:answer.slice(0,500),
  sourceURLs:(result?.sources??[]).map(s=>s.url),
  qualityStatus:result?.qualityGate?.status??'no_quality_result',
  issueCodes:result?.qualityGate?.issueCodes??[],
  userTaskCompleted:result?.qualityGate?.status==='pass',
  evidenceLinks:(result?.sources??[]).length>0,
  events,reviewerAudits:audits.map(t=>({stage:t.stage,detail:t.detail})),
  modelTrace:trace.filter(t=>/model_call_timing|reviewer_error|review_unavailable|g3_multi_reviewed_model_failure/.test(t.stage))
   .map(t=>({stage:t.stage,detail:t.detail}))};
 console.log('AQUA_G3_NEW_DOMAIN_COVERAGE_HTTP_TWO_TURN',JSON.stringify(r));
 rows.push(r);
 return{answer,accepted:isAquaG3AcceptedFirstTurn({
  http,answer,qualityStatus:r.qualityStatus,
  sourceURLs:r.sourceURLs,events
 })};
};
try{
 const filtered=tasks.filter(t=>!process.env.AQUA_G3_NEW_DOMAIN
  ||t.domain===process.env.AQUA_G3_NEW_DOMAIN);
 if(!filtered.length)throw Error('NO_MATCHING_UNSEEN_DOMAIN');
 for(const t of filtered){
  const first=await send(t.domain,'first',t.first,[]);
  if(first.accepted){
   await send(t.domain,'followup',t.follow,[
    {role:'user',content:t.first},{role:'assistant',content:first.answer}
   ]);
  }else{
   rows.push({domain:t.domain,phase:'followup',status:'NOT_TESTED_NO_ACCEPTED_FIRST_ANSWER'});
   console.log('AQUA_G3_NEW_DOMAIN_COVERAGE_FOLLOWUP_SKIPPED',JSON.stringify({
    domain:t.domain,reason:'FIRST_USER_QUALITY_NOT_PASS'}));
  }
 }
 console.log('AQUA_G3_NEW_DOMAIN_COVERAGE_CROSSDOMAIN_SUMMARY',JSON.stringify(rows.map(r=>({
  domain:r.domain,phase:r.phase,status:'status' in r?r.status:r.qualityStatus,
  answerChars:'answerChars' in r?r.answerChars:0,elapsedMs:'elapsedMs' in r?r.elapsedMs:0
 }))));
}finally{
 await new Promise<void>(resolve=>server.close(()=>resolve()));
 await app.close();
}
