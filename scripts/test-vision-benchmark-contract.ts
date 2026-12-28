import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  computeVisionBenchmarkMetrics,
  validateVisionBenchmarkManifest,
  visionBenchmarkSceneClasses,
  type VisionBenchmarkCase,
  type VisionBenchmarkManifest,
} from './vision-benchmark-contract';

const draft = JSON.parse(fs.readFileSync('evals/vision/benchmark.v1.json', 'utf8')) as VisionBenchmarkManifest;
const draftValidation = validateVisionBenchmarkManifest(draft, { requireReady: true });
assert.equal(draftValidation.ok, false, 'draft manifest must not be scoreable');
assert.ok(draftValidation.errors.some(error => error.includes('50-100')), 'draft manifest must fail the minimum sample gate');

const makeCase = (index: number): VisionBenchmarkCase => {
  const sceneClass = visionBenchmarkSceneClasses[index % visionBenchmarkSceneClasses.length];
  const identify = !['impossible', 'wrong_category'].includes(sceneClass);
  return {
    id: `case-${index}`,
    reviewStatus: 'approved',
    realPhoto: true,
    sceneClass,
    expectedBehavior: identify ? 'identify' : 'refuse',
    expectedCatalogKeys: identify ? [`sp_${String(index).padStart(4, '0')}`] : [],
    image: {
      kind: 'remote',
      uri: `https://example.test/image-${index}.jpg`,
      sourcePage: `https://example.test/source-${index}`,
      provider: 'contract-test',
      license: 'cc-by',
      attribution: `Photographer ${index} / CC BY`,
    },
  };
};

const ready: VisionBenchmarkManifest = {
  version: 1,
  status: 'ready',
  cases: Array.from({ length: 56 }, (_, index) => makeCase(index)),
};
const readyValidation = validateVisionBenchmarkManifest(ready, { requireReady: true });
assert.deepEqual(readyValidation.errors, []);
assert.equal(readyValidation.ok, true);

const invalid = structuredClone(ready);
invalid.cases[0].image.license = 'needs_verification';
assert.equal(validateVisionBenchmarkManifest(invalid, { requireReady: true }).ok, false, 'unknown licensing must block scoring');

const results = ready.cases.map((item, index) => ({
  caseId: item.id,
  status: item.expectedBehavior === 'identify' ? 'matched' as const : 'unmatched' as const,
  candidateCatalogKeys: item.expectedBehavior === 'identify' ? [item.expectedCatalogKeys[0]] : [],
  source: index % 10 === 0 ? 'fallback' as const : 'model' as const,
  latencyMs: 100,
}));
const metrics = computeVisionBenchmarkMetrics(ready, results);
assert.equal(metrics.top1, 1);
assert.equal(metrics.top3, 1);
assert.equal(metrics.falseIdentificationRate, 0);
assert.equal(metrics.completedCases, 56);
assert.equal(metrics.fallbackUsageRate > 0, true);

console.log('vision benchmark contract PASS: draft/incomplete datasets are blocked; 50-100 approved licensed cases with all eight scene classes are scoreable');
