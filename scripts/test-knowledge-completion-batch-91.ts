import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { compatibilityUnifiedNextWave } from '../src/data/compatibilityNextWaveBatch';
import { getKnowledgeEvidenceCeiling } from '../src/data/knowledgeEvidenceCeilings';
import { buildSpeciesKnowledgeProfile, getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';
import { getBestPhase2AuthorityField, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';

const id = 'sp_0325';
const sourceIds = [
  'worms-radianthus-crispa',
  'zootaxa-radianthus-crispa-2024',
  'churaumi-heteractis-crispa',
  'bms-heteractis-crispa-feeding-2012',
] as const;

assert.ok(phase2AuthorityBatchCount >= 91);
assert.equal(getKnowledgeSource(sourceIds[0])?.sourceType, 'professional_association');
assert.equal(getKnowledgeSource(sourceIds[1])?.sourceType, 'peer_reviewed');
assert.equal(getKnowledgeSource(sourceIds[2])?.sourceType, 'professional_association');
assert.equal(getKnowledgeSource(sourceIds[3])?.sourceType, 'peer_reviewed');

const fish = fishData.find(item => item.id === id);
assert.ok(fish, 'missing Radianthus crispa catalog object');
assert.equal(fish!.scientificName, 'Radianthus crispa', 'catalog must remain on the accepted current name');

const knowledge = getReviewedSpeciesKnowledgeForFish(fish!);
assert.ok(knowledge, 'missing reviewed knowledge for Radianthus crispa');
assert.equal(knowledge!.environment?.waterType, 'saltwater');
assert.deepEqual(knowledge!.environment?.waterTypes, ['saltwater']);
assert.equal(knowledge!.environment?.temperatureRangeC, undefined, 'legacy 24-27C must not be promoted');
assert.equal(knowledge!.environment?.phRange, undefined, 'legacy pH 8.1-8.4 must not be promoted');

assert.equal(knowledge!.spaceAndGrowth?.minVolumeLiters, undefined, 'legacy 320L must not become reviewed anemone space');
assert.equal(knowledge!.spaceAndGrowth?.minTankLengthCm, undefined);
assert.ok(knowledge!.spaceAndGrowth?.spaceNotes?.some(note => /50 cm|沙穴|硬底|足盘|触手/.test(note)));

assert.equal(knowledge!.socialBehavior?.mode, 'unknown');
assert.equal(knowledge!.socialBehavior?.evidence.confidence, 'unknown');
assert.equal(getKnowledgeEvidenceCeiling(id, 'social')?.researchDisposition, 'terminal_unknown_hold');

assert.equal(getBestPhase2AuthorityField(id, 'feeding')?.status, 'reviewed_supported');
assert.equal(getBestPhase2AuthorityField(id, 'environment')?.status, 'reviewed_supported');
assert.equal(getBestPhase2AuthorityField(id, 'care')?.status, 'reviewed_unknown');

assert.match(fish!.feedingProfile?.feedingType ?? '', /光合|异养/);
assert.match(fish!.feedingProfile?.recommendedFoods ?? '', /虫黄藻|补充异养/);
assert.equal(fish!.feedingProfile?.sourceUrl, 'https://www.oki-churaumi.jp/fishbook/00000363/');
assert.equal(fish!.feedingProfile?.feedingFrequency, undefined);
assert.equal(fish!.feedingProfile?.portionRule, undefined);
assert.equal(fish!.feedingProfile?.feedingLayer, undefined);
assert.equal(fish!.feedingProfile?.avoidFoods, undefined);
assert.equal(fish!.feedingProfile?.needsReview, false);

const profile = buildSpeciesKnowledgeProfile(fish!);
assert.equal(profile.facts.minVolumeLiters, undefined, 'reviewed anemone space must block legacy 320L fallback');
assert.equal(profile.facts.temperatureRange, undefined, 'reviewed environment must block legacy 24-27C fallback');
assert.equal(profile.facts.phRange, undefined, 'reviewed environment must block legacy pH fallback');

assert.ok(
  compatibilityUnifiedNextWave.domainBoundaryHoldSpeciesIds.includes(id),
  'Knowledge enrichment must not remove the anemone Compatibility domain hold',
);

console.log('knowledge completion batch 91 PASS: Radianthus crispa closes on an explicit Heteractis-to-Radianthus taxonomy bridge plus exact-species photosymbiosis, juvenile feeding and microhabitat evidence without promoting legacy numeric husbandry or fish-style territorial semantics');
