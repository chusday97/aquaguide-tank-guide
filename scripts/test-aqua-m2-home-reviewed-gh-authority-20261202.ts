import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import type { CatalogFieldReview } from '../src/data/catalogFieldReviews';
import {
  catalogFieldReviews, catalogContentVerifiedSourceIds,
  getCatalogFieldReviews, getApprovedCatalogGhReview,
  isCatalogFieldReviewValueValid, REVIEWABLE_CATALOG_FIELDS,
} from '../src/data/catalogFieldReviews';
import { getCatalogReviewSourceCandidates } from '../src/data/catalogReviewSourceCandidates';
import {
  getCompatibilitySpeciesOverview, getCompatibilitySharedWaterConditions,
} from '../src/services/compatibility/compatibility-species-overview.service';
import { evaluateCompatibilityDecision } from '../src/modules/knowledge/compatibilityKnowledge';
import { getCatalogIdentityBoundary } from '../src/data/catalogIdentityBoundaries';
import { getPublicApprovedCatalogGhReview, getPublicLatestReviewedFieldDecision } from '../src/data/catalogReviewedPublicProjection';

const rows = [
  { id: 'sp_0431', expected: [1, 10], sourceId: 'm2-aquariumhq-cc0-202608-paracheirodon-innesi-gh', binomial: 'Paracheirodon innesi' },
  { id: 'sp_0433', expected: [1, 8], sourceId: 'm2-aquariumhq-cc0-202608-hemigrammus-rhodostomus-gh', binomial: 'Hemigrammus rhodostomus' },
] as const;
const fish = (id: string) => {
  const x = fishData.find(value => value.id === id);
  assert.ok(x, id);
  return x;
};
const originals = rows.map(x => getCompatibilitySpeciesOverview(fish(x.id)));
assert.deepEqual(originals.map(x => x.reviewedRanges.gh), [{min:1,max:2},{min:2,max:15}]);
assert.equal(getCompatibilitySharedWaterConditions(originals).find(x => x.key === 'gh')?.status, 'boundary_only');
assert.equal(REVIEWABLE_CATALOG_FIELDS.includes('gh'), false,
  'Optional GH must not make all existing species fail onboarding completeness');
for (const x of rows) {
  const data = getCatalogFieldReviews(x.id).filter(review => review.field === 'gh' && review.citationIds.includes(x.sourceId));
  assert.equal(data.length, 1, 'GH must appear in original Reviewer queue');
  const draft = data[0];
  assert.equal(draft.status, 'draft');
  assert.equal(draft.reviewedAt, null);
  assert.deepEqual(draft.proposedValue, {min:x.expected[0],max:x.expected[1]});
  const source = getCatalogReviewSourceCandidates(x.id).find(source => source.id === x.sourceId);
  assert.ok(source && source.reviewStatus === 'draft' && source.url.startsWith('https://aquariumhq.app/fish/'));
  assert.equal(catalogContentVerifiedSourceIds.has(x.sourceId), false);
  assert.equal(getApprovedCatalogGhReview(x.id), null);
}
const example = getCatalogFieldReviews(rows[0].id).find(review => review.field === 'gh');
assert.ok(example);
const fakeValid: CatalogFieldReview = {
  ...example,status:'reviewed',resolution:'supported',confidence:'high',
  reviewedAt:'2026-12-02T00:00:00.000Z',
};
assert.ok(isCatalogFieldReviewValueValid(fakeValid));
assert.equal(isCatalogFieldReviewValueValid({...fakeValid,proposedValue:{min:10,max:1}}),false);
assert.equal(isCatalogFieldReviewValueValid({...fakeValid,proposedValue:{min:1,max:null}}),false);
assert.equal(isCatalogFieldReviewValueValid({...fakeValid,usageScope:'research_observation'}),false);

const beforeCount = catalogFieldReviews.length;
const priorVerified = rows.map(x => catalogContentVerifiedSourceIds.has(x.sourceId));
const beforePublic = rows.map(x => getPublicLatestReviewedFieldDecision(x.id, 'gh'));
const beforeRanges = rows.map(x => getCompatibilitySpeciesOverview(fish(x.id)).reviewedRanges.gh);
const reviewedPairStatus = () => evaluateCompatibilityDecision({
  tank:{id:'gh-qa-only',name:'GH QA isolated',fishes:[],
    dimensions:{length:'120',width:'50',height:'50'},
    waterType:'Freshwater',targetTemperature:'25',ph:'6.5',hardnessDgh:'5'},
  items:rows.map((x,i)=>({species:fish(x.id),quantity:10,origin:i?'candidate':'existing'})),
});
const beforeDecision = reviewedPairStatus();
const checkPublicStable = (label: string) => {
  assert.deepEqual(rows.map(x=>getPublicLatestReviewedFieldDecision(x.id,'gh')),beforePublic,
    label+': draft changes must not replace immutable public projection');
  assert.ok(rows.every(x=>getPublicApprovedCatalogGhReview(x.id)===null),
    label+': no reviewed GH publication was signed');
  assert.deepEqual(rows.map(x=>getCompatibilitySpeciesOverview(fish(x.id)).reviewedRanges.gh),beforeRanges,
    label+': live presentation must continue using the actual reviewed SpeciesKnowledge evidence');
  assert.equal(getCompatibilitySharedWaterConditions(
    rows.map(x=>getCompatibilitySpeciesOverview(fish(x.id))),
  ).find(x=>x.key==='gh')?.status,'boundary_only',
    label+': raw draft may not turn a boundary into a broadly approved range');
  const live=reviewedPairStatus();
  assert.equal(live.status,beforeDecision.status,label+': draft cannot promote tank stocking verdict');
  assert.equal(live.warningRules.some(x=>x.code==='gh_range_edge_overlap'),
    beforeDecision.warningRules.some(x=>x.code==='gh_range_edge_overlap'),
    label+': draft cannot alter domain GH decision evidence');
  assert.notEqual(live.status,'compatible','no green stocking permission from a draft');
};
assert.equal(Boolean(getCatalogIdentityBoundary('sp_0433')),false);
assert.ok(beforePublic.every(x=>x===null),'no separately published reviewed GH decision for these two species');
checkPublicStable('before injections');
try {
  // A copied reviewer flag cannot promote an unsigned source even within the
  // mutable administrative candidate collection.
  catalogFieldReviews.push(fakeValid);
  assert.equal(getApprovedCatalogGhReview(rows[0].id),null,'SCIENCE_APPROVED_RIGHTS_UNVERIFIED_MUST_FAIL');
  checkPublicStable('unsigned candidate');
  catalogFieldReviews.pop();

  // Simulate hypothetical admin-side double signoff in memory ONLY.
  // Unlike the old test, public compatibility consumes a frozen reviewed
  // snapshot; modifying catalogFieldReviews cannot update that snapshot.
  for(const x of rows) {
    const proposed = getCatalogFieldReviews(x.id).find(r=>r.field==='gh'&&r.citationIds.includes(x.sourceId));
    assert.ok(proposed);
    catalogFieldReviews.push({
      ...proposed,status:'reviewed',resolution:'supported',confidence:'high',
      reviewedAt:'2026-12-02T00:00:00.000Z',
    });
    catalogContentVerifiedSourceIds.add(x.sourceId);
  }
  assert.ok(rows.every(x=>getApprovedCatalogGhReview(x.id)),
    'in-memory admin approval is separate from the public snapshot');
  checkPublicStable('hypothetical unsigned release');
  console.log('AQUA_M2_GH_ADMIN_DRAFT_CANNOT_INJECT_PUBLIC_APPROVAL_PASS');

  // A later hypothetical UNKNOWN belongs in a new approved snapshot release.
  // Until such a release exists, neither an administrative mutation nor a
  // fake reviewedAt may override actual public evidence.
  const unknownNeon: CatalogFieldReview = {
    ...fakeValid,proposedValue:null,resolution:'unknown',
    conflictNotes:['Hypothetical newer review declares captive GH inconclusive'],
    reviewedAt:'2026-12-03T00:00:00.000Z',
  };
  catalogFieldReviews.push(unknownNeon);
  try {
    assert.equal(getApprovedCatalogGhReview(rows[0].id),null,
      'latest admin UNKNOWN revokes earlier admin supported GH');
    checkPublicStable('hypothetical newer unknown');
    console.log('AQUA_M2_GH_UNPUBLISHED_UNKNOWN_CANNOT_OVERRIDE_PUBLIC_SNAPSHOT_PASS');
  } finally { catalogFieldReviews.pop(); }
  assert.ok(getApprovedCatalogGhReview(rows[0].id),
    'admin hypothetical earlier supported GH is restored in the isolated mutable queue');
} finally {
  catalogFieldReviews.splice(beforeCount);
  rows.forEach((x,i)=>{if(!priorVerified[i])catalogContentVerifiedSourceIds.delete(x.sourceId);});
}
assert.equal(catalogFieldReviews.length,beforeCount);
assert.ok(rows.every((x,i)=>catalogContentVerifiedSourceIds.has(x.sourceId)===priorVerified[i]));
checkPublicStable('after simulation cleanup');
assert.ok(rows.every(x=>getApprovedCatalogGhReview(x.id)===null));

console.log('AQUA_M2_GH_REAL_AUTHORITY_STILL_HOLD_PASS',JSON.stringify({approvedGh:0,reviewedGhPresentation:'1–2 vs 2–15 boundary',publicProjectionMutated:false,realTankVerdict:beforeDecision.status,pairRulesCreated:0}));
