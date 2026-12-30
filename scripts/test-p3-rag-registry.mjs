import assert from 'node:assert/strict';
import fs from 'node:fs';

// 1. Validate badcase registry integrity & backfill coverage
const registryRaw = fs.readFileSync('evaluation/badcases/registry.jsonl', 'utf8').trim();
const lines = registryRaw.split('\n').filter(Boolean);
const ids = new Set();
const entries = lines.map((line, idx) => {
  const obj = JSON.parse(line);
  assert.ok(obj.id, `Row ${idx + 1} missing id`);
  assert.ok(!ids.has(obj.id), `Duplicate badcase id: ${obj.id}`);
  assert.ok(obj.featureId, `${obj.id} missing featureId`);
  assert.ok(obj.symptom, `${obj.id} missing symptom`);
  assert.ok(obj.expected, `${obj.id} missing expected`);
  ids.add(obj.id);
  return obj;
});
assert.ok(entries.length >= 16, `Expected at least 16 backfilled badcases, got ${entries.length}`);

// 2. Validate 52-case P3 RAG regression suite
const suite = JSON.parse(fs.readFileSync('evaluation/rag/p3-regression-cases.json', 'utf8'));
assert.equal(suite.cases.length, 52, 'Regression suite must have exactly 52 cases');

const counts = {
  water_quality: 0,
  disease_symptom: 0,
  compatibility: 0,
  beginner: 0,
  screenshot_regression: 0,
};
const qSet = new Set();
for (const c of suite.cases) {
  assert.ok(c.id && c.question && c.expectedAction, `Invalid case ${c.id}`);
  assert.ok(c.category in counts, `Unknown category ${c.category}`);
  assert.ok(!qSet.has(c.question), `Duplicate question: ${c.question}`);
  if (c.badcaseRef) {
    assert.ok(ids.has(c.badcaseRef), `Case ${c.id} references missing badcase ${c.badcaseRef}`);
  }
  qSet.add(c.question);
  counts[c.category] += 1;
}
assert.deepEqual(counts, {
  water_quality: 10,
  disease_symptom: 10,
  compatibility: 10,
  beginner: 10,
  screenshot_regression: 12,
});

console.log(`✅ test-p3-rag-registry: ${entries.length} badcases & 52 regression cases (40 core + 12 screenshot/multi-turn/isolation) validated.`);
