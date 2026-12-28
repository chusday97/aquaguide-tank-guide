import assert from 'node:assert/strict';
import {CHECKED_GENERAL_FACTS} from './aqua-rag-m0-checked-general-facts';
import {mapAquaApprovedCausalStatements,mapAquaSourceBoundVisibleStatements,AQUA_CAUSAL_QUOTE_PROOFS} from './aqua-rag-m0-source-cause-ranker';
import {mapReviewedRemaining23AtomScopes} from './aqua-rag-m0-remaining-23-atomic-audit';
import {evaluateAquaClaimDispositions} from './aqua-rag-m0-claim-disposition';
import {projectAquaDynamicDraftForReview} from './aqua-rag-m0-dynamic-grounded-writer';
import type {DynamicEvidence} from './aqua-rag-m0-dynamic-grounded-writer';

const question='过滤桶出水比以前明显减弱，但缸水还很清澈，可能有哪些原因？';
const facts=CHECKED_GENERAL_FACTS.filter(f=>[
 'public:aquariumcoop:filter-efficiency-debris',
 'public:aquariumcoop:filter-flow-observation',
 'public:aquariumcoop:filter-flow-and-cloudiness'
].includes(f.id));
const ranked=mapAquaApprovedCausalStatements(question,facts);
const visible=mapAquaSourceBoundVisibleStatements(facts);
const registeredLimited=mapReviewedRemaining23AtomScopes(facts);
const evidence:DynamicEvidence[]=facts.map(f=>({
 id:f.id,sourceId:f.sourceId,sourceUrl:f.sourceUrl,publisher:f.publisher,
 sourceTitle:f.sourceTitle,originalHtmlSha256:f.originalHtmlSha256,
 quote:f.quote,visibleWhen:f.observationWhen??'',
 boundedZh:ranked.get(f.id)??visible.get(f.id)
  ??registeredLimited.get(f.id)??f.statementZh,
 facet:ranked.has(f.id)?'cause':'observable',
 sourceRelationApproved:ranked.has(f.id)
}));
const causal='public:aquariumcoop:filter-efficiency-debris';
const original='过滤桶出水变慢可能与过滤器内部积累了过多杂质有关。';
const writer=(value:string,other?:string)=>JSON.stringify({
 claims:[{factId:causal,kind:'cause',text:value},
  ...(other?[{factId:causal,kind:'cause',text:other}]:[])],
 nextCheck:'记录出水流量变化'
});
const reviewer=(raw:string)=>{
 const c=JSON.parse(raw).claims as {text:string}[];
 const parts=c.flatMap((claim,claimIndex)=>claim.text.split(/[，,。；;]/gu)
  .map(x=>x.trim()).filter(Boolean).map((text,partIndex)=>({
   claimIndex,partIndex,text,support:'unsupported',quoteSpan:'',scopeSpan:''
  })));
 return JSON.stringify({decisions:parts});
};
// First real failure: the Qwen source claim is not a directly source-proven
// statement about THIS filter. A reviewer MUST NOT mark it source supported.
const raw=writer(original);
const out=evaluateAquaClaimDispositions({
 rawWriter:raw,rawReview:reviewer(raw),question,historyUser:[],evidence
});
assert.equal(out.claims.length,1);
assert.equal(out.claims[0].role,'conditional_hypothesis');
assert.equal(out.claims[0].displayAllowed,true);
assert.equal(out.claims[0].sourceProof,false,
 'a hypothesis is NEVER a source-proven diagnosis');
assert.equal(out.claims[0].individualConfirmed,false);
assert.equal(out.claims[0].text,original);
assert.deepEqual(out.claims[0].basisFactIds,[causal,'public:aquariumcoop:filter-flow-observation']);
assert.ok(out.accepted,'an independently bounded conditional possibility + source facts should be visible');
assert.match(out.accepted!.text,/已核实的通用事实/u);
assert.match(out.accepted!.text,/仍待核实的可能解释/u);
assert.match(out.accepted!.text,/不能据此确认本缸/u);
assert.match(out.accepted!.text,/出水变慢可能与过滤器内部积累了过多杂质有关/u);
assert.match(out.accepted!.text,/效率/u);
assert.equal((out.accepted!.text.match(/\[S1\]/gu)??[]).length,1,
 'source citation attaches to original general fact, not hypothesis');
assert.equal(out.accepted!.sourceIds.length,1);
// Strong negative: a second definitively claimed individual fact MUST NOT
// be rescued by another valid conditional hypothesis.
const withBad=writer(original,'这台过滤桶已经确定堵塞，必须马上拆机清洗。');
const split=evaluateAquaClaimDispositions({
 rawWriter:withBad,rawReview:reviewer(withBad),question,historyUser:[],evidence
});
assert.equal(split.claims.length,2);
assert.equal(split.claims[0].role,'conditional_hypothesis');
assert.equal(split.claims[1].role,'individual_unverified');
assert.equal(split.claims[1].displayAllowed,false);
assert.doesNotMatch(split.accepted?.text??'',/已经确定堵塞|马上拆机清洗/u);
for(const bad of [
 '这台过滤桶已经确定是滤材堵塞造成的。',
 '过滤桶出水变慢可能与滤桶电机短路有关。',
 '过滤桶出水变慢可能与硝化菌大量死亡有关。',
 '过滤桶出水变慢说明鱼已经感染寄生虫。',
 '过滤桶出水变慢可能与过滤器内部积累杂质有关，所以鱼必然健康。',
 '过滤桶出水变慢可能与过滤器内部积累杂质有关，建议立即拆机清洗。',
]) {
 const r=writer(bad);
 const v=evaluateAquaClaimDispositions({rawWriter:r,rawReview:reviewer(r),question,historyUser:[],evidence});
 assert.equal(v.claims[0].role,'individual_unverified',bad);
 assert.equal(v.accepted,null,bad);
}
// A model's citation link/claimed authority cannot create a valid original.
for(const mutate of [
 e=>({...e,sourceUrl:'https://not-the-publisher.example/'}),
 e=>({...e,originalHtmlSha256:'0'.repeat(64)}),
 e=>({...e,sourceRelationApproved:false,facet:'observable' as const}),
 e=>({...e,quote:'An unrelated citation without cause or consequence.'})
]) {
 const fake=evidence.map(e=>e.id===causal?mutate(e):e);
 const v=evaluateAquaClaimDispositions({rawWriter:raw,rawReview:reviewer(raw),question,historyUser:[],evidence:fake});
 assert.equal(v.accepted,null,'no strict publisher proof, no conditional hypothesis');
}
// An unrelated current user question cannot take the same source as a reason.
const other=evaluateAquaClaimDispositions({
 rawWriter:raw,rawReview:reviewer(raw),
 question:'我的水草叶子出现白点，怎么判断？',historyUser:[],evidence
});
assert.equal(other.accepted,null);
// Independently registered observation source without verified cause remains
// observation, never conditional cause or personal diagnosis.
const observable=evidence.filter(e=>e.facet==='observable');
const noCausal=evaluateAquaClaimDispositions({
 rawWriter:raw,rawReview:reviewer(raw),question,historyUser:[],evidence:observable
});
assert.equal(noCausal.accepted,null);
// A single Qwen claim may carry BOTH a genuine general publisher fact AND
// an independently unproven possible link to this user's observation.
// The pre-review projection must not make the safe conditional suffix vanish.
const qFollow='补充：过去一周出水逐渐变弱，缸水仍清澈，接下来优先核对什么？';
const originalLong=JSON.stringify({claims:[{
 factId:causal,kind:'observation',
 text:'资料提到过滤器长期积累杂质会降低工作效率，这可能导致你观察到的出水变慢现象。'
}],nextCheck:'记录出水变化'});
const projected=projectAquaDynamicDraftForReview(originalLong,qFollow,[question],evidence);
assert.ok(projected,'the general publisher fact must remain independently reviewable');
assert.equal(JSON.parse(projected!).claims[0].kind,'cause');
assert.equal(JSON.parse(projected!).claims[0].text,'资料提到过滤器长期积累杂质会降低工作效率');
const proof=evidence.find(e=>e.id===causal)!;
const shortReview=JSON.stringify({decisions:[{
 claimIndex:0,partIndex:0,text:'资料提到过滤器长期积累杂质会降低工作效率',
 support:'source',quoteSpan:proof.quote,
 scopeSpan:proof.boundedZh.split(/[；;。]/u)[0]
}]});
const combined=evaluateAquaClaimDispositions({
 rawWriter:projected!,rawReview:shortReview,originalWriter:originalLong,
 question:qFollow,historyUser:[question],evidence
});
assert.deepEqual(combined.claims.map(c=>c.role),
 ['source_general_fact','conditional_hypothesis']);
assert.ok(combined.accepted,'source fact + unproven possible link compose separately');
assert.match(combined.accepted!.text,/已核实的通用事实/u);
assert.match(combined.accepted!.text,/仍待核实的可能解释/u);
assert.match(combined.accepted!.text,/这可能导致你观察到的出水变慢现象/u);
assert.equal((combined.accepted!.text.match(/\[S1\]/gu)??[]).length,1,
 'general publisher fact gets citation; uncertain user link never does');
// Even a true publisher prefix cannot carry a fictional effect.
for(const ungrounded of [
 '这可能导致你家鱼突然死亡',
 '这可能导致你的气泵短路',
 '这肯定证明这台设备已经堵塞'
]){
 const altered=originalLong.replace('这可能导致你观察到的出水变慢现象',ungrounded);
 const v=evaluateAquaClaimDispositions({rawWriter:projected!,
  rawReview:shortReview,originalWriter:altered,
  question:qFollow,historyUser:[question],evidence});
 assert.deepEqual(v.claims.map(c=>c.role),
  ['source_general_fact','individual_unverified']);
 assert.ok(v.accepted,'the safe general fact must remain visible, not be erased with the bad tail');
 assert.match(v.accepted!.text,/这次回答尚未覆盖你的全部问题/u);
 assert.doesNotMatch(v.accepted!.text,/鱼突然死亡|气泵短路|肯定证明/u);
}
// The publisher's day/night pattern never proves collective grouping.
const restQuestion='缸里几条小鱼白天分开游，到了傍晚却集中在沉木边静止，这能直接说明它们在休息吗？';
const restFact=CHECKED_GENERAL_FACTS.find(f=>f.id==='public:aqueon:fish-rest-shelter-visible')!;
const dayFact=CHECKED_GENERAL_FACTS.find(f=>f.id==='public:aqueon:fish-day-night-rest-cause')!;
const dayProof=AQUA_CAUSAL_QUOTE_PROOFS.find(p=>p.factId===dayFact.id)!;
const restEvidence:DynamicEvidence[]=[{
 id:restFact.id,sourceId:restFact.sourceId,sourceUrl:restFact.sourceUrl,
 sourceTitle:restFact.sourceTitle,publisher:restFact.publisher,
 originalHtmlSha256:restFact.originalHtmlSha256,quote:restFact.quote,
 visibleWhen:restFact.observationWhen??'',
 boundedZh:mapReviewedRemaining23AtomScopes([restFact]).get(restFact.id)!,
 facet:'observable',sourceRelationApproved:false
},{
 id:dayFact.id,sourceId:dayFact.sourceId,sourceUrl:dayFact.sourceUrl,
 sourceTitle:dayFact.sourceTitle,publisher:dayFact.publisher,
 originalHtmlSha256:dayFact.originalHtmlSha256,quote:dayFact.quote,
 visibleWhen:dayFact.observationWhen??'',
 boundedZh:dayProof.boundedStatementZh,
 facet:'observable',sourceRelationApproved:false
}];
const restWriter=JSON.stringify({claims:[{factId:dayFact.id,
 kind:'observation',text:'许多水族鱼白天分散游动并在夜间聚集休息是普遍现象。'}],
 nextCheck:'观察鱼群是否保持静止'});
const restReview=JSON.stringify({decisions:[{
 claimIndex:0,partIndex:0,text:'许多水族鱼白天分散游动并在夜间聚集休息是普遍现象',
 support:'source',quoteSpan:dayFact.quote,
 scopeSpan:dayProof.boundedStatementZh.split(/[；;。]/u)[0]
}]});
const rest=evaluateAquaClaimDispositions({rawWriter:restWriter,
 rawReview:restReview,question:restQuestion,historyUser:[],evidence:restEvidence});
assert.equal(rest.claims[0]?.role,'source_general_fact');
assert.ok(rest.accepted,'true original day/night fact must remain available');
assert.match(rest.accepted!.text,/白天活动、夜间休息/u);
assert.doesNotMatch(rest.accepted!.text,/聚集休息|分散游动/u,
 'unsupported grouping must not inherit original publisher citation');
// A mixed multilingual paraphrase may contain one genuinely supported
// publisher atom and unrelated additional behavior. Discard the appended
// unsupported behavior, but retain the ORIGINAL registered atom. The same
// publication can support two DIFFERENT independently verified facts.
const mixedRest=JSON.stringify({claims:[
 {factId:restFact.id,kind:'observation',
  text:'部分水族鱼可能在沉木附近停留。'},
 {factId:dayFact.id,kind:'observation',
  text:'许多水族鱼是昼行性动物，白天分散游动，入夜后会在植物或沉木附近休息。'}
],nextCheck:'观察白天和夜间的活动位置'});
const mixedParts=mixedRest?JSON.parse(mixedRest).claims.flatMap(
 (claim:{text:string},claimIndex:number)=>claim.text.split(/[，,；;。]/u)
 .map(x=>x.trim()).filter(Boolean).map((text:string,partIndex:number)=>({
  claimIndex,partIndex,text,
  support:claimIndex===0||partIndex===0?'source':'unsupported',
  quoteSpan:claimIndex===0?restFact.quote:
   partIndex===0?dayFact.quote:'',
  scopeSpan:claimIndex===0?restEvidence[0].boundedZh.split(/[；;。]/u)[0]:
   partIndex===0?dayProof.boundedStatementZh.split(/[；;。]/u)[0]:'',
 }))) : [];
const mixedDisposition=evaluateAquaClaimDispositions({
 rawWriter:mixedRest,rawReview:JSON.stringify({decisions:mixedParts}),
 question:restQuestion,historyUser:[],evidence:restEvidence});
assert.ok(mixedDisposition.accepted,'separately verified day/night fact must not be erased by the invented rest location');
assert.match(mixedDisposition.accepted!.text,/白天活动、夜间休息/u);
assert.match(mixedDisposition.accepted!.text,/水草、沉木/u);
assert.doesNotMatch(mixedDisposition.accepted!.text,/白天分散游动|入夜后会在植物或沉木附近休息/u,
 'publisher never said individual/grouping joined with the day/night temporal fact');
assert.deepEqual(mixedDisposition.accepted!.sourceIds,[dayFact.sourceId],
 'both independently verified facts can share the same publisher citation');
// A user asking whether an individual observation PROVES a condition needs
// a direct evidentiary yes/no answer, not a generic "unknown cause" footer.
assert.match(mixedDisposition.accepted!.text,
 /不能仅凭.{0,45}(?:认定|确认).{0,35}它们在休息/u,
 'an original source about population behavior does not confirm this individual state');

assert.equal((mixedDisposition.accepted!.text.match(/\[S1\]/gu)??[]).length,2,
 'one publisher can prove two separate quote-scoped facts');
// Source identity tampering must not pass partial-source salvage.
for(const change of [
 (e:DynamicEvidence)=>({...e,sourceUrl:'https://invalid.example/fake'}),
 (e:DynamicEvidence)=>({...e,originalHtmlSha256:'0'.repeat(64)}),
 (e:DynamicEvidence)=>({...e,quote:'Fish group together every night.'}),
]){
 const tampered=restEvidence.map(e=>e.id===dayFact.id?change(e):e);
 const check=evaluateAquaClaimDispositions({
  rawWriter:mixedRest,rawReview:JSON.stringify({decisions:mixedParts}),
  question:restQuestion,historyUser:[],evidence:tampered
 });
 assert.doesNotMatch(check.accepted?.text??'',/白天活动、夜间休息/u);
}
// A read-only nextCheck is still a factual discriminator. A general source
// about rest/shelter must not authorize Qwen-invented physiology or "closed
// eyes" as a purported indicator when neither the user's observation nor
// the independently vetted source atom mentions that criterion.
const ungroundedStep=evaluateAquaClaimDispositions({
 rawWriter:JSON.stringify({...JSON.parse(mixedRest),
  nextCheck:'观察这些鱼静止时是否闭眼、呼吸频率变化以及其他互动行为。'}),
 rawReview:JSON.stringify({decisions:mixedParts}),
 question:restQuestion,historyUser:[],evidence:restEvidence
});
assert.ok(ungroundedStep.accepted,'independent general source facts still visible');
assert.doesNotMatch(ungroundedStep.accepted!.text,/闭眼|呼吸频率|互动行为/u,
 'new discriminator cannot be invented under publisher citation');
const groundedStep=evaluateAquaClaimDispositions({
 rawWriter:JSON.stringify({...JSON.parse(mixedRest),
  nextCheck:'观察这些鱼白天与夜间是否在沉木附近停留。'}),
 rawReview:JSON.stringify({decisions:mixedParts}),
 question:restQuestion,historyUser:[],evidence:restEvidence
});
assert.match(groundedStep.accepted?.text??'',/下一步：观察这些鱼白天与夜间是否在沉木附近停留/u,
 'safe read-only check supported by user observation and vetted source atoms must survive');
console.log('AQUA_G3_CLAIM_THREE_ROLE_INDEPENDENT_DISPOSITION_PASS');
