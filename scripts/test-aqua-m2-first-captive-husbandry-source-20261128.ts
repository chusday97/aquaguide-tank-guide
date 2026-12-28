import assert from 'node:assert/strict';
import {
  getCatalogFieldReviews, getApprovedCatalogFieldReviews,
  catalogContentVerifiedSourceIds, isCatalogFieldReviewValueValid,
} from '../src/data/catalogFieldReviews';
import { getCatalogReviewSourceCandidates } from '../src/data/catalogReviewSourceCandidates';
import { buildM2FieldGapTriage } from './aqua-m2-field-gap-67-25-triage-20261128';
import { readFileSync } from 'node:fs';

const speciesId = 'sp_0060';
const citation = 'm2-springer-2024-sphaerichthys-captive-breeding';
const matched = getCatalogFieldReviews(speciesId).filter(r => r.field === 'social_behavior');
assert.equal(matched.length, 1);
const review = matched[0];
assert.equal(review.status, 'draft');
assert.equal(review.resolution, null);
assert.equal(review.usageScope, 'husbandry_decision');
assert.equal(review.proposedValue, null);
assert.equal(review.reviewedAt, null);
assert.deepEqual(review.citationIds, [citation]);
assert.equal(getCatalogReviewSourceCandidates(speciesId).filter(r => r.id === citation).length, 1);
assert.equal(getCatalogReviewSourceCandidates(speciesId).find(r => r.id === citation)?.reviewStatus, 'draft');
assert.equal(catalogContentVerifiedSourceIds.has(citation), false);
assert.equal(getApprovedCatalogFieldReviews(speciesId).some(r => r.field === 'social_behavior'), false);
assert.equal(isCatalogFieldReviewValueValid({
  ...review, status: 'reviewed', resolution: 'supported', reviewedAt: new Date().toISOString(),
}), false, 'Null claim cannot be fraudulently upgraded to a supported husbandry fact');
assert.equal(getCatalogFieldReviews('sp_0136').some(r => r.citationIds.includes(citation)), false);
assert.equal(getCatalogReviewSourceCandidates('sp_0136').some(r => r.id === citation), false);
assert.equal(getApprovedCatalogFieldReviews('sp_0136').some(r => r.field === 'social_behavior'), false);
assert.equal(review.conflictNotes.some(n => n.includes('NOT safe species-wide min tank')), true);
assert.equal(review.conflictNotes.some(n => n.includes('reproduction-context behavior')), true);
const triage = buildM2FieldGapTriage();
assert.equal(triage.length, 95);
assert.equal(triage.filter(r => r.lane === 'NEW_SOURCE_DISCOVERY').length, 61);
assert.equal(triage.filter(r => r.lane === 'REVIEWED_UNKNOWN_SCOPE_REPAIR').length, 25);
assert.equal(triage.filter(r => r.lane === 'EXISTING_DRAFT_REVIEWER').length, 9);
assert.equal(triage.find(r => r.speciesId === speciesId && r.field === 'social_behavior')?.lane, 'EXISTING_DRAFT_REVIEWER');
assert.equal(triage.find(r => r.speciesId === 'sp_0136' && r.field === 'social_behavior')?.lane, 'NEW_SOURCE_DISCOVERY');
const queue = JSON.parse(readFileSync('evaluation/product/compatibility-research-review-queue.v1.json', 'utf8'));
assert.equal(queue.items.length, 1);
assert.equal(queue.items[0].id, 'research-review-6a61099631b78e794b23');
assert.equal(queue.items[0].verifiedSources.length, 2);
assert.equal(queue.items[0].queue, 'field_review');
assert.equal(queue.promotionAllowed, false);
console.log('AQUA_M2_FIRST_CAPTIVE_AQUARIUM_HUSBANDRY_SCOPE_CANDIDATE_PASS source1 draft1 auto-approved0 pair-rules0 glasscatfish-unchanged; 61 no-review 25 unknown 9 drafts');
