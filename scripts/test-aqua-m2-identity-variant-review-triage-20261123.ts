import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {getCatalogIdentityBoundary} from '../src/data/catalogIdentityBoundaries';
import {getCatalogCanonicalIdentity} from '../src/data/catalogCanonicalIdentity';
const roster=JSON.parse(readFileSync('evaluation/product/aqua-m2-identity-variant-field-review-20261123.json','utf8'));
const review=JSON.parse(readFileSync('evals/AQUA_M2_SIX_SOCIAL_LOCAL_OLLAMA_INDEPENDENT_QA_20261123.json','utf8'));
const finalRights=JSON.parse(readFileSync('evals/AQUA_M2_BMELF6_RIGHTS_SCIENCE_RELEASE_HOLD_20261123.json','utf8'));
const s=roster.summary;
assert.equal(s.fishCount,308);
assert.equal(s.coreFields,2464);
assert.equal(s.alreadyReviewed,1271);
assert.equal(s.unready,1193);
assert.equal(s.identityBoundaryFish,91);
assert.equal(s.identityHeldCoreSlots,728);
assert.equal(s.qualifiedVariantUnreadySlots,370);
assert.equal(s.qualifiedVariantFishWithHoles,57);
assert.equal(s.otherDirectUnreadyFields,95);
assert.deepEqual(s.missingCanonicalIdentityStateCounts,{
 approved_direct_identity_without_canonical_bridge:1,
 identity_draft_pending_independent_review:1,
 no_identity_field_review:40,
 reviewed_source_not_qualified_for_runtime:1
});
assert.deepEqual(s.alreadyApprovedDirectIdentityNotVariantBridgeSpeciesIds,['sp_0201']);
assert.deepEqual(s.identityDraftSourcePacketSpeciesIds,['sp_0172']);
assert.deepEqual(s.variantHoldsByReason,{
 no_reviewed_canonical_identity:{fields:303,fish:43},
 reviewed_identity_field_not_allowlisted:{fields:63,fish:13},
 reviewed_identity_allowed_but_field_evidence_missing:{fields:4,fish:1}
});
assert.equal(roster.identityBoundaries.length,91);
assert.equal(roster.variantObjects.length,57);
assert.equal(roster.identityBoundaries.reduce((sum:any,r:any)=>sum+r.holdCoreSlots.length,0),728);
assert.equal(roster.variantObjects.reduce((sum:any,r:any)=>sum+r.blockedFields.length,0),370);
assert.equal(roster.guard.noAutomaticPromotion,true);
assert.equal(roster.guard.noAutomaticVariantInheritance,true);
assert.equal(roster.guard.noProductionWrites,true);
for(const item of roster.identityBoundaries){
 assert.ok(getCatalogIdentityBoundary(item.speciesId));
 assert.equal(getCatalogCanonicalIdentity(item.speciesId),undefined);
 assert.equal(item.autoUnlockAllowed,false);
 assert.equal(item.fieldInheritanceAuthorized,false);
}
// Historical roster remains immutable. These three later commercial-hybrid
// boundaries are stricter, not an approval or a new canonical bridge.
const newlyHeld=['sp_0147','sp_0148','sp_0222'];
assert.deepEqual(roster.variantObjects.filter((r:any)=>getCatalogIdentityBoundary(r.speciesId)).map((r:any)=>r.speciesId).sort(), [...newlyHeld].sort());
for(const row of roster.variantObjects){
 const boundary=getCatalogIdentityBoundary(row.speciesId);
 if(newlyHeld.includes(row.speciesId)){
  assert.equal(boundary?.code,'commercial_hybrid_identity_unresolved');
  assert.equal(boundary?.researchDisposition,'terminal_unknown_hold');
  assert.equal(getCatalogCanonicalIdentity(row.speciesId),undefined);
 }else assert.equal(Boolean(boundary),false);
 if(!row.canonicalApproved)assert.equal(getCatalogCanonicalIdentity(row.speciesId),undefined);
 if(row.canonicalApproved)assert.ok(getCatalogCanonicalIdentity(row.speciesId));
}
assert.equal(roster.identityBoundaries.find((r:any)=>r.speciesId==='sp_0021')?.boundaryCode,'commercial_hybrid_identity_unresolved');
assert.ok(roster.variantObjects.some((r:any)=>r.speciesId==='sp_0063' && r.blockedFields.length===8 && r.inheritanceAllowedFields.length===0));
assert.ok(roster.variantObjects.some((r:any)=>r.speciesId==='sp_0224' && r.blockedFields.length===4 && r.canonicalApproved));
assert.ok(roster.variantObjects.some((r:any)=>r.speciesId==='sp_0201' && r.directIdentityReviewState==='approved_direct_identity_without_canonical_bridge' && r.canonicalApproved===false && r.nextIdentityAction==='review_remaining_field_authority_not_taxonomic_identity_again'));
assert.ok(roster.variantObjects.some((r:any)=>r.speciesId==='sp_0173' && r.directIdentityReviewState==='reviewed_source_not_qualified_for_runtime'));
assert.ok(roster.variantObjects.some((r:any)=>r.speciesId==='sp_0172' && r.directIdentityReviewState==='identity_draft_pending_independent_review' && r.exactObjectSourceCandidateIds.length===3));
assert.equal(review.model,'qwen3.5:9b');
assert.equal(review.provider,'local_ollama_no_billed_api');
assert.equal(review.attemptState,'SECOND_MODEL_SOURCE_ASSESSMENT_CAPTURED_REQUIRES_INDEPENDENT_SCIENCE_AUTHORITY');
assert.equal(review.formalApproval,false);
assert.equal(review.rightsVerified,false);
assert.equal(review.parsedReview.scopeAssessment,'historical_category_supported');
assert.equal(review.parsedReview.reviewedItems.length,6);
assert.equal(review.parsedReview.sciencePublicationApproved,false);
assert.equal(review.parsedReview.positiveStockingPermission,false);
assert.equal(review.parsedReview.rightsFinalSignoff,false);
assert.ok(review.parsedReview.reviewedItems.every((x:any)=>x.historicalSocialCategorySupported===true && x.modernHardMinimumSupported===false));
assert.equal(finalRights.finalDisposition,'NOT_ELIGIBLE_FOR_FORMAL_CATALOG_PROMOTION_WITH_CURRENT_EVIDENCE');
assert.equal(finalRights.sixSpeciesIds.length,6);
assert.equal(finalRights.sixCandidatesReviewState,'scope_hold');
assert.equal(finalRights.formalFieldApprovalsGranted,0);
assert.equal(finalRights.positivePairRuleApprovals,0);
assert.equal(finalRights.productionPublicWriteCount,0);
assert.equal(finalRights.upstreamFishBase.rightsStatus,'NONCOMMERCIAL_ONLY_NO_COMMERCIAL_REUSE_SIGNOFF');
console.log('PASS Aqua M2 identity 728 + variant 370 triaged against current reviewed canonical registry without promotion');
console.log('PASS separate local 9B source-scoped reviewer evaluated six historical social records; none authorized for 2026 hard minimum, copyright use, or green mixed-pair permission');
