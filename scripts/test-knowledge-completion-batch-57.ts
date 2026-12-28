import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';
import { getPhase2Authority, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';
import { getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';
import { phase2Batch57Subjects } from '../src/modules/knowledge/phase2Batch57Authority';

assert.equal(Object.keys(phase2Batch57Subjects).length, 7);
assert.ok(phase2AuthorityBatchCount >= 57);
for (const [id, subject] of Object.entries(phase2Batch57Subjects)) {
  const source = getKnowledgeSource(subject.source);
  assert.ok(source, 'missing source ' + subject.source);
  assert.equal(source!.reviewStatus, 'reviewed');
  assert.equal(getPhase2Authority(id)?.feeding?.status, 'reviewed_supported');
  assert.ok(getPhase2Authority(id)?.feeding?.citationIds.includes(subject.source));
}
assert.equal(fishData.find(item => item.id === 'sp_0125')!.feedingProfile?.dietType, 'Omnivore');
assert.ok(!fishData.find(item => item.id === 'sp_0125')!.feedingProfile?.recommendedFoods.includes('木质纤维'));
assert.equal(fishData.find(item => item.id === 'sp_0114')!.feedingProfile?.dietType, 'Carnivore');
assert.match(fishData.find(item => item.id === 'sp_0119')!.feedingProfile?.feedingLayer || '', /水面/);
assert.equal(fishData.find(item => item.id === 'sp_0117')!.feedingProfile?.dietType, 'Omnivore');
for (const id of ['sp_0108','sp_0109','sp_0117']) {
  const fish = fishData.find(item => item.id === id)!;
  assert.equal(getReviewedSpeciesKnowledgeForFish(fish)?.socialBehavior?.predationRisk, 'high', id + ' feeding refinement must not weaken independent predation authority');
}
console.log('knowledge completion batch 57 feeding authority PASS: 7 exact taxa upgraded with field-scoped diet evidence and predation preserved');
