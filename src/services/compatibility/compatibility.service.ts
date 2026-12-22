import {
  evaluateSpeciesCombination as evaluateLegacySpeciesCombination,
  evaluateTankCompatibility as evaluateLegacyTankCompatibility,
  getTankCompatibilityAddPolicy as getLegacyTankCompatibilityAddPolicy,
  type CompatibilityEvidenceProvider,
  type EvaluateTankCompatibilityInput,
  type TankCompatibilityAddPolicy,
  type TankCompatibilityResult,
  type TankCompatibilityRule,
  type TankCompatibilityStatus,
} from '../../lib/tankCompatibilityEngine';
import type { CompatibilityDecisionReadiness, CompatibilityIntent, StockingGuidance, ObservedCoexistenceStatus } from '../../../packages/domain-rules/src';
import { getCompatibilityAddPolicy } from '../../../packages/domain-rules/src';
import { applyCanonicalCompatibilityDecision } from '../../lib/compatibility/canonical-result.adapter';
import { getCompatibilityStatusLabel } from './compatibility-status-label.service';
import type { Fish } from '../../types';
import { enforceReviewedSpeciesBoundary } from './compatibility-authority-guard';
import { enforcePositiveCompatibilityProof, getPositiveCompatibilityProofGaps } from './compatibility-positive-proof-gate';

/**
 * Application boundary for compatibility decisions.
 *
 * The legacy engine supplies the evidence-rich result shape, while the shared
 * adapter applies the Domain Rules decision and evidence to every caller.
 */
export const evaluateTankCompatibility = (input: EvaluateTankCompatibilityInput): TankCompatibilityResult => {
  const existing = (input.existingSpecies || []).map(entry =>
    'species' in entry ? entry.species : entry
  ).filter((fish):fish is Fish=>Boolean(fish));
  const involved = [...existing,...(input.candidateSpecies?[input.candidateSpecies]:[])];
  const reviewed = enforceReviewedSpeciesBoundary(
    normalizeCanonicalResult(evaluateLegacyTankCompatibility(input)),
    involved,input.evidenceProvider
  );
  const proofGated = enforcePositiveCompatibilityProof(reviewed,involved,input.evidenceProvider,input);
  // A caution verdict explains risk; it does not by itself admit a new species
  // into an existing tank. Do not affect record_existing or single-species plans.
  if (proofGated.status !== 'caution'
      || input.intent === 'record_existing'
      || input.scope === 'species_only'
      || new Set(involved.map(fish => fish.id)).size < 2) return proofGated;
  const missingPositivePairs = getPositiveCompatibilityProofGaps(
    involved, input.evidenceProvider, input,
  ).filter(rule => rule.code === 'positive_pair_direct_evidence_missing');
  if (!missingPositivePairs.length) return proofGated;
  const mergedMissing = new Map(
    [...proofGated.missingData, ...missingPositivePairs].map(rule => [
      rule.code + '|' + [...rule.affectedSpeciesIds].sort().join(','), rule,
    ]),
  );
  return {
    ...proofGated,
    missingData: [...mergedMissing.values()],
    // The affirmative PairRule gap is added after legacy suggestions were built.
    // Reconcile user-facing advice here, without changing the risk verdict or
    // the independent planned-addition addPolicy. Existing-stock and species-
    // only flows were returned above and must remain unchanged.
    suggestions: Array.from(new Set([
      ...proofGated.suggestions.filter(item => ![
        '先处理主要风险项，再按计划加入并持续观察。',
        '当前条件可加入；建议分步加入，并在 3-7 天内观察追咬、拒食和水质波动。',
      ].includes(item)),
      '该组合尚无已审核的直接正向混养证据；先保留备选，核实配对依据和鱼缸条件后再决定是否加入。',
    ])).slice(0, 5),

    metadata: {
      ...proofGated.metadata,
      domainRuleCodes: [...new Set([
        ...proofGated.metadata.domainRuleCodes,
        ...missingPositivePairs.map(rule => rule.code),
      ])],
    },
  };
};

/** Species-only screening cannot authorize stocking, even when an earlier
 * legacy/canonical stage initially returned "compatible" before Reviewer
 * evidence escalated the final verdict. Keep all scientific rules unchanged. */
const reconcileSpeciesOnlySuggestions = (result: TankCompatibilityResult): TankCompatibilityResult => {
  const replacements = new Map([
    [
      '当前条件可加入；建议分步加入，并在 3-7 天内观察追咬、拒食和水质波动。',
      '物种初筛尚不能批准入缸；请先核对实际鱼缸的水质、容量、数量和生命阶段。',
    ],
    [
      '先处理主要风险项，再按计划加入并持续观察。',
      '先处理主要风险项，再核对实际鱼缸条件，决定是否适合加入。',
    ],
  ]);
  const suggestions = Array.from(new Set(
    result.suggestions.map(item => replacements.get(item) ?? item),
  ));
  return { ...result, suggestions };
};

export const evaluateSpeciesCombination = (species: Parameters<typeof evaluateLegacySpeciesCombination>[0]): TankCompatibilityResult => {
  const reviewed = enforceReviewedSpeciesBoundary(normalizeCanonicalResult(
    evaluateLegacySpeciesCombination(species)),species);
  const final = enforcePositiveCompatibilityProof(reviewed,species,undefined,{scope:'species_only'});
  return reconcileSpeciesOnlySuggestions(final);
};

export const getTankCompatibilityAddPolicy = (status: TankCompatibilityStatus): TankCompatibilityAddPolicy => (
  getLegacyTankCompatibilityAddPolicy(status)
);

export const getTankCompatibilityStatusLabel = (status: TankCompatibilityStatus): string => (
  getCompatibilityStatusLabel(status, 'zh-CN')
);

export type CanonicalCompatibilityDecision = {
  status: TankCompatibilityStatus;
  addPolicy: TankCompatibilityAddPolicy;
  ruleCodes: string[];
  catalogVersion: string;
  ruleVersion: string;
  decisionReadiness: CompatibilityDecisionReadiness;
  stockingGuidance: StockingGuidance;
  observedStatus: ObservedCoexistenceStatus;
  evidenceIds: string[];
};

export const getCompatibilityDecision = (
  result: TankCompatibilityResult,
  intent: CompatibilityIntent = result.metadata.intent,
): CanonicalCompatibilityDecision => ({
  status: result.metadata.domainStatus,
  // Preserve the risk verdict. Admission is an independent decision: a
  // yellow planned addition without a reviewed positive PairRule is plan-only.
  // record_existing must continue to record factual livestock with warnings.
  addPolicy: intent === 'planned_addition'
    && result.metadata.domainStatus !== 'not_recommended'
    && result.missingData.some(rule => rule.code === 'positive_pair_direct_evidence_missing')
      ? 'complete_information'
      : getCompatibilityAddPolicy(intent, result.metadata.domainStatus),
  ruleCodes: result.metadata.domainRuleCodes,
  catalogVersion: result.metadata.catalogVersion,
  ruleVersion: result.metadata.ruleVersion,
  decisionReadiness: result.metadata.decisionReadiness,
  stockingGuidance: result.stockingGuidance || {
    kind: 'unknown',
    recommendedMin: null,
    recommendedMax: null,
    constraints: [],
    confidence: 'unknown',
    evidenceIds: [],
  },
  observedStatus: result.observedStatus || 'stable',
  evidenceIds: result.evidenceIds || [],
});

const normalizeCanonicalResult = (result: TankCompatibilityResult): TankCompatibilityResult => {
  const decision = getCompatibilityDecision(result);
  return applyCanonicalCompatibilityDecision(result, decision);
};

export type {
  CompatibilityEvidenceProvider,
  EvaluateTankCompatibilityInput,
  TankCompatibilityAddPolicy,
  TankCompatibilityResult,
  TankCompatibilityRule,
  TankCompatibilityStatus,
};
