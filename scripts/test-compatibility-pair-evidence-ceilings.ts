import assert from 'node:assert/strict';
import { compatibilityPairEvidenceCeilings, getCompatibilityPairEvidenceCeiling } from '../src/data/compatibilityPairEvidenceCeilings';
import { selectCompatibilityLaunchCohort } from '../src/data/compatibility-launch-cohort';
import { evaluateSpeciesCombination } from '../src/services/compatibility/compatibility.service';
import { evaluateCompatibilityDecision } from '../src/modules/knowledge/compatibilityKnowledge';
import { getCompatibilityDecision } from '../src/services/compatibility/compatibility.service';

assert.equal(compatibilityPairEvidenceCeilings.length, 3);

const expected = new Map([
  [['sp_0002', 'sp_0224'].sort().join('::'), { code: 'prey_trade_identity_not_resolved', decisionImpact: 'identity_critical', status: 'insufficient_data', domainCode: 'pair_identity_evidence_ceiling' }],
  [['sp_0224', 'sp_0428'].sort().join('::'), { code: 'gastropod_predation_not_established', decisionImpact: 'identity_critical', status: 'insufficient_data', domainCode: 'pair_identity_evidence_ceiling' }],
  [['sp_0224', 'sp_0451'].sort().join('::'), { code: 'large_fish_outside_supported_prey_window', decisionImpact: 'risk_management', status: 'caution', domainCode: 'pair_risk_evidence_ceiling' }],
] as const);

const fish = selectCompatibilityLaunchCohort();
const byId = new Map(fish.map(item => [item.id, item]));

for (const [key, expectedBoundary] of expected) {
  const [leftId, rightId] = key.split('::');
  const ceiling = getCompatibilityPairEvidenceCeiling(leftId, rightId);
  assert.ok(ceiling, key);
  assert.equal(ceiling.code, expectedBoundary.code);
  assert.equal(ceiling.decisionImpact, expectedBoundary.decisionImpact);
  assert.ok(ceiling.sourceIds.length > 0);
  assert.ok(ceiling.note.length > 40);
  assert.equal(ceiling.researchDisposition, 'terminal_unknown_hold');

  const left = byId.get(leftId);
  const right = byId.get(rightId);
  assert.ok(left && right, key);
  const screening = evaluateSpeciesCombination([left, right]);
  // Initial screening retains warnings and unresolved source boundaries; only
  // the actual tank decision is the authority for admission readiness.
  assert.equal(screening.metadata.scope, 'species_only');
  assert.equal(screening.status, 'caution');
  const result = evaluateCompatibilityDecision({
    tank: { id: 'pair-ceiling-qa', name: 'QA only', fishes: [], waterType: 'Freshwater',
      targetTemperature: '22', ph: '7', dimensions: { length: '300', width: '100', height: '80' } },
    items: [left, right].map((species, i) => ({ species, quantity: 1,
      origin: i ? 'candidate' as const : 'existing' as const, candidateLifeStage: 'adult' as const })),
  });
  assert.equal(result.metadata.scope, 'tank');
  assert.equal(result.status, expectedBoundary.status, key + ' must preserve the reviewed tank pair-boundary impact');
  assert.notEqual(getCompatibilityDecision(result, 'planned_addition').addPolicy, 'allow');
  for (const decision of [screening, result]) {
    assert.ok(decision.metadata.domainRuleCodes.includes(expectedBoundary.domainCode), key + ' must expose the pair boundary in domain metadata');
    const surfacedRules = expectedBoundary.status === 'insufficient_data' ? decision.missingData : decision.warningRules;
    assert.ok(surfacedRules.some(rule => rule.code === expectedBoundary.code), key + ' must surface the specific reviewed pair evidence note');
    for (const sourceId of ceiling.sourceIds) assert.ok(decision.evidenceIds?.includes(sourceId), key + ' must retain pair evidence provenance');
  }
}

console.log('compatibility pair evidence ceilings passed: identity-critical pairs remain unknown, risk-manageable pair uncertainty is caution, and all three retain reviewed provenance');
