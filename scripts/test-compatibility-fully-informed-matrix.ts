import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { evaluateCompatibilityDecision } from '../src/modules/knowledge/compatibilityKnowledge';
import { buildCompatibilityCoreFieldCoverage } from '../src/services/compatibility/compatibility-field-coverage.service';
import {
  buildCompatibilityDecisionPlan,
  getCompatibilityDataLimitationCodes,
  isCompatibilityDecisionFullyInformed,
} from '../src/services/compatibility/compatibility-decision-plan.service';
import { getCompatibilityDecision } from '../src/services/compatibility/compatibility.service';
import type { Aquarium } from '../src/types';

const baselineReadySpecies = 53;

const coverage = buildCompatibilityCoreFieldCoverage();
const readyIds = new Set(
  coverage.rows
    .filter(row => row.genericOnboardingReady)
    .map(row => row.speciesId),
);
const readySpecies = fishData.filter(species => readyIds.has(species.id));

assert.ok(
  readySpecies.length >= baselineReadySpecies,
  `generic Compatibility-ready species regressed below baseline: ${readySpecies.length} < ${baselineReadySpecies}`,
);

const baseTank: Aquarium = {
  id: 'compatibility-fully-informed-matrix',
  name: 'Compatibility fully informed matrix',
  fishes: [],
  dimensions: { length: '500', width: '200', height: '100' },
  waterType: 'Freshwater',
  targetTemperature: '25',
  equipment: { filter: '桶滤', heater: true, oxygen: true, light: '普通灯' },
};

const statuses: Record<string, number> = {
  compatible: 0,
  caution: 0,
  not_recommended: 0,
  insufficient_data: 0,
};
let evaluatedPairs = 0;
let proofMissingPairs=0;
let fullyInformedPairs=0;

for (let leftIndex = 0; leftIndex < readySpecies.length; leftIndex += 1) {
  for (let rightIndex = leftIndex + 1; rightIndex < readySpecies.length; rightIndex += 1) {
    const left = readySpecies[leftIndex];
    const right = readySpecies[rightIndex];
    const bothSaltwater = String(left.waterType || '').toLowerCase().includes('salt')
      && String(right.waterType || '').toLowerCase().includes('salt');

    const decision = evaluateCompatibilityDecision({
      tank: { ...baseTank, waterType: bothSaltwater ? 'Saltwater' : 'Freshwater' },
      items: [
        { species: left, quantity: 10 },
        { species: right, quantity: 10 },
      ],
    });

    evaluatedPairs += 1;
    statuses[decision.status] = (statuses[decision.status] || 0) + 1;

    const informed=isCompatibilityDecisionFullyInformed(decision);
    if(informed) fullyInformedPairs++;
    if(decision.status==='insufficient_data'){
      proofMissingPairs++;
      assert.equal(informed,false);
      const codes=decision.missingData.map(r=>r.code);
      assert.ok(codes.includes('positive_pair_direct_evidence_missing'),left.id+'+'+right.id+' missing independent affirmative pair proof');
      assert.ok(codes.every(code=>['positive_pair_direct_evidence_missing','positive_life_stage_unverified','positive_tank_water_unverified'].includes(code)));
      assert.deepEqual(getCompatibilityDataLimitationCodes(decision),[]);
      assert.equal(getCompatibilityDecision(decision.aggregateResult,'planned_addition').addPolicy,'complete_information');
    } else if(decision.status==='not_recommended') {
      assert.equal(getCompatibilityDecision(decision.aggregateResult,'planned_addition').addPolicy,'block');
    } else if(decision.status==='caution'){
      assert.ok(decision.warningRules.length>0);
      if(decision.missingData.some(r=>r.code==='positive_pair_direct_evidence_missing')) assert.equal(getCompatibilityDecision(decision.aggregateResult,'planned_addition').addPolicy,'complete_information');
    } else {
      assert.equal(informed,true);
    }

    const plan = buildCompatibilityDecisionPlan(decision);
    if(decision.status==='insufficient_data') assert.equal(plan.verdict,'need_information');
    else assert.equal(plan.unknownReason,null);
    assert.ok(plan.nextSteps.length > 0);
    assert.ok(plan.reviewCheckpoint.length > 0);
    assert.ok(plan.stopCondition.length > 0);
  }
}

assert.equal(
  evaluatedPairs,
  (readySpecies.length * (readySpecies.length - 1)) / 2,
  'fully informed matrix must evaluate every unique pair',
);
assert.equal(statuses.insufficient_data,proofMissingPairs);
assert.ok(proofMissingPairs>0);
assert.ok(fullyInformedPairs>0);

console.log(JSON.stringify({
  readySpecies: readySpecies.length,
  evaluatedPairs,
  statuses,
  fullyInformedPairs, proofMissingPairs,
  invariant: '8/8 ready species are not missing core fields; real planned stocking requires separate positive pair, measured tank and life-stage proof',
}, null, 2));
