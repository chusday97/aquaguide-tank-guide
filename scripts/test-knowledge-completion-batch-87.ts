import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { compatibilityUnifiedNextWave } from '../src/data/compatibilityNextWaveBatch';
import { getKnowledgeEvidenceCeiling } from '../src/data/knowledgeEvidenceCeilings';
import { buildSpeciesKnowledgeProfile, getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';
import { getBestPhase2AuthorityField, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';

const id = 'sp_0336';
const sourceIds = [
  'usgs-tubastraea-coccinea-profile',
  'taiwan-oca-tubastraea-coccinea',
  'pmc-tubastraea-coccinea-life-history-2020',
] as const;

assert.ok(phase2AuthorityBatchCount >= 87);
assert.equal(getKnowledgeSource(sourceIds[0])?.sourceType, 'government');
assert.equal(getKnowledgeSource(sourceIds[1])?.sourceType, 'government');
assert.equal(getKnowledgeSource(sourceIds[2])?.sourceType, 'peer_reviewed');

const fish = fishData.find(item => item.id === id);
assert.ok(fish, 'missing Tubastraea coccinea catalog object');

const knowledge = getReviewedSpeciesKnowledgeForFish(fish!);
assert.ok(knowledge, 'missing reviewed knowledge for Tubastraea coccinea');

assert.equal(knowledge!.environment?.waterType, 'saltwater');
assert.deepEqual(knowledge!.environment?.waterTypes, ['saltwater']);
assert.equal(knowledge!.environment?.temperatureRangeC, undefined, 'legacy 23-26C must not be promoted');
assert.equal(knowledge!.environment?.phRange, undefined, 'legacy pH 8.1-8.4 must not be promoted');
assert.equal(knowledge!.environment?.hardnessDgh, undefined);

assert.equal(knowledge!.spaceAndGrowth?.minVolumeLiters, undefined, 'legacy 120L must not become reviewed coral space');
assert.equal(knowledge!.spaceAndGrowth?.minTankLengthCm, undefined);
assert.ok(knowledge!.spaceAndGrowth?.spaceNotes?.some(note => /runner|colony|substrate|底物|扩展/i.test(note)));

assert.equal(knowledge!.socialBehavior?.evidence.confidence, 'unknown');
assert.equal(getKnowledgeEvidenceCeiling(id, 'social')?.researchDisposition, 'terminal_unknown_hold');

assert.equal(getBestPhase2AuthorityField(id, 'feeding')?.status, 'reviewed_supported');
assert.equal(getBestPhase2AuthorityField(id, 'environment')?.status, 'reviewed_supported');
assert.equal(getBestPhase2AuthorityField(id, 'care')?.status, 'reviewed_unknown');

assert.match(fish!.feedingProfile?.feedingType ?? '', /异养/);
assert.match(fish!.feedingProfile?.recommendedFoods ?? '', /浮游/);
assert.equal(fish!.feedingProfile?.sourceUrl, 'https://nas.er.usgs.gov/queries/FactSheet.aspx?speciesID=2586');
assert.equal(fish!.feedingProfile?.dietType, undefined, 'azooxanthellate/plankton evidence must not be widened into a generic carnivore label');
assert.equal(fish!.feedingProfile?.feedingFrequency, undefined, 'experimental every-other-day feeding must not become aquarium schedule');
assert.equal(fish!.feedingProfile?.portionRule, undefined);
assert.equal(fish!.feedingProfile?.feedingLayer, undefined);
assert.equal(fish!.feedingProfile?.avoidFoods, undefined);

const profile = buildSpeciesKnowledgeProfile(fish!);
assert.equal(profile.facts.minVolumeLiters, undefined, 'reviewed coral space must block legacy 120L fallback');
assert.equal(profile.facts.temperatureRange, undefined, 'reviewed environment must block legacy 23-26C fallback');
assert.equal(profile.facts.phRange, undefined, 'reviewed environment must block legacy pH fallback');

assert.ok(
  compatibilityUnifiedNextWave.domainBoundaryHoldSpeciesIds.includes(id),
  'Knowledge enrichment must not remove the coral Compatibility domain hold',
);

console.log('knowledge completion batch 87 PASS: Tubastraea coccinea closes on exact-species government/peer-reviewed heterotrophic feeding, marine habitat and colony-space evidence without promoting legacy numeric husbandry or fish-style social semantics');
