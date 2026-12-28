import assert from 'node:assert/strict';
import fs from 'node:fs';

const pool = JSON.parse(fs.readFileSync('evals/vision/source-pool.v1.json', 'utf8')) as {
  version: number;
  cases: Array<{
    id: string;
    catalogKey?: string | null;
    scientificName: string;
    imageUrl: string;
    sourcePage: string;
    provider: string;
    license: string;
    attribution: string;
    observationId: string;
    photoId: string;
    reviewStatus: string;
    realPhoto: boolean;
    sceneClass: string | null;
    candidateKind?: string;
  }>;
};

const allowedLicenses = new Set(['cc0', 'cc-by', 'cc-by-sa']);
assert.equal(pool.version, 1);
assert.ok(pool.cases.length >= 50, `vision source pool must keep at least 50 licensed candidates; got ${pool.cases.length}`);

const ids = new Set<string>();
const photoIds = new Set<string>();
const observationIds = new Set<string>();
const positiveSpecies = new Set<string>();

for (const item of pool.cases) {
  assert.ok(item.id);
  assert.equal(ids.has(item.id), false, `duplicate benchmark candidate id: ${item.id}`);
  ids.add(item.id);
  assert.equal(photoIds.has(item.photoId), false, `duplicate benchmark photo id: ${item.photoId}`);
  photoIds.add(item.photoId);
  assert.equal(observationIds.has(item.observationId), false, `duplicate benchmark observation id: ${item.observationId}`);
  observationIds.add(item.observationId);
  assert.equal(allowedLicenses.has(item.license), true, `${item.id}: disallowed photo license ${item.license}`);
  assert.equal(item.provider, 'iNaturalist');
  assert.equal(item.realPhoto, true);
  assert.equal(item.reviewStatus, 'pending_review', `${item.id}: source-pool rows must never be auto-approved`);
  assert.ok(item.imageUrl.startsWith('https://'));
  assert.ok(item.sourcePage.startsWith('https://www.inaturalist.org/observations/'));
  assert.ok(item.attribution.trim());
  if (item.catalogKey) positiveSpecies.add(item.scientificName);
}

assert.ok(positiveSpecies.size >= 8, `source pool should span at least eight exact Aqua species; got ${positiveSpecies.size}`);

console.log(`vision benchmark source pool PASS: ${pool.cases.length} unique licensed real-photo candidates across ${positiveSpecies.size} Aqua species; all remain pending_review`);
