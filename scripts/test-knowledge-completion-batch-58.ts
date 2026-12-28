import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';
import { getPhase2Authority, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';

const expected = { sp_0026:'fishbase-hypostomus-plecostomus', sp_0187:'batch11-fishbase-chrysiptera-cyanea', sp_0023:'fishbase-zebrasoma-flavescens', sp_0024:'fishbase-paracanthurus-hepatus', sp_0042:'batch08-fishbase-pseudorasbora-parva', sp_0103:'batch19-fishbase-scleropages-formosus', sp_0126:'seriouslyfish-chromobotia-macracanthus' } as const;
assert.ok(phase2AuthorityBatchCount >= 58);
for (const [id, sourceId] of Object.entries(expected)) {
  const source = getKnowledgeSource(sourceId);
  assert.ok(source, 'missing source ' + sourceId);
  assert.equal(source!.reviewStatus, 'reviewed');
  assert.equal(getPhase2Authority(id)?.feeding?.status, 'reviewed_supported');
  assert.ok(getPhase2Authority(id)?.feeding?.citationIds.includes(sourceId));
}
assert.equal(fishData.find(x => x.id === 'sp_0024')?.feedingProfile?.dietType, 'Omnivore');
assert.equal(fishData.find(x => x.id === 'sp_0103')?.feedingProfile?.dietType, 'Carnivore');
assert.equal(fishData.find(x => x.id === 'sp_0126')?.feedingProfile?.dietType, 'Omnivore');
console.log('knowledge completion batch 58 feeding authority PASS: 7 high-impact stable taxa upgraded with field-scoped direct evidence');
