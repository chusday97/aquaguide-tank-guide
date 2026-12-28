import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { compatibilityUnifiedNextWave } from '../src/data/compatibilityNextWaveBatch';
import { getKnowledgeEvidenceCeiling } from '../src/data/knowledgeEvidenceCeilings';
import { getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';
import { getBestPhase2AuthorityField, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';

const ids = ['sp_0005', 'sp_0033'] as const;
const guamSource = 'uog-clithon-corona-aquatic-snails-2013';
const sinicaSource = 'sinica-clithon-corona-aquatic-import-record';
const sinicaUrl = 'https://fishdb.sinica.edu.tw/chi/import_already_pic.php?id=3224';

assert.ok(phase2AuthorityBatchCount >= 78);
assert.equal(getKnowledgeSource(guamSource)?.reviewStatus, 'reviewed');
assert.equal(getKnowledgeSource(guamSource)?.sourceType, 'professional_association');
assert.equal(getKnowledgeSource(sinicaSource)?.reviewStatus, 'reviewed');
assert.equal(getKnowledgeSource(sinicaSource)?.sourceType, 'professional_association');

for (const id of ids) {
  const fish = fishData.find(item => item.id === id);
  assert.ok(fish, 'missing Clithon corona catalog object ' + id);

  const knowledge = getReviewedSpeciesKnowledgeForFish(fish!);
  assert.ok(knowledge, 'missing reviewed knowledge for ' + id);

  assert.deepEqual(knowledge!.environment?.waterTypes, ['freshwater', 'brackish']);
  assert.equal(knowledge!.environment?.temperatureRangeC, undefined, 'institutional ecology must not promote numeric aquarium temperature');
  assert.equal(knowledge!.environment?.phRange, undefined, 'institutional ecology must not promote numeric aquarium pH');
  assert.equal(knowledge!.environment?.hardnessDgh, undefined, 'institutional ecology must not promote numeric aquarium hardness');

  assert.deepEqual(knowledge!.spaceAndGrowth?.adultLengthCm, { min: 0.7, max: 2.1, measurement: 'unknown' });
  assert.equal(knowledge!.spaceAndGrowth?.minVolumeLiters, undefined, 'shell size must not invent minimum liters');
  assert.equal(knowledge!.spaceAndGrowth?.minTankLengthCm, undefined, 'shell size must not invent tank length');

  assert.equal(knowledge!.socialBehavior?.evidence.confidence, 'unknown');
  assert.equal(getKnowledgeEvidenceCeiling(id, 'social')?.researchDisposition, 'terminal_unknown_hold');

  assert.equal(getBestPhase2AuthorityField(id, 'feeding')?.status, 'reviewed_supported');
  assert.equal(getBestPhase2AuthorityField(id, 'environment')?.status, 'reviewed_supported');
  assert.equal(getBestPhase2AuthorityField(id, 'care')?.status, 'reviewed_unknown');

  assert.equal(fish!.feedingProfile?.dietType, 'Herbivore');
  assert.match(fish!.feedingProfile?.feedingType ?? '', /藻食|刮食/);
  assert.match(fish!.feedingProfile?.recommendedFoods ?? '', /藻/);
  assert.equal(fish!.feedingProfile?.sourceUrl, sinicaUrl);
  assert.equal(fish!.feedingProfile?.feedingFrequency, undefined);
  assert.equal(fish!.feedingProfile?.portionRule, undefined);
  assert.equal(fish!.feedingProfile?.feedingLayer, undefined);
  assert.equal(fish!.feedingProfile?.avoidFoods, undefined);

  assert.ok(
    compatibilityUnifiedNextWave.domainBoundaryHoldSpeciesIds.includes(id),
    'Knowledge enrichment must not silently remove the non-fish Compatibility domain hold for ' + id,
  );
}

console.log('knowledge completion batch 78 PASS: Clithon corona duplicate closes on exact-species institutional herbivory/habitat/shell-size evidence without inventing numeric husbandry or fish-style social rules');
