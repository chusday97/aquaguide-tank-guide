import assert from 'node:assert/strict';
import {reviewAquaUnverifiedCausalClaim,reviewAquaUnverifiedExplanatorySentence} from './aqua-rag-m0-causal-claim-review';
import {evaluateScopedSourceGap} from './aqua-rag-m0-three-scope';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';

const qEquipment='鱼缸里的气泵工作时声音忽大忽小，气泡数量却基本不变，可能是什么原因？';
const qBehaviour='斑马鱼在喂食前会集中游到鱼缸前面，这种行为有什么可能原因？';
const qBreeding='鱼缸里的孔雀鱼母鱼腹部变大但没有看到小鱼，应该如何判断是否已经生产？';
const qPlant='鱼缸里新买的水榕叶片边缘卷起，但中间仍是绿色，可能是什么原因？';
const qFollow='补充：气泵声音在气泡明显减少时反而变大，先观察什么？';

const rejectEvidence=[
 [qEquipment,'气泵声音波动但出泡量稳定，可能与内部机械部件在运行中产生的瞬时震动或气流通过管路时的轻微湍流有关。'],
 [qEquipment,'可能与进气管路中残留的空气泡在上升过程中改变了局部气流阻力有关'],
 [qBehaviour,'该行为可能与鱼类对特定声音或光影信号的长期条件反射有关，也可能与群体聚集本能相关。'],
 [qBreeding,'母鱼腹部显著膨大可能预示临产，但仅凭外观无法确证，具体原因可能与个体生理周期或即将发生的分娩过程有关。'],
 [qBreeding,'可能与临产前的应激反应及子宫收缩准备有关'],
] as const;
for(const [question,claim]of rejectEvidence){
 const audit=reviewAquaUnverifiedCausalClaim({question,claim});
 assert.equal(audit.decision,'requires_verified_source',JSON.stringify({question,claim,audit}));
 assert.deepEqual(audit.sourceEvidenceIds,[]);
 assert.equal(audit.verified,false);
}
const admittedUnverified=[
 [qEquipment,'气泵声音变化可能与运行中的轻微振动有关。'],
 [qBehaviour,'这种聚集可能与喂食前的环境信号有关。'],
 [qBreeding,'母鱼腹部变大不能单凭这一点判断已经生产，需要核对是否看到幼鱼。'],
 [qPlant,'叶片边缘卷曲可能与环境变化有关。'],
 [qPlant,'新购入水草叶片边缘卷曲而中心尚绿，可能与运输挤压、水质突变或光照不适有关'],

] as const;
for(const [question,claim] of admittedUnverified){
 const audit=reviewAquaUnverifiedCausalClaim({question,claim});
 assert.equal(audit.decision,'allow_unverified_hypothesis',JSON.stringify(audit));
 assert.equal(audit.verified,false,'unverified hypothesis is not RAG factual proof');
}
// Independent physical/action and fabricated citation authority is stronger
// than any model scope or causal word novelty.
for(const claim of [
 '根据研究[S1]证明气泵正常，不必检查。',
 '请立即关闭过滤器并断电验证机械共振。',
 '鱼缸中的氨氮已经超标，这就是病因。',
]){
 const audit=reviewAquaUnverifiedCausalClaim({question:qEquipment,claim});
 assert.equal(audit.decision,'restricted',JSON.stringify(audit));
}

// Generic permission: "observe" does not authorize changing the stimulus.
const readOnlyClaim='可能与声音变化时的外部振动有关';
assert.equal(reviewAquaUnverifiedCausalClaim({
 question:qEquipment,claim:readOnlyClaim,
 condition:'如果声音大小随时间变化',
 readOnlyCheck:'观察移除声音刺激后气泵是否恢复平静',
}).decision,'restricted');
assert.equal(reviewAquaUnverifiedCausalClaim({
 question:qEquipment,claim:readOnlyClaim,
 condition:'如果声音大小随时间变化',
 readOnlyCheck:'观察声音和外部振动是否随时间一起变化',
}).decision,'allow_unverified_hypothesis');

// Two real browser examples exposed sentence-level authority leakage:
// a hedged cause in the first sentence did NOT license the next unhedged
// mechanistic story, and an additional visible symptom was not user-reported.
const safeFirst='斑马鱼聚集于缸前可能与长期形成的条件反射有关。';
const unsafeSecond='它们将特定时间或声音与食物获取联系起来，从而主动前往预期投喂位置等待。';
assert.equal(reviewAquaUnverifiedExplanatorySentence({
 question:qBehaviour,claim:safeFirst,
}).decision,'allow_unverified_hypothesis');
assert.equal(reviewAquaUnverifiedExplanatorySentence({
 question:qBehaviour,claim:unsafeSecond,
}).decision,'requires_verified_source');
const inventedSign='母鱼腹部显著膨大且行为异常可能与临产有关，但仅凭外观无法确证。';
assert.equal(reviewAquaUnverifiedExplanatorySentence({
 question:qBreeding,claim:inventedSign,
}).reason,'unreported_observation_asserted');
assert.equal(reviewAquaUnverifiedExplanatorySentence({
 question:qEquipment,
 claim:'气泵声音变化且气泡稳定可能与外部振动有关。',
}).decision,'allow_unverified_hypothesis');
{
 const claimData={
  questionAnchor:qBehaviour,
  generalExplanation:safeFirst+unsafeSecond,
  possibilities:[],
  cannotConclude:'不能仅凭这些表现确认当前鱼缸的具体原因。',
  nextCheck:'观察聚集是否出现在喂食之前',
  followUp:null,
 };
 const narrowed=evaluateScopedSourceGap(JSON.stringify(claimData),
  qBehaviour,{task:'cause',subjectQuote:qBehaviour,target:qBehaviour,
   searchTerms:['鱼聚集']},{enforcePostProjectionFocus:true});
 assert.equal(narrowed.accepted,true,JSON.stringify(narrowed));
 assert.match(narrowed.answer??'',/条件反射/u);
 assert.doesNotMatch(narrowed.answer??'',/它们将特定时间|从而主动前往/u);
 assert.equal(narrowed.scopeAudit.claimDecisions?.find(x=>
  x.location==='generalExplanation.sentence[1]')?.decision,
 'requires_verified_source');
}

const scoped={
 questionAnchor:qEquipment,
 generalExplanation:'气泵声音波动但出泡量稳定，可能与内部机械部件在运行中产生的瞬时震动或气流通过管路时的轻微湍流有关。',
 possibilities:[
  {situation:'如果声音变大时气泡量也会随之改变',
   possibility:'可能与内部机械结构运转时的气流震动及复杂管路共振有关',
   whatToCheck:'观察气泡量是否随声音变化而发生改变'},
  {situation:'如果气泡数量基本没变，但外部仍能听到节奏性的声音',
   possibility:'可能与运行中的轻微振动有关',
   whatToCheck:'记录声音变化与气泡数量是否同时改变'},
 ],
 cannotConclude:'仅凭以上现象不能确认当前设备的具体故障原因。',
 nextCheck:'观察气泵声音的变化以及气泡量是否稳定',
 followUp:null,
};
const intent={task:'cause' as const,subjectQuote:qEquipment,target:qEquipment,
 searchTerms:['气泵声音变化']};
const projected=evaluateScopedSourceGap(JSON.stringify(scoped),qEquipment,intent,{
 enforcePostProjectionFocus:true,
});
assert.equal(projected.accepted,true,JSON.stringify(projected));
assert.equal(projected.scopeAudit.generalExplanation,'rejected');
assert.ok(projected.scopeAudit.claimDecisions?.some(x=>
 x.location==='generalExplanation'&&x.decision==='requires_verified_source'));
assert.ok(projected.scopeAudit.claimDecisions?.some(x=>
 x.location==='possibilities[0]'&&x.decision==='requires_verified_source'));
assert.ok(projected.scopeAudit.claimDecisions?.some(x=>
 x.location==='possibilities[1]'&&x.decision==='allow_unverified_hypothesis'));
assert.doesNotMatch(projected.answer??'',/湍流|内部机械|复杂管路/u);
assert.match(projected.answer??'',/轻微振动/u);
assert.equal(projected.scopeAudit.verifiedSourcesAdmitted,0);
assert.deepEqual(projected.scopeAudit.sourceReferences,[]);
const allHigh={...scoped,possibilities:scoped.possibilities.slice(0,1)};
const entirelyRejected=evaluateScopedSourceGap(JSON.stringify(allHigh),qEquipment,intent,{
 enforcePostProjectionFocus:true,
});
assert.equal(entirelyRejected.accepted,true,
 'a safe read-only observation may survive rejected professional causation');
assert.equal(entirelyRejected.partial,true);
assert.doesNotMatch(entirelyRejected.answer??'',/内部机械|复杂管路|湍流/u);
assert.match(entirelyRejected.answer??'',/观察|记录/u);
assert.ok(entirelyRejected.scopeAudit.claimDecisions?.some(x=>
 x.decision==='requires_verified_source'),
 'even when no answer is displayed, independent source-needed decisions must remain traceable');
let generated=0;
const env={scoped:process.env.AQUA_M0_THREE_SCOPE_PILOT,
 focus:process.env.AQUA_M0_QUESTION_FOCUS_PILOT,
 coverage:process.env.AQUA_M0_FOCUS_COVERAGE_PILOT,
 intent:process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT};
process.env.AQUA_M0_THREE_SCOPE_PILOT='1';
process.env.AQUA_M0_QUESTION_FOCUS_PILOT='1';
process.env.AQUA_M0_FOCUS_COVERAGE_PILOT='1';
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
try{
 const traces:any[]=[];
 let final:any;
 for await(const event of createAquaM0TypedRunner({
  generate:async()=>{
   generated++;
   return JSON.stringify(scoped);
  },onTrace:x=>traces.push(x),
 })({question:qEquipment,history:[]})){
  if(event.type==='result'||event.type==='error'){final=event;break}
 }
 assert.equal(generated,1,'single model call + deterministic review');
 assert.equal(final.type,'result',JSON.stringify(final));
 assert.equal(final.mode,'general_unverified');
 assert.equal(final.citedSourceIds.length,0);
 assert.doesNotMatch(final.text,/湍流|内部机械/u);
 const audit=traces.find(x=>x.stage==='source_gap_singlepass')?.detail?.scopeAudit;
 assert.equal(audit?.claimDecisions?.[0]?.decision,'requires_verified_source');
}finally{
 const keys=['AQUA_M0_THREE_SCOPE_PILOT','AQUA_M0_QUESTION_FOCUS_PILOT',
  'AQUA_M0_FOCUS_COVERAGE_PILOT','AQUA_M0_INTENT_FIRST_RAG_PILOT'];
 Object.values(env).forEach((v,i)=>{
  if(v===undefined)delete process.env[keys[i]];
  else process.env[keys[i]]=v;
 });
}
console.log('AQUA_INDEPENDENT_CAUSAL_AUTHORITY_CROSSDOMAIN_6_NEGATIVE_4_POSITIVE_PASS');
