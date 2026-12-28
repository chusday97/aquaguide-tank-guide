import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { compatibilityUnifiedNextWave } from '../src/data/compatibilityNextWaveBatch';
import { getKnowledgeEvidenceCeiling } from '../src/data/knowledgeEvidenceCeilings';
import { buildSpeciesKnowledgeProfile, getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';
import { getBestPhase2AuthorityField, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';

const id = 'sp_0321';
const sourceIds = [
  'taichung-aquarium-briareum-violaceum',
  'coraltraits-briareum-violaceum',
  'zookeys-briareum-indo-pacific-2016',
] as const;

assert.ok(phase2AuthorityBatchCount >= 88);
assert.equal(getKnowledgeSource(sourceIds[0])?.sourceType, 'professional_association');
assert.equal(getKnowledgeSource(sourceIds[1])?.sourceType, 'professional_association');
assert.equal(getKnowledgeSource(sourceIds[2])?.sourceType, 'peer_reviewed');

const fish = fishData.find(item => item.id === id);
assert.ok(fish, 'missing Briareum violaceum catalog object');
assert.equal(fish!.scientificName, 'Briareum violaceum');

const knowledge = getReviewedSpeciesKnowledgeForFish(fish!);
assert.ok(knowledge, 'missing reviewed knowledge for Briareum violaceum');
assert.equal(knowledge!.environment?.waterType, 'saltwater');
assert.deepEqual(knowledge!.environment?.waterTypes, ['saltwater']);
assert.equal(knowledge!.environment?.temperatureRangeC, undefined, 'legacy 24-27C must not be promoted');
assert.equal(knowledge!.environment?.phRange, undefined, 'legacy pH 8.1-8.4 must not be promoted');

assert.equal(knowledge!.spaceAndGrowth?.minVolumeLiters, undefined, 'legacy 240L must not become reviewed coral space');
assert.equal(knowledge!.spaceAndGrowth?.minTankLengthCm, undefined);
assert.ok(knowledge!.spaceAndGrowth?.spaceNotes?.some(note => /匍匐|扩展|岩石|colony/i.test(note)));

assert.equal(knowledge!.socialBehavior?.evidence.confidence, 'unknown');
assert.equal(getKnowledgeEvidenceCeiling(id, 'social')?.researchDisposition, 'terminal_unknown_hold');

assert.equal(getBestPhase2AuthorityField(id, 'feeding')?.status, 'reviewed_supported');
assert.equal(getBestPhase2AuthorityField(id, 'environment')?.status, 'reviewed_supported');
assert.equal(getBestPhase2AuthorityField(id, 'care')?.status, 'reviewed_unknown');

assert.match(fish!.feedingProfile?.feedingType ?? '', /光合|悬浮/);
assert.match(fish!.feedingProfile?.recommendedFoods ?? '', /共生藻|浮游/);
assert.equal(fish!.feedingProfile?.sourceUrl, 'https://tcaqua.com.tw/bio/biological-data/coral-exhibition/zipishanhu/');
assert.equal(fish!.feedingProfile?.feedingFrequency, undefined, 'source ecology must not become a fixed aquarium schedule');
assert.equal(fish!.feedingProfile?.portionRule, undefined);
assert.equal(fish!.feedingProfile?.feedingLayer, undefined);
assert.equal(fish!.feedingProfile?.avoidFoods, undefined);
assert.equal(fish!.feedingProfile?.needsReview, false);

const profile = buildSpeciesKnowledgeProfile(fish!);
assert.equal(profile.facts.minVolumeLiters, undefined, 'reviewed coral space must block legacy 240L fallback');
assert.equal(profile.facts.temperatureRange, undefined, 'reviewed environment must block legacy 24-27C fallback');
assert.equal(profile.facts.phRange, undefined, 'reviewed environment must block legacy pH fallback');

assert.ok(
  compatibilityUnifiedNextWave.domainBoundaryHoldSpeciesIds.includes(id),
  'Knowledge enrichment must not remove the coral Compatibility domain hold',
);

console.log('knowledge completion batch 88 PASS: Briareum violaceum closes on exact-species professional feeding/reef/colony-growth evidence plus peer-reviewed genus context without promoting legacy numeric husbandry or fish-style social semantics');
