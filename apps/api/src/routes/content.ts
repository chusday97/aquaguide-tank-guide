import { Router } from 'express';
import {
  careArticleListQuerySchema,
  catalogKeySchema,
  speciesListQuerySchema,
  supportedLocaleSchema,
} from '../../../../packages/contracts/src/index';
import { loadReviewedCompatibilityAuthority } from '../compatibility-authority';
import { mapCareArticleDetail, mapCareArticleSummary, mapSpeciesDetail, mapSpeciesSummary, withLiveReviewedCompatibilityProfile } from '../content-mappers';
import { getLocalizedPublication, type PublicationSnapshotPayload } from '../content-publications';
import type { ReviewedCompatibilityProfileDto } from '../../../../packages/contracts/src/compatibility-runtime';
import { ApiError, asyncRoute, sendData } from '../http';
import { getPublicSupabase } from '../supabase';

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

contentRouter.get('/compatibility-bootstrap', asyncRoute(async (request, response) => {
  const authority = await loadReviewedCompatibilityAuthority(getPublicSupabase());
  response.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60, stale-while-revalidate=300');
  return sendData(request, response, authority);
}));

// Public taxonomy-name references are intentionally separate from published
// fish care profiles and must never enter compatibility or tank stocking data.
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

contentRouter.get('/content-bootstrap', asyncRoute(async (request, response) => {
  const localeParsed = supportedLocaleSchema.safeParse(request.query.locale || 'zh-CN');
  if (!localeParsed.success) throw new ApiError(400, 'VALIDATION_ERROR', '语言参数无效。');
  const locale = localeParsed.data;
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
    // Snapshot versions do not track independent reviewed Compatibility edits.
    // Keep catalog content available on authority outage, but fail closed on
    // cached Compatibility claims until current reviewed sources are loaded.
    loadReviewedCompatibilityAuthority(client).catch(() => null),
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
    species,
    careArticles,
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
