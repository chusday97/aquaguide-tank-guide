import assert from 'node:assert/strict';
import { careTopicsData } from '../src/data/careTopicsData';
import { careActionReviewRegistry, getCareActionEvidence } from '../src/data/careEvidence';
import { careActionEvidenceBindings } from '../src/data/careActionEvidenceBindings.generated';
import { buildCanonicalAquariumRetrievalIndex } from '../src/modules/knowledge/retrieval/retrieval.index';
import { reviewedCareCitationsForUnit } from '../apps/api/src/aquarium-qa-answer-service';

const topic = careTopicsData.find(item => item.id === 'care_19');
assert.ok(topic);
const actionId = 'care_19:immediate:1';
const action = () => getCareActionEvidence(topic).find(item => item.id === actionId);
const binding = careActionEvidenceBindings[actionId];
assert.ok(binding && action());
assert.equal(action()?.reviewStatus, 'draft', 'without human review, even well-documented Care actions remain pending');
const original = careActionReviewRegistry[actionId];
const originalCandidates = [...binding.citationIds];
try {
  careActionReviewRegistry[actionId] = { reviewedAt: '2026-10-28', reviewedBy: 'synthetic-test-only', reviewedText: binding.text, citationIds: ['seachem-freshwater-filter-maintenance'], evidencePassageLocators: [{ citationId: 'seachem-freshwater-filter-maintenance', locator: 'Filter Maintenance — Step 1' }] };
  assert.equal(action()?.reviewStatus, 'reviewed', 'actual Guide task may be reviewed despite its broad taxonomy containing 繁殖');
  assert.equal(action()?.bindingStatus, 'explicit_candidate');
  assert.equal(action()?.executionStatus, 'executable');
  const realUnit = buildCanonicalAquariumRetrievalIndex().find(item => item.id === 'care:' + actionId);
  assert.ok(realUnit, 'canonical RAG indexing must include the reviewed action');
  assert.equal(realUnit.metadata.reviewStatus, 'reviewed');
  const realCitations = reviewedCareCitationsForUnit(realUnit, action(), careActionReviewRegistry[actionId]);
  assert.deepEqual(realCitations.map(item => item.id), ['seachem-freshwater-filter-maintenance'], 'real index may expose only exactly approved Care evidence');
  // Even when the generator updates the explicit candidate binding alongside
  // rewritten Guide prose, an old human approval cannot silently transfer.
  const originalStepText = topic.firstSteps[0];
  const originalBindingText = binding.text;
  try {
    topic.firstSteps[0] = originalStepText + ' (updated without re-review)';
    binding.text = topic.firstSteps[0];
    assert.equal(action()?.bindingStatus, 'explicit_candidate', 'a regenerated binding can be current without a current human sign-off');
    assert.equal(action()?.reviewStatus, 'draft', 'old reviewer approval must be invalidated by any substantive edit even if candidate binding is regenerated');
  } finally {
    topic.firstSteps[0] = originalStepText;
    binding.text = originalBindingText;
  }

  careActionReviewRegistry[actionId] = { reviewedAt: '', reviewedBy: 'synthetic-test-only', reviewedText: binding.text, citationIds: ['seachem-freshwater-filter-maintenance'], evidencePassageLocators: [{ citationId: 'seachem-freshwater-filter-maintenance', locator: 'Filter Maintenance — Step 1' }] };
  assert.equal(action()?.reviewStatus, 'draft', 'missing review date must never admit reviewed action');
  careActionReviewRegistry[actionId] = { reviewedAt: 'not-a-date', reviewedBy: 'synthetic-test-only', reviewedText: binding.text, citationIds: ['seachem-freshwater-filter-maintenance'], evidencePassageLocators: [{ citationId: 'seachem-freshwater-filter-maintenance', locator: 'Filter Maintenance — Step 1' }] };
  assert.equal(action()?.reviewStatus, 'draft', 'review date must be a valid ISO calendar date, not a label');
  careActionReviewRegistry[actionId] = { reviewedAt: '2026-02-30', reviewedBy: 'synthetic-test-only', reviewedText: binding.text, citationIds: ['seachem-freshwater-filter-maintenance'], evidencePassageLocators: [{ citationId: 'seachem-freshwater-filter-maintenance', locator: 'Filter Maintenance — Step 1' }] };
  assert.equal(action()?.reviewStatus, 'draft', 'nonexistent review dates must not pass');
  careActionReviewRegistry[actionId] = { reviewedAt: '2026-10-28', reviewedBy: '  ', reviewedText: binding.text, citationIds: ['seachem-freshwater-filter-maintenance'], evidencePassageLocators: [{ citationId: 'seachem-freshwater-filter-maintenance', locator: 'Filter Maintenance — Step 1' }] };
  assert.equal(action()?.reviewStatus, 'draft', 'missing real reviewer identity must never admit reviewed action');
  careActionReviewRegistry[actionId] = { reviewedAt: '2026-10-28', reviewedBy: 'synthetic-test-only', reviewedText: binding.text, citationIds: ['unbound-id'], evidencePassageLocators: [{ citationId: 'unbound-id', locator: 'Unbound page section' }] };
  assert.equal(action()?.reviewStatus, 'draft', 'noncandidate source IDs must not be approved');

  careActionReviewRegistry[actionId] = { reviewedAt: '2026-10-28', reviewedBy: 'synthetic-test-only', reviewedText: binding.text, citationIds: ['seachem-freshwater-filter-maintenance'], evidencePassageLocators: [{ citationId: 'seachem-freshwater-filter-maintenance', locator: 'Filter Maintenance — Step 1' }] };
  binding.citationIds = [...originalCandidates, 'uf-ifas-aquatic-plants']; // draft *unapproved* candidate
  assert.equal(action()?.reviewStatus, 'reviewed', 'unapproved draft candidate must not veto an explicitly reviewed supporting citation');
  const unitWithCandidate = buildCanonicalAquariumRetrievalIndex().find(item => item.id === 'care:' + actionId);
  assert.ok(unitWithCandidate);
  assert.deepEqual(reviewedCareCitationsForUnit(unitWithCandidate, action(), careActionReviewRegistry[actionId]).map(item => item.id), ['seachem-freshwater-filter-maintenance'], 'extra unapproved document cannot appear in real RAG source list');
  careActionReviewRegistry[actionId].citationIds = ['uf-ifas-aquatic-plants'];
  assert.equal(action()?.reviewStatus, 'draft', 'reviewer cannot approve a document source still marked draft');

  binding.text += ' stale';
  careActionReviewRegistry[actionId].citationIds = ['seachem-freshwater-filter-maintenance'];
  assert.equal(action()?.reviewStatus, 'draft', 'source review must be invalidated if action text no longer matches current binding');
  binding.text = binding.text.slice(0, -6);

  const pregnancy = careTopicsData.find(item => item.id === 'care_16');
  assert.ok(pregnancy);
  const pregnancyId = 'care_16:immediate:1';
  const pregnancyBefore = careActionReviewRegistry[pregnancyId];
  try {
    careActionReviewRegistry[pregnancyId] = { reviewedAt: '2026-10-28', reviewedBy: 'synthetic-test-only', reviewedText: pregnancy.firstSteps[0], citationIds: ['merck-fish-reproduction'], evidencePassageLocators: [{ citationId: 'merck-fish-reproduction', locator: 'Aquarium fish breeding' }] };
    assert.equal(getCareActionEvidence(pregnancy).find(item => item.id === pregnancyId)?.reviewStatus, 'draft', 'specialist-care boundary remains pending under a general review record');
  } finally {
    if (pregnancyBefore) careActionReviewRegistry[pregnancyId] = pregnancyBefore;
    else delete careActionReviewRegistry[pregnancyId];
  }
} finally {
  binding.citationIds = originalCandidates;
  if (original) careActionReviewRegistry[actionId] = original;
  else delete careActionReviewRegistry[actionId];
}
assert.equal(action()?.reviewStatus, 'draft', 'test must leave all real Care approval records unchanged');
console.log('Care review admission PASS: synthetic action approval is conditional on exact binding, reviewed selected sources, reviewer and date, not unrelated taxonomy/candidates.');
