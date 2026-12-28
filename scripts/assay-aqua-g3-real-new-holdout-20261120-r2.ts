/** Aqua G3 held-out four-domain real ModelScope Writer + independently called
 * Reviewer. One unseen question + one new observation per domain, no retries.
 * Output is a real trace, not a claim of pass. No production DB writes.
 */
import {writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {createAquaV2FrontendPreviewApp} from './serve-aqua-v2-frontend-preview';
import {getAquaModelScopeConfig} from '../apps/api/src/aquarium-qa-modelscope-provider';
const scenarios={
 disease:{
  first:'我有条斑马鱼今天频繁夹背鳍、偶尔蹭缸，但身上没有明显白点，吃东西还很积极。这些迹象能说明是哪一种病吗？有哪些有依据的其他可能？',
  follow:'补充：我记录了换水前后，蹭缸动作变少了，可它的背鳍还是经常夹着，同缸另外几条鱼没有这些表现。这个变化对不同原因有什么影响？'
 },
 mixing:{
  first:'同一个缸内的两条雄性斗鱼先是张鳍展示，之后会穿过水草短暂追逐。哪些观察能区分短暂威吓和持续攻击？现在可以仅凭偶尔分开就说没有风险吗？',
  follow:'补充：今天被追的鱼基本待在同一处躲着，尾鳍有一点破损，主动游出来的次数明显减少。判断应该怎样改变，安全措施有什么前提？'
 },
 water:{
  first:'换过一层滤棉后，缸水像淡淡乳白雾，透明杯静置一阵又能看到底部少量细屑。细屑和细菌性浑浊分别要看哪些依据，不能凭颜色就下结论吧？',
  follow:'补充：两小时后杯底细屑增多，杯上层变清一些，但鱼缸整体仍有白雾，鱼的活动正常。新观察会分别支持或削弱哪些解释？'
 },
 water_alt:{
  first:'昨晚布置草缸时我轻轻挪动了一块石头，之后水体出现漂浮细粉，看过去也像泛白。想比较底砂粉尘与细菌性浑浊，可信原文各支持什么可见迹象？',
  follow:'补充：三个小时后，用杯子取的水上半层变清了，杯底有可见沉积；不过大缸从侧面看仍泛白。我这几个新观察分别更符合哪一种解释，哪些还不能判断？'
 },
 care:{
  first:'我刚种进缸里的茎类水草，宽大的旧叶边缘慢慢透明，顶端却长出窄小的新叶。应怎样区分转水适应和营养不足？',
  follow:'补充：一个月后新叶一直健康，而当初买来时的宽叶多数脱落，同缸另一种草没有这样。现在更有依据的解释是什么，怎样继续判断？'
 }
} as const;
type Domain=keyof typeof scenarios;
const domain=process.env.AQUA_G3_P0_DOMAIN as Domain;
if(!Object.hasOwn(scenarios,domain))throw Error('AQUA_G3_P0_DOMAIN_REQUIRED');
Object.assign(process.env,{
 AQUA_M0_INTENT_FIRST_RAG_PILOT:'1',
 AQUA_G3_DOCUMENT_FIRST_CANARY:'1',
 AQUA_G3_HYBRID_RETRIEVAL_CANARY:'1',
 AQUA_G3_HYBRID_PROVIDER:'bailian',
 AQUA_G3_FUSED_RANK_WRITE_CANARY:'1',
 AQUA_G3_TASK_EFFECT_PROOF_CANARY:'1',
 AQUA_G3_DISCRIMINATING_CHECK_CANARY:'1',
 AQUA_G3_EVIDENCE_TASK_RELATION_CANARY:'1',
 AQUA_G3_REAL_WRITER_ATOMIC_REVIEW_CANARY:'1',
 AQUA_G3_WRITER_REVIEWER_DIAG_CANARY:'1',
 AQUA_G3_ALTERNATIVE_SIDE_REVIEW_CANARY:'1',
 // The previously approved and SHA-rechecked atoms must be compared
 // per source and per newly visible USER outcome, not collapsed into one.
 AQUA_G3_MULTI_VISIBLE_OUTCOME_AUDIT_CANARY:'1',
 AQUA_G3_SOURCE_ISOLATED_REVIEW_CANARY:'1',
 AQUA_G3_FOLLOWUP_DIAG_CANARY:'1',
 AQUA_G3_ANSWER_PROVIDER:'modelscope',
 AQUA_G3_MODELSCOPE_REVIEWER_BOUNDED_CANARY:'1',
 AQUA_G3_MODELSCOPE_TRANSPORT_RETRY_CANARY:'0',
 AQUA_G3_CROSS_TURN_EVIDENCE_CANARY:'1',
 AQUA_G3_FOLLOWUP_OBSERVATION_DELTA_CANARY:'1',
 AQUA_G3_DYNAMIC_PUBLISHER_CANARY:'0',
 DISABLE_HMR:'true'
});
if(!getAquaModelScopeConfig().apiKey)throw Error('MODELSCOPE_KEY_MISSING');
const trace=[];
const app=await createAquaV2FrontendPreviewApp({
 enabled:true,withVite:false,maxPreviewRequests:4,
 runner:createAquaM0TypedRunner({onTrace:item=>trace.push(item)})
});
const srv=app.app.listen(0,'127.0.0.1');
await new Promise((resolve,reject)=>{srv.once('listening',resolve);srv.once('error',reject)});
const addr=srv.address();
if(!addr||typeof addr==='string')throw Error('NO_LOCAL_SSE_PORT');
const endpoint='http://127.0.0.1:'+addr.port+'/api/v1/aquarium-qa/ask/stream';
const round=process.env.AQUA_G3_P0_ROUND||'R2';
if(!/^(?:R2|R3|R4|R5)$/u.test(round))throw Error('AQUA_G3_P0_ROUND_INVALID');
const out='evals/aquarium-qa/AQUA_G3_REAL_NEW_HOLDOUT_'+domain.toUpperCase()+'_20261120_'+round+'.jsonl';
writeFileSync(out,JSON.stringify({type:'header',domain,createdAt:new Date().toISOString(),promptSha:createHash('sha256').update(JSON.stringify(scenarios[domain])).digest('hex'),realWriter:true,realIndependentReviewerCall:true,model:'ModelScope Qwen3.5',bailianSemanticRetrieval:true,sourceSynthesis:false,specialCaseTemplates:false,noRetry:true,productionWrites:false})+'\n',{flag:'wx'});
async function turn(phase,question,history){
 const start=Date.now(),index=trace.length;
 let http=null,text='',transportError=null;
 try{
  const response=await fetch(endpoint,{method:'POST',headers:{'content-type':'application/json',accept:'text/event-stream'},body:JSON.stringify({question,history}),signal:AbortSignal.timeout(120000)});
  http=response.status;text=await response.text();
 }catch(e){transportError=e instanceof Error?e.name+':'+e.message:String(e)}
 const eventTypes=[],events=new Map();
 for(const chunk of text.split(/\r?\n\r?\n/u)){
  const ev=chunk.match(/^event: ([a-z_]+)/mu)?.[1],raw=chunk.match(/^data: (.+)$/mu)?.[1];
  if(!ev||!raw)continue;eventTypes.push(ev);try{events.set(ev,JSON.parse(raw))}catch{}
 }
 const result=events.get('result')||{},answer=result.answer??result.text??'';
 const qa=result.qualityGate||{},slice=trace.slice(index),of=stage=>slice.filter(x=>x.stage===stage).map(x=>x.detail);
 const g3=of('g3_document_first_canary').at(-1)||null;
 const task=of('g3_first_answer_evidence_task').at(-1)||null;
 const atomic=of('g3_independent_source_review_attempt').map(a=>({
  approved:a?.approved?.map(x=>({id:x.id,passageId:x.passageId,text:x.text?.slice?.(0,150)}))||[],
  rejected:a?.rejected?.map(x=>({claimId:x.claimId,reason:x.reason}))||[],
  fields:a?.reviewed?.map(x=>({id:x.id,sourceId:x.sourceId,status:x.status,reason:x.reason,atomicAccepted:x.atomicAccepted,atomicRejectionReason:x.atomicRejectionReason,sourceEffectProofAdmitted:x.sourceEffectProofAdmitted,alternativeCoverage:x.alternativeCoverage,originalEffectQuote:x.originalEffectQuote,questionFocusQuote:x.questionFocusQuote}))||[],
  reviewedBothAlternatives:a?.reviewedBothAlternatives??false,
  taskComplete:a?.taskComplete??false
 }));
 const models=of('qwen_model_call_timing');
 const crossTurnRoute=of('g3_cross_turn_comparison_review_route').at(-1)||null;
 const crossTurnReview=of('g3_cross_turn_multi_source_review').at(-1)||null;
 const crossTurnDisposition=of('g3_cross_turn_independent_condition_effect_audit');
 const crossTurnSecond=of('g3_cross_turn_second_reviewer_outcome_audit');
 const crossTurnLedger=of('g3_cross_turn_ledger_write').at(-1)||null;
 const sourceUrls=(result.sources||[]).map(x=>x.url).filter(Boolean);
 const accepted=Boolean(http===200&&answer.length>80&&qa.status==='pass'&&sourceUrls.length
  &&atomic.some(a=>a.approved.length>0)&&g3?.finalAnswerComplete===true&&task?.complete===true);
 const row={type:'turn',domain,phase,http,question,questionSha:createHash('sha256').update(question).digest('hex').slice(0,16),
 historyLength:history.length,elapsedMs:Date.now()-start,
 transportError,events:eventTypes,answer,answerChars:answer.length,
 sourceUrls,qualityGate:qa,documentQuality:g3,taskQuality:task,
 independentReview:atomic,modelCalls:models,
 crossTurnRoute,crossTurnReview,crossTurnDisposition,crossTurnSecond,crossTurnLedger,
 failures:slice.filter(x=>/error|failure|timeout|rejected|transport/u.test(x.stage)).map(x=>({stage:x.stage,detail:x.detail})).slice(-20),
 accepted};
 writeFileSync(out,JSON.stringify(row)+'\n',{flag:'a'});
 console.log('AQUA_G3_REAL_HOLDOUT_RESULT',JSON.stringify({domain,phase,http,elapsedMs:row.elapsedMs,answerChars:answer.length,sources:sourceUrls.length,qa:qa.status??null,independentReviewerCount:atomic.length,reviewApproved:atomic.reduce((v,a)=>v+a.approved.length,0),reviewRejected:atomic.reduce((v,a)=>v+a.rejected.length,0),document:g3?.status||g3?.outcome||null,taskComplete:task?.complete??false,modelCalls:models.length,followupRoute:crossTurnRoute,followupReviewer:crossTurnReview,
 fieldAudits:crossTurnDisposition.length,secondOutcomeReviews:crossTurnSecond.length,
 accepted,transportError}));
 return row;
}
try{
 const input=scenarios[domain];
 const first=await turn('first',input.first,[]);
 let follow=null;
 if(first.answer)follow=await turn('followup',input.follow,[{role:'user',content:input.first},{role:'assistant',content:first.answer}]);
 else writeFileSync(out,JSON.stringify({type:'skipped',phase:'followup',reason:'first_turn_has_no_answer'})+'\n',{flag:'a'});
 writeFileSync(out,JSON.stringify({type:'summary',domain,firstAccepted:first.accepted,twoTurnAccepted:Boolean(first.accepted&&follow?.accepted),neverInferPassFromHttp200:true})+'\n',{flag:'a'});
 if(!first.accepted||!follow?.accepted)process.exitCode=2;
}finally{await new Promise<void>(resolve=>srv.close(()=>resolve()));await app.close();}
