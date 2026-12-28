import assert from 'node:assert/strict';
import {CHECKED_GENERAL_FACTS} from './aqua-rag-m0-checked-general-facts';
import {mapAquaSourceBoundVisibleStatements} from './aqua-rag-m0-source-cause-ranker';
import {parseAquaAtomicReview,projectAquaVerifiedQwenPrefixes,splitAquaClaimClauses}
 from './aqua-rag-m0-atomic-entailment';
import {auditDynamicGroundedDraft} from './aqua-rag-m0-dynamic-grounded-writer';
import {extractAquaCurrentUserFollowupContext} from './aqua-rag-m0-user-observation-provenance';

const question='补充：我在沉木下看见了一枚透明旧壳，虾已经重新出来活动，接下来主要观察什么？';
const prev='鱼缸里一只米虾刚换壳后钻到沉木底下，偶尔会出来活动，怎么看这种表现？';
const fact=CHECKED_GENERAL_FACTS.find(f=>f.id==='public:pfk:shrimp-hiding-after-molt')!;
assert.ok(fact);
const scope=mapAquaSourceBoundVisibleStatements([fact]).get(fact.id)!;
const evidence=[{id:fact.id,sourceId:fact.sourceId,sourceTitle:fact.sourceTitle,
 sourceUrl:fact.sourceUrl,publisher:fact.publisher,originalHtmlSha256:fact.originalHtmlSha256,
 quote:fact.quote,boundedZh:scope,visibleWhen:fact.observationWhen??'',
 facet:'observable' as const,sourceRelationApproved:false}];
const writer=JSON.stringify({claims:[
 {factId:fact.id,kind:'observation',
  text:'资料提到淡水虾脱壳后身体暂时较柔软，有时会短时躲藏。'},
 {factId:fact.id,kind:'observation',
  text:'你看见沉木下有透明旧壳且虾已出来活动，这符合脱壳后可能出现的可见表现。'}
],nextCheck:'继续观察该虾是否再次躲藏或出现失衡迹象'});
const parts=splitAquaClaimClauses(writer)!;
assert.equal(parts.length,4);
const review=JSON.stringify({decisions:parts.map(p=>({
 claimIndex:p.claimIndex,partIndex:p.partIndex,text:p.text,
 support:p.claimIndex===0?'source':p.partIndex===0?'user_only':'unsupported',
 quoteSpan:p.claimIndex===0?fact.quote:'',
 scopeSpan:p.claimIndex===0?scope:'',
}))});
const verdict=parseAquaAtomicReview(review,writer,question,[prev],evidence,
 {requireRegisteredAtom:true})!;
assert.ok(verdict);
assert.equal(verdict.rejectedParts,1);
assert.equal(verdict.approvals.size,1);
// The independent reviewer can mislabel a true USER paraphrase as
// unsupported. The raw, actual USER utterance—not the second model—owns
// this factual observation, without certifying any publisher mechanism.
const reviewerMiss=JSON.stringify({decisions:parts.map(p=>({
 claimIndex:p.claimIndex,partIndex:p.partIndex,text:p.text,
 support:p.claimIndex===0?'source':'unsupported',
 quoteSpan:p.claimIndex===0?fact.quote:'',
 scopeSpan:p.claimIndex===0?scope:'',
}))});
const corrected=parseAquaAtomicReview(reviewerMiss,writer,question,[prev],evidence,
 {requireRegisteredAtom:true})!;
assert.equal(corrected.verifiedParts.find(x=>x.claimIndex===1&&x.partIndex===0)?.valid,true,
 'reviewer false-negative must not override independent user utterance');
assert.deepEqual(projectAquaVerifiedQwenPrefixes(writer,corrected,question,[prev])?.userObservations,
 ['你看见沉木下有透明旧壳且虾已出来活动']);
const projected=projectAquaVerifiedQwenPrefixes(writer,verdict,question,[prev])!;
assert.ok(projected);
assert.deepEqual(projected.userObservations,
 ['你看见沉木下有透明旧壳且虾已出来活动'],
 'user-reported real observations survive separately from unsupported source inference');
const accepted=auditDynamicGroundedDraft(projected.raw,question,[prev],
 evidence,projected.approvals,true,projected.userObservations);
assert.ok(accepted);
assert.match(accepted!.text,/透明旧壳/u);
assert.match(accepted!.text,/出来活动/u);
assert.match(accepted!.text,/你报告的观察/u);
assert.doesNotMatch(accepted!.text,/这符合脱壳后可能出现/u);
assert.match(accepted!.text,/淡水虾脱壳后身体暂时较柔软.*\[S1\]/u);
assert.doesNotMatch(accepted!.text,/透明旧壳[^\n]*\[S1\]/u,
 'user-provided observations cannot masquerade as publisher-cited facts');

// Reviewer is not authority for fabricated individual wellness.
const invented='你看见透明旧壳，证明这只虾已经完全健康。';
const fabricated=JSON.stringify({claims:[{factId:fact.id,kind:'observation',
 text:invented}],nextCheck:'继续观察虾是否活动'});
const fakeReview=JSON.stringify({decisions:splitAquaClaimClauses(fabricated)!.map(p=>({
 claimIndex:p.claimIndex,partIndex:p.partIndex,text:p.text,
 support:'user_only',quoteSpan:'',scopeSpan:''
}))});
const bad=parseAquaAtomicReview(fakeReview,fabricated,question,[prev],evidence,
 {requireRegisteredAtom:true})!;
const badProjected=projectAquaVerifiedQwenPrefixes(fabricated,bad,question,[prev]);
assert.equal(badProjected?.userObservations.length??0,0,
 'even a lying reviewer cannot grant new health/causal claims on user evidence');
assert.equal(badProjected?.approvals.size??0,0);
assert.equal(auditDynamicGroundedDraft(fabricated,question,[prev],
 evidence,new Map(),true),null);

// One user quote cannot be used to invent another; no cross-subject inheritance.
const unrelated=JSON.stringify({claims:[{factId:fact.id,kind:'observation',
 text:'你确认了今天所有鱼都恢复健康'}],nextCheck:'观察鱼是否活动'});
const unrelatedReview=JSON.stringify({decisions:splitAquaClaimClauses(unrelated)!.map(p=>({
 claimIndex:p.claimIndex,partIndex:p.partIndex,text:p.text,
 support:'user_only',quoteSpan:'',scopeSpan:''
}))});
const other=parseAquaAtomicReview(unrelatedReview,unrelated,question,[prev],evidence,
 {requireRegisteredAtom:true})!;
assert.equal(projectAquaVerifiedQwenPrefixes(unrelated,other,question,[prev])?.userObservations.length??0,0);

// A plausible model paraphrase can smuggle a NEW negative observation
// ("not visibly off balance") that this user never actually reported.
// A Qwen reviewer declaring it user_only must NEVER suffice.
const firstUser='鱼缸里一只米虾刚换壳后钻到沉木底下，偶尔会出来活动，怎么看这种表现？';
const firstDraft=JSON.stringify({claims:[{
 factId:fact.id,kind:'observation',
 text:'你描述的米虾偶尔出来活动且未见明显失衡，这与资料记载的脱壳后可能出现的短暂躲藏行为相符。'
}],nextCheck:'观察躲藏持续情况'});
const firstReview=JSON.stringify({decisions:splitAquaClaimClauses(firstDraft)!.map(p=>({
 claimIndex:p.claimIndex,partIndex:p.partIndex,text:p.text,
 support:p.partIndex===0?'user_only':'source',
 quoteSpan:p.partIndex===0?'':fact.quote,
 scopeSpan:p.partIndex===0?'':scope,
}))});
const forgedFirst=parseAquaAtomicReview(firstReview,firstDraft,firstUser,[],evidence,
 {requireRegisteredAtom:true})!;
assert.equal(forgedFirst.verifiedParts[0].valid,false,
 'invented absence of imbalance is not a user report even with lexical overlap');
const stripped=projectAquaVerifiedQwenPrefixes(firstDraft,forgedFirst,firstUser,[]);
assert.equal(stripped?.userObservations.length??0,0);
assert.ok(!stripped||!stripped.raw.includes('未见明显失衡'),
 'reviewer may not attach a publisher citation to fabricated user details');

// Independent source-backed claims + exact user-turn provenance still form a
// useful response even if this Qwen sample omits a user-only claim entirely.
assert.equal(extractAquaCurrentUserFollowupContext(question,[prev]),
 '我在沉木下看见了一枚透明旧壳，虾已经重新出来活动');
assert.equal(extractAquaCurrentUserFollowupContext(question,[]),null);
assert.equal(extractAquaCurrentUserFollowupContext('补充：接下来先观察什么？',[prev]),null);
const fallback=auditDynamicGroundedDraft(projected.raw,question,[prev],
 evidence,projected.approvals,true,[]);
assert.ok(fallback,'the source answer itself is still mandatory');
assert.match(fallback!.text,/你补充的信息（原话）：我在沉木下看见了一枚透明旧壳，虾已经重新出来活动/u);
assert.doesNotMatch(fallback!.text,/透明旧壳[^\n]*\[S1\]/u,
 'verbatim user context must never acquire a publisher citation');
assert.match(fallback!.text,/身体暂时较柔软.*\[S1\]/u);
assert.doesNotMatch(fallback!.text,/这符合脱壳后/u);

console.log('AQUA_G3_HISTORY2_USER_OBSERVATION_SOURCE_PROVENANCE_SEPARATION_PASS');
