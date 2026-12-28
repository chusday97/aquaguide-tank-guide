import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';
import { getPhase2Authority, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';

const expected = {
  sp_0054: ['seriouslyfish-rubricatochromis-bimaculatus'],
  sp_0118: ['genes-2019-osteoglossum-arowanas'],
  sp_0129: ['batch10-fishbase-zacco-platypus'],
} as const;

assert.ok(phase2AuthorityBatchCount >= 63);
for (const [id, sourceIds] of Object.entries(expected)) {
  for (const sourceId of sourceIds) {
    const source = getKnowledgeSource(sourceId);
    assert.ok(source, 'missing source ' + sourceId);
    assert.equal(source!.reviewStatus, 'reviewed');
  }
  assert.equal(getPhase2Authority(id)?.feeding?.status, 'reviewed_supported');
}
assert.equal(fishData.find(x => x.id === 'sp_0054')?.feedingProfile?.dietType, 'Omnivore');
assert.equal(fishData.find(x => x.id === 'sp_0118')?.feedingProfile?.dietType, 'Omnivore');
assert.equal(fishData.find(x => x.id === 'sp_0129')?.feedingProfile?.dietType, 'Omnivore');
console.log('knowledge completion batch 63 feeding authority PASS: 3 stable taxa upgraded with direct field-scoped evidence');
