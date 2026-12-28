import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import {
  evaluateTankCompatibility,
  getCompatibilityDecision,
} from '../src/services/compatibility/compatibility.service';
import { getCompatibilityAddPolicy } from '../packages/domain-rules/src';

const fish = (id: string) => {
  const result = fishData.find(item => item.id === id);
  assert.ok(result, 'known fixture species required: ' + id);
  return result;
};

const tank = {
  id: 'qa-only-planned-stocking',
  name: 'read only in memory',
  waterType: 'Freshwater',
  targetTemperature: '25',
  ph: '6.5',
  hardnessDgh: '6',
  dimensions: { length: '120', width: '50', height: '50' },
  equipment: { filter: '桶滤', heater: true, oxygen: true, light: '灯' },
  fishes: [],
} as any;

const cases = [
  { name: 'cardinal-panda', resident: 'sp_0432', candidate: 'sp_0443' },
  { name: 'neon-rummy', resident: 'sp_0431', candidate: 'sp_0433' },
];

for (const item of cases) {
  const input = {
    tank,
    scope: 'tank' as const,
    intent: 'planned_addition' as const,
    candidateQuantity: 8,
    existingSpecies: [{
      species: fish(item.resident),
      record: { quantity: 8, batches: [] },
    }],
    candidateSpecies: fish(item.candidate),
  };
  const planned = evaluateTankCompatibility(input);
  assert.equal(planned.status, 'caution', 'must retain the yellow risk verdict');
  assert.equal(planned.metadata.domainStatus, 'caution');
  assert.ok(
    planned.missingData.some(rule => rule.code === 'positive_pair_direct_evidence_missing'),
    'planned caution must reveal the missing direct affirmative pair evidence',
  );
  const plannedAdmission = getCompatibilityDecision(planned, 'planned_addition');
  assert.equal(plannedAdmission.status, 'caution', 'risk labels do not get silently rewritten');
  assert.equal(plannedAdmission.addPolicy, 'complete_information', 'risk confirmation cannot stock an unreviewed pair');
  assert.ok(planned.suggestions.some(item => item.includes('先保留备选')),
    'beginner advice must retain the candidate pending direct evidence');
  assert.ok(planned.suggestions.every(item => !item.includes('按计划加入') && !item.includes('当前条件可加入')),
    'a caution risk verdict cannot override the stocking permission gate');


  const factRecord = evaluateTankCompatibility({
    ...input,
    intent: 'record_existing',
  });
  assert.equal(factRecord.status, 'caution', 'existing livestock still receives caution');
  assert.ok(
    !factRecord.missingData.some(rule => rule.code === 'positive_pair_direct_evidence_missing'),
    'a factual record should not require affirmative planned-pair proof',
  );
  assert.equal(
    getCompatibilityDecision(factRecord, 'record_existing').addPolicy,
    getCompatibilityAddPolicy('record_existing', factRecord.metadata.domainStatus),
    'record-existing policy must remain unchanged',
  );
  // A hypothetical independently proved pair must not be blanket-blocked.
  // This fixture only removes the missing evidence marker; it DOES NOT
  // fabricate a positive PairRule or grant actual scientific approval.
  const syntheticVerified = {
    ...planned,
    missingData: planned.missingData.filter(rule => rule.code !== 'positive_pair_direct_evidence_missing'),
  };
  assert.equal(
    getCompatibilityDecision(syntheticVerified, 'planned_addition').addPolicy,
    getCompatibilityAddPolicy('planned_addition', syntheticVerified.metadata.domainStatus),
  );

  console.log('T2_YELLOW_PAIR_STOCKING_PROOF_GATE_PASS', item.name);
}

// This historic gold-ram + panda fixture is now a genuine gray result:
 // reviewed territorial pressure is still visible, but missing authoritative
 // stocking facts must not be demoted to a yellow permission. No science
 // facts or positive rules are fabricated to satisfy an old assertion.
const goldRamPanda = evaluateTankCompatibility({
  tank: { ...tank, dimensions: { length: '100', width: '40', height: '30' } },
  scope: 'tank',
  intent: 'planned_addition',
  existingSpecies: [{ species: fish('sp_0016'), record: { quantity: 2, batches: [] } }],
  candidateSpecies: fish('sp_0443'),
  candidateQuantity: 6,
});
assert.equal(goldRamPanda.status, 'insufficient_data');
assert.equal(goldRamPanda.metadata.domainStatus, 'insufficient_data');
assert.ok(goldRamPanda.warningRules.some(rule => rule.code === 'territorial_pressure_context'));
assert.equal(getCompatibilityDecision(goldRamPanda, 'planned_addition').addPolicy, 'complete_information');
assert.ok(goldRamPanda.suggestions.some(item => item.includes('先补充')));
assert.ok(goldRamPanda.suggestions.every(item => !item.includes('按计划加入') && !item.includes('当前条件可加入')));
console.log('T2_GOLD_RAM_PANDA_GRAY_WITH_TERRITORIAL_CAUTION_FAIL_CLOSED_PASS');

const redResult = evaluateTankCompatibility({
  tank,
  scope: 'tank',
  intent: 'planned_addition',
  candidateSpecies: fish('sp_0436'),
  existingSpecies: [{ species: fish('sp_0439'), record: { quantity: 8, batches: [] } }],
});
assert.equal(redResult.status, 'not_recommended');
assert.equal(getCompatibilityDecision(redResult, 'planned_addition').addPolicy, 'block');
console.log('T2_RED_PAIR_STILL_BLOCKED_PASS');

const singleResult = evaluateTankCompatibility({
  tank,
  scope: 'tank',
  intent: 'planned_addition',
  candidateSpecies: fish('sp_0432'),
  existingSpecies: [],
});
assert.ok(
  !singleResult.missingData.some(rule => rule.code === 'positive_pair_direct_evidence_missing'),
  'single-species stocking cannot require a two-species PairRule',
);
assert.notEqual(getCompatibilityDecision(singleResult, 'planned_addition').addPolicy, 'block');
console.log('T2_EMPTY_TANK_SINGLE_SPECIES_NOT_BLANKET_BLOCKED_PASS');

const speciesScreen = evaluateTankCompatibility({
  tank: null,
  scope: 'species_only',
  intent: 'planned_addition',
  candidateSpecies: fish('sp_0443'),
  existingSpecies: [{ species: fish('sp_0432') }],
});
assert.ok(
  !speciesScreen.missingData.some(rule => rule.code === 'positive_pair_direct_evidence_missing'),
  'species-only preview must remain a preliminary comparison',
);
console.log('T2_SPECIES_ONLY_PREVIEW_UNCHANGED_PASS');
console.log('AQUA_T2_PLANNED_STOCKING_PROOF_POLICY_QA_PASS', {
  cautionPairs: cases.length,
  redPair: 1,
  singleTank: 1,
  speciesOnlyScreen: 1,
  modelCalls: 0,
  productionWrites: 0,
});
