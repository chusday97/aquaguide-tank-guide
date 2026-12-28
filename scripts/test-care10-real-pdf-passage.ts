import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { careTopicsData } from '../src/data/careTopicsData';
import { getCareActionEvidence, careActionReviewRegistry } from '../src/data/careEvidence';
import { careGuideVersionManifest } from '../src/data/careGuideVersionManifest.generated';
import { buildCareActionReviewQueueForGuide } from './build-care-action-review-queue';

const guide = careTopicsData.find(x => x.id === 'care_10');
assert.ok(guide);
const actions = getCareActionEvidence(guide);
assert.equal(actions.length, 7);
const expectedIds = ['care_10:immediate:1', 'care_10:immediate:2', 'care_10:avoid:3'];
const research = JSON.parse(readFileSync('evaluation/product/care_10-action-passage-candidates.v1.json','utf8'));
const snapshot = JSON.parse(readFileSync('evaluation/product/care-source-watch-baseline-uf-ifas-ich-white-spot.v1.json', 'utf8'));
assert.equal(research.schemaVersion, 1);
assert.equal(research.anchoredGuideTextSha256, careGuideVersionManifest.care_10.textSha256);
assert.deepEqual(research.items.map((x:any)=>x.actionId), expectedIds);
assert.equal(snapshot.observation.sourceId,'uf-ifas-ich-white-spot');
assert.equal(research.sourceDocument.sourceContentSha256,snapshot.observation.contentSha256);
assert.equal(research.sourceDocument.originalUrl,snapshot.observation.url);
assert.equal(research.sourceDocument.resolvedUrl,snapshot.observation.resolvedUrl);
assert.equal(research.sourceDocument.page,5);
const before = JSON.stringify(careActionReviewRegistry);
const pack = buildCareActionReviewQueueForGuide(guide);
assert.equal(pack.reviewedActions,0);
assert.equal(pack.totalActions,7);
assert.deepEqual(pack.researchSourceVersion, {
  citationId: research.sourceDocument.citationId,
  originalUrl: research.sourceDocument.originalUrl,
  resolvedUrl: research.sourceDocument.resolvedUrl,
  sourceContentSha256: research.sourceDocument.sourceContentSha256,
  page:5,
  sourceCheckedOn:'2026-10-30',
  reviewerVerified:false,
});
for(const id of expectedIds){
  const action=actions.find(x=>x.id===id);
  assert.ok(action);
  const original=research.items.find((x:any)=>x.actionId===id);
  assert.equal(original.actionText,action.text);
  const row=pack.items.find(x=>x.actionId===id);
  assert.ok(row);
  assert.equal(row.researchStatus,'CURRENT_UNVERIFIED_CANDIDATES');
  assert.equal(row.researchPassageCandidates.length,1);
  const c=row.researchPassageCandidates[0];
  assert.equal(c.citationId,'uf-ifas-ich-white-spot');
  assert.equal(c.sourceExcerpt,original.passageCandidates[0].sourceExcerpt);
  assert.equal(c.locator,original.passageCandidates[0].locator);
  assert.equal(c.reviewStatus,'UNVERIFIED_CANDIDATE');
  assert.equal(c.actionLevelSupport,'UNVERIFIED');
  assert.equal(row.executionStatus,action.executionStatus);
  assert.equal(row.currentReviewStatus,'draft');
  assert.equal(row.reviewerDecisionDraft.decision,'PENDING_HUMAN_REVIEW');
  assert.deepEqual(row.approvedCitationIds,[]);
  assert.deepEqual(row.approvedPassageLocators,[]);
  assert.equal(row.reviewerDecisionDraft.reviewedBy,null);
}
assert.equal(pack.items.find(x=>x.actionId==='care_10:immediate:1')?.researchPassageCandidates[0]?.supportScope,'contextual',
 'temperature context is NOT an unconditional 24-26°C instruction');
assert.equal(pack.items.find(x=>x.actionId==='care_10:immediate:2')?.researchPassageCandidates[0]?.supportScope,'conditional',
 'duration + concentration depend on salt tolerance and environment');
assert.equal(pack.items.find(x=>x.actionId==='care_10:avoid:3')?.researchPassageCandidates[0]?.supportScope,'direct_core');
for(const row of pack.items.filter(x=>!expectedIds.includes(x.actionId))) {
 assert.equal(row.researchStatus,'NO_PASSAGE_RESEARCH');
 assert.deepEqual(row.researchPassageCandidates,[]);
}
// A stale Guide text fingerprint MUST invalidate research before it reaches
// the review worksheet, even when the action ID still exists.
const mutableVersion = careGuideVersionManifest.care_10 as unknown as {textSha256:string};
const originalGuideVersion = mutableVersion.textSha256;
try {
  mutableVersion.textSha256 = '0'.repeat(64);
  assert.throws(() => buildCareActionReviewQueueForGuide(guide), /guide version differs/);
} finally {
  mutableVersion.textSha256 = originalGuideVersion;
}
assert.equal(buildCareActionReviewQueueForGuide(guide).items.length,7);
assert.equal(JSON.stringify(careActionReviewRegistry),before);
console.log('CARE10_REAL_PDF_PASSAGE=PASS: 3 page-5 source candidates bound to original UF/IFAS PDF SHA, 7 actions/0 approvals');
