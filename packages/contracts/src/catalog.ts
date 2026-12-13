import { z } from 'zod';

export const catalogWaterTypeSchema = z.enum(['freshwater', 'saltwater', 'brackish', 'unknown']);
export const catalogCompletenessSchema = z.enum(['verified', 'partial', 'unknown']);

export const catalogManifestSchema = z.object({
  version: z.string().trim().min(1).max(120),
  schemaVersion: z.number().int().positive(),
  checksumSha256: z.string().regex(/^[a-f0-9]{64}$/i),
  speciesCount: z.number().int().nonnegative(),
  reviewedProfileCount: z.number().int().nonnegative(),
  reviewedPairRuleCount: z.number().int().nonnegative(),
  publishedAt: z.string().datetime({ offset: true }),
  snapshotUrl: z.string().url(),
});

export const catalogEvidenceSourceSchema = z.object({
  id: z.string().trim().min(1),
  title: z.string().trim().min(1),
  publisher: z.string().trim().min(1),
  url: z.string().url(),
  sourceType: z.enum(['government', 'peer_reviewed', 'university', 'professional_association', 'curated_husbandry']),
  reviewStatus: z.enum(['draft', 'reviewed', 'rejected']),
});

export const speciesFactKeySchema = z.enum([
  'identity',
  'water',
  'temperature',
  'ph',
  'gh',
  'adult_size',
  'tank_size',
  'social_behavior',
  'territoriality',
  'predation',
  'breeding_behavior',
  'feeding',
]);

export const compatibilityRequiredFactSchema = z.enum([
  'water',
  'temperature',
  'ph',
  'adult_size',
  'tank_size',
  'social_behavior',
  'territoriality',
  'predation',
  'breeding_behavior',
]);

/**
 * Minimum reviewed biological facts required to make a useful Compatibility
 * decision without guessing. Missing pH/space/behavior families can lower
 * readiness or add a caution, but they must not be confused with a hard
 * inability to judge water/temperature/body-size compatibility.
 */
export const COMPATIBILITY_DECISION_REQUIRED_FACTS = [
  'water',
  'temperature',
  'adult_size',
] as const;

/**
 * Minimum reviewed fact families required before a brand-new species can join
 * the generic Compatibility authority without any hand-authored Pair Rule.
 * Breeding behavior remains an optional stage-specific extension; when it is
 * declared as required, Domain still validates it through the same fail-closed
 * required-fact contract.
 */
export const GENERIC_COMPATIBILITY_ONBOARDING_REQUIRED_FACTS = [
  'water',
  'temperature',
  'ph',
  'adult_size',
  'tank_size',
  'social_behavior',
  'territoriality',
  'predation',
] as const;

export const speciesFactEvidenceSchema = z.object({
  field: speciesFactKeySchema,
  citationIds: z.array(z.string()),
  reviewStatus: z.enum(['draft', 'reviewed', 'rejected']),
  confidence: z.enum(['high', 'medium', 'low', 'unknown']),
});

export const catalogSpeciesSchema = z.object({
  id: z.string().trim().min(1),
  catalogKey: z.string().trim().min(1),
  name: z.string().trim().min(1),
  scientificName: z.string(),
  category: z.string(),
  waterType: catalogWaterTypeSchema,
  difficulty: z.enum(['Easy', 'Medium', 'Hard']),
  waterTemperatureText: z.string().nullable(),
  waterTemperatureMinC: z.number().nullable(),
  waterTemperatureMaxC: z.number().nullable(),
  phLevelText: z.string().nullable(),
  phMin: z.number().nullable(),
  phMax: z.number().nullable(),
  waterChangeCycleDays: z.number().int().positive().nullable(),
  description: z.string().nullable(),
  diet: z.string().nullable(),
  tankSizeText: z.string().nullable(),
  minTankLiters: z.number().nullable(),
  temperament: z.enum(['Peaceful', 'Aggressive', 'Territorial']).nullable(),
  sizeClass: z.enum(['Small', 'Medium', 'Large']).nullable(),
  housingMode: z.enum(['适合混养', '谨慎混养', '建议单养']).nullable(),
  housingReason: z.string().nullable(),
  completeness: catalogCompletenessSchema,
  evidenceSourceIds: z.array(z.string()),
  baseSpeciesKey: z.string().trim().min(1).nullable().optional(),
  variantKey: z.string().trim().min(1).nullable().optional(),
  taxonStatus: z.enum(['verified', 'partial', 'ambiguous']).optional(),
  adultLengthMinCm: z.number().nonnegative().nullable().optional(),
  adultLengthMaxCm: z.number().nonnegative().nullable().optional(),
  minTankLengthCm: z.number().nonnegative().nullable().optional(),
  socialMode: z.enum(['solitary', 'pair', 'group', 'colony', 'variable', 'unknown']).optional(),
  minimumGroupSize: z.number().int().positive().nullable().optional(),
  compatibilityRequiredFacts: z.array(compatibilityRequiredFactSchema).optional(),
  factEvidence: z.array(speciesFactEvidenceSchema).optional(),
});

/**
 * Canonical domain model for species details.
 * CatalogSpecies remains exported for migration compatibility; new domain and
 * service code should use SpeciesProfile as the source-of-truth name.
 */
export const speciesProfileSchema = catalogSpeciesSchema;

export const catalogCompatibilityProfileSchema = z.object({
  speciesId: z.string().trim().min(1),
  behaviorTraits: z.array(z.string()),
  minimumGroupSize: z.number().int().positive().nullable(),
  predationTargets: z.array(z.string()),
  confidence: z.enum(['high', 'medium', 'low', 'unknown']),
  reviewStatus: z.enum(['draft', 'reviewed', 'rejected']),
  citationIds: z.array(z.string()),
  requiredFacts: z.array(compatibilityRequiredFactSchema).optional(),
  stockingGuidance: z.object({
    kind: z.enum(['reviewed_range', 'minimum_group_only', 'screening_only', 'unknown']),
    recommendedMin: z.number().int().positive().nullable(),
    recommendedMax: z.number().int().positive().nullable(),
    constraints: z.array(z.string()),
    confidence: z.enum(['high', 'medium', 'low', 'unknown']),
    evidenceIds: z.array(z.string()),
  }).optional(),
});

export const catalogPairRuleSchema = z.object({
  speciesIds: z.tuple([z.string().trim().min(1), z.string().trim().min(1)]),
  verdict: z.enum(['compatible', 'caution', 'not_recommended', 'insufficient_data']),
  riskType: z.string().trim().min(1),
  reason: z.string().trim().min(1),
  mitigation: z.array(z.string()),
  confidence: z.enum(['high', 'medium', 'low', 'unknown']),
  reviewStatus: z.enum(['draft', 'reviewed', 'rejected']),
  citationIds: z.array(z.string()),
});

export const catalogSnapshotSchema = z.object({
  manifest: catalogManifestSchema,
  species: z.array(catalogSpeciesSchema),
  evidenceSources: z.array(catalogEvidenceSourceSchema),
  compatibilityProfiles: z.array(catalogCompatibilityProfileSchema),
  pairRules: z.array(catalogPairRuleSchema),
});

export type CatalogWaterType = z.infer<typeof catalogWaterTypeSchema>;
export type CatalogCompleteness = z.infer<typeof catalogCompletenessSchema>;
export type CatalogManifest = z.infer<typeof catalogManifestSchema>;
export type CatalogEvidenceSource = z.infer<typeof catalogEvidenceSourceSchema>;
export type SpeciesFactKey = z.infer<typeof speciesFactKeySchema>;
export type CompatibilityRequiredFact = z.infer<typeof compatibilityRequiredFactSchema>;
export type SpeciesFactEvidence = z.infer<typeof speciesFactEvidenceSchema>;
export type CatalogSpecies = z.infer<typeof catalogSpeciesSchema>;
export type SpeciesProfile = z.infer<typeof speciesProfileSchema>;
export type CatalogCompatibilityProfile = z.infer<typeof catalogCompatibilityProfileSchema>;
export type CatalogPairRule = z.infer<typeof catalogPairRuleSchema>;
export type CatalogSnapshot = z.infer<typeof catalogSnapshotSchema>;
