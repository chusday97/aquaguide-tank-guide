import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { compatibilityUnifiedNextWave } from '../src/data/compatibilityNextWaveBatch';
import { getKnowledgeEvidenceCeiling } from '../src/data/knowledgeEvidenceCeilings';
import { getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';
import { getBestPhase2AuthorityField, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';

const id = 'sp_0191';
const unalSource = 'unal-paguristes-cadenati-natural-history';
const oregonSource = 'oregon-coast-aquarium-paguristes-cadenati';
const oregonUrl = 'https://aquarium.org/animals/red-reef-hermit-crab/';

assert.ok(phase2AuthorityBatchCount >= 81);
assert.equal(getKnowledgeSource(unalSource)?.reviewStatus, 'reviewed');
assert.equal(getKnowledgeSource(unalSource)?.sourceType, 'professional_association');
assert.equal(getKnowledgeSource(oregonSource)?.reviewStatus, 'reviewed');
assert.equal(getKnowledgeSource(oregonSource)?.sourceType, 'professional_association');

const fish = fishData.find(item => item.id === id);
assert.ok(fish, 'missing Paguristes cadenati catalog object');

const knowledge = getReviewedSpeciesKnowledgeForFish(fish!);
assert.ok(knowledge, 'missing reviewed knowledge for Paguristes cadenati');

assert.equal(knowledge!.environment?.waterType, 'saltwater');
assert.deepEqual(knowledge!.environment?.waterTypes, ['saltwater']);
assert.equal(knowledge!.environment?.temperatureRangeC, undefined, 'reef ecology must not promote legacy aquarium temperature');
assert.equal(knowledge!.environment?.phRange, undefined, 'reef ecology must not promote legacy aquarium pH');
assert.equal(knowledge!.environment?.hardnessDgh, undefined);

assert.equal(knowledge!.spaceAndGrowth?.adultLengthCm, undefined, 'approximate inch wording must not be converted into a falsely precise numeric growth field');
assert.equal(knowledge!.spaceAndGrowth?.minVolumeLiters, undefined);
assert.equal(knowledge!.spaceAndGrowth?.minTankLengthCm, undefined);
assert.ok(knowledge!.spaceAndGrowth?.spaceNotes?.some(note => /shell|壳/i.test(note)), 'shell dependence should be retained as structural-space evidence');

assert.equal(knowledge!.socialBehavior?.evidence.confidence, 'unknown');
assert.equal(getKnowledgeEvidenceCeiling(id, 'social')?.researchDisposition, 'terminal_unknown_hold');

assert.equal(getBestPhase2AuthorityField(id, 'feeding')?.status, 'reviewed_supported');
assert.equal(getBestPhase2AuthorityField(id, 'environment')?.status, 'reviewed_supported');
assert.equal(getBestPhase2AuthorityField(id, 'care')?.status, 'reviewed_unknown');

assert.equal(fish!.feedingProfile?.dietType, 'Omnivore');
assert.match(fish!.feedingProfile?.feedingType ?? '', /碎屑|杂食/);
assert.match(fish!.feedingProfile?.recommendedFoods ?? '', /碎屑|残屑/);
assert.equal(fish!.feedingProfile?.sourceUrl, oregonUrl);
assert.equal(fish!.feedingProfile?.feedingFrequency, undefined);
assert.equal(fish!.feedingProfile?.portionRule, undefined);
assert.equal(fish!.feedingProfile?.feedingLayer, undefined);
assert.equal(fish!.feedingProfile?.avoidFoods, undefined);

assert.ok(
  compatibilityUnifiedNextWave.domainBoundaryHoldSpeciesIds.includes(id),
  'Knowledge enrichment must not remove the hermit-crab Compatibility domain hold',
);

console.log('knowledge completion batch 81 PASS: Paguristes cadenati closes on exact-species institutional marine detritivore/shell-dependence evidence without promoting legacy water chemistry, liters, approximate size conversion, or stocking rules');
