import type {
  CareArticleDetailDto,
  CareArticleSummaryDto,
  PublicAssetDto,
  SpeciesDetailDto,
  SpeciesSummaryDto,
  RuntimeSpeciesContentDto,
  RuntimeCareContentDto,
  SupportedLocale,
} from '../../../packages/contracts/src/index';
import { apiConfig } from './config';
import type { ReviewedCompatibilityProfileDto } from '../../../packages/contracts/src/compatibility-runtime';
import { fishData } from '../../../src/data/fishData';
import { getCompatibilitySpeciesOverview } from '../../../src/services/compatibility/compatibility-species-overview.service';
import { buildSpeciesKnowledgeProfile } from '../../../src/modules/knowledge/speciesKnowledge';

type DbRow = Record<string, any>;

const publicAssetUrl = (bucket: string, storagePath: string) => (
  `${apiConfig.supabaseUrl}/storage/v1/object/public/${encodeURIComponent(bucket)}/${storagePath.split('/').map(encodeURIComponent).join('/')}`
);

const mapAsset = (row: DbRow): PublicAssetDto => ({
  id: row.id,
  ...(row.step_id == null ? {} : { stepId: row.step_id }),
  variant: row.variant,
  mimeType: row.mime_type,
  ...(row.width == null ? {} : { width: row.width }),
  ...(row.height == null ? {} : { height: row.height }),
  ...(row.byte_size == null ? {} : { byteSize: Number(row.byte_size) }),
  assetVersion: row.asset_version,
  url: publicAssetUrl(row.storage_bucket, row.storage_path),
});

const currentAssets = (rows: DbRow[] | null | undefined) => (
  (rows || []).filter(row => row.storage_bucket === 'catalog-public' && row.is_current && !row.deleted_at).map(mapAsset)
);

const resolveTranslation = (rows: DbRow[] | null | undefined, requestedLocale: SupportedLocale) => {
  if (requestedLocale === 'zh-CN') return undefined;
  return (rows || []).find(row => row.locale === requestedLocale && row.status === 'published' && !row.deleted_at);
};

const localizationMeta = (requestedLocale: SupportedLocale, hasTranslation: boolean) => ({
  requestedLocale,
  resolvedLocale: hasTranslation ? requestedLocale : 'zh-CN' as SupportedLocale,
  usedFallback: requestedLocale !== 'zh-CN' && !hasTranslation,
});

const mapEvidenceSource = (row: DbRow) => ({
  id: row.id,
  title: row.title,
  publisher: row.publisher,
  url: row.url,
  sourceType: row.source_type,
  reviewStatus: row.review_status,
});

const mapSpeciesEvidence = (row: DbRow) => (row.species_reference_links || [])
  .filter((link: DbRow) => !link.deleted_at && link.review_status === 'reviewed' && link.evidence_sources)
  .map((link: DbRow) => mapEvidenceSource(link.evidence_sources));

export const mapSpeciesSummary = (row: DbRow, requestedLocale: SupportedLocale = 'zh-CN'): SpeciesSummaryDto => {
  const assets = currentAssets(row.species_assets);
  const translation = resolveTranslation(row.species_translations, requestedLocale);
  const evidence = mapSpeciesEvidence(row);
  return {
    id: row.id,
    catalogKey: row.catalog_key,
    name: translation?.name || row.name,
    scientificName: row.scientific_name,
    category: translation?.category || row.category,
    difficulty: row.difficulty,
    waterTemperatureText: translation?.water_temperature_text || row.water_temperature_text,
    phLevelText: translation?.ph_level_text || row.ph_level_text,
    temperament: row.temperament,
    sizeClass: row.size_class,
    waterType: row.water_type || 'unknown',
    completeness: row.completeness || 'unknown',
    evidence,
    thumbnail: assets.find(asset => asset.variant === 'thumbnail'),
    updatedAt: row.updated_at,
    localization: localizationMeta(requestedLocale, Boolean(translation)),
  };
};

export const mapSpeciesDetail = (row: DbRow, requestedLocale: SupportedLocale = 'zh-CN'): SpeciesDetailDto => {
  const assets = currentAssets(row.species_assets);
  const translation = resolveTranslation(row.species_translations, requestedLocale);
  const feedingRow = row.species_feeding_profiles?.[0];
  const feedingTranslation = resolveTranslation(feedingRow?.species_feeding_profile_translations, requestedLocale);
  const compatibilityRow = row.species_compatibility_profiles?.find((profile: DbRow) => !profile.deleted_at);
  const compatibilityCitations = (compatibilityRow?.species_compatibility_profile_sources || [])
    .map((link: DbRow) => link.evidence_sources)
    .filter(Boolean)
    .map(mapEvidenceSource);
  return {
    ...mapSpeciesSummary(row, requestedLocale),
    waterTemperatureMinC: row.water_temperature_min_c ?? undefined,
    waterTemperatureMaxC: row.water_temperature_max_c ?? undefined,
    phMin: row.ph_min ?? undefined,
    phMax: row.ph_max ?? undefined,
    waterChangeCycleDays: row.water_change_cycle_days,
    description: translation?.description || row.description,
    diet: translation?.diet || row.diet,
    tankSizeText: translation?.tank_size_text || row.tank_size_text,
    minTankLiters: row.min_tank_liters ?? undefined,
    housingMode: row.housing_mode ?? undefined,
    housingReason: translation?.housing_reason || row.housing_reason || undefined,
    feedingProfile: feedingRow
      ? {
          dietType: feedingTranslation?.diet_type || feedingRow.diet_type || undefined,
          feedingType: feedingTranslation?.feeding_type || feedingRow.feeding_type,
          recommendedFoods: feedingTranslation?.recommended_foods || feedingRow.recommended_foods,
          feedingFrequency: feedingTranslation?.feeding_frequency || feedingRow.feeding_frequency,
          portionRule: feedingTranslation?.portion_rule || feedingRow.portion_rule,
          feedingLayer: feedingTranslation?.feeding_layer || feedingRow.feeding_layer || undefined,
          avoidFoods: feedingTranslation?.avoid_foods || feedingRow.avoid_foods,
          specialNotes: feedingTranslation?.special_notes || feedingRow.special_notes || undefined,
          confidence: feedingRow.confidence ?? undefined,
          sourceName: feedingRow.source_name ?? undefined,
          sourceUrl: feedingRow.source_url ?? undefined,
          sourceFields: feedingRow.source_fields || [],
          needsReview: Boolean(feedingRow.needs_review),
          reviewReason: feedingRow.review_reason ?? undefined,
        }
      : undefined,
    assets,
    ...(compatibilityRow ? {
      compatibilityProfile: {
        behaviorTraits: compatibilityRow.behavior_traits || [],
        ...(compatibilityRow.minimum_group_size == null ? {} : { minimumGroupSize: compatibilityRow.minimum_group_size }),
        predationTargets: compatibilityRow.predation_targets || [],
        confidence: compatibilityRow.confidence,
        reviewStatus: compatibilityRow.review_status,
        citations: compatibilityCitations,
      },
    } : {}),
  };
};

// Public catalog display only. Reuse the atlas's reviewed exact-object knowledge
// without changing stored snapshots, approving new fields, or creating a
// compatibility profile. Preserve independently changed cloud values.
export const withAtlasReviewedCareDisplay = (detail: SpeciesDetailDto): SpeciesDetailDto => {
  const fish = fishData.find(item => item.id === detail.catalogKey);
  const exactName = (name: string | undefined) => (name || '').trim().replace(/\s+/g, ' ').toLowerCase();
  if (!fish || !exactName(fish.scientificName)
    || exactName(fish.scientificName) !== exactName(detail.scientificName)) return detail;
  const overview = getCompatibilitySpeciesOverview(fish);
  if (overview.identityHeld) return detail;

  const result = { ...detail };
  const matchesLegacyNumber = (current: number | null | undefined, legacy: number | undefined) =>
    current == null || (legacy != null && Number.isFinite(legacy) && current === legacy);
  const numbers = (text: string) => (text.match(/\d+(?:\.\d+)?/g) || []).map(Number);
  const [oldTempMin, oldTempMax] = numbers(fish.waterTemperature);
  const [oldPhMin, oldPhMax] = numbers(fish.phLevel);
  const temp = overview.reviewedRanges.temperature;
  if (temp && overview.temperature.reviewed && detail.waterTemperatureText === fish.waterTemperature
    && matchesLegacyNumber(detail.waterTemperatureMinC, oldTempMin)
    && matchesLegacyNumber(detail.waterTemperatureMaxC, oldTempMax)) {
    result.waterTemperatureText = overview.temperature.value;
    result.waterTemperatureMinC = temp.min;
    result.waterTemperatureMaxC = temp.max;
  }
  const ph = overview.reviewedRanges.ph;
  if (ph && overview.ph.reviewed && detail.phLevelText === fish.phLevel
    && matchesLegacyNumber(detail.phMin, oldPhMin) && matchesLegacyNumber(detail.phMax, oldPhMax)) {
    result.phLevelText = overview.ph.value;
    result.phMin = ph.min;
    result.phMax = ph.max;
  }
  const tank = overview.reviewedTank;
  const [oldTank] = numbers(fish.tankSize);
  if (tank?.minVolumeLiters != null && overview.space.reviewed
    && detail.tankSizeText === fish.tankSize
    && matchesLegacyNumber(detail.minTankLiters, oldTank)
    && (detail.minTankLengthCm == null || detail.minTankLengthCm === tank.minLengthCm)) {
    result.tankSizeText = overview.space.value;
    result.minTankLiters = tank.minVolumeLiters;
    if (tank.minLengthCm != null) result.minTankLengthCm = tank.minLengthCm;
  }
  const space = buildSpeciesKnowledgeProfile(fish).knowledge.spaceAndGrowth;
  const adult = space?.evidence.reviewStatus === 'reviewed' ? space.adultLengthCm : undefined;
  if (detail.adultLengthMinCm == null && detail.adultLengthMaxCm == null
    && adult?.max != null && Number.isFinite(adult.max)) {
    result.adultLengthMaxCm = adult.max;
    if (adult.min != null && Number.isFinite(adult.min)) result.adultLengthMinCm = adult.min;
  }

  // Exact stale snapshot correction: the old short-cichlid record accidentally
  // used the betta text. Do not replace arbitrary newer operator-authored copy.
  if (detail.catalogKey === 'sp_0017' && detail.localization?.resolvedLocale === 'zh-CN'
    && detail.housingReason === '斗鱼有明显领地意识，同类或长鳍鱼混养容易追咬；新手更适合单独饲养或非常谨慎搭配底栖温和生物。'
    && fish.housingReason) {
    result.housingReason = fish.housingReason;
    if (detail.housingMode === '建议单养' && fish.housingMode) result.housingMode = fish.housingMode;
  }
  return result;
};

// Snapshots and reviewed Compatibility authority have independent versions.
// Replace embedded (potentially stale) profile only with exact reviewed-db facts.
// Raw catalog care values remain references, not newly approved science.
export const withLiveReviewedCompatibilityProfile = (
  detail: SpeciesDetailDto,
  profile: ReviewedCompatibilityProfileDto | null | undefined,
): SpeciesDetailDto => {
  const { compatibilityProfile: _snapshotProfile, ...base } = withAtlasReviewedCareDisplay(detail);  if (!profile || profile.catalogKey !== detail.catalogKey
    || profile.reviewStatus !== 'reviewed'
    || !Number.isInteger(profile.version) || profile.version < 1
    || !profile.requiredFacts?.length || !profile.citations?.length
    || profile.citations.some(source => source.reviewStatus !== 'reviewed')) return base;
  return {
    ...base,
    compatibilityProfile: {
      behaviorTraits: profile.behaviorTraits,
      ...(profile.minimumGroupSize == null ? {} : { minimumGroupSize: profile.minimumGroupSize }),
      predationTargets: profile.predationTargets,
      confidence: profile.confidence,
      reviewStatus: 'reviewed',
      citations: profile.citations,
      requiredFacts: profile.requiredFacts,
      ...(profile.stockingGuidance ? { stockingGuidance: profile.stockingGuidance } : {}),
    },
  };
};
// The runtime catalog only consumes these fields. Do not duplicate reviewed
// profiles, source records or asset/step metadata in its bootstrap response.
export const projectRuntimeSpeciesContent = (detail: SpeciesDetailDto): RuntimeSpeciesContentDto => ({
  catalogKey: detail.catalogKey, name: detail.name, scientificName: detail.scientificName,
  category: detail.category, difficulty: detail.difficulty,
  waterTemperatureText: detail.waterTemperatureText, phLevelText: detail.phLevelText,
  waterChangeCycleDays: detail.waterChangeCycleDays, description: detail.description,
  diet: detail.diet, feedingProfile: detail.feedingProfile, tankSizeText: detail.tankSizeText,
  temperament: detail.temperament, sizeClass: detail.sizeClass,
  housingMode: detail.housingMode, housingReason: detail.housingReason,
  assets: detail.assets.filter(asset => asset.variant === 'detail').slice(0, 1)
    .map(({ variant, url }) => ({ variant, url })),
  ...(detail.thumbnail ? { thumbnail: { url: detail.thumbnail.url } } : {}),
});

export const projectRuntimeCareContent = (detail: CareArticleDetailDto): RuntimeCareContentDto => ({
  catalogKey: detail.catalogKey, title: detail.title, category: detail.category,
  urgency: detail.urgency, summary: detail.summary, symptoms: detail.symptoms,
  steps: detail.steps.map(({ instruction }) => ({ instruction })),
  avoidActions: detail.avoidActions, observeItems: detail.observeItems,
  diagnoseWhen: detail.diagnoseWhen, nextStep: detail.nextStep, keywords: detail.keywords,
  assets: detail.assets.filter(asset => asset.variant === 'article_main').slice(0, 1)
    .map(({ variant, url }) => ({ variant, url })),
  ...(detail.image ? { image: { url: detail.image.url } } : {}),
});

export const mapCareArticleSummary = (row: DbRow, requestedLocale: SupportedLocale = 'zh-CN'): CareArticleSummaryDto => {
  const assets = currentAssets(row.care_article_assets);
  const translation = resolveTranslation(row.care_article_translations, requestedLocale);
  return {
    id: row.id,
    catalogKey: row.catalog_key,
    title: translation?.title || row.title,
    category: translation?.category || row.category,
    urgency: row.urgency,
    summary: translation?.summary || row.summary,
    keywords: translation?.keywords || row.keywords || [],
    image: assets.find(asset => asset.variant === 'article_main'),
    updatedAt: row.updated_at,
    localization: localizationMeta(requestedLocale, Boolean(translation)),
  };
};

export const mapCareArticleDetail = (row: DbRow, requestedLocale: SupportedLocale = 'zh-CN'): CareArticleDetailDto => {
  const assets = currentAssets(row.care_article_assets);
  const translation = resolveTranslation(row.care_article_translations, requestedLocale);
  const steps = (row.care_article_steps || [])
    .filter((step: DbRow) => !step.deleted_at)
    .sort((left: DbRow, right: DbRow) => left.position - right.position)
    .map((step: DbRow) => {
      const stepTranslation = resolveTranslation(step.care_article_step_translations, requestedLocale);
      return {
        id: step.id,
        position: step.position,
        instruction: stepTranslation?.instruction || step.instruction,
        durationLabel: stepTranslation?.duration_label || step.duration_label || undefined,
        actionTitle: stepTranslation?.action_title || step.action_title || undefined,
        actionKind: step.action_kind || 'immediate',
        image: assets.find(asset => asset.variant === 'article_step' && asset.stepId === step.id),
      };
    });
  return {
    ...mapCareArticleSummary(row, requestedLocale),
    symptoms: translation?.symptoms || row.symptoms || [],
    avoidActions: translation?.avoid_actions || row.avoid_actions || [],
    observeItems: translation?.observe_items || row.observe_items || [],
    diagnoseWhen: translation?.diagnose_when || row.diagnose_when || [],
    nextStep: translation?.next_step || row.next_step,
    steps,
    references: (row.care_article_reference_links || [])
      .filter((link: DbRow) => !link.deleted_at && link.evidence_sources)
      .sort((left: DbRow, right: DbRow) => left.position - right.position)
      .map((link: DbRow) => ({
        id: link.id,
        ...(link.step_id == null ? {} : { stepId: link.step_id }),
        supportSummary: link.support_summary,
        source: mapEvidenceSource(link.evidence_sources),
      })),
    assets,
  };
};
