import type { Aquarium, AquariumSpeciesBatch, CompatibilityLifeStage, Fish } from '../types';
import { getLifeType, isSaltwaterSpecies } from '../modules/species/species.service';
import { evaluateSpeciesForAquarium, getAquariumVolumeLiters } from './speciesFitEngine';
import {
  getReviewedCompatibilityProfile,
  getReviewedCompatibilityProfileForFish,
  type ReviewedCompatibilityProfile,
  type ReviewedPairRule,
  type ReviewedStageRiskProfile,
} from '../data/compatibilityEvidence';
import {
  getRuntimeCompatibilityStatus,
  getRuntimeReviewedCompatibilityProfile,
  getRuntimeReviewedCompatibilityStageRisks,
  getRuntimeReviewedPairRule,
} from '../data/runtimeCompatibilityRegistry';
import { GENERIC_COMPATIBILITY_ONBOARDING_REQUIRED_FACTS, type CompatibilityEvidenceDto } from '../../packages/contracts/src';
import { speciesProfileFromFish } from '../services/catalog/species-profile.adapter';
import { applyCatalogReviewDecisionBoundary } from '../data/catalogFieldReviews';
import { getReviewedSpeciesKnowledge, getReviewedSpeciesKnowledgeForFish } from '../modules/knowledge/speciesKnowledge';
import { resolveKnowledgeSources } from '../modules/knowledge/knowledgeSources';
import { resolveReviewedCompatibilityTaxonFact, type CompatibilityTaxonFactResolver } from '../data/compatibilityTaxonAuthority';
import {
  COMPATIBILITY_RULE_VERSION,
  evaluateCompatibility,
  getCompatibilityAddPolicy,
  type CompatibilityIntent,
  type CompatibilityFactDisposition,
  type CompatibilityRequiredFact,
  type DomainCompatibilityInput,
  type DomainSpeciesFact,
  type DomainTankFact,
  type CompatibilityDecisionReadiness,
  type CompatibilityIndividualContext,
  type StockingGuidance,
  type ObservedCoexistenceStatus,
} from '../../packages/domain-rules/src';
import { estimateBioloadUnits } from '../../packages/domain-rules/src';
import { applyCanonicalCompatibilityDecision } from './compatibility/canonical-result.adapter';
import { LOCAL_CATALOG_VERSION } from '../data/catalogVersion';
import { getCompatibilityCoreFieldCoverageRow, type CompatibilityCoreField } from '../services/compatibility/compatibility-field-coverage.service';
import { getCompatibilityPairEvidenceCeiling } from '../data/compatibilityPairEvidenceCeilings';
import { getCatalogCanonicalIdentity } from '../data/catalogCanonicalIdentity';
import { getReviewedTemperatureAuthorityResolution } from '../data/reviewedEnvironmentConflictResolutions';

export type TankCompatibilityStatus = 'compatible' | 'caution' | 'not_recommended' | 'insufficient_data';
export type TankCompatibilityRiskLevel = 'none' | 'low' | 'medium' | 'high' | 'unknown';
export type TankCompatibilityAddPolicy = 'allow' | 'confirm' | 'complete_information' | 'block';
export type TankCompatibilityScope = 'tank' | 'species_only';

export type TankCompatibilityRule = {
  code: string;
  title: string;
  evidence: string;
  severity: 'info' | 'low' | 'medium' | 'high';
} & CompatibilityEvidenceDto;

export type TankCompatibilityResult = {
  status: TankCompatibilityStatus;
  riskLevel: TankCompatibilityRiskLevel;
  summary: string;
  passedRules: TankCompatibilityRule[];
  warningRules: TankCompatibilityRule[];
  blockingRules: TankCompatibilityRule[];
  missingData: TankCompatibilityRule[];
  suggestions: string[];
  metadata: {
    ruleVersion: string;
    speciesDataVersion: string;
    calculatedAt: string;
    scope: TankCompatibilityScope;
    intent: CompatibilityIntent;
    catalogVersion: string;
    domainRuleCodes: string[];
    domainStatus: TankCompatibilityStatus;
    decisionReadiness: CompatibilityDecisionReadiness;
    authorityVersion: string;
  };
  stockingGuidance?: StockingGuidance;
  observedStatus?: ObservedCoexistenceStatus;
  evidenceIds?: string[];
};

export type CompatibilityEvidenceProvider = {
  getProfile: (speciesId: string) => ReviewedCompatibilityProfile | undefined;
  getPairRule: (leftId: string, rightId: string) => ReviewedPairRule | undefined;
  getStageRisks: (speciesId: string) => ReviewedStageRiskProfile[];
  getReviewedSpeciesFact?: (species: Fish) => DomainSpeciesFact | undefined;
  getReviewedFieldCitations?: (speciesId: string, field: CompatibilityRequiredFact) => CompatibilityEvidenceDto['citations'];
  getTaxonFact?: CompatibilityTaxonFactResolver;
  authorityVersion: string;
};

const runtimeEvidenceProvider = (): CompatibilityEvidenceProvider => ({
  getProfile: getRuntimeReviewedCompatibilityProfile,
  getPairRule: getRuntimeReviewedPairRule,
  getStageRisks: getRuntimeReviewedCompatibilityStageRisks,
  getTaxonFact: resolveReviewedCompatibilityTaxonFact,
  authorityVersion: getRuntimeCompatibilityStatus().authorityVersion,
});

const resolveReviewedProfileById = (speciesId: string, provider: CompatibilityEvidenceProvider) => (
  provider.getProfile(speciesId) || getReviewedCompatibilityProfile(speciesId)
);

const resolveReviewedProfileForFish = (fish: Pick<Fish, 'id' | 'scientificName'>, provider: CompatibilityEvidenceProvider) => (
  provider.getProfile(fish.id) || getReviewedCompatibilityProfileForFish(fish)
);

const resolveReviewedPairRule = (leftId: string, rightId: string, provider: CompatibilityEvidenceProvider) => (
  provider.getPairRule(leftId, rightId)
);

const resolveReviewedStageRisks = (speciesId: string, provider: CompatibilityEvidenceProvider) => (
  provider.getStageRisks(speciesId)
);

const reviewedProfileTargetsSpecies = (
  predator: Fish,
  prey: Fish,
  provider: CompatibilityEvidenceProvider,
) => {
  const profile = resolveReviewedProfileForFish(predator, provider);
  if (!profile) return false;
  if (profile.predationTargets.length > 0) {
    if (profile.predationTargets.includes(prey.id)) return true;
    if (profile.predationTargets.includes('small_fish') && getLifeType(prey) === 'fish' && prey.size === 'Small') return true;
    return false;
  }
  return profile.behaviorTraits.includes('predatory') && prey.size === 'Small';
};

export type EvaluateTankCompatibilityInput = {
  tank?: Aquarium | null;
  existingSpecies?: Array<Fish | { species?: Fish | null; record?: { quantity?: number; batches?: AquariumSpeciesBatch[] } | null }>;
  candidateSpecies?: Fish | null;
  candidateQuantity?: number;
  candidateLifeStage?: CompatibilityLifeStage;
  candidateContext?: CompatibilityIndividualContext;
  observedSignals?: DomainTankFact['observedSignals'];
  scope?: TankCompatibilityScope;
  intent?: CompatibilityIntent;
  evidenceProvider?: CompatibilityEvidenceProvider;
};

const SPECIES_DATA_VERSION = 'local-fish-data-v1+compatibility-evidence-v2-stage-risk';

const asRule = (
  code: string,
  title: string,
  evidence: string,
  severity: TankCompatibilityRule['severity'] = 'info',
  evidenceMeta: Partial<CompatibilityEvidenceDto> = {},
): TankCompatibilityRule => ({
  code,
  title,
  evidence,
  severity,
  basis: evidenceMeta.basis || 'rule_inference',
  confidence: evidenceMeta.confidence || 'unknown',
  reviewStatus: evidenceMeta.reviewStatus || 'draft',
  affectedSpeciesIds: evidenceMeta.affectedSpeciesIds || [],
  citations: evidenceMeta.citations || [],
});

const evidenceFromProfile = (species: Fish | string, provider: CompatibilityEvidenceProvider): CompatibilityEvidenceDto => {
  const speciesId = typeof species === 'string' ? species : species.id;
  const profile = typeof species === 'string'
    ? resolveReviewedProfileById(speciesId, provider)
    : resolveReviewedProfileForFish(species, provider);
  return profile ? {
    basis: 'species_trait',
    confidence: profile.confidence,
    reviewStatus: profile.reviewStatus,
    affectedSpeciesIds: [speciesId],
    citations: profile.citations,
  } : {
    basis: 'species_trait',
    confidence: 'unknown',
    reviewStatus: 'draft',
    affectedSpeciesIds: [speciesId],
    citations: [],
  };
};

const reviewedRuleEvidence: CompatibilityEvidenceDto = {
  basis: 'tank_condition',
  confidence: 'high',
  reviewStatus: 'reviewed',
  affectedSpeciesIds: [],
  citations: [],
};

const CANONICAL_RULES_REQUIRING_REVIEWED_SPECIES_SOURCES = new Set([
  'compatibility_clear',
  'water_type_conflict',
  'candidate_tank_water_type_conflict',
  'temperature_range_conflict',
  'tank_temperature_conflict',
  'temperature_contextual_overlap',
  'tank_temperature_contextual_caution',
  'ph_range_conflict',
  'ph_range_edge_overlap',
  'tank_ph_conflict',
  'tank_volume_below_species_minimum',
  'tank_length_below_species_minimum',
  'predation_risk',
  'predation_scope_uncertain',
  'fry_predation_risk',
  'juvenile_predation_risk',
  'predation_vulnerability_context',
  'territorial_conflict',
  'territorial_pressure_context',
  'breeding_territory_active',
  'species_tank_required',
  'single_housing_required',
  'minimum_group_not_met',
  'fin_nipping_group_pressure',
  'fin_nipping_target_vulnerability',
  'shared_bottom_zone_context',
]);

export const compatibilityRuleRequiresReviewedSource = (
  rule: Pick<TankCompatibilityRule, 'code' | 'basis' | 'reviewStatus'>,
) => (
  rule.reviewStatus === 'reviewed'
  && (
    CANONICAL_RULES_REQUIRING_REVIEWED_SPECIES_SOURCES.has(rule.code)
    || rule.code === 'reviewed_pair_rule'
    || (rule.basis === 'pair_rule' && rule.code.startsWith('pair_rule_'))
  )
);

const CANONICAL_RULE_EVIDENCE_FIELDS: Partial<Record<string, CompatibilityCoreField[]>> = {
  water_type_conflict: ['water'],
  candidate_tank_water_type_conflict: ['water'],
  temperature_range_conflict: ['temperature'],
  tank_temperature_conflict: ['temperature'],
  temperature_contextual_overlap: ['temperature'],
  tank_temperature_contextual_caution: ['temperature'],
  ph_range_conflict: ['ph'],
  ph_range_edge_overlap: ['ph'],
  tank_ph_conflict: ['ph'],
  tank_volume_below_species_minimum: ['tank_size'],
  tank_length_below_species_minimum: ['tank_size'],
  predation_risk: ['predation'],
  predation_scope_uncertain: ['predation'],
  fry_predation_risk: ['predation'],
  juvenile_predation_risk: ['predation', 'adult_size'],
  predation_vulnerability_context: ['predation', 'adult_size'],
  territorial_conflict: ['territoriality'],
  territorial_pressure_context: ['territoriality'],
  breeding_territory_active: ['territoriality'],
  species_tank_required: ['social_behavior'],
  single_housing_required: ['social_behavior'],
  minimum_group_not_met: ['social_behavior'],
  fin_nipping_group_pressure: ['social_behavior'],
  fin_nipping_target_vulnerability: ['social_behavior'],
  shared_bottom_zone_context: ['social_behavior', 'tank_size'],
};

const dedupeReviewedCitations = (
  citations: CompatibilityEvidenceDto['citations'],
): CompatibilityEvidenceDto['citations'] => {
  const seen = new Set<string>();
  return citations.filter(citation => {
    if (citation.reviewStatus !== 'reviewed' || seen.has(citation.id)) return false;
    seen.add(citation.id);
    return true;
  });
};

const attachCanonicalReviewedSources = (
  result: TankCompatibilityResult,
  species: Fish[],
  provider: CompatibilityEvidenceProvider,
): TankCompatibilityResult => {
  const taxonFactResolver = provider.getTaxonFact ?? resolveReviewedCompatibilityTaxonFact;
  const reviewedSpecies = species.map(item => ({
    fish: item,
    profile: resolveReviewedProfileForFish(item, provider),
    coverage: getCompatibilityCoreFieldCoverageRow(item, { taxonFactResolver }),
  }));
  const sharedCitations = dedupeReviewedCitations(reviewedSpecies.flatMap(item => [
    ...(item.profile?.citations || []),
    ...resolveKnowledgeSources(Object.values(item.coverage.fields).flatMap(cell => cell.evidenceIds)),
    ...GENERIC_COMPATIBILITY_ONBOARDING_REQUIRED_FACTS.flatMap(field => provider.getReviewedFieldCitations?.(item.fish.id, field) || []),
  ]));
  const sharedSpeciesIds = Array.from(new Set(species.map(item => item.id)));
  const allRules = [
    ...result.blockingRules,
    ...result.warningRules,
    ...result.passedRules,
    ...result.missingData,
  ];
  const directPairCitations = dedupeReviewedCitations(
    allRules
      .filter(rule => rule.code.startsWith('pair_rule_') && rule.code !== 'reviewed_pair_rule')
      .flatMap(rule => rule.citations || []),
  );

  const attach = (rule: TankCompatibilityRule): TankCompatibilityRule => {
    if ((rule.citations?.length || 0) > 0 || !compatibilityRuleRequiresReviewedSource(rule)) return rule;
    let citations = rule.code === 'reviewed_pair_rule' ? directPairCitations : [];
    if (rule.code !== 'reviewed_pair_rule') {
      const fields = CANONICAL_RULE_EVIDENCE_FIELDS[rule.code];
      if (fields?.length) {
        citations = dedupeReviewedCitations(reviewedSpecies.flatMap(({ profile, coverage }) => {
          const evidenceIds = Array.from(new Set(fields.flatMap(field => coverage.fields[field]?.evidenceIds || [])));
          const evidenceIdSet = new Set(evidenceIds);
          return [
            ...(profile?.citations.filter(citation => evidenceIdSet.has(citation.id)) || []),
            ...resolveKnowledgeSources(evidenceIds),
            ...fields.flatMap(field => provider.getReviewedFieldCitations?.(coverage.speciesId, field) || []),
          ];
        }));
      }
      // Some older reviewed Profiles predate field-granular evidence. Falling
      // back to that Profile's reviewed citations preserves real provenance
      // without fabricating a claim-specific source.
      if (!citations.length) citations = sharedCitations;
    }
    if (!citations.length) return rule;
    return {
      ...rule,
      affectedSpeciesIds: rule.affectedSpeciesIds.length ? rule.affectedSpeciesIds : sharedSpeciesIds,
      citations,
    };
  };

  return {
    ...result,
    blockingRules: result.blockingRules.map(attach),
    warningRules: result.warningRules.map(attach),
    passedRules: result.passedRules.map(attach),
    missingData: result.missingData.map(attach),
  };
};

const normalizeExistingSpecies = (
  existingSpecies: EvaluateTankCompatibilityInput['existingSpecies'] = [],
) => {
  const normalized = existingSpecies
    .map(item => {
      if (!item || typeof item !== 'object') return null;
      if ('species' in item) {
        const species = (item as { species?: Fish | null }).species || null;
        if (!species?.id) return null;
        const record = (item as { record?: { quantity?: number; batches?: AquariumSpeciesBatch[] } | null }).record;
        return {
          species,
          quantity: getQuantity(record?.quantity),
          batches: Array.isArray(record?.batches) ? record.batches : [],
        };
      }
      const species = item as Fish;
      return species?.id ? { species, quantity: 1, batches: [] as AquariumSpeciesBatch[] } : null;
    })
    .filter((item): item is { species: Fish; quantity: number; batches: AquariumSpeciesBatch[] } => Boolean(item?.species?.id));

  const bySpeciesId = new Map<string, { species: Fish; quantity: number; batches: AquariumSpeciesBatch[] }>();
  normalized.forEach(item => {
    const current = bySpeciesId.get(item.species.id);
    if (!current) {
      bySpeciesId.set(item.species.id, item);
      return;
    }
    bySpeciesId.set(item.species.id, {
      species: current.species,
      quantity: current.quantity + item.quantity,
      batches: [...current.batches, ...item.batches],
    });
  });
  return Array.from(bySpeciesId.values());
};

const parseRange = (value?: string) => {
  const matches = value?.match(/(\d+(?:\.\d+)?)/g);
  if (!matches?.length) return null;
  const values = matches.map(Number).filter(Number.isFinite);
  if (!values.length) return null;
  return { min: Math.min(...values), max: Math.max(...values) };
};

const rangesOverlap = (a: ReturnType<typeof parseRange>, b: ReturnType<typeof parseRange>) => {
  if (!a || !b) return true;
  return Math.max(a.min, b.min) <= Math.min(a.max, b.max);
};

const getQuantity = (value?: number) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : 1;
};

const estimateBioload = (fish: Fish, quantity = 1) => (
  estimateBioloadUnits(fish.size, getQuantity(quantity))
);

const convertFitItem = (
  item: {
    type: string;
    title: string;
    detail: string;
    severity?: 'low' | 'medium' | 'high';
    affectedSpeciesIds?: string[];
  },
  fallbackSeverity: TankCompatibilityRule['severity'],
  defaultAffectedSpeciesIds: string[] = [],
): TankCompatibilityRule => asRule(
  item.type,
  item.title,
  item.detail,
  item.severity || fallbackSeverity,
  {
    ...reviewedRuleEvidence,
    affectedSpeciesIds: item.affectedSpeciesIds?.length
      ? item.affectedSpeciesIds
      : defaultAffectedSpeciesIds,
  },
);

const buildSummary = (
  status: TankCompatibilityStatus,
  candidate: Fish,
  blockingRules: TankCompatibilityRule[],
  warningRules: TankCompatibilityRule[],
  missingData: TankCompatibilityRule[],
) => {
  if (status === 'not_recommended') return blockingRules[0]?.evidence || `当前条件下不建议加入 ${candidate.name}。`;
  if (status === 'insufficient_data') return missingData[0]?.evidence || '关键资料不足，暂时无法可靠判断。';
  if (status === 'caution') return warningRules[0]?.evidence || `可以尝试加入 ${candidate.name}，但需要先处理风险项。`;
  return `${candidate.name} 当前条件下适合加入，但仍建议少量加入并继续观察。`;
};

const dedupeRules = (rules: TankCompatibilityRule[]) => {
  const seen = new Set<string>();
  return rules.filter(rule => {
    const key = `${rule.code}::${rule.title}::${rule.evidence}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

const catalogProfileForCompatibility = (fish: Fish) => (
  applyCatalogReviewDecisionBoundary(speciesProfileFromFish(fish))
);

const profileRange = (min: number | null, max: number | null) => (
  min != null && max != null ? { min, max } : null
);

/** Only exact-identity reviewed GH with resolvable sources enters comparison. */
const getReviewedGhRange = (fish: Fish) => {
  // GH is not yet part of the reviewed eight-field canonical inheritance
  // allowlist. Even an approved colour variant cannot silently inherit it.
  if (getCatalogCanonicalIdentity(fish.id)) return null;
  const environment = getReviewedSpeciesKnowledgeForFish(fish)?.environment;
  const range = environment?.hardnessDgh;
  const evidence = environment?.evidence;
  if (!range || evidence?.reviewStatus !== 'reviewed' || evidence.confidence === 'unknown'
    || !evidence.sourceIds.length || !Number.isFinite(range.min)
    || !Number.isFinite(range.max) || range.min < 0 || range.max < range.min) return null;
  const citations = resolveKnowledgeSources(evidence.sourceIds)
    .filter(source => source.reviewStatus === 'reviewed');
  if (!citations.length) return null;
  return { ...range, citations };
};

const appendReviewedGhComparison = (
  left: Fish,
  right: Fish,
  passed: TankCompatibilityRule[],
  warnings: TankCompatibilityRule[],
  blocks: TankCompatibilityRule[],
) => {
  const [first, second] = left.id.localeCompare(right.id) <= 0
    ? [left, right] : [right, left];
  const a = getReviewedGhRange(first), b = getReviewedGhRange(second);
  if (!a || !b) return; // Unknown is neither a proven conflict nor a green claim.
  const evidence: CompatibilityEvidenceDto = {
    basis: 'species_trait', confidence: 'high', reviewStatus: 'reviewed',
    affectedSpeciesIds: [first.id, second.id],
    citations: dedupeReviewedCitations([...a.citations, ...b.citations]),
  };
  const commonMin = Math.max(a.min, b.min), commonMax = Math.min(a.max, b.max);
  const ranges = `${first.name} GH ${a.min}–${a.max} dGH；${second.name} GH ${b.min}–${b.max} dGH`;
  if (commonMin > commonMax) blocks.push(asRule(
    'gh_range_conflict', 'GH 硬度要求不重合',
    `${ranges}。已审核适宜范围没有交集，不建议按相同水质长期混养。`, 'high', evidence));
  else if (commonMin === commonMax) warnings.push(asRule(
    'gh_range_edge_overlap', 'GH 硬度仅在边界相接',
    `${ranges}。仅在 ${commonMin} dGH 相接，缺少稳定调整余量；不能视作充分匹配。`, 'medium', evidence));
  else passed.push(asRule(
    'gh_range_overlap', 'GH 硬度有实质交集',
    `${ranges}。共同范围 ${commonMin}–${commonMax} dGH；这只证明此项水质可比较，不是整缸兼容许可。`, 'info', evidence));
};

const formatReviewedPairRuleEvidence = (rule: ReviewedPairRule) => (
  rule.basis === 'pair_rule' && rule.riskType.includes('predation')
    ? rule.reason + ' 该结论有直接捕食风险实验支持；实验条件不等于家庭水族箱长期同缸，因此不外推为“已观察到长期同缸捕食”。'
    : rule.reason
);

const formatReviewedStageRiskEvidence = (rule: ReviewedStageRiskProfile) => (
  `${rule.reason} 这是生命阶段相关风险，不代表每一只成体都会发生吞食；在没有隔离措施时不应默认安全。`
);

const evaluateLegacyTankCompatibility = ({
  tank,
  existingSpecies = [],
  candidateSpecies,
  candidateQuantity = 1,
  candidateLifeStage = 'unknown',
  scope = 'tank',
  evidenceProvider,
}: EvaluateTankCompatibilityInput): TankCompatibilityResult => {
  const provider = evidenceProvider || runtimeEvidenceProvider();
  const metadata = {
    ruleVersion: COMPATIBILITY_RULE_VERSION,
    speciesDataVersion: SPECIES_DATA_VERSION,
    calculatedAt: new Date().toISOString(),
    scope,
    intent: (scope === 'species_only' ? 'record_existing' : 'planned_addition') as CompatibilityIntent,
    catalogVersion: 'unknown',
    domainRuleCodes: [] as string[],
    domainStatus: 'insufficient_data' as TankCompatibilityStatus,
    decisionReadiness: 'unknown' as CompatibilityDecisionReadiness,
    authorityVersion: provider.authorityVersion,
  };
  const passedRules: TankCompatibilityRule[] = [];
  const warningRules: TankCompatibilityRule[] = [];
  const blockingRules: TankCompatibilityRule[] = [];
  const missingData: TankCompatibilityRule[] = [];
  const suggestions: string[] = [];

  if (!candidateSpecies) {
    missingData.push(asRule('missing_candidate_species', '缺少候选生物', '请先选择要评估的生物。', 'high'));
    return {
      status: 'insufficient_data',
      riskLevel: 'unknown',
      summary: '缺少候选生物，无法判断。',
      passedRules,
      warningRules,
      blockingRules,
      missingData,
      suggestions: ['先选择一个候选生物。'],
      metadata,
    };
  }

  const currentLivestock = normalizeExistingSpecies(existingSpecies);
  const currentSpecies = currentLivestock
    .map(item => item.species)
    .filter(species => species.id !== candidateSpecies.id);

  const sameSpeciesLivestock = currentLivestock.filter(item => item.species.id === candidateSpecies.id);
  const existingSameSpeciesStages: CompatibilityLifeStage[] = Array.from(new Set(
    sameSpeciesLivestock
      .flatMap(item => item.batches.map(batch => batch.lifeStage))
      .filter(stage => Boolean(stage) && stage !== 'unknown'),
  ));
  const reviewedStageRisk = resolveReviewedStageRisks(candidateSpecies.id, provider).find(rule => (
    rule.youngerStages.includes(candidateLifeStage)
    && rule.olderStages.some(stage => existingSameSpeciesStages.includes(stage))
  ));

  if (reviewedStageRisk) {
    const target = reviewedStageRisk.verdict === 'not_recommended' ? blockingRules : warningRules;
    target.push(asRule(
      reviewedStageRisk.riskType,
      reviewedStageRisk.verdict === 'not_recommended' ? '同种成鱼与鱼苗存在吞食风险' : '同种不同生命阶段需要谨慎混养',
      formatReviewedStageRiskEvidence(reviewedStageRisk),
      reviewedStageRisk.verdict === 'not_recommended' ? 'high' : 'medium',
      reviewedStageRisk,
    ));
    suggestions.push(...reviewedStageRisk.mitigation);
  } else if (
    candidateLifeStage === 'fry'
    && existingSameSpeciesStages.some(stage => stage === 'adult')
  ) {
    missingData.push(asRule(
      'life_stage_evidence_unreviewed',
      '同种生命阶段风险资料不足',
      `${candidateSpecies.name} 当前已有较大阶段个体，而候选记录为鱼苗；缺少该阶段组合的已审核风险资料，不能默认判断为安全。`,
      'medium',
      {
        basis: 'species_trait',
        confidence: 'unknown',
        reviewStatus: 'draft',
        affectedSpeciesIds: [candidateSpecies.id],
        citations: [],
      },
    ));
  }

  if (scope === 'species_only') {
    if (currentSpecies.length === 0 && sameSpeciesLivestock.length === 0) {
      missingData.push(asRule('missing_species_pair', '还需选择生物', '至少选择两种生物，才能判断它们之间的混养关系。', 'high'));
    }

    currentSpecies.forEach(existing => {
      const pairName = `${existing.name} 与 ${candidateSpecies.name}`;
      const reviewedPairRule = resolveReviewedPairRule(existing.id, candidateSpecies.id, provider);
      const existingProfile = resolveReviewedProfileForFish(existing, provider);
      const candidateProfile = resolveReviewedProfileForFish(candidateSpecies, provider);
      if (isSaltwaterSpecies(existing) !== isSaltwaterSpecies(candidateSpecies)) {
        blockingRules.push(asRule('species_water_type_conflict', '水体类型冲突', `${pairName} 分属淡水与海水环境，不能混养。`, 'high', reviewedRuleEvidence));
      } else {
        passedRules.push(asRule('species_water_type_match', '水体类型一致', `${pairName} 的水体类型一致。`, 'info', reviewedRuleEvidence));
      }

      const existingCatalogProfile = catalogProfileForCompatibility(existing);
      const candidateCatalogProfile = catalogProfileForCompatibility(candidateSpecies);
      const existingTemperature = profileRange(existingCatalogProfile.waterTemperatureMinC, existingCatalogProfile.waterTemperatureMaxC);
      const candidateTemperature = profileRange(candidateCatalogProfile.waterTemperatureMinC, candidateCatalogProfile.waterTemperatureMaxC);
      if (!existingTemperature || !candidateTemperature) {
        missingData.push(asRule('species_temperature_missing', '温度资料不足', `${pairName} 缺少可比较的温度区间。`, 'medium', reviewedRuleEvidence));
      } else if (!rangesOverlap(existingTemperature, candidateTemperature)) {
        blockingRules.push(asRule('temperature_no_overlap', '温度区间不重合', `${pairName} 的适宜温度没有交集。`, 'high', reviewedRuleEvidence));
      } else {
        passedRules.push(asRule('temperature_overlap', '温度区间有交集', `${pairName} 可以找到共同温度区间。`, 'info', reviewedRuleEvidence));
      }

      const existingPh = profileRange(existingCatalogProfile.phMin, existingCatalogProfile.phMax);
      const candidatePh = profileRange(candidateCatalogProfile.phMin, candidateCatalogProfile.phMax);
      if (!existingPh || !candidatePh) {
        missingData.push(asRule('species_ph_missing', 'pH 资料不足', `${pairName} 缺少可比较的 pH 区间。`, 'low', reviewedRuleEvidence));
      } else if (!rangesOverlap(existingPh, candidatePh)) {
        warningRules.push(asRule('ph_range_gap', 'pH 区间差异较大', `${pairName} 的 pH 区间没有明确交集。`, 'medium', reviewedRuleEvidence));
      } else {
        passedRules.push(asRule('ph_range_overlap', 'pH 区间有交集', `${pairName} 可以找到共同 pH 区间。`, 'info', reviewedRuleEvidence));
      }

      appendReviewedGhComparison(existing, candidateSpecies, passedRules, warningRules, blockingRules);
      const existingTargetsCandidate = reviewedProfileTargetsSpecies(existing, candidateSpecies, provider);
      const candidateTargetsExisting = reviewedProfileTargetsSpecies(candidateSpecies, existing, provider);
      const predator = existingTargetsCandidate ? existing : candidateTargetsExisting ? candidateSpecies : null;
      const prey = predator?.id === existing.id ? candidateSpecies : existing;
      if (predator && prey && predator.id !== prey.id) {
        blockingRules.push(asRule('predation_risk', '捕食或吞食风险', `${predator.name} 有已审核的捕食目标范围，可能捕食或吞食 ${prey.name}。`, 'high', evidenceFromProfile(predator, provider)));
      }

      if (reviewedPairRule) {
        const target = reviewedPairRule.verdict === 'not_recommended'
          ? blockingRules
          : reviewedPairRule.verdict === 'caution' ? warningRules : passedRules;
        target.push(asRule(
          `pair_rule_${reviewedPairRule.riskType}`,
          reviewedPairRule.verdict === 'not_recommended' ? '已审核的行为冲突' : '已审核的配对结论',
          formatReviewedPairRuleEvidence(reviewedPairRule),
          reviewedPairRule.verdict === 'not_recommended' ? 'high' : reviewedPairRule.verdict === 'caution' ? 'medium' : 'info',
          reviewedPairRule,
        ));
      } else if (!existingProfile || !candidateProfile) {
        missingData.push(asRule(
          'behavior_evidence_unreviewed',
          '行为资料尚未审核',
          `${pairName} 缺少两者均已审核的行为资料，不能据此判断为安全可混养。`,
          'medium',
          {
            basis: 'species_trait',
            confidence: 'unknown',
            reviewStatus: 'draft',
            affectedSpeciesIds: [existing.id, candidateSpecies.id],
            citations: [],
          },
        ));
      } else {
        const territorialCount = [existingProfile, candidateProfile]
          .filter(profile => profile.behaviorTraits.includes('territorial')).length;
        if (territorialCount >= 2) {
          blockingRules.push(asRule(
            'territorial_conflict',
            '领地冲突',
            `${pairName} 都有已审核的领地防御特征。`,
            'high',
            {
              basis: 'rule_inference',
              confidence: 'medium',
              reviewStatus: 'reviewed',
              affectedSpeciesIds: [existing.id, candidateSpecies.id],
              citations: [...existingProfile.citations, ...candidateProfile.citations],
            },
          ));
        } else {
          passedRules.push(asRule(
            'reviewed_behavior_no_block',
            '行为资料已审核',
            `${pairName} 的已审核行为资料未发现明确阻断。`,
            'info',
            {
              basis: 'rule_inference',
              confidence: 'medium',
              reviewStatus: 'reviewed',
              affectedSpeciesIds: [existing.id, candidateSpecies.id],
              citations: [...existingProfile.citations, ...candidateProfile.citations],
            },
          ));
        }
      }
    });

    const finalPassedRules = dedupeRules(passedRules);
    const finalWarningRules = dedupeRules(warningRules);
    const finalBlockingRules = dedupeRules(blockingRules);
    const finalMissingData = dedupeRules(missingData);
    const hasBlockingMissingData = finalMissingData.some(item => item.severity === 'high' || item.severity === 'medium');
    const status: TankCompatibilityStatus = finalBlockingRules.length > 0
      ? 'not_recommended'
      : hasBlockingMissingData
        ? 'insufficient_data'
        : finalWarningRules.length > 0
          ? 'caution'
          : 'compatible';
    const riskLevel: TankCompatibilityRiskLevel = status === 'not_recommended'
      ? 'high'
      : status === 'insufficient_data'
        ? 'unknown'
        : status === 'caution' ? 'medium' : 'none';
    const names = [candidateSpecies, ...currentSpecies].map(item => item.name).join('、');
    const summary = status === 'not_recommended'
      ? finalBlockingRules[0]?.evidence || '所选组合存在明确阻断。'
      : status === 'insufficient_data'
        ? finalMissingData[0]?.evidence || '所选组合资料不足。'
        : status === 'caution'
          ? finalWarningRules[0]?.evidence || '所选组合需要谨慎观察。'
          : `${names} 暂未发现明确混养冲突。`;

    return {
      status,
      riskLevel,
      summary,
      passedRules: finalPassedRules,
      warningRules: finalWarningRules,
      blockingRules: finalBlockingRules,
      missingData: finalMissingData,
      suggestions: status === 'compatible'
        ? ['进入完整计算，结合鱼缸环境确认容量、设备和负载。']
        : ['进入完整计算查看详细依据与鱼缸环境影响。'],
      metadata,
    };
  }

  if (!tank) {
    missingData.push(asRule('missing_tank', '缺少当前鱼缸', '请先选择一个鱼缸，再判断混养适配。', 'high'));
    return {
      status: 'insufficient_data',
      riskLevel: 'unknown',
      summary: '缺少当前鱼缸，无法判断。',
      passedRules,
      warningRules,
      blockingRules,
      missingData,
      suggestions: ['先选择或创建一个鱼缸。'],
      metadata,
    };
  }

  const livestock = currentLivestock.map(item => ({ species: item.species, record: { quantity: item.quantity } }));
  const fit = evaluateSpeciesForAquarium(candidateSpecies, tank, livestock);

  const isPairRuleFitItem = (item: { type: string }) => item.type.startsWith('pair_rule_');
  const candidateFitScope = [candidateSpecies.id];
  fit.matchedItems.filter(item => !isPairRuleFitItem(item)).forEach(item => passedRules.push(convertFitItem(item, 'info', candidateFitScope)));
  fit.warnings.filter(item => !isPairRuleFitItem(item)).forEach(item => warningRules.push(convertFitItem(item, item.severity || 'medium', candidateFitScope)));
  fit.hardBlocks.filter(item => !isPairRuleFitItem(item)).forEach(item => blockingRules.push(convertFitItem(item, item.severity || 'high', candidateFitScope)));
  fit.confirmations.forEach(item => missingData.push(convertFitItem(item, 'low', candidateFitScope)));

  const measuredGh = tank.hardnessDgh?.trim() ? Number(tank.hardnessDgh) : NaN;
  if (Number.isFinite(measuredGh) && measuredGh >= 0) {
    for (const fish of [candidateSpecies, ...currentSpecies]) {
      const reviewedGh = getReviewedGhRange(fish);
      if (!reviewedGh || (measuredGh >= reviewedGh.min && measuredGh <= reviewedGh.max)) continue;
      warningRules.push(asRule('tank_gh_outside_reviewed_range', '鱼缸 GH 与物种要求不符',
        `${fish.name} 已审核 GH ${reviewedGh.min}–${reviewedGh.max} dGH，而鱼缸记录为 ${measuredGh} dGH。建议先核实实测数值；不能据此执行调水操作。`,
        'medium', { basis: 'tank_condition', confidence: 'high', reviewStatus: 'reviewed',
          affectedSpeciesIds: [fish.id], citations: reviewedGh.citations }));
    }
  }
  const tankVolume = getAquariumVolumeLiters(tank);
  if (tank.waterType !== 'Freshwater' && tank.waterType !== 'Saltwater') {
    missingData.push(asRule('missing_tank_water_type', '缺少水体类型', '当前鱼缸尚未确认淡水或海水类型，无法可靠判断物种适配。', 'medium'));
  }
  if (!tankVolume) {
    missingData.push(asRule('missing_tank_volume', '缺少鱼缸容量', '当前鱼缸尺寸不完整，无法确认容量和负载。', 'medium'));
  }
  if (!tank.targetTemperature) {
    missingData.push(asRule('missing_tank_temperature', '缺少水温', '当前鱼缸未填写目标温度。', 'medium'));
  }

  currentSpecies.forEach(existing => {
    const existingCatalogProfile = catalogProfileForCompatibility(existing);
    const candidateCatalogProfile = catalogProfileForCompatibility(candidateSpecies);
    const existingTemperature = profileRange(existingCatalogProfile.waterTemperatureMinC, existingCatalogProfile.waterTemperatureMaxC);
    const candidateTemperature = profileRange(candidateCatalogProfile.waterTemperatureMinC, candidateCatalogProfile.waterTemperatureMaxC);
    if (!rangesOverlap(existingTemperature, candidateTemperature)) {
      blockingRules.push(asRule(
        'temperature_no_overlap',
        '温度区间不重合',
        `${existing.name} 与 ${candidateSpecies.name} 的适宜温度没有交集。`,
        'high',
        reviewedRuleEvidence,
      ));
    }
    const existingPh = profileRange(existingCatalogProfile.phMin, existingCatalogProfile.phMax);
    const candidatePh = profileRange(candidateCatalogProfile.phMin, candidateCatalogProfile.phMax);
    if (!rangesOverlap(existingPh, candidatePh)) {
      warningRules.push(asRule(
        'ph_range_gap',
        'pH 区间差异较大',
        `${existing.name} 与 ${candidateSpecies.name} 的 pH 区间差异较大，建议先确认水质。`,
        'medium',
        reviewedRuleEvidence,
      ));
    }

    appendReviewedGhComparison(existing, candidateSpecies, passedRules, warningRules, blockingRules);
    const pairRule = resolveReviewedPairRule(existing.id, candidateSpecies.id, provider);
    const existingProfile = resolveReviewedProfileForFish(existing, provider);
    const candidateProfile = resolveReviewedProfileForFish(candidateSpecies, provider);
    if (pairRule) {
      const target = pairRule.verdict === 'not_recommended'
        ? blockingRules
        : pairRule.verdict === 'caution' ? warningRules : passedRules;
      target.push(asRule(
        `pair_rule_${pairRule.riskType}`,
        pairRule.verdict === 'not_recommended' ? '已审核的行为冲突' : '已审核的配对结论',
        formatReviewedPairRuleEvidence(pairRule),
        pairRule.verdict === 'not_recommended' ? 'high' : pairRule.verdict === 'caution' ? 'medium' : 'info',
        pairRule,
      ));
    } else if (!existingProfile || !candidateProfile) {
      missingData.push(asRule(
        'behavior_evidence_unreviewed',
        '行为资料尚未审核',
        `${existing.name} 与 ${candidateSpecies.name} 缺少两者均已审核的行为资料，不能据此判断为安全可加入。`,
        'medium',
        {
          basis: 'species_trait',
          confidence: 'unknown',
          reviewStatus: 'draft',
          affectedSpeciesIds: [existing.id, candidateSpecies.id],
          citations: [],
        },
      ));
    }
  });

  const hasPredator = currentSpecies.find(item => reviewedProfileTargetsSpecies(item, candidateSpecies, provider));
  if (hasPredator) {
    blockingRules.push(asRule(
      'predation_risk',
      '捕食或吞食风险',
      `当前已有 ${hasPredator.name}，不建议加入明显更小的 ${candidateSpecies.name}。`,
      'high',
      evidenceFromProfile(hasPredator, provider),
    ));
  }

  const territorialConflict = currentSpecies.find(item => (
    resolveReviewedProfileForFish(item, provider)?.behaviorTraits.includes('territorial')
  ));
  if (territorialConflict && resolveReviewedProfileForFish(candidateSpecies, provider)?.behaviorTraits.includes('territorial')) {
    const existingProfile = resolveReviewedProfileForFish(territorialConflict, provider)!;
    const candidateProfile = resolveReviewedProfileForFish(candidateSpecies, provider)!;
    blockingRules.push(asRule(
      'territorial_conflict',
      '领地冲突',
      `${territorialConflict.name} 与 ${candidateSpecies.name} 都存在已审核的领地防御特征。`,
      'high',
      {
        basis: 'rule_inference',
        confidence: 'medium',
        reviewStatus: 'reviewed',
        affectedSpeciesIds: [territorialConflict.id, candidateSpecies.id],
        citations: [...existingProfile.citations, ...candidateProfile.citations],
      },
    ));
  }

  if (tankVolume) {
    const currentLoad = currentLivestock.reduce((sum, item) => sum + estimateBioload(item.species, item.quantity), 0);
    const nextLoad = currentLoad + estimateBioload(candidateSpecies, candidateQuantity);
    const loadRate = Math.round((nextLoad / Math.max(1, tankVolume)) * 100);
    if (loadRate >= 90) {
      blockingRules.push(asRule('bioload_over_limit', '生物负荷接近上限', `模拟加入后负载约 ${loadRate}%，不建议继续增加。`, 'high'));
    } else if (loadRate >= 70) {
      warningRules.push(asRule('bioload_near_limit', '生物负荷偏高', `模拟加入后负载约 ${loadRate}%，建议减少数量或加强过滤。`, 'medium'));
    } else {
      passedRules.push(asRule('bioload_ok', '生物负荷可接受', `模拟加入后负载约 ${loadRate}%。`, 'info'));
    }
  }

  const sameSpeciesExistingQuantity = currentLivestock
    .filter(item => item.species.id === candidateSpecies.id)
    .reduce((sum, item) => sum + item.quantity, 0);
  const totalCandidateSpeciesQuantity = sameSpeciesExistingQuantity + getQuantity(candidateQuantity);
  const candidateProfile = resolveReviewedProfileForFish(candidateSpecies, provider);
  const candidateKnowledge = getReviewedSpeciesKnowledgeForFish(candidateSpecies);
  const reviewedKnowledgeGroupSize = candidateKnowledge?.socialBehavior?.evidence.reviewStatus === 'reviewed'
    ? candidateKnowledge.socialBehavior.minimumGroupSize
    : undefined;
  const reviewedMinimumGroupSize = Number(reviewedKnowledgeGroupSize ?? candidateProfile?.minimumGroupSize);
  if (Number.isFinite(reviewedMinimumGroupSize) && reviewedMinimumGroupSize > 1 && totalCandidateSpeciesQuantity < reviewedMinimumGroupSize) {
    warningRules.push(asRule(
      'group_requirement_gap',
      '群体数量未达到已审核建议',
      `${candidateSpecies.name} 当前模拟合计 ${totalCandidateSpeciesQuantity} 只/条，已审核 minimumGroupSize 为 ${reviewedMinimumGroupSize}。`,
      'medium',
      evidenceFromProfile(candidateSpecies, provider),
    ));
  }

  if (candidateProfile?.behaviorTraits.includes('species_tank_required') && currentSpecies.some(item => item.id !== candidateSpecies.id)) {
    blockingRules.push(asRule(
      'species_tank_required',
      '建议物种缸',
      `${candidateSpecies.name} 的已审核资料明确建议物种专缸；这不等同于必须单只饲养，但不应作为异种社区缸候选。`,
      'high',
      evidenceFromProfile(candidateSpecies, provider),
    ));
  }

  if (candidateProfile?.behaviorTraits.includes('solitary_required') && currentSpecies.length > 0) {
    blockingRules.push(asRule(
      'single_housing_required',
      '更适合单养',
      `${candidateSpecies.name} 的已审核资料支持单养要求，不应作为普通混养候选。`,
      'high',
      evidenceFromProfile(candidateSpecies, provider),
    ));
  }

  const finalPassedRules = dedupeRules(passedRules);
  const finalWarningRules = dedupeRules(warningRules);
  const finalBlockingRules = dedupeRules(blockingRules);
  const finalMissingData = dedupeRules(missingData);

  const missingIsBlockingJudgement = finalMissingData.some(item => item.severity === 'high' || item.severity === 'medium');
  const status: TankCompatibilityStatus = finalBlockingRules.length > 0
    ? 'not_recommended'
    : missingIsBlockingJudgement
      ? 'insufficient_data'
      : finalWarningRules.length > 0 || finalMissingData.length > 0
        ? 'caution'
        : 'compatible';

  const riskLevel: TankCompatibilityRiskLevel = status === 'not_recommended'
    ? 'high'
    : status === 'insufficient_data'
      ? 'unknown'
      : status === 'caution'
        ? finalWarningRules.some(rule => rule.severity === 'medium' || rule.severity === 'high') ? 'medium' : 'low'
        : 'none';

  if (status === 'not_recommended') {
    suggestions.push('先解决明确阻断项；如果无法消除，建议更换候选生物。');
  } else if (status === 'insufficient_data') {
    const evidenceMissing = finalMissingData.some(item => (
      item.code.includes('unreviewed')
      || item.code.includes('evidence')
      || item.code.includes('unknown')
    ));
    suggestions.push(evidenceMissing
      ? '关键物种或行为资料尚未审核；先保留方案，补齐可靠资料后再决定是否加入。'
      : '先补充鱼缸尺寸、水温或必要设备信息后再评估。');
  } else if (finalWarningRules.some(rule => rule.code === 'group_requirement_gap')) {
    suggestions.push(`先把 ${candidateSpecies.name} 规划到已审核的最低群体数量，再评估是否加入。`);
  } else if (status === 'caution') {
    suggestions.push('先处理主要风险项，再按计划加入并持续观察。');
  } else {
    suggestions.push('当前条件可加入；建议分步加入，并在 3-7 天内观察追咬、拒食和水质波动。');
  }

  return {
    status,
    riskLevel,
    summary: buildSummary(status, candidateSpecies, finalBlockingRules, finalWarningRules, finalMissingData),
    passedRules: finalPassedRules,
    warningRules: finalWarningRules,
    blockingRules: finalBlockingRules,
    missingData: finalMissingData,
    suggestions: Array.from(new Set(suggestions)).slice(0, 5),
    metadata,
  };
};

const toDomainSpeciesFact = (fish: Fish, provider: CompatibilityEvidenceProvider): DomainSpeciesFact => {
  const injectedReviewedFact = provider.getReviewedSpeciesFact?.(fish);
  if (injectedReviewedFact) {
    return {
      ...injectedReviewedFact,
      id: fish.id,
      lifeType: injectedReviewedFact.lifeType ?? getLifeType(fish),
      size: injectedReviewedFact.size ?? fish.size,
    };
  }
  const profile = catalogProfileForCompatibility(fish);
  const reviewed = resolveReviewedProfileForFish(fish, provider);
  const taxonFactResolver = provider.getTaxonFact ?? resolveReviewedCompatibilityTaxonFact;
  const coverage = getCompatibilityCoreFieldCoverageRow(fish, { taxonFactResolver });
  const taxonPatch = Object.assign({}, ...Object.entries(coverage.fields).flatMap(([field, cell]) => (
    cell.authoritySource === 'genus_default' || cell.authoritySource === 'family_default'
      ? [taxonFactResolver(fish, field as CompatibilityRequiredFact)?.patch || {}]
      : []
  ))) as Partial<DomainSpeciesFact>;
  const compatibilityFactDispositions = Object.fromEntries(Object.entries(coverage.fields).map(([field, cell]) => {
    let disposition: CompatibilityFactDisposition;
    // A new object without reviewed identity is not merely a research-pending
    // species. Carry the identity gate into Domain Rules so it cannot be
    // downgraded to a soft caution even when its catalog text looks plausible.
    if (coverage.identityReadiness === 'unreviewed_new_object') disposition = 'identity_unresolved';
    else if (cell.disposition === 'targeted_source_expansion') disposition = 'research_pending';
    else if (cell.disposition === 'terminal_hold' && cell.authoritySource === 'identity_boundary') disposition = 'identity_unresolved';
    else if (cell.disposition === 'terminal_hold') disposition = reviewed?.requiredFacts?.includes(field as CompatibilityRequiredFact) ? 'ready' : 'public_evidence_insufficient';
    else if (cell.disposition === 'domain_extension_required') disposition = reviewed ? 'ready' : 'public_evidence_insufficient';
    else disposition = 'ready';
    return [field, disposition];
  })) as Partial<Record<CompatibilityRequiredFact, CompatibilityFactDisposition>>;
  const coverageEvidenceIds = Object.values(coverage.fields).flatMap(cell => cell.evidenceIds);
  const compatibilityReviewedFacts = Object.entries(coverage.fields)
    .filter(([, cell]) => cell.disposition === 'ready')
    .map(([field]) => field as CompatibilityRequiredFact);
  const staticReviewed = getReviewedCompatibilityProfileForFish(fish);
  const reviewedKnowledge = getReviewedSpeciesKnowledgeForFish(fish);
  const reviewedEnvironment = reviewedKnowledge?.environment?.evidence.reviewStatus === 'reviewed'
    ? reviewedKnowledge.environment
    : undefined;
  const reviewedSocial = reviewedKnowledge?.socialBehavior?.evidence.reviewStatus === 'reviewed'
    ? reviewedKnowledge.socialBehavior
    : undefined;
  const reviewedSpace = reviewedKnowledge?.spaceAndGrowth?.evidence.reviewStatus === 'reviewed'
    ? reviewedKnowledge.spaceAndGrowth
    : undefined;
  const canonicalIdentity = getCatalogCanonicalIdentity(fish.id);
  const canonicalKnowledge = canonicalIdentity?.canonicalRootKind === 'catalog_species'
    ? getReviewedSpeciesKnowledge(canonicalIdentity.canonicalSpeciesId)
    : undefined;
  const canonicalEnvironment = canonicalKnowledge?.environment?.evidence.reviewStatus === 'reviewed'
    ? canonicalKnowledge.environment
    : undefined;
  const canonicalSocial = canonicalKnowledge?.socialBehavior?.evidence.reviewStatus === 'reviewed'
    ? canonicalKnowledge.socialBehavior
    : undefined;
  const canonicalSpace = canonicalKnowledge?.spaceAndGrowth?.evidence.reviewStatus === 'reviewed'
    ? canonicalKnowledge.spaceAndGrowth
    : undefined;
  const inheritedCanonicalEnvironment = (field: 'water' | 'temperature' | 'ph') => (
    coverage.fields[field].authoritySource === 'canonical_inheritance' ? canonicalEnvironment : undefined
  );
  const inheritedCanonicalSocial = (field: 'social_behavior' | 'territoriality' | 'predation') => (
    coverage.fields[field].authoritySource === 'canonical_inheritance' ? canonicalSocial : undefined
  );
  const inheritedCanonicalSpace = (field: 'tank_size' | 'adult_size') => (
    coverage.fields[field].authoritySource === 'canonical_inheritance' ? canonicalSpace : undefined
  );
  // Older SpeciesKnowledge packets can be reviewed specifically to record that a
  // value was still unknown at that time. "Reviewed unknown" is evidence about
  // the old packet, not stronger domain authority than a later supported
  // Compatibility field/profile review. Only concrete Knowledge values may
  // override the current reviewed Compatibility authority.
  const concreteReviewedEnum = <T extends string>(value: T | undefined): Exclude<T, 'unknown'> | undefined => (
    value && value !== 'unknown' ? value as Exclude<T, 'unknown'> : undefined
  );
  const reviewedEnvironmentWaterType = concreteReviewedEnum(reviewedEnvironment?.waterType);
  const reviewedEnvironmentWaterTypes = reviewedEnvironment?.waterTypes?.length
    ? reviewedEnvironment.waterTypes
    : undefined;
  const canonicalWaterEnvironment = inheritedCanonicalEnvironment('water');
  const canonicalTemperatureEnvironment = inheritedCanonicalEnvironment('temperature');
  const canonicalPhEnvironment = inheritedCanonicalEnvironment('ph');
  const canonicalSocialBehavior = inheritedCanonicalSocial('social_behavior');
  const canonicalTerritorialBehavior = inheritedCanonicalSocial('territoriality');
  const canonicalPredationBehavior = inheritedCanonicalSocial('predation');
  const canonicalTankSpace = inheritedCanonicalSpace('tank_size');
  const canonicalAdultSpace = inheritedCanonicalSpace('adult_size');
  const canonicalEnvironmentWaterType = concreteReviewedEnum(canonicalWaterEnvironment?.waterType);
  const canonicalEnvironmentWaterTypes = canonicalWaterEnvironment?.waterTypes?.length
    ? canonicalWaterEnvironment.waterTypes
    : undefined;
  const reviewedSocialMode = concreteReviewedEnum(reviewedSocial?.mode);
  const reviewedTerritoriality = concreteReviewedEnum(reviewedSocial?.territoriality);
  const reviewedFinNippingRisk = concreteReviewedEnum(reviewedSocial?.finNipping);
  const reviewedFinNipVulnerability = concreteReviewedEnum(reviewedSocial?.finNipVulnerability);
  const reviewedSwimmingPace = concreteReviewedEnum(reviewedSocial?.swimmingPace);
  const reviewedPredationRisk = concreteReviewedEnum(reviewedSocial?.predationRisk);
  const reviewedPredationVulnerability = concreteReviewedEnum(reviewedSocial?.predationVulnerability);
  const reviewedSwimmingZone = concreteReviewedEnum(reviewedSocial?.swimmingZone)
    ?? concreteReviewedEnum(reviewedSpace?.swimmingZone)
    ?? concreteReviewedEnum(canonicalSocialBehavior?.swimmingZone)
    ?? concreteReviewedEnum(canonicalTankSpace?.swimmingZone);
  const temperatureResolution = getReviewedTemperatureAuthorityResolution(fish.id);
  const knowledgeEvidenceIds = [
    ...(reviewedEnvironment?.evidence.sourceIds || []),
    ...(temperatureResolution?.sourceIds || []),
    ...(reviewedSocial?.evidence.sourceIds || []),
    ...(reviewedSpace?.evidence.sourceIds || []),
    ...(reviewedKnowledge?.reproduction?.evidence.reviewStatus === 'reviewed'
      ? reviewedKnowledge.reproduction.evidence.sourceIds
      : []),
  ];
  const canonicalKnowledgeEvidenceIds = [
    ...(canonicalWaterEnvironment?.evidence.sourceIds || []),
    ...(canonicalTemperatureEnvironment?.evidence.sourceIds || []),
    ...(canonicalPhEnvironment?.evidence.sourceIds || []),
    ...(canonicalSocialBehavior?.evidence.sourceIds || []),
    ...(canonicalTerritorialBehavior?.evidence.sourceIds || []),
    ...(canonicalPredationBehavior?.evidence.sourceIds || []),
    ...(canonicalTankSpace?.evidence.sourceIds || []),
    ...(canonicalAdultSpace?.evidence.sourceIds || []),
  ];
  const reviewedHardness = getReviewedGhRange(fish);
  // Catalog display strings are not decision-grade numeric facts.
  // Pending/terminal fields and unresolved species identity stay unknown
  // until the exact field has reviewed, resolvable source authority.
  const mayUseReviewedNumericField = (field: 'temperature' | 'ph' | 'adult_size' | 'tank_size') => {
    const cell = coverage.fields[field];
    return cell.disposition === 'ready'
      && cell.status === 'reviewed_supported'
      && cell.evidenceIds.length > 0;
  };
  return {
    id: profile.catalogKey,
    waterType: reviewedEnvironmentWaterType ?? canonicalEnvironmentWaterType ?? taxonPatch.waterType ?? staticReviewed?.waterType ?? profile.waterType,
    waterTypes: reviewedEnvironmentWaterTypes ?? canonicalEnvironmentWaterTypes ?? taxonPatch.waterTypes ?? reviewed?.waterTypes ?? staticReviewed?.waterTypes,
    temperatureMinC: mayUseReviewedNumericField('temperature') ? (reviewedEnvironment?.temperatureRangeC?.min ?? canonicalTemperatureEnvironment?.temperatureRangeC?.min ?? taxonPatch.temperatureMinC ?? profile.waterTemperatureMinC) : null,
    temperatureMaxC: mayUseReviewedNumericField('temperature') ? (reviewedEnvironment?.temperatureRangeC?.max ?? canonicalTemperatureEnvironment?.temperatureRangeC?.max ?? taxonPatch.temperatureMaxC ?? profile.waterTemperatureMaxC) : null,
    temperatureContextualMinC: temperatureResolution?.contextualRangeC.min ?? null,
    temperatureContextualMaxC: temperatureResolution?.contextualRangeC.max ?? null,
    phMin: mayUseReviewedNumericField('ph') ? (reviewedEnvironment?.phRange?.min ?? canonicalPhEnvironment?.phRange?.min ?? taxonPatch.phMin ?? profile.phMin) : null,
    phMax: mayUseReviewedNumericField('ph') ? (reviewedEnvironment?.phRange?.max ?? canonicalPhEnvironment?.phRange?.max ?? taxonPatch.phMax ?? profile.phMax) : null,
    hardnessMinDgh: reviewedHardness?.min ?? null,
    hardnessMaxDgh: reviewedHardness?.max ?? null,
    minTankLiters: mayUseReviewedNumericField('tank_size') ? (reviewedSpace?.minVolumeLiters ?? canonicalTankSpace?.minVolumeLiters ?? taxonPatch.minTankLiters ?? profile.minTankLiters) : null,
    minTankLengthCm: mayUseReviewedNumericField('tank_size') ? (reviewedSpace?.minTankLengthCm ?? canonicalTankSpace?.minTankLengthCm ?? taxonPatch.minTankLengthCm ?? profile.minTankLengthCm ?? null) : null,
    reviewed: Boolean(reviewed) || coverage.genericOnboardingReady,
    compatibilityRequiredFacts: reviewed?.requiredFacts ?? (coverage.genericOnboardingReady ? [...GENERIC_COMPATIBILITY_ONBOARDING_REQUIRED_FACTS] : undefined),
    compatibilityFactDispositions,
    compatibilityReviewedFacts,
    minimumGroupSize: reviewedSocial?.minimumGroupSize
      ?? canonicalSocialBehavior?.minimumGroupSize
      ?? taxonPatch.minimumGroupSize
      ?? (reviewedSocial
        ? (reviewed?.minimumGroupSize ?? null)
        : (reviewed?.minimumGroupSize ?? profile.minimumGroupSize ?? null)),
    stockingGuidance: reviewed?.stockingGuidance,
    evidenceIds: Array.from(new Set([...(reviewed?.citations.map(citation => citation.id) || []), ...(profile.evidenceSourceIds || []), ...knowledgeEvidenceIds, ...canonicalKnowledgeEvidenceIds, ...coverageEvidenceIds])),
    adultLengthMinCm: mayUseReviewedNumericField('adult_size') ? (reviewedSpace?.adultLengthCm?.min ?? canonicalAdultSpace?.adultLengthCm?.min ?? taxonPatch.adultLengthMinCm ?? profile.adultLengthMinCm) : null,
    adultLengthMaxCm: mayUseReviewedNumericField('adult_size') ? (reviewedSpace?.adultLengthCm?.max ?? canonicalAdultSpace?.adultLengthCm?.max ?? taxonPatch.adultLengthMaxCm ?? profile.adultLengthMaxCm) : null,
    socialMode: reviewedSocialMode ?? concreteReviewedEnum(canonicalSocialBehavior?.mode) ?? taxonPatch.socialMode ?? profile.socialMode,
    swimmingZone: reviewedSwimmingZone ?? taxonPatch.swimmingZone ?? 'unknown',
    behaviorTraits: Array.from(new Set([...(reviewed?.behaviorTraits || []), ...(taxonPatch.behaviorTraits || [])])),
    territoriality: reviewedTerritoriality ?? concreteReviewedEnum(canonicalTerritorialBehavior?.territoriality) ?? taxonPatch.territoriality,
    finNippingRisk: reviewedFinNippingRisk ?? concreteReviewedEnum(canonicalSocialBehavior?.finNipping) ?? taxonPatch.finNippingRisk,
    finNipVulnerability: reviewedFinNipVulnerability ?? concreteReviewedEnum(canonicalSocialBehavior?.finNipVulnerability) ?? taxonPatch.finNipVulnerability,
    swimmingPace: reviewedSwimmingPace ?? concreteReviewedEnum(canonicalSocialBehavior?.swimmingPace) ?? taxonPatch.swimmingPace,
    predationRisk: reviewedPredationRisk ?? concreteReviewedEnum(canonicalPredationBehavior?.predationRisk) ?? taxonPatch.predationRisk,
    predationTargets: reviewed?.predationTargets?.length ? reviewed.predationTargets : (taxonPatch.predationTargets || []),
    predationVulnerability: reviewedPredationVulnerability ?? concreteReviewedEnum(canonicalPredationBehavior?.predationVulnerability) ?? taxonPatch.predationVulnerability,
    lifeType: getLifeType(fish),
    size: fish.size,
  };
};

const toDomainTankFact = (tank: Aquarium): DomainTankFact => ({
  waterType: tank.waterType === 'Freshwater' ? 'freshwater' : tank.waterType === 'Saltwater' ? 'saltwater' : 'unknown',
  volumeLiters: getAquariumVolumeLiters(tank) || null,
  lengthCm: tank.dimensions ? Number(tank.dimensions.length) || null : null,
  targetTemperatureC: tank.targetTemperature?.trim() && Number.isFinite(Number(tank.targetTemperature))
    ? Number(tank.targetTemperature)
    : null,
  ph: tank.ph !== undefined && tank.ph !== '' && Number.isFinite(Number(tank.ph)) ? Number(tank.ph) : null,
  hardnessDgh: tank.hardnessDgh?.trim() && Number.isFinite(Number(tank.hardnessDgh))
    && Number(tank.hardnessDgh) >= 0 ? Number(tank.hardnessDgh) : null,
  stabilityContext: tank.stabilityContext,
});

/**
 * Compatibility facade for frozen callers. Domain Rules owns the final status,
 * add-policy metadata, rule codes and catalog/rule versions; this module only
 * converts legacy Fish inputs and retains evidence-rich presentation details.
 */
export const evaluateTankCompatibility = (input: EvaluateTankCompatibilityInput): TankCompatibilityResult => {
  const provider = input.evidenceProvider || runtimeEvidenceProvider();
  const legacy = evaluateLegacyTankCompatibility({ ...input, evidenceProvider: provider });
  const normalized = normalizeExistingSpecies(input.existingSpecies);
  const pairEvidenceCeilings = input.candidateSpecies
    ? normalized
      .filter(item => item.species.id !== input.candidateSpecies?.id)
      .map(item => getCompatibilityPairEvidenceCeiling(item.species.id, input.candidateSpecies!.id))
      .filter((ceiling): ceiling is NonNullable<typeof ceiling> => Boolean(ceiling))
    : [];
  const pairEvidenceBoundaryRules = pairEvidenceCeilings.map(ceiling => asRule(
    ceiling.code,
    ceiling.decisionImpact === 'identity_critical' ? '配对身份仍有关键边界' : '配对直接证据存在边界',
    ceiling.note,
    'medium',
    {
      basis: 'pair_rule',
      confidence: 'high',
      reviewStatus: 'reviewed',
      affectedSpeciesIds: [...ceiling.speciesIds],
      citations: [],
    },
  ));
  const pairEvidenceBoundaries = pairEvidenceCeilings.map(ceiling => ({
    status: ceiling.decisionImpact === 'identity_critical' ? 'insufficient_data' as const : 'caution' as const,
    code: ceiling.decisionImpact === 'identity_critical' ? 'pair_identity_evidence_ceiling' : 'pair_risk_evidence_ceiling',
    evidenceIds: ceiling.sourceIds,
  }));
  const legacyWithPairEvidenceBoundaries: TankCompatibilityResult = {
    ...legacy,
    warningRules: dedupeRules([
      ...legacy.warningRules,
      ...pairEvidenceBoundaryRules.filter((_, index) => pairEvidenceCeilings[index]?.decisionImpact === 'risk_management'),
    ]),
    missingData: dedupeRules([
      ...legacy.missingData,
      ...pairEvidenceBoundaryRules.filter((_, index) => pairEvidenceCeilings[index]?.decisionImpact === 'identity_critical'),
    ]),
  };
  const pairStatuses = normalized
    .map(item => item.species)
    .filter(species => species.id !== input.candidateSpecies?.id)
    .map(species => input.candidateSpecies ? provider.getPairRule(species.id, input.candidateSpecies.id)?.verdict : undefined)
    .filter((status): status is TankCompatibilityStatus => Boolean(status));
  const pairRank: Record<TankCompatibilityStatus, number> = {
    compatible: 0,
    caution: 1,
    insufficient_data: 2,
    not_recommended: 3,
  };
  const explicitPairStatus = pairStatuses.sort((left, right) => pairRank[right] - pairRank[left])[0];
  const domainInput: DomainCompatibilityInput = {
    intent: input.intent || (input.scope === 'species_only' ? 'record_existing' : 'planned_addition'),
    tank: input.tank ? { ...toDomainTankFact(input.tank), observedSignals: input.observedSignals } : null,
    existingSpecies: normalized.map(item => toDomainSpeciesFact(item.species, provider)),
    candidateSpecies: input.candidateSpecies ? toDomainSpeciesFact(input.candidateSpecies, provider) : null,
    candidateQuantity: input.candidateQuantity,
    existingQuantities: Object.fromEntries(normalized.map(item => [item.species.id, item.quantity])),
    candidateContext: input.candidateContext || (input.candidateLifeStage ? {
      lifeStage: input.candidateLifeStage,
      reproductiveState: 'unknown',
    } : undefined),
    individualContexts: Object.fromEntries(normalized.flatMap(item => {
      const batch = item.batches[0];
      return batch ? [[item.species.id, { lifeStage: batch.lifeStage, reproductiveState: batch.reproductiveState }]] : [];
    })),
    explicitPairStatus,
    pairEvidenceBoundaries,
    catalogVersion: LOCAL_CATALOG_VERSION,
  };
  const domainDecision = evaluateCompatibility(domainInput);
  const canonical = applyCanonicalCompatibilityDecision({
    ...legacyWithPairEvidenceBoundaries,
    metadata: {
      ...legacyWithPairEvidenceBoundaries.metadata,
      intent: domainInput.intent,
      ruleVersion: domainDecision.ruleVersion,
      catalogVersion: domainDecision.catalogVersion,
      domainRuleCodes: domainDecision.ruleCodes,
      domainStatus: domainDecision.status,
      decisionReadiness: domainDecision.decisionReadiness,
    },
  }, domainDecision);
  const speciesForEvidence = [
    ...normalized.map(item => item.species),
    ...(input.candidateSpecies ? [input.candidateSpecies] : []),
  ];
  return attachCanonicalReviewedSources(canonical, speciesForEvidence, provider);
};

export const getTankCompatibilityStatusLabel = (status: TankCompatibilityStatus) => {
  switch (status) {
    case 'compatible':
      return '当前条件下适合';
    case 'caution':
      return '可以尝试，需谨慎';
    case 'not_recommended':
      return '当前条件下不建议加入';
    case 'insufficient_data':
      return '信息不足';
    default:
      return '信息不足';
  }
};

export const evaluateSpeciesCombination = (species: Fish[], evidenceProvider?: CompatibilityEvidenceProvider): TankCompatibilityResult => {
  const uniqueSpecies = Array.from(new Map(species.filter(item => item?.id).map(item => [item.id, item])).values());
  if (uniqueSpecies.length < 2) {
    return evaluateTankCompatibility({
      scope: 'species_only',
      candidateSpecies: uniqueSpecies[0] || null,
      existingSpecies: [],
      evidenceProvider,
    });
  }

  // A species-combination preview is a symmetric question: A+B must produce
  // the same compatibility decision as B+A. Planned-addition keeps its
  // candidate-specific semantics in evaluateTankCompatibility; here every
  // species takes one turn as the candidate against the complete remainder so
  // candidate-only rules (for example minimum group size) cannot depend on
  // caller ordering.
  const evaluationSpecies = [...uniqueSpecies].sort((left, right) => left.id.localeCompare(right.id));
  const results = evaluationSpecies.map((candidateSpecies) => evaluateTankCompatibility({
    scope: 'species_only',
    candidateSpecies,
    existingSpecies: evaluationSpecies.filter(item => item.id !== candidateSpecies.id),
    evidenceProvider,
  }));
  const rank: Record<TankCompatibilityStatus, number> = {
    compatible: 0,
    caution: 1,
    insufficient_data: 2,
    not_recommended: 3,
  };
  const primary = [...results].sort((a, b) => rank[b.status] - rank[a.status])[0];
  const passedRules = dedupeRules(results.flatMap(result => result.passedRules));
  const warningRules = dedupeRules(results.flatMap(result => result.warningRules));
  const blockingRules = dedupeRules(results.flatMap(result => result.blockingRules));
  const missingData = dedupeRules(results.flatMap(result => result.missingData));

  return {
    ...primary,
    summary: primary.status === 'compatible'
      ? `${uniqueSpecies.map(item => item.name).join('、')} 暂未发现明确混养冲突。`
      : primary.summary,
    passedRules,
    warningRules,
    blockingRules,
    missingData,
    suggestions: Array.from(new Set(results.flatMap(result => result.suggestions))).slice(0, 5),
  };
};

export const getTankCompatibilityAddPolicy = (
  status: TankCompatibilityStatus,
): TankCompatibilityAddPolicy => {
  return getCompatibilityAddPolicy('planned_addition', status);
};
