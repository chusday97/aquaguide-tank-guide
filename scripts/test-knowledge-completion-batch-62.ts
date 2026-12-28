import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';
import { getPhase2Authority, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';

const expected = {
  sp_0181: ['fishbase-ecology-gnathonemus-petersii'],
  sp_0183: ['batch21-fishbase-xanthichthys-mento'],
  sp_0184: ['batch21-fishbase-centropyge-heraldi'],
  sp_0185: ['batch21-fishbase-pomacanthus-annularis'],
  sp_0197: ['seriouslyfish-channa-stewartii'],
  sp_0198: ['seriouslyfish-channa-diplogramma'],
  sp_0133: ['seriouslyfish-glossolepis-incisus'],
  sp_0218: ['seriouslyfish-hyphessobrycon-erythrostigma'],
} as const;

assert.ok(phase2AuthorityBatchCount >= 62);
for (const [id, sourceIds] of Object.entries(expected)) {
  for (const sourceId of sourceIds) {
    const source = getKnowledgeSource(sourceId);
    assert.ok(source, 'missing source ' + sourceId);
    assert.equal(source!.reviewStatus, 'reviewed');
  }
  assert.equal(getPhase2Authority(id)?.feeding?.status, 'reviewed_supported');
}
assert.equal(fishData.find(x => x.id === 'sp_0184')?.feedingProfile?.dietType, 'Herbivore');
assert.equal(fishData.find(x => x.id === 'sp_0185')?.feedingProfile?.dietType, 'Carnivore');
assert.equal(fishData.find(x => x.id === 'sp_0197')?.feedingProfile?.dietType, 'Carnivore');
assert.equal(fishData.find(x => x.id === 'sp_0198')?.feedingProfile?.dietType, 'Carnivore');
assert.equal(fishData.find(x => x.id === 'sp_0218')?.feedingProfile?.dietType, 'Omnivore');
console.log('knowledge completion batch 62 feeding authority PASS: 8 stable taxa upgraded with direct field-scoped evidence');
