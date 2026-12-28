import assert from 'node:assert/strict';
import { catalogContentVerifiedSourceIds, getApprovedCatalogFieldReviews, getCatalogFieldReviews } from '../src/data/catalogFieldReviews';
import { getCatalogReviewSourceCandidates } from '../src/data/catalogReviewSourceCandidates';

const id = 'sp_0458';
const sourceIds = [
  'm2-ccby-gong2025-kryptopterus-schooling',
  'm2-ccby-smith2023-kryptopterus-welfare',
];
const draft = getCatalogFieldReviews(id).filter(x => x.field === 'social_behavior'
  && x.citationIds.includes(sourceIds[0]));
assert.equal(draft.length, 1, 'glass catfish candidate should be a single existing-field draft');
assert.equal(draft[0].status, 'draft');
assert.equal(draft[0].resolution, null);
assert.equal(draft[0].reviewedAt, null);
assert.deepEqual(draft[0].proposedValue, { mode: 'group', minimumGroupSize: null });
assert.deepEqual(draft[0].citationIds, sourceIds);
const candidates = getCatalogReviewSourceCandidates(id);
for (const source of sourceIds) {
  assert.ok(candidates.some(x => x.id === source && x.reviewStatus === 'draft'));
  assert.equal(catalogContentVerifiedSourceIds.has(source), false,
    'no verified publisher original and final signoff so no runtime source authorization');
}
const official = getApprovedCatalogFieldReviews(id).filter(x => x.field === 'social_behavior');
assert.equal(official.some(x => x.citationIds.includes(sourceIds[0])), false);
assert.equal(official.some(x => x.citationIds.includes(sourceIds[1])), false);
console.log('AQUA_M2_GLASSCATFISH_DRAFT_FIELD_AUTHORITY_HOLD_PASS', JSON.stringify({
  speciesId: id, draftCount: draft.length, sources: sourceIds.length,
  reviewedApprovedFromDraft: 0, minimumGroupSize: null, pairRulePermissions: 0,
}));
