import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';
import { getBestPhase2AuthorityField, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';
import { getKnowledgeEvidenceCeiling } from '../src/data/knowledgeEvidenceCeilings';

assert.ok(phase2AuthorityBatchCount >= 76);

for (const id of ['sp_0430', 'sp_0457'] as const) {
  const fish = fishData.find(item => item.id === id);
  assert.ok(fish, 'missing assassin snail catalog object ' + id);
  const knowledge = getReviewedSpeciesKnowledgeForFish(fish!);
  assert.equal(knowledge?.environment?.waterType, 'freshwater');
  assert.equal(knowledge?.environment?.temperatureRangeC, undefined, 'ecology source must not invent aquarium temperature');
  assert.equal(knowledge?.environment?.phRange, undefined, 'ecology source must not invent aquarium pH');
  assert.deepEqual(knowledge?.spaceAndGrowth?.adultLengthCm, { max: 3, measurement: 'unknown' });
  assert.equal(knowledge?.spaceAndGrowth?.minVolumeLiters, undefined, 'shell length must not invent minimum liters');
  assert.equal(knowledge?.socialBehavior?.evidence.confidence, 'unknown');
  assert.equal(getBestPhase2AuthorityField(id, 'feeding')?.status, 'reviewed_supported');
  assert.equal(getBestPhase2AuthorityField(id, 'care')?.status, 'reviewed_unknown');
  assert.equal(getKnowledgeEvidenceCeiling(id, 'social')?.researchDisposition, 'terminal_unknown_hold');

  assert.equal(fish!.feedingProfile?.dietType, 'Carnivore');
  assert.match(fish!.feedingProfile?.feedingType ?? '', /捕食|肉食/);
  assert.ok(fish!.feedingProfile?.sourceUrl?.includes('jeb.co.in'));
  assert.equal(fish!.feedingProfile?.feedingFrequency, undefined);
  assert.equal(fish!.feedingProfile?.portionRule, undefined);
  assert.equal(fish!.feedingProfile?.feedingLayer, undefined);
  assert.equal(fish!.feedingProfile?.avoidFoods, undefined);
}

for (const id of ['sp_0427', 'sp_0454'] as const) {
  const fish = fishData.find(item => item.id === id);
  assert.ok(fish, 'missing Amano shrimp catalog object ' + id);
  assert.notEqual(fish!.feedingProfile?.dietType, 'Autotroph');
  assert.notEqual(fish!.feedingProfile?.feedingType, '光合作用');
  assert.doesNotMatch(fish!.diet ?? '', /光合作用|根肥|液肥|二氧化碳/);
  assert.doesNotMatch(fish!.feedingProfile?.recommendedFoods ?? '', /根肥|液肥|二氧化碳/);
  const feedingAuthority = getBestPhase2AuthorityField(id, 'feeding');
  assert.equal(feedingAuthority?.status, 'reviewed_supported', 'Batch100 exact-species adult feeding authority must supersede the older Batch76 reviewed-unknown state');
  assert.ok(feedingAuthority?.citationIds.includes('ada-caridina-multidentata'), 'adult feeding promotion must stay bound to the reviewed exact-species aquarium source');
  assert.ok(fish!.feedingProfile?.sourceUrl?.includes('adana.co.jp'), 'Batch100 adult feeding projection must use the reviewed exact-species Aqua Design Amano source');
  assert.equal(fish!.feedingProfile?.feedingFrequency, undefined);
  assert.equal(fish!.feedingProfile?.portionRule, undefined);
  assert.equal(fish!.feedingProfile?.feedingLayer, undefined);
  assert.equal(fish!.feedingProfile?.avoidFoods, undefined);
}

for (const sourceId of [
  'usfws-anentome-helena-erss-2018',
  'jeb-anentome-helena-predation-2022',
  'plos-anentome-helena-feeding-specialisation-2022',
  'jstage-caridina-multidentata-reproduction-2024',
  'jstage-caridina-multidentata-larval-diet-2020',
]) {
  assert.equal(getKnowledgeSource(sourceId)?.reviewStatus, 'reviewed', sourceId + ' must be registered/reviewed');
}

console.log('knowledge completion batch 76 PASS: assassin-snail duplicate closes on predation evidence; Amano shrimp plant-template pollution stays removed and later Batch100 exact-species adult feeding authority is preserved');
