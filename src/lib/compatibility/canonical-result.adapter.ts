import type { CompatibilityDecision } from '../../../packages/domain-rules/src';
import type {
  TankCompatibilityResult,
  TankCompatibilityRiskLevel,
  TankCompatibilityRule,
  TankCompatibilityStatus,
} from '../tankCompatibilityEngine';
import { consolidateCompatibilityRules, getCompatibilityRuleSemanticKey } from './rule-semantics';

const SOFT_CAPACITY_DISCLAIMER = '该数值只用于粗略筛查，不代表硬性安全上限。';

const DOMAIN_RULE_EVIDENCE: Record<string, TankCompatibilityRule> = {
  compatibility_clear: {
    code: 'compatibility_clear', title: '未发现明确阻断', evidence: '已审核事实与当前环境没有发现明确的阻断规则。', severity: 'info', basis: 'rule_inference', confidence: 'medium', reviewStatus: 'reviewed', affectedSpeciesIds: [], citations: [],
  },
  bioload_screening_high: {
    code: 'bioload_screening_high', title: '负荷筛查偏高', evidence: '按当前粗粒度体型与数量筛查，负荷偏高；这只是提醒，不等于水体不足或必须换缸，需要结合过滤、成体体型、维护记录与实际水质继续判断。', severity: 'medium', basis: 'tank_condition', confidence: 'low', reviewStatus: 'reviewed', affectedSpeciesIds: [], citations: [],
  },
  bioload_screening_elevated: {
    code: 'bioload_screening_elevated', title: '负荷筛查需要留意', evidence: '按当前粗粒度体型与数量筛查，负荷有所升高；这不是硬性上限，建议结合鱼缸运行稳定性继续观察。', severity: 'medium', basis: 'tank_condition', confidence: 'low', reviewStatus: 'reviewed', affectedSpeciesIds: [], citations: [],
  },
  bioload_screening_high_stable_context: {
    code: 'bioload_screening_high_stable_context', title: '稳定鱼缸下仍需留意负荷', evidence: '当前鱼缸已有较长稳定运行与规律维护记录，但加入后粗粒度负荷筛查仍偏高；稳定历史可以降低误报概率，不能证明新增后一定安全。', severity: 'medium', basis: 'tank_condition', confidence: 'medium', reviewStatus: 'reviewed', affectedSpeciesIds: [], citations: [],
  },
  bioload_screening_elevated_stable_context: {
    code: 'bioload_screening_elevated_stable_context', title: '稳定运行背景已纳入判断', evidence: '当前鱼缸已有较长稳定运行与规律维护记录，粗粒度负荷仅轻度偏高，因此保留为背景提示，不单独升级为风险结论。', severity: 'info', basis: 'tank_condition', confidence: 'medium', reviewStatus: 'reviewed', affectedSpeciesIds: [], citations: [],
  },
  candidate_missing: {
    code: 'candidate_missing', title: '缺少候选生物', evidence: '请先选择要评估的生物。', severity: 'high', basis: 'rule_inference', confidence: 'unknown', reviewStatus: 'draft', affectedSpeciesIds: [], citations: [],
  },
  empty_tank_no_existing_species: {
    code: 'empty_tank_no_existing_species', title: '暂无已记录的缸内生物', evidence: '当前鱼缸还没有已记录的其他生物，暂时无法判断混养关系。', severity: 'medium', basis: 'tank_condition', confidence: 'high', reviewStatus: 'reviewed', affectedSpeciesIds: [], citations: [],
  },
  tank_missing: {
    code: 'tank_missing', title: '缺少当前鱼缸', evidence: '请先选择一个鱼缸，再判断混养适配。', severity: 'high', basis: 'tank_condition', confidence: 'unknown', reviewStatus: 'draft', affectedSpeciesIds: [], citations: [],
  },
  water_type_unknown: {
    code: 'water_type_unknown', title: '水体类型未确认', evidence: '组合中至少一个物种尚未确认淡水或海水类型，暂时无法可靠判断。', severity: 'medium', basis: 'tank_condition', confidence: 'unknown', reviewStatus: 'draft', affectedSpeciesIds: [], citations: [],
  },
  water_type_conflict: {
    code: 'water_type_conflict', title: '物种水体不一致', evidence: '组合中的物种水体类型不一致，不能按同一水体规划加入。', severity: 'high', basis: 'tank_condition', confidence: 'high', reviewStatus: 'reviewed', affectedSpeciesIds: [], citations: [],
  },
  candidate_tank_water_type_conflict: {
    code: 'candidate_tank_water_type_conflict', title: '候选物种与鱼缸水体不一致', evidence: '候选物种水体类型与当前鱼缸不一致，不能规划加入。', severity: 'high', basis: 'tank_condition', confidence: 'high', reviewStatus: 'reviewed', affectedSpeciesIds: [], citations: [],
  },
  predation_risk: {
    code: 'predation_risk', title: '捕食或吞食风险', evidence: '已审核资料显示组合存在捕食或吞食风险。', severity: 'high', basis: 'species_trait', confidence: 'high', reviewStatus: 'reviewed', affectedSpeciesIds: [], citations: [],
  },
  review_pending_predation: {
    code: 'review_pending_predation', title: '捕食范围尚无足够证据', evidence: '当前资料不能确认该物种的捕食对象；不能将缺少捕食证据视为无捕食风险。暂按谨慎处理，补充与目标鱼体型和阶段有关的直接证据后再决定。', severity: 'medium', basis: 'species_trait', confidence: 'unknown', reviewStatus: 'reviewed', affectedSpeciesIds: [], citations: [],
  },
  predation_scope_uncertain: {
    code: 'predation_scope_uncertain', title: '已确认食鱼，但当前猎物范围仍待核验', evidence: '已审核资料记录该物种可取食鱼类，但没有足够依据确认所选物种在当前体型和阶段下是否属于捕食对象；不能把粗粒度 Small 分类直接当作被证实猎物，也不能据此认为没有风险。', severity: 'medium', basis: 'species_trait', confidence: 'medium', reviewStatus: 'reviewed', affectedSpeciesIds: [], citations: [],
  },
  fry_predation_risk: {
    code: 'fry_predation_risk', title: '鱼苗阶段存在已知捕食风险', evidence: '已审核资料明确记录该物种会取食鱼卵或鱼苗；该风险只在对应幼体阶段触发，不外推为对成鱼的普遍捕食。', severity: 'high', basis: 'species_trait', confidence: 'high', reviewStatus: 'reviewed', affectedSpeciesIds: [], citations: [],
  },
  juvenile_predation_risk: {
    code: 'juvenile_predation_risk', title: '幼体阶段仍有捕食风险', evidence: '当前体型可能暂时降低捕食风险，但成体体型和行为仍需纳入长期规划，不能据此确认长期兼容。', severity: 'medium', basis: 'species_trait', confidence: 'medium', reviewStatus: 'reviewed', affectedSpeciesIds: [], citations: [],
  },
  predation_vulnerability_context: {
    code: 'predation_vulnerability_context', title: '存在被捕食脆弱性', evidence: '组合中一方是鱼类，另一方有已审核的被捕食脆弱性。即使对方不是明确捕食者，也不应把“暂时没追吃”当成长期安全。', severity: 'medium', basis: 'species_trait', confidence: 'medium', reviewStatus: 'reviewed', affectedSpeciesIds: [], citations: [],
  },
  territorial_conflict: {
    code: 'territorial_conflict', title: '领地管理需要观察', evidence: '已审核资料显示组合存在领地防御或空间重叠风险，应通过分区、遮挡和现实观察管理，不把领地性标签直接当作阻断。', severity: 'medium', basis: 'species_trait', confidence: 'medium', reviewStatus: 'reviewed', affectedSpeciesIds: [], citations: [],
  },
  conspecific_group_behavior_without_minimum: {
    code: 'conspecific_group_behavior_without_minimum', title: '已确认同种群游行为，饲养数量尚未核定', evidence: '已审核物种资料支持同种群游或群体互动，但没有经过核验的最低饲养数量。不能据此断定当前计划条数已足够，也不能当作与其他鱼种安全混养的许可。', severity: 'medium', basis: 'species_trait', confidence: 'medium', reviewStatus: 'reviewed', affectedSpeciesIds: [], citations: [],
  },
  conspecific_pair_aggression_context: {
    code: 'conspecific_pair_aggression_context', title: '成鱼配对后可能出现同种攻击', evidence: '已审核的物种级养护资料提示：同种成鱼形成配对后，其他同种个体可能面临追逐或攻击。当前仅知道计划数量，不能判定已经配对；需核实配对、生命阶段和分隔空间。这不表示对其他鱼种必然有攻击性，也不是允许入缸的许可。', severity: 'medium', basis: 'species_trait', confidence: 'medium', reviewStatus: 'reviewed', affectedSpeciesIds: [], citations: [],
  },
  territorial_pressure_context: {
    code: 'territorial_pressure_context', title: '和平鱼可能承受领地压力', evidence: '组合中一方有已审核的领地行为，而另一方是低领地或非领地型物种；这不是绝对禁配，但不能把“只有一方有领地性”当成无风险。', severity: 'medium', basis: 'species_trait', confidence: 'medium', reviewStatus: 'reviewed', affectedSpeciesIds: [], citations: [],
  },
  breeding_territory_active: {
    code: 'breeding_territory_active', title: '繁殖护域需要观察', evidence: '物种处于护卵、护幼或产卵状态时，领地和追逐行为可能暂时增强；应先观察并准备分隔方案。', severity: 'medium', basis: 'species_trait', confidence: 'medium', reviewStatus: 'reviewed', affectedSpeciesIds: [], citations: [],
  },
  species_tank_required: {
    code: 'species_tank_required', title: '建议物种缸', evidence: '已审核资料明确建议仅在物种专缸中饲养；该规则只阻止异种混养，不等同于必须单只饲养。', severity: 'high', basis: 'species_trait', confidence: 'high', reviewStatus: 'reviewed', affectedSpeciesIds: [], citations: [],
  },
  single_housing_required: {
    code: 'single_housing_required', title: '更适合单养', evidence: '已审核资料显示候选物种不适合作为普通混养对象。', severity: 'high', basis: 'species_trait', confidence: 'medium', reviewStatus: 'reviewed', affectedSpeciesIds: [], citations: [],
  },
  reviewed_pair_rule: {
    code: 'reviewed_pair_rule', title: '已审核配对需要谨慎', evidence: '已审核配对资料要求在明确确认后再规划加入。', severity: 'medium', basis: 'pair_rule', confidence: 'high', reviewStatus: 'reviewed', affectedSpeciesIds: [], citations: [],
  },
  candidate_water_type_missing: {
    code: 'candidate_water_type_missing', title: '缺少候选物种水体', evidence: '候选物种尚未记录淡水或海水类型，暂时无法可靠判断。', severity: 'medium', basis: 'species_trait', confidence: 'unknown', reviewStatus: 'draft', affectedSpeciesIds: [], citations: [],
  },
  tank_water_type_missing: {
    code: 'tank_water_type_missing', title: '缺少鱼缸水体', evidence: '当前鱼缸尚未确认淡水或海水类型，暂时无法可靠判断。', severity: 'medium', basis: 'tank_condition', confidence: 'unknown', reviewStatus: 'draft', affectedSpeciesIds: [], citations: [],
  },
  tank_volume_missing: {
    code: 'tank_volume_missing', title: '缺少鱼缸容量', evidence: '当前鱼缸容量尚未完整记录，暂时无法可靠判断负荷。', severity: 'medium', basis: 'tank_condition', confidence: 'unknown', reviewStatus: 'draft', affectedSpeciesIds: [], citations: [],
  },
  tank_length_missing: {
    code: 'tank_length_missing', title: '缺少鱼缸长度', evidence: '当前组合包含已审核的最低缸长条件，但尚未记录鱼缸长度。', severity: 'medium', basis: 'tank_condition', confidence: 'unknown', reviewStatus: 'draft', affectedSpeciesIds: [], citations: [],
  },
  tank_temperature_missing: {
    code: 'tank_temperature_missing', title: '缺少目标水温', evidence: '当前鱼缸目标水温尚未记录，暂时无法可靠判断。', severity: 'medium', basis: 'tank_condition', confidence: 'unknown', reviewStatus: 'draft', affectedSpeciesIds: [], citations: [],
  },
  tank_temperature_unreported: {
    code: 'tank_temperature_unreported', title: '未记录准确水温', evidence: '用户没有提供准确水温；物种之间的已审核适温区间仍用于本次混养判断，实际水温留作后续核对。', severity: 'info', basis: 'tank_condition', confidence: 'medium', reviewStatus: 'reviewed', affectedSpeciesIds: [], citations: [],
  },
  tank_volume_unreported_length_available: {
    code: 'tank_volume_unreported_length_available', title: '已用缸长判断空间', evidence: '没有提供准确水体升数，但已提供鱼缸长度；本次先按缸长与物种最低空间要求判断。', severity: 'info', basis: 'tank_condition', confidence: 'medium', reviewStatus: 'reviewed', affectedSpeciesIds: [], citations: [],
  },
  tank_water_type_unreported_species_overlap: {
    code: 'tank_water_type_unreported_species_overlap', title: '水体类型由物种共同需求确认', evidence: '用户未单独填写水体类型，但参与物种的已审核水体需求存在明确共同类型，因此不阻断本次判断。', severity: 'info', basis: 'tank_condition', confidence: 'medium', reviewStatus: 'reviewed', affectedSpeciesIds: [], citations: [],
  },
  risk_coverage_partial: {
    code: 'risk_coverage_partial', title: '基础混养判断可用，风险资料仍在完善', evidence: '物种身份、水体、适温和成体体型已有审核依据，可用于当前基础混养判断；部分 pH、空间或行为风险资料尚未完整覆盖，不会被系统或 AI 自动补成“安全”。', severity: 'info', basis: 'rule_inference', confidence: 'medium', reviewStatus: 'reviewed', affectedSpeciesIds: [], citations: [],
  },
  species_evidence_unreviewed: {
    code: 'species_evidence_unreviewed', title: '物种资料尚未审核', evidence: '至少一个物种的关键行为资料尚未审核，不能据此给出安全结论。', severity: 'medium', basis: 'species_trait', confidence: 'unknown', reviewStatus: 'draft', affectedSpeciesIds: [], citations: [],
  },
  temperature_range_missing: {
    code: 'temperature_range_missing', title: '缺少温度适宜区间', evidence: '组合中至少一个物种缺少可比较的适宜温度区间。', severity: 'medium', basis: 'species_trait', confidence: 'unknown', reviewStatus: 'draft', affectedSpeciesIds: [], citations: [],
  },
  ph_range_missing: {
    code: 'ph_range_missing', title: '缺少 pH 适宜区间', evidence: '组合中至少一个物种缺少可比较的 pH 区间。', severity: 'medium', basis: 'species_trait', confidence: 'unknown', reviewStatus: 'draft', affectedSpeciesIds: [], citations: [],
  },
  temperature_range_conflict: {
    code: 'temperature_range_conflict', title: '温度区间不重合', evidence: '组合中的物种没有共同的适宜温度区间，不能按同一温度规划加入。', severity: 'high', basis: 'tank_condition', confidence: 'high', reviewStatus: 'reviewed', affectedSpeciesIds: [], citations: [],
  },
  temperature_contextual_overlap: {
    code: 'temperature_contextual_overlap', title: '温度仅在较宽审核区间重合', evidence: '核心审核温度区间没有交集，但至少一个物种存在已裁决的较宽养护区间，并能找到共同温度；按谨慎条件处理，不作为硬性不兼容。', severity: 'medium', basis: 'tank_condition', confidence: 'medium', reviewStatus: 'reviewed', affectedSpeciesIds: [], citations: [],
  },
  ph_range_conflict: {
    code: 'ph_range_conflict', title: 'pH 区间差异较大', evidence: '组合中的物种没有明确的共同 pH 区间，需先确认实际水质和物种敏感度。', severity: 'medium', basis: 'tank_condition', confidence: 'medium', reviewStatus: 'reviewed', affectedSpeciesIds: [], citations: [],
  },
  ph_range_edge_overlap: {
    code: 'ph_range_edge_overlap', title: 'pH 适宜区间只在边界相接', evidence: '两个物种的已审核 pH 区间只在单一边界值相交，长期共同水质几乎没有调整余量，应先确认实际稳定水质再决定。', severity: 'medium', basis: 'tank_condition', confidence: 'medium', reviewStatus: 'reviewed', affectedSpeciesIds: [], citations: [],
  },
  tank_gh_outside_reviewed_range: {
    code: 'tank_gh_outside_reviewed_range', title: '当前 GH 不在物种已审范围内', evidence: '鱼缸已记录的 GH 与至少一个参与物种的适宜范围不符，应先核对实测数据。', severity: 'medium', basis: 'tank_condition', confidence: 'high', reviewStatus: 'reviewed', affectedSpeciesIds: [], citations: [],
  },
  gh_range_conflict: {
    code: 'gh_range_conflict', title: 'GH 硬度要求不重合', evidence: '两种鱼已审核的 GH 适宜范围无交集，不建议作为同水质长期混养搭配。', severity: 'high', basis: 'species_trait', confidence: 'high', reviewStatus: 'reviewed', affectedSpeciesIds: [], citations: [],
  },
  gh_range_edge_overlap: {
    code: 'gh_range_edge_overlap', title: 'GH 硬度仅在边界相接', evidence: '两种鱼已审核的 GH 范围仅在单一值接触，缺乏稳定水质调整余量。', severity: 'medium', basis: 'species_trait', confidence: 'high', reviewStatus: 'reviewed', affectedSpeciesIds: [], citations: [],
  },
  tank_ph_conflict: {
    code: 'tank_ph_conflict', title: '当前 pH 超出适宜范围', evidence: '用户记录的鱼缸 pH 不在至少一个参与物种的已审核长期适宜范围内；先复测确认稳定值，不要按一次测量结果大幅调水。', severity: 'medium', basis: 'tank_condition', confidence: 'medium', reviewStatus: 'reviewed', affectedSpeciesIds: [], citations: [],
  },
  tank_temperature_conflict: {
    code: 'tank_temperature_conflict', title: '鱼缸温度不匹配', evidence: '当前鱼缸目标温度不在候选物种的已审核适宜范围内。', severity: 'high', basis: 'tank_condition', confidence: 'high', reviewStatus: 'reviewed', affectedSpeciesIds: [], citations: [],
  },
  tank_temperature_contextual_caution: {
    code: 'tank_temperature_contextual_caution', title: '当前温度超出核心区间', evidence: '当前鱼缸温度超出核心审核区间，但仍在已裁决的较宽审核养护区间内；需要谨慎观察，不作为硬性阻断。', severity: 'medium', basis: 'tank_condition', confidence: 'medium', reviewStatus: 'reviewed', affectedSpeciesIds: [], citations: [],
  },
  tank_volume_below_species_minimum: {
    code: 'tank_volume_below_species_minimum', title: '水体低于物种建议', evidence: '当前水体低于该物种的参考建议值。它用于提醒空间与长期维护压力，不单独作为“不能养”的硬阻断。', severity: 'medium', basis: 'tank_condition', confidence: 'medium', reviewStatus: 'reviewed', affectedSpeciesIds: [], citations: [],
  },
  tank_length_below_species_minimum: {
    code: 'tank_length_below_species_minimum', title: '缸长低于物种建议', evidence: '当前鱼缸长度低于该物种的参考建议值，需要结合成体尺寸、活动方式和可用空间进一步判断。', severity: 'medium', basis: 'tank_condition', confidence: 'medium', reviewStatus: 'reviewed', affectedSpeciesIds: [], citations: [],
  },
  minimum_group_not_met: {
    code: 'minimum_group_not_met', title: '群体数量还不够', evidence: '该物种有已审核的最低群体数量要求；当前计划总数不足时，不建议把少量个体当成更保守的长期饲养方案。', severity: 'medium', basis: 'species_trait', confidence: 'high', reviewStatus: 'reviewed', affectedSpeciesIds: [], citations: [],
  },
  fin_nipping_group_pressure: {
    code: 'fin_nipping_group_pressure', title: '群体不足会放大追鳍压力', evidence: '该物种有已审核的追鳍倾向，而且当前同种数量低于最低群体要求；先处理同种群体结构，再评估与其他鱼长期混养。', severity: 'medium', basis: 'species_trait', confidence: 'high', reviewStatus: 'reviewed', affectedSpeciesIds: [], citations: [],
  },
  fin_nipping_target_vulnerability: {
    code: 'fin_nipping_target_vulnerability', title: '追鳍鱼与脆弱鳍型不匹配', evidence: '组合中一方有已审核的追鳍倾向，另一方有已审核的追鳍脆弱特征或慢游特征；不要把这类组合当作普通兼容关系。', severity: 'medium', basis: 'species_trait', confidence: 'high', reviewStatus: 'reviewed', affectedSpeciesIds: [], citations: [],
  },
  shared_bottom_zone_context: {
    code: 'shared_bottom_zone_context', title: '共享底层活动区', evidence: '两种已审核物种都主要使用底层空间；这只是空间与投喂背景提示，不单独代表不兼容。规划时应留意底床可用面积、躲避位和沉底饵料是否都能被吃到。', severity: 'info', basis: 'species_trait', confidence: 'high', reviewStatus: 'reviewed', affectedSpeciesIds: [], citations: [],
  },
  observed_intervention: {
    code: 'observed_intervention', title: '现实观察需要干预', evidence: '已记录持续追逐或进食排除，建议先暂停新增并调整环境或分隔观察。', severity: 'high', basis: 'tank_condition', confidence: 'high', reviewStatus: 'reviewed', affectedSpeciesIds: [], citations: [],
  },
  observed_emergency: {
    code: 'observed_emergency', title: '现实观察达到紧急等级', evidence: '已记录伤口、呼吸异常或多只死亡，建议立即隔离并优先处理现实风险。', severity: 'high', basis: 'tank_condition', confidence: 'high', reviewStatus: 'reviewed', affectedSpeciesIds: [], citations: [],
  },
};

const uniqueRules = (rules: TankCompatibilityRule[]) => {
  const seen = new Set<string>();
  return rules.filter(rule => {
    const key = `${rule.code}::${rule.evidence}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

const LEGACY_SOFT_CAPACITY_CODES = new Set(['bioload_over_limit', 'bioload_near_limit']);
const LEGACY_SPACE_THRESHOLD_DETAIL_CODES = new Set(['volume_too_small']);
const CANONICAL_REVIEWED_STAGE_HARD_BLOCK_CODES = new Set(['conspecific_fry_predation']);

const GENERIC_COMPATIBILITY_SUGGESTIONS = new Set([
  '先移除阻断风险或更换候选生物。',
  '先解决明确阻断项；如果无法消除，建议更换候选生物。',
  '如需尝试，请先处理主要风险项，再按计划加入并观察。',
  '先处理主要风险项，再按计划加入并持续观察。',
  '先补充鱼缸尺寸、水温或必要设备信息后再评估。',
  '敏感物种可用试纸或滴定测试复核水质；普通判断无需填写 pH 数值。',
  '可以少量加入，并在 3-7 天内观察追咬、拒食和水质波动。',
  '当前条件可加入；建议分步加入，并在 3-7 天内观察追咬、拒食和水质波动。',
]);

const canonicalSuggestions = ({
  status,
  result,
  warningRules,
  missingData,
}: {
  status: TankCompatibilityStatus;
  result: TankCompatibilityResult;
  warningRules: TankCompatibilityRule[];
  missingData: TankCompatibilityRule[];
}) => {
  const preserved = result.suggestions.filter(item => (
    !GENERIC_COMPATIBILITY_SUGGESTIONS.has(item)
    && !item.startsWith('群游物种不要只按少量个体试养')
    && !item.startsWith('先把 ')
  ));
  const sensitiveWaterCheck = result.missingData.some(item => (
    item.code === 'missing_ph' || item.code === 'missing_hardness'
  ));

  if (status === 'not_recommended') {
    preserved.push('先解决明确阻断项；如果无法消除，建议更换候选生物。');
  } else if (status === 'insufficient_data') {
    const evidenceMissing = missingData.some(item => (
      item.code.includes('unreviewed')
      || item.code.includes('evidence')
      || item.code.includes('unknown')
    )) || (result.metadata.domainRuleCodes || []).some(code => (
      code.includes('evidence')
      || code.includes('unreviewed')
      || code.includes('identity')
    ));
    preserved.push(evidenceMissing
      ? '当前公开可靠资料不足以确认关键风险；这不是你少填了鱼缸信息。'
      : '先补充鱼缸尺寸、水温或必要设备信息后再评估。');
  } else if (warningRules.some(rule => rule.code === 'minimum_group_not_met' || rule.code === 'group_requirement_gap')) {
    preserved.push('先满足已审核的最低群体数量，再评估是否加入。');
  } else if (status === 'caution') {
    preserved.push('先处理主要风险项，再按计划加入并持续观察。');
  } else {
    preserved.push('当前条件可加入；建议分步加入，并在 3-7 天内观察追咬、拒食和水质波动。');
  }

  if (sensitiveWaterCheck && status !== 'not_recommended') {
    preserved.push('敏感物种可用试纸或滴定测试复核水质；这只是可选复核，不影响当前混养结论。');
  }

  return Array.from(new Set(preserved)).slice(0, 5);
};

const dedupeRuleCitations = (rules: TankCompatibilityRule[]) => {
  const seen = new Set<string>();
  return rules.flatMap(rule => rule.citations || []).filter(citation => {
    if (citation.reviewStatus !== 'reviewed' || seen.has(citation.id)) return false;
    seen.add(citation.id);
    return true;
  });
};

const preserveExistingCanonicalProvenance = (
  template: TankCompatibilityRule,
  result: TankCompatibilityResult,
): TankCompatibilityRule => {
  const sameCodeRules = [
    ...result.blockingRules,
    ...result.warningRules,
    ...result.passedRules,
    ...result.missingData,
  ].filter(rule => rule.code === template.code && (rule.citations?.length || 0) > 0);
  if (!sameCodeRules.length) return { ...template, citations: [...template.citations] };
  // Preserve exact reviewed GH ranges instead of generic domain copy.
  const exactGhDetail = template.code.startsWith('gh_range_') ? sameCodeRules[0].evidence : null;
  return {
    ...template,
    ...(template.code === 'tank_gh_outside_reviewed_range'
      ? { evidence: sameCodeRules.map(rule => rule.evidence).join('；') }
      : {}),
    ...(exactGhDetail ? { evidence: exactGhDetail } : {}),
    affectedSpeciesIds: Array.from(new Set(sameCodeRules.flatMap(rule => rule.affectedSpeciesIds || []))),
    citations: dedupeRuleCitations(sameCodeRules),
  };
};

export const applyCanonicalCompatibilityDecision = (
  result: TankCompatibilityResult,
  decision: CompatibilityDecision,
): TankCompatibilityResult => {
  const domainRules = decision.ruleCodes
    .map(code => DOMAIN_RULE_EVIDENCE[code])
    .filter((rule): rule is TankCompatibilityRule => Boolean(rule))
    .map(rule => preserveExistingCanonicalProvenance(rule, result));
  const blockingCodes = new Set(['water_type_conflict', 'candidate_tank_water_type_conflict', 'temperature_range_conflict', 'gh_range_conflict', 'tank_temperature_conflict', 'fry_predation_risk', 'predation_risk', 'species_tank_required', 'single_housing_required', 'observed_emergency']);
  const warningCodes = new Set(['reviewed_pair_rule', 'temperature_contextual_overlap', 'tank_temperature_contextual_caution', 'ph_range_conflict', 'gh_range_edge_overlap', 'tank_ph_conflict', 'ph_range_edge_overlap', 'tank_volume_below_species_minimum', 'tank_length_below_species_minimum', 'territorial_conflict', 'conspecific_pair_aggression_context', 'territorial_pressure_context', 'breeding_territory_active', 'juvenile_predation_risk', 'predation_scope_uncertain', 'observed_intervention', 'bioload_screening_high', 'bioload_screening_elevated', 'bioload_screening_high_stable_context', 'minimum_group_not_met', 'fin_nipping_group_pressure', 'fin_nipping_target_vulnerability', 'predation_vulnerability_context']);
  warningCodes.add('conspecific_group_behavior_without_minimum');
  warningCodes.add('review_pending_predation');
  warningCodes.add('tank_gh_outside_reviewed_range');  const domainBlockingRules = domainRules.filter(rule => blockingCodes.has(rule.code));
  const hasConcreteReviewedPairRule = [
    ...result.blockingRules,
    ...result.warningRules,
    ...result.passedRules,
  ].some(rule => rule.code.startsWith('pair_rule_'));
  const domainWarningRules = domainRules.filter(rule => (
    warningCodes.has(rule.code)
    && (rule.code !== 'reviewed_pair_rule' || !hasConcreteReviewedPairRule)
  ));
  const informationalCodes = new Set(['compatibility_clear', 'risk_coverage_partial', 'bioload_screening_elevated_stable_context', 'shared_bottom_zone_context', 'tank_temperature_unreported', 'tank_volume_unreported_length_available', 'tank_water_type_unreported_species_overlap']);
  const domainMissingRules = domainRules.filter(rule => !blockingCodes.has(rule.code) && !warningCodes.has(rule.code) && !informationalCodes.has(rule.code));
  const domainInformationalRules = domainRules.filter(rule => informationalCodes.has(rule.code));

  // The legacy engine is presentation/evidence input only. Old coarse load
  // thresholds are explicitly reclassified as warnings so they cannot leak
  // back into a canonical hard-block decision.
  const legacySoftCapacityWarnings = [
    ...result.blockingRules.filter(rule => LEGACY_SOFT_CAPACITY_CODES.has(rule.code)),
    ...result.warningRules.filter(rule => LEGACY_SOFT_CAPACITY_CODES.has(rule.code)),
  ].map(rule => ({
    ...rule,
    title: '容量/负荷参考提醒',
    evidence: rule.evidence.includes(SOFT_CAPACITY_DISCLAIMER)
      ? rule.evidence
      : `${rule.evidence} ${SOFT_CAPACITY_DISCLAIMER}`,
    severity: 'medium' as const,
    confidence: 'low' as const,
  }));
  const legacyHardBlocks = result.blockingRules.filter(rule => !LEGACY_SOFT_CAPACITY_CODES.has(rule.code));
  // Species-fit can classify a severe volume shortfall as a legacy hard block,
  // while Domain intentionally keeps minimum-space planning as a caution. When
  // Domain does not hard-block, retain the exact reviewed threshold only as
  // warning detail so canonical status stays authoritative and the user does
  // not lose actionable values such as "至少 243L".
  const legacyDowngradedSpaceThresholdWarnings = result.blockingRules
    .filter(rule => LEGACY_SPACE_THRESHOLD_DETAIL_CODES.has(rule.code))
    .map(rule => ({ ...rule, severity: 'medium' as const }));
  const legacyWarnings = result.warningRules.filter(rule => !LEGACY_SOFT_CAPACITY_CODES.has(rule.code));
  const reviewedStageHardBlocks = legacyHardBlocks.filter(rule => (
    rule.reviewStatus === 'reviewed' && CANONICAL_REVIEWED_STAGE_HARD_BLOCK_CODES.has(rule.code)
  ));
  // Life-stage risk is reviewed authority that is not yet represented in the
  // Domain input contract. Preserve only this explicit reviewed bridge here;
  // all other legacy hard blocks remain subordinate to Domain status.
  const effectiveStatus: TankCompatibilityStatus = reviewedStageHardBlocks.length > 0
    ? 'not_recommended'
    : decision.status;

  const concreteReviewedPairBlocking = legacyHardBlocks.filter(rule => rule.code.startsWith('pair_rule_'));
  const reviewedPairBlocking = decision.status === 'not_recommended'
    && decision.ruleCodes.includes('reviewed_pair_rule')
    && concreteReviewedPairBlocking.length === 0
    ? domainRules.filter(rule => rule.code === 'reviewed_pair_rule')
    : [];
  const domainBlockingWithoutGenericPair = domainBlockingRules.filter(rule => rule.code !== 'reviewed_pair_rule');
  const domainBlockingSemanticKeys = new Set(
    domainBlockingWithoutGenericPair.map(rule => getCompatibilityRuleSemanticKey(rule.code)),
  );
  // A Domain hard block must not act as a blanket permission for unrelated
  // legacy hard blocks. Preserve legacy detail only when it supports the same
  // canonical hard-risk semantic. Reviewed stage-risk and direct pair bridges
  // are handled explicitly below because Domain does not yet carry their full
  // scoped evidence.
  const domainSupportedLegacyHardBlocks = legacyHardBlocks.filter(rule => (
    !rule.code.startsWith('pair_rule_')
    && domainBlockingSemanticKeys.has(getCompatibilityRuleSemanticKey(rule.code))
  ));
  const domainBlockingPriority: Record<string, number> = {
    candidate_tank_water_type_conflict: 0,
    water_type_conflict: 1,
    temperature_range_conflict: 2,
    gh_range_conflict: 3,
    tank_temperature_conflict: 3,
    fry_predation_risk: 4,
    predation_risk: 5,
    species_tank_required: 6,
    single_housing_required: 7,
    observed_emergency: 8,
  };
  const orderedDomainBlockingRules = [...domainBlockingWithoutGenericPair].sort(
    (left, right) => (domainBlockingPriority[left.code] ?? 99) - (domainBlockingPriority[right.code] ?? 99),
  );
  // Legacy fit confirmations for pH / GH and unspecified equipment are advisory
  // checks, not decision-critical user inputs. When some other authority gap makes
  // the overall decision insufficient, do not promote them into missingData and
  // make the user think test kits or equipment details are prerequisites.
  const supersededLegacyMissingCodes = new Set<string>([
    'missing_ph',
    'missing_hardness',
    'missing_filter',
    'missing_heater',
  ]);
  const domainCodeSet = new Set(domainRules.map(rule => rule.code));

  // Domain input semantics are the canonical authority for whether an omitted
  // tank value is decision-critical. Do not let legacy confirmations promote
  // the same omitted value back into missingData after another, unrelated
  // field makes the overall decision insufficient.
  if (domainCodeSet.has('tank_temperature_unreported')) {
    ['missing_temperature', 'missing_tank_temperature', 'tank_temperature_missing']
      .forEach(code => supersededLegacyMissingCodes.add(code));
  }
  if (domainCodeSet.has('tank_volume_unreported_length_available')) {
    ['missing_volume', 'missing_tank_volume', 'tank_volume_missing']
      .forEach(code => supersededLegacyMissingCodes.add(code));
  }
  if (domainCodeSet.has('tank_water_type_unreported_species_overlap')) {
    ['missing_tank_water_type', 'tank_water_type_missing']
      .forEach(code => supersededLegacyMissingCodes.add(code));
  }

  // When Domain already exposes the canonical missing input, keep that single
  // source of truth and suppress duplicate legacy aliases for the same field.
  if (domainMissingRules.some(rule => rule.code === 'tank_volume_missing')) {
    // One input (long × wide × high) resolves volume and the derived length.
    // Do not ask for the same dimensions again as a separate per-species
    // 'missing_length' after the authoritative tank_volume_missing gap.
    ['missing_volume', 'missing_tank_volume', 'missing_length', 'missing_tank_length']
      .forEach(code => supersededLegacyMissingCodes.add(code));
  }
  if (domainMissingRules.some(rule => rule.code === 'tank_length_missing')) {
    ['missing_length', 'missing_tank_length'].forEach(code => supersededLegacyMissingCodes.add(code));
  }
  if (domainMissingRules.some(rule => rule.code === 'tank_temperature_missing')) {
    ['missing_temperature', 'missing_tank_temperature'].forEach(code => supersededLegacyMissingCodes.add(code));
  }
  if (domainMissingRules.some(rule => rule.code === 'tank_water_type_missing')) {
    supersededLegacyMissingCodes.add('missing_tank_water_type');
  }

  const effectiveLegacyMissingData = result.missingData.filter(
    rule => !supersededLegacyMissingCodes.has(rule.code),
  );

  const blockingRules = effectiveStatus === 'not_recommended'
    ? consolidateCompatibilityRules([
      ...orderedDomainBlockingRules,
      ...domainSupportedLegacyHardBlocks,
      ...reviewedStageHardBlocks,
      ...concreteReviewedPairBlocking,
      ...reviewedPairBlocking,
    ])
    : [];
  const missingData = effectiveStatus === 'insufficient_data'
    ? uniqueRules([...domainMissingRules, ...effectiveLegacyMissingData])
    : [];
  const warningRules = effectiveStatus === 'caution' || effectiveStatus === 'insufficient_data' || effectiveStatus === 'not_recommended'
    ? consolidateCompatibilityRules([...domainWarningRules, ...legacySoftCapacityWarnings, ...legacyDowngradedSpaceThresholdWarnings, ...legacyWarnings])
    : [];
  const riskLevel: TankCompatibilityRiskLevel = effectiveStatus === 'not_recommended'
    ? 'high'
    : effectiveStatus === 'insufficient_data'
      ? 'unknown'
      : effectiveStatus === 'caution'
        ? 'medium'
        : 'none';
  const summary = effectiveStatus === 'not_recommended'
    ? blockingRules[0]?.evidence || result.summary
    : effectiveStatus === 'insufficient_data'
      ? missingData[0]?.evidence || '关键资料不足，暂时无法可靠判断。'
      : effectiveStatus === 'caution'
        ? warningRules[0]?.evidence || result.summary
        : domainInformationalRules.find(rule => rule.code === 'compatibility_clear')?.evidence
          || '已审核事实与当前环境没有发现明确阻断或需要先处理的条件风险。';
  return {
    ...result,
    status: effectiveStatus,
    riskLevel,
    summary,
    blockingRules,
    warningRules,
    passedRules: uniqueRules([...result.passedRules, ...domainInformationalRules]),
    missingData,
    suggestions: canonicalSuggestions({ status: effectiveStatus, result, warningRules, missingData }),
    stockingGuidance: decision.stockingGuidance,
    observedStatus: decision.observedStatus,
    evidenceIds: decision.evidenceIds,
  };
};
