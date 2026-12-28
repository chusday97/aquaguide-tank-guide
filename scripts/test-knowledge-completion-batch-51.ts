import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';
import { getPhase2Authority, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';
import { phase2Batch51Authority, phase2Batch51Subjects } from '../src/modules/knowledge/phase2Batch51Authority';

assert.equal(Object.keys(phase2Batch51Subjects).length, 9);
assert.ok(phase2AuthorityBatchCount >= 51);
for (const [id, subject] of Object.entries(phase2Batch51Subjects)) {
  assert.ok(fishData.some(item => item.id === id), 'missing catalog species ' + id);
  const source = getKnowledgeSource(subject.source);
  assert.ok(source, 'missing registered source ' + subject.source);
  assert.equal(source!.reviewStatus, 'reviewed');
  assert.equal(source!.publisher, 'Seriously Fish');
  assert.equal(phase2Batch51Authority[id].feeding?.status, 'reviewed_supported');
  assert.equal(getPhase2Authority(id)?.feeding?.citationIds[0], subject.source);
  assert.equal(phase2Batch51Authority[id].care?.status, 'reviewed_unknown');
}
const oscar = fishData.find(item => item.id === 'sp_0451')!;
assert.equal(oscar.feedingProfile?.dietType, 'Omnivore', 'Oscar legacy catalog projection must not contradict reviewed generalised-omnivore authority');
const panda = fishData.find(item => item.id === 'sp_0443')!;
assert.ok(!panda.feedingProfile?.recommendedFoods.includes('残饵'), 'Panda cory should not present leftovers as its staple diet');
console.log('knowledge completion batch 51 feeding authority PASS: 9 direct SeriouslyFish diet records and corrected Oscar/Panda projections');
