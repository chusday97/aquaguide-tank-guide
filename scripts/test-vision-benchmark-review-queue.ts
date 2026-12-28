import assert from 'node:assert/strict';
import fs from 'node:fs';
import { buildVisionBenchmarkReviewQueue, type VisionSourcePool } from './vision-benchmark-review-queue';

const pool = JSON.parse(fs.readFileSync('evals/vision/source-pool.v1.json', 'utf8')) as VisionSourcePool;
const saved = JSON.parse(fs.readFileSync('evals/vision/review-queue.v1.json', 'utf8'));
const rebuilt = buildVisionBenchmarkReviewQueue(pool);

assert.deepEqual(saved, rebuilt, 'saved review queue must be a deterministic projection of source-pool.v1.json');
assert.equal(saved.summary.total, pool.cases.length);
assert.equal(saved.summary.autoChecksPassed, pool.cases.length, 'all current source-pool rows must pass non-visual checks');
assert.equal(saved.summary.autoChecksFailed, 0);
assert.equal(saved.summary.manualReviewRemaining, pool.cases.length);
assert.equal(saved.summary.approved, 0, 'review queue must never auto-approve benchmark cases');

for (const item of saved.cases) {
  assert.equal(item.autoReviewStatus, 'passed', `${item.id}: automatic metadata checks should pass`);
  assert.equal(item.manualReview.subjectCorrect, null, `${item.id}: subject correctness must remain a human review field`);
  assert.equal(item.manualReview.sceneClass, null, `${item.id}: scene class must never be inferred from source metadata`);
  assert.equal(item.manualReview.usableForBenchmark, null, `${item.id}: benchmark usability must remain a human review field`);
  assert.equal(item.promotionStatus, 'pending_manual_review', `${item.id}: review queue must not promote automatically`);
  assert.notEqual(item.autoChecks.catalogMapping, 'fail', `${item.id}: catalog metadata mapping must be exact or explicitly not applicable`);
}

assert.deepEqual(
  Object.values(saved.summary.sceneClassCoverage),
  Array(saved.requiredSceneClasses.length).fill(0),
  'unreviewed queue must claim zero manually verified scene-class coverage',
);

console.log(
  `vision benchmark review queue PASS: ${saved.summary.total} candidates passed deterministic metadata checks; ${saved.summary.manualReviewRemaining} still require human visual review; approved=0`,
);
