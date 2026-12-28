import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { compatibilityUnifiedNextWave } from '../src/data/compatibilityNextWaveBatch';
import { getKnowledgeEvidenceCeiling } from '../src/data/knowledgeEvidenceCeilings';
import { getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';
import { getBestPhase2AuthorityField, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';

const id='sp_0190';
const tax='itis-lysmata-boggessi-taxonomy';
const desc='bms-lysmata-boggessi-description-2006';
const culture='jwas-lysmata-boggessi-culture-2016';

assert.ok(phase2AuthorityBatchCount>=86);
assert.equal(getKnowledgeSource(tax)?.reviewStatus,'reviewed');
assert.equal(getKnowledgeSource(desc)?.sourceType,'peer_reviewed');
assert.equal(getKnowledgeSource(culture)?.sourceType,'peer_reviewed');

const fish=fishData.find(x=>x.id===id); assert.ok(fish);
assert.equal(fish!.scientificName,'Lysmata boggesi','Batch86 must not silently rename the stable catalog object');
const k=getReviewedSpeciesKnowledgeForFish(fish!); assert.ok(k);

assert.equal(k!.environment?.waterType,'saltwater');
assert.deepEqual(k!.environment?.waterTypes,['saltwater']);
assert.equal(k!.environment?.temperatureRangeC,undefined);
assert.equal(k!.environment?.phRange,undefined);
assert.equal(k!.environment?.hardnessDgh,undefined);
assert.ok(k!.environment?.notes?.some(n=>/accepted spelling Lysmata boggessi/i.test(n)));
assert.ok(k!.environment?.notes?.some(n=>/seagrass|hard bottoms|ledges/i.test(n)));

assert.equal(k!.spaceAndGrowth?.minVolumeLiters,undefined);
assert.equal(k!.spaceAndGrowth?.minTankLengthCm,undefined);
assert.ok(k!.spaceAndGrowth?.spaceNotes?.some(n=>/seagrass|hard bottoms|ledges/i.test(n)));

assert.equal(getBestPhase2AuthorityField(id,'feeding')?.status,'reviewed_supported');
assert.equal(getBestPhase2AuthorityField(id,'environment')?.status,'reviewed_supported');
assert.equal(getBestPhase2AuthorityField(id,'care')?.status,'reviewed_unknown');
assert.equal(k!.socialBehavior?.evidence.confidence,'unknown');
assert.equal(getKnowledgeEvidenceCeiling(id,'social')?.researchDisposition,'terminal_unknown_hold');

assert.equal(fish!.feedingProfile?.dietType,undefined);
assert.match(fish!.feedingProfile?.recommendedFoods??'',/贻贝|鱿鱼|丰年虾|糠虾/);
assert.equal(fish!.feedingProfile?.sourceUrl,'https://doi.org/10.1111/jwas.12314');
assert.equal(fish!.feedingProfile?.feedingFrequency,undefined);
assert.equal(fish!.feedingProfile?.portionRule,undefined);
assert.equal(fish!.feedingProfile?.feedingLayer,undefined);
assert.equal(fish!.feedingProfile?.avoidFoods,undefined);
assert.doesNotMatch(fish!.description??'',/Aiptasia|垃圾海葵/i);
assert.doesNotMatch(fish!.diet??'',/Aiptasia|垃圾海葵/i);
assert.doesNotMatch(fish!.feedingProfile?.recommendedFoods??'',/熟蔬菜|藻类\+煮熟蔬菜/i);

const allSources=[
 ...(getBestPhase2AuthorityField(id,'feeding')?.citationIds??[]),
 ...(getBestPhase2AuthorityField(id,'environment')?.citationIds??[]),
 ...(getBestPhase2AuthorityField(id,'care')?.citationIds??[]),
 ...(k!.environment?.evidence.sourceIds??[]),
 ...(k!.spaceAndGrowth?.evidence.sourceIds??[]),
 ...(k!.socialBehavior?.evidence.sourceIds??[]),
];
assert.ok(!allSources.some(x=>/wurdemanni/i.test(x)),'L. wurdemanni evidence must not project into L. boggessi authority');

assert.ok(compatibilityUnifiedNextWave.domainBoundaryHoldSpeciesIds.includes(id),'Compatibility domain hold must remain frozen');

console.log('knowledge completion batch 86 PASS: legacy Lysmata boggesi bridges to accepted L. boggessi exact-species taxonomy/ecology/culture evidence without silent rename, Aiptasia trade claims, wurdemanni projection, numeric husbandry, or Compatibility changes');
