import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';
import { getPhase2Authority, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';
import { phase2Batch54Subjects } from '../src/modules/knowledge/phase2Batch54Authority';

assert.equal(Object.keys(phase2Batch54Subjects).length, 10);
assert.ok(phase2AuthorityBatchCount >= 54);
for (const [id, subject] of Object.entries(phase2Batch54Subjects)) {
  assert.ok(fishData.some(item => item.id === id), 'missing catalog species ' + id);
  const source = getKnowledgeSource(subject.source);
  assert.ok(source, 'missing source ' + subject.source);
  assert.equal(source!.reviewStatus, 'reviewed');
  assert.equal(getPhase2Authority(id)?.feeding?.status, 'reviewed_supported');
  assert.ok(getPhase2Authority(id)?.feeding?.citationIds.includes(subject.source));
}
assert.equal(fishData.find(item => item.id === 'sp_0017')!.feedingProfile?.dietType, 'Carnivore');
assert.equal(fishData.find(item => item.id === 'sp_0045')!.feedingProfile?.dietType, 'Omnivore');
assert.ok(!fishData.find(item => item.id === 'sp_0052')!.feedingProfile?.recommendedFoods.includes('残饵'));
assert.equal(fishData.find(item => item.id === 'sp_0019')!.feedingProfile?.sourceFields.includes('Diet'), false, 'Altum source supports feeding practice but not a formal diet classification');
console.log('knowledge completion batch 54 feeding authority PASS: 10 stable taxa upgraded with field-scoped exact-species feeding evidence');
