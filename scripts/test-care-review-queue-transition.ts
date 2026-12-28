import assert from 'node:assert/strict';
import { careTopicsData } from '../src/data/careTopicsData';
import { careActionReviewRegistry, getCareActionEvidence } from '../src/data/careEvidence';
import { buildCareActionReviewQueueForGuide } from './build-care-action-review-queue';

const topic = careTopicsData.find(x => x.id === 'care_19');
assert.ok(topic);
const id = 'care_19:immediate:1';
const before = careActionReviewRegistry[id];
const action = getCareActionEvidence(topic).find(x => x.id === id);
assert.ok(action);
const originalReviewCount = getCareActionEvidence(topic).filter(x => x.reviewStatus === 'reviewed').length;
const originalStatus = action.reviewStatus;
const delta = originalStatus === 'reviewed' ? 0 : 1;
try {
  careActionReviewRegistry[id] = {
    reviewedText: action.text,
    reviewedBy: 'synthetic-test-only',
    reviewedAt: '2026-10-28',
    citationIds: ['seachem-freshwater-filter-maintenance'],
    evidencePassageLocators: [{ citationId: 'seachem-freshwater-filter-maintenance', locator: 'Filter Maintenance — Step 1' }],
  };
  const now = getCareActionEvidence(topic).find(x => x.id === id);
  assert.equal(now?.reviewStatus, 'reviewed', 'valid synthetic review reaches the existing admission gate');
  const pack = buildCareActionReviewQueueForGuide(topic);
  assert.equal(pack.totalActions, 6);
  assert.equal(pack.reviewedActions, originalReviewCount + delta, 'future valid reviews must not fail a permanently zero-only release test');
  const row = pack.items.find(x => x.actionId === id);
  assert.ok(row);
  assert.equal(row.currentReviewStatus, 'reviewed');
  assert.equal(row.reviewerDecisionDraft.decision, 'ALREADY_REVIEWED');
  assert.deepEqual(row.approvedCitationIds, ['seachem-freshwater-filter-maintenance']);
  assert.deepEqual(row.approvedPassageLocators, [{ citationId: 'seachem-freshwater-filter-maintenance', locator: 'Filter Maintenance — Step 1' }]);
  assert.deepEqual(row.sourceCandidates.filter(x => x.actionLevelSupport === 'REVIEWED_FOR_ACTION').map(x => x.id), ['seachem-freshwater-filter-maintenance']);
  assert.ok(row.sourceCandidates.filter(x => x.id !== 'seachem-freshwater-filter-maintenance').every(x => x.actionLevelSupport === 'UNVERIFIED'));
  assert.equal(pack.items.filter(x => x.currentReviewStatus === 'draft').length, pack.totalActions - pack.reviewedActions);
  // A registry row can still exist after its previously approved wording changes.
  // Stale signoffs must lose reviewed status and all approved source display.
  const savedReviewedText = careActionReviewRegistry[id].reviewedText;
  try {
    careActionReviewRegistry[id].reviewedText = savedReviewedText + ' (outdated)';
    const stale = buildCareActionReviewQueueForGuide(topic);
    assert.equal(stale.reviewedActions, originalReviewCount - (originalStatus === 'reviewed' ? 1 : 0), 'stale approval may not count as a real review');
    const staleRow = stale.items.find(x => x.actionId === id);
    assert.ok(staleRow);
    assert.equal(staleRow.currentReviewStatus, 'draft');
    assert.deepEqual(staleRow.approvedCitationIds, []);
    assert.deepEqual(staleRow.approvedPassageLocators, [], 'stale review must not display its former passage locator');
    assert.equal(staleRow.reviewerDecisionDraft.decision, 'PENDING_HUMAN_REVIEW');
    assert.ok(staleRow.sourceCandidates.every(x => x.actionLevelSupport === 'UNVERIFIED'));
  } finally {
    careActionReviewRegistry[id].reviewedText = savedReviewedText;
  }
} finally {
  if (before) careActionReviewRegistry[id] = before;
  else delete careActionReviewRegistry[id];
}
assert.equal(getCareActionEvidence(topic).find(x => x.id === id)?.reviewStatus, originalStatus, 'test restores the original approval status');
assert.equal(buildCareActionReviewQueueForGuide(topic).reviewedActions, originalReviewCount, 'packet recovers the real current state');
console.log('Care review transition PASS: synthetic approval admits only selected sources, stale text revokes it, and baseline reviews are restored.');
