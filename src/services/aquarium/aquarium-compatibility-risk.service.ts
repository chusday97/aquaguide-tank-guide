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

export type AquariumCompatibilityRiskGroup =
  | '容量风险'
  | '水质参数冲突'
  | '混养风险'
  | '信息不足';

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
};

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

    return {
      group: decision.status === 'insufficient_data' ? '信息不足' : groupForRule(rule.code),
      severity,
      title: rule.title || action.headline,
      detail: rule.evidence || action.primaryReason,
      nextStep: action.immediateAction,
      subjects: subjectsForRule(decision, rule),
      actionSteps: Array.from(new Set(actions)),
      avoidActions: action.stopCondition ? [action.stopCondition] : [],
      primaryAction,
      primaryLabel: primaryAction === 'open_settings' ? '补充鱼缸信息' : '查看相关生物',
      authority: 'canonical_compatibility',
      decisionStatus: decision.status,
      sourceRuleCodes: Array.from(new Set([rule.code, ...action.sourceRuleCodes].filter(Boolean))),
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
