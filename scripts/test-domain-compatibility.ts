import assert from 'node:assert/strict';
import { evaluateCompatibility } from '../packages/domain-rules/src';

const base = {
  id: 'a',
  waterType: 'freshwater' as const,
  temperatureMinC: 22,
  temperatureMaxC: 26,
  phMin: 6,
  phMax: 8,
  minTankLiters: 30,
  reviewed: true,
};

const emptyPlan = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 60, targetTemperatureC: 24 },
  existingSpecies: [],
  candidateSpecies: base,
});
assert.equal(emptyPlan.status, 'compatible');
assert.equal(emptyPlan.addPolicy, 'allow');
assert.equal(emptyPlan.decisionReadiness, 'reviewed');
assert.equal(emptyPlan.stockingGuidance.kind, 'screening_only');

const emptyFact = evaluateCompatibility({ intent: 'record_existing', existingSpecies: [], candidateSpecies: base });
assert.equal(emptyFact.status, 'compatible');
assert.equal(emptyFact.addPolicy, 'allow');

const noTankPlan = evaluateCompatibility({
  intent: 'planned_addition',
  existingSpecies: [{ ...base, id: 'b' }],
  candidateSpecies: base,
});
assert.equal(noTankPlan.status, 'insufficient_data');
assert.equal(noTankPlan.addPolicy, 'complete_information');
assert.equal(noTankPlan.decisionReadiness, 'partial');
assert.ok(noTankPlan.ruleCodes.includes('tank_missing'));

const blocked = evaluateCompatibility({
  intent: 'planned_addition',
  existingSpecies: [{ ...base, id: 'b', waterType: 'saltwater' }],
  candidateSpecies: base,
});
assert.equal(blocked.status, 'not_recommended');
assert.equal(blocked.addPolicy, 'block');

const candidateWaterConflict = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 60, targetTemperatureC: 25 },
  existingSpecies: [{ ...base, id: 'b' }],
  candidateSpecies: { ...base, waterType: 'saltwater' },
});
assert.equal(candidateWaterConflict.status, 'not_recommended');
assert.ok(candidateWaterConflict.ruleCodes.includes('candidate_tank_water_type_conflict'));

const temperatureConflict = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 60, targetTemperatureC: 25 },
  existingSpecies: [{ ...base, id: 'cold-water', temperatureMinC: 14, temperatureMaxC: 18 }],
  candidateSpecies: { ...base, temperatureMinC: 25, temperatureMaxC: 29 },
});
assert.equal(temperatureConflict.status, 'not_recommended');
assert.equal(temperatureConflict.addPolicy, 'block');
assert.ok(temperatureConflict.ruleCodes.includes('temperature_range_conflict'));

const tankTemperatureConflict = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 60, targetTemperatureC: 18 },
  existingSpecies: [{ ...base, id: 'existing-reviewed' }],
  candidateSpecies: { ...base, temperatureMinC: 24, temperatureMaxC: 28 },
});
assert.equal(tankTemperatureConflict.status, 'not_recommended');
assert.ok(tankTemperatureConflict.ruleCodes.includes('tank_temperature_conflict'));

const conspecificTerritoriality = evaluateCompatibility({
  intent: 'record_existing',
  existingSpecies: [{ ...base, id: 'ornate-bichir', behaviorTraits: ['conspecific_territoriality'] }],
  candidateSpecies: { ...base, id: 'ornate-bichir', behaviorTraits: ['conspecific_territoriality'] },
});
assert.equal(conspecificTerritoriality.status, 'caution');
assert.ok(conspecificTerritoriality.ruleCodes.includes('territorial_conflict'));

const conspecificTerritorialityDoesNotLeakAcrossSpecies = evaluateCompatibility({
  intent: 'record_existing',
  existingSpecies: [{ ...base, id: 'ornate-bichir', behaviorTraits: ['conspecific_territoriality'] }],
  candidateSpecies: { ...base, id: 'peaceful-other-species' },
});
assert.equal(conspecificTerritorialityDoesNotLeakAcrossSpecies.status, 'compatible');
assert.equal(conspecificTerritorialityDoesNotLeakAcrossSpecies.ruleCodes.includes('territorial_pressure_context'), false);

const maleConspecificTerritoriality = evaluateCompatibility({
  intent: 'record_existing',
  existingSpecies: [{ ...base, id: 'swordtail', behaviorTraits: ['male_conspecific_territoriality'] }],
  candidateSpecies: { ...base, id: 'swordtail', behaviorTraits: ['male_conspecific_territoriality'] },
});
assert.equal(maleConspecificTerritoriality.status, 'caution');
assert.ok(maleConspecificTerritoriality.ruleCodes.includes('territorial_conflict'));

const maleConspecificTerritorialityQuantity = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 200, lengthCm: 150, targetTemperatureC: 25 },
  existingSpecies: [],
  candidateSpecies: { ...base, id: 'swordtail', behaviorTraits: ['male_conspecific_territoriality'] },
  candidateQuantity: 2,
});
assert.equal(maleConspecificTerritorialityQuantity.status, 'caution');
assert.ok(maleConspecificTerritorialityQuantity.ruleCodes.includes('territorial_conflict'));

const maleConspecificTerritorialitySingle = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 200, lengthCm: 150, targetTemperatureC: 25 },
  existingSpecies: [],
  candidateSpecies: { ...base, id: 'swordtail', behaviorTraits: ['male_conspecific_territoriality'] },
  candidateQuantity: 1,
});
assert.equal(maleConspecificTerritorialitySingle.ruleCodes.includes('territorial_conflict'), false);

const maleConspecificTerritorialityDoesNotLeakAcrossSpecies = evaluateCompatibility({
  intent: 'record_existing',
  existingSpecies: [{ ...base, id: 'swordtail', behaviorTraits: ['male_conspecific_territoriality'] }],
  candidateSpecies: { ...base, id: 'peaceful-other-species', reviewed: true, territoriality: 'none' },
});
assert.equal(maleConspecificTerritorialityDoesNotLeakAcrossSpecies.ruleCodes.includes('territorial_pressure_context'), false);
assert.equal(maleConspecificTerritorialityDoesNotLeakAcrossSpecies.ruleCodes.includes('territorial_conflict'), false);

const phConflict = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 60, targetTemperatureC: 25 },
  existingSpecies: [{ ...base, id: 'alkaline', phMin: 8.2, phMax: 9 }],
  candidateSpecies: { ...base, phMin: 6, phMax: 6.8 },
});
assert.equal(phConflict.status, 'caution');
assert.equal(phConflict.addPolicy, 'confirm');
assert.ok(phConflict.ruleCodes.includes('ph_range_conflict'));

const phEdgeOverlap = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 60, targetTemperatureC: 25 },
  existingSpecies: [{ ...base, id: 'acid-edge', phMin: 5, phMax: 7, compatibilityRequiredFacts: ['ph'] }],
  candidateSpecies: { ...base, id: 'alkaline-edge', phMin: 7, phMax: 8.2, compatibilityRequiredFacts: ['ph'] },
});
assert.equal(phEdgeOverlap.status, 'caution');
assert.equal(phEdgeOverlap.addPolicy, 'confirm');
assert.ok(phEdgeOverlap.ruleCodes.includes('ph_range_edge_overlap'));

const phMeaningfulOverlap = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 60, targetTemperatureC: 25 },
  existingSpecies: [{ ...base, id: 'wide-a', phMin: 6, phMax: 7.5, compatibilityRequiredFacts: ['ph'] }],
  candidateSpecies: { ...base, id: 'wide-b', phMin: 7, phMax: 8, compatibilityRequiredFacts: ['ph'] },
});
assert.equal(phMeaningfulOverlap.ruleCodes.includes('ph_range_edge_overlap'), false);

const unknownCandidateWater = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 60, targetTemperatureC: 25 },
  existingSpecies: [{ ...base, id: 'b' }],
  candidateSpecies: { ...base, waterType: 'unknown' },
});
assert.equal(unknownCandidateWater.status, 'insufficient_data');
assert.ok(unknownCandidateWater.ruleCodes.includes('candidate_water_type_missing'));

const missing = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'unknown' },
  existingSpecies: [{ ...base, id: 'b', reviewed: false }],
  candidateSpecies: base,
  explicitPairStatus: 'caution',
});
assert.equal(missing.status, 'insufficient_data');
assert.equal(missing.addPolicy, 'complete_information');
assert.equal(missing.decisionReadiness, 'unknown');
assert.deepEqual(missing.ruleCodes.slice(-1), ['reviewed_pair_rule']);

const scopedPredatorVsSmallFish = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 120, targetTemperatureC: 24 },
  existingSpecies: [{ ...base, id: 'scoped-predator', behaviorTraits: ['predatory'], predationTargets: ['small_fish'], lifeType: 'fish', size: 'Large' }],
  candidateSpecies: { ...base, id: 'small-fish-prey', lifeType: 'fish', size: 'Small' },
});
assert.equal(scopedPredatorVsSmallFish.status, 'not_recommended');
assert.ok(scopedPredatorVsSmallFish.ruleCodes.includes('predation_risk'));

const scopedPredatorVsSmallInvertebrate = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 120, targetTemperatureC: 24 },
  existingSpecies: [{ ...base, id: 'scoped-predator', behaviorTraits: ['predatory'], predationTargets: ['small_fish'], lifeType: 'fish', size: 'Large' }],
  candidateSpecies: { ...base, id: 'small-shrimp', lifeType: 'invertebrate', size: 'Small' },
});
assert.equal(scopedPredatorVsSmallInvertebrate.ruleCodes.includes('predation_risk'), false);

const fryScopedPredatorVsAdultFish = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 120, targetTemperatureC: 24 },
  existingSpecies: [{ ...base, id: 'fry-predator', predationTargets: ['fish_fry'], lifeType: 'fish', size: 'Small' }],
  candidateSpecies: { ...base, id: 'adult-fish', lifeType: 'fish', size: 'Small' },
  candidateContext: { lifeStage: 'adult', reproductiveState: 'normal' },
});
assert.equal(fryScopedPredatorVsAdultFish.ruleCodes.includes('fry_predation_risk'), false, 'fish_fry scope must not block adult fish');

const fryScopedPredatorVsFry = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 120, targetTemperatureC: 24 },
  existingSpecies: [{ ...base, id: 'fry-predator', predationTargets: ['fish_fry'], lifeType: 'fish', size: 'Small' }],
  candidateSpecies: { ...base, id: 'fish-fry', lifeType: 'fish', size: 'Small' },
  candidateContext: { lifeStage: 'fry', reproductiveState: 'normal' },
});
assert.equal(fryScopedPredatorVsFry.status, 'not_recommended');
assert.ok(fryScopedPredatorVsFry.ruleCodes.includes('fry_predation_risk'));

const fryScopedReverseOrder = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 120, targetTemperatureC: 24 },
  existingSpecies: [{ ...base, id: 'fish-fry', lifeType: 'fish', size: 'Small' }],
  candidateSpecies: { ...base, id: 'fry-predator', predationTargets: ['fish_fry'], lifeType: 'fish', size: 'Small' },
  candidateContext: { lifeStage: 'adult', reproductiveState: 'normal' },
  individualContexts: {
    'fish-fry': { lifeStage: 'fry', reproductiveState: 'normal' },
  },
});
assert.equal(fryScopedReverseOrder.status, 'not_recommended');
assert.ok(fryScopedReverseOrder.ruleCodes.includes('fry_predation_risk'));

const territorialCaution = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 120, targetTemperatureC: 25 },
  existingSpecies: [{ ...base, id: 'territorial-a', behaviorTraits: ['territorial'] }],
  candidateSpecies: { ...base, id: 'territorial-b', behaviorTraits: ['territorial'] },
});
assert.equal(territorialCaution.status, 'caution');
assert.equal(territorialCaution.addPolicy, 'confirm');
assert.ok(territorialCaution.ruleCodes.includes('territorial_conflict'));

const oneSidedTerritorialPressure = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 120, targetTemperatureC: 25 },
  existingSpecies: [{ ...base, id: 'territorial-source', behaviorTraits: ['territorial'], territoriality: 'high' }],
  candidateSpecies: { ...base, id: 'peaceful-target', reviewed: true, territoriality: 'none' },
});
assert.equal(oneSidedTerritorialPressure.status, 'caution');
assert.ok(oneSidedTerritorialPressure.ruleCodes.includes('territorial_pressure_context'));
assert.ok(!oneSidedTerritorialPressure.ruleCodes.includes('territorial_conflict'));

const optionalPhMissing = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 60, targetTemperatureC: 24 },
  existingSpecies: [{ ...base, id: 'ph-unknown', phMin: null, phMax: null }],
  candidateSpecies: { ...base, id: 'ph-optional', phMin: null, phMax: null },
});
assert.equal(optionalPhMissing.status, 'compatible');
assert.ok(!optionalPhMissing.ruleCodes.includes('ph_range_missing'));

const emergencyObservation = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 60, targetTemperatureC: 24, observedSignals: { injuries: true } },
  existingSpecies: [{ ...base, id: 'observed-existing' }],
  candidateSpecies: base,
});
assert.equal(emergencyObservation.status, 'not_recommended');
assert.equal(emergencyObservation.observedStatus, 'emergency');

// Recovery invariant: coarse size/volume screening is advisory only. A high
// screening ratio may require confirmation, but it must never be the sole
// reason to block a stocking plan because filtration, mature biomass, oxygen
// and maintenance stability are not represented by this coarse heuristic.
const highBioloadScreening = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 30, targetTemperatureC: 24 },
  existingSpecies: Array.from({ length: 4 }, (_, index) => ({ ...base, id: `load-${index}`, size: 'Large' })),
  existingQuantities: Object.fromEntries(Array.from({ length: 4 }, (_, index) => [`load-${index}`, 1])),
  candidateSpecies: { ...base, id: 'load-candidate', size: 'Large' },
  candidateQuantity: 1,
});
assert.equal(highBioloadScreening.status, 'caution');
assert.equal(highBioloadScreening.addPolicy, 'confirm');
assert.ok(highBioloadScreening.ruleCodes.includes('bioload_screening_high'));

// Aggression/territoriality is a behavior risk, not a waste-production
// multiplier. Behavior can still raise its own caution but cannot inflate the
// coarse bioload screening by itself.
const aggressionIsNotBioload = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 60, targetTemperatureC: 24 },
  existingSpecies: [{ ...base, id: 'calm', size: 'Medium' }],
  candidateSpecies: { ...base, id: 'candidate', size: 'Medium' },
});
assert.equal(aggressionIsNotBioload.status, 'compatible');

assert.ok(!aggressionIsNotBioload.ruleCodes.some(code => code.startsWith('bioload_screening_')));

const stableContext = {
  establishedDays: 180,
  stableCoexistenceDays: 120,
  maintenanceConsistent: true,
  recentWaterQualityIncident: false,
};
const stableElevatedScreening = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 10, targetTemperatureC: 24, stabilityContext: stableContext },
  existingSpecies: [{ ...base, id: 'stable-a', size: 'Small', minTankLiters: 5 }],
  existingQuantities: { 'stable-a': 4 },
  candidateSpecies: { ...base, id: 'stable-b', size: 'Small', minTankLiters: 5 },
  candidateQuantity: 1,
});
assert.equal(stableElevatedScreening.status, 'compatible');
assert.ok(stableElevatedScreening.ruleCodes.includes('bioload_screening_elevated_stable_context'));

const stableHighScreening = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 10, targetTemperatureC: 24, stabilityContext: stableContext },
  existingSpecies: [{ ...base, id: 'stable-high-a', size: 'Small', minTankLiters: 5 }],
  existingQuantities: { 'stable-high-a': 5 },
  candidateSpecies: { ...base, id: 'stable-high-b', size: 'Small', minTankLiters: 5 },
  candidateQuantity: 1,
});
assert.equal(stableHighScreening.status, 'caution');
assert.ok(stableHighScreening.ruleCodes.includes('bioload_screening_high_stable_context'));

const stabilityCannotOverrideHardBlock = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 60, targetTemperatureC: 24, stabilityContext: stableContext },
  existingSpecies: [{ ...base, id: 'stable-freshwater' }],
  candidateSpecies: { ...base, id: 'stable-saltwater', waterType: 'saltwater' },
});
assert.equal(stabilityCannotOverrideHardBlock.status, 'not_recommended');
assert.ok(stabilityCannotOverrideHardBlock.ruleCodes.includes('candidate_tank_water_type_conflict'));

const groupMinimum = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 60, targetTemperatureC: 24 },
  existingSpecies: [],
  candidateSpecies: { ...base, id: 'shoaling-reviewed', minimumGroupSize: 8, socialMode: 'shoal' },
  candidateQuantity: 5,
});
assert.equal(groupMinimum.status, 'caution');
assert.equal(groupMinimum.addPolicy, 'confirm');
assert.equal(groupMinimum.stockingGuidance.recommendedMin, 8);
assert.ok(groupMinimum.ruleCodes.includes('minimum_group_not_met'));

const groupMinimumMet = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 60, targetTemperatureC: 24 },
  existingSpecies: [],
  candidateSpecies: { ...base, id: 'shoaling-reviewed-ok', minimumGroupSize: 8, socialMode: 'shoal' },
  candidateQuantity: 8,
});
assert.equal(groupMinimumMet.status, 'compatible');
assert.ok(!groupMinimumMet.ruleCodes.includes('minimum_group_not_met'));

const finNippingGroupPressure = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 120, lengthCm: 90, targetTemperatureC: 24 },
  existingSpecies: [],
  candidateSpecies: { ...base, id: 'reviewed-fin-nipper', minimumGroupSize: 8, socialMode: 'group', finNippingRisk: 'medium' },
  candidateQuantity: 4,
});
assert.equal(finNippingGroupPressure.status, 'caution');
assert.ok(finNippingGroupPressure.ruleCodes.includes('minimum_group_not_met'));
assert.ok(finNippingGroupPressure.ruleCodes.includes('fin_nipping_group_pressure'));

const finNippingGroupManaged = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 120, lengthCm: 90, targetTemperatureC: 24 },
  existingSpecies: [],
  candidateSpecies: { ...base, id: 'reviewed-fin-nipper-managed', minimumGroupSize: 8, socialMode: 'group', finNippingRisk: 'medium' },
  candidateQuantity: 8,
});
assert.equal(finNippingGroupManaged.status, 'compatible');
assert.ok(!finNippingGroupManaged.ruleCodes.includes('fin_nipping_group_pressure'));

const existingSpeciesSpaceRequirement = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 100, lengthCm: 100, targetTemperatureC: 24 },
  existingSpecies: [{ ...base, id: 'existing-large-space', minTankLiters: 108, minTankLengthCm: 120 }],
  candidateSpecies: { ...base, id: 'small-candidate' },
});
assert.equal(existingSpeciesSpaceRequirement.status, 'caution');
assert.ok(existingSpeciesSpaceRequirement.ruleCodes.includes('tank_volume_below_species_minimum'));
assert.ok(existingSpeciesSpaceRequirement.ruleCodes.includes('tank_length_below_species_minimum'));

const existingFinNippingGroupPressure = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 120, lengthCm: 90, targetTemperatureC: 24 },
  existingSpecies: [{ ...base, id: 'existing-fin-nipper', minimumGroupSize: 8, socialMode: 'group', finNippingRisk: 'high' }],
  existingQuantities: { 'existing-fin-nipper': 4 },
  candidateSpecies: { ...base, id: 'calm-candidate' },
  candidateQuantity: 1,
});
assert.equal(existingFinNippingGroupPressure.status, 'caution');
assert.ok(existingFinNippingGroupPressure.ruleCodes.includes('fin_nipping_group_pressure'));

const unknownExistingFinNippingQuantityDoesNotInventOne = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 120, lengthCm: 90, targetTemperatureC: 24 },
  existingSpecies: [{ ...base, id: 'existing-fin-nipper-unknown', minimumGroupSize: 8, socialMode: 'group', finNippingRisk: 'high' }],
  candidateSpecies: { ...base, id: 'calm-candidate-2' },
  candidateQuantity: 1,
});
assert.ok(!unknownExistingFinNippingQuantityDoesNotInventOne.ruleCodes.includes('fin_nipping_group_pressure'));

const finNippingTargetVulnerability = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 120, lengthCm: 90, targetTemperatureC: 24 },
  existingSpecies: [{ ...base, id: 'structured-fin-nipper', finNippingRisk: 'high' }],
  existingQuantities: { 'structured-fin-nipper': 8 },
  candidateSpecies: { ...base, id: 'structured-fin-vulnerable', finNipVulnerability: 'high' },
  candidateQuantity: 5,
});
assert.equal(finNippingTargetVulnerability.status, 'caution');
assert.equal(finNippingTargetVulnerability.addPolicy, 'confirm');
assert.ok(finNippingTargetVulnerability.ruleCodes.includes('fin_nipping_target_vulnerability'));

const sharedBottomZoneContext = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 120, lengthCm: 100, targetTemperatureC: 24 },
  existingSpecies: [{ ...base, id: 'bottom-a', swimmingZone: 'bottom' }],
  candidateSpecies: { ...base, id: 'bottom-b', swimmingZone: 'bottom' },
});
assert.equal(sharedBottomZoneContext.status, 'compatible');
assert.ok(sharedBottomZoneContext.ruleCodes.includes('shared_bottom_zone_context'));

const structuredTerritoriality = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 120, lengthCm: 90, targetTemperatureC: 24 },
  existingSpecies: [{ ...base, id: 'territorial-structured-a', territoriality: 'medium' }],
  candidateSpecies: { ...base, id: 'territorial-structured-b', territoriality: 'high' },
});
assert.equal(structuredTerritoriality.status, 'caution');
assert.ok(structuredTerritoriality.ruleCodes.includes('territorial_conflict'));

const structuredPredation = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 120, lengthCm: 90, targetTemperatureC: 24 },
  existingSpecies: [{ ...base, id: 'structured-predator', size: 'Large', predationRisk: 'high' }],
  candidateSpecies: { ...base, id: 'structured-prey', size: 'Small' },
});
assert.equal(structuredPredation.status, 'not_recommended');
assert.ok(structuredPredation.ruleCodes.includes('predation_risk'));

const ordinaryFishWithVulnerableShrimp = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 120, lengthCm: 90, targetTemperatureC: 24 },
  existingSpecies: [{ ...base, id: 'ordinary-fish', lifeType: 'fish', predationRisk: 'low' }],
  candidateSpecies: { ...base, id: 'vulnerable-shrimp', lifeType: 'invertebrate', predationVulnerability: 'high' },
});
assert.equal(ordinaryFishWithVulnerableShrimp.status, 'caution');
assert.ok(ordinaryFishWithVulnerableShrimp.ruleCodes.includes('predation_vulnerability_context'));
assert.ok(!ordinaryFishWithVulnerableShrimp.ruleCodes.includes('predation_risk'));

const predatorFishWithVulnerableShrimp = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 120, lengthCm: 90, targetTemperatureC: 24 },
  existingSpecies: [{ ...base, id: 'predator-fish', lifeType: 'fish', size: 'Large', predationRisk: 'high' }],
  candidateSpecies: { ...base, id: 'vulnerable-small-shrimp', lifeType: 'invertebrate', size: 'Small', predationVulnerability: 'high' },
});
assert.equal(predatorFishWithVulnerableShrimp.status, 'not_recommended');
assert.ok(predatorFishWithVulnerableShrimp.ruleCodes.includes('predation_risk'));

const vulnerableShrimpPair = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 120, lengthCm: 90, targetTemperatureC: 24 },
  existingSpecies: [{ ...base, id: 'shrimp-a', lifeType: 'invertebrate', predationVulnerability: 'high' }],
  candidateSpecies: { ...base, id: 'shrimp-b', lifeType: 'invertebrate', predationVulnerability: 'high' },
});
assert.equal(vulnerableShrimpPair.status, 'compatible');
assert.ok(!vulnerableShrimpPair.ruleCodes.includes('predation_vulnerability_context'));

const miniParrot = {
  ...base,
  id: 'sp_0021',
  size: 'Medium',
  minTankLiters: 64,
  behaviorTraits: ['territorial', 'breeding_defense'],
  stockingGuidance: {
    kind: 'screening_only' as const,
    recommendedMin: null,
    recommendedMax: null,
    constraints: ['幼鱼阶段不代表成体长期安全上限'],
    confidence: 'medium' as const,
    evidenceIds: ['convict-cichlid-territory-study'],
  },
};
const miniParrotRecorded = evaluateCompatibility({
  intent: 'record_existing',
  tank: { waterType: 'freshwater', volumeLiters: 64, targetTemperatureC: 25 },
  existingSpecies: [],
  candidateSpecies: miniParrot,
  candidateQuantity: 4,
  candidateContext: { lifeStage: 'juvenile', reproductiveState: 'normal', averageLengthCm: 2.5 },
});
assert.equal(miniParrotRecorded.status, 'compatible');
assert.equal(miniParrotRecorded.addPolicy, 'allow');
assert.equal(miniParrotRecorded.stockingGuidance.kind, 'screening_only');

const miniParrotBreeding = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 120, targetTemperatureC: 25, observedSignals: { repeatedChasing: true } },
  existingSpecies: [miniParrot],
  candidateSpecies: miniParrot,
  candidateQuantity: 1,
  individualContexts: {
    [miniParrot.id]: { lifeStage: 'adult', reproductiveState: 'in_labor_or_spawning', guardingEggsOrFry: true },
  },
});
assert.equal(miniParrotBreeding.status, 'caution');
assert.equal(miniParrotBreeding.observedStatus, 'intervene');
assert.ok(miniParrotBreeding.ruleCodes.includes('breeding_territory_active'));

const miniParrotEmergency = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 120, targetTemperatureC: 25, observedSignals: { injuries: true } },
  existingSpecies: [miniParrot],
  candidateSpecies: miniParrot,
  individualContexts: {
    [miniParrot.id]: { lifeStage: 'adult', reproductiveState: 'normal' },
  },
});
assert.equal(miniParrotEmergency.status, 'not_recommended');
assert.equal(miniParrotEmergency.observedStatus, 'emergency');

const internalResearchGap = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 120, targetTemperatureC: 24 },
  existingSpecies: [{ ...base, id: 'research-ready-existing' }],
  candidateSpecies: {
    ...base,
    id: 'research-pending-candidate',
    minTankLiters: null,
    compatibilityRequiredFacts: ['tank_size'],
    compatibilityFactDispositions: { tank_size: 'research_pending' },
  },
});
assert.equal(internalResearchGap.status, 'caution', 'internal research backlog must not erase an otherwise usable verdict');
assert.equal(internalResearchGap.addPolicy, 'confirm');
assert.equal(internalResearchGap.decisionReadiness, 'partial');
assert.ok(internalResearchGap.ruleCodes.includes('review_pending_tank_size'));
assert.ok(!internalResearchGap.ruleCodes.includes('required_fact_tank_size_missing'));

const unreviewedButSourceTracked = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 120, targetTemperatureC: 24 },
  existingSpecies: [{ ...base, id: 'source-tracked-existing' }],
  candidateSpecies: {
    ...base,
    id: 'source-tracked-candidate',
    reviewed: false,
    compatibilityFactDispositions: { territoriality: 'research_pending' },
  },
});
// Pending repository research is not a substitute for an available, reviewed
// adult size. The old fixture omitted that decision-critical fact.
assert.equal(unreviewedButSourceTracked.status, 'insufficient_data');
assert.equal(unreviewedButSourceTracked.addPolicy, 'complete_information');
assert.equal(unreviewedButSourceTracked.decisionReadiness, 'partial');
assert.ok(unreviewedButSourceTracked.ruleCodes.includes('required_fact_adult_size_missing'));
const reviewedCriticalFacts = {
  adultLengthMaxCm: 5,
  compatibilityReviewedFacts: ['water', 'temperature', 'adult_size'] as const,
  compatibilityFactDispositions: { water: 'ready', temperature: 'ready', adult_size: 'ready' } as const,
};
const sourceTrackedCriticalReady = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 120, targetTemperatureC: 24 },
  existingSpecies: [{ ...base, id: 'source-tracked-existing' }],
  candidateSpecies: {
    ...base, ...reviewedCriticalFacts,
    compatibilityReviewedFacts: [...reviewedCriticalFacts.compatibilityReviewedFacts],
    id: 'source-tracked-critical-ready', reviewed: false,
    compatibilityFactDispositions: { ...reviewedCriticalFacts.compatibilityFactDispositions, territoriality: 'research_pending' },
  },
});
assert.equal(sourceTrackedCriticalReady.status, 'compatible', 'optional risk research alone does not invent a domain risk');
assert.equal(sourceTrackedCriticalReady.decisionReadiness, 'partial');
assert.ok(sourceTrackedCriticalReady.ruleCodes.includes('risk_coverage_partial'));
assert.ok(!sourceTrackedCriticalReady.ruleCodes.includes('required_fact_adult_size_missing'));
// This is the domain verdict; the service-level actual stocking proof gate
// separately requires direct pair and real tank/life-stage evidence.

const publicEvidenceCeiling = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 120, targetTemperatureC: 24 },
  existingSpecies: [{ ...base, id: 'public-evidence-existing' }],
  candidateSpecies: {
    ...base,
    id: 'public-evidence-candidate',
    reviewed: false,
    compatibilityFactDispositions: { predation: 'public_evidence_insufficient' },
  },
});
assert.equal(publicEvidenceCeiling.status, 'insufficient_data');
assert.equal(publicEvidenceCeiling.addPolicy, 'complete_information');
assert.equal(publicEvidenceCeiling.decisionReadiness, 'partial');
assert.ok(publicEvidenceCeiling.ruleCodes.includes('required_fact_adult_size_missing'));
const publicCeilingCriticalReady = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 120, targetTemperatureC: 24 },
  existingSpecies: [{ ...base, id: 'public-evidence-existing' }],
  candidateSpecies: {
    ...base, ...reviewedCriticalFacts,
    compatibilityReviewedFacts: [...reviewedCriticalFacts.compatibilityReviewedFacts],
    id: 'public-evidence-critical-ready', reviewed: false,
    compatibilityFactDispositions: { ...reviewedCriticalFacts.compatibilityFactDispositions, predation: 'public_evidence_insufficient' },
  },
});
assert.equal(publicCeilingCriticalReady.status, 'caution', 'manageable public evidence ceilings with decision-critical authority retain a conservative verdict');
assert.equal(publicCeilingCriticalReady.addPolicy, 'confirm');
assert.equal(publicCeilingCriticalReady.decisionReadiness, 'partial');
assert.ok(publicCeilingCriticalReady.ruleCodes.includes('species_evidence_ceiling'));

const reviewedPredationCeiling = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 120, targetTemperatureC: 24 },
  existingSpecies: [{ ...base, id: 'reviewed-ceiling-existing' }],
  candidateSpecies: {
    ...base,
    id: 'reviewed-predation-ceiling',
    compatibilityRequiredFacts: ['predation'],
    compatibilityFactDispositions: { predation: 'public_evidence_insufficient' },
  },
});
assert.equal(reviewedPredationCeiling.status, 'caution');
assert.equal(reviewedPredationCeiling.addPolicy, 'confirm');
assert.equal(reviewedPredationCeiling.decisionReadiness, 'partial');
assert.ok(reviewedPredationCeiling.ruleCodes.includes('evidence_ceiling_predation'));

const hardTemperatureCeiling = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 120, targetTemperatureC: 24 },
  existingSpecies: [{ ...base, id: 'hard-ceiling-existing' }],
  candidateSpecies: {
    ...base,
    id: 'hard-temperature-ceiling',
    temperatureMinC: null,
    temperatureMaxC: null,
    compatibilityRequiredFacts: ['temperature'],
    compatibilityFactDispositions: { temperature: 'public_evidence_insufficient' },
  },
});
assert.equal(hardTemperatureCeiling.status, 'insufficient_data', 'temperature evidence ceiling must remain fail-closed');
assert.equal(hardTemperatureCeiling.addPolicy, 'complete_information');
assert.ok(hardTemperatureCeiling.ruleCodes.includes('public_evidence_temperature_insufficient'));

const hardBlockBeatsEvidenceCeiling = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 120, targetTemperatureC: 24 },
  existingSpecies: [{ ...base, id: 'ceiling-hard-block-existing' }],
  candidateSpecies: {
    ...base,
    id: 'ceiling-hard-block-candidate',
    waterType: 'saltwater',
    compatibilityRequiredFacts: ['predation'],
    compatibilityFactDispositions: { predation: 'public_evidence_insufficient' },
  },
});
assert.equal(hardBlockBeatsEvidenceCeiling.status, 'not_recommended');
assert.ok(hardBlockBeatsEvidenceCeiling.ruleCodes.includes('water_type_conflict'));
assert.ok(hardBlockBeatsEvidenceCeiling.ruleCodes.includes('evidence_ceiling_predation'));

const unresolvedIdentity = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 120, targetTemperatureC: 24 },
  existingSpecies: [{ ...base, id: 'identity-existing' }],
  candidateSpecies: {
    ...base,
    id: 'trade-name-unresolved',
    compatibilityFactDispositions: { water: 'identity_unresolved' },
  },
});
assert.equal(unresolvedIdentity.status, 'insufficient_data');
assert.ok(unresolvedIdentity.ruleCodes.includes('species_identity_unresolved'));

const hardBlockBeatsInternalGap = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 120, targetTemperatureC: 24 },
  existingSpecies: [{ ...base, id: 'hard-block-freshwater' }],
  candidateSpecies: {
    ...base,
    id: 'hard-block-saltwater',
    waterType: 'saltwater',
    compatibilityFactDispositions: { tank_size: 'research_pending' },
  },
});
assert.equal(hardBlockBeatsInternalGap.status, 'not_recommended');
assert.ok(hardBlockBeatsInternalGap.ruleCodes.includes('water_type_conflict'));

console.log('domain compatibility policy verified: hard biological blocks + soft capacity screening + record-existing allowance');
