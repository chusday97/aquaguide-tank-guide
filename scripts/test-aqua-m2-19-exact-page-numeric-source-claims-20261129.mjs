import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const p='evaluation/product/aqua-m2-19-exact-numeric-source-claims-20261129.json';
const d=JSON.parse(readFileSync(p,'utf8'));
const full=JSON.parse(readFileSync('evaluation/product/aqua-m2-95-professional-source-scope-v2-20261129.json','utf8'));
const csv=readFileSync('evaluation/product/aqua-m2-19-exact-numeric-source-claims-20261129.csv','utf8');
function check(s){
 assert.equal(s.summary.targetSlots,19);
 assert.equal(s.rows.length,19);
 assert.equal(new Set(s.rows.map(x=>x.fieldKey)).size,19);
 assert.equal(s.summary.exactSourceClaims,13);
 assert.equal(s.summary.targetSlotsWithExactPageNumericClaims,7);
 assert.equal(s.summary.targetSlotsWithoutAnyExactPageNumericClaim,12);
 assert.equal(s.summary.qualifiedForOriginalReviewer,0);
 assert.equal(s.summary.newlyApprovedFieldCount,0);
 assert.equal(s.summary.sourceClaimsWithCommercialReuseProof,0);
 assert.equal(s.summary.remaining19Unready,19);
 assert.equal(s.summary.remaining95Unready,95);
 assert.equal(s.summary.paidModelCalls,0);
 assert.equal(s.summary.productionWrites,0);
 assert.equal(s.summary.referenceNoncommercialFishBaseExactSpeciesRows,11);
 assert.equal(s.summary.referenceNoncommercialFishBaseUnmatchedScientificNames,1);
 assert.equal(s.rows.reduce((n,r)=>n+r.claims.length,0),13);
 for(const row of s.rows){
  assert.equal(row.finalFieldAuthorityApproved,false);
  assert.equal(row.maySendToOriginalReviewer,false);
  assert.equal(row.commercialRecordRightsVerified,false);
  assert.equal(row.positivePairRuleAllowed,false);
  assert.equal(row.scientificApplicabilityVerified,false);
  assert.ok(full.rows.some(x=>x.fieldKey===row.fieldKey));
  assert.equal(row.claims.length,row.sourceClaimCount);
  for(const c of row.claims){
   assert.equal(c.commercialReuseVerified,false);
   assert.equal(c.sourceClaimAcceptedAsHusbandryRecommendation,false);
   assert.equal(c.reviewerReady,false);
   assert.equal(c.fieldAuthorityApproved,false);
   assert.equal(c.publisherFileSha256,null);
   assert.ok(c.originalPage.startsWith('https://'));
   assert.equal(c.fieldKey,row.fieldKey);
  }
 }
 const conflict = s.rows.find(r=>r.fieldKey==='sp_0186/tank_size');
 assert.equal(conflict.claims.length,3);
 assert.deepEqual(conflict.claims.map(c=>[c.values.min,c.unit]),[[100,'US gal'],[110,'US gal'],[500,'L']]);
 const temperature=s.rows.find(r=>r.fieldKey==='sp_0040/temperature');
 assert.deepEqual(temperature.claims.map(x=>x.values),[{min:18,max:26},{min:5,max:23}]);
 const breeding=s.rows.find(r=>r.fieldKey==='sp_0452/ph');
 assert.ok(breeding.dispositions.some(x=>x.startsWith('LAB_BREEDING')));
 assert.ok(s.sourceAudit.fishbase.includes('CC-BY-NC'));
}
check(d);
for(const [name,mutate] of [
 ['AUTO_APPROVAL',x=>x.rows[0].finalFieldAuthorityApproved=true],
 ['UNLICENSED_PUBLISH',x=>x.rows.find(r=>r.claims.length).claims[0].commercialReuseVerified=true],
 ['MODEL_CALL',x=>x.summary.paidModelCalls=1],
 ['SOURCE_ID_FORGERY',x=>x.rows.find(r=>r.claims.length).claims[0].fieldKey='sp_wrong/ph'],
 ['SOURCE_PROVENANCE_MISSING',x=>x.rows.find(r=>r.claims.length).claims[0].originalPage=''],
 ['VALUE_CONFLICT_DROPPED',x=>x.rows.find(r=>r.fieldKey==='sp_0186/tank_size').claims.pop()],
 ]){
 const mutant=structuredClone(d);
 mutate(mutant);assert.throws(()=>check(mutant),'mutation '+name+' must reject');
 console.log('EXACT_NUMERIC_19_MUTATION_REJECT',name);
}
assert.equal(csv.split('\n').filter(Boolean).length,26);
console.log('AQUA_M2_19_ORIGINAL_SOURCE_CLAIMS_TEST_PASS',JSON.stringify({slots:19,sources:13,slotsWithEvidence:7,originalCommercialReviewerNewlyReady:0,formalApprovals:0,negativeTests:6}));
