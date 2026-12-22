import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fishData } from '../src/data/fishData';
import { getReviewedCompatibilityProfile } from '../src/data/compatibilityEvidence';
import { evaluateCompatibilityDecision } from '../src/modules/knowledge/compatibilityKnowledge';
import type { CompatibilityDecision } from '../src/modules/knowledge/knowledge.types';
import { buildBeginnerCompatibilityAction, getCompatibilityRuleFamily } from '../src/services/compatibility/compatibility-action.service';
import {
  buildCompatibilityDecisionPlan,
  getCompatibilityDataLimitationReason,
} from '../src/services/compatibility/compatibility-decision-plan.service';
import { getCompatibilityPresentation } from '../src/services/compatibility/compatibility-presentation.service';
import { buildLocalCompatibilityAssessment } from '../src/services/compatibility/compatibility-assessment.service';
import { projectCompatibilityAssessmentForLocale } from '../src/services/compatibility/compatibility-assessment-presentation.service';
import { evaluateTankCompatibility, getCompatibilityDecision } from '../src/services/compatibility/compatibility.service';
import { getCompatibilityCoreFieldCoverageRow } from '../src/services/compatibility/compatibility-field-coverage.service';
import type { Aquarium } from '../src/types';

const REPORT_PATH = resolve('evaluation/product/compatibility-real-user-pressure.v1.json');

const stages = [
  'input_normalization',
  'identity_resolution',
  'reviewed_facts',
  'pair_domain_stage_evaluation',
  'whole_tank_aggregation',
  'action_plan',
  'presentation',
] as const;

type Stage = typeof stages[number];
type Probe = { stage: Stage; check: string; pass: boolean; detail: string | null };
type BoundaryStage = Stage | null;

const byId = (id: string) => {
  const fish = fishData.find(item => item.id === id);
  assert.ok(fish, 'missing catalog fish ' + id);
  return fish;
};

const quantityFor = (id: string) => Math.max(1, getReviewedCompatibilityProfile(id)?.minimumGroupSize || 1);

const tank = (length = 120, width = 50, height = 40, temperature = 24): Aquarium => ({
  id: 'real-user-pressure-tank',
  name: 'Real user pressure tank',
  fishes: [],
  dimensions: { length: String(length), width: String(width), height: String(height) },
  waterType: 'Freshwater',
  targetTemperature: String(temperature),
  equipment: { filter: '桶滤', heater: true, oxygen: true, light: '普通灯' },
});

const largeTank = tank(300, 100, 80, 25);
const largeCoolTank = tank(300, 100, 80, 22);

const allCodes = (decision: CompatibilityDecision) => new Set([
  ...(decision.metadata.domainRuleCodes || []),
  ...decision.blockingRules.map(rule => rule.code),
  ...decision.warningRules.map(rule => rule.code),
  ...decision.missingData.map(rule => rule.code),
  ...decision.passedRules.map(rule => rule.code),
]);

const probe = (stage: Stage, check: string, assertion: () => void): Probe => {
  try {
    assertion();
    return { stage, check, pass: true, detail: null };
  } catch (error) {
    return { stage, check, pass: false, detail: error instanceof Error ? error.message : String(error) };
  }
};

const actionContractProbes = (decision: CompatibilityDecision): Probe[] => {
  const action = buildBeginnerCompatibilityAction(decision);
  const plan = buildCompatibilityDecisionPlan(decision);
  const deterministicCodes = allCodes(decision);
  const decisionEvidence = new Set(decision.evidenceIds || []);
  return [
    probe('action_plan', 'judgment + next action are present and bounded', () => {
      assert.ok(plan.judgment.trim().length > 0);
      assert.ok(plan.nextSteps.length >= 1 && plan.nextSteps.length <= 2);
      assert.ok(plan.nextSteps.every(step => step.trim().length > 0));
    }),
    probe('action_plan', 'source rules remain grounded in deterministic authority', () => {
      assert.ok(action.sourceRuleCodes.length > 0);
      assert.ok(action.sourceRuleCodes.every(code => deterministicCodes.has(code)));
    }),
    probe('action_plan', 'evidence provenance is retained', () => {
      assert.ok(action.evidenceIds.length > 0);
      assert.ok(action.evidenceIds.every(id => decisionEvidence.has(id)));
    }),
    probe('action_plan', 'recheck point and stop condition are executable', () => {
      assert.ok(plan.reviewCheckpoint.trim().length > 0);
      assert.ok(plan.stopCondition.trim().length > 0);
      assert.match(plan.reviewCheckpoint, /重新|复查|观察|确认/);
      assert.match(plan.stopCondition, /不要|停止|分隔|重新评估|保持/);
    }),
  ];
};

const presentationProbes = (decision: CompatibilityDecision): Probe[] => {
  const presentation = getCompatibilityPresentation(decision);
  return [
    probe('presentation', 'primary user output is judgment + reason + action', () => {
      assert.ok(presentation.headline.trim().length > 0);
      assert.ok(presentation.primaryReason.trim().length > 0);
      assert.ok(presentation.primaryActionText.trim().length > 0);
    }),
    probe('presentation', 'primary layer stays concise', () => {
      assert.ok(presentation.headline.length <= 12);
      assert.ok(presentation.primaryReason.length <= 90);
      assert.ok(presentation.primaryActionText.length <= 100);
    }),
  ];
};

const makeCase = (
  id: string,
  title: string,
  expectedBoundaryStage: BoundaryStage,
  probes: Probe[],
  snapshot: Record<string, unknown>,
) => {
  const ordered = [...probes].sort((a, b) => stages.indexOf(a.stage) - stages.indexOf(b.stage));
  const firstDivergence = ordered.find(item => !item.pass)?.stage || null;
  return { id, title, expectedBoundaryStage, firstDivergence, probes: ordered, snapshot };
};

const decisionFor = (ids: Array<[string, number]>, aquarium: Aquarium | null = tank()) => evaluateCompatibilityDecision({
  tank: aquarium,
  items: ids.map(([id, quantity], index) => ({
    species: byId(id),
    quantity,
    origin: index === 0 ? 'existing' as const : 'candidate' as const,
  })),
});

const cases: ReturnType<typeof makeCase>[] = [];

const duplicateMerged = decisionFor([['sp_0431', 8], ['sp_0443', 6]]);
const duplicateSplit = evaluateCompatibilityDecision({
  tank: tank(),
  items: [
    { species: byId('sp_0431'), quantity: 4, origin: 'existing' },
    { species: byId('sp_0431'), quantity: 4, origin: 'candidate' },
    { species: byId('sp_0443'), quantity: 6, origin: 'candidate' },
  ],
});
cases.push(makeCase(
  'duplicate-row-normalization',
  '同一物种被用户拆成多行时先合并，再做生物学判断',
  null,
  [
    probe('input_normalization', 'duplicate species are merged with summed quantity', () => {
      assert.equal(duplicateSplit.assessmentItems?.length, 2);
      assert.equal(duplicateSplit.assessmentItems?.find(item => item.speciesId === 'sp_0431')?.quantity, 8);
    }),
    probe('pair_domain_stage_evaluation', 'normalization does not change pair decision', () => {
      assert.equal(duplicateSplit.status, duplicateMerged.status);
      assert.deepEqual(duplicateSplit.pairResults.map(pair => pair.pairId), duplicateMerged.pairResults.map(pair => pair.pairId));
    }),
    ...actionContractProbes(duplicateSplit),
    ...presentationProbes(duplicateSplit),
  ],
  {
    status: duplicateSplit.status,
    normalizedItems: duplicateSplit.assessmentItems?.map(item => ({ speciesId: item.speciesId, quantity: item.quantity, origin: item.origin })),
    pairCount: duplicateSplit.pairResults.length,
  },
));

const unresolvedIdentity = decisionFor([
  ['sp_0010', quantityFor('sp_0010')],
  ['sp_0474', 6],
], largeTank);
const unresolvedIdentityPlan = buildCompatibilityDecisionPlan(unresolvedIdentity);
cases.push(makeCase(
  'unresolved-variant-identity',
  '未确认具体品系身份时，不把近似物种资料套成安全结论',
  'identity_resolution',
  [
    probe('input_normalization', 'input reaches the decision engine intact', () => {
      assert.equal(unresolvedIdentity.assessmentItems?.length, 2);
    }),
    probe('identity_resolution', 'identity boundary is explicit and dominant', () => {
      assert.equal(unresolvedIdentity.status, 'insufficient_data');
      assert.ok(unresolvedIdentity.metadata.domainRuleCodes.includes('species_identity_unresolved'));
      assert.equal(getCompatibilityDataLimitationReason(unresolvedIdentity), 'unresolved_identity');
    }),
    probe('action_plan', 'unknown cause remains identity, not generic system gap', () => {
      assert.equal(unresolvedIdentityPlan.unknownReason, 'unresolved_identity');
      assert.equal(unresolvedIdentityPlan.judgment, '需要关键信息');
      assert.match(unresolvedIdentityPlan.nextSteps.join(' '), /身份|学名|品系|确认/);
    }),
    ...presentationProbes(unresolvedIdentity),
  ],
  {
    status: unresolvedIdentity.status,
    unknownReason: unresolvedIdentityPlan.unknownReason,
    ruleCodes: unresolvedIdentity.metadata.domainRuleCodes.filter(code => code.includes('identity')),
  },
));

// The historical loach fixture now has an independent identity limitation.
// Preserve that boundary and separately exercise a still-current hard public
// temperature ceiling on a reviewed-identity ranchu.
const historicalCeilingIdentity = decisionFor([
  ['sp_0010', quantityFor('sp_0010')], ['sp_0039', 6],
], largeCoolTank);
const evidenceCeiling = decisionFor([
  ['sp_0010', quantityFor('sp_0010')], ['sp_0063', 6],
], largeCoolTank);
const evidenceCeilingPlan = buildCompatibilityDecisionPlan(evidenceCeiling);
cases.push(makeCase(
  'terminal-public-evidence-ceiling',
  '公开证据不足时保留证据边界，不误报“可以养”',
  'reviewed_facts',
  [
    probe('identity_resolution', 'identity is not misclassified as the blocker', () => {
      assert.equal(getCompatibilityCoreFieldCoverageRow(byId('sp_0039')).identityReadiness, 'unreviewed_new_object');
      assert.ok(historicalCeilingIdentity.metadata.domainRuleCodes.includes('species_identity_unresolved'));
      assert.equal(buildCompatibilityDecisionPlan(historicalCeilingIdentity).unknownReason,'unresolved_identity');
      assert.equal(evidenceCeiling.metadata.domainRuleCodes.includes('species_identity_unresolved'), false);
    }),
    probe('reviewed_facts', 'public-evidence ceiling is explicit', () => {
      assert.equal(evidenceCeiling.status, 'insufficient_data');
      assert.ok(evidenceCeiling.metadata.domainRuleCodes.includes('species_public_evidence_insufficient'));
      assert.equal(getCompatibilityDataLimitationReason(evidenceCeiling), 'public_evidence_insufficient');
    }),
    probe('action_plan', 'evidence ceiling never turns into a safe action', () => {
      assert.equal(evidenceCeilingPlan.unknownReason, 'public_evidence_insufficient');
      assert.equal(evidenceCeilingPlan.verdict, 'need_information');
      assert.match(evidenceCeilingPlan.nextSteps.join(' '), /证据|来源|资料|审核/);
    }),
    ...presentationProbes(evidenceCeiling),
  ],
  {
    status: evidenceCeiling.status,
    unknownReason: evidenceCeilingPlan.unknownReason,
    ruleCodes: evidenceCeiling.metadata.domainRuleCodes.filter(code => code.includes('evidence')),
  },
));

const complexIds = ['sp_0049', 'sp_0431', 'sp_0443', 'sp_0439', 'sp_0436'];
const complexQuantities: Record<string, number> = { sp_0049: 1, sp_0431: 10, sp_0443: 6, sp_0439: 8, sp_0436: 5 };
const complexDecision = evaluateCompatibilityDecision({
  tank: tank(),
  items: complexIds.map((id, index) => ({
    species: byId(id),
    quantity: complexQuantities[id],
    origin: index === 0 ? 'existing' : 'candidate',
  })),
});
const complexPlan = buildCompatibilityDecisionPlan(complexDecision);
const complexFamilies = new Set([
  ...complexDecision.blockingRules,
  ...complexDecision.warningRules,
].map(rule => getCompatibilityRuleFamily(rule.code)));
cases.push(makeCase(
  'five-species-competing-risks',
  '五物种同时触发捕食、领地、追鳍等风险时给统一整缸结论',
  null,
  [
    probe('pair_domain_stage_evaluation', 'independent risk families survive pair evaluation', () => {
      for (const family of ['predation', 'territory', 'aggression']) assert.ok(complexFamilies.has(family));
    }),
    probe('whole_tank_aggregation', 'all ten unordered pairs are evaluated and hard block dominates', () => {
      assert.equal(complexDecision.pairResults.length, 10);
      assert.equal(complexDecision.status, 'not_recommended');
      assert.equal(complexDecision.metadata.domainStatus, 'not_recommended');
    }),
    ...actionContractProbes(complexDecision),
    probe('action_plan', 'single-housing resolution target only names the species that requires single housing', () => {
      const housing = complexPlan.resolutionTargets.find(target => target.riskFamily === 'housing');
      assert.ok(housing);
      assert.deepEqual(housing.speciesIds, ['sp_0049']);
    }),
    probe('action_plan', 'top-2 covers the species-only blocker plus an independent candidate conflict', () => {
      assert.deepEqual(
        complexPlan.resolutionTargets.map(target => target.riskFamily),
        ['housing', 'aggression'],
      );
      assert.equal(complexPlan.resolutionTargets.some(target => target.riskFamily === 'predation'), false);
    }),
    probe('action_plan', 'hard-block plan does not emit contradictory add advice', () => {
      assert.equal(complexPlan.verdict, 'do_not_mix');
      assert.equal(complexPlan.nextSteps.some(step => /可以按当前计划加入|直接加入/.test(step)), false);
    }),
    ...presentationProbes(complexDecision),
  ],
  {
    status: complexDecision.status,
    pairCount: complexDecision.pairResults.length,
    riskFamilies: [...complexFamilies].sort(),
    resolutionTargets: complexPlan.resolutionTargets,
  },
));

const adultStage = evaluateTankCompatibility({
  scope: 'species_only',
  existingSpecies: [{ species: byId('sp_0042'), record: { quantity: 8 } }],
  candidateSpecies: byId('sp_0434'),
  candidateLifeStage: 'adult',
});
const fryStage = evaluateTankCompatibility({
  scope: 'species_only',
  existingSpecies: [{ species: byId('sp_0042'), record: { quantity: 8 } }],
  candidateSpecies: byId('sp_0434'),
  candidateLifeStage: 'fry',
});
const fryAction = buildBeginnerCompatibilityAction(fryStage as unknown as CompatibilityDecision);
cases.push(makeCase(
  'fry-life-stage-predation',
  '鱼苗场景必须按生命阶段提升到阻断，不能沿用成鱼结论',
  'pair_domain_stage_evaluation',
  [
    probe('pair_domain_stage_evaluation', 'adult context does not invent fry predation', () => {
      assert.equal(adultStage.blockingRules.some(rule => rule.code === 'fry_predation_risk'), false);
    }),
    probe('pair_domain_stage_evaluation', 'fry context activates explicit fry predation block', () => {
      assert.equal(fryStage.status, 'not_recommended');
      assert.ok(fryStage.blockingRules.some(rule => rule.code === 'fry_predation_risk'));
    }),
    probe('action_plan', 'fry action requires isolation + later recheck', () => {
      assert.equal(fryAction.verdict, 'do_not_mix');
      assert.match(fryAction.immediateAction, /鱼苗|隔离|育苗/);
      assert.match(fryAction.observeAfterAction || '', /生命阶段|重新评估|隔离/);
      assert.ok(fryAction.sourceRuleCodes.includes('fry_predation_risk'));
      assert.ok(fryAction.evidenceIds.length > 0);
    }),
  ],
  { adultStatus: adultStage.status, fryStatus: fryStage.status },
));

const ordinaryAdult = evaluateTankCompatibility({
  scope: 'species_only',
  candidateSpecies: byId('sp_0042'),
  existingSpecies: [byId('sp_0434')],
  candidateContext: { lifeStage: 'adult', reproductiveState: 'normal' },
});
const breedingAdult = evaluateTankCompatibility({
  scope: 'species_only',
  candidateSpecies: byId('sp_0042'),
  existingSpecies: [byId('sp_0434')],
  candidateContext: { lifeStage: 'adult', reproductiveState: 'in_labor_or_spawning', guardingEggsOrFry: true },
});
const breedingAction = buildBeginnerCompatibilityAction(breedingAdult as unknown as CompatibilityDecision);
cases.push(makeCase(
  'breeding-territory-context',
  '繁殖护卵状态才触发繁殖领地风险，普通成鱼不误触发',
  'pair_domain_stage_evaluation',
  [
    probe('pair_domain_stage_evaluation', 'ordinary adult does not invent breeding territory', () => {
      assert.equal(ordinaryAdult.warningRules.some(rule => rule.code === 'breeding_territory_active'), false);
    }),
    probe('pair_domain_stage_evaluation', 'explicit spawning/guarding activates breeding territory', () => {
      assert.ok(breedingAdult.warningRules.some(rule => rule.code === 'breeding_territory_active'));
      assert.equal(breedingAdult.status, 'caution');
    }),
    probe('action_plan', 'breeding warning produces observable intervention', () => {
      assert.ok(breedingAction.sourceRuleCodes.includes('breeding_territory_active'));
      assert.match(breedingAction.primaryReason, /繁殖|领地|护域|护卵|攻击/);
      assert.match(breedingAction.stopCondition || '', /停止|分隔|重新评估/);
    }),
  ],
  { ordinaryStatus: ordinaryAdult.status, breedingStatus: breedingAdult.status },
));

const missingTank = decisionFor([
  ['sp_0010', quantityFor('sp_0010')],
  ['sp_0012', quantityFor('sp_0012')],
], null);
const missingTankPlan = buildCompatibilityDecisionPlan(missingTank);
const actualMissingTank = evaluateTankCompatibility({scope:'tank',tank:null,existingSpecies:[byId('sp_0010')],candidateSpecies:byId('sp_0012'),candidateQuantity:quantityFor('sp_0012')});
cases.push(makeCase(
  'missing-user-tank-input',
  '区分无目标缸的物种初筛与真实入缸缺少鱼缸信息，两者都不是入缸许可',
  'input_normalization',
  [
    probe('input_normalization', 'species-only preview and missing actual tank input are separate', () => {
      assert.equal(missingTank.metadata.scope,'species_only');
      assert.equal(missingTank.status,'caution');
      assert.ok(missingTank.warningRules.length>0);
      assert.equal(actualMissingTank.status,'insufficient_data');
      assert.ok(actualMissingTank.metadata.domainRuleCodes.includes('tank_missing'));
      assert.equal(getCompatibilityDecision(actualMissingTank,'planned_addition').addPolicy,'complete_information');
    }),
    probe('reviewed_facts', 'reviewed species facts are not blamed for user input gap', () => {
      assert.equal(missingTank.metadata.domainRuleCodes.includes('species_public_evidence_insufficient'), false);
      assert.equal(missingTank.metadata.domainRuleCodes.includes('species_identity_unresolved'), false);
    }),
    probe('action_plan', 'preview remains explicitly non-admitting and actual missing tank is a user input gap', () => {
      assert.equal(missingTankPlan.unknownReason,null);
      assert.match(buildBeginnerCompatibilityAction(missingTank).immediateAction,/初筛.*不是入缸许可/);
      assert.equal(getCompatibilityDataLimitationReason(actualMissingTank),'missing_user_input');
    }),
    ...presentationProbes(missingTank),
  ],
  { status: missingTank.status, unknownReason: missingTankPlan.unknownReason },
));

const minimalInputTank: Aquarium = {
  ...tank(60, 30, 35, 24),
  targetTemperature: '',
  equipment: { heater: false, oxygen: true },
};
const minimalInputDecision = evaluateCompatibilityDecision({
  tank: minimalInputTank,
  items: [
    { species: byId('sp_0431'), quantity: 10, origin: 'existing' },
    { species: byId('sp_0446'), quantity: 2, origin: 'candidate' },
  ],
});
const minimalInputAction = buildBeginnerCompatibilityAction(minimalInputDecision);
const minimalInputModel = buildLocalCompatibilityAssessment(minimalInputDecision);
const minimalInputPresentation = projectCompatibilityAssessmentForLocale({
  model: minimalInputModel,
  decision: minimalInputDecision,
  isEnglish: false,
});
assert.ok(minimalInputPresentation);
cases.push(makeCase(
  'minimal-user-input-specific-condition',
  '只知道缸大小和鱼种时也应给单一结论，并优先给可执行的最低条件',
  null,
  [
    probe('input_normalization', 'unreported exact temperature does not erase a usable decision', () => {
      assert.equal(minimalInputDecision.status, 'caution');
      assert.ok(minimalInputDecision.metadata.domainRuleCodes.includes('tank_temperature_unreported'));
      assert.equal(minimalInputDecision.missingData.some(rule => /temperature|filter|ph/i.test(rule.code)), false);
    }),
    probe('action_plan', 'space threshold outranks generic territorial advice', () => {
      assert.equal(minimalInputAction.verdict, 'need_information');
      assert.equal(getCompatibilityDecision(minimalInputDecision.aggregateResult,'planned_addition').addPolicy,'complete_information');
      assert.match(minimalInputAction.immediateAction,/先不要加入鱼缸/);
      assert.match(minimalInputAction.immediateAction, /100cm/);
      assert.doesNotMatch(minimalInputAction.immediateAction, /换大|改善环境|补齐|测.*pH|水温/);
    }),
    probe('presentation', 'primary copy is one conclusion + one reason + one action', () => {
      assert.equal(minimalInputPresentation.judgment, '条件混养');
      assert.equal(minimalInputPresentation.why.length, 1);
      assert.equal(minimalInputPresentation.howTo.length, 1);
      assert.match(minimalInputPresentation.why[0], /100cm/);
      assert.match(minimalInputPresentation.howTo[0], /100cm/);
      assert.doesNotMatch(minimalInputPresentation.why[0] + minimalInputPresentation.howTo[0], /pH|准确水温|过滤|判断把握|置信/);
    }),
    ...presentationProbes(minimalInputDecision),
  ],
  {
    status: minimalInputDecision.status,
    readiness: minimalInputDecision.metadata.decisionReadiness,
    judgment: minimalInputPresentation.judgment,
    reason: minimalInputPresentation.why[0],
    action: minimalInputPresentation.howTo[0],
    optionalInputSignals: minimalInputDecision.metadata.domainRuleCodes.filter(code => code.endsWith('_unreported')),
  },
));

const loadIds = ['sp_0012', 'sp_0431', 'sp_0443'];
const overloaded = evaluateCompatibilityDecision({
  tank: tank(60, 30, 35, 24),
  items: loadIds.map(id => ({ species: byId(id), quantity: 12 })),
});
const adjusted = evaluateCompatibilityDecision({
  tank: tank(60, 30, 35, 24),
  items: loadIds.map(id => ({ species: byId(id), quantity: 8 })),
});
const overloadedPlan = buildCompatibilityDecisionPlan(overloaded);
cases.push(makeCase(
  'adjustment-recheck-improves-outcome',
  '降低总负荷后重新计算并消除已知负荷风险，独立入缸缺证继续保留',
  null,
  [
    probe('whole_tank_aggregation', 'overload is detected at whole-tank level', () => {
      assert.equal(overloaded.status, 'insufficient_data');
      assert.ok(overloaded.missingData.some(rule=>rule.code==='positive_pair_direct_evidence_missing'));
      assert.ok(overloaded.warningRules.some(rule => rule.code === 'bioload_screening_high'));
    }),
    probe('action_plan', 'adjustment has recheck and whole-tank target semantics', () => {
      assert.match(overloadedPlan.expectedAfterAdjustment, /降低|负荷|重新评估/);
      assert.match(overloadedPlan.reviewCheckpoint, /降低|重新运行|稳定|负荷/);
      assert.ok(overloadedPlan.resolutionTargets.some(target => target.riskFamily === 'bioload' && target.speciesIds.length === 0));
    }),
    probe('whole_tank_aggregation', 'reduced quantities clear overload but cannot manufacture positive admission proof', () => {
      assert.equal(adjusted.status,'insufficient_data');
      assert.ok(adjusted.missingData.some(rule=>rule.code==='positive_pair_direct_evidence_missing'));
      assert.equal(getCompatibilityDecision(adjusted.aggregateResult,'planned_addition').addPolicy,'complete_information');
      assert.equal(adjusted.warningRules.some(rule => rule.code.includes('bioload')), false);
    }),
    ...presentationProbes(overloaded),
    ...presentationProbes(adjusted),
  ],
  { before: overloaded.status, after: adjusted.status, clearedRisk: 'bioload' },
));

const sixSpeciesMixedRiskDecision = evaluateCompatibilityDecision({
  tank: tank(300, 100, 80, 24),
  items: [
    ['sp_0439', 8],
    ['sp_0436', 5],
    ['sp_0431', 10],
    ['sp_0443', 6],
    ['sp_0012', 6],
    ['sp_0010', 6],
  ].map(([id, quantity], index) => ({
    species: byId(id as string),
    quantity: quantity as number,
    origin: index === 0 ? 'existing' as const : 'candidate' as const,
  })),
});
const sixSpeciesMixedRiskPlan = buildCompatibilityDecisionPlan(sixSpeciesMixedRiskDecision);
const sixSpeciesBlockingFamilies = new Set(
  sixSpeciesMixedRiskDecision.blockingRules.map(rule => getCompatibilityRuleFamily(rule.code)),
);
const sixSpeciesWarningFamilies = new Set(
  sixSpeciesMixedRiskDecision.warningRules.map(rule => getCompatibilityRuleFamily(rule.code)),
);
cases.push(makeCase(
  'six-species-hard-block-dominates-soft-risks',
  '六物种整缸同时有多项可调风险和硬阻断时，硬阻断主导但软风险不能被抹掉',
  null,
  [
    probe('pair_domain_stage_evaluation', 'six species generate all fifteen unordered pair evaluations', () => {
      assert.equal(sixSpeciesMixedRiskDecision.pairResults.length, 15);
    }),
    probe('whole_tank_aggregation', 'hard block dominates while multiple soft-risk families remain available for later re-evaluation', () => {
      assert.equal(sixSpeciesMixedRiskDecision.status, 'not_recommended');
      assert.ok(sixSpeciesBlockingFamilies.size >= 1);
      assert.ok(sixSpeciesWarningFamilies.has('aggression'));
      assert.ok(sixSpeciesWarningFamilies.has('group_size'));
      assert.ok(sixSpeciesWarningFamilies.has('ph'));
    }),
    probe('action_plan', 'primary action remains do-not-mix and machine targets stay executable', () => {
      assert.equal(sixSpeciesMixedRiskPlan.verdict, 'do_not_mix');
      assert.ok(sixSpeciesMixedRiskPlan.resolutionTargets.length >= 1);
      assert.ok(sixSpeciesMixedRiskPlan.resolutionTargets.every(target => target.criterion.trim().length > 0));
      assert.equal(sixSpeciesMixedRiskPlan.nextSteps.some(step => /直接加入|可以按当前计划加入/.test(step)), false);
    }),
    ...presentationProbes(sixSpeciesMixedRiskDecision),
  ],
  {
    status: sixSpeciesMixedRiskDecision.status,
    pairCount: sixSpeciesMixedRiskDecision.pairResults.length,
    blockingFamilies: [...sixSpeciesBlockingFamilies].sort(),
    warningFamilies: [...sixSpeciesWarningFamilies].sort(),
    resolutionTargets: sixSpeciesMixedRiskPlan.resolutionTargets,
  },
));

const stagedRiskBefore = evaluateCompatibilityDecision({
  tank: tank(60, 30, 35, 24),
  items: [
    { species: byId('sp_0431'), quantity: 10, origin: 'existing' },
    { species: byId('sp_0446'), quantity: 2, origin: 'candidate' },
  ],
});
const stagedRiskAfter = evaluateCompatibilityDecision({
  tank: tank(120, 50, 40, 24),
  items: [
    { species: byId('sp_0431'), quantity: 10, origin: 'existing' },
    { species: byId('sp_0446'), quantity: 2, origin: 'candidate' },
  ],
});
const stagedRiskBeforeAction = buildBeginnerCompatibilityAction(stagedRiskBefore);
const stagedRiskAfterAction = buildBeginnerCompatibilityAction(stagedRiskAfter);
const stagedRiskBeforePlan = buildCompatibilityDecisionPlan(stagedRiskBefore);
const stagedRiskAfterPlan = buildCompatibilityDecisionPlan(stagedRiskAfter);
cases.push(makeCase(
  'adjustment-reveals-secondary-risk',
  '先解决空间不足后必须重新计算并暴露剩余领地风险，不能重复旧动作',
  null,
  [
    probe('whole_tank_aggregation', 'before adjustment both space and territory are present', () => {
      const families = new Set(stagedRiskBefore.warningRules.map(rule => getCompatibilityRuleFamily(rule.code)));
      assert.ok(families.has('space'));
      assert.ok(families.has('territory'));
      assert.equal(stagedRiskBefore.status, 'caution');
    }),
    probe('action_plan', 'before adjustment the explicit 100cm space condition is primary', () => {
      assert.match(stagedRiskBeforeAction.immediateAction, /100cm/);
      assert.equal(stagedRiskBeforePlan.resolutionTargets[0]?.riskFamily, 'space');
    }),
    probe('whole_tank_aggregation', 'after adjustment space clears but territory remains', () => {
      const families = new Set(stagedRiskAfter.warningRules.map(rule => getCompatibilityRuleFamily(rule.code)));
      assert.equal(families.has('space'), false);
      assert.ok(families.has('territory'));
      assert.equal(stagedRiskAfter.status, 'caution');
    }),
    probe('action_plan', 're-evaluation switches to the newly exposed territory action instead of repeating the old space action', () => {
      assert.match(stagedRiskAfterAction.headline, /领地/);
      assert.doesNotMatch(stagedRiskAfterAction.immediateAction, /100cm|最低缸长/);
      assert.equal(stagedRiskAfterPlan.resolutionTargets[0]?.riskFamily, 'territory');
    }),
    ...presentationProbes(stagedRiskBefore),
    ...presentationProbes(stagedRiskAfter),
  ],
  {
    before: {
      status: stagedRiskBefore.status,
      primaryAction: stagedRiskBeforeAction.headline,
      firstTarget: stagedRiskBeforePlan.resolutionTargets[0]?.riskFamily || null,
    },
    after: {
      status: stagedRiskAfter.status,
      primaryAction: stagedRiskAfterAction.headline,
      firstTarget: stagedRiskAfterPlan.resolutionTargets[0]?.riskFamily || null,
    },
  },
));

const competingAdjustableDecision = evaluateCompatibilityDecision({
  tank: tank(100, 30, 35, 24),
  items: [
    { species: byId('sp_0431'), quantity: 10, origin: 'existing' },
    { species: byId('sp_0446'), quantity: 2, origin: 'candidate' },
  ],
});
const competingAdjustableAction = buildBeginnerCompatibilityAction(competingAdjustableDecision);
const competingAdjustablePlan = buildCompatibilityDecisionPlan(competingAdjustableDecision);
cases.push(makeCase(
  'action-priority-territory-before-soft-space',
  '多个可调风险并存时，用户主动作与机器 resolutionTargets 必须遵循同一优先级',
  'action_plan',
  [
    probe('whole_tank_aggregation', 'territory and soft space warnings coexist without a hard block', () => {
      const families = new Set(competingAdjustableDecision.warningRules.map(rule => getCompatibilityRuleFamily(rule.code)));
      assert.equal(competingAdjustableDecision.status, 'caution');
      assert.ok(families.has('territory'));
      assert.ok(families.has('space'));
      assert.equal(competingAdjustableDecision.blockingRules.length, 0);
    }),
    probe('action_plan', 'territory outranks generic soft-space warning in both human and machine action order', () => {
      assert.equal(competingAdjustablePlan.resolutionTargets[0]?.riskFamily, 'territory');
      // An explicit reviewed minimum group requirement outranks a soft volume
      // warning; territory remains the first action on both surfaces.
      assert.equal(competingAdjustablePlan.resolutionTargets[1]?.riskFamily,'group_size');
      const orderedFamilies=competingAdjustablePlan.actionSequence.map(step=>step.riskFamily);
      assert.ok(orderedFamilies.indexOf('space')>orderedFamilies.indexOf('group_size'));
      assert.match(competingAdjustableAction.headline, /领地/);
      assert.match(competingAdjustableAction.immediateAction, /遮挡|退让|分隔/);
      assert.doesNotMatch(competingAdjustableAction.immediateAction, /最低缸长|水体要求/);
    }),
    ...presentationProbes(competingAdjustableDecision),
  ],
  {
    status: competingAdjustableDecision.status,
    warningFamilies: [...new Set(competingAdjustableDecision.warningRules.map(rule => getCompatibilityRuleFamily(rule.code)))].sort(),
    primaryAction: competingAdjustableAction.headline,
    resolutionTargets: competingAdjustablePlan.resolutionTargets,
  },
));

const partialSpaceBefore = evaluateCompatibilityDecision({
  tank: tank(60, 30, 35, 24),
  items: [
    { species: byId('sp_0431'), quantity: 10, origin: 'existing' },
    { species: byId('sp_0446'), quantity: 2, origin: 'candidate' },
  ],
});
const partialSpaceAfter = evaluateCompatibilityDecision({
  tank: tank(100, 30, 35, 24),
  items: [
    { species: byId('sp_0431'), quantity: 10, origin: 'existing' },
    { species: byId('sp_0446'), quantity: 2, origin: 'candidate' },
  ],
});
const partialSpaceBeforeAction = buildBeginnerCompatibilityAction(partialSpaceBefore);
const partialSpaceAfterAction = buildBeginnerCompatibilityAction(partialSpaceAfter);
const partialSpaceBeforePlan = buildCompatibilityDecisionPlan(partialSpaceBefore);
const partialSpaceAfterPlan = buildCompatibilityDecisionPlan(partialSpaceAfter);
cases.push(makeCase(
  'partial-space-adjustment-advances-primary-action',
  '用户只完成最低缸长调整后，即使仍有普通空间提醒，也必须推进到新的首要风险',
  'action_plan',
  [
    probe('whole_tank_aggregation', 'before adjustment explicit length risk and territory coexist', () => {
      assert.ok(partialSpaceBefore.warningRules.some(rule => rule.code === 'tank_length_below_species_minimum'));
      assert.ok(partialSpaceBefore.warningRules.some(rule => getCompatibilityRuleFamily(rule.code) === 'territory'));
      assert.equal(partialSpaceBefore.status, 'caution');
    }),
    probe('action_plan', 'before adjustment every primary-action surface starts with the 100cm space requirement', () => {
      assert.match(partialSpaceBeforeAction.immediateAction, /100cm/);
      assert.equal(partialSpaceBeforePlan.resolutionTargets[0]?.riskFamily, 'space');
      assert.match(partialSpaceBeforePlan.nextSteps[0] || '', /100cm/);
    }),
    probe('whole_tank_aggregation', 'after reaching 100cm the hard length rule clears while a softer capacity warning remains', () => {
      assert.equal(partialSpaceAfter.warningRules.some(rule => rule.code === 'tank_length_below_species_minimum'), false);
      assert.ok(partialSpaceAfter.warningRules.some(rule => rule.code === 'tank_volume_below_species_minimum'));
      assert.ok(partialSpaceAfter.warningRules.some(rule => getCompatibilityRuleFamily(rule.code) === 'territory'));
      assert.equal(partialSpaceAfter.status, 'caution');
    }),
    probe('action_plan', 'partial adjustment advances the primary action to territory instead of repeating the completed 100cm step', () => {
      assert.match(partialSpaceAfterAction.headline, /领地/);
      assert.equal(partialSpaceAfterPlan.resolutionTargets[0]?.riskFamily, 'territory');
      assert.match(partialSpaceAfterPlan.nextSteps[0] || '', /遮挡|退让|分隔|领地/);
      assert.doesNotMatch(partialSpaceAfterPlan.nextSteps[0] || '', /100cm/);
    }),
    ...presentationProbes(partialSpaceBefore),
    ...presentationProbes(partialSpaceAfter),
  ],
  {
    before: {
      primaryAction: partialSpaceBeforeAction.immediateAction,
      firstNextStep: partialSpaceBeforePlan.nextSteps[0] || null,
      firstTarget: partialSpaceBeforePlan.resolutionTargets[0]?.riskFamily || null,
    },
    after: {
      primaryAction: partialSpaceAfterAction.immediateAction,
      firstNextStep: partialSpaceAfterPlan.nextSteps[0] || null,
      firstTarget: partialSpaceAfterPlan.resolutionTargets[0]?.riskFamily || null,
      remainingWarningCodes: partialSpaceAfter.warningRules.map(rule => rule.code),
    },
  },
));

const existingWithFirstCandidate = evaluateCompatibilityDecision({
  tank: tank(500, 200, 100, 25),
  items: [
    { species: byId('sp_0015'), quantity: 10, origin: 'existing' },
    { species: byId('sp_0011'), quantity: 10, origin: 'candidate' },
  ],
});
const existingWithSecondCandidate = evaluateCompatibilityDecision({
  tank: tank(500, 200, 100, 25),
  items: [
    { species: byId('sp_0015'), quantity: 10, origin: 'existing' },
    { species: byId('sp_0118'), quantity: 10, origin: 'candidate' },
  ],
});
const combinedCandidatesDecision = evaluateCompatibilityDecision({
  tank: tank(500, 200, 100, 25),
  items: [
    { species: byId('sp_0015'), quantity: 10, origin: 'existing' },
    { species: byId('sp_0011'), quantity: 10, origin: 'candidate' },
    { species: byId('sp_0118'), quantity: 10, origin: 'candidate' },
  ],
});
const combinedCandidatesPlan = buildCompatibilityDecisionPlan(combinedCandidatesDecision);
const candidateToCandidatePair = combinedCandidatesDecision.pairResults.find(pair => (
  new Set([pair.speciesA.id, pair.speciesB.id]).size === 2
  && [pair.speciesA.id, pair.speciesB.id].includes('sp_0011')
  && [pair.speciesA.id, pair.speciesB.id].includes('sp_0118')
));
cases.push(makeCase(
  'multiple-candidates-emergent-conflict',
  '两个候选单独加入都没有硬阻断时，候选彼此的新冲突仍必须改变整缸结论',
  'whole_tank_aggregation',
  [
    probe('pair_domain_stage_evaluation', 'each candidate is individually non-blocking against the existing fish', () => {
      assert.notEqual(existingWithFirstCandidate.status, 'not_recommended');
      assert.notEqual(existingWithSecondCandidate.status, 'not_recommended');
    }),
    probe('pair_domain_stage_evaluation', 'candidate-to-candidate pair is still evaluated and exposes the new predation block', () => {
      assert.ok(candidateToCandidatePair);
      assert.equal(candidateToCandidatePair.status, 'not_recommended');
      assert.ok(candidateToCandidatePair.rawResult.blockingRules.some(rule => getCompatibilityRuleFamily(rule.code) === 'predation'));
    }),
    probe('whole_tank_aggregation', 'whole-tank verdict follows the emergent candidate conflict instead of optimistic individual checks', () => {
      assert.equal(combinedCandidatesDecision.pairResults.length, 3);
      assert.equal(combinedCandidatesDecision.status, 'not_recommended');
      assert.equal(combinedCandidatesPlan.verdict, 'do_not_mix');
    }),
    probe('action_plan', 'the first machine target names the two conflicting candidates, not the unrelated existing fish', () => {
      const predationTarget = combinedCandidatesPlan.resolutionTargets.find(target => target.riskFamily === 'predation');
      assert.ok(predationTarget);
      assert.deepEqual([...predationTarget.speciesIds].sort(), ['sp_0011', 'sp_0118']);
    }),
    ...presentationProbes(combinedCandidatesDecision),
  ],
  {
    individualStatuses: {
      firstCandidate: existingWithFirstCandidate.status,
      secondCandidate: existingWithSecondCandidate.status,
    },
    combinedStatus: combinedCandidatesDecision.status,
    candidatePairStatus: candidateToCandidatePair?.status || null,
    resolutionTargets: combinedCandidatesPlan.resolutionTargets,
  },
));

const hardBlockWithUnknown = evaluateCompatibilityDecision({
  tank: tank(500, 200, 100, 25),
  items: [
    { species: byId('sp_0049'), quantity: 1, origin: 'existing' },
    { species: byId('sp_0431'), quantity: 10, origin: 'candidate' },
    { species: byId('sp_0474'), quantity: 6, origin: 'candidate' },
  ],
});
const hardBlockWithUnknownPlan = buildCompatibilityDecisionPlan(hardBlockWithUnknown);
cases.push(makeCase(
  'hard-block-dominates-nondominant-unknown',
  '已知硬阻断与身份/证据未知同时存在时，硬阻断直接阻止混养，但未知信息仍必须保留',
  'whole_tank_aggregation',
  [
    probe('identity_resolution', 'non-dominant unresolved identity remains visible in the aggregated evidence boundary', () => {
      assert.ok(hardBlockWithUnknown.missingData.length > 0);
      assert.equal(getCompatibilityDataLimitationReason(hardBlockWithUnknown), 'unresolved_identity');
      assert.ok(allCodes(hardBlockWithUnknown).has('species_identity_unresolved'));
    }),
    probe('whole_tank_aggregation', 'known hard block dominates the final verdict instead of being overwritten by unknown status', () => {
      assert.equal(hardBlockWithUnknown.status, 'not_recommended');
      assert.ok(hardBlockWithUnknown.blockingRules.some(rule => getCompatibilityRuleFamily(rule.code) === 'predation'));
      assert.ok(hardBlockWithUnknown.blockingRules.some(rule => getCompatibilityRuleFamily(rule.code) === 'housing'));
    }),
    probe('action_plan', 'user is told not to mix now; the non-dominant unknown is not promoted above the known hard block', () => {
      assert.equal(hardBlockWithUnknownPlan.verdict, 'do_not_mix');
      assert.equal(hardBlockWithUnknownPlan.unknownReason, null);
      assert.equal(hardBlockWithUnknownPlan.resolutionTargets.some(target => target.riskFamily === 'missing_information'), false);
      assert.equal(hardBlockWithUnknownPlan.nextSteps.some(step => /先补齐|暂时无法判断/.test(step)), false);
    }),
    ...presentationProbes(hardBlockWithUnknown),
  ],
  {
    status: hardBlockWithUnknown.status,
    dataLimitation: getCompatibilityDataLimitationReason(hardBlockWithUnknown),
    missingCodes: hardBlockWithUnknown.missingData.map(rule => rule.code),
    blockingFamilies: [...new Set(hardBlockWithUnknown.blockingRules.map(rule => getCompatibilityRuleFamily(rule.code)))].sort(),
    planVerdict: hardBlockWithUnknownPlan.verdict,
  },
));

const orderedAdjustableDecision = evaluateCompatibilityDecision({
  tank: tank(100, 40, 40, 24),
  items: [
    { species: byId('sp_0436'), quantity: 5, origin: 'existing' },
    { species: byId('sp_0431'), quantity: 10, origin: 'candidate' },
    { species: byId('sp_0443'), quantity: 6, origin: 'candidate' },
    { species: byId('sp_0012'), quantity: 6, origin: 'candidate' },
    { species: byId('sp_0010'), quantity: 6, origin: 'candidate' },
  ],
});
const orderedAdjustablePlan = buildCompatibilityDecisionPlan(orderedAdjustableDecision);
cases.push(makeCase(
  'multi-cause-ordered-action-sequence',
  '三个以上已知可调风险同时存在时，即使入缸证明不足也保留处理顺序，主层只推进当前一步',
  'action_plan',
  [
    probe('whole_tank_aggregation', 'admission proof is incomplete while at least three independently known adjustable families remain', () => {
      const families = new Set(orderedAdjustableDecision.warningRules.map(rule => getCompatibilityRuleFamily(rule.code)));
      assert.equal(orderedAdjustableDecision.status,'insufficient_data');
      assert.ok(orderedAdjustableDecision.missingData.every(rule=>rule.code.startsWith('positive_')));
      assert.equal(orderedAdjustablePlan.verdict,'need_information');
      assert.match(orderedAdjustablePlan.nextSteps[0]||'',/先不要加入鱼缸/);
      assert.ok(families.size >= 3);
      assert.equal(orderedAdjustableDecision.blockingRules.length, 0);
    }),
    probe('action_plan', 'actionSequence keeps at least three ordered pending actions with exactly one current step', () => {
      assert.ok(orderedAdjustablePlan.actionSequence.length >= 3);
      assert.equal(orderedAdjustablePlan.actionSequence.filter(step => step.state === 'current').length, 1);
      assert.equal(orderedAdjustablePlan.actionSequence[0]?.state, 'current');
      assert.ok(orderedAdjustablePlan.actionSequence.slice(1, 3).every(step => step.state === 'next'));
      assert.ok(orderedAdjustablePlan.actionSequence.every((step, index) => step.order === index + 1));
      assert.ok(orderedAdjustablePlan.actionSequence.every(step => step.sourceRuleCode && step.resolutionTarget.criterion));
    }),
    probe('action_plan', 'adjustable aggression uses conditional mitigation language rather than falsely becoming a hard stop', () => {
      const first = orderedAdjustablePlan.actionSequence[0];
      assert.equal(first?.riskFamily, 'aggression');
      assert.match(first?.action || '', /加入.*前|遮挡|退让/);
      assert.doesNotMatch(first?.action || '', /^不要加入/);
      assert.equal(first?.resolutionTarget.resolutionMode, 'behavioral_recheck');
    }),
    ...presentationProbes(orderedAdjustableDecision),
  ],
  {
    status: orderedAdjustableDecision.status,
    warningFamilies: [...new Set(orderedAdjustableDecision.warningRules.map(rule => getCompatibilityRuleFamily(rule.code)))].sort(),
    actionSequence: orderedAdjustablePlan.actionSequence,
  },
));

cases.push(makeCase(
  'action-sequence-advances-after-first-step',
  '第一步完成并重新评估后，旧步骤退出 active sequence，第二风险自动成为 current',
  'action_plan',
  [
    probe('action_plan', 'before adjustment the explicit length rule is the current action', () => {
      assert.equal(partialSpaceBeforePlan.actionSequence[0]?.state, 'current');
      assert.equal(partialSpaceBeforePlan.actionSequence[0]?.riskFamily, 'space');
      assert.equal(partialSpaceBeforePlan.actionSequence[0]?.sourceRuleCode, 'tank_length_below_species_minimum');
    }),
    probe('action_plan', 'after the 100cm threshold is met the completed length rule disappears and territory becomes current', () => {
      assert.equal(partialSpaceAfterPlan.actionSequence.some(step => step.sourceRuleCode === 'tank_length_below_species_minimum'), false);
      assert.equal(partialSpaceAfterPlan.actionSequence[0]?.state, 'current');
      assert.equal(partialSpaceAfterPlan.actionSequence[0]?.riskFamily, 'territory');
    }),
    ...presentationProbes(partialSpaceAfter),
  ],
  {
    beforeSequence: partialSpaceBeforePlan.actionSequence,
    afterSequence: partialSpaceAfterPlan.actionSequence,
  },
));

cases.push(makeCase(
  'hard-stop-defers-soft-actions',
  '硬阻断与多个软风险共存时，硬阻断先处理，软风险保留但延期，避免制造“优化后就能混养”的错觉',
  'action_plan',
  [
    probe('action_plan', 'hard-block steps occupy the active front of the sequence', () => {
      assert.equal(sixSpeciesMixedRiskDecision.status, 'not_recommended');
      assert.equal(sixSpeciesMixedRiskPlan.actionSequence[0]?.state, 'current');
      assert.equal(sixSpeciesMixedRiskPlan.actionSequence[0]?.blockedByHardStop, false);
      assert.equal(sixSpeciesMixedRiskPlan.actionSequence[0]?.resolutionTarget.resolutionMode, 'deterministic_clearance');
    }),
    probe('action_plan', 'soft warnings remain internally available but are explicitly deferred behind the hard stop', () => {
      const deferred = sixSpeciesMixedRiskPlan.actionSequence.filter(step => step.state === 'deferred');
      assert.ok(deferred.length >= 1);
      assert.ok(deferred.every(step => step.blockedByHardStop));
      assert.ok(deferred.some(step => ['group_size', 'ph', 'reviewed_pair_rule'].includes(step.riskFamily)));
    }),
    probe('presentation', 'primary user layer remains one reason and one action despite the larger internal sequence', () => {
      const model = buildLocalCompatibilityAssessment(sixSpeciesMixedRiskDecision);
      const presentation = projectCompatibilityAssessmentForLocale({ model, decision: sixSpeciesMixedRiskDecision, isEnglish: false });
      assert.ok(presentation);
      assert.equal(presentation.why.length, 1);
      assert.equal(presentation.howTo.length, 1);
      assert.ok(presentation.plan.actionSequence.filter(step => step.state !== 'deferred').length >= 1);
    }),
  ],
  {
    status: sixSpeciesMixedRiskDecision.status,
    actionSequence: sixSpeciesMixedRiskPlan.actionSequence,
  },
));

cases.push(makeCase(
  'emergent-candidate-hard-block-leads-sequence',
  '两个候选之间新出现硬阻断时，处理链第一步必须精确指向冲突候选 pair',
  'action_plan',
  [
    probe('action_plan', 'candidate-to-candidate predation is the current sequence step', () => {
      const first = combinedCandidatesPlan.actionSequence[0];
      assert.equal(first?.state, 'current');
      assert.equal(first?.riskFamily, 'predation');
      assert.equal(first?.resolutionTarget.resolutionMode, 'deterministic_clearance');
      assert.deepEqual([...first!.resolutionTarget.speciesIds].sort(), ['sp_0011', 'sp_0118']);
    }),
    probe('action_plan', 'secondary risks cannot outrank the emergent hard block', () => {
      assert.equal(combinedCandidatesPlan.actionSequence[0]?.blockedByHardStop, false);
      assert.ok(combinedCandidatesPlan.actionSequence
        .filter(step => step.state === 'deferred')
        .every(step => step.blockedByHardStop));
    }),
    ...presentationProbes(combinedCandidatesDecision),
  ],
  {
    status: combinedCandidatesDecision.status,
    actionSequence: combinedCandidatesPlan.actionSequence,
  },
));


const hardPredationSmallTank = decisionFor([['sp_0011', 8], ['sp_0048', 1]], tank(60, 30, 35, 24));
const hardPredationLargeTank = decisionFor([['sp_0011', 8], ['sp_0048', 1]], tank(300, 100, 80, 24));
const hardPredationSmallPlan = buildCompatibilityDecisionPlan(hardPredationSmallTank);
const hardPredationLargePlan = buildCompatibilityDecisionPlan(hardPredationLargeTank);
cases.push(makeCase(
  'hard-predation-survives-space-adjustment',
  '捕食硬阻断与空间条件同时存在时，扩大鱼缸只能清除空间风险，不能暗示捕食风险可修复',
  'action_plan',
  [
    probe('pair_domain_stage_evaluation', 'small tank contains both predation hard block and space pressure', () => {
      assert.equal(hardPredationSmallTank.status, 'not_recommended');
      assert.ok(hardPredationSmallTank.blockingRules.some(rule => getCompatibilityRuleFamily(rule.code) === 'predation'));
      assert.ok(
        [...hardPredationSmallTank.blockingRules, ...hardPredationSmallTank.warningRules]
          .some(rule => getCompatibilityRuleFamily(rule.code) === 'space'),
      );
    }),
    probe('action_plan', 'hard predation remains current before the adjustable space step', () => {
      assert.equal(hardPredationSmallPlan.actionSequence[0]?.riskFamily, 'predation');
      assert.equal(hardPredationSmallPlan.actionSequence[0]?.state, 'current');
      assert.ok(hardPredationSmallPlan.actionSequence.some(step => step.riskFamily === 'space'));
    }),
    probe('pair_domain_stage_evaluation', 'larger tank clears space but cannot clear predation', () => {
      assert.equal(hardPredationLargeTank.status, 'not_recommended');
      assert.ok(hardPredationLargeTank.blockingRules.some(rule => getCompatibilityRuleFamily(rule.code) === 'predation'));
      assert.equal(
        [...hardPredationLargeTank.blockingRules, ...hardPredationLargeTank.warningRules]
          .some(rule => getCompatibilityRuleFamily(rule.code) === 'space'),
        false,
      );
    }),
    probe('action_plan', 'after space adjustment the plan still starts with predation and does not imply tank expansion fixed the combination', () => {
      assert.equal(hardPredationLargePlan.verdict, 'do_not_mix');
      assert.equal(hardPredationLargePlan.actionSequence[0]?.riskFamily, 'predation');
      assert.match(hardPredationLargePlan.nextSteps[0] || '', /捕食|更换|不要加入|分隔/);
      assert.doesNotMatch(hardPredationLargePlan.nextSteps[0] || '', /扩大|升级鱼缸|缸长/);
    }),
    ...presentationProbes(hardPredationLargeTank),
  ],
  {
    before: {
      status: hardPredationSmallTank.status,
      actionSequence: hardPredationSmallPlan.actionSequence,
    },
    after: {
      status: hardPredationLargeTank.status,
      actionSequence: hardPredationLargePlan.actionSequence,
    },
  },
));

const groupTerritoryBefore = decisionFor([['sp_0012', 1], ['sp_0015', 1]], largeTank);
const groupTerritoryAfter = decisionFor([['sp_0012', 6], ['sp_0015', 1]], largeTank);
const groupTerritoryBeforePlan = buildCompatibilityDecisionPlan(groupTerritoryBefore);
const groupTerritoryAfterPlan = buildCompatibilityDecisionPlan(groupTerritoryAfter);
cases.push(makeCase(
  'group-size-adjustment-clears-only-group-risk',
  '补足群游数量后，group-size 风险必须退出，剩余 territory 风险继续成为下一决策依据',
  'action_plan',
  [
    probe('pair_domain_stage_evaluation', 'before adjustment both territory and group-size risks are present', () => {
      const families = new Set(groupTerritoryBefore.warningRules.map(rule => getCompatibilityRuleFamily(rule.code)));
      assert.equal(groupTerritoryBefore.status, 'caution');
      assert.ok(families.has('territory'));
      assert.ok(families.has('group_size'));
    }),
    probe('pair_domain_stage_evaluation', 'reviewed group minimum clears only group-size after quantity adjustment', () => {
      const families = new Set(groupTerritoryAfter.warningRules.map(rule => getCompatibilityRuleFamily(rule.code)));
      assert.equal(groupTerritoryAfter.status, 'caution');
      assert.ok(families.has('territory'));
      assert.equal(families.has('group_size'), false);
    }),
    probe('action_plan', 'stale group-size action disappears while territory remains actionable', () => {
      assert.ok(groupTerritoryBeforePlan.actionSequence.some(step => step.riskFamily === 'group_size'));
      assert.equal(groupTerritoryAfterPlan.actionSequence.some(step => step.riskFamily === 'group_size'), false);
      assert.equal(groupTerritoryAfterPlan.actionSequence[0]?.riskFamily, 'territory');
    }),
    ...presentationProbes(groupTerritoryAfter),
  ],
  {
    beforeSequence: groupTerritoryBeforePlan.actionSequence,
    afterSequence: groupTerritoryAfterPlan.actionSequence,
  },
));

const missingLengthTank: Aquarium = {
  ...tank(120, 30, 35, 24),
  dimensions: { length: '', width: '30', height: '35' },
  targetTemperature: '',
};
const missingLengthDecision = evaluateCompatibilityDecision({
  tank: missingLengthTank,
  items: [
    { species: byId('sp_0431'), quantity: 10, origin: 'existing' },
    { species: byId('sp_0446'), quantity: 2, origin: 'candidate' },
  ],
});
const missingLengthPlan = buildCompatibilityDecisionPlan(missingLengthDecision);
const missingLengthAction = buildBeginnerCompatibilityAction(missingLengthDecision);
cases.push(makeCase(
  'missing-critical-tank-length-only',
  '存在已审核最低缸长条件时，只缺缸长就只问这个决策关键输入；未填准确水温不能伪造成无共同适温区间',
  'action_plan',
  [
    probe('pair_domain_stage_evaluation', 'missing length is decision-critical while exact temperature is informational for this reviewed pair', () => {
      assert.equal(missingLengthDecision.status, 'insufficient_data');
      assert.ok(missingLengthDecision.metadata.domainRuleCodes.includes('tank_volume_missing'));
      assert.ok(missingLengthDecision.metadata.domainRuleCodes.includes('tank_temperature_unreported'));
      assert.equal(missingLengthDecision.metadata.domainRuleCodes.includes('temperature_range_conflict'), false);
    }),
    probe('action_plan', 'effective missing-data set does not re-promote informational exact temperature', () => {
      assert.equal(
        missingLengthDecision.missingData.some(rule => /temperature/.test(rule.code)),
        false,
      );
    }),
    probe('action_plan', 'current step asks for tank length/size instead of fabricating a temperature incompatibility', () => {
      assert.equal(missingLengthPlan.actionSequence[0]?.riskFamily, 'space');
      assert.match(missingLengthPlan.actionSequence[0]?.action || '', /缸长|鱼缸尺寸|长度/);
      assert.doesNotMatch(missingLengthPlan.actionSequence[0]?.action || '', /没有安全的长期共同适温区间|分缸或更换组合/);
      assert.match(missingLengthAction.immediateAction, /缸长|鱼缸尺寸|长度/);
      assert.doesNotMatch(missingLengthAction.immediateAction, /水温|pH|硬度/);
    }),
    ...presentationProbes(missingLengthDecision),
  ],
  {
    status: missingLengthDecision.status,
    domainRuleCodes: missingLengthDecision.metadata.domainRuleCodes,
    missingCodes: missingLengthDecision.missingData.map(rule => rule.code),
    actionSequence: missingLengthPlan.actionSequence,
    primaryAction: missingLengthAction.immediateAction,
  },
));

const multipleHardPairDecision = evaluateCompatibilityDecision({
  tank: tank(300, 100, 80, 24),
  items: [
    { species: byId('sp_0049'), quantity: 1, origin: 'existing' },
    { species: byId('sp_0011'), quantity: 8, origin: 'candidate' },
    { species: byId('sp_0446'), quantity: 2, origin: 'candidate' },
    { species: byId('sp_0431'), quantity: 10, origin: 'candidate' },
    { species: byId('sp_0058'), quantity: 5, origin: 'candidate' },
  ],
});
const multipleHardPairPlan = buildCompatibilityDecisionPlan(multipleHardPairDecision);
const multipleHardPairPresentation = getCompatibilityPresentation(multipleHardPairDecision);
const hardPairIds = multipleHardPairDecision.pairResults
  .filter(pair => pair.status === 'not_recommended')
  .map(pair => pair.pairId);
cases.push(makeCase(
  'multiple-hard-blocking-pairs-one-primary-output',
  '5 个物种出现多个不同 pair 硬阻断时，内部保留全部 blocker，但用户主层仍只给一个 dominant 原因和一个动作',
  'presentation',
  [
    probe('whole_tank_aggregation', 'multiple distinct pairs independently contribute hard blocks; territorial warnings stay deferred', () => {
      assert.equal(multipleHardPairDecision.status, 'not_recommended');
      assert.ok(new Set(hardPairIds).size >= 3);
      const families = new Set(multipleHardPairDecision.blockingRules.map(rule => getCompatibilityRuleFamily(rule.code)));
      assert.ok(families.has('predation'));
      assert.ok(families.has('housing'));
      assert.ok(!families.has('territory'));
      assert.ok(multipleHardPairDecision.warningRules.some(rule=>rule.code==='territorial_conflict'));
      assert.ok(multipleHardPairDecision.missingData.some(rule=>rule.code==='positive_pair_direct_evidence_missing'));
      assert.equal(getCompatibilityDecision(multipleHardPairDecision.aggregateResult,'planned_addition').addPolicy,'block');
    }),
    probe('action_plan', 'machine sequence retains actual blocking families and deferred territorial risks', () => {
      const hardSteps = multipleHardPairPlan.actionSequence.filter(step => !step.blockedByHardStop);
      assert.deepEqual(hardSteps.map(step=>step.riskFamily),['housing','predation']);
      assert.ok(multipleHardPairPlan.actionSequence.some(step=>step.riskFamily==='territory'&&step.blockedByHardStop&&step.state==='deferred'));
      assert.equal(hardSteps[0]?.state, 'current');
      assert.equal(hardSteps.slice(1).every(step => step.state === 'next'), true);
    }),
    probe('presentation', 'primary card exposes only one dominant reason and one action', () => {
      assert.ok(multipleHardPairPresentation.primaryReason.trim().length > 0);
      assert.ok(multipleHardPairPresentation.primaryActionText.trim().length > 0);
      assert.equal(multipleHardPairPresentation.detailsLabel, '查看依据');
    }),
    ...presentationProbes(multipleHardPairDecision),
  ],
  {
    status: multipleHardPairDecision.status,
    hardPairIds,
    blockingFamilies: [...new Set(multipleHardPairDecision.blockingRules.map(rule => getCompatibilityRuleFamily(rule.code)))],
    actionSequence: multipleHardPairPlan.actionSequence,
  },
));

const removeBlockerBefore = evaluateCompatibilityDecision({
  tank: tank(120, 50, 40, 24),
  items: [
    { species: byId('sp_0049'), quantity: 1, origin: 'existing' },
    { species: byId('sp_0431'), quantity: 10, origin: 'candidate' },
    { species: byId('sp_0446'), quantity: 2, origin: 'candidate' },
  ],
});
const removeBlockerAfter = evaluateCompatibilityDecision({
  tank: tank(120, 50, 40, 24),
  items: [
    { species: byId('sp_0431'), quantity: 10, origin: 'existing' },
    { species: byId('sp_0446'), quantity: 2, origin: 'candidate' },
  ],
});
const removeBlockerAfterPlan = buildCompatibilityDecisionPlan(removeBlockerAfter);
cases.push(makeCase(
  'remove-hard-blocker-reveals-caution',
  '移除导致硬阻断的物种后，重新评估必须露出剩余 caution，不能错误跳成 compatible，也不能残留旧 hard-stop action',
  'action_plan',
  [
    probe('whole_tank_aggregation', 'before removal the whole tank is hard blocked', () => {
      assert.equal(removeBlockerBefore.status, 'not_recommended');
      assert.ok(removeBlockerBefore.blockingRules.length > 0);
    }),
    probe('whole_tank_aggregation', 'after removal the remaining reviewed pair is caution rather than compatible', () => {
      assert.equal(removeBlockerAfter.status, 'caution');
      assert.ok(removeBlockerAfter.warningRules.some(rule => getCompatibilityRuleFamily(rule.code) === 'territory'));
      assert.equal(removeBlockerAfter.blockingRules.length, 0);
    }),
    probe('action_plan', 're-evaluation drops stale predation/housing hard-stop actions and surfaces territory', () => {
      assert.equal(removeBlockerAfterPlan.actionSequence[0]?.riskFamily, 'territory');
      assert.equal(removeBlockerAfterPlan.actionSequence.some(step => ['predation', 'housing'].includes(step.riskFamily)), false);
      assert.doesNotMatch(removeBlockerAfterPlan.nextSteps.join(' '), /捕食|单养/);
    }),
    ...presentationProbes(removeBlockerAfter),
  ],
  {
    beforeStatus: removeBlockerBefore.status,
    afterStatus: removeBlockerAfter.status,
    afterSequence: removeBlockerAfterPlan.actionSequence,
  },
));

const fryTransition = evaluateTankCompatibility({
  scope: 'species_only',
  existingSpecies: [{ species: byId('sp_0042'), record: { quantity: 8 } }],
  candidateSpecies: byId('sp_0434'),
  candidateLifeStage: 'fry',
});
const adultTransition = evaluateTankCompatibility({
  scope: 'species_only',
  existingSpecies: [{ species: byId('sp_0042'), record: { quantity: 8 } }],
  candidateSpecies: byId('sp_0434'),
  candidateLifeStage: 'adult',
});
const fryTransitionAction = buildBeginnerCompatibilityAction(fryTransition as unknown as CompatibilityDecision);
const adultTransitionAction = buildBeginnerCompatibilityAction(adultTransition as unknown as CompatibilityDecision);
cases.push(makeCase(
  'life-stage-recheck-clears-stale-fry-action',
  '同一组合从鱼苗切换到成鱼阶段后，fry 硬阻断和隔离动作必须退出，重新露出当前阶段真实风险',
  'action_plan',
  [
    probe('pair_domain_stage_evaluation', 'fry state has explicit life-stage hard block', () => {
      assert.equal(fryTransition.status, 'not_recommended');
      assert.ok(fryTransition.blockingRules.some(rule => rule.code === 'fry_predation_risk'));
    }),
    probe('pair_domain_stage_evaluation', 'adult state removes fry-only hard block', () => {
      assert.equal(adultTransition.blockingRules.some(rule => rule.code === 'fry_predation_risk'), false);
      assert.equal(adultTransition.status, 'caution');
    }),
    probe('action_plan', 'adult recheck does not retain stale fry isolation action', () => {
      assert.ok(fryTransitionAction.sourceRuleCodes.includes('fry_predation_risk'));
      assert.equal(adultTransitionAction.sourceRuleCodes.includes('fry_predation_risk'), false);
      assert.doesNotMatch(adultTransitionAction.immediateAction, /鱼苗|育苗|脱离鱼苗阶段/);
      assert.match(adultTransitionAction.immediateAction, /至少|数量|群游/);
    }),
  ],
  {
    fry: { status: fryTransition.status, action: fryTransitionAction.immediateAction },
    adult: { status: adultTransition.status, action: adultTransitionAction.immediateAction },
  },
));

const duplicateGroupBefore = evaluateCompatibilityDecision({
  tank: tank(45, 25, 25, 24),
  items: [
    { species: byId('sp_0431'), quantity: 2, origin: 'existing' },
    { species: byId('sp_0431'), quantity: 4, origin: 'candidate' },
    { species: byId('sp_0443'), quantity: 8, origin: 'candidate' },
  ],
});
const duplicateGroupAfter = evaluateCompatibilityDecision({
  tank: tank(45, 25, 25, 24),
  items: [
    { species: byId('sp_0431'), quantity: 2, origin: 'existing' },
    { species: byId('sp_0431'), quantity: 6, origin: 'candidate' },
    { species: byId('sp_0443'), quantity: 8, origin: 'candidate' },
  ],
});
const duplicateGroupBeforePlan = buildCompatibilityDecisionPlan(duplicateGroupBefore);
const duplicateGroupAfterPlan = buildCompatibilityDecisionPlan(duplicateGroupAfter);
cases.push(makeCase(
  'duplicate-quantity-group-size-bioload',
  'existing + candidate 同物种拆行必须先合并数量；达到 reviewed 8 条后 group-size 清除，但独立的空间/bioload 风险继续存在',
  'action_plan',
  [
    probe('input_normalization', 'split neon rows merge into the exact whole-tank quantity', () => {
      assert.equal(duplicateGroupBefore.assessmentItems?.find(item => item.speciesId === 'sp_0431')?.quantity, 6);
      assert.equal(duplicateGroupAfter.assessmentItems?.find(item => item.speciesId === 'sp_0431')?.quantity, 8);
    }),
    probe('pair_domain_stage_evaluation', 'below reviewed group minimum keeps group-size warning', () => {
      assert.ok(duplicateGroupBefore.warningRules.some(rule => getCompatibilityRuleFamily(rule.code) === 'group_size'));
    }),
    probe('pair_domain_stage_evaluation', 'reaching reviewed group minimum clears group-size but preserves independent capacity risks', () => {
      const families = new Set(duplicateGroupAfter.warningRules.map(rule => getCompatibilityRuleFamily(rule.code)));
      assert.equal(families.has('group_size'), false);
      assert.ok(families.has('space'));
      assert.ok(families.has('bioload'));
    }),
    probe('action_plan', 'post-adjustment sequence contains no stale group-size step', () => {
      assert.ok(duplicateGroupBeforePlan.actionSequence.some(step => step.riskFamily === 'group_size'));
      const beforeGroupStep = duplicateGroupBeforePlan.actionSequence.find(step => step.riskFamily === 'group_size');
      assert.equal(beforeGroupStep?.sourceRuleCode, 'minimum_group_not_met');
      assert.match(beforeGroupStep?.action || '', /从 6 调整到至少 8 条\/只/);
      assert.match(beforeGroupStep?.resolutionTarget.criterion || '', /红绿灯 数量达到至少 8 条\/只/);
      assert.equal(duplicateGroupAfterPlan.actionSequence.some(step => step.riskFamily === 'group_size'), false);
      assert.ok(duplicateGroupAfterPlan.actionSequence.some(step => step.riskFamily === 'bioload'));
    }),
    ...presentationProbes(duplicateGroupAfter),
  ],
  {
    beforeItems: duplicateGroupBefore.assessmentItems,
    afterItems: duplicateGroupAfter.assessmentItems,
    beforeSequence: duplicateGroupBeforePlan.actionSequence,
    afterSequence: duplicateGroupAfterPlan.actionSequence,
  },
));

const orderStableHardBlockItems = [
  { species: byId('sp_0049'), quantity: 1, origin: 'existing' as const },
  { species: byId('sp_0011'), quantity: 8, origin: 'candidate' as const },
  { species: byId('sp_0446'), quantity: 2, origin: 'candidate' as const },
  { species: byId('sp_0431'), quantity: 10, origin: 'candidate' as const },
  { species: byId('sp_0058'), quantity: 5, origin: 'candidate' as const },
];
const orderStableHardBlockA = evaluateCompatibilityDecision({
  tank: tank(300, 100, 80, 24),
  items: orderStableHardBlockItems,
});
const orderStableHardBlockB = evaluateCompatibilityDecision({
  tank: tank(300, 100, 80, 24),
  items: [
    orderStableHardBlockItems[0],
    orderStableHardBlockItems[4],
    orderStableHardBlockItems[3],
    orderStableHardBlockItems[2],
    orderStableHardBlockItems[1],
  ],
});
const orderStableHardBlockPlanA = buildCompatibilityDecisionPlan(orderStableHardBlockA);
const orderStableHardBlockPlanB = buildCompatibilityDecisionPlan(orderStableHardBlockB);
const orderStableHardBlockPresentationA = getCompatibilityPresentation(orderStableHardBlockA);
const orderStableHardBlockPresentationB = getCompatibilityPresentation(orderStableHardBlockB);
const sequenceSignature = (decisionPlan: ReturnType<typeof buildCompatibilityDecisionPlan>) => (
  decisionPlan.actionSequence.map(step => ({
    riskFamily: step.riskFamily,
    sourceRuleCode: step.sourceRuleCode,
    speciesIds: [...step.resolutionTarget.speciesIds].sort(),
    state: step.state,
  }))
);
cases.push(makeCase(
  'hard-block-order-invariant',
  '同一多 hard-block 鱼缸只改变录入顺序时，dominant blocker、处理对象和主层文案必须稳定，不能随数组顺序抖动',
  'action_plan',
  [
    probe('whole_tank_aggregation', 'reordering identical livestock preserves canonical whole-tank verdict', () => {
      assert.equal(orderStableHardBlockA.status, 'not_recommended');
      assert.equal(orderStableHardBlockB.status, orderStableHardBlockA.status);
      assert.deepEqual(
        [...new Set(orderStableHardBlockB.blockingRules.map(rule => getCompatibilityRuleFamily(rule.code)))].sort(),
        [...new Set(orderStableHardBlockA.blockingRules.map(rule => getCompatibilityRuleFamily(rule.code)))].sort(),
      );
    }),
    probe('action_plan', 'same-priority hard blockers use deterministic species/rule tie-breaks', () => {
      assert.deepEqual(sequenceSignature(orderStableHardBlockPlanB), sequenceSignature(orderStableHardBlockPlanA));
      assert.equal(orderStableHardBlockPlanA.actionSequence[0]?.riskFamily, 'housing');
      assert.deepEqual(orderStableHardBlockPlanA.actionSequence[0]?.resolutionTarget.speciesIds.sort(), ['sp_0049']);
    }),
    probe('presentation', 'primary verdict reason and action stay identical after reorder', () => {
      assert.equal(orderStableHardBlockPresentationB.headline, orderStableHardBlockPresentationA.headline);
      assert.equal(orderStableHardBlockPresentationB.primaryReason, orderStableHardBlockPresentationA.primaryReason);
      assert.equal(orderStableHardBlockPresentationB.primaryActionText, orderStableHardBlockPresentationA.primaryActionText);
    }),
    ...presentationProbes(orderStableHardBlockA),
    ...presentationProbes(orderStableHardBlockB),
  ],
  {
    status: orderStableHardBlockA.status,
    sequence: sequenceSignature(orderStableHardBlockPlanA),
    primaryReason: orderStableHardBlockPresentationA.primaryReason,
    primaryAction: orderStableHardBlockPresentationA.primaryActionText,
  },
));

const threeStageInitial = evaluateCompatibilityDecision({
  tank: tank(120, 50, 40, 24),
  items: [
    { species: byId('sp_0049'), quantity: 1, origin: 'existing' },
    { species: byId('sp_0431'), quantity: 10, origin: 'candidate' },
    { species: byId('sp_0446'), quantity: 2, origin: 'candidate' },
  ],
});
const threeStageMiddle = evaluateCompatibilityDecision({
  tank: tank(120, 50, 40, 24),
  items: [
    { species: byId('sp_0431'), quantity: 10, origin: 'existing' },
    { species: byId('sp_0446'), quantity: 2, origin: 'candidate' },
  ],
});
const threeStageFinal = evaluateCompatibilityDecision({
  tank: tank(120, 50, 40, 24),
  items: [
    { species: byId('sp_0431'), quantity: 10, origin: 'existing' },
  ],
});
const threeStageInitialPlan = buildCompatibilityDecisionPlan(threeStageInitial);
const threeStageMiddlePlan = buildCompatibilityDecisionPlan(threeStageMiddle);
const threeStageFinalPlan = buildCompatibilityDecisionPlan(threeStageFinal);
cases.push(makeCase(
  'three-stage-recheck-advances-to-compatible',
  '连续调整后按当前鱼缸重算：清除硬阻断和领地风险后，只剩单一物种时提示尚未形成混养配对，不残留旧动作',
  'action_plan',
  [
    probe('whole_tank_aggregation', 'initial state is hard blocked', () => {
      assert.equal(threeStageInitial.status, 'not_recommended');
      assert.equal(threeStageInitialPlan.actionSequence[0]?.riskFamily, 'housing');
    }),
    probe('action_plan', 'after removing the hard blocker only the remaining territory action becomes current', () => {
      assert.equal(threeStageMiddle.status, 'caution');
      assert.equal(threeStageMiddlePlan.actionSequence[0]?.riskFamily, 'territory');
      assert.equal(threeStageMiddlePlan.actionSequence.some(step => ['predation', 'housing'].includes(step.riskFamily)), false);
    }),
    probe('action_plan', 'after resolving the second conflict no stale action survives', () => {
      assert.equal(threeStageFinal.status,'insufficient_data');
      assert.deepEqual(threeStageFinal.missingData.map(rule=>rule.code),['positive_pair_not_selected']);
      assert.deepEqual(threeStageFinalPlan.actionSequence.map(step=>step.sourceRuleCode),['positive_pair_not_selected']);
      assert.equal(threeStageFinalPlan.unknownReason,'missing_user_input');
      assert.match(buildBeginnerCompatibilityAction(threeStageFinal).immediateAction,/另一种生物|第二种生物/);
      assert.equal(threeStageFinal.blockingRules.length, 0);
      assert.equal(threeStageFinal.warningRules.length, 0);
      assert.doesNotMatch(threeStageFinalPlan.nextSteps.join(' '), /捕食|单养|领地|分隔/);
    }),
    ...presentationProbes(threeStageInitial),
    ...presentationProbes(threeStageMiddle),
    ...presentationProbes(threeStageFinal),
  ],
  {
    statuses: [threeStageInitial.status, threeStageMiddle.status, threeStageFinal.status],
    firstFamilies: [
      threeStageInitialPlan.actionSequence[0]?.riskFamily || null,
      threeStageMiddlePlan.actionSequence[0]?.riskFamily || null,
      threeStageFinalPlan.actionSequence[0]?.riskFamily || null,
    ],
  },
));

const groupThresholdBelow = duplicateGroupBefore;
const groupThresholdAt = duplicateGroupAfter;
const groupThresholdAbove = evaluateCompatibilityDecision({
  tank: tank(45, 25, 25, 24),
  items: [
    { species: byId('sp_0431'), quantity: 2, origin: 'existing' },
    { species: byId('sp_0431'), quantity: 8, origin: 'candidate' },
    { species: byId('sp_0443'), quantity: 8, origin: 'candidate' },
  ],
});
const groupThresholdAbovePlan = buildCompatibilityDecisionPlan(groupThresholdAbove);
cases.push(makeCase(
  'group-threshold-monotonic-below-at-above',
  '同物种拆行数量从低于最低群体数到刚好达到再到超过时，group-size 风险只能存在于阈值以下；达到后不得复活，但其他空间/负荷风险继续独立计算',
  'action_plan',
  [
    probe('input_normalization', 'merged quantity increases monotonically across 6 -> 8 -> 10', () => {
      assert.equal(groupThresholdBelow.assessmentItems?.find(item => item.speciesId === 'sp_0431')?.quantity, 6);
      assert.equal(groupThresholdAt.assessmentItems?.find(item => item.speciesId === 'sp_0431')?.quantity, 8);
      assert.equal(groupThresholdAbove.assessmentItems?.find(item => item.speciesId === 'sp_0431')?.quantity, 10);
    }),
    probe('pair_domain_stage_evaluation', 'group-size warning exists only below reviewed minimum', () => {
      assert.equal(groupThresholdBelow.warningRules.some(rule => getCompatibilityRuleFamily(rule.code) === 'group_size'), true);
      assert.equal(groupThresholdAt.warningRules.some(rule => getCompatibilityRuleFamily(rule.code) === 'group_size'), false);
      assert.equal(groupThresholdAbove.warningRules.some(rule => getCompatibilityRuleFamily(rule.code) === 'group_size'), false);
    }),
    probe('action_plan', 'above-minimum recheck never repeats the completed group-size action', () => {
      assert.equal(groupThresholdAbovePlan.actionSequence.some(step => step.riskFamily === 'group_size'), false);
      assert.ok(groupThresholdAbovePlan.actionSequence.some(step => ['space', 'bioload'].includes(step.riskFamily)));
    }),
    ...presentationProbes(groupThresholdAbove),
  ],
  {
    quantities: [6, 8, 10],
    statuses: [groupThresholdBelow.status, groupThresholdAt.status, groupThresholdAbove.status],
    aboveSequence: groupThresholdAbovePlan.actionSequence,
  },
));

const stagedInputMissingTank: Aquarium = {
  ...tank(120, 50, 40, 24),
  dimensions: { length: '', width: '', height: '' },
  targetTemperature: '',
  ph: '',
  equipment: {},
};
const stagedInputFilledDimensions: Aquarium = {
  ...tank(120, 50, 40, 24),
  targetTemperature: '',
  ph: '',
  equipment: {},
};
const stagedInputItems = [
  { species: byId('sp_0010'), quantity: quantityFor('sp_0010'), origin: 'existing' as const },
  { species: byId('sp_0011'), quantity: quantityFor('sp_0011'), origin: 'candidate' as const },
];
const stagedInputBefore = evaluateCompatibilityDecision({ tank: stagedInputMissingTank, items: stagedInputItems });
const stagedInputAfter = evaluateCompatibilityDecision({ tank: stagedInputFilledDimensions, items: stagedInputItems });
const stagedInputBeforeAction = buildBeginnerCompatibilityAction(stagedInputBefore);
const stagedInputAfterAction = buildBeginnerCompatibilityAction(stagedInputAfter);
const stagedInputBeforePlan = buildCompatibilityDecisionPlan(stagedInputBefore);
const stagedInputAfterPlan = buildCompatibilityDecisionPlan(stagedInputAfter);
cases.push(makeCase(
  'decision-critical-inputs-asked-sequentially',
  '同时存在多个未填写字段时，只向用户询问当前真正阻断决策的一项；补齐并重算后才暴露下一项真实条件，而不是一次倾倒全部缺失字段',
  'action_plan',
  [
    probe('input_normalization', 'first state is blocked by missing tank dimensions while temperature remains informational', () => {
      assert.equal(stagedInputBefore.status, 'insufficient_data');
      assert.ok(stagedInputBefore.metadata.domainRuleCodes.includes('tank_volume_missing'));
      assert.ok(stagedInputBefore.metadata.domainRuleCodes.includes('tank_temperature_unreported'));
    }),
    probe('action_plan', 'insufficient-data sequence exposes exactly one current decision-critical input', () => {
      assert.equal(stagedInputBeforePlan.actionSequence.length, 1);
      assert.equal(stagedInputBeforePlan.actionSequence[0]?.sourceRuleCode, 'tank_volume_missing');
      assert.match(stagedInputBeforeAction.immediateAction, /鱼缸长度|缸长/);
      assert.doesNotMatch(stagedInputBeforeAction.immediateAction, /pH|过滤|加热|水温/);
    }),
    probe('action_plan', 'after dimensions are supplied, stale volume request disappears and the next real caution is evaluated fresh', () => {
      assert.equal(stagedInputAfter.status, 'caution');
      assert.deepEqual(stagedInputAfter.missingData.map(rule=>rule.code),['positive_pair_direct_evidence_missing']);
      assert.equal(stagedInputAfterPlan.verdict,'need_information');
      assert.match(stagedInputAfterAction.immediateAction,/先不要加入鱼缸/);
      assert.equal(stagedInputAfterPlan.actionSequence.some(step => step.sourceRuleCode === 'tank_volume_missing'), false);
      assert.equal(stagedInputAfterPlan.actionSequence[0]?.riskFamily, 'ph');
      assert.match(stagedInputAfterAction.immediateAction, /pH|水质/);
    }),
    ...presentationProbes(stagedInputBefore),
    ...presentationProbes(stagedInputAfter),
  ],
  {
    before: {
      status: stagedInputBefore.status,
      missingCodes: stagedInputBefore.missingData.map(rule => rule.code),
      exposedSequence: stagedInputBeforePlan.actionSequence,
      action: stagedInputBeforeAction.immediateAction,
    },
    after: {
      status: stagedInputAfter.status,
      missingCodes: stagedInputAfter.missingData.map(rule => rule.code),
      exposedSequence: stagedInputAfterPlan.actionSequence,
      action: stagedInputAfterAction.immediateAction,
    },
  },
));

const report = {
  schemaVersion: 1,
  pipelineStages: stages,
  summary: {
    caseCount: cases.length,
    passedCases: cases.filter(item => item.firstDivergence === null).length,
    failedCases: cases.filter(item => item.firstDivergence !== null).length,
    firstDivergenceCounts: Object.fromEntries(stages.map(stage => [stage, cases.filter(item => item.firstDivergence === stage).length])),
  },
  cases,
};

const failures = cases.filter(item => item.firstDivergence !== null);
if (process.argv.includes('--write-report')) {
  writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2) + '\n');
}

if (failures.length > 0) {
  throw new Error('Compatibility real-user pressure first divergence: ' + failures.map(item => item.id + '@' + item.firstDivergence).join(', '));
}

if (!process.argv.includes('--write-report')) {
  const committed = JSON.parse(readFileSync(REPORT_PATH, 'utf8'));
  assert.deepEqual(report, committed, 'real-user pressure report is stale; regenerate it only after reviewing the behavior change');
}

console.log('Compatibility real-user pressure PASS: ' + cases.length + '/' + cases.length + ' cases have firstDivergence=null; identity/evidence/user-input boundaries remain explicit and machine action targets are precisely scoped.');
