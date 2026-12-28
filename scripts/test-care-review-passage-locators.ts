import assert from 'node:assert/strict';
import { careTopicsData } from '../src/data/careTopicsData';
import { careActionReviewRegistry, getCareActionEvidence, type CareActionHumanReview } from '../src/data/careEvidence';
import { buildCanonicalAquariumRetrievalIndex } from '../src/modules/knowledge/retrieval/retrieval.index';
import { reviewedCareCitationsForUnit } from '../apps/api/src/aquarium-qa-answer-service';

const topic = careTopicsData.find(t => t.id === 'care_19');
assert.ok(topic);
const id = 'care_19:immediate:1';
const action = getCareActionEvidence(topic).find(a => a.id === id);
assert.ok(action);
const unit = buildCanonicalAquariumRetrievalIndex().find(item => item.id === 'care:' + id);
assert.ok(unit);
const prior = careActionReviewRegistry[id];
const citationId = 'seachem-freshwater-filter-maintenance';
const base: CareActionHumanReview = {
  reviewedAt: '2026-10-28',
  reviewedBy: 'synthetic-test-only',
  reviewedText: action.text,
  citationIds: [citationId],
  evidencePassageLocators: [{ citationId, locator: 'Filter Maintenance — Step 1' }],
};
const status = () => getCareActionEvidence(topic).find(a => a.id === id)?.reviewStatus;
try {
  careActionReviewRegistry[id] = { ...base, evidencePassageLocators: undefined } as unknown as CareActionHumanReview;
  assert.equal(status(), 'draft', 'a source ID without a pinpoint passage must not count as reviewed');
  careActionReviewRegistry[id] = { ...base, evidencePassageLocators: [] };
  assert.equal(status(), 'draft', 'empty locators do not satisfy human provenance');
  careActionReviewRegistry[id] = { ...base, evidencePassageLocators: [{ citationId, locator: '   ' }] };
  assert.equal(status(), 'draft', 'blank section locators fail closed');
  careActionReviewRegistry[id] = { ...base, evidencePassageLocators: [{ citationId, locator: 'pending review' }] };
  assert.equal(status(), 'draft', 'placeholder locators cannot attest evidence');
  careActionReviewRegistry[id] = { ...base, evidencePassageLocators: [{ citationId: 'merck-fish-reproduction', locator: 'Filter Maintenance — Step 1' }] };
  assert.equal(status(), 'draft', 'a locator for another document cannot authorize the selected citation');
  careActionReviewRegistry[id] = { ...base, evidencePassageLocators: [...base.evidencePassageLocators, { citationId: 'merck-fish-reproduction', locator: 'Unrelated literature' }] };
  assert.equal(status(), 'draft', 'unselected source locators cannot silently join an approval');

  careActionReviewRegistry[id] = base;
  assert.equal(status(), 'reviewed', 'selected reviewed source with pinpoint location may pass software gate');
  const reviewedUnit = buildCanonicalAquariumRetrievalIndex().find(item => item.id === 'care:' + id);
  assert.ok(reviewedUnit);
  assert.deepEqual(reviewedCareCitationsForUnit(reviewedUnit, getCareActionEvidence(topic).find(a => a.id === id), base).map(ref => ref.id), [citationId],
    'answer service must expose only the selected document after valid passage metadata');

  const missing = { ...base, evidencePassageLocators: [] };
  assert.deepEqual(reviewedCareCitationsForUnit(reviewedUnit, getCareActionEvidence(topic).find(a => a.id === id), missing), [],
    'even a forged reviewed retrieval unit cannot bypass absent passage locations');
} finally {
  if (prior) careActionReviewRegistry[id] = prior;
  else delete careActionReviewRegistry[id];
}
assert.equal(status(), 'draft', 'synthetic review must leave real Care state unchanged');
console.log('Care provenance passage locator gate PASS: 6 negative cases + selected positive + RAG source fail-closed.');
