import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';
import { getPhase2Authority, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';
import { phase2Batch50Authority, phase2Batch50Subjects } from '../src/modules/knowledge/phase2Batch50Authority';

assert.equal(Object.keys(phase2Batch50Subjects).length, 7);
assert.ok(phase2AuthorityBatchCount >= 50);

for (const [id, subject] of Object.entries(phase2Batch50Subjects)) {
  const fish = fishData.find(item => item.id === id);
  assert.ok(fish, 'missing catalog species ' + id);
  const source = getKnowledgeSource(subject.source);
  assert.ok(source, 'missing registered source ' + subject.source);
  assert.equal(source!.reviewStatus, 'reviewed');
  assert.equal(source!.publisher, 'Seriously Fish');
  assert.equal(phase2Batch50Authority[id].feeding?.status, 'reviewed_supported');
  assert.deepEqual(phase2Batch50Authority[id].feeding?.citationIds, [subject.source]);
  assert.equal(phase2Batch50Authority[id].care?.status, 'reviewed_unknown');
  assert.equal(getPhase2Authority(id)?.feeding?.status, 'reviewed_supported');
  assert.ok(!/google\.com/i.test(source!.url));
}

console.log('knowledge completion batch 50 feeding authority PASS: 7 direct SeriouslyFish diet records; care remains explicitly unpromoted');
