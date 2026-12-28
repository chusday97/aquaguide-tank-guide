import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';
import { getPhase2Authority, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';

assert.ok(phase2AuthorityBatchCount >= 53);
for (const [id, sourceId] of [['sp_0013','scotcat-otocinclus-vittatus'],['sp_0475','suisan-rhodeus-ocellatus-feeding-1985']] as const) {
  const source = getKnowledgeSource(sourceId);
  assert.ok(source, 'missing source ' + sourceId);
  assert.equal(source!.reviewStatus, 'reviewed');
  assert.equal(getPhase2Authority(id)?.feeding?.status, 'reviewed_supported');
  assert.ok(getPhase2Authority(id)?.feeding?.citationIds.includes(sourceId));
}
const oto = fishData.find(item => item.id === 'sp_0013')!;
assert.equal(oto.feedingProfile?.dietType, 'Omnivore');
assert.deepEqual(oto.feedingProfile?.sourceFields, ['Diet','Feeding_Type','Recommended_Foods']);
const rhodeus = fishData.find(item => item.id === 'sp_0475')!;
assert.deepEqual(rhodeus.feedingProfile?.sourceFields, ['Diet','Feeding_Type']);
assert.equal(rhodeus.feedingProfile?.dietType, 'Omnivore');
console.log('knowledge completion batch 53 feeding authority PASS: Otocinclus and Rhodeus upgraded with exact-species evidence');
