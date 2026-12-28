import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { getBestPhase2AuthorityField, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';
import { getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';
import { resolveSpeciesFeedingPresentation } from '../src/modules/knowledge/speciesFeedingPresentation';

assert.ok(phase2AuthorityBatchCount >= 100);
const byId=(id:string)=>{ const fish=fishData.find(item=>item.id===id); assert.ok(fish,id); return fish!; };

for(const id of ['sp_0007','sp_0008','sp_0009','sp_0427','sp_0454']) assert.equal(getBestPhase2AuthorityField(id,'environment')?.status,'reviewed_supported',id);

const ax=getReviewedSpeciesKnowledgeForFish(byId('sp_0007'))!;
assert.equal(ax.environment?.waterType,'freshwater'); assert.equal(ax.spaceAndGrowth?.adultLengthCm?.max,30); assert.equal(ax.spaceAndGrowth?.minVolumeLiters,undefined); assert.equal(ax.socialBehavior?.mode,'solitary');
const newt=getReviewedSpeciesKnowledgeForFish(byId('sp_0008'))!;
assert.equal(newt.environment?.waterType,'freshwater'); assert.deepEqual(newt.environment?.temperatureRangeC,{min:14,max:20}); assert.equal(newt.spaceAndGrowth?.adultLengthCm?.max,10.3); assert.equal(newt.socialBehavior?.evidence.confidence,'unknown');
const frog=getReviewedSpeciesKnowledgeForFish(byId('sp_0009'))!;
assert.equal(frog.environment?.evidence.confidence,'verified'); assert.equal(frog.spaceAndGrowth?.adultLengthCm?.max,18); assert.equal(frog.socialBehavior?.mode,'solitary'); assert.equal(frog.socialBehavior?.territoriality,'high');
const pleco=getReviewedSpeciesKnowledgeForFish(byId('sp_0026'))!;
assert.equal(pleco.environment?.evidence.confidence,'verified'); assert.equal(pleco.spaceAndGrowth?.evidence.confidence,'verified'); assert.equal(pleco.socialBehavior?.territoriality,'medium'); assert.ok(pleco.socialBehavior?.evidence.sourceIds.includes('tfh-hypostomus-plecostomus'));
const damsel=getReviewedSpeciesKnowledgeForFish(byId('sp_0187'))!;
assert.equal(damsel.environment?.evidence.confidence,'verified'); assert.equal(damsel.socialBehavior?.evidence.confidence,'verified'); assert.equal(damsel.spaceAndGrowth?.evidence.confidence,'verified'); assert.equal(damsel.spaceAndGrowth?.minVolumeLiters,undefined); assert.match(damsel.spaceAndGrowth?.spaceNotes?.join(' ')??'',/30 US gallons/i);

for(const id of ['sp_0427','sp_0454']){
  assert.equal(getBestPhase2AuthorityField(id,'feeding')?.status,'reviewed_supported',id);
  const k=getReviewedSpeciesKnowledgeForFish(byId(id))!;
  assert.equal(k.environment?.waterType,'freshwater'); assert.equal(k.environment?.temperatureRangeC,undefined); assert.equal(k.spaceAndGrowth?.adultLengthCm?.max,5); assert.equal(k.spaceAndGrowth?.minVolumeLiters,undefined); assert.equal(k.socialBehavior?.evidence.confidence,'unknown');
  const f=resolveSpeciesFeedingPresentation(byId(id)); assert.equal(f?.mode,'direct'); assert.equal(f?.status,'reviewed_supported'); assert.match(f?.feedingType??'',/杂食|藻|碎屑/); assert.equal(f?.feedingFrequency,undefined); assert.equal(f?.portionRule,undefined); assert.equal(f?.feedingLayer,undefined);
}
console.log('knowledge completion Batch100 PASS: 16 exact-object direct slots close with source-family-correct evidence; Cynops social and both Caridina social fields remain reviewed-unknown');
