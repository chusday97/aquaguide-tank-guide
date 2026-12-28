import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fishData } from '../src/data/fishData';
import { getCatalogCanonicalIdentity, hasFullGenericCompatibilityInheritance } from '../src/data/catalogCanonicalIdentity';
import { getApprovedCatalogFieldReviews } from '../src/data/catalogFieldReviews';
import { getReviewedSpeciesKnowledge, getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';

const matrix = JSON.parse(fs.readFileSync('docs/species_knowledge_completion_matrix.json','utf8'));
const explicitBridgeIds = ['sp_0176','sp_0177','sp_0178','sp_0216','sp_0229','sp_0231','sp_0234','sp_0236','sp_0242','sp_0257','sp_0284','sp_0338','sp_0388','sp_0408','sp_0442'];

for (const id of explicitBridgeIds) {
  const fish = fishData.find(item => item.id === id);
  assert.ok(fish, id);
  const identity = getCatalogCanonicalIdentity(id);
  assert.equal(identity?.registrySource, 'explicit_reviewed_bridge', id);
  assert.equal(hasFullGenericCompatibilityInheritance(id), true, id);

  const direct = getReviewedSpeciesKnowledge(id);
  const runtime = getReviewedSpeciesKnowledgeForFish(fish!);
  assert.ok(direct, id);
  assert.ok(runtime, id);
  assert.equal(direct!.environment?.evidence.confidence, 'unknown', id + ' direct legacy review remains unknown');
  assert.equal(runtime!.environment?.evidence.confidence, 'verified', id + ' runtime bridge must use verified parent/base authority');

  const row = matrix.rows.find((item: any) => item.species_id === id);
  assert.ok(row, id);
  for (const field of ['environment','space','social']) {
    if (row.field_status[field] !== 'not_applicable') {
      assert.equal(row.field_status[field], 'inherited_reviewed', id + ':' + field);
    }
  }
}

for (const id of ['sp_0171','sp_0196','sp_0289','sp_0290','sp_0291','sp_0363']) {
  const row = matrix.rows.find((item: any) => item.species_id === id);
  assert.ok(row, id);
  for (const field of ['environment','space','social']) {
    if (row.field_status[field] !== 'not_applicable') {
      assert.equal(row.field_status[field], 'inherited_reviewed', id + ':' + field + ' reviewed color policy must match verified runtime inheritance');
    }
  }
}

for (const id of ['sp_0240','sp_0272','sp_0221','sp_0266','sp_0407','sp_0411']) {
  const row = matrix.rows.find((item: any) => item.species_id === id);
  assert.ok(row, id);
  assert.equal(hasFullGenericCompatibilityInheritance(id), false, id + ' must not enable blanket generic inheritance');
  assert.equal(row.inherited_species_knowledge, false, id + ' must retain direct object-scoped Knowledge');
  assert.ok(getApprovedCatalogFieldReviews(id).some(review => review.field === 'water'), id + ' verified water field requires its own approved CatalogFieldReview');
  assert.ok(['reviewed_supported','inherited_reviewed'].includes(row.field_status.environment), id + ' reviewed field-level projection is not blanket parent inheritance');}

console.log('completion runtime inheritance accounting PASS: explicit full bridges and reviewed full color policies are counted exactly as runtime inheritance; partial variant policies remain separate');
