import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {getCatalogFieldReviews,getApprovedCatalogFieldReviews,catalogContentVerifiedSourceIds} from '../src/data/catalogFieldReviews';
import {getCatalogReviewSourceCandidates} from '../src/data/catalogReviewSourceCandidates';
const a=JSON.parse(readFileSync('evals/AQUA_M2_CC0_THREE_SPECIES_SCIENCE_CROSSCHECK_20261128.json','utf8'));
assert.equal(a.scienceCases.length,3);
assert.equal(a.runtimeDiff.approvedNewFields,0);
assert.equal(a.runtimeDiff.newPositivePairRules,0);
assert.equal(a.runtimeDiff.newStockingPermits,0);
assert.equal(a.runtimeDiff.addedDatabaseRows,0);
assert.equal(a.runtimeDiff.triage.total,95);
assert.equal(a.sourceRights.originalHtmlHashes,'NOT_OBTAINED_MAC_HTTP_429');
const snap=a.scienceCases.map((item:any)=>({
  id:item.speciesId,review:getCatalogFieldReviews(item.speciesId).filter(r=>r.field===item.field)
}));
for(const s of snap){
 assert.equal(s.review.length,1);
 const r=s.review[0];
 const item=a.scienceCases.find((x:any)=>x.speciesId===s.id);
 assert.deepEqual(r.proposedValue,item.correctedDraft);
 assert.equal(r.status,'draft');
 assert.equal(r.resolution,null);
 assert.equal(r.reviewedAt,null);
 assert.equal(r.usageScope,'husbandry_decision');
 assert.equal(getApprovedCatalogFieldReviews(s.id).some(f=>f.field===item.field),false);
 assert.equal(catalogContentVerifiedSourceIds.has(r.citationIds[0]),false);
 assert.ok(item.independentReferences.every((x:any)=>x.usage==='REFERENCE_ONLY'||x.usage.startsWith('REFERENCE_ONLY')));
 assert.equal(getCatalogReviewSourceCandidates(s.id).filter(x=>x.id===r.citationIds[0]).length,1);
}
assert.deepEqual(snap[0].review[0].proposedValue,{mode:'variable',minimumGroupSize:null});
assert.deepEqual(snap[1].review[0].proposedValue,{mode:'group',minimumGroupSize:null});
assert.deepEqual(snap[2].review[0].proposedValue,{mode:'group',minimumGroupSize:6});
assert.deepEqual(a.existingProtectedReviewer,{speciesId:'sp_0458',reviewTaskId:'research-review-6a61099631b78e794b23',originalPdfCount:2,noChange:true});
console.log('AQUA_M2_CC0_THREE_SOURCE_INDEPENDENT_CROSSCHECK_PASS rope2&threadfin8 floor removed; penguin6 still draft; rawSHA/science/rights HOLD; zero approved or PairRules');
