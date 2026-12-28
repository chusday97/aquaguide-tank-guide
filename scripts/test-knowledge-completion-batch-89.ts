import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { compatibilityUnifiedNextWave } from '../src/data/compatibilityNextWaveBatch';
import { buildSpeciesKnowledgeProfile, getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';
import { getBestPhase2AuthorityField, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';

const id = 'sp_0322';
const sourceIds = [
  'batch23-worms-euphyllia-divisa',
  'coraltraits-fimbriaphyllia-divisa',
  'corals-world-fimbriaphyllia-divisa',
  'peerj-euphyllia-fimbriaphyllia-2017',
  'vietnam-lps-culture-2014',
] as const;

assert.ok(phase2AuthorityBatchCount >= 89);
assert.equal(getKnowledgeSource(sourceIds[0])?.sourceType, 'professional_association');
assert.equal(getKnowledgeSource(sourceIds[1])?.sourceType, 'professional_association');
assert.equal(getKnowledgeSource(sourceIds[2])?.sourceType, 'professional_association');
assert.equal(getKnowledgeSource(sourceIds[3])?.sourceType, 'peer_reviewed');
assert.equal(getKnowledgeSource(sourceIds[4])?.sourceType, 'peer_reviewed');

const fish = fishData.find(item => item.id === id);
assert.ok(fish, 'missing Fimbriaphyllia divisa catalog object');
assert.equal(fish!.scientificName, 'Fimbriaphyllia divisa');

const knowledge = getReviewedSpeciesKnowledgeForFish(fish!);
assert.ok(knowledge, 'missing reviewed knowledge for Fimbriaphyllia divisa');
assert.equal(knowledge!.environment?.waterType, 'saltwater');
assert.deepEqual(knowledge!.environment?.waterTypes, ['saltwater']);
assert.equal(knowledge!.environment?.temperatureRangeC, undefined, 'legacy 23-26C must not be promoted');
assert.equal(knowledge!.environment?.phRange, undefined, 'legacy pH 8.1-8.4 must not be promoted');

assert.equal(knowledge!.spaceAndGrowth?.minVolumeLiters, undefined, 'legacy 200L must not become reviewed coral space');
assert.equal(knowledge!.spaceAndGrowth?.minTankLengthCm, undefined);
assert.ok(knowledge!.spaceAndGrowth?.spaceNotes?.some(note => /触手|附着|接触|vertical|垂直/i.test(note)));

assert.equal(knowledge!.socialBehavior?.mode, 'variable');
assert.equal(knowledge!.socialBehavior?.territoriality, 'unknown');
assert.equal(knowledge!.socialBehavior?.evidence.confidence, 'verified');
assert.match(knowledge!.socialBehavior?.summary ?? '', /接触|扫帚触手|珊瑚/);

assert.equal(getBestPhase2AuthorityField(id, 'feeding')?.status, 'reviewed_supported');
assert.equal(getBestPhase2AuthorityField(id, 'environment')?.status, 'reviewed_supported');
assert.equal(getBestPhase2AuthorityField(id, 'care')?.status, 'reviewed_unknown');

assert.match(fish!.feedingProfile?.feedingType ?? '', /光合|异养/);
assert.match(fish!.feedingProfile?.recommendedFoods ?? '', /共生藻|颗粒|有机/);
assert.equal(fish!.feedingProfile?.sourceUrl, 'https://www.coraltraits.org/species/637');
assert.equal(fish!.feedingProfile?.feedingFrequency, undefined, 'genus culture must not become a fixed species feeding schedule');
assert.equal(fish!.feedingProfile?.portionRule, undefined);
assert.equal(fish!.feedingProfile?.feedingLayer, undefined);
assert.equal(fish!.feedingProfile?.avoidFoods, undefined);
assert.equal(fish!.feedingProfile?.needsReview, false);

const profile = buildSpeciesKnowledgeProfile(fish!);
assert.equal(profile.facts.minVolumeLiters, undefined, 'reviewed coral space must block legacy 200L fallback');
assert.equal(profile.facts.temperatureRange, undefined, 'reviewed environment must block legacy 23-26C fallback');
assert.equal(profile.facts.phRange, undefined, 'reviewed environment must block legacy pH fallback');

assert.ok(
  compatibilityUnifiedNextWave.domainBoundaryHoldSpeciesIds.includes(id),
  'Knowledge enrichment must not remove the coral Compatibility domain hold',
);

console.log('knowledge completion batch 89 PASS: Fimbriaphyllia divisa closes on accepted taxonomy, exact-species zooxanthellate/habitat traits and bounded historical Euphyllia/Fimbriaphyllia field evidence without promoting legacy numeric husbandry or fish-style territorial semantics');
