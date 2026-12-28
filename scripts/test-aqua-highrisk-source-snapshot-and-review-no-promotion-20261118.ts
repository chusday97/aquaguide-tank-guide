/** Scientific authority cannot rise from draft URL + SHA + one cloud NLI.
 * This read-only audit binds the real review record to the source snapshot;
 * publisher raw content must be re-fetched before eventual promotion.
 */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {getCatalogReviewSourceCandidates}
 from '../src/data/catalogReviewSourceCandidates';
import {getApprovedCatalogFieldReviews}
 from '../src/data/catalogFieldReviews';
import {getCompatibilityCoreFieldCoverageRow}
 from '../src/services/compatibility/compatibility-field-coverage.service';
import {fishData} from '../src/data/fishData';
const evidence=JSON.parse(await readFile(
 'evals/aquarium-qa/AQUA_HIGH_RISK_PUBLISHER_CAPTURE_SHA_20261118.json','utf8'));
const review=JSON.parse(await readFile(
 'evals/aquarium-qa/AQUA_HIGH_RISK_FIELD_INDEPENDENT_REVIEW_20261118.json','utf8'));
const sha=s=>createHash('sha256').update(s,'utf8').digest('hex');
assert.equal(evidence.promotionAuthorized,false);
assert.equal(evidence.sources.length,3);
assert.equal(review.reviewerCompleted,true);
assert.equal(review.modelMetrics?.independentReviewer,true);
assert.equal(review.modelMetrics?.httpStatus,200);
assert.equal(review.sourceAtoms,12);
assert.equal(review.results.length,12);
assert.equal(review.fieldPromotions,0);
assert.equal(review.catalogIdentitiesChanged,0);
assert.equal(review.compatibilityVerdictsChanged,0);
const speciesIds=new Set();
for(const s of evidence.sources){
 assert.equal(s.reviewStatus,'draft');
 assert.equal(s.identityVariantBridge,'HOLD');
 assert.equal(s.authorityPromotion,false);
 assert.equal(s.verifiedSnapshot,true);
 assert.match(s.sourceSha256,/^[a-f0-9]{64}$/);
 assert.match(s.normalizedTextSha256,/^[a-f0-9]{64}$/);
 assert.ok(s.sourceByteLength>10000);
 assert.equal(s.error,null);
 assert.equal(s.matchedFields.length,4);
 for(const excerpt of s.matchedFields){
  assert.equal(excerpt.exactSourceSubstring,true);
  assert.equal(excerpt.quoteSha256,sha(excerpt.quote));
  assert.equal(excerpt.fieldDecision,'HOLD');
 }
 for(const id of s.speciesIds){
  speciesIds.add(id);
  assert.ok(getCatalogReviewSourceCandidates(id).some(x=>
   x.id===s.id&&x.reviewStatus==='draft'));
  assert.ok(!getApprovedCatalogFieldReviews(id).some(x=>
   x.citationIds.includes(s.id)),'draft citation cannot be runtime fact');
  const fish=fishData.find(x=>x.id===id);
  assert.ok(fish);
  assert.equal(typeof getCompatibilityCoreFieldCoverageRow(fish).decisionReady,'boolean');
 }
}
for(const item of review.results){
 const src=evidence.sources.find(s=>s.id===item.sourceId);
 assert.ok(src,'Reviewer cannot invent source IDs');
 const field=src.matchedFields.find(x=>x.field===item.field);
 assert.ok(field,'Reviewer cannot invent fields');
 assert.equal(item.sourceSha256,src.sourceSha256);
 assert.equal(item.sourceQuoteSha256,field.quoteSha256);
 assert.equal(item.promotion,'HOLD');
 assert.equal(item.variantBridgeReviewer,'unverified');
 assert.equal(item.independentReviewerOnly,true);
 assert.ok(['base_taxon_supported','exact_identifier_supported',
  'insufficient','contradictory'].includes(item.scopeReviewed));
}
assert.equal(speciesIds.size,5);
console.log('AQUA_3_SHA_SNAPSHOTS_12_FIELD_REVIEWS_5_SPECIES_NO_PROMOTION_PASS',
 JSON.stringify({publisherSources:3,verifiedExcerpts:12,reviewed:review.results.length,
 uniqueSpecies:speciesIds.size,promoted:0,model:review.modelId}));
