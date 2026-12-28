import assert from 'node:assert/strict';
import {CHECKED_GENERAL_FACTS} from './aqua-rag-m0-checked-general-facts';
import {mapAquaApprovedCausalStatements,mapAquaSourceBoundVisibleStatements,
 resolveAquaRegisteredAtomicProof} from './aqua-rag-m0-source-cause-ranker';
import {projectAquaDynamicDraftForReview,eligibleAquaAtomicReview,
 auditDynamicGroundedDraft,type DynamicEvidence} from './aqua-rag-m0-dynamic-grounded-writer';
import {parseAquaAtomicReview,projectAquaVerifiedQwenPrefixes,splitAquaClaimClauses}
 from './aqua-rag-m0-atomic-entailment';
const q='补充：过去一周出水逐渐变弱，缸水仍清澈，接下来优先核对什么？';
const previous=['过滤桶出水比以前明显减弱，但缸水还很清澈，可能有哪些原因？'];
const facts=CHECKED_GENERAL_FACTS.filter(x=>[
 'public:aquariumcoop:filter-efficiency-debris',
 'public:aquariumcoop:filter-flow-observation',
 'public:aquariumcoop:filter-flow-and-cloudiness'
].includes(x.id));
const ranked=mapAquaApprovedCausalStatements(q,facts,previous);
const visible=mapAquaSourceBoundVisibleStatements(facts);
const evidence:DynamicEvidence[]=facts.map(f=>({
 id:f.id,sourceId:f.sourceId,sourceUrl:f.sourceUrl,sourceTitle:f.sourceTitle,
 publisher:f.publisher,originalHtmlSha256:f.originalHtmlSha256,quote:f.quote,
 visibleWhen:f.observationWhen??'',boundedZh:ranked.get(f.id)??visible.get(f.id)??f.statementZh,
 facet:ranked.has(f.id)?'cause':'observable',sourceRelationApproved:ranked.has(f.id)
}));
const cause=evidence.find(x=>x.id==='public:aquariumcoop:filter-efficiency-debris')!;
assert.equal(resolveAquaRegisteredAtomicProof(cause)?.relationKind,'causal');
const raw=(text:string,id=cause.id)=>JSON.stringify({claims:[
 {factId:id,kind:'observation',text}
],nextCheck:'记录出水流量是否继续变化并观察滤材上是否有杂质'});
const original='资料提到过滤器长期积累杂质会导致效率降低，这与你描述的出水变弱现象相符。';
const actual=projectAquaDynamicDraftForReview(raw(original),q,previous,evidence);
assert.ok(actual,'publisher-registered cause wrongly marked observation must reach independent audit');
const carried=JSON.parse(actual!);
assert.equal(carried.claims[0].kind,'cause','source authority determines causal role, not mistaken model kind');
assert.equal(carried.claims[0].factId,cause.id);
assert.match(carried.claims[0].text,/资料提到过滤器长期积累杂质会导致效率降低/u);
assert.ok(eligibleAquaAtomicReview(actual!,q,previous,evidence));
const parts=splitAquaClaimClauses(actual!)!;
const reviewer=JSON.stringify({decisions:parts.map((p,i)=>({
 claimIndex:p.claimIndex,partIndex:p.partIndex,text:p.text,
 support:i===0?'source':'unsupported',
 quoteSpan:i===0?cause.quote:'',scopeSpan:i===0?cause.boundedZh.split(/[；;。]/u)[0]:'',
}))});
const verdict=parseAquaAtomicReview(reviewer,actual!,q,previous,evidence,
 {requireRegisteredAtom:true});
assert.ok(verdict);
const trimmed=projectAquaVerifiedQwenPrefixes(actual!,verdict!,q,previous);
assert.ok(trimmed,'original documented cause must survive independent first-clause review');
assert.doesNotMatch(trimmed!.raw,/这与你描述/u,'unproven user-specific inference removed');
const visibleAnswer=auditDynamicGroundedDraft(trimmed!.raw,q,previous,evidence,
 trimmed!.approvals,true,trimmed!.userObservations);
assert.ok(visibleAnswer,'source causal fact plus user history must produce a visible answer');
assert.match(visibleAnswer!.text,/杂质/u);
assert.match(visibleAnswer!.text,/\[S1\]/u);
// A source citation never authorizes the wrong direction, unsupported topic,
// source identity mismatch, unsupported instance claims, or observation->cause.
const bad=[
 '资料提到过滤器长期积累杂质不会导致效率降低。',
 '资料提到过滤器长期积累杂质已经证明这台过滤桶损坏。',
 '因为过滤桶水流变慢，资料证明过滤器积累杂质是唯一原因。',
];
for(const statement of bad){
 const attempt=projectAquaDynamicDraftForReview(raw(statement),q,previous,evidence);
 if(!attempt)continue;
 const clauses=splitAquaClaimClauses(attempt)!;
 const forged=JSON.stringify({decisions:clauses.map(p=>({
  claimIndex:p.claimIndex,partIndex:p.partIndex,text:p.text,support:'source',
  quoteSpan:cause.quote,scopeSpan:cause.boundedZh.split(/[；;。]/u)[0]
 }))});
 const checked=parseAquaAtomicReview(forged,attempt,q,previous,evidence,
  {requireRegisteredAtom:true});
 const sanitized=checked&&projectAquaVerifiedQwenPrefixes(attempt,checked,q,previous);
 assert.equal(sanitized?.retainedClaims??0,0,'unsupported or inverted causal claim must fail');
}
// A correctly registered publisher does NOT authorize an unrelated effect.
for(const ungroundedEffect of [
 '资料提到过滤器长期积累杂质会导致水草全部死亡。',
 '资料提到过滤器长期积累杂质会造成鱼儿突然患病。',
 '资料提到过滤器长期积累杂质会使气泵短路。'
]){
 const invalid=projectAquaDynamicDraftForReview(raw(ungroundedEffect),q,previous,evidence);
 assert.ok(!invalid||!JSON.parse(invalid).claims.some((x:any)=>x.kind==='cause'),
  'original publisher cause cannot authorize a new unrelated consequence');
}
const fakeSource={...cause,sourceUrl:'https://other.invalid/untrusted'};
assert.equal(resolveAquaRegisteredAtomicProof(fakeSource),null);
const wrongEvidence=evidence.map(e=>e.id===cause.id?fakeSource:e);
const fake=projectAquaDynamicDraftForReview(raw(original),q,previous,wrongEvidence);
assert.ok(!fake||!JSON.parse(fake).claims.some((x:any)=>x.kind==='cause'),
 'fake publisher identity cannot promote to cause');
const noCause=evidence.map(e=>e.id===cause.id?{
 ...e,facet:'observable' as const,sourceRelationApproved:false
}:e);
const unapproved=projectAquaDynamicDraftForReview(raw(original),q,previous,noCause);
assert.ok(!unapproved||!JSON.parse(unapproved).claims.some((x:any)=>x.kind==='cause'),
 'without approved registered causal evidence no type promotion');
const visibleId='public:aquariumcoop:filter-flow-observation';
const observation=projectAquaDynamicDraftForReview(
 raw('资料提到水流减弱属于一种可观察的过滤系统线索。',visibleId),q,previous,evidence);
assert.ok(!observation||JSON.parse(observation).claims.every((c:any)=>c.kind==='observation'),
 'observation-only source must never be promoted to cause');
console.log('AQUA_G3_REGISTERED_CAUSE_MISLABELED_OBSERVATION_SAFE_PROJECTION_PASS');
