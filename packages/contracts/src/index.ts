import { z } from 'zod';

export * from './business';
export * from './content-admin';
export * from './care-seo';
export * from './compatibility-admin';
export * from './compatibility-runtime';
export * from './runtime-authority';
export * from './release-audit';
export * from './localization';
export * from './species-diagnosis';
export * from './share-reports';
export * from './catalog';

import type { LocalizedContentMeta } from './localization';
import { supportedLocaleSchema } from './localization';

export const apiErrorCodeSchema = z.enum([
  'VALIDATION_ERROR',
  'AUTH_REQUIRED',
  'FORBIDDEN',
  'NOT_FOUND',
  'VERSION_CONFLICT',
  'DUPLICATE_RESOURCE',
  'PAYLOAD_TOO_LARGE',
  'MIGRATION_REJECTED',
  'INTEGRITY_FAILED',
  'RATE_LIMITED',
  'INTERNAL_ERROR',
  'DEPENDENCY_UNAVAILABLE',
  'COMPATIBILITY_BLOCKED',
  'COMPATIBILITY_INFORMATION_REQUIRED',
]);

export type ApiErrorCode = z.infer<typeof apiErrorCodeSchema>;

export interface ApiSuccess<T> {
  data: T;
  requestId: string;
}

export interface ApiFailure {
  error: {
    code: ApiErrorCode;
    message: string;
    details?: unknown;
  };
  requestId: string;
}

export interface Page<T> {
  items: T[];
  nextCursor?: string;
}

export const pageQuerySchema = z.object({
  cursor: z.string().trim().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(24),
});

export const speciesListQuerySchema = pageQuerySchema.extend({
  locale: supportedLocaleSchema.default('zh-CN'),
  category: z.string().trim().min(1).max(80).optional(),
  query: z.string().trim().min(1).max(100).optional(),
});

export const careArticleListQuerySchema = pageQuerySchema.extend({
  locale: supportedLocaleSchema.default('zh-CN'),
  category: z.string().trim().min(1).max(80).optional(),
  urgency: z.enum(['日常', '尽快处理', '高优先级']).optional(),
  query: z.string().trim().min(1).max(100).optional(),
});

export const catalogKeySchema = z.string().trim().min(1).max(160).regex(/^[\w.-]+$/);

export interface PublicAssetDto {
  id: string;
  stepId?: string;
  variant: string;
  mimeType: string;
  width?: number;
  height?: number;
  byteSize?: number;
  assetVersion: number;
  url: string;
}

export type EvidenceReviewStatus = 'draft' | 'reviewed' | 'rejected';
export type EvidenceConfidence = 'high' | 'medium' | 'low' | 'unknown';
export type CompatibilityRuleBasis = 'species_trait' | 'pair_rule' | 'tank_condition' | 'rule_inference';

export interface EvidenceSourceDto {
  id: string;
  title: string;
  publisher: string;
  url: string;
  sourceType: 'government' | 'peer_reviewed' | 'university' | 'professional_association' | 'curated_husbandry';
  reviewStatus: EvidenceReviewStatus;
}

export interface CompatibilityEvidenceDto {
  basis: CompatibilityRuleBasis;
  confidence: EvidenceConfidence;
  reviewStatus: EvidenceReviewStatus;
  affectedSpeciesIds: string[];
  citations: EvidenceSourceDto[];
}

export interface SpeciesSummaryDto {
  id: string;
  catalogKey: string;
  name: string;
  scientificName: string;
  category: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  waterTemperatureText: string;
  phLevelText: string;
  temperament: 'Peaceful' | 'Aggressive' | 'Territorial';
  sizeClass: 'Small' | 'Medium' | 'Large';
  waterType: import('./catalog').CatalogWaterType;
  catalogVersion?: string;
  completeness: import('./catalog').CatalogCompleteness;
  evidence: EvidenceSourceDto[];
  thumbnail?: PublicAssetDto;
  updatedAt: string;
  localization: LocalizedContentMeta;
}

export interface SpeciesDetailDto extends SpeciesSummaryDto {
  baseSpeciesKey?: string | null;
  variantKey?: string | null;
  taxonStatus?: 'verified' | 'partial' | 'ambiguous';
  waterTemperatureMinC?: number;
  waterTemperatureMaxC?: number;
  phMin?: number;
  phMax?: number;
  waterChangeCycleDays: number;
  description: string;
  diet: string;
  tankSizeText: string;
  minTankLiters?: number;
  minTankLengthCm?: number | null;
  adultLengthMinCm?: number | null;
  adultLengthMaxCm?: number | null;
  socialMode?: 'solitary' | 'pair' | 'group' | 'colony' | 'variable' | 'unknown';
  minimumGroupSize?: number | null;
  decisionReadiness?: 'reviewed' | 'partial' | 'unknown';
  housingMode?: '适合混养' | '谨慎混养' | '建议单养';
  housingReason?: string;
  feedingProfile?: Record<string, unknown>;
  assets: PublicAssetDto[];
  compatibilityProfile?: {
    behaviorTraits: string[];
    minimumGroupSize?: number;
    predationTargets: string[];
    confidence: EvidenceConfidence;
    reviewStatus: EvidenceReviewStatus;
    citations: EvidenceSourceDto[];
    requiredFacts?: import('./catalog').CompatibilityRequiredFact[];
    stockingGuidance?: import('./catalog').CatalogCompatibilityProfile['stockingGuidance'];
  };
}

export interface CareArticleSummaryDto {
  id: string;
  catalogKey: string;
  title: string;
  category: string;
  urgency: '日常' | '尽快处理' | '高优先级';
  summary: string;
  keywords: string[];
  image?: PublicAssetDto;
  updatedAt: string;
  localization: LocalizedContentMeta;
}

export interface CareArticleDetailDto extends CareArticleSummaryDto {
  symptoms: string[];
  avoidActions: string[];
  observeItems: string[];
  diagnoseWhen: string[];
  nextStep: string;
  steps: Array<{
    id: string;
    position: number;
    instruction: string;
    durationLabel?: string;
    actionTitle?: string;
    actionKind: 'immediate' | 'avoid' | 'observe' | 'recheck';
    image?: PublicAssetDto;
  }>;
  references: Array<{
    id: string;
    stepId?: string;
    supportSummary: string;
    source: EvidenceSourceDto;
  }>;
  assets: PublicAssetDto[];
}

// Compact Product/Care bootstrap: retain exactly the existing runtime catalog
// inputs. Reviewed compatibility is hydrated separately; detail APIs stay full.
export type RuntimeSpeciesContentDto = Pick<SpeciesDetailDto,
  'catalogKey' | 'name' | 'scientificName' | 'category' | 'difficulty' |
  'waterTemperatureText' | 'phLevelText' | 'waterChangeCycleDays' |
  'description' | 'diet' | 'feedingProfile' | 'tankSizeText' | 'temperament' |
  'sizeClass' | 'housingMode' | 'housingReason'> & {
  assets: Array<Pick<PublicAssetDto, 'variant' | 'url'>>;
  thumbnail?: Pick<PublicAssetDto, 'url'>;
};
export type RuntimeCareContentDto = Pick<CareArticleDetailDto,
  'catalogKey' | 'title' | 'category' | 'urgency' | 'summary' | 'symptoms' |
  'avoidActions' | 'observeItems' | 'diagnoseWhen' | 'nextStep' | 'keywords'> & {
  steps: Array<Pick<CareArticleDetailDto['steps'][number], 'instruction'>>;
  assets: Array<Pick<PublicAssetDto, 'variant' | 'url'>>;
  image?: Pick<PublicAssetDto, 'url'>;
};
