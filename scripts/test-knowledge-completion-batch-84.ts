import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { compatibilityUnifiedNextWave } from '../src/data/compatibilityNextWaveBatch';
import { getKnowledgeEvidenceCeiling } from '../src/data/knowledgeEvidenceCeilings';
import { getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';
import { getBestPhase2AuthorityField, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';

const ids = ['sp_0003', 'sp_0029'] as const;
const iucnSource = 'iucn-caridina-dennerli-2018';
const feedSource = 'platax-caridina-dennerli-feed-shelter-2025';
const feedUrl = 'https://ejournal.unsrat.ac.id/v3/index.php/platax/article/view/61028';

assert.ok(phase2AuthorityBatchCount >= 84);
assert.equal(getKnowledgeSource(iucnSource)?.reviewStatus, 'reviewed');
assert.equal(getKnowledgeSource(iucnSource)?.sourceType, 'professional_association');
assert.equal(getKnowledgeSource(feedSource)?.reviewStatus, 'reviewed');
assert.equal(getKnowledgeSource(feedSource)?.sourceType, 'peer_reviewed');

for (const id of ids) {
  const fish = fishData.find(item => item.id === id);
  assert.ok(fish, 'missing Caridina dennerli catalog object ' + id);

  const knowledge = getReviewedSpeciesKnowledgeForFish(fish!);
  assert.ok(knowledge, 'missing reviewed knowledge for ' + id);

  assert.equal(knowledge!.environment?.waterType, 'freshwater');
  assert.deepEqual(knowledge!.environment?.waterTypes, ['freshwater']);
  assert.equal(knowledge!.environment?.temperatureRangeC, undefined, 'controlled-culture temperature must not become a universal aquarium range');
  assert.equal(knowledge!.environment?.phRange, undefined, 'controlled-culture pH must not become a universal aquarium range');
  assert.equal(knowledge!.environment?.hardnessDgh, undefined, 'controlled-culture chemistry must not invent hardness authority');
  assert.ok(knowledge!.environment?.notes?.some(note => /rocks|gravel|岩石|砾石/i.test(note)));

  assert.equal(knowledge!.spaceAndGrowth?.adultLengthCm, undefined, 'growth experiment must not invent adult total length');
  assert.equal(knowledge!.spaceAndGrowth?.minVolumeLiters, undefined);
  assert.equal(knowledge!.spaceAndGrowth?.minTankLengthCm, undefined);
  assert.ok(knowledge!.spaceAndGrowth?.spaceNotes?.some(note => /rocks|gravel|stone|Hydrilla|岩石|砾石/i.test(note)));

  assert.equal(getBestPhase2AuthorityField(id, 'feeding')?.status, 'reviewed_supported');
  assert.equal(getBestPhase2AuthorityField(id, 'environment')?.status, 'reviewed_supported');
  assert.equal(getBestPhase2AuthorityField(id, 'care')?.status, 'reviewed_unknown');

  assert.equal(knowledge!.socialBehavior?.evidence.confidence, 'unknown');
  assert.equal(getKnowledgeEvidenceCeiling(id, 'social')?.researchDisposition, 'terminal_unknown_hold');

  assert.equal(fish!.feedingProfile?.dietType, undefined, 'pellet/biofilm study must not be widened into a generic trophic class');
  assert.match(fish!.feedingProfile?.feedingType ?? '', /颗粒|biofilm/i);
  assert.match(fish!.feedingProfile?.recommendedFoods ?? '', /颗粒|biofilm/i);
  assert.equal(fish!.feedingProfile?.sourceUrl, feedUrl);
  assert.equal(fish!.feedingProfile?.feedingFrequency, undefined);
  assert.equal(fish!.feedingProfile?.portionRule, undefined);
  assert.equal(fish!.feedingProfile?.feedingLayer, undefined);
  assert.equal(fish!.feedingProfile?.avoidFoods, undefined);

  assert.ok(
    compatibilityUnifiedNextWave.domainBoundaryHoldSpeciesIds.includes(id),
    'Knowledge enrichment must not remove the Caridina dennerli non-fish Compatibility hold for ' + id,
  );
}

console.log('knowledge completion batch 84 PASS: duplicate Caridina dennerli closes on IUCN freshwater rock/gravel ecology + exact-species pellet/biofilm culture evidence without promoting experimental water chemistry, fish-style space/social semantics, or the legacy feeding template');
