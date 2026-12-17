import { createHash } from 'node:crypto';
import { applyWithdrawnCatalogPredationEvidence } from '../../../src/data/catalogReviewedPublicProjection';
import type { SupabaseClient } from '@supabase/supabase-js';
import { GENERIC_COMPATIBILITY_ONBOARDING_REQUIRED_FACTS } from '../../../packages/contracts/src';
import type { CompatibilityRequiredFact, DomainSpeciesFact } from '../../../packages/domain-rules/src';
import type {
  CompatibilityStageRiskRuleInput,
  ReviewedCompatibilityPairRuleDto,
  ReviewedCompatibilityProfileDto,
  RuntimeEvidenceSourceDto,
  SpeciesDetailDto,
} from '../../../packages/contracts/src';
import type { Fish } from '../../../src/types';
import { fishData as seedFishData } from '../../../src/data/fishData';
import type { CompatibilityEvidenceProvider, TankCompatibilityResult } from '../../../src/services/compatibility/compatibility.service';
import { evaluateTankCompatibility } from '../../../src/services/compatibility/compatibility.service';
import { getCompatibilityEvidenceAudit, type ReviewedCompatibilityProfile, type ReviewedPairRule, type ReviewedStageRiskProfile } from '../../../src/data/compatibilityEvidence';
import { buildCompatibilityProfileRolloutKeysets, exactStringSet, getCompatibilityProfileAuthorityGeneration } from '../../../src/data/compatibilityAuthorityRollout';
import { mapSpeciesDetail } from './content-mappers';
import { type PublicationSnapshotPayload, speciesPublicationSelect } from './content-publications';
import { ApiError } from './http';

export type ReviewedCompatibilityFieldAuthorityDto = {
  catalogKey: string;
  approvedFields: CompatibilityRequiredFact[];
  fact: DomainSpeciesFact;
  fieldCitations: Partial<Record<CompatibilityRequiredFact, RuntimeEvidenceSourceDto[]>>;
  version: number;
};

export type ReviewedCompatibilityAuthority = {
  profiles: ReviewedCompatibilityProfileDto[];
  pairRules: ReviewedCompatibilityPairRuleDto[];
  fieldAuthorities?: ReviewedCompatibilityFieldAuthorityDto[];
  authority: 'reviewed-db';
  counts: { profiles: number; pairRules: number; fieldAuthoritySpecies?: number; fieldReviews?: number };
};

const pairKey = (left: string, right: string) => [left, right].sort().join('__');
const staticAudit = getCompatibilityEvidenceAudit();
const expectedProfileKeys = new Set(staticAudit.reviewedProfiles.map(profile => profile.speciesId));
const expectedPairKeys = new Set(staticAudit.reviewedPairRules.map(rule => pairKey(...rule.speciesIds)));
const expectedStageRiskKeys = new Set(staticAudit.reviewedStageRiskProfiles.map(rule => `${rule.speciesId}:${rule.riskType}`));
const rolloutProfileKeysets = buildCompatibilityProfileRolloutKeysets(expectedProfileKeys);
export const COMPATIBILITY_REGRESSION_ENGINE_VERSION = 'compatibility-regression-v1';
const stableHash = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex').slice(0, 24);
const catalogFingerprint = (fish: Fish[]) => stableHash([...fish].sort((left, right) => left.id.localeCompare(right.id)));
const mapEvidence = (row: any): RuntimeEvidenceSourceDto => ({
  id: row.source_key || row.id,
  title: row.title,
  publisher: row.publisher,
  url: row.url,
  sourceType: row.source_type,
  reviewStatus: 'reviewed',
  version: row.version,
});

const reviewedSources = (links: any[] = []) => links
  .map(link => link?.evidence_sources)
  .filter(source => source?.review_status === 'reviewed' && !source?.deleted_at)
  .map(mapEvidence);

const reviewedStageRisks = (rows: any[] = []) => rows.flatMap(row => {
  if (row?.review_status !== 'reviewed' || row?.deleted_at) return [];
  const citations = reviewedSources(row.species_compatibility_profile_stage_risk_sources as any[]);
  if (!citations.length) return [];
  return [{
    ruleKey: row.rule_key,
    youngerStages: row.younger_stages || [],
    olderStages: row.older_stages || [],
    verdict: row.verdict,
    riskType: row.risk_type,
    reason: row.reason,
    mitigation: row.mitigation || [],
    basis: row.basis,
    confidence: row.confidence,
    reviewStatus: 'reviewed' as const,
    citations,
  }];
});

export const loadReviewedCompatibilityAuthority = async (client: SupabaseClient): Promise<ReviewedCompatibilityAuthority> => {
  const [profileResult, pairResult, fieldResult] = await Promise.all([
    client.from('species_compatibility_profiles')
      .select('species_id,behavior_traits,minimum_group_size,predation_targets,required_facts,stocking_guidance,confidence,review_status,version,species_compatibility_profile_sources(evidence_sources(id,source_key,title,publisher,url,source_type,review_status,version,deleted_at)),species_compatibility_profile_stage_risks(rule_key,younger_stages,older_stages,verdict,risk_type,reason,mitigation,basis,confidence,review_status,deleted_at,species_compatibility_profile_stage_risk_sources(evidence_sources(id,source_key,title,publisher,url,source_type,review_status,version,deleted_at)))')
      .eq('review_status', 'reviewed').is('deleted_at', null),
    client.from('species_pair_compatibility_rules')
      .select('species_a_id,species_b_id,verdict,risk_type,reason,mitigation,basis,confidence,review_status,version,species_pair_compatibility_rule_sources(evidence_sources(id,source_key,title,publisher,url,source_type,review_status,version,deleted_at))')
      .eq('review_status', 'reviewed').is('deleted_at', null),
    client.from('species_compatibility_field_reviews')
      .select('species_id,field,proposed_value,resolution,confidence,review_status,identity_provider_id,identity_external_id,identity_source_url,version,species_compatibility_field_review_sources(evidence_sources(id,source_key,title,publisher,url,source_type,review_status,version,deleted_at))')
      .eq('review_status', 'reviewed').is('deleted_at', null),
  ]);
  if (profileResult.error || pairResult.error || fieldResult.error) throw new ApiError(503, 'DEPENDENCY_UNAVAILABLE', 'Reviewed Compatibility authority 尚未准备完成。');
  const speciesIds = Array.from(new Set([
    ...(profileResult.data || []).map(row => row.species_id),
    ...(pairResult.data || []).flatMap(row => [row.species_a_id, row.species_b_id]),
    ...(fieldResult.data || []).map(row => row.species_id),
  ]));
  const speciesResult = speciesIds.length
    ? await client.from('species').select('id,catalog_key').in('id', speciesIds).eq('status', 'published').is('deleted_at', null)
    : { data: [], error: null };
  if (speciesResult.error) throw new ApiError(503, 'DEPENDENCY_UNAVAILABLE', 'Compatibility 物种身份暂时无法加载。');
  const keyBySpeciesId = new Map((speciesResult.data || []).map(row => [row.id, row.catalog_key]));
  const profiles: ReviewedCompatibilityProfileDto[] = (profileResult.data || []).flatMap(row => {
    const catalogKey = keyBySpeciesId.get(row.species_id);
    const citations = reviewedSources(row.species_compatibility_profile_sources as any[]);
    if (!catalogKey || !citations.length || !Array.isArray(row.required_facts) || row.required_facts.length === 0) return [];
    return [applyWithdrawnCatalogPredationEvidence(catalogKey, {
      catalogKey,
      behaviorTraits: row.behavior_traits || [],
      minimumGroupSize: row.minimum_group_size ?? undefined,
      predationTargets: row.predation_targets || [],
      confidence: row.confidence,
      reviewStatus: 'reviewed' as const,
      citations,
      requiredFacts: [...row.required_facts],
      ...(row.stocking_guidance ? { stockingGuidance: row.stocking_guidance } : {}),
      stageRiskRules: reviewedStageRisks(row.species_compatibility_profile_stage_risks as any[]),
      version: row.version,
    })];
  }).sort((left, right) => left.catalogKey.localeCompare(right.catalogKey));
  const pairRules: ReviewedCompatibilityPairRuleDto[] = (pairResult.data || []).flatMap(row => {
    const left = keyBySpeciesId.get(row.species_a_id);
    const right = keyBySpeciesId.get(row.species_b_id);
    const citations = reviewedSources(row.species_pair_compatibility_rule_sources as any[]);
    if (!left || !right || citations.length === 0) return [];
    return [{
      catalogKeys: [left, right].sort() as [string, string],
      verdict: row.verdict,
      riskType: row.risk_type,
      reason: row.reason,
      mitigation: row.mitigation || [],
      basis: row.basis,
      confidence: row.confidence,
      reviewStatus: 'reviewed' as const,
      citations,
      version: row.version,
    }];
  }).sort((left, right) => pairKey(...left.catalogKeys).localeCompare(pairKey(...right.catalogKeys)));

  const fieldRowsBySpecies = new Map<string, any[]>();
  for (const row of fieldResult.data || []) {
    const catalogKey = keyBySpeciesId.get(row.species_id);
    if (!catalogKey) continue;
    const rows = fieldRowsBySpecies.get(catalogKey) || [];
    rows.push(row);
    fieldRowsBySpecies.set(catalogKey, rows);
  }
  const compatibilityFields = [...GENERIC_COMPATIBILITY_ONBOARDING_REQUIRED_FACTS] as CompatibilityRequiredFact[];
  const fieldAuthorities: ReviewedCompatibilityFieldAuthorityDto[] = [...fieldRowsBySpecies.entries()].flatMap(([catalogKey, rows]) => {
    const identity = rows.find(row => row.field === 'identity'
      && row.resolution === 'supported'
      && row.identity_provider_id
      && row.identity_external_id
      && row.identity_source_url);
    if (!identity) return [];

    const approved = rows.filter(row => row.field !== 'identity'
      && compatibilityFields.includes(row.field as CompatibilityRequiredFact)
      && row.resolution === 'supported');
    const usable = approved.flatMap(row => {
      const citations = reviewedSources(row.species_compatibility_field_review_sources as any[]);
      return citations.length ? [{ row, citations }] : [];
    });
    const approvedFields = [...new Set(usable.map(item => item.row.field as CompatibilityRequiredFact))];
    if (!approvedFields.length) return [];

    const byField = new Map(usable.map(item => [item.row.field as CompatibilityRequiredFact, item]));
    const proposed = <T>(field: CompatibilityRequiredFact): T | undefined => byField.get(field)?.row.proposed_value as T | undefined;
    const water = proposed<'freshwater' | 'saltwater' | 'brackish'>('water');
    const temperature = proposed<{ min?: number; max?: number }>('temperature');
    const ph = proposed<{ min?: number; max?: number }>('ph');
    const adult = proposed<{ min?: number; max?: number }>('adult_size');
    const tank = proposed<{ liters?: number; lengthCm?: number }>('tank_size');
    const social = proposed<{ mode?: DomainSpeciesFact['socialMode']; minimumGroupSize?: number | null }>('social_behavior');
    const territorial = proposed<{ traits?: string[] }>('territoriality');
    const predation = proposed<{ targets?: string[] }>('predation');
    const evidenceIds = [...new Set(usable.flatMap(item => item.citations.map(source => source.id)))];
    const dispositions = Object.fromEntries(compatibilityFields.map(field => [
      field,
      approvedFields.includes(field) ? 'ready' : 'research_pending',
    ])) as DomainSpeciesFact['compatibilityFactDispositions'];
    const adultMax = adult?.max ?? adult?.min ?? null;
    const fact: DomainSpeciesFact = {
      id: catalogKey,
      waterType: water ?? 'unknown',
      ...(water ? { waterTypes: [water] } : {}),
      temperatureMinC: temperature?.min ?? null,
      temperatureMaxC: temperature?.max ?? null,
      phMin: ph?.min ?? null,
      phMax: ph?.max ?? null,
      minTankLiters: tank?.liters ?? null,
      minTankLengthCm: tank?.lengthCm ?? null,
      reviewed: compatibilityFields.every(field => approvedFields.includes(field)),
      compatibilityRequiredFacts: approvedFields,
      compatibilityFactDispositions: dispositions,
      compatibilityReviewedFacts: [...approvedFields],
      minimumGroupSize: social?.minimumGroupSize ?? null,
      adultLengthMinCm: adult?.min ?? null,
      adultLengthMaxCm: adult?.max ?? null,
      socialMode: social?.mode,
      behaviorTraits: [...(territorial?.traits || [])],
      territoriality: territorial ? ((territorial.traits || []).some(trait => /territor/i.test(trait)) ? 'medium' : 'none') : undefined,
      predationRisk: predation ? ((predation.targets || []).length > 0 ? 'high' : 'none') : undefined,
      predationTargets: predation?.targets ? [...predation.targets] : undefined,
      evidenceIds,
      lifeType: 'fish',
      size: adultMax == null ? 'Medium' : adultMax < 10 ? 'Small' : adultMax < 30 ? 'Medium' : 'Large',
    };
    const fieldCitations = Object.fromEntries(usable.map(item => [
      item.row.field,
      item.citations,
    ])) as Partial<Record<CompatibilityRequiredFact, RuntimeEvidenceSourceDto[]>>;
    return [{
      catalogKey,
      approvedFields,
      fact,
      fieldCitations,
      version: Math.max(identity.version || 1, ...approved.map(row => row.version || 1)),
    }];
  }).sort((left, right) => left.catalogKey.localeCompare(right.catalogKey));

  const profileKeys = new Set(profiles.map(profile => profile.catalogKey));
  const pairKeys = new Set(pairRules.map(rule => pairKey(...rule.catalogKeys)));
  const stageRiskKeys = new Set(profiles.flatMap(profile => profile.stageRiskRules.map(rule => rule.ruleKey)));
  const profileAuthorityGeneration = getCompatibilityProfileAuthorityGeneration(profileKeys, expectedProfileKeys);
  const postTargetSuperset = profileAuthorityGeneration === 'post-target-superset';
  const extraProfilesReady = !postTargetSuperset || profiles
    .filter(profile => !expectedProfileKeys.has(profile.catalogKey))
    .every(profile => GENERIC_COMPATIBILITY_ONBOARDING_REQUIRED_FACTS.every(fact => profile.requiredFacts.includes(fact)));
  const pairCoverage = postTargetSuperset
    ? [...expectedPairKeys].every(key => pairKeys.has(key))
      && pairRules.every(rule => expectedPairKeys.has(pairKey(...rule.catalogKeys)) || rule.catalogKeys.every(key => profileKeys.has(key)))
    : exactStringSet(pairKeys, expectedPairKeys);
  const stageRiskCoverage = postTargetSuperset
    ? [...expectedStageRiskKeys].every(key => stageRiskKeys.has(key))
    : exactStringSet(stageRiskKeys, expectedStageRiskKeys);
  const exactCoverage = profileAuthorityGeneration !== null
    && extraProfilesReady
    && pairCoverage
    && stageRiskCoverage;
  if (!exactCoverage) throw new ApiError(
    409,
    'MIGRATION_REJECTED',
    'Reviewed Compatibility DB authority 必须匹配当前滚动发布代际，或在完整 target 基线上仅追加满足通用接入契约的 reviewed Profiles；'
      + '当前基线为 '
      + rolloutProfileKeysets.currentProduction.size + ' / '
      + rolloutProfileKeysets.productionTarget.size + ' / '
      + rolloutProfileKeysets.wave04Target.size + ' / '
      + rolloutProfileKeysets.wave05Target.size + ' / '
      + rolloutProfileKeysets.target.size + ' Profiles / '
      + expectedPairKeys.size + ' Pair Rules / '
      + expectedStageRiskKeys.size + ' Stage Risk。',
  );
  return {
    profiles,
    pairRules,
    fieldAuthorities,
    authority: 'reviewed-db',
    counts: {
      profiles: profiles.length,
      pairRules: pairRules.length,
      fieldAuthoritySpecies: fieldAuthorities.length,
      fieldReviews: fieldAuthorities.reduce((count, authority) => count + authority.approvedFields.length, 0),
    },
  };
};
const speciesDetailToFish = (detail: SpeciesDetailDto): Fish => ({
  id: detail.catalogKey,
  name: detail.name,
  scientificName: detail.scientificName,
  category: detail.category,
  image: detail.thumbnail?.url || detail.assets.find(asset => asset.variant === 'detail')?.url || '',
  difficulty: detail.difficulty,
  waterTemperature: detail.waterTemperatureText,
  phLevel: detail.phLevelText,
  waterChangeCycle: detail.waterChangeCycleDays || 0,
  description: detail.description,
  diet: detail.diet,
  tankSize: detail.tankSizeText,
  temperament: detail.temperament,
  size: detail.sizeClass,
  housingMode: detail.housingMode,
  housingReason: detail.housingReason,
});

export const loadPublishedCompatibilityFish = async (client: SupabaseClient): Promise<Fish[]> => {
  const [publicationResult, legacyResult] = await Promise.all([
    client.from('content_publications').select('catalog_key,snapshot').eq('resource_type', 'species').order('catalog_key'),
    client.from('species').select(speciesPublicationSelect).eq('status', 'published').is('deleted_at', null).order('catalog_key'),
  ]);
  if (publicationResult.error || legacyResult.error) throw new ApiError(503, 'DEPENDENCY_UNAVAILABLE', 'Compatibility regression 无法读取当前 Published Product catalog。');
  const publicationKeys = new Set((publicationResult.data || []).map(row => row.catalog_key));
  const published = (publicationResult.data || []).flatMap(row => {
    const snapshot = row.snapshot as PublicationSnapshotPayload | null;
    const detail = snapshot?.['zh-CN'] as SpeciesDetailDto | undefined;
    return detail ? [speciesDetailToFish(detail)] : [];
  });
  const legacy = (legacyResult.data || [])
    .filter(row => !publicationKeys.has(row.catalog_key))
    .map(row => speciesDetailToFish(mapSpeciesDetail(row, 'zh-CN')));
  const publishedByKey = new Map([...published, ...legacy].map(item => [item.id, item]));
  const seedKeys = new Set(seedFishData.map(item => item.id));
  const merged = seedFishData.map(seed => publishedByKey.get(seed.id) || { ...seed });
  for (const item of publishedByKey.values()) if (!seedKeys.has(item.id)) merged.push(item);
  return merged.sort((left, right) => left.id.localeCompare(right.id));
};

export const loadCompatibilityAuthoritySequence = async (client: SupabaseClient) => {
  const { data, error } = await client.from('compatibility_authority_state').select('version').eq('singleton', true).maybeSingle();
  if (error || !data) throw new ApiError(409, 'MIGRATION_REJECTED', 'Compatibility authority sequence 尚未初始化。');
  return Number(data.version);
};
const toProfile = (profile: ReviewedCompatibilityProfileDto): ReviewedCompatibilityProfile => ({
  speciesId: profile.catalogKey,
  behaviorTraits: [...profile.behaviorTraits],
  minimumGroupSize: profile.minimumGroupSize,
  predationTargets: [...profile.predationTargets],
  confidence: profile.confidence,
  reviewStatus: 'reviewed',
  citations: profile.citations.map(source => ({ ...source })),
  requiredFacts: [...profile.requiredFacts],
  ...(profile.stockingGuidance ? { stockingGuidance: {
    ...profile.stockingGuidance, constraints: [...profile.stockingGuidance.constraints], evidenceIds: [...profile.stockingGuidance.evidenceIds],
  } } : {}),
});
const toStageRisk = (catalogKey: string, rule: ReviewedCompatibilityProfileDto['stageRiskRules'][number]): ReviewedStageRiskProfile => ({
  speciesId: catalogKey, youngerStages: [...rule.youngerStages], olderStages: [...rule.olderStages],
  verdict: rule.verdict, riskType: rule.riskType as ReviewedStageRiskProfile['riskType'], reason: rule.reason,
  mitigation: [...rule.mitigation], basis: rule.basis, confidence: rule.confidence, reviewStatus: rule.reviewStatus,
  affectedSpeciesIds: [catalogKey], citations: rule.citations.map(source => ({ ...source })),
});
const toPairRule = (rule: ReviewedCompatibilityPairRuleDto): ReviewedPairRule => ({
  speciesIds: [...rule.catalogKeys] as [string, string],
  verdict: rule.verdict,
  riskType: rule.riskType,
  reason: rule.reason,
  mitigation: [...rule.mitigation],
  basis: rule.basis,
  confidence: rule.confidence,
  reviewStatus: 'reviewed',
  affectedSpeciesIds: [...rule.catalogKeys],
  citations: rule.citations.map(source => ({ ...source })),
});

export const createAuthorityEvidenceProvider = (
  authority: ReviewedCompatibilityAuthority,
  authorityVersion: string,
): CompatibilityEvidenceProvider => {
  const profiles = new Map(authority.profiles.map(profile => [profile.catalogKey, toProfile(profile)]));
  const fieldAuthorities = new Map((authority.fieldAuthorities || [])
    .filter(item => !profiles.has(item.catalogKey))
    .map(item => [item.catalogKey, item]));
  const pairRules = new Map(authority.pairRules.map(rule => [pairKey(...rule.catalogKeys), toPairRule(rule)]));
  const stageRisks = new Map(authority.profiles.map(profile => [profile.catalogKey, profile.stageRiskRules.map(rule => toStageRisk(profile.catalogKey, rule))]));
  return {
    getProfile: speciesId => profiles.get(speciesId),
    getPairRule: (leftId, rightId) => pairRules.get(pairKey(leftId, rightId)),
    getStageRisks: speciesId => stageRisks.get(speciesId) || [],
    getReviewedSpeciesFact: species => fieldAuthorities.get(species.id)?.fact,
    getReviewedFieldCitations: (speciesId, field) => fieldAuthorities.get(speciesId)?.fieldCitations[field] || [],
    authorityVersion,
  };
};

const citationsForSourceKeys = (authority: ReviewedCompatibilityAuthority, sourceKeys: string[]) => {
  const sourceByKey = new Map([
    ...authority.profiles.flatMap(profile => profile.citations),
    ...authority.profiles.flatMap(profile => profile.stageRiskRules.flatMap(rule => rule.citations)),
    ...authority.pairRules.flatMap(rule => rule.citations),
    ...(authority.fieldAuthorities || []).flatMap(item => Object.values(item.fieldCitations).flatMap(citations => citations || [])),
  ].map(source => [source.id, source]));
  const citations = sourceKeys.map(key => sourceByKey.get(key)).filter((source): source is RuntimeEvidenceSourceDto => Boolean(source));
  if (citations.length !== sourceKeys.length) throw new ApiError(409, 'MIGRATION_REJECTED', 'Regression 无法解析 Draft 使用的 canonical Evidence。');
  return citations;
};
type RegressionDecision = {
  status: TankCompatibilityResult['status'];
  riskLevel: TankCompatibilityResult['riskLevel'];
  blocking: string[];
  warning: string[];
  missing: string[];
};
export type CompatibilityRegressionReport = {
  kind: 'profile' | 'pair_rule';
  targetKey: string;
  baselineVersion: number;
  authoritySequence: number;
  engineVersion: string;
  catalogFingerprint: string;
  regressionDigest: string;
  evaluatedScenarios: number;
  changedScenarios: number;
  changes: Array<{ scenario: string; species: [string, string]; before: RegressionDecision; after: RegressionDecision }>;
  generatedAt: string;
};

const ruleSignature = (rule: TankCompatibilityResult['blockingRules'][number]) => [
  rule.code, rule.evidence, rule.basis, rule.confidence, rule.reviewStatus,
].join('|');
const decisionSignature = (result: TankCompatibilityResult): RegressionDecision => ({
  status: result.status,
  riskLevel: result.riskLevel,
  blocking: result.blockingRules.map(ruleSignature).sort(),
  warning: result.warningRules.map(ruleSignature).sort(),
  missing: result.missingData.map(ruleSignature).sort(),
});
const decisionsEqual = (left: RegressionDecision, right: RegressionDecision) => JSON.stringify(left) === JSON.stringify(right);
const neutralTank = {
  id: 'compatibility-regression-neutral-tank',
  name: 'Compatibility regression neutral tank',
  fishes: [],
  dimensions: { length: '200', width: '100', height: '100' },
  waterType: 'Freshwater' as const,
  targetTemperature: '25',
  equipment: { filter: '桶滤' as const, heater: true, oxygen: true, light: '普通灯' as const },
};

const evaluatePairScenarios = (left: Fish, right: Fish, provider: CompatibilityEvidenceProvider) => ([
  ['species_only', evaluateTankCompatibility({ scope: 'species_only', existingSpecies: [left], candidateSpecies: right, evidenceProvider: provider })],
  ['tank_left_to_right', evaluateTankCompatibility({ tank: neutralTank, existingSpecies: [left], candidateSpecies: right, evidenceProvider: provider })],
  ['tank_right_to_left', evaluateTankCompatibility({ tank: neutralTank, existingSpecies: [right], candidateSpecies: left, evidenceProvider: provider })],
] as const);
const runRegression = (
  kind: CompatibilityRegressionReport['kind'],
  targetKey: string,
  baselineVersion: number,
  authoritySequence: number,
  catalogFingerprintValue: string,
  pairs: Array<[Fish, Fish]>,
  beforeProvider: CompatibilityEvidenceProvider,
  afterProvider: CompatibilityEvidenceProvider,
  stageRiskSpecies: Fish[] = [],
): CompatibilityRegressionReport => {
  const changes: CompatibilityRegressionReport['changes'] = [];
  const regressionRows: unknown[] = [];
  let evaluatedScenarios = 0;
  for (const [left, right] of pairs) {
    const beforeScenarios = evaluatePairScenarios(left, right, beforeProvider);
    const afterScenarios = evaluatePairScenarios(left, right, afterProvider);
    for (let index = 0; index < beforeScenarios.length; index += 1) {
      const [scenario, beforeResult] = beforeScenarios[index];
      const [, afterResult] = afterScenarios[index];
      evaluatedScenarios += 1;
      const before = decisionSignature(beforeResult);
      const after = decisionSignature(afterResult);
      regressionRows.push([scenario, left.id, right.id, before, after]);
      if (!decisionsEqual(before, after)) changes.push({ scenario, species: [left.id, right.id], before, after });
    }
  }
  for (const species of stageRiskSpecies) {
    const existing = [{ species, record: { quantity: 1, batches: [{ id: 'regression-adult', quantity: 1, entryDate: '2026-01-01', lifeStage: 'adult' as const, reproductiveState: 'unknown' as const, stateUpdatedAt: '2026-01-01T00:00:00.000Z' }] } }];
    const beforeResult = evaluateTankCompatibility({ scope: 'species_only', existingSpecies: existing, candidateSpecies: species, candidateLifeStage: 'fry', evidenceProvider: beforeProvider });
    const afterResult = evaluateTankCompatibility({ scope: 'species_only', existingSpecies: existing, candidateSpecies: species, candidateLifeStage: 'fry', evidenceProvider: afterProvider });
    const before = decisionSignature(beforeResult);
    const after = decisionSignature(afterResult);
    const scenario = 'same_species_adult_to_fry';
    evaluatedScenarios += 1;
    regressionRows.push([scenario, species.id, species.id, before, after]);
    if (!decisionsEqual(before, after)) changes.push({ scenario, species: [species.id, species.id], before, after });
  }
  return {
    kind,
    targetKey,
    baselineVersion,
    authoritySequence,
    engineVersion: COMPATIBILITY_REGRESSION_ENGINE_VERSION,
    catalogFingerprint: catalogFingerprintValue,
    regressionDigest: stableHash(regressionRows),
    evaluatedScenarios,
    changedScenarios: changes.length,
    changes: changes.slice(0, 120),
    generatedAt: new Date().toISOString(),
  };
};

export const buildProfileRevisionRegression = (input: {
  authority: ReviewedCompatibilityAuthority;
  fish: Fish[];
  authoritySequence: number;
  catalogKey: string;
  baselineVersion: number;
  behaviorTraits: string[];
  minimumGroupSize?: number | null;
  predationTargets: string[];
  confidence: ReviewedCompatibilityProfileDto['confidence'];
  requiredFacts: ReviewedCompatibilityProfileDto['requiredFacts'];
  stockingGuidance?: ReviewedCompatibilityProfileDto['stockingGuidance'];
  stageRiskRules: CompatibilityStageRiskRuleInput[];
  sourceKeys: string[];
}) => {
  const current = input.authority.profiles.find(profile => profile.catalogKey === input.catalogKey);
  if (!current) throw new ApiError(409, 'MIGRATION_REJECTED', 'Regression 找不到 reviewed Profile baseline。');
  const citations = citationsForSourceKeys(input.authority, input.sourceKeys);
  const stageRiskRules = input.stageRiskRules.map(rule => ({
    ruleKey: rule.ruleKey, youngerStages: [...rule.youngerStages], olderStages: [...rule.olderStages], verdict: rule.verdict,
    riskType: rule.riskType, reason: rule.reason, mitigation: [...rule.mitigation], basis: rule.basis, confidence: rule.confidence,
    reviewStatus: 'reviewed' as const, citations: citationsForSourceKeys(input.authority, rule.citations.map(source => source.sourceKey)),
  }));
  const afterAuthority: ReviewedCompatibilityAuthority = {
    ...input.authority,
    profiles: input.authority.profiles.map(profile => profile.catalogKey === input.catalogKey ? {
      ...profile,
      behaviorTraits: [...input.behaviorTraits],
      minimumGroupSize: input.minimumGroupSize ?? undefined,
      predationTargets: [...input.predationTargets],
      confidence: input.confidence,
      citations,
      requiredFacts: [...input.requiredFacts],
      ...(input.stockingGuidance ? { stockingGuidance: { ...input.stockingGuidance, constraints: [...input.stockingGuidance.constraints], evidenceIds: [...input.stockingGuidance.evidenceIds] } } : { stockingGuidance: undefined }),
      stageRiskRules,
      version: profile.version + 1,
    } : profile),
  };
  const target = input.fish.find(item => item.id === input.catalogKey);
  if (!target) throw new ApiError(409, 'MIGRATION_REJECTED', 'Regression 找不到对应的 Published Product species。');
  const pairs = input.fish.filter(item => item.id !== target.id).map(item => [target, item] as [Fish, Fish]);
  return runRegression('profile', input.catalogKey, input.baselineVersion, input.authoritySequence, catalogFingerprint(input.fish), pairs,
    createAuthorityEvidenceProvider(input.authority, `reviewed-db-seq-${input.authoritySequence}`),
    createAuthorityEvidenceProvider(afterAuthority, `draft-profile-seq-${input.authoritySequence}`),
    [target]);
};
export const buildPairRuleRevisionRegression = (input: {
  authority: ReviewedCompatibilityAuthority;
  fish: Fish[];
  authoritySequence: number;
  catalogKeys: [string, string];
  baselineVersion: number;
  verdict: ReviewedCompatibilityPairRuleDto['verdict'];
  riskType: string;
  reason: string;
  mitigation: string[];
  basis: ReviewedCompatibilityPairRuleDto['basis'];
  confidence: ReviewedCompatibilityPairRuleDto['confidence'];
  sourceKeys: string[];
}) => {
  const normalizedKey = pairKey(...input.catalogKeys);
  const current = input.authority.pairRules.find(rule => pairKey(...rule.catalogKeys) === normalizedKey);
  if (!current) throw new ApiError(409, 'MIGRATION_REJECTED', 'Regression 找不到 reviewed Pair Rule baseline。');
  const citations = citationsForSourceKeys(input.authority, input.sourceKeys);
  const afterAuthority: ReviewedCompatibilityAuthority = {
    ...input.authority,
    pairRules: input.authority.pairRules.map(rule => pairKey(...rule.catalogKeys) === normalizedKey ? {
      ...rule,
      verdict: input.verdict,
      riskType: input.riskType,
      reason: input.reason,
      mitigation: [...input.mitigation],
      basis: input.basis,
      confidence: input.confidence,
      citations,
      version: rule.version + 1,
    } : rule),
  };
  const left = input.fish.find(item => item.id === input.catalogKeys[0]);
  const right = input.fish.find(item => item.id === input.catalogKeys[1]);
  if (!left || !right) throw new ApiError(409, 'MIGRATION_REJECTED', 'Regression 找不到 Pair Rule 对应的 Published Product species。');
  return runRegression('pair_rule', normalizedKey, input.baselineVersion, input.authoritySequence, catalogFingerprint(input.fish), [[left, right]],
    createAuthorityEvidenceProvider(input.authority, `reviewed-db-seq-${input.authoritySequence}`),
    createAuthorityEvidenceProvider(afterAuthority, `draft-pair-seq-${input.authoritySequence}`));
};

export const loadStableCompatibilityRegressionContext = async (client: SupabaseClient) => {
  const beforeSequence = await loadCompatibilityAuthoritySequence(client);
  const [authority, fish] = await Promise.all([
    loadReviewedCompatibilityAuthority(client),
    loadPublishedCompatibilityFish(client),
  ]);
  const afterSequence = await loadCompatibilityAuthoritySequence(client);
  if (beforeSequence !== afterSequence) {
    throw new ApiError(409, 'VERSION_CONFLICT', 'Compatibility authority 在 regression 计算期间发生变化，请重新提交审核。');
  }
  return { authority, fish, authoritySequence: afterSequence };
};

export const isCompatibilityRegressionReportFresh = (
  stored: Partial<CompatibilityRegressionReport> | null | undefined,
  fresh: CompatibilityRegressionReport,
) => Boolean(stored
  && stored.kind === fresh.kind
  && stored.targetKey === fresh.targetKey
  && stored.baselineVersion === fresh.baselineVersion
  && stored.authoritySequence === fresh.authoritySequence
  && stored.engineVersion === fresh.engineVersion
  && stored.catalogFingerprint === fresh.catalogFingerprint
  && stored.regressionDigest === fresh.regressionDigest
  && stored.evaluatedScenarios === fresh.evaluatedScenarios
  && stored.changedScenarios === fresh.changedScenarios);
