import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { getReviewedCompatibilityProfile } from '../src/data/compatibilityEvidence';
import { evaluateCompatibilityDecision } from '../src/modules/knowledge/compatibilityKnowledge';
import type { CompatibilityDecision } from '../src/modules/knowledge/knowledge.types';
import { getLifeType, isSaltwaterSpecies } from '../src/modules/species/species.service';
import { buildCompatibilityCoreFieldCoverage } from '../src/services/compatibility/compatibility-field-coverage.service';
import { buildCompatibilityDecisionPlan } from '../src/services/compatibility/compatibility-decision-plan.service';
import type { Aquarium } from '../src/types';

type WaterGroup = 'freshwater' | 'saltwater';

const statusRank: Record<CompatibilityDecision['status'], number> = {
  compatible: 0,
  caution: 1,
  insufficient_data: 2,
  not_recommended: 3,
};

const coverage = buildCompatibilityCoreFieldCoverage();
const decisionReadyIds = new Set(
  coverage.rows
    .filter(row => row.lifeType === 'fish' && row.decisionReady)
    .map(row => row.speciesId),
);
const decisionReadyFish = fishData
  .filter(fish => getLifeType(fish) === 'fish' && decisionReadyIds.has(fish.id))
  .sort((left, right) => left.id.localeCompare(right.id, 'en'));

const quantityFor = (speciesId: string) => Math.max(
  1,
  getReviewedCompatibilityProfile(speciesId)?.minimumGroupSize ?? 1,
);

const makeTank = (waterGroup: WaterGroup): Aquarium => ({
  id: `multispecies-${waterGroup}`,
  name: `Multispecies ${waterGroup}`,
  fishes: [],
  dimensions: { length: '500', width: '200', height: '100' },
  waterType: waterGroup === 'saltwater' ? 'Saltwater' : 'Freshwater',
  targetTemperature: '25',
  equipment: { filter: '桶滤', heater: true, oxygen: true, light: '普通灯' },
});

const pairKey = (left: string, right: string) => [left, right].sort().join('__');

const ruleSignature = (rules: CompatibilityDecision['blockingRules']) => rules
  .map(rule => ({
    code: rule.code,
    severity: rule.severity,
    affectedSpeciesIds: [...(rule.affectedSpeciesIds || [])].sort(),
    evidence: rule.evidence,
  }))
  .sort((left, right) => JSON.stringify(left).localeCompare(JSON.stringify(right), 'en'));

const decisionSignature = (decision: CompatibilityDecision) => ({
  status: decision.status,
  riskLevel: decision.riskLevel,
  summary: decision.summary,
  blockingRules: ruleSignature(decision.blockingRules),
  warningRules: ruleSignature(decision.warningRules),
  missingData: ruleSignature(decision.missingData),
  pairResults: decision.pairResults
    .map(pair => ({
      pair: pairKey(pair.speciesA.id, pair.speciesB.id),
      status: pair.status,
      blockingRules: ruleSignature(pair.rawResult.blockingRules),
      warningRules: ruleSignature(pair.rawResult.warningRules),
      missingData: ruleSignature(pair.rawResult.missingData),
    }))
    .sort((left, right) => left.pair.localeCompare(right.pair, 'en')),
});

const planSignature = (decision: CompatibilityDecision) => {
  const plan = buildCompatibilityDecisionPlan(decision);
  return {
    verdict: plan.verdict,
    resolutionTargets: plan.resolutionTargets.map(target => ({
      riskFamily: target.riskFamily,
      resolutionMode: target.resolutionMode,
      sourceRuleCode: target.sourceRuleCode,
      speciesIds: [...target.speciesIds].sort(),
    })),
    actionSequence: plan.actionSequence.map(step => ({
      state: step.state,
      riskFamily: step.riskFamily,
      sourceRuleCode: step.sourceRuleCode,
      speciesIds: [...step.resolutionTarget.speciesIds].sort(),
      blockedByHardStop: step.blockedByHardStop,
    })),
  };
};

const freshwaterTriples = (source: typeof decisionReadyFish) => source.map((first, index) => {
  let secondIndex = (index * 37 + 7) % source.length;
  let thirdIndex = (index * 71 + 13) % source.length;
  if (secondIndex === index) secondIndex = (secondIndex + 1) % source.length;
  while (thirdIndex === index || thirdIndex === secondIndex) thirdIndex = (thirdIndex + 1) % source.length;
  return [first, source[secondIndex], source[thirdIndex]] as const;
});

const exhaustiveTriples = (source: typeof decisionReadyFish) => {
  const triples: Array<readonly [typeof source[number], typeof source[number], typeof source[number]]> = [];
  for (let first = 0; first < source.length; first += 1) {
    for (let second = first + 1; second < source.length; second += 1) {
      for (let third = second + 1; third < source.length; third += 1) {
        triples.push([source[first], source[second], source[third]]);
      }
    }
  }
  return triples;
};

const summaries: Record<WaterGroup, {
  species: number;
  triples: number;
  candidatePairsChecked: number;
  directVerdicts: number;
  unprovenPositivePairHolds: number;
}> = {
  freshwater: { species: 0, triples: 0, candidatePairsChecked: 0, directVerdicts: 0, unprovenPositivePairHolds: 0 },
  saltwater: { species: 0, triples: 0, candidatePairsChecked: 0, directVerdicts: 0, unprovenPositivePairHolds: 0 },
};

for (const waterGroup of ['freshwater', 'saltwater'] as const) {
  const source = decisionReadyFish.filter(
    fish => (waterGroup === 'saltwater') === isSaltwaterSpecies(fish),
  );
  assert.ok(source.length >= 3, `${waterGroup}: need at least three decision-ready fish`);

  const triples = waterGroup === 'saltwater'
    ? exhaustiveTriples(source)
    : freshwaterTriples(source);
  const tank = makeTank(waterGroup);

  summaries[waterGroup].species = source.length;
  summaries[waterGroup].triples = triples.length;

  for (const [existing, firstCandidate, secondCandidate] of triples) {
    const items = [
      { species: existing, quantity: quantityFor(existing.id), origin: 'existing' as const },
      { species: firstCandidate, quantity: quantityFor(firstCandidate.id), origin: 'candidate' as const },
      { species: secondCandidate, quantity: quantityFor(secondCandidate.id), origin: 'candidate' as const },
    ];
    const reordered = [items[2], items[0], items[1]];

    const original = evaluateCompatibilityDecision({ tank, items });
    const reorderedDecision = evaluateCompatibilityDecision({ tank, items: reordered });

    assert.equal(original.pairResults.length, 3, `${waterGroup}: every three-species decision must evaluate all three unordered pairs`);
    assert.equal(reorderedDecision.pairResults.length, 3);

    const candidatePair = original.pairResults.find(pair => (
      pairKey(pair.speciesA.id, pair.speciesB.id)
      === pairKey(firstCandidate.id, secondCandidate.id)
    ));
    assert.ok(candidatePair, `${waterGroup}: candidate-to-candidate pair must be evaluated`);
    summaries[waterGroup].candidatePairsChecked += 1;

    const strongestPairRank = Math.max(...original.pairResults.map(pair => statusRank[pair.status]));
    assert.ok(
      statusRank[original.status] >= strongestPairRank,
      `${waterGroup}: whole-tank status cannot soften a stronger pair conflict`,
    );
    // A fully reviewed INDIVIDUAL species contract does not confer a
    // direct positive relationship for each of three independent pairs.
    if(original.status === 'insufficient_data'){
      assert.ok(original.missingData.some(rule => rule.code === 'positive_pair_direct_evidence_missing'),
        `${waterGroup}: missing direct pair science must be named`);
      assert.ok(!original.passedRules.some(rule => rule.code === 'compatibility_clear'),
        `${waterGroup}: no absence-of-danger green stamp`);
      summaries[waterGroup].unprovenPositivePairHolds += 1;
    }else{
      summaries[waterGroup].directVerdicts += 1;
    }

    assert.deepEqual(
      decisionSignature(reorderedDecision),
      decisionSignature(original),
      `${waterGroup}: reordering identical livestock must preserve the semantic Compatibility decision`,
    );
    assert.deepEqual(
      planSignature(reorderedDecision),
      planSignature(original),
      `${waterGroup}: reordering identical livestock must preserve machine-readable resolution targets and action sequence`,
    );
  }
}

console.log(
  'Compatibility multispecies aggregation PASS:',
  JSON.stringify(summaries),
  'candidate-to-candidate pairs are evaluated, aggregate verdicts never soften pair conflicts, and reorder invariance holds for decision + action plan.',
);
