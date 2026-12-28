import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { compatibilityUnifiedNextWave } from '../src/data/compatibilityNextWaveBatch';
import { getKnowledgeEvidenceCeiling } from '../src/data/knowledgeEvidenceCeilings';
import { getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';
import { getBestPhase2AuthorityField, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';

const ids = ['sp_0006', 'sp_0035'] as const;
const rafflesSource = 'batch04-raffles-geosesarma-dennerle';
const zooSource = 'la-zoo-geosesarma-dennerle';
const zooUrl = 'https://lazoo.org/explore-your-zoo/our-animals/invertebrates/vampire-crab/';

assert.ok(phase2AuthorityBatchCount >= 79);
assert.equal(getKnowledgeSource(rafflesSource)?.reviewStatus, 'reviewed');
assert.equal(getKnowledgeSource(rafflesSource)?.sourceType, 'peer_reviewed');
assert.equal(getKnowledgeSource(zooSource)?.reviewStatus, 'reviewed');
assert.equal(getKnowledgeSource(zooSource)?.sourceType, 'professional_association');

for (const id of ids) {
  const fish = fishData.find(item => item.id === id);
  assert.ok(fish, 'missing Geosesarma dennerle catalog object ' + id);

  const knowledge = getReviewedSpeciesKnowledgeForFish(fish!);
  assert.ok(knowledge, 'missing reviewed knowledge for ' + id);

  assert.equal(knowledge!.environment?.waterType, 'unknown');
  assert.equal(knowledge!.environment?.waterTypes, undefined, 'terrestrial stream-edge habitat must not be collapsed into a fully aquatic water profile');
  assert.equal(knowledge!.environment?.temperatureRangeC, undefined, 'ecology/zoo observations must not promote legacy 24-28C as reviewed authority');
  assert.equal(knowledge!.environment?.phRange, undefined, 'ecology/zoo observations must not promote legacy pH 7-8 as reviewed authority');
  assert.equal(knowledge!.environment?.hardnessDgh, undefined);

  assert.equal(knowledge!.spaceAndGrowth?.minVolumeLiters, undefined, 'terrestrial land-water geometry must not become fish-style liters');
  assert.equal(knowledge!.spaceAndGrowth?.minTankLengthCm, undefined);
  assert.ok(knowledge!.spaceAndGrowth?.spaceNotes?.some(note => /80.*95|land-water geometry|burrow/i.test(note)));

  assert.equal(knowledge!.socialBehavior?.evidence.confidence, 'unknown');
  assert.equal(getKnowledgeEvidenceCeiling(id, 'social')?.researchDisposition, 'terminal_unknown_hold');

  assert.equal(getBestPhase2AuthorityField(id, 'feeding')?.status, 'reviewed_supported');
  assert.equal(getBestPhase2AuthorityField(id, 'environment')?.status, 'reviewed_supported');
  assert.equal(getBestPhase2AuthorityField(id, 'care')?.status, 'reviewed_unknown');

  assert.equal(fish!.feedingProfile?.dietType, 'Omnivore');
  assert.match(fish!.feedingProfile?.feedingType ?? '', /杂食|清道夫/);
  assert.match(fish!.feedingProfile?.recommendedFoods ?? '', /昆虫/);
  assert.equal(fish!.feedingProfile?.sourceUrl, zooUrl);
  assert.equal(fish!.feedingProfile?.feedingFrequency, undefined);
  assert.equal(fish!.feedingProfile?.portionRule, undefined);
  assert.equal(fish!.feedingProfile?.feedingLayer, undefined);
  assert.equal(fish!.feedingProfile?.avoidFoods, undefined);

  assert.ok(
    compatibilityUnifiedNextWave.domainBoundaryHoldSpeciesIds.includes(id),
    'Knowledge enrichment must not remove the cross-taxa Compatibility domain hold for ' + id,
  );
}

console.log('knowledge completion batch 79 PASS: Geosesarma dennerle duplicate closes on exact-species terrestrial ecology + institutional husbandry evidence without promoting legacy water chemistry, liters, or fish-style social rules');
