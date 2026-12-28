import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';
import { getPhase2Authority, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';

const expected={sp_0199:['seriouslyfish-badis-badis'],sp_0200:['seriouslyfish-dario-dario'],sp_0131:['seriouslyfish-mastacembelus-armatus'],sp_0112:['fishbase-ecology-poropanchax-normani'],sp_0139:['fishbase-ecology-piaractus-brachypomus'],sp_0140:['seriouslyfish-serrasalmus-rhombeus','fishbase-serrasalmus-rhombeus']} as const;
assert.ok(phase2AuthorityBatchCount >= 61);
for(const [id,ids] of Object.entries(expected)){for(const sourceId of ids){const s=getKnowledgeSource(sourceId);assert.ok(s,'missing source '+sourceId);assert.equal(s!.reviewStatus,'reviewed');}assert.equal(getPhase2Authority(id)?.feeding?.status,'reviewed_supported');}
assert.equal(fishData.find(x=>x.id==='sp_0199')?.feedingProfile?.dietType,'Carnivore');
assert.equal(fishData.find(x=>x.id==='sp_0200')?.feedingProfile?.dietType,'Carnivore');
assert.equal(fishData.find(x=>x.id==='sp_0112')?.feedingProfile?.dietType,'Carnivore');
assert.equal(fishData.find(x=>x.id==='sp_0139')?.feedingProfile?.dietType,'Omnivore');
assert.equal(fishData.find(x=>x.id==='sp_0140')?.feedingProfile?.dietType,'Carnivore');
console.log('knowledge completion batch 61 feeding authority PASS: 6 stable taxa upgraded with direct field-scoped evidence');
