import { Router } from 'express';
import {
  careArticleListQuerySchema,
  catalogKeySchema,
  speciesListQuerySchema,
  supportedLocaleSchema,
} from '../../../../packages/contracts/src/index';
import { loadReviewedCompatibilityAuthority } from '../compatibility-authority';
import { mapCareArticleDetail, mapCareArticleSummary, mapSpeciesDetail, mapSpeciesSummary, withLiveReviewedCompatibilityProfile, projectRuntimeSpeciesContent, projectRuntimeCareContent } from '../content-mappers';
import { getLocalizedPublication, type PublicationSnapshotPayload } from '../content-publications';
import type { ReviewedCompatibilityProfileDto } from '../../../../packages/contracts/src/compatibility-runtime';
import { ApiError, asyncRoute, sendData } from '../http';
import { getPublicSupabase } from '../supabase';
// Shared Git-pinned source/reference projection. No Supabase write; never a T2 authority.
import { fishData } from '../../../../src/data/fishData';
import { getCompatibilitySpeciesOverview } from '../../../../src/services/compatibility/compatibility-species-overview.service';
import { buildBeginnerSpeciesSummary } from '../../../../src/modules/knowledge/speciesBeginnerSummary';
import { buildSpeciesKnowledgeProfile } from '../../../../src/modules/knowledge/speciesKnowledge';
import { getAtlasHouseholdCareReferences } from '../../../../src/data/householdCareFieldReferences';
import { HOUSEHOLD_CARE_FIELDS, HOUSEHOLD_CARE_FACTS_VERSION, normalizeHouseholdCareFact } from '../../../../src/data/householdCareFieldNormalization';


const decodeCursor = (cursor?: string) => {
  if (!cursor) return 0;
  try {
    const value = Number(Buffer.from(cursor, 'base64url').toString('utf8'));
    if (!Number.isInteger(value) || value < 0) throw new Error('invalid cursor');
    return value;
  } catch {
    throw new ApiError(400, 'VALIDATION_ERROR', '分页位置无效。');
  }
};

const encodeCursor = (offset: number) => Buffer.from(String(offset), 'utf8').toString('base64url');

type PublicationRow = { catalog_key: string; snapshot: PublicationSnapshotPayload };

const toSpeciesSummary = (detail: any) => ({
  id: detail.id,
  catalogKey: detail.catalogKey,
  name: detail.name,
  scientificName: detail.scientificName,
  category: detail.category,
  difficulty: detail.difficulty,
  waterTemperatureText: detail.waterTemperatureText,
  phLevelText: detail.phLevelText,
  temperament: detail.temperament,
  sizeClass: detail.sizeClass,
  thumbnail: detail.thumbnail,
  updatedAt: detail.updatedAt,
  localization: detail.localization,
});

const toCareSummary = (detail: any) => ({
  id: detail.id,
  catalogKey: detail.catalogKey,
  title: detail.title,
  category: detail.category,
  urgency: detail.urgency,
  summary: detail.summary,
  keywords: detail.keywords,
  image: detail.image,
  updatedAt: detail.updatedAt,
  localization: detail.localization,
});

const normalizedIncludes = (value: unknown, query: string) => (
  String(value || '').toLocaleLowerCase().includes(query.toLocaleLowerCase())
);

const isPublicationStoreNotMigrated = (error: any) => (
  ['42P01', 'PGRST205'].includes(String(error?.code || ''))
  || /content_publications/i.test(String(error?.message || '')) && /not found|does not exist|schema cache/i.test(String(error?.message || ''))
);

const loadPublications = async (type: 'species' | 'care') => {
  const client = getPublicSupabase();
  const { data, error } = await client
    .from('content_publications')
    .select('catalog_key,snapshot')
    .eq('resource_type', type)
    .order('catalog_key');
  if (error && isPublicationStoreNotMigrated(error)) return [];
  if (error) throw new ApiError(503, 'DEPENDENCY_UNAVAILABLE', '已发布内容快照暂时无法加载。');
  return (data || []) as PublicationRow[];
};

const loadPublicationByCatalogKey = async (type: 'species' | 'care', catalogKey: string) => {
  const client = getPublicSupabase();
  const { data, error } = await client
    .from('content_publications')
    .select('snapshot')
    .eq('resource_type', type)
    .eq('catalog_key', catalogKey)
    .maybeSingle();
  if (error && isPublicationStoreNotMigrated(error)) return null;
  if (error) throw new ApiError(503, 'DEPENDENCY_UNAVAILABLE', '已发布内容快照暂时无法加载。');
  return data?.snapshot as PublicationSnapshotPayload | undefined;
};

export const contentRouter = Router();

// Public atlas data, NOT a compatibility or stocking decision API.
// All rows come from the same immutable source resolver and normalizer used
// by the encyclopedia. No new crawler, reviewer, or database schema.
const householdFish = fishData.filter(fish =>
  ['灯科鱼', '鱼类', '鲶鱼/异型', '慈鲷/斗鱼'].includes(fish.category)
);
const publicCareSourceRow = (fish: (typeof householdFish)[number]) => {
  const overview = getCompatibilitySpeciesOverview(fish);
  const selected = getAtlasHouseholdCareReferences({
    id: fish.id, scientificName: fish.scientificName || '',
  }, overview.identityHeld);
  const beginnerTank = buildBeginnerSpeciesSummary(fish).facts.find(item => item.label === '至少多大鱼缸');
  const tankNumber = beginnerTank?.verified ? beginnerTank.value.match(/\d+(?:\.\d+)?/) : null;
  const adultEvidence = buildSpeciesKnowledgeProfile(fish).knowledge.spaceAndGrowth;
  const adult = adultEvidence?.evidence.reviewStatus === 'reviewed' ? adultEvidence.adultLengthCm : null;
  const verified: Partial<Record<(typeof HOUSEHOLD_CARE_FIELDS)[number], string>> = {
    temperature: overview.reviewedRanges.temperature
      ? `${overview.reviewedRanges.temperature.min}–${overview.reviewedRanges.temperature.max}℃` : undefined,
    ph: overview.reviewedRanges.ph
      ? `pH ${overview.reviewedRanges.ph.min}–${overview.reviewedRanges.ph.max}` : undefined,
    gh: overview.reviewedRanges.gh
      ? `${overview.reviewedRanges.gh.min}–${overview.reviewedRanges.gh.max} dGH` : undefined,
    tank_size: tankNumber ? `≥${tankNumber[0]}L` : undefined,
    adult_size: adult?.max
      ? `${adult.min ? `${adult.min}–` : ''}${adult.max} cm` : undefined,
  };
  const fields = Object.fromEntries(HOUSEHOLD_CARE_FIELDS.map(field => {
    const ref = selected.findReference(field);
    const sourceFact = normalizeHouseholdCareFact(field, ref?.value);
    const reviewedValue = verified[field] || null;
    const status = reviewedValue ? 'reviewed' : ref ? 'source_reference' : 'pending';
    return [field, {
      status,
      availability: reviewedValue ? 'specific_value' : sourceFact.availability,
      display: reviewedValue || sourceFact.display,
      reviewedValue,
      sourceFact: {
        ...sourceFact, // source-only flag remains false EVEN when reviewed wins
        sourceScope: ref?.scope ?? 'none',
        sourceUrl: ref?.url ?? null,
        publisher: ref?.publisher ?? null,
        sharedNote: ref?.sharedNote ?? null,
      },
    }];
  }));
  return {
    speciesId: fish.id, name: fish.name, scientificName: fish.scientificName,
    identityHeld: overview.identityHeld,
    fields,
  };
};
contentRouter.get('/household-care-facts', asyncRoute(async (request, response) => {
  const requested = typeof request.query.speciesId === 'string' ? request.query.speciesId : '';
  if (requested && !/^sp_\d{4,}$/.test(requested))
    throw new ApiError(400, 'VALIDATION_ERROR', '物种编号无效。');
  const fish = requested
    ? householdFish.filter(item => item.id === requested)
    : householdFish;
  if (requested && fish.length === 0)
    throw new ApiError(404, 'NOT_FOUND', '未找到该家庭淡水鱼图鉴记录。');
  const items = fish.map(publicCareSourceRow);
  const availability = { specific_value: 0, advice_only: 0, missing: 0 };
  const statusCounts = { reviewed: 0, source_reference: 0, pending: 0 };
  for (const item of items) for (const value of Object.values(item.fields)) {
    const field = value as { availability: keyof typeof availability; status: keyof typeof statusCounts };
    availability[field.availability]++;
    statusCounts[field.status]++;
  }
  response.setHeader('Cache-Control', 'public, max-age=0, s-maxage=300, stale-while-revalidate=300');
  return sendData(request, response, {
    version: HOUSEHOLD_CARE_FACTS_VERSION,
    authority: 'attributed_source_reference_not_reviewed',
    noCompatibilityPromotion: true,
    allExistingHouseholdFish: householdFish.length,
    availability,
    statusCounts,
    items,
  });
}));

// Restore existing attributed source-reference contracts from 1c2f8410.
// These display-only routes never authorize stocking or compatibility decisions.
contentRouter.get('/species-identity-references', asyncRoute(async (request, response) => {
  const client = getPublicSupabase();
  const { data, error } = await client.from('species_identity_references')
    .select('catalog_key,name,scientific_name,category,gbif_usage_key,source_url,source_publisher,source_license,identity_evidence_status,catalog_identity_review_status,household_care_review_status,compatibility_readiness,source_version,reviewed_temperature_min_c,reviewed_temperature_max_c,reviewed_temperature_source_url,reviewed_temperature_source_license,reviewed_temperature_confidence,reviewed_ph_min,reviewed_ph_max,reviewed_ph_source_url,reviewed_ph_source_license,reviewed_ph_confidence')    .order('catalog_key')
    .limit(50);
  if (error) throw new ApiError(503, 'DEPENDENCY_UNAVAILABLE', '物种身份参考暂时无法加载。');
  const items = (data || []).filter(row => {
    const sourceOnly = row.identity_evidence_status === 'taxonomy_source_exact_not_catalog_identity_review'
      && row.catalog_identity_review_status === 'not_reviewed';
    const identityPublished = row.identity_evidence_status === 'taxonomy_source_exact_catalog_identity_reviewed'
      && row.catalog_identity_review_status === 'reviewed';
    return /^sp_[0-9]{4,}$/.test(row.catalog_key)
      && (sourceOnly || identityPublished)
      && row.household_care_review_status === 'not_reviewed'
      && row.compatibility_readiness === 'insufficient_data'
      && typeof row.source_url === 'string'
      && /^https:\/\/www\.gbif\.org\/species\/[0-9]+$/.test(row.source_url);
  }).map(row => {
    const minC = row.reviewed_temperature_min_c === null ? NaN : Number(row.reviewed_temperature_min_c);
    const maxC = row.reviewed_temperature_max_c === null ? NaN : Number(row.reviewed_temperature_max_c);
    const officialFishBaseUrl = 'https://www.fishbase.se/summary/'
      + String(row.scientific_name).replace(/ /g, '-') + '.html';
    const reviewedTemperature = row.catalog_identity_review_status === 'reviewed'
      && Number.isFinite(minC) && Number.isFinite(maxC)
      && minC >= 15 && maxC <= 35 && minC <= maxC
      && row.reviewed_temperature_confidence === 'medium'
      && row.reviewed_temperature_source_url === officialFishBaseUrl
      && row.reviewed_temperature_source_license === 'CC BY-NC 4.0 · noncommercial only'
      ? {
          minC, maxC,
          sourceUrl: officialFishBaseUrl,
          sourcePublisher: 'FishBase' as const,
          sourceLicense: 'CC BY-NC 4.0' as const,
          confidence: 'medium' as const,
        }
      : null;
    const phMin = row.reviewed_ph_min === null ? NaN : Number(row.reviewed_ph_min);
    const phMax = row.reviewed_ph_max === null ? NaN : Number(row.reviewed_ph_max);
    const reviewedPh = row.catalog_identity_review_status === 'reviewed'
      && Number.isFinite(phMin) && Number.isFinite(phMax)
      && phMin >= 3 && phMax <= 9 && phMin <= phMax
      && row.reviewed_ph_confidence === 'medium'
      && row.reviewed_ph_source_url === officialFishBaseUrl
      && row.reviewed_ph_source_license === 'CC BY-NC 4.0 · noncommercial only'
      ? {
          min: phMin, max: phMax,
          sourceUrl: officialFishBaseUrl,
          sourcePublisher: 'FishBase' as const,
          sourceLicense: 'CC BY-NC 4.0' as const,
          confidence: 'medium' as const,
        }
      : null;
    return {
      catalogKey: row.catalog_key,
      name: row.name,
      scientificName: row.scientific_name,
      category: row.category,
      gbifUsageKey: row.gbif_usage_key,
      sourceUrl: row.source_url,
      sourcePublisher: row.source_publisher,
      sourceLicense: row.source_license,
      sourceVersion: row.source_version,
      identityEvidenceStatus: row.identity_evidence_status as
        | 'taxonomy_source_exact_not_catalog_identity_review'
        | 'taxonomy_source_exact_catalog_identity_reviewed',
      catalogIdentityReviewStatus: row.catalog_identity_review_status as 'not_reviewed' | 'reviewed',
      identityOnlyPublished: row.catalog_identity_review_status === 'reviewed',
      reviewedTemperature,
      reviewedPh,
      householdCareReviewStatus: 'not_reviewed' as const,
      compatibilityReadiness: 'insufficient_data' as const,
      canAddToTank: false as const,
      canRecommendCompatibility: false as const,
    };
  });
  response.setHeader('Cache-Control', 'public, max-age=0, s-maxage=120');
  return sendData(request, response, { items, count: items.length });
}));

contentRouter.get('/species-household-source-references', asyncRoute(async (request, response) => {
  const parsed = catalogKeySchema.safeParse(request.query.catalogKey);
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', '物种编号无效。');

  const { data, error } = await getPublicSupabase()
    .from('species_household_source_references')
    .select('catalog_key,field_key,reference_value,source_grade,independent_science_approved,eligible_for_compatibility,source_url,source_page_sha256,source_publisher,source_license')
    .eq('catalog_key', parsed.data)
    .order('field_key')
    .limit(12);
  if (error) throw new ApiError(503, 'DEPENDENCY_UNAVAILABLE', '家庭养护来源参考暂不可读取。');

  const items = (data || []).filter(row => (
    row.catalog_key === parsed.data
    && row.independent_science_approved === false
    && row.eligible_for_compatibility === false
    && ['temperature', 'ph', 'gh', 'adult_size', 'tank_size', 'social_behavior', 'profile_behavior_summary', 'variety_base_temperature_ph', 'variety_base_gh', 'fishbase_length_context', 'variety_base_temperature_ph_gh'].includes(row.field_key)
    && (
      (row.source_license === 'CC-BY-4.0' && [
        'professional_reference_unapproved',
        'structured_dataset_reference_unapproved',
        'publisher_group_and_temperament_suggestion_unapproved',
      ].includes(row.source_grade))
      || (
        row.source_license === 'CC-BY-NC-4.0'
        && row.source_grade === 'fishbase_noncommercial_reported_max_length_reference'
        && row.source_publisher === 'FishBase'
        && row.field_key === 'adult_size'
        && /^https:\/\/www\.fishbase\.se\/summary\/[A-Za-z-]+\.html$/.test(row.source_url)
        && ['SL', 'TL'].includes(row.reference_value?.lengthType)
      )
      || (
        row.source_license === 'AQUAGUIDE_ORIGINAL_RECORD'
        && row.source_publisher === 'AquaGuide 已收录档案'
        && row.source_grade === 'existing_reviewed_profile_behavior_summary'
        && row.field_key === 'profile_behavior_summary'
        && row.source_page_sha256 === null
        && row.reference_value?.sourceScope === 'reviewed_aquaguide_profile_related_sources_not_field_excerpt'
        && Array.isArray(row.reference_value?.behaviorTraits)
        && row.reference_value.behaviorTraits.length > 0
        && row.reference_value.behaviorTraits.length <= 12
        && row.reference_value.behaviorTraits.every((trait: unknown) => typeof trait === 'string' && /^[a-z_]{2,70}$/.test(trait))
      )
      || (
        row.source_license === 'CC-BY-4.0'
        && row.source_grade === 'variety_base_temperature_ph_reference_only'
        && row.field_key === 'variety_base_temperature_ph'
        && row.source_publisher === 'TankmateChecker'
        && /^https:\/\/tankmatechecker\.com\/fish\/[a-z0-9-]+\/$/.test(row.source_url)
        && row.reference_value?.sourceScope === 'base_species_only_not_cultivar_specific'
        && row.reference_value?.notDirectVarietyEvidence === true
        && /^sp_[0-9]{4,}$/.test(row.reference_value?.baseCatalogKey)
      )
      || (
        row.source_license === 'CC-BY-4.0'
        && row.source_grade === 'variety_base_gh_reference_only'
        && row.field_key === 'variety_base_gh'
        && row.source_publisher === 'AquaCompat'
        && row.source_url === 'https://aquacompat.com/data-files/aquarium-species-traits.csv'
        && row.reference_value?.sourceScope === 'base_species_only_not_cultivar_specific'
        && row.reference_value?.notDirectVarietyEvidence === true
        && row.reference_value?.unit === 'dGH'
        && /^sp_[0-9]{4,}$/.test(row.reference_value?.baseCatalogKey)
      )
      || (
        row.source_license === 'CC-BY-4.0'
        && row.source_grade === 'tmc_original_base_water_reference_only'
        && row.field_key === 'variety_base_temperature_ph'
        && row.source_publisher === 'TankmateChecker'
        && /^https:\/\/tankmatechecker\.com\/fish\/[a-z0-9-]+\/$/.test(row.source_url)
        && row.reference_value?.sourceScope === 'base_species_only_not_cultivar_specific'
        && row.reference_value?.notDirectVarietyEvidence === true
        && typeof row.reference_value?.baseScientificName === 'string'
        && /^[A-Z][a-z]+ [a-z]+$/.test(row.reference_value.baseScientificName)
        && ['baseTemperatureMinC', 'baseTemperatureMaxC', 'basePhMin', 'basePhMax']
          .every(field => typeof row.reference_value?.[field] === 'number'
            && Number.isFinite(row.reference_value[field]))
        && row.reference_value.baseTemperatureMinC <= row.reference_value.baseTemperatureMaxC
        && row.reference_value.basePhMin <= row.reference_value.basePhMax
      )
      || (
        row.source_license === 'CC-BY-NC-4.0'
        && row.source_grade === 'fishbase_length_with_sex_reference_noncommercial'
        && row.field_key === 'fishbase_length_context'
        && row.source_publisher === 'FishBase'
        && /^https:\/\/www\.fishbase\.se\/summary\/[0-9]+$/.test(row.source_url)
        && ['SL', 'TL'].includes(row.reference_value?.lengthType)
        && ['exact_species_record', 'base_species_only_not_cultivar_specific']
          .includes(row.reference_value?.sourceScope)
        && typeof row.reference_value?.baseScientificName === 'string'
        && /^[A-Z][a-z]+ [a-z]+$/.test(row.reference_value.baseScientificName)
        && typeof row.reference_value?.reportedMaximumMaleUnsexedCm === 'number'
        && row.reference_value.reportedMaximumMaleUnsexedCm > 0
        && row.reference_value.reportedMaximumMaleUnsexedCm <= 200
        && (
          row.reference_value.reportedMaximumFemaleCm == null
          || (typeof row.reference_value.reportedMaximumFemaleCm === 'number'
            && row.reference_value.reportedMaximumFemaleCm > 0
            && row.reference_value.reportedMaximumFemaleCm <= 200)
        )
        && row.reference_value?.notDirectVarietyEvidence
          === (row.reference_value?.sourceScope === 'base_species_only_not_cultivar_specific')
      )
      || (
        row.source_license === 'FACTS_ONLY_ATTRIBUTED_NO_LICENSE_CLAIM'
        && row.source_grade === 'publisher_base_water_reference_source_only'
        && row.field_key === 'variety_base_temperature_ph_gh'
        && row.reference_value?.sourceScope === 'base_species_only_not_cultivar_specific'
        && row.reference_value?.notDirectVarietyEvidence === true
        && row.reference_value?.sourceFactsOnly === true
        && row.reference_value?.unit === 'dGH'
        && (
          (row.source_publisher === 'Tetra Fishkeeper'
            && row.source_url === 'https://blog.tetra.net/en-en/firehead-tetra-hemigrammus-bleheri/'
            && row.reference_value?.baseScientificName === 'Hemigrammus bleheri')
          || (row.source_publisher === 'Seriously Fish'
            && row.source_url === 'https://www.seriouslyfish.com/species/poecilia-latipinna/'
            && row.reference_value?.baseScientificName === 'Poecilia latipinna')
        )
        && ['baseTemperatureMinC', 'baseTemperatureMaxC', 'basePhMin', 'basePhMax', 'baseGhMin', 'baseGhMax']
          .every(field => typeof row.reference_value?.[field] === 'number'
            && Number.isFinite(row.reference_value[field]))
        && row.reference_value.baseTemperatureMinC >= 5
        && row.reference_value.baseTemperatureMaxC <= 38
        && row.reference_value.baseTemperatureMinC <= row.reference_value.baseTemperatureMaxC
        && row.reference_value.basePhMin >= 4
        && row.reference_value.basePhMax <= 10
        && row.reference_value.basePhMin <= row.reference_value.basePhMax
        && row.reference_value.baseGhMin >= 0
        && row.reference_value.baseGhMax <= 50
        && row.reference_value.baseGhMin <= row.reference_value.baseGhMax
      )
    )
    && typeof row.source_url === 'string'
    && /^https:\/\//.test(row.source_url)
    && (
      row.source_grade === 'existing_reviewed_profile_behavior_summary'
      || (typeof row.source_page_sha256 === 'string' && /^[a-f0-9]{64}$/.test(row.source_page_sha256))
    )
    && row.reference_value !== null
    && typeof row.reference_value === 'object'
    && !Array.isArray(row.reference_value)
  ));
  response.setHeader('Cache-Control', 'public, max-age=0, s-maxage=120');
  return sendData(request, response, { items, count: items.length });
}));

contentRouter.get('/compatibility-bootstrap', asyncRoute(async (request, response) => {
  const authority = await loadReviewedCompatibilityAuthority(getPublicSupabase());
  response.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60, stale-while-revalidate=300');
  return sendData(request, response, authority);
}));

contentRouter.get('/content-bootstrap', asyncRoute(async (request, response) => {
  const localeParsed = supportedLocaleSchema.safeParse(request.query.locale || 'zh-CN');
  if (!localeParsed.success) throw new ApiError(400, 'VALIDATION_ERROR', '语言参数无效。');
  const locale = localeParsed.data;
  const runtimeView = request.query.view === 'runtime';
  const client = getPublicSupabase();

  const [speciesPublications, carePublications, legacySpeciesResult, legacyCareResult, reviewedAuthority] = await Promise.all([
    loadPublications('species'),
    loadPublications('care'),
    client
      .from('species')
      .select('*,species_translations(*),species_feeding_profiles(*,species_feeding_profile_translations(*)),species_assets(*)')
      .eq('status', 'published')
      .is('deleted_at', null)
      .order('catalog_key'),
    client
      .from('care_articles')
      .select('*,care_article_translations(*),care_article_steps(*,care_article_step_translations(*)),care_article_assets(*),care_article_reference_links(*,evidence_sources(*))')
      .eq('status', 'published')
      .is('deleted_at', null)
      .order('catalog_key'),
    // The compact catalog does not consume embedded compatibility profiles.
    // Its independent compatibility-bootstrap still applies the reviewed authority.
    runtimeView ? Promise.resolve(null) : loadReviewedCompatibilityAuthority(client).catch(() => null),
  ]);

  if (legacySpeciesResult.error) throw new ApiError(503, 'DEPENDENCY_UNAVAILABLE', '物种内容暂时无法加载。');
  if (legacyCareResult.error) throw new ApiError(503, 'DEPENDENCY_UNAVAILABLE', '养护内容暂时无法加载。');

  const reviewedByKey = new Map<string, ReviewedCompatibilityProfileDto>(
    (reviewedAuthority?.profiles || []).map(profile => [profile.catalogKey, profile]),
  );
  const speciesPublicationKeys = new Set(speciesPublications.map(row => row.catalog_key));
  const carePublicationKeys = new Set(carePublications.map(row => row.catalog_key));
  const species = [
    ...speciesPublications.map(row => getLocalizedPublication<any>(row.snapshot, locale)).filter(Boolean),
    ...(legacySpeciesResult.data || [])
      .filter(row => !speciesPublicationKeys.has(row.catalog_key))
      .map(row => mapSpeciesDetail(row, locale)),
  ].map(detail => withLiveReviewedCompatibilityProfile(detail, reviewedByKey.get(detail.catalogKey)))
    .sort((left, right) => left.catalogKey.localeCompare(right.catalogKey));
  const careArticles = [
    ...carePublications.map(row => getLocalizedPublication<any>(row.snapshot, locale)).filter(Boolean),
    ...(legacyCareResult.data || [])
      .filter(row => !carePublicationKeys.has(row.catalog_key))
      .map(row => mapCareArticleDetail(row, locale)),
  ].sort((left, right) => left.catalogKey.localeCompare(right.catalogKey));

  response.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60, stale-while-revalidate=300');
  return sendData(request, response, {
    species: runtimeView ? species.map(projectRuntimeSpeciesContent) : species,
    careArticles: runtimeView ? careArticles.map(projectRuntimeCareContent) : careArticles,
    authority: speciesPublications.length + carePublications.length > 0 ? 'publication-snapshot' : 'legacy-published',
    publicationCounts: { species: speciesPublications.length, care: carePublications.length },
  });
}));

contentRouter.get('/species', asyncRoute(async (request, response) => {
  const parsed = speciesListQuerySchema.safeParse(request.query);
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', '物种筛选条件无效。', parsed.error.flatten());
  const { limit, cursor, category, query, locale } = parsed.data;
  const offset = decodeCursor(cursor);
  const client = getPublicSupabase();

  const [{ data: legacyData, error: legacyError }, publications] = await Promise.all([
    client
      .from('species')
      .select('id,catalog_key,name,scientific_name,category,difficulty,water_temperature_text,ph_level_text,temperament,size_class,updated_at,species_assets(*),species_translations(*)')
      .eq('status', 'published')
      .is('deleted_at', null)
      .order('catalog_key'),
    loadPublications('species'),
  ]);
  if (legacyError) throw new ApiError(503, 'DEPENDENCY_UNAVAILABLE', '物种内容暂时无法加载。');

  const publicationKeys = new Set(publications.map(row => row.catalog_key));
  const publicationItems = publications
    .map(row => getLocalizedPublication<any>(row.snapshot, locale))
    .filter(Boolean)
    .map(toSpeciesSummary);
  const legacyItems = (legacyData || [])
    .filter(row => !publicationKeys.has(row.catalog_key))
    .map(row => mapSpeciesSummary(row, locale));

  const filtered = [...publicationItems, ...legacyItems]
    .filter(item => !category || item.category === category)
    .filter(item => !query || normalizedIncludes(`${item.name} ${item.scientificName} ${item.catalogKey}`, query))
    .sort((left, right) => left.catalogKey.localeCompare(right.catalogKey));
  const page = filtered.slice(offset, offset + limit + 1);
  const hasMore = page.length > limit;
  return sendData(request, response, {
    items: page.slice(0, limit),
    ...(hasMore ? { nextCursor: encodeCursor(offset + limit) } : {}),
  });
}));

contentRouter.get('/species/:catalogKey', asyncRoute(async (request, response) => {
  const parsed = catalogKeySchema.safeParse(request.params.catalogKey);
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', '物种标识无效。');
  const localeParsed = supportedLocaleSchema.safeParse(request.query.locale || 'zh-CN');
  if (!localeParsed.success) throw new ApiError(400, 'VALIDATION_ERROR', '语言参数无效。');
  const client = getPublicSupabase();

  const [publication, reviewedAuthority] = await Promise.all([
    loadPublicationByCatalogKey('species', parsed.data),
    loadReviewedCompatibilityAuthority(client).catch(() => null),
  ]);
  const reviewedProfile = reviewedAuthority?.profiles.find(profile => profile.catalogKey === parsed.data);
  if (publication) {
    const detail = getLocalizedPublication<any>(publication, localeParsed.data);
    if (detail) return sendData(request, response, withLiveReviewedCompatibilityProfile(detail, reviewedProfile));
  }

  const { data, error } = await client
    .from('species')
    .select('*,species_translations(*),species_feeding_profiles(*,species_feeding_profile_translations(*)),species_assets(*),species_compatibility_profiles(*,species_compatibility_profile_sources(*,evidence_sources(*)))')
    .eq('catalog_key', parsed.data)
    .eq('status', 'published')
    .is('deleted_at', null)
    .maybeSingle();
  if (error) throw new ApiError(503, 'DEPENDENCY_UNAVAILABLE', '物种详情暂时无法加载。');
  if (!data) throw new ApiError(404, 'NOT_FOUND', '没有找到这个物种。');
  return sendData(request, response, withLiveReviewedCompatibilityProfile(mapSpeciesDetail(data, localeParsed.data), reviewedProfile));
}));

contentRouter.get('/care-articles', asyncRoute(async (request, response) => {
  const parsed = careArticleListQuerySchema.safeParse(request.query);
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', '养护筛选条件无效。', parsed.error.flatten());
  const { limit, cursor, category, urgency, query, locale } = parsed.data;
  const offset = decodeCursor(cursor);
  const client = getPublicSupabase();

  const [{ data: legacyData, error: legacyError }, publications] = await Promise.all([
    client
      .from('care_articles')
      .select('id,catalog_key,title,category,urgency,summary,keywords,updated_at,care_article_assets(*),care_article_translations(*)')
      .eq('status', 'published')
      .is('deleted_at', null)
      .order('catalog_key'),
    loadPublications('care'),
  ]);
  if (legacyError) throw new ApiError(503, 'DEPENDENCY_UNAVAILABLE', '养护内容暂时无法加载。');

  const publicationKeys = new Set(publications.map(row => row.catalog_key));
  const publicationItems = publications
    .map(row => getLocalizedPublication<any>(row.snapshot, locale))
    .filter(Boolean)
    .map(toCareSummary);
  const legacyItems = (legacyData || [])
    .filter(row => !publicationKeys.has(row.catalog_key))
    .map(row => mapCareArticleSummary(row, locale));

  const filtered = [...publicationItems, ...legacyItems]
    .filter(item => !category || item.category === category)
    .filter(item => !urgency || item.urgency === urgency)
    .filter(item => !query || normalizedIncludes(`${item.title} ${item.summary} ${item.catalogKey}`, query))
    .sort((left, right) => left.catalogKey.localeCompare(right.catalogKey));
  const page = filtered.slice(offset, offset + limit + 1);
  const hasMore = page.length > limit;
  return sendData(request, response, {
    items: page.slice(0, limit),
    ...(hasMore ? { nextCursor: encodeCursor(offset + limit) } : {}),
  });
}));

contentRouter.get('/care-articles/:catalogKey', asyncRoute(async (request, response) => {
  const parsed = catalogKeySchema.safeParse(request.params.catalogKey);
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', '文章标识无效。');
  const localeParsed = supportedLocaleSchema.safeParse(request.query.locale || 'zh-CN');
  if (!localeParsed.success) throw new ApiError(400, 'VALIDATION_ERROR', '语言参数无效。');
  const client = getPublicSupabase();

  const publication = await loadPublicationByCatalogKey('care', parsed.data);
  if (publication) {
    const detail = getLocalizedPublication<any>(publication, localeParsed.data);
    if (detail) return sendData(request, response, detail);
  }

  const { data, error } = await client
    .from('care_articles')
    .select('*,care_article_translations(*),care_article_steps(*,care_article_step_translations(*)),care_article_assets(*),care_article_reference_links(*,evidence_sources(*))')
    .eq('catalog_key', parsed.data)
    .eq('status', 'published')
    .is('deleted_at', null)
    .maybeSingle();
  if (error) throw new ApiError(503, 'DEPENDENCY_UNAVAILABLE', '养护详情暂时无法加载。');
  if (!data) throw new ApiError(404, 'NOT_FOUND', '没有找到这篇养护文章。');
  return sendData(request, response, mapCareArticleDetail(data, localeParsed.data));
}));
