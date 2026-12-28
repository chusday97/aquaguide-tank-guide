import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';
import { getPhase2Authority, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';

const expected = {
  sp_0007: ['adw-ambystoma-mexicanum'],
  sp_0008: ['caudata-cynops-orientalis'],
  sp_0009: ['doi-ceratophryidae-diet-2014'],
} as const;

assert.ok(phase2AuthorityBatchCount >= 64);
for (const [id, sourceIds] of Object.entries(expected)) {
  for (const sourceId of sourceIds) {
    const source = getKnowledgeSource(sourceId);
    assert.ok(source, 'missing source ' + sourceId);
    assert.equal(source!.reviewStatus, 'reviewed');
  }
  assert.equal(getPhase2Authority(id)?.feeding?.status, 'reviewed_supported');
}
assert.equal(fishData.find(x => x.id === 'sp_0007')?.feedingProfile?.dietType, 'Carnivore');
assert.equal(fishData.find(x => x.id === 'sp_0008')?.feedingProfile?.dietType, 'Carnivore');
assert.equal(fishData.find(x => x.id === 'sp_0009')?.feedingProfile?.dietType, 'Carnivore');
console.log('knowledge completion batch 64 feeding authority PASS: 3 amphibian taxa upgraded with direct species-level or peer-reviewed evidence');
