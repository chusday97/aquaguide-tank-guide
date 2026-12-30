import type { Aquarium, Fish } from '../../types';
import type { DiagnosisRecord } from '../../modules/diagnosis/diagnosis.types';
import type { CompatibilityDecision } from '../../modules/knowledge/knowledge.types';
import type { CompatibilityEvidenceProvider } from '../compatibility/compatibility.service';
import {
  buildBeginnerCompatibilityAction,
  getCompatibilityDecisionDisplayRules,
  getCompatibilityRuleFamily,
} from '../compatibility/compatibility-action.service';
import { deriveCurrentTankState } from './tank-state-evidence.service';
import { sanitizeUserFacingRuleText } from '../decision/unified-aquarium-decision.service';

export type AquariumCompatibilityRiskGroup =
  | '容量风险'
  | '水质参数冲突'
  | '混养风险'
  | '信息不足';

export type StructuredTankRiskType =
  | 'tank_length'
  | 'tank_volume'
  | 'schooling_group'
  | 'temperature'
  | 'ph_water'
  | 'gh_hardness'
  | 'predation_aggression'
  | 'salinity_water_type'
  | 'life_stage'
  | 'missing_info'
  | 'other';

export type StructuredRiskAction =
  | 'split_tank'
  | 'add_buddies'
  | 'adjust_temp'
  | 'edit_tank_size'
  | 'ask_aqua';

export type StructuredRiskMetrics = {
  current?: number;
  required?: number;
  min?: number;
  max?: number;
  unit: 'cm' | 'L' | 'tail' | '°C' | 'pH' | 'dGH';
};

export type AquariumCompatibilityRiskItem = {
  group: AquariumCompatibilityRiskGroup;
  severity: 'info' | 'warning' | 'danger';
  title: string;
  detail: string;
  nextStep: string;
  subjects: Array<{ id: string; name: string; quantity: number }>;
  actionSteps: string[];
  avoidActions: string[];
  primaryAction: 'open_roster' | 'open_settings';
  primaryLabel: string;
  authority: 'canonical_compatibility';
  decisionStatus: CompatibilityDecision['status'];
  sourceRuleCodes: string[];
  riskType: StructuredTankRiskType;
  recommendedAction: StructuredRiskAction;
  metrics?: StructuredRiskMetrics;
  whyDetail?: string;
};

export function classifyCompatibilityRule(
  ruleCode: string,
  detail: string,
  subjects: Array<{ id: string; name: string; quantity?: number }> = [],
): {
  riskType: StructuredTankRiskType;
  recommendedAction: StructuredRiskAction;
  metrics?: StructuredRiskMetrics;
} {
  const code = String(ruleCode || '').trim();

  if (code === 'tank_length_below_species_minimum') {
    const cmNums = detail.match(/(\d+(?:\.\d+)?)\s*cm/gi)?.map(s => Number(s.replace(/cm/i, '').trim())).filter(Number.isFinite) || [];
    const required = cmNums[0];
    const current = cmNums[1];
    return {
      riskType: 'tank_length',
      recommendedAction: 'split_tank',
      metrics: required != null || current != null ? { required, current, unit: 'cm' } : undefined,
    };
  }

  if (code === 'tank_volume_below_species_minimum' || code.startsWith('bioload_screening_')) {
    const literNums = detail.match(/(\d+(?:\.\d+)?)\s*L\b/gi)?.map(s => Number(s.replace(/L/i, '').trim())).filter(Number.isFinite) || [];
    const required = literNums[0];
    const current = literNums[1];
    return {
      riskType: 'tank_volume',
      recommendedAction: 'split_tank',
      metrics: required != null || current != null ? { required, current, unit: 'L' } : undefined,
    };
  }

  if (
    code === 'minimum_group_not_met'
    || code === 'fin_nipping_group_pressure'
    || code.startsWith('conspecific_group_')
  ) {
    const current = subjects[0]?.quantity;
    const explicitReqMatch = detail.match(/(?:至少|不少于|建议|需要|推荐|最低|≥|>=)\s*(?:约\s*)?(\d+)\s*[条尾只]/);
    let required: number | undefined = explicitReqMatch ? Number(explicitReqMatch[1]) : undefined;
    if (required == null) {
      const allCounts = Array.from(detail.matchAll(/(\d+)\s*[条尾只]/g))
        .map(m => Number(m[1]))
        .filter(n => Number.isFinite(n) && n > 0);
      const candidates = current != null ? allCounts.filter(n => n > current) : allCounts;
      if (candidates.length > 0) {
        required = Math.min(...candidates);
      }
    }
    if (required != null && current != null && required <= current) {
      required = undefined;
    }
    return {
      riskType: 'schooling_group',
      recommendedAction: 'add_buddies',
      metrics: required != null || current != null ? { current, required, unit: 'tail' } : undefined,
    };
  }

  if (
    code === 'temperature_range_conflict'
    || code === 'tank_temperature_conflict'
    || code === 'temperature_contextual_overlap'
    || code === 'tank_temperature_contextual_caution'
  ) {
    const range = detail.match(/(\d+(?:\.\d+)?)\s*[–—\-~]\s*(\d+(?:\.\d+)?)/);
    return {
      riskType: 'temperature',
      recommendedAction: 'adjust_temp',
      metrics: range ? { min: Number(range[1]), max: Number(range[2]), unit: '°C' } : undefined,
    };
  }

  if (code === 'ph_range_conflict' || code === 'ph_range_edge_overlap' || code === 'tank_ph_conflict') {
    const range = detail.match(/(\d+(?:\.\d+)?)\s*[–—\-~]\s*(\d+(?:\.\d+)?)/);
    return {
      riskType: 'ph_water',
      recommendedAction: 'ask_aqua',
      metrics: range ? { min: Number(range[1]), max: Number(range[2]), unit: 'pH' } : undefined,
    };
  }

  if (code === 'gh_range_conflict' || code === 'gh_range_edge_overlap' || code === 'tank_gh_outside_reviewed_range') {
    const range = detail.match(/(\d+(?:\.\d+)?)\s*[–—\-~]\s*(\d+(?:\.\d+)?)/);
    return {
      riskType: 'gh_hardness',
      recommendedAction: 'ask_aqua',
      metrics: range ? { min: Number(range[1]), max: Number(range[2]), unit: 'dGH' } : undefined,
    };
  }

  if (code === 'fry_predation_risk' || code === 'juvenile_predation_risk') {
    return { riskType: 'life_stage', recommendedAction: 'split_tank' };
  }

  if (code === 'water_type_conflict' || code === 'candidate_tank_water_type_conflict') {
    return { riskType: 'salinity_water_type', recommendedAction: 'split_tank' };
  }

  if (
    code.startsWith('predation_')
    || code.startsWith('territorial_')
    || code === 'fin_nipping_target_vulnerability'
    || code === 'species_tank_required'
    || code === 'single_housing_required'
    || code === 'conspecific_pair_aggression_context'
    || code === 'breeding_territory_active'
    || code.startsWith('pair_rule_')
    || code === 'reviewed_pair_rule'
    || code === 'observed_intervention'
    || code === 'observed_emergency'
  ) {
    return { riskType: 'predation_aggression', recommendedAction: 'split_tank' };
  }

  if (code.endsWith('_missing') || code === 'species_evidence_unreviewed' || code === 'water_type_unknown') {
    const isSizeMissing = code === 'tank_volume_missing' || code === 'tank_length_missing';
    const isTempMissing = code === 'tank_temperature_missing';
    return {
      riskType: 'missing_info',
      recommendedAction: isSizeMissing ? 'edit_tank_size' : isTempMissing ? 'adjust_temp' : 'ask_aqua',
    };
  }

  return { riskType: 'other', recommendedAction: 'ask_aqua' };
}

export type AquariumCanonicalCompatibilityRiskState = {
  decision: CompatibilityDecision | null;
  risks: AquariumCompatibilityRiskItem[];
};

const groupForRule = (code: string): AquariumCompatibilityRiskGroup => {
  const family = getCompatibilityRuleFamily(code);
  if (family === 'space' || family === 'bioload') return '容量风险';
  if (['water_type', 'temperature', 'ph'].includes(family)) return '水质参数冲突';
  if (family === 'missing_information') return '信息不足';
  return '混养风险';
};

const isTankInputRule = (code: string) => (
  code.includes('tank_')
  && (
    code.includes('_missing')
    || code.includes('water_type')
    || code.includes('temperature')
    || code.includes('volume')
    || code.includes('length')
    || code.includes('ph')
  )
);

const subjectsForRule = (
  decision: CompatibilityDecision,
  rule: { affectedSpeciesIds?: string[] },
): Array<{ id: string; name: string; quantity: number }> => {
  const assessment = decision.assessmentItems || [];
  const affected = new Set(rule.affectedSpeciesIds || []);
  const selected = affected.size > 0
    ? assessment.filter(item => affected.has(item.speciesId))
    : decision.primaryConflict
      ? assessment.filter(item => (
          item.speciesId === decision.primaryConflict!.speciesA.id
          || item.speciesId === decision.primaryConflict!.speciesB.id
        ))
      : assessment;

  return selected.map(item => ({
    id: item.speciesId,
    name: item.name,
    quantity: item.quantity,
  }));
};

export const buildAquariumCompatibilityRiskItems = (
  decision: CompatibilityDecision | null,
): AquariumCompatibilityRiskItem[] => {
  if (!decision || decision.status === 'compatible') return [];

  const action = buildBeginnerCompatibilityAction(decision, 'current_tank');
  const displayRules = getCompatibilityDecisionDisplayRules(decision, 'current_tank');
  const severity: AquariumCompatibilityRiskItem['severity'] = decision.status === 'not_recommended'
    ? 'danger'
    : decision.status === 'caution'
      ? 'warning'
      : 'info';

  const rules = displayRules.length > 0
    ? displayRules
    : decision.status === 'insufficient_data'
      ? decision.missingData
      : decision.status === 'not_recommended'
        ? decision.blockingRules
        : decision.warningRules;

  return rules.slice(0, 4).map(rule => {
    const primaryAction = isTankInputRule(rule.code) && decision.status === 'insufficient_data'
      ? 'open_settings' as const
      : 'open_roster' as const;
    const actions = [
      action.immediateAction,
      action.observeAfterAction,
    ].filter((step): step is string => Boolean(step));

    const subjects = subjectsForRule(decision, rule);
    const detail = sanitizeUserFacingRuleText(rule.evidence || action.primaryReason);
    const structured = classifyCompatibilityRule(rule.code, detail, subjects);

    return {
      group: decision.status === 'insufficient_data' ? '信息不足' : groupForRule(rule.code),
      severity,
      title: sanitizeUserFacingRuleText(rule.title || action.headline),
      detail,
      whyDetail: detail,
      nextStep: action.immediateAction,
      subjects,
      actionSteps: Array.from(new Set(actions)),
      avoidActions: action.stopCondition ? [action.stopCondition] : [],
      primaryAction,
      primaryLabel: primaryAction === 'open_settings' ? '补充鱼缸信息' : '查看相关生物',
      authority: 'canonical_compatibility',
      decisionStatus: decision.status,
      sourceRuleCodes: Array.from(new Set([rule.code, ...action.sourceRuleCodes].filter(Boolean))),
      riskType: structured.riskType,
      recommendedAction: structured.recommendedAction,
      metrics: structured.metrics,
    };
  });
};

export const deriveAquariumCanonicalCompatibilityRisks = ({
  aquarium,
  speciesCatalog,
  diagnosisRecords = [],
  evidenceProvider,
  now,
}: {
  aquarium: Aquarium | null | undefined;
  speciesCatalog: Fish[];
  diagnosisRecords?: DiagnosisRecord[];
  evidenceProvider?: CompatibilityEvidenceProvider;
  now?: Date;
}): AquariumCanonicalCompatibilityRiskState => {
  if (!aquarium || aquarium.fishes.length === 0) return { decision: null, risks: [] };

  const state = deriveCurrentTankState({
    aquarium,
    speciesCatalog,
    diagnosisRecords,
    evidenceProvider,
    now,
  });

  return {
    decision: state.compatibilityDecision,
    risks: buildAquariumCompatibilityRiskItems(state.compatibilityDecision),
  };
};
