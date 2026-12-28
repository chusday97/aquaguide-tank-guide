/** Reconcile source candidates, a real independent Reviewer receipt, and
 * persisted unknown provider attempts without granting scientific permissions.
 * This script is local and read-only except one derived acceptance JSON.
 */
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fishData } from '../src/data/fishData';
import { getLifeType } from '../src/modules/species/species.service';
import { getCompatibilityEvidenceAudit, getReviewedPairRule } from '../src/data/compatibilityEvidence';
import { getPositiveCompatibilityProofGaps } from '../src/services/compatibility/compatibility-positive-proof-gate';

const sha=(s:string|Buffer)=>createHash('sha256').update(s).digest('hex');
const read=(f:string)=>JSON.parse(readFileSync(f,'utf8'));
const qfile='evaluation/product/aqua-direct-pair-independent-review-queue-20261121.json';
const ledgerfile='evaluation/product/aqua-direct-pair-review-attempt-ledger-20261121.json';
const responsefile='evaluation/product/aqua-direct-pair-independent-model-review-cardinal-ram-20261121.json';
const out='evaluation/product/aqua-direct-pair-science-acceptance-20261121.json';
const discovery=read('evaluation/product/aqua-direct-pair-publisher-candidates-20261121.json');
const q=read(qfile),ledger=read(ledgerfile),receipt=read(responsefile);
const audit=getCompatibilityEvidenceAudit();
assert.equal(discovery.promotionAllowed,false);
assert.equal(discovery.writesAuthority,false);
assert.equal(discovery.sourceCount,4);
assert.equal(discovery.directRelationLocations.length,5);
assert.equal(discovery.sourceRecheckedFromLivePublisher,true);
assert.equal(q.groupCount,4);
assert.equal(q.fishFishCount,2);
assert.equal(q.futureOutOfDomainCount,2);
assert.equal(q.promotionAllowed,false);
assert.equal(q.writesAuthority,false);
assert.equal(q.inputSha256,sha(readFileSync(q.inputSourceArtifact)));
assert.equal(audit.reviewedPairRules.length,21);
assert.equal(audit.reviewedPairRules.filter(r=>r.verdict==='compatible').length,0);

const sources=new Map<string,any>(discovery.sources.map((r:any)=>[r.sourceId,r]));
assert.equal(sources.size,4);
for(const source of sources.values()){
 assert.match(source.originalHtmlSha256,/^[a-f0-9]{64}$/);
 assert.equal(source.rawOriginalPersisted,false);
 assert.equal(source.reviewedPublisherMetadata,false);
 assert.equal(source.license,'third_party_no_bulk_copy_permission_claimed');
}
for(const row of discovery.directRelationLocations){
 assert.ok(sources.has(row.sourceId));
 assert.equal(row.status,'SOURCE_LOCATED_REVIEW_REQUIRED');
 assert.equal(row.promotionAllowed,false);
 assert.equal(row.writesAuthority,false);
 assert.match(row.originalParagraphSha256,/^[a-f0-9]{64}$/);
 assert.match(row.originalHtmlSha256,/^[a-f0-9]{64}$/);
 assert.ok(row.relationLocator?.trim().split(/\s+/u).length<=22,
  'do not rehost copyrighted long article passages');
 const ids=row.pair.map((id:string)=>fishData.find(f=>f.id===id));
 assert.ok(ids.every(Boolean),'catalog identity must be grounded in the reviewed catalog');
}
assert.equal(receipt.reviewStatus,'SOURCE_RELATION_REVIEWED_ONLY');
assert.equal(receipt.errorCode,null);
assert.equal(receipt.originalPublisherRechecked,true);
assert.equal(receipt.originalRelationParagraphUnchanged,true);
assert.equal(receipt.reviewerSeparateFromExtractor,true);
assert.equal(receipt.reviewerCalled,true);
assert.equal(receipt.reviewerProvider,'modelscope');
assert.ok(receipt.metrics?.httpStatus===200);
assert.equal(receipt.reviewerReceipt?.sourceSupport,'partial');
assert.equal(receipt.reviewerReceipt?.pairExact,false);
assert.equal(receipt.reviewerReceipt?.explicitPairRelation,false);
assert.equal(receipt.reviewerReceipt?.lifeStagesVerified,false);
assert.equal(receipt.reviewerReceipt?.canPublishGreen,false);
assert.equal(receipt.positivePairPromotions,0);
assert.equal(receipt.primaryEnginePairRuleMutated,false);
const persisted=ledger.entries.find((r:any)=>r.sourceId===receipt.sourceId);
assert.ok(persisted&&persisted.receiptPersisted===true
 &&persisted.receiptSha256===sha(readFileSync(responsefile))
 &&persisted.receiptFile===responsefile);
const lost=ledger.entries.find((r:any)=>r.sourceId==='aquariumcoop-guppy-care-pair');
assert.equal(lost.status,'POST_CALL_RESULT_LOST');
assert.equal(lost.automaticallyRetryable,false);
assert.equal(lost.reviewedClaimAdmitted,false);
assert.equal(ledger.promotionAllowed,false);
assert.equal(ledger.writesAuthority,false);

const groups=q.candidatePairs.map((row:any)=>{
 const fish=row.catalogIds.map((id:string)=>fishData.find(f=>f.id===id));
 assert.ok(fish.every(Boolean));
 const inDomain=fish.every((f:any)=>getLifeType(f)==='fish');
 assert.equal(inDomain,row.currentDomain==='fish_fish');
 assert.equal(row.promotionAllowed,false);
 assert.equal(row.positiveVerdictAllowed,false);
 assert.equal(row.writesAuthority,false);
 assert.equal(row.status,'HOLD_PENDING_INDEPENDENT_REVIEW');
 const attempt=ledger.entries.find((e:any)=>row.sources.some((s:any)=>s.sourceId===e.sourceId));
 let result='HOLD_SOURCE_REVIEW_NOT_RUN';
 if(!inDomain)result='HOLD_FISH_INVERTEBRATE_OUTSIDE_DOMAIN';
 else if(attempt?.status==='POST_CALL_RESULT_LOST')
  result='HOLD_PROVIDER_RESPONSE_LOST_NO_AUTOMATIC_RETRY';
 else if(attempt?.receiptPersisted)
  result='HOLD_PARTIAL_RELATION_REVIEW_NOT_DIRECT_AFFIRMATIVE';
 const pair=getReviewedPairRule(row.catalogIds[0],row.catalogIds[1]);
 assert.ok(!pair||pair.verdict!=='compatible');
 const gaps=getPositiveCompatibilityProofGaps(fish);
 assert.ok(gaps.some(r=>r.code==='positive_pair_direct_evidence_missing'),
  'every candidate must still fail direct pair positive gate');
 if(!inDomain)assert.ok(row.blockers.includes('FISH_INVERTEBRATE_OUT_OF_CURRENT_ENGINE_SCOPE'));
 return {catalogIds:row.catalogIds,scientificNames:row.scientificNames,
  sourceCount:row.sourceCount,productPriorityProxy:row.productPriorityProxy,
  frequencyKind:row.frequencyKind,currentDomain:row.currentDomain,
  sourceIds:row.sources.map((s:any)=>s.sourceId),
  reviewedSpeciesProfiles:row.reusedReviewedProfiles.every((x:any)=>x.reviewedProfile),
  independentReviewer:attempt?.status??'NOT_RUN',
  scienceAcceptance:result,
  originalPairRule:pair?pair.verdict:null,positivePairDirectProof:false,
  riskContextAndLicenseRemaining:true,positiveVerdictAllowed:false,
  writesAuthority:false};
});
assert.equal(groups.filter((x:any)=>x.currentDomain==='fish_fish').length,2);
assert.equal(groups.filter((x:any)=>x.currentDomain!=='fish_fish').length,2);
assert.equal(groups.filter((x:any)=>x.scienceAcceptance.includes('PARTIAL')).length,1);
assert.equal(groups.filter((x:any)=>x.scienceAcceptance.includes('RESPONSE_LOST')).length,1);
const summary={
 schemaVersion:1,kind:'aqua_direct_pair_science_acceptance',
 realPublisherPages:4,exactParagraphLocations:5,distinctPairs:groups.length,
 fishFishPairs:2,fishInvertebratePairsHeld:2,
 actualReviewerCallsAttempted:ledger.entries.length,
 reviewerReceiptsPersisted:ledger.entries.filter((r:any)=>r.receiptPersisted===true).length,
 reviewerReceiptsLost:ledger.entries.filter((r:any)=>r.status==='POST_CALL_RESULT_LOST').length,
 modelReviewedPartialSourcePairs:1,independentPositivePairSciencePass:0,
 positivePairRulesBefore:0,positivePairRulesAfter:0,
 baselineReviewedPairRules:audit.reviewedPairRules.length,
 corpusReuse:'existing_professional_species_evidence_joined_with_publisher_pair_mentions',
 frequencyMeasured:false,sourceLicenseGranted:false,
 pairPromotionAllowed:false,stockingAuthorizationGranted:false,
 runtimeAuthorityChanged:false,productionWrites:0,
 reviewProcess:'Source location is distinct from source relation Reviewer; relation partial != positive pair approval; actual tank and life stage separately verified',
 groups
};
writeFileSync(out,JSON.stringify(summary,null,2)+'\n');
console.log('AQUA_DIRECT_PAIR_SOURCE_AND_INDEPENDENT_REVIEW_ACCEPTANCE_PASS',JSON.stringify({
 originalSources:summary.realPublisherPages,exactParagraphs:summary.exactParagraphLocations,
 pairs:summary.distinctPairs,fishFish:summary.fishFishPairs,
 fishInvertebrateHeld:summary.fishInvertebratePairsHeld,
 realReviewerReceipts:summary.reviewerReceiptsPersisted,
 missingReceipts:summary.reviewerReceiptsLost,
 positiveRules:summary.positivePairRulesAfter,
 groupStatuses:groups.map((r:any)=>({pair:r.catalogIds,status:r.scienceAcceptance})),
 output:out
}));
