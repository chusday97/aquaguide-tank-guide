import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { getReviewedCompatibilityProfile } from '../src/data/compatibilityEvidence';
import { reviewSpeciesAdditions } from '../src/services/aquarium/species-addition.service';
import {
  getCompatibilityRuleFamily,
} from '../src/services/compatibility/compatibility-action.service';
import { buildCompatibilityReadableConclusion } from '../src/services/compatibility/compatibility-readable-copy.service';
import { getCompatibilityDecision } from '../src/services/compatibility/compatibility.service';
import type { Aquarium } from '../src/types';
import {
  createCompatibilityAiCombinationAssessment,
  type CompatibilityAiReasoningProvider,
  type CompatibilityAiShadowResult,
} from '../apps/api/src/compatibility-ai-reasoner';
import { buildCompatibilityProductAssessment } from '../apps/api/src/compatibility-ai-product';
import {
  parseCompatibilityPlannedItems,
  readPublishedCatalogCombinationContext,
} from '../apps/api/src/routes/aquariums';
import { LOCAL_CATALOG_VERSION } from '../src/data/catalogVersion';

const byId = (id: string) => {
  const fish = fishData.find(item => item.id === id);
  assert.ok(fish, 'missing catalog fish ' + id);
  return fish;
};

const quantityFor = (id: string) => Math.max(1, getReviewedCompatibilityProfile(id)?.minimumGroupSize || 1);

const tankFor = (existingIds: string[], dimensions = { length: '200', width: '70', height: '60' }): Aquarium => ({
  id: 'complex-whole-tank',
  name: 'Complex Whole Tank',
  fishes: existingIds.map((fishId, index) => ({
    id: 'existing-' + index,
    fishId,
    quantity: quantityFor(fishId),
    entryDate: '2026-10-01T00:00:00.000Z',
  })),
  dimensions,
  waterType: 'Freshwater',
  targetTemperature: '25',
});

const reviewCase = (
  existingIds: string[],
  plannedIds: string[],
  dimensions?: { length: string; width: string; height: string },
) => {
  const review = reviewSpeciesAdditions({
    aquarium: tankFor(existingIds, dimensions),
    items: plannedIds.map(fishId => ({ fishId, quantity: quantityFor(fishId) })),
    speciesCatalog: fishData,
  });
  assert.ok(review);
  return review;
};

// Six-pair scenario now requires independently supported pair evidence and
// the tank's measured water/stage inputs before stocking can be approved.
const compatible = reviewCase(['sp_0010', 'sp_0012'], ['sp_0014', 'sp_0020']);
assert.equal(compatible.status, 'insufficient_data');
assert.equal(compatible.policy, 'complete_information');
assert.equal(compatible.decision.pairResults.length, 6);
assert.ok(compatible.decision.missingData.some(rule => rule.code === 'positive_pair_direct_evidence_missing'));
const compatibleMain = buildCompatibilityReadableConclusion(compatible.decision);
assert.notEqual(compatibleMain.judgment, '可以混养');
assert.doesNotMatch(compatibleMain.why.join(' '), /压力偏高/);

const caution = reviewCase(['sp_0001', 'sp_0012'], ['sp_0014', 'sp_0431']);
assert.equal(caution.status, 'insufficient_data', 'behavior and pair evidence gaps override tentative caution for actual stocking');
assert.equal(caution.decision.pairResults.length, 6);
assert.ok(caution.keyRules.length >= 1);
assert.equal(
  new Set(caution.keyRules.map(rule => getCompatibilityRuleFamily(rule.code))).size,
  caution.keyRules.length,
  'caution key rules should not repeat the same risk family',
);

const cautionFixtureRule = caution.decision.warningRules[0];
assert.ok(cautionFixtureRule);
const multiCauseCautionDecision = {
  ...caution.decision,
  status: 'caution' as const,
  blockingRules: [],
  missingData: [],
  warningRules: [
    {
      ...cautionFixtureRule,
      code: 'tank_length_below_species_minimum',
      title: '当前缸长不足',
      evidence: '当前缸长为 60cm；该物种已审核要求至少 120cm 缸长。',
    },
    {
      ...cautionFixtureRule,
      code: 'predation_vulnerability_context',
      title: '存在追食风险',
      evidence: '组合中有更容易被追食的一方。',
    },
  ],
  metadata: {
    ...caution.decision.metadata,
    domainStatus: 'caution' as const,
    decisionReadiness: 'reviewed' as const,
    domainRuleCodes: ['tank_length_below_species_minimum', 'predation_vulnerability_context'],
  },
};
const multiCauseMain = buildCompatibilityReadableConclusion(multiCauseCautionDecision);
assert.equal(multiCauseMain.why.length, 2, 'main conclusion should keep only the two highest-priority distinct causes');
assert.match(multiCauseMain.why[0] || '', /追食|啄咬|捕食/);
assert.match(multiCauseMain.why[1] || '', /120cm/);
assert.match(multiCauseMain.howTo[0] || '', /确认|追食|分隔|躲避/);
assert.match(multiCauseMain.howTo[1] || '', /120cm/);

const denisonSmallTank = reviewCase(['sp_0431'], ['sp_0440'], {
  length: '60',
  width: '30',
  height: '36',
});
assert.equal(denisonSmallTank.status, 'caution');
const denisonSmallTankMain = buildCompatibilityReadableConclusion(denisonSmallTank.decision);
assert.match(denisonSmallTankMain.why[0] || '', /120cm/);
assert.match(denisonSmallTankMain.howTo[0] || '', /120cm/);

const arowanaSmallTank = reviewCase(['sp_0431'], ['sp_0116'], {
  length: '120',
  width: '50',
  height: '50',
});
assert.equal(arowanaSmallTank.status, 'not_recommended');
const arowanaSmallTankMain = buildCompatibilityReadableConclusion(arowanaSmallTank.decision);
assert.match(arowanaSmallTankMain.why[0] || '', /捕食|吞食/);
assert.equal(arowanaSmallTankMain.why.length, 1, 'hard biological blocker should remain the single primary reason');
assert.equal(arowanaSmallTankMain.howTo.length, 1, 'hard biological blocker should remain the single immediate action');
assert.ok(
  arowanaSmallTank.decision.warningRules.some(rule => /480L/.test(rule.evidence || '')),
  'reviewed 480L threshold should remain available as secondary structured evidence',
);
assert.ok(
  arowanaSmallTank.decision.warningRules.some(rule => /200cm/.test(rule.evidence || '')),
  'reviewed 200cm threshold should remain available as secondary structured evidence',
);

const congoShortTank = reviewCase(['sp_0012'], ['sp_0020'], {
  length: '80',
  width: '35',
  height: '40',
});
assert.equal(congoShortTank.status, 'caution');
const congoShortTankMain = buildCompatibilityReadableConclusion(congoShortTank.decision);
assert.equal(congoShortTankMain.why.length, 1, 'one risk family should not be repeated as two reasons');
assert.equal(congoShortTankMain.howTo.length, 1, 'one risk family should not be padded with a generic second action');
assert.match(congoShortTankMain.why[0] || '', /120cm/);
assert.match(congoShortTankMain.howTo[0] || '', /120cm/);
const congoCurrentTankMain = buildCompatibilityReadableConclusion(congoShortTank.decision, {}, 'current_tank');
assert.match(congoCurrentTankMain.howTo[0] || '', /108L/);
assert.match(congoCurrentTankMain.howTo[0] || '', /120cm/);
assert.doesNotMatch(congoCurrentTankMain.howTo.join(' '), /加入|新增/);

const zebraDiscus = reviewCase(['sp_0435'], ['sp_0447'], {
  length: '120',
  width: '50',
  height: '50',
});
assert.equal(zebraDiscus.status, 'not_recommended');
const zebraDiscusMain = buildCompatibilityReadableConclusion(zebraDiscus.decision);
assert.equal(zebraDiscusMain.why.length, 1, 'temperature conflicts from the same family should collapse to one reason');
assert.match(zebraDiscusMain.why[0] || '', /没有安全重叠|没有.*重叠/);
assert.equal(zebraDiscusMain.howTo.length, 1);
assert.match(zebraDiscusMain.howTo[0] || '', /分缸|更换温度需求更接近/);

const underGroupedDenisonWithDiscus = reviewSpeciesAdditions({
  aquarium: {
    ...tankFor(['sp_0447'], { length: '150', width: '60', height: '60' }),
    targetTemperature: '27',
  },
  items: [{ fishId: 'sp_0440', quantity: 4 }],
  speciesCatalog: fishData,
});
assert.ok(underGroupedDenisonWithDiscus);
assert.equal(underGroupedDenisonWithDiscus.status, 'not_recommended');
const underGroupedDenisonMain = buildCompatibilityReadableConclusion(underGroupedDenisonWithDiscus.decision);
assert.equal(underGroupedDenisonMain.why.length, 1, 'hard temperature incompatibility should stay the main conclusion instead of padding it with secondary husbandry warnings');
assert.match(underGroupedDenisonMain.why[0] || '', /没有安全重叠|没有.*重叠/);
assert.ok(underGroupedDenisonWithDiscus.decision.warningRules.some(rule => getCompatibilityRuleFamily(rule.code) === 'group_size'), 'secondary group-size husbandry issue should remain available in details');
assert.ok(underGroupedDenisonWithDiscus.decision.evidenceIds.includes('seriouslyfish-sahyadria-denisonii'));
assert.ok(underGroupedDenisonWithDiscus.decision.evidenceIds.includes('seriouslyfish-symphysodon-aequifasciatus'));

const tigerMiniParrot = reviewCase(['sp_0021'], ['sp_0439'], {
  length: '100',
  width: '45',
  height: '45',
});
assert.equal(tigerMiniParrot.status, 'not_recommended');
const tigerMiniParrotRule = tigerMiniParrot.decision.blockingRules.find(rule => rule.code === 'pair_rule_behavior_and_territory_conflict');
assert.ok(tigerMiniParrotRule);
assert.equal(tigerMiniParrotRule.citations.length, 2, 'direct reviewed behavior conflict must keep both reviewed sources');
const tigerMiniParrotMain = buildCompatibilityReadableConclusion(tigerMiniParrot.decision);
assert.equal(tigerMiniParrotMain.why.length, 1, 'combined behavior/territory conflict should not be duplicated as separate user-facing causes');
assert.match(tigerMiniParrotMain.why[0] || '', /攻击|领地|追逐/);
assert.match(tigerMiniParrotMain.howTo[0] || '', /不要直接混养|分隔|更换组合/);
assert.match(tigerMiniParrotMain.howTo[0] || '', /不要把增加躲避物/);
assert.doesNotMatch(tigerMiniParrotMain.howTo[0] || '', /^先不要继续加入；重新规划领地和躲避空间/);
const tigerMiniParrotFinalDecision = getCompatibilityDecision(tigerMiniParrot.decision.aggregateResult, 'planned_addition');
const tigerMiniParrotShadow: CompatibilityAiShadowResult = {
  mode: 'shadow',
  finalDecision: tigerMiniParrotFinalDecision,
  ai: {
    status: 'skipped',
    reason: 'deterministic evidence projection fixture',
    reasons: [],
    adjustments: [],
    uncertainties: [],
  },
  provenance: {
    promptVersion: 'evidence-projection-fixture',
    authorityVersion: tigerMiniParrot.decision.aggregateResult.metadata.authorityVersion,
    catalogVersion: tigerMiniParrot.decision.aggregateResult.metadata.catalogVersion,
    ruleVersion: tigerMiniParrot.decision.aggregateResult.metadata.ruleVersion,
    evidenceIds: tigerMiniParrotFinalDecision.evidenceIds,
    repairCount: 0,
  },
};
const tigerMiniParrotProduct = buildCompatibilityProductAssessment(tigerMiniParrot.decision, tigerMiniParrotShadow);
const tigerMiniParrotEvidence = tigerMiniParrotProduct.details.reasons.find(item => item.ruleCodes.includes('pair_rule_behavior_and_territory_conflict'));
assert.ok(tigerMiniParrotEvidence);
assert.deepEqual(tigerMiniParrotEvidence.citations?.map(item => item.id), [
  'tiger-barb-group-size-study',
  'convict-cichlid-territory-study',
]);
const tigerMiniParrotAiShadow: CompatibilityAiShadowResult = {
  ...tigerMiniParrotShadow,
  ai: {
    status: 'accepted',
    suggestedVerdict: 'not_recommended',
    reasons: [{
      text: '这组鱼存在持续追逐和领地冲突风险。',
      ruleCodes: ['pair_rule_behavior_and_territory_conflict'],
    }],
    adjustments: [{
      text: '不要直接混养；优先分缸或更换组合。',
      ruleCodes: ['pair_rule_behavior_and_territory_conflict'],
    }],
    uncertainties: [],
    confidence: 'high',
  },
};
const tigerMiniParrotAiProduct = buildCompatibilityProductAssessment(tigerMiniParrot.decision, tigerMiniParrotAiShadow);
assert.equal(tigerMiniParrotAiProduct.details.explanation.source, 'ai_grounded');
const tigerMiniParrotAiEvidence = tigerMiniParrotAiProduct.details.reasons.find(item => item.text.includes('持续追逐和领地冲突风险'));
assert.ok(tigerMiniParrotAiEvidence);
assert.deepEqual(tigerMiniParrotAiEvidence.citations?.map(item => item.id), [
  'tiger-barb-group-size-study',
  'convict-cichlid-territory-study',
]);

const insufficient = reviewCase(['sp_0010', 'sp_0012'], ['sp_0004', 'sp_0014'], {
  length: '120',
  width: '50',
  height: '50',
});
assert.equal(insufficient.status, 'insufficient_data');
assert.equal(insufficient.decision.pairResults.length, 6);
assert.equal(insufficient.decision.metadata.decisionReadiness, 'unknown');

const blockedAquarium: Aquarium = {
  id: 'complex-blocked',
  name: 'Complex Blocked',
  fishes: [
    { id: 'existing-neon', fishId: 'sp_0431', quantity: 10, entryDate: '2026-10-01T00:00:00.000Z' },
    { id: 'existing-zebra', fishId: 'sp_0435', quantity: 8, entryDate: '2026-10-01T00:00:00.000Z' },
  ],
  dimensions: { length: '120', width: '50', height: '50' },
  waterType: 'Freshwater',
  targetTemperature: '25',
};
const blocked = reviewSpeciesAdditions({
  aquarium: blockedAquarium,
  items: [
    { fishId: 'sp_0453', quantity: 1 },
    { fishId: 'sp_0258', quantity: 1 },
    { fishId: 'sp_0448', quantity: 1 },
  ],
  speciesCatalog: fishData,
});
assert.ok(blocked);
assert.equal(blocked.status, 'not_recommended');
assert.equal(blocked.decision.pairResults.length, 10, 'five distinct species must evaluate all ten pairs');

const keyFamilies = blocked.keyRules.map(rule => getCompatibilityRuleFamily(rule.code));
assert.deepEqual(
  keyFamilies,
  ['water_type', 'temperature', 'predation'],
  'top blocking evidence should contain only canonical hard-risk families and maximize independent resolution coverage',
);
assert.equal(
  blocked.decision.warningRules.some(rule => getCompatibilityRuleFamily(rule.code) === 'space' && /1200L/.test(rule.evidence || '')),
  true,
  'reviewed space threshold must remain available as secondary warning evidence without being promoted to a hard blocker',
);
assert.equal(
  blocked.decision.blockingRules.some(rule => getCompatibilityRuleFamily(rule.code) === 'territory'),
  false,
  'legacy territorial heuristics must not become hard blockers when Domain did not emit a territorial hard rule',
);
assert.equal(
  keyFamilies.includes('housing'),
  false,
  'Koi Betta reviewed social mode is unknown, so legacy single-housing metadata must not be promoted into reviewed housing authority',
);

const finalDecision = getCompatibilityDecision(blocked.decision.aggregateResult, 'planned_addition');
const genericAiShadow = {
  mode: 'shadow',
  finalDecision,
  ai: {
    status: 'accepted',
    suggestedVerdict: 'not_recommended',
    reasons: [{
      text: '这组生物存在多项风险，需要谨慎处理。',
      ruleCodes: finalDecision.ruleCodes.slice(0, 1),
    }],
    adjustments: [{
      text: '先处理风险后再决定是否加入。',
      ruleCodes: finalDecision.ruleCodes.slice(0, 1),
    }],
    uncertainties: [],
    confidence: 'high',
  },
  provenance: {
    promptVersion: 'complex-whole-tank-fixture',
    authorityVersion: blocked.decision.aggregateResult.metadata.authorityVersion,
    catalogVersion: blocked.decision.aggregateResult.metadata.catalogVersion,
    ruleVersion: blocked.decision.aggregateResult.metadata.ruleVersion,
    evidenceIds: finalDecision.evidenceIds,
    model: 'fixture-model',
    repairCount: 0,
  },
} as CompatibilityAiShadowResult;

const blockedMain = buildCompatibilityReadableConclusion(blocked.decision, {
  reasons: genericAiShadow.ai.reasons,
  adjustments: genericAiShadow.ai.adjustments,
});
assert.deepEqual(blockedMain.why, [
  '这些生物需要的水体类型不同，长期放在同一缸不合适。',
  '它们适合的长期水温没有安全重叠，勉强取中间值也不适合长期饲养。',
]);
assert.match(blockedMain.howTo[0] || '', /淡水|海水|同一缸/);
assert.match(blockedMain.howTo[1] || '', /温度|分缸|更换温度需求更接近/);
assert.equal(blockedMain.howTo.length, 2);

const blockedProduct = buildCompatibilityProductAssessment(blocked.decision, genericAiShadow);
const productFamilies = blockedProduct.details.reasons
  .slice(0, 3)
  .map(item => getCompatibilityRuleFamily(item.ruleCodes[0] || ''));
assert.deepEqual(productFamilies, ['water_type', 'temperature', 'predation']);
assert.equal(new Set(productFamilies).size, 3);
assert.equal(blockedProduct.details.explanation.source, 'deterministic_fallback');
assert.equal(blockedProduct.details.explanation.narrativeAccepted, false);
assert.equal(blockedProduct.main.why.includes('这组生物存在多项风险，需要谨慎处理。'), false);

assert.throws(
  () => parseCompatibilityPlannedItems(['sp_0012:500', 'sp_0012:1']),
  /合计数量不能超过 500/,
);

type Result = { data: any; error: any };
const query = (result: Result) => {
  const chain: Record<string, any> = {};
  for (const method of ['select', 'eq', 'is', 'maybeSingle']) chain[method] = () => chain;
  chain.then = (resolve: (value: Result) => unknown, reject: (error: unknown) => unknown) => Promise.resolve(result).then(resolve, reject);
  return chain;
};
type CombinationClient = Parameters<typeof readPublishedCatalogCombinationContext>[0]['client'];
const fakeClient = {
  from: (table: string) => {
    assert.equal(table, 'aquariums');
    return query({
      data: {
        water_type: 'Freshwater',
        length_cm: 120,
        width_cm: 50,
        height_cm: 50,
        target_temperature_c: 25,
        aquarium_species: [
          { species_catalog_key: 'sp_0114', quantity: 8, deleted_at: null },
        ],
      },
      error: null,
    });
  },
} as unknown as CombinationClient;

const mixedContext = await readPublishedCatalogCombinationContext({
  client: fakeClient,
  aquariumId: 'mixed-source-tank',
  catalogVersion: LOCAL_CATALOG_VERSION,
  plannedItems: [
    { speciesCatalogKey: 'sp_0114', quantity: 2 },
    { speciesCatalogKey: 'sp_0469', quantity: 8 },
    { speciesCatalogKey: 'sp_0013', quantity: 1 },
  ],
});
assert.equal(mixedContext.items.length, 3);
assert.equal(mixedContext.decision.pairResults.length, 3);
const mixedItem = mixedContext.items.find(item => item.species.id === 'sp_0114');
assert.ok(mixedItem);
assert.deepEqual(
  {
    quantity: mixedItem.quantity,
    origin: mixedItem.origin,
    existingQuantity: mixedItem.existingQuantity,
    plannedQuantity: mixedItem.plannedQuantity,
  },
  { quantity: 10, origin: 'mixed', existingQuantity: 8, plannedQuantity: 2 },
);

let capturedPrompt: any;
const mixedProvider: CompatibilityAiReasoningProvider = async ({ user }) => {
  capturedPrompt = JSON.parse(user);
  const ruleCode = mixedContext.decision.aggregateResult.warningRules[0]?.code
    || mixedContext.decision.aggregateResult.metadata.domainRuleCodes[0];
  assert.ok(ruleCode);
  return {
    model: 'mixed-source-fixture',
    output: {
      suggestedVerdict: mixedContext.decision.status,
      reasons: [{ text: '按整缸已审核风险解释。', ruleCodes: [ruleCode] }],
      adjustments: [{ text: '先按风险项调整计划。', ruleCodes: [ruleCode] }],
      uncertainties: [],
      confidence: 'high',
      evidenceIds: mixedContext.decision.aggregateResult.evidenceIds || [],
    },
  };
};
const mixedShadow = await createCompatibilityAiCombinationAssessment({
  deterministicResult: mixedContext.decision.aggregateResult,
  tank: mixedContext.tank,
  items: mixedContext.items,
}, mixedProvider);
// When deterministic prerequisites remain unresolved, the model should not
// be invoked merely to turn an unknown whole-tank verdict into approval.
assert.equal(mixedShadow.ai.status, 'skipped');
assert.equal(capturedPrompt, undefined, 'unready combinations must skip model reasoning');
assert.equal(mixedContext.items.find(item => item.species.id === 'sp_0114')?.quantity, 10);

const combinationClientFor = (rows: Array<{ species_catalog_key: string; quantity: unknown; deleted_at: null }>): CombinationClient => ({
  from: (table: string) => {
    assert.equal(table, 'aquariums');
    return query({
      data: {
        water_type: 'Freshwater',
        length_cm: 200,
        width_cm: 70,
        height_cm: 60,
        target_temperature_c: 25,
        aquarium_species: rows,
      },
      error: null,
    });
  },
} as unknown as CombinationClient);

for (const invalidQuantity of [0, -1, 1.5, 'not-a-number']) {
  await assert.rejects(
    () => readPublishedCatalogCombinationContext({
      client: combinationClientFor([
        { species_catalog_key: 'sp_0012', quantity: invalidQuantity, deleted_at: null },
      ]),
      aquariumId: 'invalid-existing-quantity',
      catalogVersion: LOCAL_CATALOG_VERSION,
      plannedItems: [],
    }),
    /无效的生物数量/,
    'invalid authoritative DB quantities must fail closed instead of silently becoming one',
  );
}

const currentOnlyIds = ['sp_0114', 'sp_0469', 'sp_0013', 'sp_0431'];
const currentOnlyContext = await readPublishedCatalogCombinationContext({
  client: combinationClientFor(currentOnlyIds.map(speciesCatalogKey => ({
    species_catalog_key: speciesCatalogKey,
    quantity: quantityFor(speciesCatalogKey),
    deleted_at: null,
  }))),
  aquariumId: 'current-only-tank',
  catalogVersion: LOCAL_CATALOG_VERSION,
  plannedItems: [],
});
assert.equal(currentOnlyContext.decision.status, 'insufficient_data', 'current residents are factual records, not automatically reviewed-safe cohabitation');
assert.equal(currentOnlyContext.decision.pairResults.length, 6);
assert.ok(currentOnlyContext.items.every(item => item.origin === 'existing'));
assert.ok(currentOnlyContext.items.every(item => item.plannedQuantity === 0));

let currentTankPrompt: any;
let currentTankSystem = '';
const currentTankProvider: CompatibilityAiReasoningProvider = async ({ system, user }) => {
  currentTankSystem = system;
  currentTankPrompt = JSON.parse(user);
  const ruleCode = currentOnlyContext.decision.aggregateResult.warningRules[0]?.code
    || currentOnlyContext.decision.aggregateResult.metadata.domainRuleCodes[0];
  assert.ok(ruleCode);
  return {
    model: 'current-tank-fixture',
    output: {
      suggestedVerdict: currentOnlyContext.decision.status,
      reasons: [{ text: '当前整缸存在一项已审核的可调整风险。', ruleCodes: [ruleCode] }],
      adjustments: [{ text: '先调整当前组合并继续观察，不新增生物。', ruleCodes: [ruleCode] }],
      uncertainties: [],
      confidence: 'high',
      evidenceIds: currentOnlyContext.decision.aggregateResult.evidenceIds || [],
    },
  };
};
const currentTankShadow = await createCompatibilityAiCombinationAssessment({
  deterministicResult: currentOnlyContext.decision.aggregateResult,
  tank: currentOnlyContext.tank,
  items: currentOnlyContext.items,
  assessmentMode: 'current_tank',
}, currentTankProvider);
assert.equal(currentTankShadow.ai.status, 'skipped', 'unknown reviewed evidence must not trigger AI promotion');
assert.equal(currentTankPrompt, undefined, 'unready current-tank evidence must not invoke the AI provider');
assert.equal(currentTankSystem, '');
assert.equal(currentTankShadow.finalDecision.addPolicy, 'allow', 'recording what is already in the tank remains independent of stocking approval');

const currentTankProduct = buildCompatibilityProductAssessment(
  currentOnlyContext.decision,
  currentTankShadow,
  'current_tank',
);
assert.equal(currentTankProduct.assessmentMode, 'current_tank');
assert.equal(currentTankProduct.schemaVersion, 1);
assert.equal(currentTankProduct.details.authority.addPolicy, 'allow');
assert.equal(currentTankProduct.details.presentation.primaryAction, 'none');
assert.equal(currentTankProduct.main.judgment, '需要关键信息', 'unknown current-tank conditions must be disclosed rather than relabeled as conditional permission');
assert.doesNotMatch(
  [...currentTankProduct.main.why, ...currentTankProduct.main.howTo].join(' '),
  /当前计划|按当前计划|再加入|继续加鱼|暂停新增|愿望单/,
  'current-tank review must not tell the user to add or plan species that are already present',
);
assert.ok(currentTankProduct.main.why.some(text => /生命阶段|条件需要继续确认|缺少可靠|风险/.test(text)),
  'when current-tank evidence is missing, the reason must explain the actual missing prerequisite');
assert.ok(currentTankProduct.main.howTo.every(text => /审核|确认|重新判断|观察|核对|分隔|调整/.test(text)),
  'unknown-risk advice must not suggest adding unapproved livestock');

const eightSpeciesIds = ['sp_0010', 'sp_0012', 'sp_0014', 'sp_0020', 'sp_0431', 'sp_0435', 'sp_0468', 'sp_0469'];
const eightSpeciesContext = await readPublishedCatalogCombinationContext({
  client: combinationClientFor(eightSpeciesIds.map(speciesCatalogKey => ({
    species_catalog_key: speciesCatalogKey,
    quantity: quantityFor(speciesCatalogKey),
    deleted_at: null,
  }))),
  aquariumId: 'eight-species-current-tank',
  catalogVersion: LOCAL_CATALOG_VERSION,
  plannedItems: [],
});
assert.equal(eightSpeciesContext.items.length, 8);
assert.equal(eightSpeciesContext.decision.pairResults.length, 28, 'eight species must evaluate all 28 unordered pairs');
assert.equal(eightSpeciesContext.decision.aggregateResult.metadata.domainStatus, eightSpeciesContext.decision.status);
assert.equal(eightSpeciesContext.decision.metadata.decisionReadiness, 'unknown', '28-pair current-tank aggregation cannot claim all evidence was reviewed');
assert.ok(eightSpeciesContext.items.every(item => item.origin === 'existing' && item.plannedQuantity === 0));

console.log('Compatibility complex whole-tank PASS: compatible/caution/block/unknown combinations, semantic risk priority, exact mixed provenance, fail-closed existing quantities, current-tank-only copy/authority, and eight-species 28-pair aggregation all hold.');
