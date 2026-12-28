import assert from 'node:assert/strict';
import { applyApprovedCatalogFieldReviews, getApprovedCatalogFieldReviews, getCatalogFieldReviews, isCatalogFieldReviewValueValid, catalogContentVerifiedSourceIds } from '../src/data/catalogFieldReviews';
import { getCatalogReviewSourceCandidates } from '../src/data/catalogReviewSourceCandidates';
import { fishData } from '../src/data/fishData';
import { speciesProfileFromFish } from '../src/services/catalog/species-profile.adapter';

const id = 'sp_0470';
const citation = 'm2-zenodo-17141691-h-herbertaxelrodi-shoaling';
const drafts = getCatalogFieldReviews(id).filter(x => x.field === 'social_behavior' && x.citationIds.includes(citation));
assert.equal(drafts.length, 1);
assert.equal(drafts[0].status, 'draft');
assert.equal(drafts[0].resolution, null);
assert.equal(drafts[0].reviewedAt, null);
assert.deepEqual(drafts[0].proposedValue, {mode:'group', minimumGroupSize:null});
assert.equal(drafts[0].usageScope, 'research_observation');
assert.ok(drafts[0].conflictNotes.some(s => s.includes('N=16') && s.includes('not a husbandry minimum')));
const source = getCatalogReviewSourceCandidates(id).find(s => s.id===citation);
assert.ok(source);
assert.equal(source.reviewStatus, 'draft');
assert.equal(catalogContentVerifiedSourceIds.has(citation), false);
assert.ok(!getApprovedCatalogFieldReviews(id).some(x => x.citationIds.includes(citation)));
// Negative mutation: an observation-only source must not enter husbandry
// even if a caller fakes reviewed+supported and injects a minimum of N=16.
const fish = fishData.find(item => item.id === id);
assert.ok(fish);
const baselineProfile = speciesProfileFromFish(fish);
const forged = {
  ...drafts[0], status: 'reviewed' as const, resolution: 'supported' as const,
  reviewedAt: '2026-11-27T00:00:00Z',
  proposedValue: {mode:'group', minimumGroupSize:16},
};
assert.equal(isCatalogFieldReviewValueValid(forged), false);
assert.deepEqual(applyApprovedCatalogFieldReviews(baselineProfile, [forged]), baselineProfile);
assert.deepEqual(applyApprovedCatalogFieldReviews(baselineProfile, [drafts[0]]), baselineProfile);
assert.ok(!getApprovedCatalogFieldReviews(id).some(x => x.usageScope === 'research_observation'));
console.log('AQUA_M2_OBSERVATION_ONLY_FORGED_APPROVAL_AND_N16_BLOCKED_PASS');
console.log('AQUA_M2_ZENODO_HERBERTAXELRODI_FIELD_DRAFT_NO_AUTO_APPROVAL_PASS',JSON.stringify({
  speciesId:id, field:'social_behavior', sourceCount:1, newlyApproved:0,
  minimumGroupSize:null, newPositivePairs:0,
}));
