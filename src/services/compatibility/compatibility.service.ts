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
import {
  formatVariantInheritanceSuggestions,
  resolveVariantParentForCompatibility,
} from './variant-inheritance.service';

/**
 * Application boundary for compatibility decisions.
 *
 * The legacy engine supplies the evidence-rich result shape, while the shared
 * adapter applies the Domain Rules decision and evidence to every caller.
 */
export const evaluateTankCompatibility = (input: EvaluateTankCompatibilityInput): TankCompatibilityResult => {
  const rawExisting = (input.existingSpecies || []).map(entry =>
    'species' in entry ? entry.species : entry
  ).filter((fish):fish is Fish=>Boolean(fish));
  const allRawIds = new Set([...rawExisting.map(f => f.id), ...(input.candidateSpecies ? [input.candidateSpecies.id] : [])]);
  const resolutions = [
    ...rawExisting.map(f => resolveVariantParentForCompatibility(f, allRawIds)),
    ...(input.candidateSpecies ? [resolveVariantParentForCompatibility(input.candidateSpecies, allRawIds)] : []),
  ];
  const resolvedById = new Map(resolutions.map(r => [r.original.id, r.effective]));
  const mappedInput: EvaluateTankCompatibilityInput = {
    ...input,
    candidateSpecies: input.candidateSpecies ? (resolvedById.get(input.candidateSpecies.id) ?? input.candidateSpecies) : input.candidateSpecies,
    existingSpecies: (input.existingSpecies || []).map(entry =>
      'species' in entry
        ? { ...entry, species: entry.species ? (resolvedById.get(entry.species.id) ?? entry.species) : entry.species }
        : ('id' in entry ? (resolvedById.get(entry.id) ?? entry) : entry)
    ),
  };
  const existing = (mappedInput.existingSpecies || []).map(entry =>
    'species' in entry ? entry.species : entry
  ).filter((fish):fish is Fish=>Boolean(fish));
  const involved = [...existing,...(mappedInput.candidateSpecies?[mappedInput.candidateSpecies]:[])];
  const variantNotes = formatVariantInheritanceSuggestions(resolutions);
  const withVariantNotes = (res: TankCompatibilityResult): TankCompatibilityResult =>
    variantNotes.length ? { ...res, suggestions: Array.from(new Set([...res.suggestions, ...variantNotes])).slice(0, 8) } : res;
  const reviewed = enforceReviewedSpeciesBoundary(
    normalizeCanonicalResult(evaluateLegacyTankCompatibility(mappedInput)),
    involved,mappedInput.evidenceProvider
  );
  const proofGated = enforcePositiveCompatibilityProof(reviewed,involved,mappedInput.evidenceProvider,mappedInput);
  // A caution verdict explains risk; it does not by itself admit a new species
  // into an existing tank. Do not affect record_existing or single-species plans.
  if (proofGated.status !== 'caution'
      || mappedInput.intent === 'record_existing'
      || mappedInput.scope === 'species_only'
      || new Set(involved.map(fish => fish.id)).size < 2) return withVariantNotes(proofGated);
  const missingPositivePairs = getPositiveCompatibilityProofGaps(
    involved, mappedInput.evidenceProvider, mappedInput,
  ).filter(rule => rule.code === 'positive_pair_direct_evidence_missing');
  if (!missingPositivePairs.length) return withVariantNotes(proofGated);
  const mergedMissing = new Map(
    [...proofGated.missingData, ...missingPositivePairs].map(rule => [
      rule.code + '|' + [...rule.affectedSpeciesIds].sort().join(','), rule,
    ]),
  );
  return withVariantNotes({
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
  });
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
  const allIds = new Set(species.map(fish => fish.id));
  const resolutions = species.map(fish => resolveVariantParentForCompatibility(fish, allIds));
  const effectiveSpecies = resolutions.map(r => r.effective);
  const reviewed = enforceReviewedSpeciesBoundary(normalizeCanonicalResult(
    evaluateLegacySpeciesCombination(effectiveSpecies)),effectiveSpecies);
  const final = enforcePositiveCompatibilityProof(reviewed,effectiveSpecies,undefined,{scope:'species_only'});
  const reconciled = reconcileSpeciesOnlySuggestions(final);
  const variantNotes = formatVariantInheritanceSuggestions(resolutions);
  return variantNotes.length
    ? { ...reconciled, suggestions: Array.from(new Set([...reconciled.suggestions, ...variantNotes])).slice(0, 8) }
    : reconciled;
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
