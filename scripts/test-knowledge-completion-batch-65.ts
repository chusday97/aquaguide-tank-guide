import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';
import { getPhase2Authority, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';

const expected = {
  sp_0051: ['dlou-2026-acrossocheilus-fasciatus-development'],
  sp_0121: ['scotcat-peckoltia-compta'],
  sp_0202: ['planetcatfish-scobinancistrus-aureatus'],
} as const;
assert.ok(phase2AuthorityBatchCount >= 65);
for (const [id, sourceIds] of Object.entries(expected)) {
  for (const sourceId of sourceIds) { const source = getKnowledgeSource(sourceId); assert.ok(source, 'missing source ' + sourceId); assert.equal(source!.reviewStatus, 'reviewed'); }
  assert.equal(getPhase2Authority(id)?.feeding?.status, 'reviewed_supported');
}
assert.equal(fishData.find(x => x.id === 'sp_0051')?.feedingProfile?.dietType, 'Omnivore');
assert.equal(fishData.find(x => x.id === 'sp_0121')?.feedingProfile?.dietType, 'Omnivore');
assert.equal(fishData.find(x => x.id === 'sp_0202')?.feedingProfile?.dietType, 'Omnivore');
assert.match(fishData.find(x => x.id === 'sp_0202')?.feedingProfile?.feedingType ?? '', /动物性|杂食/);
console.log('knowledge completion batch 65 feeding authority PASS: 3 stable taxa upgraded and pleco template overreach removed');
