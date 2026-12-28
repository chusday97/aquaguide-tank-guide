import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';
import { getPhase2Authority, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';
import { phase2Batch52Authority, phase2Batch52Subjects } from '../src/modules/knowledge/phase2Batch52Authority';

assert.equal(Object.keys(phase2Batch52Subjects).length, 4);
assert.ok(phase2AuthorityBatchCount >= 52);
for (const [id, subject] of Object.entries(phase2Batch52Subjects)) {
  assert.ok(fishData.some(item => item.id === id), 'missing catalog species ' + id);
  for (const sourceId of subject.sources) {
    const source = getKnowledgeSource(sourceId);
    assert.ok(source, 'missing registered source ' + sourceId);
    assert.equal(source!.reviewStatus, 'reviewed');
    assert.ok(!/google\.com/i.test(source!.url));
  }
  assert.equal(phase2Batch52Authority[id].feeding?.status, 'reviewed_supported');
  assert.deepEqual(getPhase2Authority(id)?.feeding?.citationIds, subject.sources);
  assert.equal(phase2Batch52Authority[id].care?.status, 'reviewed_unknown');
}
const bronze = fishData.find(item => item.id === 'sp_0014')!;
assert.ok(!bronze.feedingProfile?.recommendedFoods.includes('残饵'), 'Bronze cory must not present leftovers as a food recommendation');
const discus = fishData.find(item => item.id === 'sp_0447')!;
assert.equal(discus.feedingProfile?.dietType, 'Carnivore');
assert.deepEqual(discus.feedingProfile?.sourceFields, ['Diet', 'Feeding_Type']);
console.log('knowledge completion batch 52 feeding authority PASS: 4 stable taxa upgraded with field-scoped direct evidence');
