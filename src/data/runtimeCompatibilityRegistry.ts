import { GENERIC_COMPATIBILITY_ONBOARDING_REQUIRED_FACTS } from '../../packages/contracts/src';
import type {
  ReviewedCompatibilityPairRuleDto,
  ReviewedCompatibilityProfileDto,
  ReviewedCompatibilityStageRiskRuleDto,
  RuntimeEvidenceSourceDto,
} from '../../packages/contracts/src';
import type { CompatibilityRequiredFact, DomainSpeciesFact } from '../../packages/domain-rules/src';
import { applyWithdrawnCatalogPredationEvidence } from './catalogReviewedPublicProjection';
import { exactStringSet, getCompatibilityProfileAuthorityGeneration } from './compatibilityAuthorityRollout';
import {
  getCompatibilityEvidenceAudit,
  type ReviewedCompatibilityProfile,
  type ReviewedPairRule,
  type ReviewedStageRiskProfile,
} from './compatibilityEvidence';

/** Published, source-linked partial fields returned by the existing DB
 * bootstrap. These are neither full reviewed Profiles nor PairRules. */
export type RuntimeReviewedFieldAuthorityDto = {
  catalogKey: string;
  approvedFields: CompatibilityRequiredFact[];
  fact: DomainSpeciesFact;
  fieldCitations: Partial<Record<CompatibilityRequiredFact, RuntimeEvidenceSourceDto[]>>;
  version: number;
};

export type CompatibilityBootstrapResponse = {
  profiles: ReviewedCompatibilityProfileDto[];
  pairRules: ReviewedCompatibilityPairRuleDto[];
  fieldAuthorities?: RuntimeReviewedFieldAuthorityDto[];
  authority: 'reviewed-db' | 'reviewed-git';
  counts: { profiles: number; pairRules: number };
};

export type RuntimeCompatibilityStatus = {
  source: 'reviewed-db' | 'reviewed-git' | 'static-fallback';
  profiles: number;
  pairRules: number;
  stageRiskRules: number;
  authorityVersion: string;
  fallbackReason?: string;
};

const pairKey = (left: string, right: string) => [left, right].sort().join('__');
const cloneCitation = <T extends object>(source: T): T => ({ ...source });
const cloneStockingGuidance = (guidance: ReviewedCompatibilityProfile['stockingGuidance']) => guidance ? ({
  ...guidance,
  constraints: [...guidance.constraints],
  evidenceIds: [...guidance.evidenceIds],
}) : undefined;
const cloneProfile = (profile: ReviewedCompatibilityProfile): ReviewedCompatibilityProfile => ({
  ...profile,
  behaviorTraits: [...profile.behaviorTraits],
  predationTargets: [...profile.predationTargets],
  citations: profile.citations.map(source => cloneCitation(source)),
  ...(profile.requiredFacts ? { requiredFacts: [...profile.requiredFacts] } : {}),
  ...(profile.stockingGuidance ? { stockingGuidance: cloneStockingGuidance(profile.stockingGuidance) } : {}),
});
const clonePairRule = (rule: ReviewedPairRule): ReviewedPairRule => ({
  ...rule,
  speciesIds: [...rule.speciesIds] as [string, string],
  mitigation: [...rule.mitigation],
  affectedSpeciesIds: [...rule.affectedSpeciesIds],
  citations: rule.citations.map(source => cloneCitation(source)),
});
const cloneStageRisk = (rule: ReviewedStageRiskProfile): ReviewedStageRiskProfile => ({
  ...rule,
  youngerStages: [...rule.youngerStages],
  olderStages: [...rule.olderStages],
  mitigation: [...rule.mitigation],
  affectedSpeciesIds: [...rule.affectedSpeciesIds],
  citations: rule.citations.map(source => cloneCitation(source)),
});

const staticAudit = getCompatibilityEvidenceAudit();
const staticProfileKeys = new Set(staticAudit.reviewedProfiles.map(profile => profile.speciesId));
const staticPairKeys = new Set(staticAudit.reviewedPairRules.map(rule => pairKey(...rule.speciesIds)));
const STATIC_AUTHORITY_VERSION = 'tank-compatibility-v3-reviewed-evidence';

const hashAuthorityVersion = (value: string) => {
  let hash = 0x811c9dc5;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
};
const stageRiskSignature = (rule: ReviewedCompatibilityStageRiskRuleDto) => {
  const citations = rule.citations.map(source => `${source.id}@${source.version}`).sort().join(',');
  return [
    rule.ruleKey,
    [...rule.youngerStages].sort().join(','),
    [...rule.olderStages].sort().join(','),
    rule.verdict,
    rule.riskType,
    rule.reason,
    [...rule.mitigation].sort().join(','),
    rule.basis,
    rule.confidence,
    citations,
  ].join('~');
};
const reviewedAuthorityVersion = (payload: CompatibilityBootstrapResponse) => {
  const profileVersions = payload.profiles.map(profile => {
    const citations = profile.citations.map(source => `${source.id}@${source.version}`).sort().join(',');
    const requiredFacts = [...profile.requiredFacts].sort().join(',');
    const stocking = profile.stockingGuidance ? JSON.stringify(profile.stockingGuidance) : '';
    const stageRisks = [...profile.stageRiskRules].sort((a, b) => a.ruleKey.localeCompare(b.ruleKey)).map(stageRiskSignature).join(';');
    return `profile:${profile.catalogKey}@${profile.version}[${citations}]<${requiredFacts}><${stocking}><${stageRisks}>`;
  }).sort();
  const pairVersions = payload.pairRules.map(rule => {
    const citations = rule.citations.map(source => `${source.id}@${source.version}`).sort().join(',');
    return `pair:${pairKey(...rule.catalogKeys)}@${rule.version}[${citations}]`;
  }).sort();
  const partialFieldVersions = (payload.fieldAuthorities || []).map(authority => {
    const citations = authority.approvedFields.flatMap(field =>
      (authority.fieldCitations[field] || []).map(source => `${field}:${source.id}@${source.version}`)).sort();
    return `field:${authority.catalogKey}@${authority.version}:${JSON.stringify(authority.fact)}[${citations.join(',')}]`;
  }).sort();
  const source = payload.authority === 'reviewed-git' ? 'git' : 'db';
  return `tank-compatibility-v3-reviewed-${source}-${hashAuthorityVersion([...profileVersions, ...pairVersions, ...partialFieldVersions].join('|'))}`;};

let runtimeProfiles = new Map<string, ReviewedCompatibilityProfile>();
let runtimePairRules = new Map<string, ReviewedPairRule>();
let runtimeStageRisks = new Map<string, ReviewedStageRiskProfile[]>();
let runtimeFieldAuthorities = new Map<string, RuntimeReviewedFieldAuthorityDto>();
let runtimeStatus: RuntimeCompatibilityStatus = {
  source: 'static-fallback',
  profiles: staticAudit.reviewedProfiles.length,
  pairRules: staticAudit.reviewedPairRules.length,
  stageRiskRules: staticAudit.reviewedStageRiskProfiles.length,
  authorityVersion: STATIC_AUTHORITY_VERSION,
};

const buildStaticStageRiskMap = () => {
  const map = new Map<string, ReviewedStageRiskProfile[]>();
  for (const rule of staticAudit.reviewedStageRiskProfiles) {
    map.set(rule.speciesId, [...(map.get(rule.speciesId) || []), cloneStageRisk(rule)]);
  }
  return map;
};

export const resetRuntimeCompatibilityEvidence = (reason?: string) => {
  runtimeProfiles = new Map(staticAudit.reviewedProfiles.map(profile => [profile.speciesId, cloneProfile(profile)]));
  runtimePairRules = new Map(staticAudit.reviewedPairRules.map(rule => [pairKey(...rule.speciesIds), clonePairRule(rule)]));
  runtimeStageRisks = buildStaticStageRiskMap();
  runtimeFieldAuthorities = new Map();
  runtimeStatus = {
    source: 'static-fallback',
    profiles: runtimeProfiles.size,
    pairRules: runtimePairRules.size,
    stageRiskRules: Array.from(runtimeStageRisks.values()).reduce((sum, rules) => sum + rules.length, 0),
    authorityVersion: STATIC_AUTHORITY_VERSION,
    ...(reason ? { fallbackReason: reason } : {}),
  };
};
const reviewedCitations = (citations: Array<{ reviewStatus?: string }>) => (
  citations.length > 0 && citations.every(source => source.reviewStatus === 'reviewed')
);
const fieldAuthorityPayloadIsValid = (items: RuntimeReviewedFieldAuthorityDto[] | undefined) => {
  if (items === undefined) return true;
  if (!Array.isArray(items)) return false;
  const keys = new Set<string>();
  const allowedFields = new Set<string>(GENERIC_COMPATIBILITY_ONBOARDING_REQUIRED_FACTS);
  return items.every(item => {
    if (!item || typeof item.catalogKey !== 'string' || !item.catalogKey.trim()
      || keys.has(item.catalogKey) || item.fact?.id !== item.catalogKey
      || !Number.isInteger(item.version) || item.version < 1
      || !Array.isArray(item.approvedFields) || !item.approvedFields.length
      || !item.fieldCitations || typeof item.fieldCitations !== 'object') return false;
    keys.add(item.catalogKey);
    const uniqueFields = new Set(item.approvedFields);
    if (uniqueFields.size !== item.approvedFields.length
      || item.approvedFields.some(field => !allowedFields.has(field))) return false;
    if (item.fact.reviewed && uniqueFields.size < allowedFields.size) return false;
    return item.approvedFields.every(field => item.fact.compatibilityFactDispositions?.[field] === 'ready'
      && item.fact.compatibilityReviewedFacts?.includes(field)
      && Array.isArray(item.fieldCitations[field])
      && reviewedCitations(item.fieldCitations[field] || [])
      && (item.fieldCitations[field] || []).every(source => typeof source.id === 'string'
        && source.id.trim().length > 0 && typeof source.url === 'string'
        && source.url.startsWith('https://')));
  });
};
const exactBaselineCoverage = (payload: CompatibilityBootstrapResponse) => {
  if (!fieldAuthorityPayloadIsValid(payload.fieldAuthorities)) return false;
  const profileKeys = payload.profiles.map(profile => profile.catalogKey);
  const profileKeySet = new Set(profileKeys);
  const pairKeys = payload.pairRules.map(rule => pairKey(...rule.catalogKeys));
  const pairKeySet = new Set(pairKeys);
  if (profileKeySet.size !== profileKeys.length || pairKeySet.size !== pairKeys.length) return false;
  const authorityGeneration = getCompatibilityProfileAuthorityGeneration(profileKeys, staticProfileKeys);
  if (authorityGeneration === null) return false;
  const postTargetSuperset = authorityGeneration === 'post-target-superset';
  if (postTargetSuperset) {
    if (![...staticPairKeys].every(key => pairKeySet.has(key))) return false;
  } else if (!exactStringSet(pairKeySet, staticPairKeys)) return false;
  if (!payload.profiles.every(profile => (
    profile.reviewStatus === 'reviewed'
    && reviewedCitations(profile.citations)
    && Array.isArray(profile.requiredFacts)
    && Array.isArray(profile.stageRiskRules)
    && profile.stageRiskRules.every(rule => rule.reviewStatus === 'reviewed' && reviewedCitations(rule.citations))
  ))) return false;
  if (postTargetSuperset) {
    const extraProfiles = payload.profiles.filter(profile => !staticProfileKeys.has(profile.catalogKey));
    if (!extraProfiles.every(profile => GENERIC_COMPATIBILITY_ONBOARDING_REQUIRED_FACTS.every(fact => profile.requiredFacts.includes(fact)))) return false;
  }
  return payload.pairRules.every(rule => {
    const key = pairKey(...rule.catalogKeys);
    const isBaselineRule = staticPairKeys.has(key);
    return rule.reviewStatus === 'reviewed'
      && reviewedCitations(rule.citations)
      && (!postTargetSuperset || isBaselineRule || rule.catalogKeys.every(catalogKey => profileKeySet.has(catalogKey)));
  });
};

const toRuntimeProfile = (profile: ReviewedCompatibilityProfileDto): ReviewedCompatibilityProfile => ({
  speciesId: profile.catalogKey,
  behaviorTraits: [...profile.behaviorTraits],
  minimumGroupSize: profile.minimumGroupSize,
  predationTargets: [...profile.predationTargets],
  confidence: profile.confidence,
  reviewStatus: profile.reviewStatus,
  citations: profile.citations.map(source => ({ ...source })),
  requiredFacts: [...profile.requiredFacts],
  ...(profile.stockingGuidance ? { stockingGuidance: {
    ...profile.stockingGuidance,
    constraints: [...profile.stockingGuidance.constraints],
    evidenceIds: [...profile.stockingGuidance.evidenceIds],
  } } : {}),
});
const toRuntimeStageRisk = (catalogKey: string, rule: ReviewedCompatibilityStageRiskRuleDto): ReviewedStageRiskProfile => ({
  speciesId: catalogKey,
  youngerStages: [...rule.youngerStages],
  olderStages: [...rule.olderStages],
  verdict: rule.verdict,
  riskType: rule.riskType as ReviewedStageRiskProfile['riskType'],
  reason: rule.reason,
  mitigation: [...rule.mitigation],
  basis: rule.basis,
  confidence: rule.confidence,
  reviewStatus: rule.reviewStatus,
  affectedSpeciesIds: [catalogKey],
  citations: rule.citations.map(source => ({ ...source })),
});
const toRuntimePairRule = (rule: ReviewedCompatibilityPairRuleDto): ReviewedPairRule => ({
  speciesIds: [...rule.catalogKeys] as [string, string],
  verdict: rule.verdict,
  riskType: rule.riskType,
  reason: rule.reason,
  mitigation: [...rule.mitigation],
  basis: rule.basis,
  confidence: rule.confidence,
  reviewStatus: rule.reviewStatus,
  affectedSpeciesIds: [...rule.catalogKeys],
  citations: rule.citations.map(source => ({ ...source })),
});

export const applyReviewedCompatibilityBootstrap = (payload: CompatibilityBootstrapResponse) => {
  if (!exactBaselineCoverage(payload)) {
    resetRuntimeCompatibilityEvidence('incomplete_or_mismatched_reviewed_authority');
    return getRuntimeCompatibilityStatus();
  }
  runtimeProfiles = new Map(payload.profiles.map(profile => [profile.catalogKey, toRuntimeProfile(applyWithdrawnCatalogPredationEvidence(profile.catalogKey, profile))]));
  runtimePairRules = new Map(payload.pairRules.map(rule => [pairKey(...rule.catalogKeys), toRuntimePairRule(rule)]));
  runtimeStageRisks = new Map(payload.profiles.map(profile => [
    profile.catalogKey,
    profile.stageRiskRules.map(rule => toRuntimeStageRisk(profile.catalogKey, rule)),
  ]));
  runtimeFieldAuthorities = new Map((payload.fieldAuthorities || [])
    .filter(authority => !runtimeProfiles.has(authority.catalogKey))
    .map(authority => {
      const hasApprovedGroupObservation = authority.approvedFields.includes('social_behavior')
        && authority.fact.socialMode === 'group'
        && authority.fact.minimumGroupSize == null;
      const fact: DomainSpeciesFact = {
        ...authority.fact,
        behaviorTraits: [...new Set([
          ...(authority.fact.behaviorTraits || []),
          ...(hasApprovedGroupObservation ? ['conspecific_group_behavior_documented_no_minimum'] : []),
        ])],
      };
      return [authority.catalogKey, { ...authority, fact }] as const;
    }));
  runtimeStatus = {
    source: payload.authority,
    profiles: runtimeProfiles.size,
    pairRules: runtimePairRules.size,
    stageRiskRules: Array.from(runtimeStageRisks.values()).reduce((sum, rules) => sum + rules.length, 0),
    authorityVersion: reviewedAuthorityVersion(payload),
  };
  return getRuntimeCompatibilityStatus();
};

export const getRuntimeReviewedFieldAuthority = (speciesId: string) => runtimeFieldAuthorities.get(speciesId);
export const getRuntimeReviewedCompatibilityProfile = (speciesId: string) => runtimeProfiles.get(speciesId);
export const getRuntimeReviewedCompatibilityStageRisks = (speciesId: string) => (runtimeStageRisks.get(speciesId) || []).map(cloneStageRisk);
export const getRuntimeReviewedPairRule = (leftId: string, rightId: string) => runtimePairRules.get(pairKey(leftId, rightId));
export const getRuntimeCompatibilityStatus = () => ({ ...runtimeStatus });
export const getRuntimeCompatibilityEvidenceAudit = () => ({
  reviewedProfiles: Array.from(runtimeProfiles.values()).map(cloneProfile),
  reviewedStageRiskProfiles: Array.from(runtimeStageRisks.values()).flat().map(cloneStageRisk),
  reviewedPairRules: Array.from(runtimePairRules.values()).map(clonePairRule),
  reviewedSpeciesIds: Array.from(runtimeProfiles.keys()),
  status: getRuntimeCompatibilityStatus(),
});
export const resetRuntimeCompatibilityEvidenceForTest = () => resetRuntimeCompatibilityEvidence('test_reset');

resetRuntimeCompatibilityEvidence();
