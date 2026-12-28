import assert from 'node:assert/strict';
import fs from 'node:fs';
import { reviewedSpeciesKnowledgeVariantEnvironmentBridgeIds } from '../src/modules/knowledge/speciesKnowledgeVariantEnvironmentBridge';

const matrix = JSON.parse(fs.readFileSync('docs/species_knowledge_completion_matrix.json','utf8'));

assert.equal(reviewedSpeciesKnowledgeVariantEnvironmentBridgeIds.size, 16);

for (const id of reviewedSpeciesKnowledgeVariantEnvironmentBridgeIds) {
  const row = matrix.rows.find((item:any) => item.species_id === id);
  assert.ok(row, id);
  assert.ok(
    ['reviewed_supported', 'inherited_reviewed'].includes(row.field_status.environment),
    id + ': reviewed exact CatalogFieldReview may outrank the fallback environment bridge',
  );
}

for (const id of ['sp_0143','sp_0144']) {
  const row = matrix.rows.find((item:any) => item.species_id === id);
  assert.ok(row, id);
  assert.equal(row.field_status.environment, 'reviewed_supported', id + ': exact reviewed environment wins');
  assert.equal(row.field_status.space, 'reviewed_supported', id + ': exact reviewed space wins');
  assert.equal(row.field_status.social, 'reviewed_supported', id + ': exact reviewed social wins');
}

console.log('variant environment bridge completion accounting PASS: 16 fallback bridge policies remain, and exact reviewed CatalogFieldReviews outrank bridge authority when available');
