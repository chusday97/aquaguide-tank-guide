import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { compatibilityUnifiedNextWave } from '../src/data/compatibilityNextWaveBatch';
import { getKnowledgeEvidenceCeiling } from '../src/data/knowledgeEvidenceCeilings';
import { getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';
import { getBestPhase2AuthorityField, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';

const ids = ['sp_0004', 'sp_0032'] as const;
const sourceId = 'scientificreports-vittina-turrita-feeding-2021';
const sourceUrl = 'https://www.nature.com/articles/s41598-021-88953-7';

assert.ok(phase2AuthorityBatchCount >= 77);
assert.equal(getKnowledgeSource(sourceId)?.reviewStatus, 'reviewed');
assert.equal(getKnowledgeSource(sourceId)?.sourceType, 'peer_reviewed');

for (const id of ids) {
  const fish = fishData.find(item => item.id === id);
  assert.ok(fish, 'missing Vittina turrita catalog object ' + id);

  const knowledge = getReviewedSpeciesKnowledgeForFish(fish!);
  assert.ok(knowledge, 'missing reviewed knowledge for ' + id);

  assert.deepEqual(knowledge!.environment?.waterTypes, ['brackish', 'freshwater']);
  assert.equal(knowledge!.environment?.temperatureRangeC, undefined, 'feeding/habitat study must not promote numeric aquarium temperature');
  assert.equal(knowledge!.environment?.phRange, undefined, 'feeding/habitat study must not promote numeric aquarium pH');
  assert.equal(knowledge!.environment?.hardnessDgh, undefined, 'feeding/habitat study must not promote numeric aquarium hardness');

  assert.deepEqual(knowledge!.spaceAndGrowth?.adultLengthCm, { min: 1.5, max: 2.6, measurement: 'unknown' });
  assert.equal(knowledge!.spaceAndGrowth?.minVolumeLiters, undefined, 'adult shell size must not invent minimum liters');
  assert.equal(knowledge!.spaceAndGrowth?.minTankLengthCm, undefined, 'adult shell size must not invent tank length');

  assert.equal(knowledge!.socialBehavior?.evidence.confidence, 'unknown');
  assert.equal(getKnowledgeEvidenceCeiling(id, 'social')?.researchDisposition, 'terminal_unknown_hold');

  assert.equal(getBestPhase2AuthorityField(id, 'feeding')?.status, 'reviewed_supported');
  assert.equal(getBestPhase2AuthorityField(id, 'environment')?.status, 'reviewed_supported');
  assert.equal(getBestPhase2AuthorityField(id, 'care')?.status, 'reviewed_unknown');

  assert.equal(fish!.feedingProfile?.sourceUrl, sourceUrl);
  assert.match(fish!.feedingProfile?.feedingType ?? '', /藻类|刮食/);
  assert.match(fish!.feedingProfile?.recommendedFoods ?? '', /藻/);
  assert.equal(fish!.feedingProfile?.dietType, undefined, 'algae feeding experiment must not be widened into a full trophic classification');
  assert.equal(fish!.feedingProfile?.feedingFrequency, undefined);
  assert.equal(fish!.feedingProfile?.portionRule, undefined);
  assert.equal(fish!.feedingProfile?.feedingLayer, undefined);
  assert.equal(fish!.feedingProfile?.avoidFoods, undefined);

  assert.ok(
    compatibilityUnifiedNextWave.domainBoundaryHoldSpeciesIds.includes(id),
    'Knowledge enrichment must not silently remove the non-fish Compatibility domain hold for ' + id,
  );
}

console.log('knowledge completion batch 77 PASS: Vittina turrita duplicate closes on exact-species adult feeding/habitat/body-size evidence without inventing numeric husbandry or fish-style social rules');
