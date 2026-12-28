import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { careTopicsData } from '../src/data/careTopicsData';
import { careActionReviewRegistry, getCareActionEvidence } from '../src/data/careEvidence';
import { buildCareActionReviewQueueForGuide } from './build-care-action-review-queue';

const guide = careTopicsData.find(x => x.id === 'care_19');
assert.ok(guide);
const actions = getCareActionEvidence(guide);
const path = 'evaluation/product/care_19-action-review-queue.v1.json';
assert.ok(existsSync(path));
const pack = JSON.parse(readFileSync(path, 'utf8'));
assert.equal(pack.schemaVersion, 1);
assert.equal(pack.guideId, guide.id);
assert.equal(pack.totalActions, 6);
assert.equal(pack.items.length, 6);
assert.equal(pack.reviewedActions, actions.filter(action => action.reviewStatus === 'reviewed').length,
  'reviewed count must reflect valid current action approvals, not permanently require zero');
assert.equal(pack.sourceDossier, 'evaluation/product/care_19-action-evidence-review.v1.md');
const research = JSON.parse(readFileSync('evaluation/product/care_19-action-passage-candidates.v1.json', 'utf8'));
assert.equal(research.items.length, 6, 'candidate passage research must cover all six actions');
assert.equal(research.items.reduce((count: number, x: any) => count + x.passageCandidates.length, 0), 9);
for (const action of actions) {
  const row = pack.items.find((x: any) => x.actionId === action.id);
  assert.ok(row, 'must include ' + action.id);
  assert.equal(row.actionText, action.text, 'the review packet must match exact current guide wording');
  assert.equal(row.bindingStatus, action.bindingStatus);
  assert.equal(row.executionStatus, action.executionStatus);
  assert.equal(row.currentReviewStatus, action.reviewStatus);
  assert.equal(row.researchStatus, 'CURRENT_UNVERIFIED_CANDIDATES', 'current source research must be distinguishable from approval');
  const expectedResearch = research.items.find((x: any) => x.actionId === action.id)?.passageCandidates;
  assert.deepEqual(row.researchPassageCandidates.map((c: any) => ({
    citationId: c.citationId, locator: c.locator, supportScope: c.supportScope,
    supported: c.supported, reviewGap: c.reviewGap, reviewStatus: c.reviewStatus,
  })), expectedResearch, 'every passage candidate must preserve the original unapproved research and its exact action wording');
  assert.ok(row.researchPassageCandidates.every((c: any) => c.reviewStatus === 'UNVERIFIED_CANDIDATE'
    && action.citations.some(source => source.id === c.citationId)));
  assert.ok(row.researchPassageCandidates.every((c: any) => {
    const source = row.sourceCandidates.find((s: any) => s.id === c.citationId);
    return source && c.sourceUrl === source.url && c.sourceTitle === source.title
      && c.documentReviewStatus === source.documentReviewStatus
      && /^https:\/\//.test(c.sourceUrl) && c.actionLevelSupport === 'UNVERIFIED';
  }), 'every passage research row must link directly to the bound source without promoting candidate to approval');
  const currentReview = careActionReviewRegistry[action.id];
  const approved = action.reviewStatus === 'reviewed' && currentReview ? currentReview.citationIds : [];
  assert.deepEqual(row.approvedCitationIds, approved, 'only currently admitted reviews contribute approved IDs');
  assert.deepEqual(row.approvedPassageLocators,
    action.reviewStatus === 'reviewed' && currentReview ? currentReview.evidencePassageLocators : [],
    'only currently admitted, selected passage locations are disclosed read-only');
  assert.deepEqual(row.reviewerDecisionDraft.evidencePassageLocators, [], 'new reviewer draft must always be empty');
  assert.equal(row.reviewerDecisionDraft.reviewedText, null);
  assert.equal(row.reviewerDecisionDraft.reviewedAt, null);
  assert.equal(row.reviewerDecisionDraft.reviewedBy, null);
  assert.deepEqual(row.reviewerDecisionDraft.citationIds, []);
  assert.equal(row.reviewerDecisionDraft.decision,
    action.reviewStatus === 'reviewed' ? 'ALREADY_REVIEWED' : 'PENDING_HUMAN_REVIEW');
  assert.equal(row.existingApproval, currentReview ? 'EXISTS_IN_CANONICAL_REGISTRY_CHECK_CURRENT_TEXT' : 'NONE');
  if (!currentReview) assert.equal(action.reviewStatus, 'draft', 'candidate bibliography cannot approve itself');
  assert.deepEqual(row.sourceCandidates.map((x: any) => x.id), action.citations.map(x => x.id));
  assert.ok(row.sourceCandidates.every((x: any) => x.actionLevelSupport ===
    (approved.includes(x.id) ? 'REVIEWED_FOR_ACTION' : 'UNVERIFIED')),
    'only exact, admitted source IDs can appear as reviewed for this action');
  assert.ok(row.sourceCandidates.every((x: any) => /^https:\/\//.test(x.url)));
}
assert.ok(pack.items.some((x: any) => x.actionId === 'care_19:immediate:2'
  && /纯机械/.test(x.actionText) && /生物过滤/.test(x.actionText)));
assert.ok(pack.items.some((x: any) => x.actionId === 'care_19:next:1'
  && /氨和亚硝酸盐/.test(x.actionText) && !/24小时/.test(x.actionText)));
// A changed canonical action must no longer match this exported review pack,
// even if a new candidate binding is later generated from the changed action.
const before = guide.firstSteps[0];
try {
  guide.firstSteps[0] = before + ' edited after exporting reviewer packet';
  const changed = getCareActionEvidence(guide).find(item => item.id === 'care_19:immediate:1');
  const stored = pack.items.find((item: any) => item.actionId === 'care_19:immediate:1');
  assert.ok(changed && stored);
  assert.notEqual(changed.text, stored.actionText, 'stale reviewer packet must be invalid after guide edits');
  const liveWithChangedText = buildCareActionReviewQueueForGuide(guide).items.find(item => item.actionId === 'care_19:immediate:1');
  assert.equal(liveWithChangedText?.researchStatus, 'STALE_CANDIDATE_TEXT', 'old research cannot attach to a rewritten action');
  assert.deepEqual(liveWithChangedText?.researchPassageCandidates, [], 'stale research must not be displayed as current');
} finally {
  guide.firstSteps[0] = before;
}
assert.equal(getCareActionEvidence(guide).find(item => item.id === 'care_19:immediate:1')?.text, before,
  'staleness probe must restore the canonical memory state');
console.log('Care human-review worksheet PASS: ' + pack.totalActions + ' exact actions, ' + pack.reviewedActions + ' admitted approvals, unapproved sources remain unverified, draft fields empty.');
