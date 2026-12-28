import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { compatibilityUnifiedNextWave } from '../src/data/compatibilityNextWaveBatch';
import { getKnowledgeEvidenceCeiling } from '../src/data/knowledgeEvidenceCeilings';
import { buildSpeciesKnowledgeProfile, getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';
import { getBestPhase2AuthorityField, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';

const id = 'sp_0323';
const sourceIds = [
  'batch23-worms-catalaphyllia-jardinei',
  'london-zoo-catalaphyllia-jardinei',
  'corals-world-catalaphyllia-jardinei',
  'japan-coral-monograph-catalaphyllia-jardinei',
] as const;

assert.ok(phase2AuthorityBatchCount >= 90);
assert.equal(getKnowledgeSource(sourceIds[0])?.sourceType, 'professional_association');
assert.equal(getKnowledgeSource(sourceIds[1])?.sourceType, 'professional_association');
assert.equal(getKnowledgeSource(sourceIds[2])?.sourceType, 'professional_association');
assert.equal(getKnowledgeSource(sourceIds[3])?.sourceType, 'professional_association');

const fish = fishData.find(item => item.id === id);
assert.ok(fish, 'missing Catalaphyllia jardinei catalog object');
assert.equal(fish!.scientificName, 'Catalaphyllia jardinei');

const knowledge = getReviewedSpeciesKnowledgeForFish(fish!);
assert.ok(knowledge, 'missing reviewed knowledge for Catalaphyllia jardinei');
assert.equal(knowledge!.environment?.waterType, 'saltwater');
assert.deepEqual(knowledge!.environment?.waterTypes, ['saltwater']);
assert.equal(knowledge!.environment?.temperatureRangeC, undefined, 'legacy 23-26C must not be promoted');
assert.equal(knowledge!.environment?.phRange, undefined, 'legacy pH 8.1-8.4 must not be promoted');

assert.equal(knowledge!.spaceAndGrowth?.minVolumeLiters, undefined, 'legacy 240L must not become reviewed coral space');
assert.equal(knowledge!.spaceAndGrowth?.minTankLengthCm, undefined);
assert.ok(knowledge!.spaceAndGrowth?.spaceNotes?.some(note => /砂泥|底物|触手|膨胀|群体/.test(note)));

assert.equal(knowledge!.socialBehavior?.mode, 'unknown');
assert.equal(knowledge!.socialBehavior?.evidence.confidence, 'unknown');
assert.equal(getKnowledgeEvidenceCeiling(id, 'social')?.researchDisposition, 'terminal_unknown_hold');

assert.equal(getBestPhase2AuthorityField(id, 'feeding')?.status, 'reviewed_supported');
assert.equal(getBestPhase2AuthorityField(id, 'environment')?.status, 'reviewed_supported');
assert.equal(getBestPhase2AuthorityField(id, 'care')?.status, 'reviewed_unknown');

assert.match(fish!.feedingProfile?.feedingType ?? '', /光合|猎物/);
assert.match(fish!.feedingProfile?.recommendedFoods ?? '', /共生藻|小型猎物/);
assert.equal(fish!.feedingProfile?.sourceUrl, 'https://www.londonzoo.org/whats-here/animals/elegance-coral');
assert.equal(fish!.feedingProfile?.feedingFrequency, undefined);
assert.equal(fish!.feedingProfile?.portionRule, undefined);
assert.equal(fish!.feedingProfile?.feedingLayer, undefined);
assert.equal(fish!.feedingProfile?.avoidFoods, undefined);
assert.equal(fish!.feedingProfile?.needsReview, false);

const profile = buildSpeciesKnowledgeProfile(fish!);
assert.equal(profile.facts.minVolumeLiters, undefined, 'reviewed coral space must block legacy 240L fallback');
assert.equal(profile.facts.temperatureRange, undefined, 'reviewed environment must block legacy 23-26C fallback');
assert.equal(profile.facts.phRange, undefined, 'reviewed environment must block legacy pH fallback');

assert.ok(
  compatibilityUnifiedNextWave.domainBoundaryHoldSpeciesIds.includes(id),
  'Knowledge enrichment must not remove the coral Compatibility domain hold',
);

console.log('knowledge completion batch 90 PASS: Catalaphyllia jardinei closes on exact-species feeding/habitat/space evidence while social remains a terminal reviewed-unknown boundary and legacy numeric/template husbandry stays unpromoted');
