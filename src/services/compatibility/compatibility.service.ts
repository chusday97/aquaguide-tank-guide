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
import { enforcePositiveCompatibilityProof } from './compatibility-positive-proof-gate';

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
  return enforcePositiveCompatibilityProof(reviewed,involved,input.evidenceProvider,input);
};

export const evaluateSpeciesCombination = (species: Parameters<typeof evaluateLegacySpeciesCombination>[0]): TankCompatibilityResult => {
  const reviewed = enforceReviewedSpeciesBoundary(normalizeCanonicalResult(
    evaluateLegacySpeciesCombination(species)),species);
  return enforcePositiveCompatibilityProof(reviewed,species,undefined,{scope:'species_only'});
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
  addPolicy: getCompatibilityAddPolicy(intent, result.metadata.domainStatus),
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
