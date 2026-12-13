import type { Aquarium } from '../../types';
import {
  evaluateCompatibilityDecision, type CompatibilityItem,
} from '../../modules/knowledge/compatibilityKnowledge';
import type { CompatibilityDecision } from '../../modules/knowledge/knowledge.types';
import {
  getCompatibilityDecision,
  type CompatibilityEvidenceProvider,
  type TankCompatibilityAddPolicy,
  type TankCompatibilityRule,
} from './compatibility.service';
import { getCompatibilityStatusLabel } from './compatibility-status-label.service';

/** Two independent readings of the SAME selected fish. The first is
 * informational only; ONLY the existing tank Domain can authorize adding.
 * No locally inferred PairRule, age, pH or GH is used to unlock a verdict. */
export type CompatibilityTwoStageInput = Readonly<{
  items: CompatibilityItem[];
  tank?: Aquarium | null;
  evidenceProvider?: CompatibilityEvidenceProvider;
}>;
export type CompatibilityTwoStageRule = Readonly<{
  code: string; title: string; detail: string;
  reviewStatus: TankCompatibilityRule['reviewStatus'];
  affectedSpeciesIds: readonly string[];
}>;
export type CompatibilityTwoStageUserInput = Readonly<{
  field: 'tank' | 'water_type' | 'temperature' | 'ph' | 'space' | 'life_stage';
  label: string;
}>;
export type CompatibilityTwoStageResult = Readonly<{
  contractVersion: 'aqua_compatibility_two_stage_v1';
  speciesCount: number;
  screening: {
    scope: 'species_only';
    title: '物种基础相容性';
    status: CompatibilityDecision['status'];
    label: string;
    decisionReadiness: CompatibilityDecision['metadata']['decisionReadiness'];
    riskFindings: CompatibilityTwoStageRule[];
    uncertainties: CompatibilityTwoStageRule[];
    canAuthorizeStocking: false;
    explanation: string;
  };
  stocking: {
    scope: 'current_tank' | 'tank_not_selected';
    title: '当前鱼缸入缸判断';
    status: CompatibilityDecision['status'] | null;
    label: string;
    decisionReadiness: CompatibilityDecision['metadata']['decisionReadiness'] | null;
    addPolicy: TankCompatibilityAddPolicy | 'not_evaluated';
    canAddNow: boolean;
    requiresConfirmation: boolean;
    riskFindings: CompatibilityTwoStageRule[];
    missingUserInputs: CompatibilityTwoStageUserInput[];
    pendingSystemEvidence: CompatibilityTwoStageRule[];
    explanation: string;
  };
  outcomesDiffer: boolean;
}>;

const toRule = (rule: TankCompatibilityRule): CompatibilityTwoStageRule => ({
  code: rule.code, title: rule.title, detail: rule.evidence || rule.title,
  reviewStatus: rule.reviewStatus,
  affectedSpeciesIds: [...(rule.affectedSpeciesIds || [])],
});
const distinctRules = (rules: readonly TankCompatibilityRule[]): CompatibilityTwoStageRule[] => {
  const seen = new Set<string>();
  return rules.filter(rule => {
    const id = rule.code + '|' + [...(rule.affectedSpeciesIds || [])].sort().join(',');
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  }).map(toRule);
};
const positiveNumber = (value: unknown) => value !== undefined && value !== null
  && String(value).trim() !== '' && Number.isFinite(Number(value)) && Number(value) > 0;

const classifyUserInputs = (
  tank: Aquarium, items: readonly CompatibilityItem[],
  missing: readonly TankCompatibilityRule[],
): CompatibilityTwoStageUserInput[] => {
  const codes = new Set(missing.map(rule => rule.code));
  const result: CompatibilityTwoStageUserInput[] = [];
  const add = (field: CompatibilityTwoStageUserInput['field'], label: string) => {
    if (!result.some(item => item.field === field)) result.push({ field, label });
  };
  if (codes.has('positive_tank_context_unverified') || codes.has('positive_tank_water_unverified')) {
    if (!tank.waterType) add('water_type', '核对鱼缸是淡水、汽水还是海水。');
    if (!positiveNumber(tank.targetTemperature)) add('temperature', '填写实测或明确设定的水温，不使用假定数值。');
    if (!positiveNumber(tank.ph)) add('ph', '补充实测的酸碱度（pH），不要为了凑数字频繁调整水质。');
  }
  
  // The tank owner's unrecorded water category is an actionable input, not
  // an unreviewed species-source or PairRule obligation.
  if ((codes.has('missing_water_type') || codes.has('tank_water_type_missing'))
    && !tank.waterType) {
    add('water_type', '核对鱼缸是淡水、汽水还是海水。');
  }
  if (codes.has('positive_tank_context_unverified') || codes.has('positive_tank_space_unverified')
    || codes.has('tank_volume_missing') || codes.has('tank_length_missing')) {
    if (!positiveNumber(tank.dimensions?.length) || !positiveNumber(tank.dimensions?.width)
      || !positiveNumber(tank.dimensions?.height)) {
      add('space', '记录实际长、宽、高，核对可用空间。');
    }
  }
  if (codes.has('positive_life_stage_unverified')) {
    const incomplete = items.some(item => item.origin === 'existing'
      ? !item.existingBatches?.length
        || item.existingBatches.some(batch => !batch.lifeStage || batch.lifeStage === 'unknown')
      : !item.candidateLifeStage || item.candidateLifeStage === 'unknown');
    if (incomplete) add('life_stage', '确认原住鱼及候选鱼的真实生命阶段（幼鱼／亚成鱼／成鱼）。');
  }
  // GH is not a blanket mandatory input. Reviewed hardness-sensitive rules
  // continue to operate inside the existing compatibility Domain.
  return result;
};

const classifySystemGaps = (
  missing: readonly TankCompatibilityRule[],
  userInputs: readonly CompatibilityTwoStageUserInput[],
): CompatibilityTwoStageRule[] => {
  const covered = new Set<string>();
  if (userInputs.some(item => ['water_type', 'temperature', 'ph'].includes(item.field)))
    covered.add('positive_tank_water_unverified');
  if (userInputs.some(item => item.field === 'water_type')) {
    covered.add('missing_water_type');
    covered.add('tank_water_type_missing');
  }
  if (userInputs.some(item => item.field === 'space')) {
    covered.add('positive_tank_space_unverified');
    covered.add('tank_volume_missing');
    covered.add('tank_length_missing');
  }
  if (userInputs.some(item => item.field === 'life_stage'))
    covered.add('positive_life_stage_unverified');
  // Direct positive PairRule, species identity and approved field coverage
  // are ALWAYS system-owned, never actions requested from a family user.
  return distinctRules(missing.filter(rule => !covered.has(rule.code)));};

const describeScreen = (decision: CompatibilityDecision): string => {
  if (decision.status === 'not_recommended') return '物种层面有明确不建议混养的冲突；不要据此认定安全。';
  if (decision.status === 'caution') return '基础习性与环境可以比较，但已有需要注意的风险；这不是入缸许可。';
  if (decision.status === 'compatible') return '基础属性初筛未发现明确阻断；仍可能存在未审核风险，不能直接入缸。';
  return '物种基础信息尚不足；不代表组合安全，也不代表已有证据证明冲突。';
};

/** Read-only projection; never mutates the canonical four-level Domain result. */
export const evaluateCompatibilityTwoStages = ({
  items, tank = null, evidenceProvider,
}: CompatibilityTwoStageInput): CompatibilityTwoStageResult => {
  const speciesCount = new Set(items.map(item => item.species?.id).filter(Boolean)).size;
  const baseline = evaluateCompatibilityDecision({ items, tank: null, evidenceProvider });
  const screeningUncertainties = distinctRules(baseline.missingData);
  const screening = {
    scope: 'species_only' as const,
    title: '物种基础相容性' as const,
    status: baseline.status,
    label: getCompatibilityStatusLabel(baseline.status, 'zh-CN'),
    decisionReadiness: baseline.metadata.decisionReadiness,
    riskFindings: distinctRules([...baseline.blockingRules, ...baseline.warningRules]),
    uncertainties: screeningUncertainties,
    canAuthorizeStocking: false as const,
    explanation: baseline.status === 'compatible' && screeningUncertainties.length > 0
      ? '基础初筛未发现明确冲突，但仍有 ' + screeningUncertainties.length
        + ' 项习性或来源信息未核验（如：' + screeningUncertainties[0].title
        + '）；不能直接入缸。'
      : describeScreen(baseline),
  };
  if (!tank) return {
    contractVersion: 'aqua_compatibility_two_stage_v1',
    speciesCount, screening,
    stocking: {
      scope: 'tank_not_selected', title: '当前鱼缸入缸判断', status: null,
      label: '尚未评估实际鱼缸', decisionReadiness: null,
      addPolicy: 'not_evaluated', canAddNow: false,
      requiresConfirmation: false, riskFindings: [],
      missingUserInputs: [{ field: 'tank', label: '先选择实际鱼缸，再核对入缸条件。' }],
      pendingSystemEvidence: [],
      explanation: '无鱼缸时只能初筛。基础绿灯不能用于自动加鱼。',
    },
    outcomesDiffer: false,
  };

  const actual = evaluateCompatibilityDecision({ items, tank, evidenceProvider });
  const canonical = getCompatibilityDecision(actual.aggregateResult, 'planned_addition');
  const userMissing = classifyUserInputs(tank, items, actual.missingData);
  const systemPending = classifySystemGaps(actual.missingData, userMissing);
  const canAddNow = speciesCount >= 2 && canonical.addPolicy === 'allow'
    && canonical.status === 'compatible'
    && canonical.decisionReadiness === 'reviewed'
    && actual.missingData.length === 0
    && baseline.status !== 'not_recommended';
  const requiresConfirmation = speciesCount >= 2 && !canAddNow && canonical.addPolicy === 'confirm';
  // A human can supply real tank observations, but cannot approve a PairRule,
  // species identity or runtime evidence. Report the first actionable owner
  // separately; no wording here may change the canonical verdict/addPolicy.
  const systemCodes = new Set(systemPending.map(rule => rule.code));
  const systemNextStep = systemCodes.has('species_identity_unresolved')
    || systemCodes.has('positive_species_identity_unverified')
    ? 'Aqua 需要先审核物种或品系身份；可先保留备选，不要用相似鱼的资料代替。'
    : systemCodes.has('species_runtime_profile_missing')
      ? 'Aqua 尚需补齐正式物种审核档案；可先保留备选，反复修改水质参数不能补齐系统证据。'
      : systemCodes.has('positive_pair_direct_evidence_missing')
        ? 'Aqua 尚缺两鱼直接兼容的已审核配对依据；可先保存备选，填写更多参数不能代替配对审核。'
        : systemPending.length
          ? 'Aqua 仍需核验物种习性或来源证据；可先保存备选，这部分不是你需要补写的资料。'
          : null;
  const userNextStep = userMissing.length
    ? '你可以先补充真实鱼缸条件：' + userMissing.slice(0, 2).map(item => item.label).join('；')
    : null;
  const explanation = canonical.status === 'not_recommended'
    ? '当前鱼缸存在明确阻断风险；不要加入，补参数也不能覆盖已确认的冲突。'
    : canAddNow
      ? '当前 Domain 入缸条件已核验；仍按原加鱼流程执行和观察。'
      : userNextStep && systemNextStep
        ? userNextStep + ' 同时，' + systemNextStep
        : userNextStep
          ? userNextStep + ' 这只是补全判断条件，不等于已经允许入缸。'
          : systemNextStep
            ? systemNextStep
            : canonical.status === 'caution'
              ? '当前仍有已识别的水质、空间或行为风险；先核对风险原因，无法排除时保留备选，不要直接加鱼。'
              : '当前信息不足以授权加鱼；先保存备选，不要把基础初筛当作入缸许可。';

  return {
    contractVersion: 'aqua_compatibility_two_stage_v1',
    speciesCount, screening,
    stocking: {
      scope: 'current_tank', title: '当前鱼缸入缸判断',
      status: canonical.status, label: getCompatibilityStatusLabel(canonical.status, 'zh-CN'),
      decisionReadiness: canonical.decisionReadiness, addPolicy: canonical.addPolicy,
      canAddNow, requiresConfirmation,
      riskFindings: distinctRules([...actual.blockingRules, ...actual.warningRules]),
      missingUserInputs: userMissing, pendingSystemEvidence: systemPending,
      explanation,
    },
    outcomesDiffer: baseline.status !== canonical.status,
  };
};
