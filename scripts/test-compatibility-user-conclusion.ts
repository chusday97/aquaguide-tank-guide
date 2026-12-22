import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { getApprovedCatalogGhReview } from '../src/data/catalogFieldReviews';
import { getPublicApprovedCatalogGhReview } from '../src/data/catalogReviewedPublicProjection';
// User-facing evidence and decisions must pass through the canonical service.
import { evaluateTankCompatibility, getCompatibilityDecision } from '../src/services/compatibility/compatibility.service';
import { evaluateCompatibilityDecision } from '../src/modules/knowledge/compatibilityKnowledge';
import { getCompatibilityPresentation } from '../src/services/compatibility/compatibility-presentation.service';
import { buildBeginnerCompatibilityAction } from '../src/services/compatibility/compatibility-action.service';
import {
  buildCompatibilityDecisionPlan,
  isCompatibilityDecisionFullyInformed,
} from '../src/services/compatibility/compatibility-decision-plan.service';
import type { Aquarium } from '../src/types';
import type { CompatibilityDecision } from '../src/modules/knowledge/knowledge.types';

const byId = (id: string) => {
  const fish = fishData.find(item => item.id === id);
  assert.ok(fish, 'missing catalog fish ' + id);
  return fish;
};

const tank = (length: number, width: number, height: number, temperature: number): Aquarium => ({
  id: 'user-conclusion-tank',
  name: '用户结论测试缸',
  fishes: [],
  dimensions: { length: String(length), width: String(width), height: String(height) },
  waterType: 'Freshwater',
  targetTemperature: String(temperature),
  equipment: { filter: '瀑布过滤', heater: true, oxygen: true, light: '普通灯' },
});

const underGroupedNeon = evaluateTankCompatibility({
  tank: tank(70, 30, 40, 24),
  candidateSpecies: byId('sp_0431'),
  candidateQuantity: 7,
});
assert.equal(underGroupedNeon.status, 'caution');
assert.ok(underGroupedNeon.warningRules.some(rule => rule.code === 'minimum_group_not_met'));
assert.ok(underGroupedNeon.suggestions.some(item => item.includes('最低群体数量')));
assert.ok(underGroupedNeon.suggestions.every(item => !item.includes('移除阻断风险')));

const goldRamWithPanda = evaluateTankCompatibility({
  tank: tank(100, 40, 30, 25),
  existingSpecies: [{ species: byId('sp_0016'), record: { quantity: 2 } }],
  candidateSpecies: byId('sp_0443'),
  candidateQuantity: 6,
});
assert.equal(goldRamWithPanda.status, 'caution');
// Restoring reviewed pH must not bypass the independent planned-addition proof gate.
assert.deepEqual(goldRamWithPanda.missingData.map(rule => rule.code), ['positive_pair_direct_evidence_missing']);
assert.ok(goldRamWithPanda.warningRules.some(rule => rule.code === 'territorial_pressure_context'));
assert.ok(goldRamWithPanda.warningRules.some(rule => rule.code === 'ph_range_edge_overlap'));
assert.ok(!goldRamWithPanda.metadata.domainRuleCodes.includes('required_fact_ph_missing'));
assert.equal(getCompatibilityDecision(goldRamWithPanda, 'planned_addition').addPolicy, 'complete_information');
assert.ok(goldRamWithPanda.suggestions.some(item => item.includes('尚无已审核的直接正向混养证据')));
assert.ok(goldRamWithPanda.suggestions.every(item => !item.includes('更换候选生物')));
assert.ok(goldRamWithPanda.suggestions.every(item => !item.includes('资料尚未审核')));

const channaWithNeon = evaluateTankCompatibility({
  tank: tank(120, 50, 40, 24),
  existingSpecies: [{ species: byId('sp_0431'), record: { quantity: 10 } }],
  candidateSpecies: byId('sp_0049'),
  candidateQuantity: 1,
});
assert.equal(channaWithNeon.status, 'not_recommended');
assert.ok(channaWithNeon.blockingRules.some(rule => rule.code === 'predation_risk'));
assert.ok(channaWithNeon.suggestions.some(item => item.includes('阻断')));

const duplicateWarningDecision = {
  status: 'caution',
  riskLevel: 'medium',
  summary: '需要调整',
  pairResults: [],
  blockedReasons: [],
  adjustableReasons: [],
  missingInformation: [],
  passedRules: [],
  warningRules: [
    { code: 'territorial_pressure_context', title: '领地压力', evidence: '证据 A' },
    { code: 'territorial_pressure_context', title: '领地压力', evidence: '证据 B' },
  ],
  blockingRules: [],
  missingData: [],
  suggestions: [],
  aggregateResult: {},
  metadata: {},
} as unknown as CompatibilityDecision;

const presentation = getCompatibilityPresentation(duplicateWarningDecision);
assert.equal(presentation.headline, '条件混养');
assert.equal(presentation.cautions.length, 1);
assert.equal(presentation.confirmedFindings.length, 1);
assert.equal(presentation.primaryReason, '证据 A');
assert.equal(presentation.secondaryReason, '证据 B');
assert.ok(presentation.primaryActionText.length > 0);
assert.equal(presentation.detailsLabel, '查看依据');

const evidenceCeilingDecision = {
  ...duplicateWarningDecision,
  status: 'caution',
  warningRules: [{
    code: 'evidence_ceiling_predation',
    title: '捕食证据边界',
    evidence: '捕食风险没有足够直接的公开证据；不能当作“没有风险”，本次按保守条件处理。',
  }],
  metadata: {
    domainRuleCodes: ['evidence_ceiling_predation'],
    decisionReadiness: 'partial',
    domainStatus: 'caution',
  },
  aggregateResult: { status: 'caution' },
} as unknown as CompatibilityDecision;
const evidenceCeilingPresentation = getCompatibilityPresentation(evidenceCeilingDecision);
const evidenceCeilingAction = buildBeginnerCompatibilityAction(evidenceCeilingDecision, 'planned_addition');
assert.equal(evidenceCeilingPresentation.headline, '条件混养');
assert.doesNotMatch(evidenceCeilingPresentation.headline, /暂时无法判断/);
assert.match(evidenceCeilingPresentation.primaryReason, /没有足够直接|不能当作/);
assert.equal(evidenceCeilingAction.verdict, 'add_with_conditions');
assert.match(evidenceCeilingAction.headline, /可能捕食/);
assert.match(evidenceCeilingAction.immediateAction, /明显更小|能入口/);
assert.match(evidenceCeilingAction.observeAfterAction, /立即分隔|撤回/);


const underGroupedPresentation = getCompatibilityPresentation(underGroupedNeon as unknown as CompatibilityDecision);
assert.equal(underGroupedPresentation.headline, '条件混养');
assert.match(underGroupedPresentation.primaryReason, /群体|最低/);
assert.match(underGroupedPresentation.primaryActionText, /当前计划数量还不够/);
assert.match(underGroupedPresentation.primaryActionText, /至少 8 条\/只/);
assert.doesNotMatch(underGroupedPresentation.primaryActionText, /只加 1–2 条/);

const predationPresentation = getCompatibilityPresentation(channaWithNeon as unknown as CompatibilityDecision);
assert.equal(predationPresentation.headline, '不建议混养');
assert.match(predationPresentation.primaryReason, /单养|不适合作为普通混养对象/);
assert.match(predationPresentation.primaryActionText, /不要|先不要/);

const predationPlan = buildCompatibilityDecisionPlan(channaWithNeon as unknown as CompatibilityDecision);
assert.equal(predationPlan.judgment, '不建议混养');
assert.equal(predationPlan.verdict, 'do_not_mix');
assert.match(predationPlan.expectedAfterAdjustment, /单养|移除/);
assert.match(predationPlan.stopCondition, /不要执行当前混养计划|阻断风险/);
assert.ok(predationPlan.evidence.sourceRuleCodes.includes('single_housing_required'));
assert.ok(
  predationPlan.actionSequence.some(step => step.sourceRuleCode === 'predation_risk'),
  'predation must remain available as a deferred blocker even when the stronger housing rule owns the primary slot',
);
assert.match(predationPlan.nextSteps[0] || '', /单养|普通混养/);
assert.ok(
  channaWithNeon.warningRules.some(rule => /500L/.test(rule.evidence || '')),
  'reviewed 500L threshold remains available as secondary warning evidence',
);
assert.ok(
  predationPlan.actionSequence.some(step => (
    step.riskFamily === 'space'
    && step.state === 'deferred'
    && step.blockedByHardStop
  )),
  'space remediation remains deferred behind the hard single-housing/predation blockers',
);

const tigerGuppyDecision = evaluateCompatibilityDecision({
  tank: tank(100, 40, 30, 24),
  items: [
    { species: byId('sp_0439'), quantity: 8, origin: 'existing' },
    { species: byId('sp_0436'), quantity: 5, origin: 'candidate' },
  ],
});
assert.equal(tigerGuppyDecision.status, 'not_recommended');
const tigerGuppyPair = tigerGuppyDecision.pairResults[0];
assert.ok(tigerGuppyPair?.primaryReason);
assert.equal(tigerGuppyPair.primaryReason.riskType, 'aggression');
assert.equal(tigerGuppyPair.primaryReason.sourceRule.code, 'pair_rule_fin_nipping_long_fin_conflict');
assert.match(tigerGuppyPair.primaryReason.evidence, /追鳍|长鳍/);
assert.doesNotMatch(tigerGuppyPair.primaryReason.evidence, /捕食风险实验支持/);
const tigerGuppyPlan = buildCompatibilityDecisionPlan(tigerGuppyDecision);
assert.equal(tigerGuppyPlan.judgment, '不建议混养');
assert.match(tigerGuppyPlan.riskSummary.join(' '), /追鳍|长鳍|慢游/);
assert.doesNotMatch(tigerGuppyPlan.riskSummary.join(' '), /有一项已审核条件需要继续确认/);
assert.ok(tigerGuppyPlan.evidence.sourceRuleCodes.includes('pair_rule_fin_nipping_long_fin_conflict'));
assert.ok(tigerGuppyPlan.nextSteps.every(step => step !== tigerGuppyPlan.reviewCheckpoint));

const multiSpeciesConflict = evaluateCompatibilityDecision({
  tank: tank(120, 50, 40, 24),
  items: [
    { species: byId('sp_0049'), quantity: 1 },
    { species: byId('sp_0431'), quantity: 10 },
    { species: byId('sp_0443'), quantity: 6 },
  ],
});
assert.equal(multiSpeciesConflict.pairResults.length, 3);
assert.equal(multiSpeciesConflict.status, 'not_recommended');
assert.equal(multiSpeciesConflict.metadata.domainStatus, multiSpeciesConflict.status);
assert.ok(multiSpeciesConflict.blockingRules.some(rule => rule.code === 'predation_risk'));
assert.ok(multiSpeciesConflict.blockedReasons.some(reason => reason.sourceRule.code === 'predation_risk'));
const multiSpeciesConflictPresentation = getCompatibilityPresentation(multiSpeciesConflict);
assert.equal(multiSpeciesConflictPresentation.headline, '不建议混养');
assert.match(multiSpeciesConflictPresentation.primaryReason, /单养|不适合作为普通混养对象/);
assert.match(multiSpeciesConflictPresentation.primaryActionText, /不要|先不要/);

const cumulativeLoadItems = ['sp_0012', 'sp_0431', 'sp_0443'].map(id => ({
  species: byId(id),
  quantity: 12,
}));
const cumulativeLoadDecision = evaluateCompatibilityDecision({
  tank: tank(60, 30, 35, 24),
  items: cumulativeLoadItems,
});
assert.equal(cumulativeLoadDecision.pairResults.length, 3);
assert.equal(cumulativeLoadDecision.status, 'insufficient_data',
  'bioload caution cannot bypass missing directly reviewed pair and tank evidence');
assert.equal(cumulativeLoadDecision.metadata.domainStatus, cumulativeLoadDecision.status);
assert.ok(cumulativeLoadDecision.warningRules.some(rule => rule.code === 'bioload_screening_high'));
assert.ok(cumulativeLoadDecision.adjustableReasons.some(reason => reason.riskType === 'bioload'));
assert.ok(cumulativeLoadDecision.missingData.some(rule => rule.code === 'positive_pair_direct_evidence_missing'));
const cumulativeLoadLimitRule = cumulativeLoadDecision.warningRules.find(rule => rule.code === 'bioload_screening_high');
assert.ok(cumulativeLoadLimitRule);
assert.match(cumulativeLoadLimitRule.evidence, /粗粒度.*负荷偏高/);
assert.match(cumulativeLoadLimitRule.evidence, /提醒.*不等于.*必须换缸/);
const cumulativeLoadPresentation = getCompatibilityPresentation(cumulativeLoadDecision);
assert.equal(cumulativeLoadPresentation.headline, '需要关键信息');
assert.match(cumulativeLoadPresentation.primaryReason, /系统内部|资料审核/);
assert.match(cumulativeLoadPresentation.primaryActionText, /先不要/);

const cumulativeLoadPlan = buildCompatibilityDecisionPlan(cumulativeLoadDecision);
assert.equal(cumulativeLoadPlan.judgment, '需要关键信息');
assert.equal(cumulativeLoadPlan.verdict, 'need_information');
assert.equal(cumulativeLoadPlan.unknownReason, 'system_gap');
assert.match(cumulativeLoadPlan.expectedAfterAdjustment, /重新计算|重新评估/);
assert.match(cumulativeLoadPlan.reviewCheckpoint, /资料审核/);
assert.match(cumulativeLoadPlan.stopCondition, /不要新增/);

const reducedLoadDecision = evaluateCompatibilityDecision({
  tank: tank(60, 30, 35, 24),
  items: cumulativeLoadItems.map(item => ({ ...item, quantity: 8 })),
});
assert.equal(reducedLoadDecision.status, 'insufficient_data',
  'reducing modeled bioload is not a positive compatibility science review');
assert.equal(reducedLoadDecision.metadata.domainStatus, reducedLoadDecision.status);
assert.ok(reducedLoadDecision.warningRules.every(rule => !rule.code.includes('bioload')));
assert.ok(reducedLoadDecision.missingData.some(rule => rule.code === 'positive_pair_direct_evidence_missing'));
const reducedLoadPresentation = getCompatibilityPresentation(reducedLoadDecision);
assert.equal(reducedLoadPresentation.headline, '需要关键信息');
assert.match(reducedLoadPresentation.primaryActionText, /先不要/);

const reducedLoadPlan = buildCompatibilityDecisionPlan(reducedLoadDecision);
assert.equal(reducedLoadPlan.judgment, '需要关键信息');
assert.equal(reducedLoadPlan.verdict, 'need_information');
assert.equal(reducedLoadPlan.unknownReason, 'system_gap');
assert.equal(reducedLoadPlan.fullyInformed, isCompatibilityDecisionFullyInformed(reducedLoadDecision));
if (isCompatibilityDecisionFullyInformed(reducedLoadDecision)) {
  assert.notEqual(reducedLoadDecision.status, 'insufficient_data', 'fully informed compatibility decisions must never surface 暂时无法判断');
}

const impossibleUnknown = {
  ...reducedLoadDecision,
  status: 'insufficient_data',
  aggregateResult: {
    ...reducedLoadDecision.aggregateResult,
    status: 'insufficient_data',
  },
  metadata: {
    ...reducedLoadDecision.metadata,
    domainStatus: 'insufficient_data',
    decisionReadiness: 'reviewed',
  },
  missingData: [],
} as unknown as CompatibilityDecision;
assert.equal(isCompatibilityDecisionFullyInformed(impossibleUnknown), true);
assert.throws(
  () => buildCompatibilityDecisionPlan(impossibleUnknown),
  /compatibility_invariant_fully_informed_cannot_be_unknown/,
  'complete species facts + complete tank inputs must make 暂时无法判断 an invariant violation, not a normal product state',
);


const pseudorasboraAdultTankmate = evaluateTankCompatibility({
  scope: 'species_only',
  existingSpecies: [{ species: byId('sp_0042'), record: { quantity: 8 } }],
  candidateSpecies: byId('sp_0434'),
  candidateLifeStage: 'adult',
});
assert.ok(pseudorasboraAdultTankmate.blockingRules.every(rule => rule.code !== 'fry_predation_risk'));

const pseudorasboraWithFry = evaluateTankCompatibility({
  scope: 'species_only',
  existingSpecies: [{ species: byId('sp_0042'), record: { quantity: 8 } }],
  candidateSpecies: byId('sp_0434'),
  candidateLifeStage: 'fry',
});
assert.equal(pseudorasboraWithFry.status, 'not_recommended');
assert.ok(pseudorasboraWithFry.blockingRules.some(rule => rule.code === 'fry_predation_risk'));
assert.match(pseudorasboraWithFry.blockingRules.find(rule => rule.code === 'fry_predation_risk')?.evidence || '', /鱼卵|鱼苗|幼体/);

const mergedDuplicateSpecies = evaluateCompatibilityDecision({
  tank: tank(80, 35, 40, 24),
  items: [
    { species: byId('sp_0431'), quantity: 8 },
    { species: byId('sp_0443'), quantity: 6 },
  ],
});
const splitDuplicateSpecies = evaluateCompatibilityDecision({
  tank: tank(80, 35, 40, 24),
  items: [
    { species: byId('sp_0431'), quantity: 4 },
    { species: byId('sp_0431'), quantity: 4 },
    { species: byId('sp_0443'), quantity: 6 },
  ],
});
// Descriptive Knowledge GH ranges are not exact public Field Authority.
for (const id of ['sp_0431', 'sp_0443']) {
  assert.equal(getApprovedCatalogGhReview(id), null);
  assert.equal(getPublicApprovedCatalogGhReview(id), null);
}
const expectedAdmissionGaps = [
  'positive_pair_direct_evidence_missing',
  'positive_tank_water_unverified',
  'positive_life_stage_unverified',
];
for (const result of [mergedDuplicateSpecies, splitDuplicateSpecies]) {
  assert.equal(result.status, 'insufficient_data');
  assert.ok(!result.metadata.domainRuleCodes.some(code => code.startsWith('gh_range_')));
  assert.ok(![...result.warningRules, ...result.passedRules, ...result.blockingRules].some(rule => rule.code.startsWith('gh_range_')));
  assert.deepEqual(result.missingData.map(rule => rule.code).sort(), [...expectedAdmissionGaps].sort());
  assert.equal(getCompatibilityDecision(result, 'planned_addition').addPolicy, 'complete_information');
}
assert.equal(splitDuplicateSpecies.status, mergedDuplicateSpecies.status);
assert.deepEqual(
  splitDuplicateSpecies.pairResults.map(pair => pair.pairId),
  mergedDuplicateSpecies.pairResults.map(pair => pair.pairId),
);
assert.ok(splitDuplicateSpecies.warningRules.every(rule => (
  rule.code !== 'minimum_group_not_met' && rule.code !== 'group_requirement_gap'
)));
assert.equal(splitDuplicateSpecies.metadata.domainStatus, splitDuplicateSpecies.status);

// Reviewed risk remediation must remain visible even when the independent
// affirmative pair proof is missing. Recheck the actual space -> territory
// progression without ever granting admission for either configuration.
for (const [length,width,height,expectedFamily] of [[60,30,35,'space'],[100,30,35,'territory'],[120,50,40,'territory']] as const) {
  const decision=evaluateCompatibilityDecision({
    tank:tank(length,width,height,24),
    items:[{species:byId('sp_0431'),quantity:10,origin:'existing'},
      {species:byId('sp_0446'),quantity:2,origin:'candidate'}],
  });
  assert.equal(decision.status,'caution');
  assert.ok(decision.missingData.some(rule=>rule.code==='positive_pair_direct_evidence_missing'));
  assert.equal(getCompatibilityDecision(decision.aggregateResult,'planned_addition').addPolicy,'complete_information');
  const action=buildBeginnerCompatibilityAction(decision);
  const plan=buildCompatibilityDecisionPlan(decision);
  const presentation=getCompatibilityPresentation(decision);
  assert.equal(action.verdict,'need_information');
  assert.equal(plan.verdict,'need_information');
  assert.equal(plan.resolutionTargets[0]?.riskFamily,expectedFamily);
  assert.match(action.immediateAction,expectedFamily==='space'?/100cm/:/遮挡|领地|分隔/);
  assert.match(action.immediateAction,/先不要加入鱼缸/);
  assert.match(presentation.primaryActionText,/先不要加入鱼缸/);
  assert.match(plan.nextSteps[0]||'',/先不要加入鱼缸/);
  assert.match(plan.expectedAfterAdjustment,/不能直接加入鱼缸/);
}

console.log('compatibility user conclusion contract passed: direct actions, multi-species aggregation, duplicate-species normalization, adjustment improvement, and user-facing dedupe');
