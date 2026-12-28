import assert from 'node:assert/strict';
import { getCatalogFieldReviews, getApprovedCatalogFieldReviews, isCatalogFieldReviewValueValid } from '../src/data/catalogFieldReviews';
import { getCatalogReviewSourceCandidates } from '../src/data/catalogReviewSourceCandidates';
import { buildM2FieldGapTriage } from './aqua-m2-field-gap-67-25-triage-20261128';
import { readCompatibilityFieldReviewInbox } from '../apps/api/src/compatibility-field-review-inbox';

const speciesId = 'sp_0061';
const citationId = 'm2-peerj-15503-semaprochilodus-wild-shoal';
const reviews = getCatalogFieldReviews(speciesId).filter(review => review.field === 'social_behavior');
assert.equal(reviews.length, 1, 'New field draft must not duplicate an existing review');
const draft = reviews[0];
assert.equal(draft.status, 'draft');
assert.equal(draft.resolution, null);
assert.equal(draft.usageScope, 'research_observation');
assert.deepEqual(draft.proposedValue, { mode: 'group', minimumGroupSize: null });
assert.deepEqual(draft.citationIds, [citationId]);
assert.equal(draft.reviewedAt, null);
assert.equal(getApprovedCatalogFieldReviews(speciesId).some(review => review.field === 'social_behavior'), false);
assert.equal(getApprovedCatalogFieldReviews('sp_0137').some(review => review.field === 'social_behavior'), false);
assert.equal(getCatalogFieldReviews('sp_0137').some(review => review.citationIds.includes(citationId)), false);
assert.equal(getCatalogReviewSourceCandidates('sp_0137').some(src => src.id === citationId), false);
const sources = getCatalogReviewSourceCandidates(speciesId).filter(src => src.id === citationId);
assert.equal(sources.length, 1);
assert.equal(sources[0].reviewStatus, 'draft');
assert.equal(sources[0].sourceType, 'peer_reviewed');
assert.equal(sources[0].url, 'https://peerj.com/articles/15503/');
// Even if a future mutation forges the review status, a research-only observation is never husbandry authority.
assert.equal(isCatalogFieldReviewValueValid({
  ...draft, status:'reviewed', resolution:'supported', reviewedAt:new Date().toISOString(),
}), false);
assert.equal(draft.conflictNotes.some(note => note.includes('minimumGroupSize')), true);
const beforeOrAfter = buildM2FieldGapTriage();
assert.equal(beforeOrAfter.length, 95);
const laneCounts = {
  newSource: beforeOrAfter.filter(row => row.lane === 'NEW_SOURCE_DISCOVERY').length,
  reviewedUnknown: beforeOrAfter.filter(row => row.lane === 'REVIEWED_UNKNOWN_SCOPE_REPAIR').length,
  draft: beforeOrAfter.filter(row => row.lane === 'EXISTING_DRAFT_REVIEWER').length,
};
assert.equal(laneCounts.newSource + laneCounts.reviewedUnknown + laneCounts.draft, 95);
assert.equal(laneCounts.reviewedUnknown, 25);
assert.equal(beforeOrAfter.find(row => row.speciesId === 'sp_0061' && row.field === 'social_behavior')?.lane, 'EXISTING_DRAFT_REVIEWER');
assert.equal(beforeOrAfter.find(row => row.speciesId === 'sp_0137' && row.field === 'social_behavior')?.lane, 'NEW_SOURCE_DISCOVERY');
const protectedInbox = readCompatibilityFieldReviewInbox();
assert.equal(protectedInbox.taskId, 'research-review-6a61099631b78e794b23');
assert.equal(protectedInbox.queue, 'field_review');
assert.equal(protectedInbox.sources.length, 2);
assert.equal(protectedInbox.approvalEnabled, false);
console.log('AQUA_M2_CC_BY_WILD_SHOAL_FIRST_SOURCE_REVIEW_GATE_PASS 1 protected research-only draft, no auto field approval, 1 existing glasscatfish task, 2 PDFs');
