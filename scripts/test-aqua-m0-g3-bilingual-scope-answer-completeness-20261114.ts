import assert from 'node:assert/strict';
import {CHECKED_GENERAL_FACTS} from './aqua-rag-m0-checked-general-facts';
import {
 AQUA_CAUSAL_QUOTE_PROOFS,mapAquaApprovedCausalStatements,
 mapAquaSourceBoundVisibleStatements,resolveAquaRegisteredAtomicProof
} from './aqua-rag-m0-source-cause-ranker';
import {mapReviewedRemaining23AtomScopes} from './aqua-rag-m0-remaining-23-atomic-audit';
import {projectAquaDynamicDraftForReview,type DynamicEvidence}
 from './aqua-rag-m0-dynamic-grounded-writer';
import {evaluateAquaClaimDispositions} from './aqua-rag-m0-claim-disposition';
import {parseCareAnswer} from '../src/components/care/care-answer-presentation';

const mapEvidence=(question:string,topic:string):DynamicEvidence[]=>{
 const facts=CHECKED_GENERAL_FACTS.filter(x=>x.topic===topic);
 const ranked=mapAquaApprovedCausalStatements(question,facts);
 const visible=mapAquaSourceBoundVisibleStatements(facts);
 const limited=mapReviewedRemaining23AtomScopes(facts);
 const causal=new Set(AQUA_CAUSAL_QUOTE_PROOFS.filter(p=>
  p.semanticRelation==='causal').map(p=>p.factId));
 return facts.map(f=>({
  id:f.id,sourceId:f.sourceId,sourceUrl:f.sourceUrl,
  sourceTitle:f.sourceTitle,publisher:f.publisher,
  originalHtmlSha256:f.originalHtmlSha256,quote:f.quote,
  visibleWhen:f.observationWhen??'',
  boundedZh:ranked.get(f.id)??visible.get(f.id)
    ??limited.get(f.id)??f.statementZh,
  facet:ranked.has(f.id)&&causal.has(f.id)?'cause':'observable',
  sourceRelationApproved:ranked.has(f.id)&&causal.has(f.id),
 }));
};

const pumpQ='水族箱增氧的空气泵间歇嗡鸣，靠近柜板时似乎更明显，但气泡量没变，会是什么原因？';
const pumpEvidence=mapEvidence(pumpQ,'air_pump_noise');
const cause=pumpEvidence.find(e=>e.id==='public:jbl:airpump-external-vibration-cause')!;
assert.equal(resolveAquaRegisteredAtomicProof(cause)?.relationKind,'causal');
const pumpRaw=JSON.stringify({claims:[
 {factId:cause.id,kind:'cause',
  text:'你描述的靠近柜板时噪音变大，可能是因为气泵运行时产生的振动让泵体移动并撞到了柜壁。'},
 {factId:'public:jbl:airpump-noise-observation',kind:'observation',
  text:'资料提到隔膜式空气泵本身有时就会产生明显的噪声。'},
],nextCheck:'观察气泵在运行中是否确实发生位移或接触柜体'});
const pumpReview=JSON.stringify({decisions:[
 {claimIndex:0,partIndex:0,text:'你描述的靠近柜板时噪音变大',
  support:'user_only',quoteSpan:'',scopeSpan:''},
 {claimIndex:0,partIndex:1,text:'可能是因为气泵运行时产生的振动让泵体移动并撞到了柜壁',
  support:'unsupported',quoteSpan:'',scopeSpan:''},
 {claimIndex:1,partIndex:0,
  text:'资料提到隔膜式空气泵本身有时就会产生明显的噪声',
  support:'source',
  quoteSpan:'Diaphragm pumps for air generation can often cause a din.',
  scopeSpan:'隔膜式空气泵有时会产生明显噪声。'}
]});
const pump=evaluateAquaClaimDispositions({rawWriter:pumpRaw,
 rawReview:pumpReview,question:pumpQ,historyUser:[],
 evidence:pumpEvidence,originalWriter:pumpRaw});
assert.deepEqual(pump.claims.map(c=>c.role),
 ['conditional_hypothesis','source_general_fact']);
assert.ok(pump.accepted);
assert.match(pump.accepted!.text,/JBL 原文指出隔膜式气泵振动/u);
assert.match(pump.accepted!.text,/仍待核实的可能解释/u);
assert.match(pump.accepted!.text,/适用条件/u,
 'independently registered original causal scope must disclose applicability');
assert.match(pump.accepted!.text,/设备类型适用且确有接触/u);
assert.match(pump.accepted!.text,/本缸尚未确认/u);
assert.doesNotMatch(pump.accepted!.text,/已经确诊|这台设备已经损坏|必须拆机/u);
assert.equal(pump.accepted!.sourceIds.length,1);
 // End-to-end presentation contract: a line beginning with '来源' gets
 // swallowed by CareAnswerView's source metadata parser. The original
 // fact conditions and uncertainty must stay in visible main answer.
 const visibleParts=parseCareAnswer(pump.accepted!.text);
 assert.match(visibleParts.conclusion,/设备类型适用且确有接触/u,
  'publisher scope condition must be visible in the main answer');
 assert.match(visibleParts.conclusion,/本缸尚未确认/u);
 assert.doesNotMatch(visibleParts.sourceNote,/适用条件/u,
  'do not misparse factual applicability as citations metadata');


// The Aqueon publisher proves generic day activity and night rest,
// and separately that some fish remain near objects. It does NOT prove
// the user's grouping or that this particular group is actually asleep.
const fishQ='缸里几条小鱼白天分开游，到了傍晚却集中在沉木边静止，这能直接说明它们在休息吗？';
const fishEvidence=mapEvidence(fishQ,'fish_rest_behavior');
const fishOriginal=JSON.stringify({claims:[
 {factId:'public:aqueon:fish-rest-shelter-visible',kind:'observation',
  text:'资料提到部分水族鱼在黄昏或夜间靠近沉木停留且活动减少，但这只是可见表现'},
 {factId:'public:aqueon:fish-day-night-rest-cause',kind:'observation',
  text:'许多水族鱼白天分散游动、入夜后聚集休息是普遍现象，但无法据此断定你缸里的鱼一定在休息'},
],nextCheck:'继续观察它们是否闭眼或呼吸频率变化以确认休息状态'});
const fishProjected=projectAquaDynamicDraftForReview(
 fishOriginal,fishQ,[],fishEvidence);
assert.ok(fishProjected);
const reviewedClaims=JSON.parse(fishProjected!).claims as Array<{text:string}>;
assert.equal(reviewedClaims.length,2);
const fishReview=JSON.stringify({decisions:reviewedClaims.flatMap((c,i)=>c.text
 .split(/[，,。；;]/gu).map(x=>x.trim()).filter(Boolean).map((text,j)=>({
 claimIndex:i,partIndex:j,text,support:'source',
 quoteSpan:i===0
  ?'some nestle into plants, driftwood, corals or other objects and just sort of hang there'
  :'Most aquarium fish are diurnal, meaning they move about during the day and rest at night.',
 scopeSpan:i===0?'部分水族鱼可能停留在水草、沉木等物体附近。'
  :'Aqueon 原文指出许多水族鱼白天活动、夜间休息；这一一般规律不能证明本缸的鱼已在睡觉。',
 })))});
const fish=evaluateAquaClaimDispositions({
 rawWriter:fishProjected!,rawReview:fishReview,
 question:fishQ,historyUser:[],evidence:fishEvidence,
 originalWriter:fishOriginal
});
assert.ok(fish.accepted);
assert.match(fish.accepted!.text,/白天活动、夜间休息/u);
assert.match(fish.accepted!.text,/不能仅凭这些观察认定/u);
assert.doesNotMatch(fish.accepted!.text,/聚集休息是普遍现象/u);
assert.doesNotMatch(fish.accepted!.text,/已经确诊|确定睡着/u);
const tampered=pumpEvidence.map(e=>e.id===cause.id?{
 ...e,originalHtmlSha256:'0'.repeat(64)
}:e);
const wrong=evaluateAquaClaimDispositions({rawWriter:pumpRaw,
 rawReview:pumpReview,question:pumpQ,historyUser:[],evidence:tampered});
assert.ok(!wrong.claims.some(c=>c.role==='conditional_hypothesis'));
assert.doesNotMatch(wrong.accepted?.text??'',/设备类型适用且确有接触/u);
console.log('AQUA_G3_BILINGUAL_SOURCE_SCOPE_AND_FINAL_CONDITIONAL_COMPLETENESS_PASS');
