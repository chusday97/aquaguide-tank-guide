import type { CompatibilityDecision } from '../../modules/knowledge/knowledge.types';
import type { TankCompatibilityRule } from '../../lib/tankCompatibilityEngine';
import {
  getCompatibilityRuleFamily,
  prioritizeCompatibilityRules,
  prioritizeDistinctCompatibilityRules,
  type PrioritizableRule,
} from '../../lib/compatibility/rule-semantics';

export {
  getCompatibilityRuleFamily,
  prioritizeCompatibilityRules,
  prioritizeDistinctCompatibilityRules,
} from '../../lib/compatibility/rule-semantics';

export type BeginnerCompatibilityVerdict =
  | 'add'
  | 'add_with_conditions'
  | 'wait'
  | 'do_not_mix'
  | 'need_information';

type BeginnerCompatibilityActionCore = {
  verdict: BeginnerCompatibilityVerdict;
  headline: string;
  immediateAction: string;
  primaryReason: string;
  observeAfterAction: string | null;
  detailsLabel: string;
};

export type CompatibilityActionAuthorityLevel =
  | 'hard_rule'
  | 'reviewed_parameter'
  | 'risk_management'
  | 'information_required';

export type BeginnerCompatibilityAction = BeginnerCompatibilityActionCore & {
  authorityLevel: CompatibilityActionAuthorityLevel;
  sourceRuleCodes: string[];
  evidenceIds: string[];
  stopCondition: string | null;
};

export type CompatibilityAssessmentMode = 'planned_addition' | 'current_tank';

export type CompatibilityRuleOriginScope = 'candidate_involved' | 'existing_only' | 'unknown';

export const getCompatibilityRuleOriginScope = (
  decision: CompatibilityDecision,
  rule: { affectedSpeciesIds?: string[]; code?: string },
): CompatibilityRuleOriginScope => {
  const originBySpeciesId = new Map(
    (decision.assessmentItems || []).map(item => [item.speciesId, item.origin] as const),
  );
  const affectedOrigins = Array.from(new Set(rule.affectedSpeciesIds || []))
    .map(speciesId => originBySpeciesId.get(speciesId))
    .filter((origin): origin is 'candidate' | 'existing' | 'unknown' => Boolean(origin));

  if (affectedOrigins.length === 0 || affectedOrigins.includes('unknown')) return 'unknown';
  const candidateCount = (decision.assessmentItems || [])
    .filter(item => item.origin === 'candidate')
    .length;
  if (
    candidateCount > 0
    && (rule.code === 'single_housing_required' || rule.code === 'species_tank_required')
    && affectedOrigins.every(origin => origin === 'existing')
  ) {
    return 'candidate_involved';
  }
  if (affectedOrigins.includes('candidate')) return 'candidate_involved';
  return affectedOrigins.every(origin => origin === 'existing') ? 'existing_only' : 'unknown';
};

export const hasOnlyPreExistingBlockingRules = (decision: CompatibilityDecision) => (
  decision.status === 'not_recommended'
  && decision.blockingRules.length > 0
  && decision.blockingRules.every(rule => getCompatibilityRuleOriginScope(decision, rule) === 'existing_only')
);

export const hasCandidateInvolvedBlockingRules = (decision: CompatibilityDecision) => (
  decision.blockingRules.some(rule => getCompatibilityRuleOriginScope(decision, rule) === 'candidate_involved')
);

const COHABITATION_BLOCK_FAMILIES = new Set([
  'water_type',
  'predation',
  'temperature',
  'aggression',
  'territory',
  'ph',
]);

const affectedScopeKey = (rule: Pick<TankCompatibilityRule, 'affectedSpeciesIds'>) => (
  Array.from(new Set(rule.affectedSpeciesIds || []))
    .sort((left, right) => left.localeCompare(right, 'en'))
    .join('|')
);

export const prioritizeIndependentBlockingCoverage = (
  orderedRules: TankCompatibilityRule[],
): TankCompatibilityRule[] => {
  const housingSpeciesIds = new Set(
    orderedRules
      .filter(rule => getCompatibilityRuleFamily(rule.code) === 'housing')
      .flatMap(rule => rule.affectedSpeciesIds || []),
  );
  const seenPairScopes = new Set<string>();
  const independent: TankCompatibilityRule[] = [];
  const repeatedPairScope: TankCompatibilityRule[] = [];
  const housingDominated: TankCompatibilityRule[] = [];

  for (const rule of orderedRules) {
    const family = getCompatibilityRuleFamily(rule.code);
    const affectedIds = Array.from(new Set(rule.affectedSpeciesIds || []));
    const isPairwiseCohabitationBlock = (
      COHABITATION_BLOCK_FAMILIES.has(family)
      && affectedIds.length >= 2
    );

    if (
      isPairwiseCohabitationBlock
      && affectedIds.some(speciesId => housingSpeciesIds.has(speciesId))
    ) {
      housingDominated.push(rule);
      continue;
    }

    if (isPairwiseCohabitationBlock) {
      const scopeKey = affectedScopeKey(rule);
      if (scopeKey && seenPairScopes.has(scopeKey)) {
        repeatedPairScope.push(rule);
        continue;
      }
      if (scopeKey) seenPairScopes.add(scopeKey);
    }

    independent.push(rule);
  }

  return [...independent, ...repeatedPairScope, ...housingDominated];
};

export const prioritizePlannedAdditionBlockingRules = (
  decision: CompatibilityDecision,
): TankCompatibilityRule[] => {
  const ordered = prioritizeDistinctCompatibilityRules(decision.blockingRules);
  const originOrdered = ordered.some(
    rule => getCompatibilityRuleOriginScope(decision, rule) === 'candidate_involved',
  )
    ? [
      ...ordered.filter(rule => getCompatibilityRuleOriginScope(decision, rule) === 'candidate_involved'),
      ...ordered.filter(rule => getCompatibilityRuleOriginScope(decision, rule) === 'unknown'),
      ...ordered.filter(rule => getCompatibilityRuleOriginScope(decision, rule) === 'existing_only'),
    ]
    : ordered;

  return prioritizeIndependentBlockingCoverage(originOrdered);
};

// A known warning stays actionable even when affirmative admission proof is
// incomplete. This is a presentation distinction, not a changed verdict.
export const hasKnownRisksWithAdmissionProofGaps = (decision: CompatibilityDecision) =>
  decision.status === 'insufficient_data'
  && decision.blockingRules.length === 0
  && decision.warningRules.length > 0
  && decision.missingData.some(rule => rule.code === 'positive_pair_direct_evidence_missing')
  && decision.missingData.every(rule => rule.code.startsWith('positive_'));

export const getCompatibilityDecisionDisplayRules = (
  decision: CompatibilityDecision,
  mode: CompatibilityAssessmentMode = 'planned_addition',
): TankCompatibilityRule[] => {
  if (decision.status === 'not_recommended') {
    return mode === 'planned_addition'
      ? prioritizePlannedAdditionBlockingRules(decision)
      : prioritizeIndependentBlockingCoverage(
        prioritizeDistinctCompatibilityRules(decision.blockingRules),
      );
  }
  if (decision.status === 'caution') return prioritizeDistinctCompatibilityRules(decision.warningRules);
  if (mode === 'planned_addition' && hasKnownRisksWithAdmissionProofGaps(decision)) return prioritizeDistinctCompatibilityRules(decision.warningRules);
  if (decision.status === 'insufficient_data') {
    // A missing full profile remains the main action. Do not bury an
    // independently reviewed, source-cited conditional conspecific risk.
    const sourceBackedPartialWarnings = decision.warningRules.filter(rule =>
      (rule.code === 'conspecific_pair_aggression_context'
        || rule.code === 'conspecific_group_behavior_without_minimum')
      && rule.reviewStatus === 'reviewed'
      && rule.citations.some(source => source.reviewStatus === 'reviewed'));
    return prioritizeDistinctCompatibilityRules([...decision.missingData, ...sourceBackedPartialWarnings]);
  }
  return prioritizeDistinctCompatibilityRules(decision.passedRules);};

export const getPreExistingBlockingLabel = (
  decision: CompatibilityDecision,
  sourceRule?: { affectedSpeciesIds?: string[]; code?: string },
): string | null => {
  const rule = sourceRule && getCompatibilityRuleOriginScope(decision, sourceRule) === 'existing_only'
    ? sourceRule
    : prioritizeDistinctCompatibilityRules(decision.blockingRules)
      .find(candidate => getCompatibilityRuleOriginScope(decision, candidate) === 'existing_only');
  if (!rule) return null;
  const nameBySpeciesId = new Map(
    (decision.assessmentItems || []).map(item => [item.speciesId, item.name] as const),
  );
  const names = Array.from(new Set(rule.affectedSpeciesIds || []))
    .map(speciesId => nameBySpeciesId.get(speciesId))
    .filter((name): name is string => Boolean(name));
  if (names.length === 2) return `${names[0]} 与 ${names[1]}`;
  if (names.length > 0) return names.join('、');
  return null;
};

const HARD_BLOCK_CODES = new Set([
  'water_type_conflict',
  'species_water_type_conflict',
  'candidate_tank_water_type_conflict',
  'temperature_range_conflict',
  'temperature_no_overlap',
  'tank_temperature_conflict',
  'predation_risk',
  'fry_predation_risk',
  'species_tank_required',
  'single_housing_required',
  'observed_emergency',
  'reviewed_pair_rule',
]);

const SOFT_CAPACITY_CODES = new Set([
  'tank_volume_below_species_minimum',
  'tank_length_below_species_minimum',
  'bioload_screening_high',
  'bioload_screening_elevated',
  'bioload_near_limit',
  'bioload_over_limit',
]);

const SPACE_CODES = new Set([
  'tank_volume_below_species_minimum',
  'tank_length_below_species_minimum',
  'volume_too_small',
  'volume_needs_adjustment',
  'length_too_short',
]);

const BIOLOAD_CODES = new Set([
  'bioload_screening_high',
  'bioload_screening_elevated',
  'bioload_screening_high_stable_context',
  'bioload_near_limit',
  'bioload_over_limit',
]);

const PH_CODES = new Set([
  'ph_range_conflict',
  'ph_range_edge_overlap',
  'tank_ph_conflict',
]);

const USER_INPUT_REQUIRED_CODES = new Set([
  'candidate_missing',
  'missing_candidate_species',
  'missing_species_pair',
  'empty_tank_no_existing_species',
  'tank_missing',
  'missing_tank',
  'tank_water_type_missing',
  'missing_tank_water_type',
  'tank_volume_missing',
  'tank_length_missing',
  'missing_tank_volume',
  'tank_temperature_missing',
  'missing_tank_temperature',
]);

const hasMissingUserInput = (codes: ReadonlySet<string>) => (
  Array.from(codes).some(code => USER_INPUT_REQUIRED_CODES.has(code))
);

const TERRITORIAL_CODES = new Set([
  'territorial_pressure_context',
  'territorial_conflict',
  'breeding_territory_active',
]);

const firstText = (rules: Array<{ title?: string; evidence?: string }>, fallback: string) => (
  rules.find(rule => rule.evidence || rule.title)?.evidence
  || rules.find(rule => rule.evidence || rule.title)?.title
  || fallback
);

const primaryBlockingReason = (rules: PrioritizableRule[], fallback: string) => {
  const firstRule = rules[0];
  const reason = firstText(rules, fallback);
  if (!firstRule) return reason;

  // Keep the main user reason semantically explicit even when a deterministic
  // tie-break selects a more contextual evidence sentence for the same risk.
  // Pair/species detail remains in that evidence sentence; this only prevents
  // a hard biological blocker from being described as an unexplained size fact.
  if (getCompatibilityRuleFamily(firstRule.code) === 'predation' && !/捕食|吞食/.test(reason)) {
    return `存在捕食或吞食风险：${reason}`;
  }
  return reason;
};

export const getExplicitCompatibilitySpaceThreshold = (rules: Array<{ title?: string; evidence?: string }>) => {
  let maxLengthCm: number | null = null;
  let maxVolumeLiters: number | null = null;

  for (const rule of rules) {
    const text = `${rule.evidence || ''} ${rule.title || ''}`;
    const length = text.match(/(?:至少|最低(?:缸长)?(?:为|是)?)\s*(\d+(?:\.\d+)?)\s*cm(?:\s*缸长)?/i);
    const volume = text.match(/(?:至少|最低(?:水体|容量)?(?:为|是)?)\s*(\d+(?:\.\d+)?)\s*(?:升|L)(?:\s*(?:水体|要求))?/i);
    if (length) maxLengthCm = Math.max(maxLengthCm ?? 0, Number(length[1]));
    if (volume) maxVolumeLiters = Math.max(maxVolumeLiters ?? 0, Number(volume[1]));
  }

  const thresholds = [
    maxVolumeLiters != null ? `${maxVolumeLiters}L 水体` : null,
    maxLengthCm != null ? `${maxLengthCm}cm 缸长` : null,
  ].filter((item): item is string => Boolean(item));
  return thresholds.length > 0 ? thresholds.join('且 ') : null;
};

export const getExplicitCompatibilityGroupMinimum = (rules: Array<{ title?: string; evidence?: string }>) => {
  for (const rule of rules) {
    const text = `${rule.evidence || ''} ${rule.title || ''}`;
    const reviewedField = text.match(/minimumGroupSize\s*为\s*(\d+)/i);
    if (reviewedField) return Number(reviewedField[1]);
    const explicitMinimum = text.match(/(?:至少|最低(?:群体)?数量(?:为|是)?)[^\d]{0,8}(\d+)\s*(?:条|只)?/i);
    if (explicitMinimum) return Number(explicitMinimum[1]);
  }
  return null;
};

const codesOf = (decision: CompatibilityDecision) => new Set([
  ...(decision.metadata.domainRuleCodes || []),
  ...decision.blockingRules.map(rule => rule.code),
  ...decision.warningRules.map(rule => rule.code),
  ...decision.missingData.map(rule => rule.code),
]);

const primaryMissingUserInputAction = (
  decision: CompatibilityDecision,
  missingData: TankCompatibilityRule[],
) => {
  const firstMissing = missingData[0];
  if (!firstMissing) return '先别急着加；补齐当前鱼缸缺少的必要信息后再算一次。';

  const family = getCompatibilityRuleFamily(firstMissing.code);
  if (family === 'space') {
    const threshold = getExplicitCompatibilitySpaceThreshold([
      ...decision.blockingRules,
      ...decision.warningRules,
    ]);
    if (threshold?.includes('cm 缸长')) {
      return `先填写鱼缸长度；这次判断涉及已审核的 ${threshold} 条件，填写后再算一次。`;
    }
    if (threshold?.includes('L 水体')) {
      return `先补齐鱼缸尺寸或实际水体容量；这次判断涉及已审核的 ${threshold} 条件，填写后再算一次。`;
    }
    return '先补齐鱼缸长宽高（缸长）或实际水体容量，再算一次。';
  }
  if (family === 'temperature') return '先填写当前或目标水温，再算一次。';
  if (family === 'water_type') return '先确认当前鱼缸是淡水还是海水，再算一次。';
  if (family === 'ph') return '先测量并填写当前稳定 pH，再算一次。';
  if (family === 'hardness') return '先测量并填写当前硬度，再算一次。';

  return '先别急着加；补齐当前鱼缸缺少的必要信息后再算一次。';
};

const buildPlannedAdditionCompatibilityAction = (decision: CompatibilityDecision): BeginnerCompatibilityActionCore => {
  const codes = codesOf(decision);
  const blockingRules = prioritizePlannedAdditionBlockingRules(decision);
  const warningRules = prioritizeDistinctCompatibilityRules(decision.warningRules);
  const primaryWarningFamily = warningRules[0] ? getCompatibilityRuleFamily(warningRules[0].code) : null;
  const missingData = prioritizeDistinctCompatibilityRules(decision.missingData);
  const hasHardBlock = Array.from(codes).some(code => HARD_BLOCK_CODES.has(code));
  const hasSoftCapacityConcern = Array.from(codes).some(code => SOFT_CAPACITY_CODES.has(code));
  const hasSpaceConcern = Array.from(codes).some(code => SPACE_CODES.has(code));
  const hasBioloadConcern = Array.from(codes).some(code => BIOLOAD_CODES.has(code));
  const hasPhConcern = Array.from(codes).some(code => PH_CODES.has(code));
  const hasGroupSizeGap = codes.has('minimum_group_not_met') || codes.has('group_requirement_gap');
  const hasFinNippingGroupPressure = codes.has('fin_nipping_group_pressure');
  const hasFinNippingTargetVulnerability = codes.has('fin_nipping_target_vulnerability');
  const hasPredationScopeUncertain = codes.has('predation_scope_uncertain');
  const hasPredationVulnerability = codes.has('predation_vulnerability_context');
  const hasTerritorialPressure = Array.from(codes).some(code => TERRITORIAL_CODES.has(code));
  const hasObservedIntervention = codes.has('observed_intervention');
  const hasIdentityUnresolved = codes.has('species_identity_unresolved') || Array.from(codes).some(code => code.startsWith('identity_') && code.endsWith('_unresolved'));
  const hasPublicEvidenceInsufficient = codes.has('species_public_evidence_insufficient') || Array.from(codes).some(code => code.startsWith('public_evidence_') && code.endsWith('_insufficient'));
  const hasEvidenceCeiling = codes.has('species_evidence_ceiling') || Array.from(codes).some(code => code.startsWith('evidence_ceiling_'));
  const hasPredationEvidenceCeiling = codes.has('evidence_ceiling_predation');

  if (decision.status === 'not_recommended') {
    if (hasOnlyPreExistingBlockingRules(decision)) {
      const existingConflictLabel = getPreExistingBlockingLabel(decision);
      return {
        verdict: 'do_not_mix',
        headline: '先处理当前缸已有冲突',
        immediateAction: existingConflictLabel
          ? `先处理并解除 ${existingConflictLabel} 的现有冲突；重新评估通过后，再决定是否继续这次新增。`
          : '先处理并解除当前缸已有的明确冲突；重新评估通过后，再决定是否继续这次新增。',
        primaryReason: existingConflictLabel
          ? `当前缸已有 ${existingConflictLabel} 的明确冲突；这次硬阻断不是候选生物新触发的。`
          : '当前硬阻断来自鱼缸原有组合，不是这次候选生物新触发的冲突。',
        observeAfterAction: '现有阻断解除并重新评估后，再根据候选与当前物种的实际结果决定是否加入。',
        detailsLabel: '为什么这次先暂停新增？',
      };
    }
    const fryPredation = codes.has('fry_predation_risk');
    return {
      verdict: 'do_not_mix',
      headline: fryPredation ? '鱼苗需要隔离' : hasHardBlock ? '不建议混养' : '现在先不要加',
      immediateAction: fryPredation
        ? '不要把鱼苗直接放入当前组合；使用育苗隔离区或独立育苗缸，脱离鱼苗阶段后再重新评估。'
        : hasHardBlock
          ? '先不要把这组生物放在一起；先处理下面的明确阻断风险，再重新判断。'
          : '先暂停新增，处理当前高风险项后再重新判断。',
      primaryReason: primaryBlockingReason(blockingRules, decision.summary || '当前存在明确风险。'),
      observeAfterAction: fryPredation
        ? '鱼苗隔离饲养；只有在生命阶段变化后重新评估通过，才考虑恢复普通混养。'
        : '只有在明确阻断条件已消除并重新评估通过后，才考虑新的混养方案。',
      detailsLabel: fryPredation ? '为什么鱼苗要隔离？' : '为什么不建议？',
    };
  }

  if (decision.status === 'insufficient_data') {
    if (hasIdentityUnresolved) {
      return {
        verdict: 'need_information',
        headline: '先确认具体物种',
        immediateAction: '先确认准确学名、商品名对应物种或具体品系；身份没确认前不要直接套用其他物种的混养结论。',
        primaryReason: '当前目录身份仍未可靠确认，不能把其他近似物种或品系的混养资料直接套用到它。',
        observeAfterAction: '确认准确学名或具体品系后，重新运行混养判断再决定是否加入。',
        detailsLabel: '为什么需要确认身份？',
      };
    }
    if (hasPublicEvidenceInsufficient) {
      return {
        verdict: 'need_information',
        headline: '可靠公开资料还不够',
        immediateAction: '这不是你少填了资料；目前可靠公开来源不足以确认关键风险，先不要据此新增，等有更强证据后再判断。',
        primaryReason: '现有可靠公开来源不足以确认这次决策需要的关键行为或风险边界，不能据此判断为安全可加入。',
        observeAfterAction: '只有在补到更强的可靠来源并重新审核后，再重新运行混养判断。',
        detailsLabel: '哪项资料无法确认？',
      };
    }
    if (decision.missingData.length > 0 && decision.missingData.every(rule => rule.code === 'positive_pair_not_selected')) {
      return {
        verdict: 'need_information',
        headline: '尚未形成混养配对',
        immediateAction: '若要判断混养，请先选择另一种生物。单种已养生物可以如实登记，本次不构成入缸许可。',
        primaryReason: '当前只剩一种生物，已解除的混养冲突不会继续显示，但还没有新的真实配对。',
        observeAfterAction: '选择第二种生物后重新评估实际组合。',
        detailsLabel: '为什么还不能判断混养？',
      };
    }
    if (hasMissingUserInput(codes)) {
      return {
        verdict: 'need_information',
        headline: '先补齐这次判断需要的信息',
        immediateAction: primaryMissingUserInputAction(decision, missingData),
        primaryReason: firstText(missingData, decision.summary || '当前鱼缸缺少这次判断需要的信息。'),
        observeAfterAction: '补齐缺失的鱼缸信息后，重新运行混养判断。',
        detailsLabel: '还缺什么？',
      };
    }
    return {
      verdict: 'need_information',
      headline: '系统资料还没完成审核',
      immediateAction: '这不是你少填了信息；当前物种资料尚未完成可靠审核，先不要据此新增。',
      primaryReason: '当前缺口来自系统内部物种资料审核，不能让你靠猜测或补填鱼缸信息来解决。',
      observeAfterAction: '资料审核完成并重新计算后，再决定是否加入。',
      detailsLabel: '为什么现在不判断？',
    };
  }

  if (decision.status === 'caution') {
    // A yellow risk verdict is not a reviewed permission to add new livestock.
    // The canonical T2 addPolicy requires verified positive direct pair evidence;
    // preserve the scientific caution result and keep this as a planned option.
    if (decision.missingData.some(rule => rule.code === 'positive_pair_direct_evidence_missing')) {
      // Keep the confirmed, actionable risk visible. Risk mitigation changes a
      // proposed plan, not its independent permission to add livestock.
      const threshold = getExplicitCompatibilitySpaceThreshold(warningRules.filter(rule => SPACE_CODES.has(rule.code)));
      const primaryGroupRule = warningRules.find(rule => getCompatibilityRuleFamily(rule.code) === 'group_size');
      const minimum = getExplicitCompatibilityGroupMinimum(primaryGroupRule ? [primaryGroupRule] : []) ?? decision.stockingGuidance?.recommendedMin;
      let headline = '混养配对依据还不完整';
      let adjustment = '先保留到备选清单。';
      if (primaryWarningFamily === 'space') {
        headline = '先处理鱼缸空间不足';
        adjustment = threshold ? `备选方案至少需要 ${threshold}；先调整空间并重新评估。` : '先按成体需求核对并调整最低缸长或水体。';
      } else if (primaryWarningFamily === 'territory') {
        headline = '先处理领地压迫风险';
        adjustment = '先规划足够空间、遮挡和退让路线，准备可立即分隔的方案。';
      } else if (primaryWarningFamily === 'group_size') {
        headline = '先调整备选群体数量';
        adjustment = minimum != null ? `先把备选方案的同种数量规划到至少 ${minimum} 条/只，并重新核对空间和负荷。` : '先按已审核的最低群体要求调整备选数量，并重新核对空间和负荷。';
      } else if (primaryWarningFamily === 'ph') {
        headline = '先核对实际水质';
        adjustment = '测量当前稳定 pH，核对双方已审核的共同区间，不要为了勉强混养突然改变水质。';
      } else if (primaryWarningFamily === 'predation' || primaryWarningFamily === 'aggression') {
        headline = '先处理捕食或行为冲突风险';
        adjustment = '核对成体体型及行为风险，规划遮挡、退让、分隔或更换冲突对象，不要靠试养验证安全。';
      } else if (primaryWarningFamily === 'bioload') {
        headline = '先降低备选方案负荷';
        adjustment = '先减少计划新增数量，核对过滤与维护能力。';
      }
      return {
        verdict: 'need_information',
        headline,
        immediateAction: adjustment + '缺少已审核的直接正向配对依据，先不要加入鱼缸。',
        primaryReason: firstText(warningRules, decision.summary || '当前存在需要管理的风险。') + ' 这些调整不能替代配对资料审核。',
        observeAfterAction: '调整备选方案后重新评估；仍需获得已审核的直接配对依据才能决定是否新增。已经实际饲养的鱼继续如实登记并观察风险。',
        detailsLabel: '查看风险与待补配对证据',
      };
    }
    if (hasEvidenceCeiling) {
      return {
        verdict: 'add_with_conditions',
        headline: hasPredationEvidenceCeiling ? '可以继续判断，但先按可能捕食处理' : '可以继续判断，但要保留安全余量',
        immediateAction: hasPredationEvidenceCeiling
          ? '不要把明显更小、能入口的鱼直接加入；先按已有审核条件搭配，并准备可以立即分隔的方案。'
          : '先按已经审核确认的水体、温度、空间和行为条件执行；缺证据的那一项不要当作“没有风险”。',
        primaryReason: firstText(
          warningRules.filter(rule => rule.code === 'species_evidence_ceiling' || rule.code.startsWith('evidence_ceiling_')),
          '有一项风险已达到公开证据上限，本次只能按保守边界继续判断。',
        ),
        observeAfterAction: '加入后重点观察持续追逐、躲藏、进食受阻、吞咬或水质应激；出现持续异常立即分隔或撤回，并在获得新证据后重新评估。',
        detailsLabel: '哪项风险还缺直接证据？',
      };
    }
    if (hasObservedIntervention) {
      return {
        verdict: 'add_with_conditions',
        headline: '先处理已经发生的问题',
        immediateAction: '先暂停继续加生物；优先处理当前已经出现的持续追逐、进食受阻或其他异常，等现实状态恢复稳定后再重新判断。',
        primaryReason: firstText(warningRules.filter(rule => rule.code === 'observed_intervention'), '当前鱼缸已经出现需要干预的现实异常。'),
        observeAfterAction: '调整或分隔后先确认追逐、躲藏和进食恢复稳定，再考虑继续新增。',
        detailsLabel: '为什么现实问题优先？',
      };
    }
    if (hasPredationScopeUncertain && primaryWarningFamily === 'predation') {
      return {
        verdict: 'add_with_conditions',
        headline: '先核对体型差，再决定是否混养',
        immediateAction: '已确认该物种会取食鱼类，但来源没有给出猎物尺寸边界。不要把明显更小、能入口的鱼直接混入；先比较双方成体体型和口裂，并准备可立即分隔的方案。',
        primaryReason: firstText(warningRules.filter(rule => rule.code === 'predation_scope_uncertain'), '已确认存在食鱼行为，但猎物尺寸范围尚未被可靠来源界定。'),
        observeAfterAction: '重点看持续尾随、追捕、试图吞咬、被追鱼长期躲藏或拒食；出现任一持续异常就立即分隔。',
        detailsLabel: '为什么不是直接判定不能混？',
      };
    }
    if (hasPredationVulnerability) {
      return {
        verdict: 'add_with_conditions',
        headline: '先确认鱼不会把虾当食物',
        immediateAction: '不要直接按“性情温和”判断安全；先确认成体体型、口裂和实际追食行为，并给虾保留密集躲避与可分隔方案。',
        primaryReason: firstText(warningRules.filter(rule => rule.code === 'predation_vulnerability_context'), '组合中存在对鱼类捕食较脆弱的无脊椎动物。'),
        observeAfterAction: '重点看持续追逐、啄咬、虾长期躲藏不出和数量异常减少；出现任一情况就分隔。',
        detailsLabel: '为什么要先确认？',
      };
    }
    if (hasFinNippingTargetVulnerability) {
      return {
        verdict: 'add_with_conditions',
        headline: '先不要把追鳍鱼和脆弱鳍型直接混养',
        immediateAction: '优先更换其中一方；如果只是暂时观察，也要准备立即分隔，不要把短期没追咬当成长期安全。',
        primaryReason: firstText(warningRules.filter(rule => rule.code === 'fin_nipping_target_vulnerability'), '一方有追鳍倾向，另一方对追鳍更脆弱。'),
        observeAfterAction: '重点看持续追逐、鳍条破损、躲藏和进食受阻；出现任一持续异常就分隔。',
        detailsLabel: '为什么这组风险更高？',
      };
    }
    if (hasSpaceConcern && primaryWarningFamily === 'space') {
      const spaceRules = decision.warningRules.filter(rule => SPACE_CODES.has(rule.code));
      const threshold = getExplicitCompatibilitySpaceThreshold(spaceRules);
      return {
        verdict: 'add_with_conditions',
        headline: '当前鱼缸空间不够',
        immediateAction: threshold
          ? `至少需要 ${threshold}再考虑加入。`
          : '先按成体需求核对最低缸长或水体要求；当前空间达不到要求时不要加入。',
        primaryReason: firstText(
          prioritizeCompatibilityRules(spaceRules),
          '当前空间或缸长低于该物种的参考建议。',
        ),
        observeAfterAction: '达到最低空间条件后再重新评估；加入后仍要观察游动受限、抢位、躲藏和进食。',
        detailsLabel: '为什么当前空间不够？',
      };
    }
    if (hasTerritorialPressure) {
      return {
        verdict: 'add_with_conditions',
        headline: '先处理领地压迫风险',
        immediateAction: '先保证有足够的可用空间、遮挡和退让路线，并准备可立即分隔的方案；不要因为暂时没有追逐就直接判定长期安全。',
        primaryReason: firstText(warningRules.filter(rule => TERRITORIAL_CODES.has(rule.code)), '组合存在需要先管理的领地或繁殖护域压力。'),
        observeAfterAction: '重点看持续追逐、堵在角落、进食受阻和长期躲藏；出现持续异常就分隔。',
        detailsLabel: '为什么要先处理领地风险？',
      };
    }
    if (hasFinNippingGroupPressure) {
      return {
        verdict: 'add_with_conditions',
        headline: '先把群体数量补够，再混养',
        immediateAction: '当前不是“少养几条更安全”：先满足追鳍物种的同种最低群体要求，再考虑加入其他鱼。',
        primaryReason: firstText(warningRules.filter(rule => rule.code === 'fin_nipping_group_pressure'), '该物种有追鳍倾向，群体不足时对同缸鱼的骚扰压力更难管理。'),
        observeAfterAction: '群体调整后持续观察；如果仍有持续追鳍、躲藏、破鳍或抢食，再暂停新增并考虑分隔。',
        detailsLabel: '为什么先补群体？',
      };
    }
    if (hasGroupSizeGap) {
      const primaryGroupRule = warningRules.find(rule => getCompatibilityRuleFamily(rule.code) === 'group_size');
      const minimumGroupSize = getExplicitCompatibilityGroupMinimum(primaryGroupRule ? [primaryGroupRule] : [])
        ?? decision.stockingGuidance?.recommendedMin;
      return {
        verdict: 'add_with_conditions',
        headline: '可以养，但数量要够',
        immediateAction: minimumGroupSize
          ? `当前计划数量还不够；先把该物种规划到至少 ${minimumGroupSize} 条/只，再观察是否正常群游和进食。`
          : '当前计划数量还不够；先按该物种的最低群体数量规划到位，再观察是否正常群游和进食。',
        primaryReason: minimumGroupSize
          ? `当前计划数量低于已审核的最低群体数量 ${minimumGroupSize} 条/只。`
          : '该物种需要达到已审核的最低群体数量；少量个体长期饲养并不一定更保守。',
        observeAfterAction: '加入后持续观察是否正常结群、进食，以及是否长期躲藏或被排挤。',
        detailsLabel: '为什么数量不能太少？',
      };
    }
    if (hasPhConcern) {
      return {
        verdict: 'add_with_conditions',
        headline: '先确认实际水质',
        immediateAction: '先测一次当前稳定 pH，并确认组合是否存在可长期维持的共同区间；如果只能卡在边界值，不要先加鱼再观察。',
        primaryReason: firstText(warningRules.filter(rule => PH_CODES.has(rule.code)), '当前组合的 pH 适宜区间需要先确认。'),
        observeAfterAction: '确认实际水质稳定后再加入；加入后继续观察进食、体色、呼吸和应激表现。',
        detailsLabel: '为什么先确认水质？',
      };
    }
    if (hasBioloadConcern || hasSoftCapacityConcern) {
      return {
        verdict: 'add_with_conditions',
        headline: '可以尝试，但别一次加太多',
        immediateAction: '先降低本次新增数量，并确认过滤与维护能承受新增负荷；不要一次把计划数量全部加入，也不要只因为低于一个参考水体值就立刻换缸。',
        primaryReason: firstText(warningRules.filter(rule => BIOLOAD_CODES.has(rule.code)), '当前主要是累计负荷偏高，不是明确的生物学禁配。'),
        observeAfterAction: '加入后持续观察呼吸、进食和明显水质波动；确认持续稳定后再决定是否继续增加。',
        detailsLabel: '为什么只是有条件？',
      };
    }
    return {
      verdict: 'add_with_conditions',
      headline: '可以，但有条件',
      immediateAction: decision.metadata.scope === 'species_only'
        ? '先核对已知风险和目标缸实际条件；本次只是物种初筛，不是入缸许可。'
        : '先处理下面最重要的可调整条件，再少量加入。',
      primaryReason: firstText(warningRules, decision.summary || '当前存在需要管理的风险。'),
      observeAfterAction: '加入后持续观察追咬、躲藏、拒食和呼吸异常；出现持续异常就停止继续加鱼。',
      detailsLabel: '为什么有条件？',
    };
  }

  return {
    verdict: 'add',
    headline: '可以混养',
    immediateAction: decision.metadata.scope === 'species_only'
      ? '物种初筛未发现明确冲突；正式入缸前仍须核对实际鱼缸和生命阶段，本次不是入缸许可。'
      : '可以按当前计划加入；不需要为了这次判断额外调整鱼缸。',
    primaryReason: firstText(decision.passedRules, decision.summary || '当前没有发现明确阻断。'),
    observeAfterAction: '加入后持续观察追咬、拒食和呼吸异常。',
    detailsLabel: '为什么可以？',
  };
};

const buildCurrentTankCompatibilityAction = (
  decision: CompatibilityDecision,
  plannedAction: BeginnerCompatibilityActionCore,
): BeginnerCompatibilityActionCore => {
  const codes = codesOf(decision);
  const hasEvidenceCeiling = codes.has('species_evidence_ceiling') || Array.from(codes).some(code => code.startsWith('evidence_ceiling_'));
  const hasPredationEvidenceCeiling = codes.has('evidence_ceiling_predation');

  if (decision.status === 'not_recommended') {
    return {
      ...plannedAction,
      headline: '当前组合需要尽快调整',
      immediateAction: '尽快分隔明确冲突的物种，先处理阻断风险，再重新判断当前组合。',
      observeAfterAction: '分隔并消除明确冲突后重新评估；没有重新通过前不要恢复原组合。',
    };
  }

  if (decision.status === 'insufficient_data') {
    const hasIdentityUnresolved = codes.has('species_identity_unresolved') || Array.from(codes).some(code => code.startsWith('identity_') && code.endsWith('_unresolved'));
    const hasPublicEvidenceInsufficient = codes.has('species_public_evidence_insufficient') || Array.from(codes).some(code => code.startsWith('public_evidence_') && code.endsWith('_insufficient'));
    return {
      ...plannedAction,
      headline: hasIdentityUnresolved ? '当前组合需要先确认物种身份' : hasPublicEvidenceInsufficient ? '当前组合缺少可靠公开证据' : '当前组合还不能可靠判断',
      immediateAction: hasIdentityUnresolved
        ? '先确认准确学名或具体品系，再判断当前组合是否需要调整。'
        : hasPublicEvidenceInsufficient
          ? '现有可靠公开资料不足以确认关键风险；先维持谨慎观察，不要据此继续扩大当前组合。'
          : hasMissingUserInput(codes)
            ? '先补齐这次判断真正需要的鱼缸信息，再重新判断当前组合是否需要调整。'
            : '这不是你少填了信息；当前物种资料尚未完成可靠审核，先不要据此扩大当前组合。',
      observeAfterAction: hasIdentityUnresolved
        ? '确认准确身份后重新评估当前组合。'
        : hasPublicEvidenceInsufficient
          ? '获得更可靠的公开依据并重新审核后，再重新评估当前组合。'
          : hasMissingUserInput(codes)
            ? '补齐缺失的鱼缸信息后重新评估当前组合。'
            : '资料审核完成并重新计算后，再重新评估当前组合。',
    };
  }

  if (decision.status === 'compatible') {
    return {
      ...plannedAction,
      headline: '当前组合可以继续维持',
      immediateAction: '保持当前配置，不需要为了这次判断额外调整鱼缸。',
      observeAfterAction: '继续观察追咬、拒食、呼吸和长期躲藏是否保持稳定。',
    };
  }

  if (hasEvidenceCeiling) {
    return {
      ...plannedAction,
      headline: hasPredationEvidenceCeiling ? '当前组合先按可能捕食继续观察' : '当前组合可维持，但要保留安全余量',
      immediateAction: hasPredationEvidenceCeiling
        ? '不要继续加入明显更小、能入口的鱼；保持可立即分隔的条件，并优先观察是否出现追捕或吞咬。'
        : '先维持当前配置，不要因为暂时稳定就扩大组合；缺证据的风险继续按保守边界管理。',
      observeAfterAction: '重点观察持续追逐、长期躲藏、拒食、吞咬或水质应激；出现持续异常立即分隔或撤回，并重新评估。',
    };
  }
  if (codes.has('observed_intervention') || codes.has('observed_emergency')) {
    return {
      ...plannedAction,
      headline: '先处理已经发生的问题',
      immediateAction: '优先处理持续追逐、进食受阻或应激异常；必要时立即分隔。',
      observeAfterAction: '处理后确认追逐、躲藏和进食恢复稳定，再重新评估当前组合。',
    };
  }
  if (codes.has('predation_vulnerability_context')) {
    return {
      ...plannedAction,
      headline: '先确认当前捕食风险是否可控',
      immediateAction: '先确认成体体型、口裂和实际追食行为，并给脆弱一方保留密集躲避与可分隔方案。',
      observeAfterAction: '重点看持续追逐、啄咬、长期躲藏和数量异常减少；出现任一情况就分隔。',
    };
  }
  if (codes.has('fin_nipping_target_vulnerability')) {
    return {
      ...plannedAction,
      headline: '当前追鳍组合需要调整',
      immediateAction: '优先分隔或更换其中一方；不要把短期没追咬当成长期安全。',
      observeAfterAction: '重点看持续追逐、鳍条破损、躲藏和进食受阻；持续异常就分隔。',
    };
  }
  if (Array.from(codes).some(code => TERRITORIAL_CODES.has(code))) {
    return {
      ...plannedAction,
      headline: '先处理当前领地压迫风险',
      immediateAction: '增加可用空间、遮挡和退让路线，并准备可立即分隔的方案。',
      observeAfterAction: '重点看持续追逐、堵在角落、进食受阻和长期躲藏；持续异常就分隔。',
    };
  }
  if (codes.has('fin_nipping_group_pressure')) {
    return {
      ...plannedAction,
      headline: '先把当前群体数量补够',
      immediateAction: '先满足追鳍物种的同种最低群体要求，再重新评估当前混养压力。',
      observeAfterAction: '群体调整后持续观察；若仍持续追鳍、躲藏、破鳍或抢食，就分隔。',
    };
  }
  if (codes.has('minimum_group_not_met') || codes.has('group_requirement_gap')) {
    const minimumGroupSize = decision.stockingGuidance?.recommendedMin;
    return {
      ...plannedAction,
      headline: '当前群体数量需要调整',
      immediateAction: minimumGroupSize
        ? `把该物种调整到至少 ${minimumGroupSize} 条/只，再观察是否正常群游和进食。`
        : '按该物种的最低群体数量调整到位，再观察是否正常群游和进食。',
      observeAfterAction: '调整后持续观察，确认结群、进食和躲藏状态恢复稳定。',
    };
  }
  if (Array.from(codes).some(code => PH_CODES.has(code))) {
    return {
      ...plannedAction,
      headline: '先确认当前实际水质',
      immediateAction: '测一次当前稳定 pH，并确认现有组合是否有可长期维持的共同区间。',
      observeAfterAction: '水质稳定后继续观察进食、体色、呼吸和应激表现。',
    };
  }
  if (Array.from(codes).some(code => SPACE_CODES.has(code))) {
    const spaceRules = decision.warningRules.filter(rule => SPACE_CODES.has(rule.code));
    const threshold = getExplicitCompatibilitySpaceThreshold(spaceRules);
    return {
      ...plannedAction,
      headline: '当前空间余量需要调整',
      immediateAction: threshold
        ? `当前至少需要 ${threshold}；未满足前先减少现有数量或保持分隔。`
        : '先按成体需求核对缸长和可用空间；空间偏紧就减少现有数量或升级空间。',
      observeAfterAction: '调整后继续观察游动受限、抢位、躲藏和进食是否正常。',
    };
  }
  if (Array.from(codes).some(code => BIOLOAD_CODES.has(code) || SOFT_CAPACITY_CODES.has(code))) {
    return {
      ...plannedAction,
      headline: '当前负荷偏高，需要调整',
      immediateAction: '先降低当前总负荷，并确认过滤与维护能力能稳定承受现有数量。',
      observeAfterAction: '调整后持续观察呼吸、进食和明显水质波动是否恢复稳定。',
    };
  }

  return {
    ...plannedAction,
    headline: '当前组合有条件可维持',
    immediateAction: '先处理最重要的可调整条件，再重新评估当前组合。',
    observeAfterAction: '调整后继续观察追咬、躲藏、拒食和呼吸异常。',
  };
};

const actionSourceRules = (
  decision: CompatibilityDecision,
  mode: CompatibilityAssessmentMode,
) => getCompatibilityDecisionDisplayRules(decision, mode).slice(0, 2);

const domainAuthoritySourceCodes = (decision: CompatibilityDecision): string[] => {
  const domainCodes = decision.metadata.domainRuleCodes || [];
  if (decision.status === 'caution') {
    return domainCodes.filter(code => (
      code === 'species_evidence_ceiling'
      || code === 'pair_risk_evidence_ceiling'
      || code.startsWith('evidence_ceiling_')
    )).slice(0, 2);
  }
  if (decision.status !== 'insufficient_data') return [];
  const identityCodes = domainCodes.filter(code => (
    code === 'species_identity_unresolved'
    || code === 'pair_identity_evidence_ceiling'
    || (code.startsWith('identity_') && code.endsWith('_unresolved'))
  ));
  const publicEvidenceCodes = domainCodes.filter(code => (
    code === 'species_public_evidence_insufficient'
    || (code.startsWith('public_evidence_') && code.endsWith('_insufficient'))
  ));
  return Array.from(new Set([...identityCodes, ...publicEvidenceCodes])).slice(0, 2);
};

const actionAuthorityLevel = (decision: CompatibilityDecision, sourceCodes: string[]): CompatibilityActionAuthorityLevel => {
  if (decision.status === 'insufficient_data') return 'information_required';
  if (sourceCodes.some(code => HARD_BLOCK_CODES.has(code))) return 'hard_rule';
  if (sourceCodes.some(code => code === 'minimum_group_not_met' || code === 'group_requirement_gap')
    && decision.stockingGuidance?.recommendedMin != null) return 'reviewed_parameter';
  return 'risk_management';
};

const stopConditionFor = (
  decision: CompatibilityDecision,
  mode: CompatibilityAssessmentMode,
): string | null => {
  if (decision.status === 'not_recommended') return mode === 'current_tank'
    ? '明确冲突消除前保持分隔，不要按原组合继续维持。'
    : '明确阻断风险消除前，不要执行当前混养计划。';
  if (decision.status === 'insufficient_data') return mode === 'current_tank'
    ? '关键资料补齐并重新评估前，不要据此继续扩大当前组合。'
    : '关键资料补齐并重新评估前，不要新增。';
  if (decision.status === 'caution') return mode === 'current_tank'
    ? '若出现持续追逐、受伤、拒食、长期躲藏或呼吸异常，立即分隔冲突个体并重新评估，不要继续按原组合观察等待。'
    : '若出现持续追逐、受伤、拒食、长期躲藏或呼吸异常，停止新增并分隔冲突个体后重新评估。';
  return '若出现持续追逐、受伤、拒食或呼吸异常，停止继续新增并重新评估。';
};

export const buildBeginnerCompatibilityAction = (
  decision: CompatibilityDecision,
  mode: CompatibilityAssessmentMode = 'planned_addition',
): BeginnerCompatibilityAction => {
  const riskOnlyPresentation = mode === 'planned_addition' && hasKnownRisksWithAdmissionProofGaps(decision);
  const plannedAction = buildPlannedAdditionCompatibilityAction(riskOnlyPresentation
    ? { ...decision, status: 'caution' } : decision);
  // Missing positive proof prevents PLANNED additions, not factual recording of
  // already stocked livestock. Keep the current-tank monitoring advice intact.
  const existingTankAction = decision.status === 'caution'
    && decision.missingData.some(rule => rule.code === 'positive_pair_direct_evidence_missing')
    ? { ...plannedAction, verdict: 'add_with_conditions' as const }
    : plannedAction;
  const core = mode === 'current_tank'
    ? buildCurrentTankCompatibilityAction(decision, existingTankAction)
    : plannedAction;
  const sourceRules = actionSourceRules(decision, mode);
  const domainSourceCodes = domainAuthoritySourceCodes(decision);
  const sourceRuleCodes = Array.from(new Set([
    ...(mode === 'planned_addition' && core.verdict === 'need_information'
      && decision.missingData.some(rule => rule.code === 'positive_pair_direct_evidence_missing')
      ? ['positive_pair_direct_evidence_missing'] : []),
    ...domainSourceCodes,
    ...sourceRules.map(rule => rule.code),
  ])).slice(0, 2);
  const ruleEvidenceIds = sourceRules.flatMap(rule => (rule.citations || []).map(source => source.id));
  const evidenceIds = Array.from(new Set([
    ...(domainSourceCodes.length > 0 ? (decision.evidenceIds || []) : []),
    ...ruleEvidenceIds,
  ]));
  return {
    ...core,
    authorityLevel: core.verdict === 'need_information'
      ? 'information_required'
      : actionAuthorityLevel(decision, sourceRuleCodes),
    sourceRuleCodes,
    evidenceIds: evidenceIds.length > 0 ? evidenceIds : Array.from(new Set(decision.evidenceIds || [])),
    stopCondition: stopConditionFor(decision, mode),
  };
};
