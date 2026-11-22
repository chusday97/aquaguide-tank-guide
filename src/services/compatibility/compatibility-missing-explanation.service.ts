import type { TankCompatibilityResult, TankCompatibilityRule } from '../../lib/tankCompatibilityEngine';

/**
 * User-facing explanation of missing compatibility inputs. Pure projection of
 * the canonical rule result: it cannot change status, review, or add policy.
 * A tank measurement is the user's task; source/identity verification belongs
 * to Aqua, even when both gaps are present in the same evaluation.
 */
export type CompatibilityMissingCause = 'identity' | 'tank_input' | 'science_evidence' | 'none';

export type CompatibilityMissingExplanation = {
  cause: CompatibilityMissingCause;
  headline: string;
  userAction: string | null;
  systemAction: string | null;
  missingIdentity: string[];
  missingTank: string[];
  missingScience: string[];
};

const IDENTITY_CODES = new Set([
  'species_identity_unresolved',
  'species_identity_held',
  'identity_unresolved',
  'positive_species_identity_unverified',
]);
const SCIENCE_CODES = new Set([
  'species_runtime_profile_missing',
  'species_evidence_unreviewed',
  'temperature_range_missing',
  'ph_range_missing',
  'candidate_water_type_missing',
  'water_type_unknown',
  'positive_species_risk_fields_unverified',
  'positive_pair_direct_evidence_missing',
]);
const TANK_INPUT_CODES = new Set([
  'tank_missing',
  'recorded_life_stage_missing',
  'tank_volume_missing',
  'tank_length_missing',
  'tank_temperature_missing',
  'tank_water_type_missing',
  'missing_length',
  'missing_tank_length',
  'missing_volume',
  'missing_tank_volume',
  'missing_temperature',
  'missing_tank_temperature',
  'missing_tank_water_type',
  'positive_pair_not_selected',
  'positive_tank_context_unverified',
  'positive_tank_space_unverified',
  'positive_tank_water_unverified',
  'positive_life_stage_unverified',
]);
const TANK_DIMENSION_CODES = new Set(['tank_volume_missing', 'tank_length_missing', 'missing_length', 'missing_volume', 'missing_tank_length', 'missing_tank_volume', 'positive_tank_space_unverified']);
const TANK_TEMPERATURE_CODES = new Set(['tank_temperature_missing', 'missing_temperature', 'missing_tank_temperature']);
const TANK_WATER_CODES = new Set(['tank_water_type_missing', 'missing_tank_water_type', 'positive_tank_water_unverified']);
/** Only user-measurable fields open settings; unknown science/identity stays HOLD. */
export const getCompatibilityTankSettingsPanel = (missingRuleCodes: readonly string[]): 'size' | 'parameters' | null => {
  if (missingRuleCodes.some(code => TANK_DIMENSION_CODES.has(code))) return 'size';
  if (missingRuleCodes.some(code => TANK_TEMPERATURE_CODES.has(code) || TANK_WATER_CODES.has(code))) return 'parameters';
  return null;
};


const unique = (arr: string[]): string[] => [...new Set(arr)];

export const getCompatibilityMissingExplanation = (
  result: Pick<TankCompatibilityResult, 'status' | 'missingData'> | null | undefined,
): CompatibilityMissingExplanation => {
  const noGap: CompatibilityMissingExplanation = {
    cause: 'none',
    headline: '',
    userAction: null,
    systemAction: null,
    missingIdentity: [],
    missingTank: [],
    missingScience: [],
  };
  if (!result || result.status !== 'insufficient_data') return noGap;

  const identity: TankCompatibilityRule[] = [];
  const tank: TankCompatibilityRule[] = [];
  const science: TankCompatibilityRule[] = [];
  for (const rule of result.missingData) {
    if (IDENTITY_CODES.has(rule.code)) identity.push(rule);
    else if (TANK_INPUT_CODES.has(rule.code)) tank.push(rule);
    else if (SCIENCE_CODES.has(rule.code)) science.push(rule);
    // Fail closed for unknown source gaps. An unknown rule must not be
    // classified as something the user can fix by filling a form.
    else science.push(rule);
  }

  const hasDimensionGap = tank.some(rule => TANK_DIMENSION_CODES.has(rule.code));
  const hasTemperatureGap = tank.some(rule => TANK_TEMPERATURE_CODES.has(rule.code));
  const hasWaterGap = tank.some(rule => TANK_WATER_CODES.has(rule.code));
  const tankInstructions = unique([
    ...(tank.some(rule => rule.code === 'tank_missing' || rule.code === 'positive_tank_context_unverified')
      ? ['选择要评估的鱼缸'] : []),
    ...(tank.some(rule => rule.code === 'positive_pair_not_selected')
      ? ['至少选择两种不同物种进行混养比较'] : []),
    ...(hasDimensionGap ? ['填写实际鱼缸长、宽、高（cm）'] : []),
    ...(hasTemperatureGap ? ['记录实际水温'] : []),
    ...(hasWaterGap
      ? [tank.some(rule => rule.code === 'positive_tank_water_unverified')
        ? '核对实际鱼缸水体类型、目标水温和 pH' : '确认淡水或海水鱼缸'] : []),
    ...(tank.some(rule => rule.code === 'recorded_life_stage_missing')
      ? ['在鱼缸记录中确认原住生物的实际生命阶段'] : []),
    ...(tank.some(rule => rule.code === 'positive_life_stage_unverified')
      ? ['核对原住鱼生命阶段，并明确本次拟加入鱼的生命阶段'] : []),
  ]);
  const userAction = tank.length ? tankInstructions.length
    ? tankInstructions.join('；')
    : '补充本次混养评估缺少的鱼缸实测条件'
    : null;
  const systemTasks = [
    ...(identity.length ? ['核实物种或品系身份，不能自动继承基础种的安全结论'] : []),
    ...(science.some(rule => rule.code === 'positive_pair_direct_evidence_missing')
      ? ['Aqua 负责核验每一对物种的直接兼容证据；未发现冲突不代表已经证明安全'] : []),
    ...(science.some(rule => rule.code !== 'positive_pair_direct_evidence_missing')
      ? ['补齐或复核专业风险证据，这不是用户需要查论文的问题'] : []),
  ];
  const systemAction = systemTasks.length ? systemTasks.join('；') : null;

  const cause: CompatibilityMissingCause = identity.length
    ? 'identity'
    : tank.length
      ? 'tank_input'
      : 'science_evidence';
  const unknownDirectPairs = new Set(science
    .filter(rule => rule.code === 'positive_pair_direct_evidence_missing')
    .map(rule => [...rule.affectedSpeciesIds].sort().join('|'))).size;
  const headline = identity.length
    ? '物种身份尚未核实，不能以相似物种判断混养安全。'
    : unknownDirectPairs > 0
      ? `还有 ${unknownDirectPairs} 组配对缺少已审核的直接兼容证据；不能把“未发现冲突”当作安全许可。`
      : tank.some(rule => rule.code === 'recorded_life_stage_missing'
        || rule.code === 'positive_life_stage_unverified')
        ? '原住或候选鱼的生命阶段尚未确认，不能假设它们都是成鱼。'
        : tank.length
          ? '目前还有需要实际核对的鱼缸条件；未填写不等于不符合要求。'
          : '关键专业证据尚未完成核验，不能把资料缺口当成安全结论。';
  return {
    cause, headline, userAction, systemAction,
    missingIdentity: unique(identity.map(r => r.code)),
    missingTank: unique(tank.map(r => r.code)),
    missingScience: unique(science.map(r => r.code)),
  };
};
