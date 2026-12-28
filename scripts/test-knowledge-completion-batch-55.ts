import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';
import { getPhase2Authority, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';
import { phase2Batch55Subjects } from '../src/modules/knowledge/phase2Batch55Authority';

assert.equal(Object.keys(phase2Batch55Subjects).length, 4);
assert.ok(phase2AuthorityBatchCount >= 55);
for (const [id, subject] of Object.entries(phase2Batch55Subjects)) {
  const source = getKnowledgeSource(subject.source);
  assert.ok(source, 'missing source ' + subject.source);
  assert.equal(source!.reviewStatus, 'reviewed');
  assert.equal(getPhase2Authority(id)?.feeding?.status, 'reviewed_supported');
  assert.ok(getPhase2Authority(id)?.feeding?.citationIds.includes(subject.source));
}
const pygmy = fishData.find(item => item.id === 'sp_0053')!;
assert.ok(!pygmy.feedingProfile?.recommendedFoods.includes('残饵'));
assert.match(pygmy.feedingProfile?.feedingLayer || '', /中层/);
const shell = fishData.find(item => item.id === 'sp_0058')!;
assert.deepEqual(shell.feedingProfile?.sourceFields, ['Recommended_Foods']);
assert.equal(fishData.find(item => item.id === 'sp_0059')!.feedingProfile?.dietType, 'Carnivore');
assert.equal(fishData.find(item => item.id === 'sp_0062')!.feedingProfile?.dietType, 'Omnivore');
console.log('knowledge completion batch 55 feeding authority PASS: 4 stable taxa upgraded without over-claiming unsupported diet classifications');
