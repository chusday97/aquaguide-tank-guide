/** G3 real Qwen history2 provenance test: general publisher causality is
 * evidence for a CONDITIONAL possibility, never a diagnosis of this unit.
 * Uses actual authored Qwen claims from the held-out React run. */
import assert from 'node:assert/strict';
import {CHECKED_GENERAL_FACTS} from './aqua-rag-m0-checked-general-facts';
import {AQUA_CAUSAL_QUOTE_PROOFS,mapAquaApprovedCausalStatements,
 mapAquaSourceBoundVisibleStatements,resolveAquaRegisteredAtomicProof}
 from './aqua-rag-m0-source-cause-ranker';
import {mapReviewedRemaining23AtomScopes} from './aqua-rag-m0-remaining-23-atomic-audit';
import {evaluateAquaClaimDispositions} from './aqua-rag-m0-claim-disposition';
import type {DynamicEvidence} from './aqua-rag-m0-dynamic-grounded-writer';
import {parseCareAnswer} from '../src/components/care/care-answer-presentation';

const previous='水族箱增氧的空气泵间歇嗡鸣，靠近柜板时似乎更明显，但气泡量没变，会是什么原因？';
const question='补充：这种嗡鸣只在泵体靠着柜板时容易出现，我接下来该观察什么？';
const facts=CHECKED_GENERAL_FACTS.filter(x=>x.topic==='air_pump_noise');
const ranked=mapAquaApprovedCausalStatements(question,facts,[previous]);
const visible=mapAquaSourceBoundVisibleStatements(facts);
const limited=mapReviewedRemaining23AtomScopes(facts);
const causalIds=new Set(AQUA_CAUSAL_QUOTE_PROOFS.filter(x=>x.semanticRelation==='causal').map(x=>x.factId));
const evidence:DynamicEvidence[]=facts.map(x=>({
 id:x.id,sourceId:x.sourceId,sourceUrl:x.sourceUrl,sourceTitle:x.sourceTitle,
 publisher:x.publisher,originalHtmlSha256:x.originalHtmlSha256,quote:x.quote,
 visibleWhen:x.observationWhen??'',observedTerms:x.observedTerms,
 boundedZh:ranked.get(x.id)??visible.get(x.id)??limited.get(x.id)??x.statementZh,
 facet:ranked.has(x.id)&&causalIds.has(x.id)?'cause':'observable',
 sourceRelationApproved:ranked.has(x.id)&&causalIds.has(x.id),
}));
const cause=evidence.find(x=>x.id==='public:jbl:airpump-external-vibration-cause')!;
assert.equal(resolveAquaRegisteredAtomicProof(cause)?.relationKind,'causal');
const original=(text:string)=>JSON.stringify({claims:[
 {factId:cause.id,kind:'cause',text},
 {factId:'public:jbl:airpump-noise-observation',kind:'observation',
 text:'资料提到隔膜式气泵在运行时有时会产生明显的噪声。'},
],nextCheck:'观察泵体在发出嗡鸣时是否确实发生了位置移动或轻微位移。'});
const reviewer=(text:string)=>JSON.stringify({decisions:[
 {claimIndex:0,partIndex:0,text:text.split('，')[0].trim(),
  support:'user_only',quoteSpan:'',scopeSpan:''},
 {claimIndex:0,partIndex:1,text:text.split('，')[1].replace(/[。；;]+$/u,'').trim(),
  support:'unsupported',quoteSpan:'',scopeSpan:''},
 {claimIndex:1,partIndex:0,
  text:'资料提到隔膜式气泵在运行时有时会产生明显的噪声',
  support:'source',quoteSpan:'Diaphragm pumps for air generation can often cause a din.',
  scopeSpan:'隔膜式空气泵有时会产生明显噪声。'}
]});
const actual='你描述的靠近柜板时嗡鸣更明显，可能是因为泵体振动导致其移动并撞击到了柜壁。';
const run=(text:string,ev=evidence)=>evaluateAquaClaimDispositions({
 rawWriter:original(text),rawReview:reviewer(text),question,
 historyUser:[previous],evidence:ev,originalWriter:original(text)
});
const ok=run(actual);
assert.deepEqual(ok.claims.map(c=>c.role),['conditional_hypothesis','source_general_fact'],
 'genuine source-bounded user conditional must not vanish simply because the user supplied a paraphrase');
assert.ok(ok.accepted);
assert.match(ok.accepted!.text,/你补充的信息/u);
assert.match(ok.accepted!.text,/仍待核实的可能解释/u);
assert.match(ok.accepted!.text,/泵体振动导致其移动/u);
assert.match(parseCareAnswer(ok.accepted!.text).conclusion,/设备类型适用且确有接触/u);
assert.doesNotMatch(ok.accepted!.text,/已确诊|必然损坏|必须断电拆机/u);
const negatives=[
 '你描述的靠近柜板时嗡鸣更明显，可能是因为泵体移动导致了振动。',
 '你描述的靠近柜板时嗡鸣更明显，可能是因为水温过高让电机短路。',
 '你描述的靠近柜板时嗡鸣更明显，说明这台设备已经确定损坏。',
 '你描述的靠近柜板时嗡鸣更明显，可能是因为鱼群患病造成气泵响。',
];
for(const b of negatives) {
 const outcome=run(b);
 assert.ok(!outcome.claims.some(c=>c.role==='conditional_hypothesis'),b);
 assert.doesNotMatch(outcome.accepted?.text??'',/仍待核实的可能解释/u,b);
}
const forged=evidence.map(e=>e.id===cause.id?{...e,sourceUrl:'https://unrelated.invalid'}:e);
assert.ok(!run(actual,forged).claims.some(c=>c.role==='conditional_hypothesis'));
console.log('AQUA_G3_HISTORY2_CAUSAL_SUBJECT_EFFECT_PROVENANCE_PRESERVED_PASS');
