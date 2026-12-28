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

Object.assign(process.env,{
 AQUA_M0_INTENT_FIRST_RAG_PILOT:'1',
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
 AQUA_G3_MODELSCOPE_TRANSPORT_RETRY_CANARY:'1',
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
  first:'我养的鱼这几天偶尔在水中失去平衡，特别是往下游的时候会摇晃。要用什么依据判断这是否与最近的水质变化有关？',
  follow:'补充：今天上午测到水质读数比前两天起伏大，它往下游吃力的次数也在那个时段明显增加。这个新增观察能支持什么？'},
 {domain:'plant',
  first:'一株刚转入鱼缸的水草原先有宽厚叶片，最近那批旧叶开始逐渐变薄，新长的叶子反而更细小。这和缺肥怎么区分？',
  follow:'补充：我查看旧照片确认，变薄的都来自入缸前的大叶子，细小的新叶在继续生长；没有观察到同缸其他水草一起变化。这些结果分别说明什么？'},
 {domain:'water',
  first:'我刚整理完底砂，鱼缸水变得灰白，仔细看还能看见漂浮的细粉。哪些资料能帮我判断是底砂颗粒还是别的原因？',
  follow:'补充：几个小时以后我看见有些灰白细粉已经沉到了缸底，同时水里的悬浮颗粒减少了，但水面还留着淡淡的白雾。这些新结果分别支持什么？'},
 {domain:'equipment',
  first:'鱼缸气泵运行时柜子旁有敲击声音，气泡量看起来没有减少。我不想拆开电器，怎么判断声音可能来自哪里？',
  follow:'补充：我刚看到气泵在柜面轻微移动，然后碰到柜侧发出咚咚声；同时出气泡的多少看不出变化。这个新证据能说明什么？'}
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
  'g3_first_answer_evidence_task'
 ].includes(t.stage));
 const r={domain,phase,http,elapsedMs:Date.now()-since,
  questionSha:createHash('sha256').update(question).digest('hex').slice(0,12),
  historyTurns:history.length,answerChars:answer.length,
  answerExcerpt:answer.slice(0,500),
  sourceURLs:(result?.sources??[]).map(s=>s.url),
  qualityStatus:result?.qualityGate?.status??'no_quality_result',
  issueCodes:result?.qualityGate?.issueCodes??[],
  events,reviewerAudits:audits.map(t=>({stage:t.stage,detail:t.detail})),
  modelTrace:trace.filter(t=>/model_call_timing|reviewer_error|review_unavailable/.test(t.stage))
   .map(t=>({stage:t.stage,detail:t.detail}))};
 console.log('AQUA_G3_UNSEEN_REAL_HTTP_TWO_TURN',JSON.stringify(r));
 rows.push(r);
 return answer;
};
try{
 const filtered=tasks.filter(t=>!process.env.AQUA_G3_UNSEEN_DOMAIN
  ||t.domain===process.env.AQUA_G3_UNSEEN_DOMAIN);
 if(!filtered.length)throw Error('NO_MATCHING_UNSEEN_DOMAIN');
 for(const t of filtered){
  const first=await send(t.domain,'first',t.first,[]);
  if(first){
   await send(t.domain,'followup',t.follow,[
    {role:'user',content:t.first},{role:'assistant',content:first}
   ]);
  }else{
   rows.push({domain:t.domain,phase:'followup',status:'NOT_TESTED_NO_REAL_FIRST_RESULT'});
   console.log('AQUA_G3_UNSEEN_REAL_FOLLOWUP_SKIPPED',JSON.stringify({
    domain:t.domain,reason:'NO_REAL_FIRST_ASSISTANT_TURN'}));
  }
 }
 console.log('AQUA_G3_UNSEEN_REAL_CROSSDOMAIN_SUMMARY',JSON.stringify(rows.map(r=>({
  domain:r.domain,phase:r.phase,status:'status' in r?r.status:r.qualityStatus,
  answerChars:'answerChars' in r?r.answerChars:0,elapsedMs:'elapsedMs' in r?r.elapsedMs:0
 }))));
}finally{
 await new Promise<void>(resolve=>server.close(()=>resolve()));
 await app.close();
}
