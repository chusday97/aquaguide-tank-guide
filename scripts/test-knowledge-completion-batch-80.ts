import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { compatibilityUnifiedNextWave } from '../src/data/compatibilityNextWaveBatch';
import { getKnowledgeEvidenceCeiling } from '../src/data/knowledgeEvidenceCeilings';
import { getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';
import { getBestPhase2AuthorityField, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';

const id = 'sp_0188';
const ocaSource = 'taiwan-oca-lysmata-amboinensis';
const georgiaSource = 'georgia-aquarium-lysmata-amboinensis';
const georgiaUrl = 'https://www.georgiaaquarium.org/animal/pacific-cleaner-shrimp/';

assert.ok(phase2AuthorityBatchCount >= 80);
assert.equal(getKnowledgeSource(ocaSource)?.reviewStatus, 'reviewed');
assert.equal(getKnowledgeSource(ocaSource)?.sourceType, 'government');
assert.equal(getKnowledgeSource(georgiaSource)?.reviewStatus, 'reviewed');
assert.equal(getKnowledgeSource(georgiaSource)?.sourceType, 'professional_association');

const fish = fishData.find(item => item.id === id);
assert.ok(fish, 'missing Lysmata amboinensis catalog object');

const knowledge = getReviewedSpeciesKnowledgeForFish(fish!);
assert.ok(knowledge, 'missing reviewed knowledge for Lysmata amboinensis');

assert.equal(knowledge!.environment?.waterType, 'saltwater');
assert.deepEqual(knowledge!.environment?.waterTypes, ['saltwater']);
assert.equal(knowledge!.environment?.temperatureRangeC, undefined, 'institutional reef ecology must not promote legacy aquarium temperature');
assert.equal(knowledge!.environment?.phRange, undefined, 'institutional reef ecology must not promote legacy aquarium pH');
assert.equal(knowledge!.environment?.hardnessDgh, undefined, 'institutional reef ecology must not promote aquarium hardness');

assert.deepEqual(knowledge!.spaceAndGrowth?.adultLengthCm, { min: 5, max: 6.4, measurement: 'unknown' });
assert.equal(knowledge!.spaceAndGrowth?.minVolumeLiters, undefined, 'adult size and reef habitat must not invent minimum liters');
assert.equal(knowledge!.spaceAndGrowth?.minTankLengthCm, undefined, 'adult size and reef habitat must not invent tank length');

assert.equal(knowledge!.socialBehavior?.evidence.confidence, 'unknown');
assert.equal(getKnowledgeEvidenceCeiling(id, 'social')?.researchDisposition, 'terminal_unknown_hold');

assert.equal(getBestPhase2AuthorityField(id, 'feeding')?.status, 'reviewed_supported');
assert.equal(getBestPhase2AuthorityField(id, 'environment')?.status, 'reviewed_supported');
assert.equal(getBestPhase2AuthorityField(id, 'care')?.status, 'reviewed_unknown');

assert.match(fish!.feedingProfile?.feedingType ?? '', /清洁|动物/);
assert.match(fish!.feedingProfile?.recommendedFoods ?? '', /寄生虫/);
assert.equal(fish!.feedingProfile?.sourceUrl, georgiaUrl);
assert.equal(fish!.feedingProfile?.dietType, undefined, 'cleaner diet evidence must not be widened into a generic trophic class');
assert.equal(fish!.feedingProfile?.feedingFrequency, undefined);
assert.equal(fish!.feedingProfile?.portionRule, undefined);
assert.equal(fish!.feedingProfile?.feedingLayer, undefined);
assert.equal(fish!.feedingProfile?.avoidFoods, undefined);

assert.ok(
  compatibilityUnifiedNextWave.domainBoundaryHoldSpeciesIds.includes(id),
  'Knowledge enrichment must not remove the non-fish Compatibility domain hold',
);

console.log('knowledge completion batch 80 PASS: Lysmata amboinensis closes on exact-species institutional marine cleaner feeding/habitat/adult-size evidence without promoting legacy water chemistry, liters, or conspecific stocking rules');
