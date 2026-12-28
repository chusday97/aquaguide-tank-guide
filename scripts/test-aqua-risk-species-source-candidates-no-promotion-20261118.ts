/** P0 metadata-only source leads for risky, commonly recognized morphs.
 * NONE of these draft sources may change identities, field authority, or
 * compatibility verdicts without source SHA + independent field approval. */
import assert from 'node:assert/strict';
import {getCatalogReviewSourceCandidates} from '../src/data/catalogReviewSourceCandidates';
import {catalogContentVerifiedSourceIds,getCatalogFieldReviews}
 from '../src/data/catalogFieldReviews';
import {getCompatibilityCoreFieldCoverageRow}
 from '../src/services/compatibility/compatibility-field-coverage.service';
import {getReviewedCompatibilityProfileForFish}
 from '../src/data/compatibilityEvidence';
import {fishData} from '../src/data/fishData';
const cases=[
 {id:'sp_0259',source:'risk-candidate-betta-splendens-morph-bridge-20261118',ready:false},
 {id:'sp_0260',source:'risk-candidate-betta-splendens-morph-bridge-20261118',ready:false},
 {id:'sp_0147',source:'risk-candidate-convict-morph-life-stage-20261118',ready:false},
 {id:'sp_0148',source:'risk-candidate-convict-morph-life-stage-20261118',ready:false},
 {id:'sp_0201',source:'risk-candidate-l240-samekind-territoriality-20261118',ready:true}
] as const;
for(const item of cases){
 const fish=fishData.find(f=>f.id===item.id);
 assert.ok(fish, item.id);
 const sources=getCatalogReviewSourceCandidates(item.id);
 const lead=sources.filter(s=>s.id===item.source);
 assert.equal(lead.length,1,'exactly one scoped high-risk lead');
 assert.equal(lead[0].reviewStatus,'draft');
 assert.match(lead[0].url,/^https:\/\//);
 assert.ok(!catalogContentVerifiedSourceIds.has(item.source),
  'draft is not verified Publisher content or field-level approval');
 assert.ok(!getCatalogFieldReviews(item.id).some(r=>
  r.status==='reviewed'&&r.citationIds.includes(item.source)));
 assert.equal(getCompatibilityCoreFieldCoverageRow(fish).decisionReady,
  item.ready,'discovery must not alter reviewed compatibility readiness');
 if(!item.ready){
  assert.ok(sources.length>0,'researcher should see new leads');
 }
}
console.log('AQUA_SOURCE_CANDIDATES_5_HIGH_RISK_SPECIES_DRAFT_ONLY_NO_AUTHORITY_PROMOTION_PASS');
