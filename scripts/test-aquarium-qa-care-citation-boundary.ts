import assert from 'node:assert/strict';
import { careTopicsData } from '../src/data/careTopicsData';
import { careActionReviewRegistry, getCareActionEvidence } from '../src/data/careEvidence';
import { buildCanonicalAquariumRetrievalIndex } from '../src/modules/knowledge/retrieval/retrieval.index';
import { reviewedCareCitationsForUnit } from '../apps/api/src/aquarium-qa-answer-service';

const topic = careTopicsData.find(item => item.id === 'care_19');
assert.ok(topic);
const action = getCareActionEvidence(topic).find(item => item.id === 'care_19:immediate:3');
assert.ok(action);
const unit = buildCanonicalAquariumRetrievalIndex().find(item => item.id === 'care:care_19:immediate:3');
assert.ok(unit);
assert.equal(action.reviewStatus, 'draft');
assert.deepEqual(reviewedCareCitationsForUnit(unit, action, careActionReviewRegistry[action.id]), [], 'draft Care actions cannot expose candidate literature as reviewed evidence');

const reviewedUnit = { ...unit, metadata: { ...unit.metadata, reviewStatus: 'reviewed' as const } };
const reviewedAction = { ...action, reviewStatus: 'reviewed' as const };
const review = { reviewedAt: '2026-10-28', reviewedBy: 'synthetic-test-reviewer', reviewedText: action.text, citationIds: ['rspca-fish-environment'], evidencePassageLocators: [{ citationId: 'rspca-fish-environment', locator: 'Water changes — filter cleaning' }] };
const citations = reviewedCareCitationsForUnit(reviewedUnit, reviewedAction, review);
assert.deepEqual(citations.map(source => source.id), ['rspca-fish-environment'], 'only reviewer-approved source IDs may be presented, never every candidate');
assert.deepEqual(reviewedCareCitationsForUnit(reviewedUnit, { ...reviewedAction, text: reviewedAction.text + ' changed' }, review), [], 'stale action text invalidates review');
assert.deepEqual(reviewedCareCitationsForUnit(reviewedUnit, reviewedAction, { ...review, reviewedText: review.reviewedText + ' old' }), [], 'review must bind exact approved action text');
assert.deepEqual(reviewedCareCitationsForUnit(reviewedUnit, reviewedAction, { ...review, reviewedBy: '   ' }), [], 'empty reviewer must fail closed');
assert.deepEqual(reviewedCareCitationsForUnit(reviewedUnit, { ...reviewedAction, bindingStatus: 'stale_candidate' }, review), [], 'stale candidate bindings cannot be upgraded');
assert.deepEqual(reviewedCareCitationsForUnit({ ...reviewedUnit, metadata: { ...reviewedUnit.metadata, executionStatus: 'review_required' } }, reviewedAction, review), [], 'blocked actions cannot grant user-facing citations');
assert.deepEqual(reviewedCareCitationsForUnit(reviewedUnit, reviewedAction, { ...review, citationIds: ['unknown-citation'] }), [], 'unbound review IDs must fail closed');
assert.deepEqual(reviewedCareCitationsForUnit(reviewedUnit, reviewedAction, undefined), [], 'review evidence must require explicit reviewer registry');
console.log('Care Q&A citation authority PASS: candidate-only => zero; reviewed source ID + exact action => bounded approved sources.');
