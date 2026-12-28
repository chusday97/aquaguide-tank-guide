import assert from 'node:assert/strict';
import { getCatalogReviewSourceCandidates } from '../src/data/catalogReviewSourceCandidates';
import {
  catalogContentVerifiedSourceIds,
  catalogFieldReviewSchema,
  getApprovedCatalogFieldReviews,
  getCatalogFieldReviews,
} from '../src/data/catalogFieldReviews';
import { getCatalogCanonicalIdentity, canInheritCompatibilityFact } from '../src/data/catalogCanonicalIdentity';
import { buildCompatibilityCoreFieldCoverage } from '../src/services/compatibility/compatibility-field-coverage.service';
import { getCatalogIdentityBoundary } from '../src/data/catalogIdentityBoundaries';

const k = 'sp_0172';
const drafts = getCatalogFieldReviews(k).filter(x => x.status === 'draft');
assert.equal(drafts.length,2, 'Exact longfin white cloud first review should hold exactly identity and social behavior');
assert.deepEqual(drafts.map(x=>x.field).sort(), ['identity','social_behavior']);
assert.ok(drafts.every(d=>catalogFieldReviewSchema.safeParse(d).success));
assert.ok(drafts.every(d=>d.reviewedAt === null && d.resolution === null && d.status === 'draft'));
const identity = drafts.find(d=>d.field==='identity')!;
const social = drafts.find(d=>d.field==='social_behavior')!;
assert.deepEqual(identity.proposedValue,{baseSpeciesKey:'Tanichthys albonubes',variantKey:'Longfin'});
assert.deepEqual(social.proposedValue,{mode:'group',minimumGroupSize:5});
const sources=getCatalogReviewSourceCandidates(k);
assert.equal(sources.length,3);
assert.deepEqual(sources.map(s=>s.sourceType).sort(), ['curated_husbandry','peer_reviewed','professional_association']);
assert.equal(new Set(sources.map(s=>s.id)).size,3);
for (const s of sources) {
 assert.equal(s.reviewStatus,'draft');
 assert.equal(catalogContentVerifiedSourceIds.has(s.id),false,'Review candidates may NOT be promoted through a source-ID bypass');
 assert.ok(identity.citationIds.includes(s.id) || social.citationIds.includes(s.id));
}
assert.equal(getCatalogIdentityBoundary(k),undefined);
assert.equal(getCatalogCanonicalIdentity(k),undefined,'No canonical identity from draft review');
assert.equal(getApprovedCatalogFieldReviews(k).length,0,'No approved scientific fields from draft review');
for (const field of ['water','temperature','ph','adult_size','tank_size','social_behavior','territoriality','predation'] as const)
 assert.equal(canInheritCompatibilityFact(k,field),false,field+' inherited without individual scientific approval');
const coverage=buildCompatibilityCoreFieldCoverage();
const row=coverage.rows.find(r=>r.speciesId===k);
assert.ok(row);
assert.equal(row.authoritativeFieldCount,0,'Draft social behavior cannot change runtime field coverage');
assert.equal(row.decisionReady,false);
assert.equal(row.fields.social_behavior.status==='reviewed_supported',false);
for(const x of ['sp_0364','sp_0419']){
 assert.equal(getApprovedCatalogFieldReviews(x).filter(r=>r.field==='identity').length,0,
   'Other fluorescent morphs must not inherit broad Danio identity');
}
console.log('PASS exact longfin Tanichthys albonubes primary study and OATA source leads registered in existing reviewer source catalog');
console.log('PASS two actual CatalogFieldReviews DRAFT only: 0 approved, 0 inherited husbandry thresholds, no runtime or PairRule promotion');
