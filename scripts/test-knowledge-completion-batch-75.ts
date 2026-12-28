import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import type { Aquarium } from '../src/types';
import { buildSpeciesKnowledgeProfile, getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';
import { getBestPhase2AuthorityField, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';
import { getReviewedTemperatureAuthorityResolution } from '../src/data/reviewedEnvironmentConflictResolutions';
import { evaluateSpeciesForAquarium } from '../src/lib/speciesFitEngine';

assert.ok(phase2AuthorityBatchCount >= 75);

const fish = fishData.find(item => item.id === 'sp_0473');
assert.ok(fish, 'sp_0473 Nannostomus beckfordi must exist');

const knowledge = getReviewedSpeciesKnowledgeForFish(fish!);
assert.equal(knowledge?.environment?.waterType, 'freshwater');
assert.deepEqual(knowledge?.environment?.temperatureRangeC, { min: 24, max: 26 }, 'core maintenance temperature must remain Fishipedia-aligned');
assert.deepEqual(knowledge?.environment?.phRange, { min: 6, max: 6.8 }, 'core maintenance pH must remain Fishipedia-aligned');
assert.equal(knowledge?.environment?.hardnessDgh, undefined, 'conflicting hardness ranges must not be silently collapsed');
assert.deepEqual(knowledge?.spaceAndGrowth?.adultLengthCm, { max: 6.5, measurement: 'SL' });
assert.equal(knowledge?.spaceAndGrowth?.minVolumeLiters, 80, 'group-aware 80 L core must not be overwritten by the smaller contextual footprint');
assert.equal(knowledge?.spaceAndGrowth?.minTankLengthCm, undefined, 'Batch75 must not infer a numeric tank length from the source disagreement');
assert.equal(knowledge?.socialBehavior?.evidence.confidence, 'unknown', 'Batch75 does not expand social authority');
assert.equal(knowledge?.sexIdentification.evidence?.confidence, 'unknown', 'Batch75 does not expand sexing authority');

assert.equal(getBestPhase2AuthorityField('sp_0473', 'feeding')?.status, 'reviewed_supported');
assert.equal(getBestPhase2AuthorityField('sp_0473', 'care')?.status, 'reviewed_unknown');
assert.equal(getKnowledgeSource('seriouslyfish-nannostomus-beckfordi-husbandry')?.reviewStatus, 'reviewed');
assert.equal(getKnowledgeSource('fishipedia-nannostomus-beckfordi-husbandry')?.reviewStatus, 'reviewed');

assert.equal(fish!.waterTemperature, '24-26°C');
assert.equal(fish!.phLevel, '6.0-6.8');
assert.match(fish!.tankSize, /80/);
assert.equal(fish!.feedingProfile?.dietType, 'Carnivore');
assert.ok(fish!.feedingProfile?.sourceUrl?.includes('seriouslyfish.com/species/nannostomus-beckfordi'));
assert.equal(fish!.feedingProfile?.feedingFrequency, undefined);
assert.equal(fish!.feedingProfile?.portionRule, undefined);
assert.equal(fish!.feedingProfile?.feedingLayer, undefined);
assert.equal(fish!.feedingProfile?.avoidFoods, undefined);

const runtime = buildSpeciesKnowledgeProfile(fish!);
assert.deepEqual(runtime.facts.temperatureRange, { min: 24, max: 26 });
assert.deepEqual(runtime.facts.phRange, { min: 6, max: 6.8 });
assert.equal(runtime.facts.minVolumeLiters, 80);

const resolution = getReviewedTemperatureAuthorityResolution('sp_0473');
assert.deepEqual(resolution?.contextualRangeC, { min: 21, max: 27 });
assert.equal(resolution?.policy, 'contextual_caution_outside_core');
assert.ok(resolution?.sourceIds.includes('seriouslyfish-nannostomus-beckfordi-husbandry'));

const tankAt = (temperature: number): Aquarium => ({
  id: 'batch75-' + temperature,
  name: 'Batch75 contextual temperature',
  fishes: [],
  waterType: 'Freshwater',
  targetTemperature: String(temperature),
  dimensions: { length: '100', width: '40', height: '40' },
  equipment: { filter: '桶滤', heater: true, oxygen: true, light: '普通灯' },
} as Aquarium);

const core = evaluateSpeciesForAquarium(fish!, tankAt(25), []);
assert.equal(core.hardBlocks.some(item => item.type === 'temperature_mismatch'), false);
assert.ok(core.matchedItems.some(item => item.type === 'temperature'));

const contextual = evaluateSpeciesForAquarium(fish!, tankAt(23), []);
assert.equal(contextual.hardBlocks.some(item => item.type === 'temperature_mismatch'), false, '23C is outside 24-26 core but inside reviewed 21-27 context');
assert.ok(contextual.warnings.some(item => item.type === 'temperature_contextual_caution'));

const outside = evaluateSpeciesForAquarium(fish!, tankAt(20), []);
assert.ok(outside.hardBlocks.some(item => item.type === 'temperature_mismatch'), '20C is outside the reviewed 21-27 contextual envelope');

console.log('knowledge completion batch 75 PASS: Nannostomus source conflict resolved as core maintenance vs broader context without overwriting reviewed Compatibility authority');
