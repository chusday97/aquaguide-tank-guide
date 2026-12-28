import assert from 'node:assert/strict';
import { getKnowledgeEvidenceCeiling } from '../src/data/knowledgeEvidenceCeilings';

const cynops = getKnowledgeEvidenceCeiling('sp_0008','social');
assert.equal(cynops?.code, 'species_social_not_established');
assert.equal(cynops?.researchDisposition, 'terminal_unknown_hold');
assert.ok(cynops?.sourceIds.includes('caudata-cynops-orientalis'));
assert.ok(cynops?.sourceIds.includes('taipei-zoo-cynops-orientalis'));

for (const id of ['sp_0427','sp_0454']) {
  const ceiling = getKnowledgeEvidenceCeiling(id,'social');
  assert.equal(ceiling?.code, 'species_social_not_established', id);
  assert.equal(ceiling?.researchDisposition, 'terminal_unknown_hold', id);
  assert.ok(ceiling?.sourceIds.includes('jcb-caridina-multidentata-habitat-selection-2025'), id);
  assert.match(ceiling?.note ?? '', /does not establish|terminal-unknown/i, id);
}

console.log('Batch101 social evidence ceilings PASS: Cynops orientalis and both Caridina multidentata objects exit repeated social research without inventing group-size or social-mode facts');
