import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import type { Aquarium } from '../src/types';
import { evaluateSpeciesForAquarium } from '../src/lib/speciesFitEngine';
import { evaluateTankCompatibility } from '../src/lib/tankCompatibilityEngine';
import { evaluateCompatibility } from '../packages/domain-rules/src';
import { getReviewedTemperatureAuthorityResolution } from '../src/data/reviewedEnvironmentConflictResolutions';

const oscar = fishData.find(item => item.id === 'sp_0451');
assert.ok(oscar, 'Oscar / 地图鱼 must exist');

const resolution = getReviewedTemperatureAuthorityResolution(oscar.id);
assert.deepEqual(resolution?.contextualRangeC, { min: 20, max: 28 });
assert.equal(resolution?.policy, 'contextual_caution_outside_core');

const tankAt = (temperature: number): Aquarium => ({
  id: `oscar-temp-${temperature}`,
  name: 'Oscar temperature authority test',
  fishes: [],
  waterType: 'Freshwater',
  targetTemperature: String(temperature),
  dimensions: { length: '180', width: '80', height: '70' },
  equipment: { filter: '桶滤', heater: true, oxygen: true, light: '普通灯' },
} as Aquarium);

const core = evaluateSpeciesForAquarium(oscar, tankAt(23), []);
assert.equal(core.hardBlocks.some(item => item.type === 'temperature_mismatch'), false);
assert.ok(core.matchedItems.some(item => item.type === 'temperature'));

const contextual = evaluateSpeciesForAquarium(oscar, tankAt(27), []);
assert.equal(contextual.hardBlocks.some(item => item.type === 'temperature_mismatch'), false, '27C is outside the 22-25 core but inside reviewed 20-28 context');
assert.ok(contextual.warnings.some(item => item.type === 'temperature_contextual_caution'));

const outside = evaluateSpeciesForAquarium(oscar, tankAt(29), []);
assert.ok(outside.hardBlocks.some(item => item.type === 'temperature_mismatch'), '29C is outside the reviewed contextual range and must remain a hard mismatch');

const tankDecision27 = evaluateTankCompatibility({
  tank: tankAt(27),
  existingSpecies: [],
  candidateSpecies: oscar,
  candidateQuantity: 1,
  intent: 'planned_addition',
});
assert.notEqual(tankDecision27.status, 'not_recommended', 'reviewed contextual temperature must not become a hard tank block');
assert.ok(tankDecision27.metadata.domainRuleCodes.includes('tank_temperature_contextual_caution'));
assert.equal(tankDecision27.metadata.domainRuleCodes.includes('tank_temperature_conflict'), false);

const tankDecision29 = evaluateTankCompatibility({
  tank: tankAt(29),
  existingSpecies: [],
  candidateSpecies: oscar,
  candidateQuantity: 1,
  intent: 'planned_addition',
});
assert.equal(tankDecision29.status, 'not_recommended');
assert.ok(tankDecision29.metadata.domainRuleCodes.includes('tank_temperature_conflict'));

const contextualPair = evaluateCompatibility({
  intent: 'record_existing',
  existingSpecies: [{
    id: 'warm-species',
    waterType: 'freshwater',
    temperatureMinC: 26,
    temperatureMaxC: 30,
    reviewed: true,
  }],
  candidateSpecies: {
    id: 'oscar-authority-shape',
    waterType: 'freshwater',
    temperatureMinC: 22,
    temperatureMaxC: 25,
    temperatureContextualMinC: 20,
    temperatureContextualMaxC: 28,
    reviewed: true,
  },
});
assert.equal(contextualPair.status, 'caution');
assert.ok(contextualPair.ruleCodes.includes('temperature_contextual_overlap'));
assert.equal(contextualPair.ruleCodes.includes('temperature_range_conflict'), false);

console.log('temperature authority resolution PASS: core match, contextual caution, hard outside-context block, and contextual pair overlap');
