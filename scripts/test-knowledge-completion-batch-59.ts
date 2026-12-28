import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';
import { getPhase2Authority, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';

const expected={sp_0022:'fishbase-lutjanus-kasmira',sp_0115:'seriouslyfish-hyphessobrycon-amapaensis',sp_0057:'seriouslyfish-altolamprologus-calvus'} as const;
assert.ok(phase2AuthorityBatchCount >= 59);
for (const [id,sourceId] of Object.entries(expected)) {
 const source=getKnowledgeSource(sourceId); assert.ok(source,'missing source '+sourceId); assert.equal(source!.reviewStatus,'reviewed');
 assert.equal(getPhase2Authority(id)?.feeding?.status,'reviewed_supported');
 assert.ok(getPhase2Authority(id)?.feeding?.citationIds.includes(sourceId));
}
assert.equal(fishData.find(x=>x.id==='sp_0022')?.feedingProfile?.dietType,'Omnivore');
assert.equal(fishData.find(x=>x.id==='sp_0115')?.feedingProfile?.dietType,'Omnivore');
assert.equal(fishData.find(x=>x.id==='sp_0057')?.feedingProfile?.dietType,'Carnivore');
console.log('knowledge completion batch 59 feeding authority PASS: 3 stable taxa upgraded with direct field-scoped evidence');
