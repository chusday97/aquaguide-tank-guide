import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';
import { getPhase2Authority, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';

assert.ok(phase2AuthorityBatchCount >= 60);
const expected={sp_0050:['seriouslyfish-channa-barca'],sp_0122:['batch09-fishbase-panaque-nigrolineatus'],sp_0123:['batch10-fishbase-pterygoplichthys-gibbiceps'],sp_0138:['seriouslyfish-leporinus-fasciatus','fishbase-leporinus-fasciatus']} as const;
for(const [id,ids] of Object.entries(expected)){ for(const sourceId of ids){const s=getKnowledgeSource(sourceId);assert.ok(s,'missing source '+sourceId);assert.equal(s!.reviewStatus,'reviewed');} assert.equal(getPhase2Authority(id)?.feeding?.status,'reviewed_supported');}
assert.equal(fishData.find(x=>x.id==='sp_0050')?.feedingProfile?.dietType,'Carnivore');
assert.equal(fishData.find(x=>x.id==='sp_0122')?.feedingProfile?.dietType,'Herbivore');
assert.equal(fishData.find(x=>x.id==='sp_0123')?.feedingProfile?.dietType,'Herbivore');
assert.equal(fishData.find(x=>x.id==='sp_0138')?.feedingProfile?.dietType,'Omnivore');
console.log('knowledge completion batch 60 feeding authority PASS: 4 stable taxa upgraded with direct field-scoped evidence');
