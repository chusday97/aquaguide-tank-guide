import { z } from 'zod';
import type { SpeciesFactKey, SpeciesProfile, SpeciesFactEvidence } from '../../packages/contracts/src';
import { catalogWaterTypeSchema } from '../../packages/contracts/src';
import { catalogReviewBatch01FieldReviews } from './catalogReviewBatches/batch-01';
import { catalogReviewBatch02 } from './catalogReviewBatches/batch-02';
import { catalogReviewBatch03FieldReviews } from './catalogReviewBatches/batch-03';
import { catalogReviewBatch01VerifiedSourceIds } from './catalogReviewBatches/batch-01';
import { catalogReviewBatch02VerifiedSourceIds } from './catalogReviewBatches/batch-02';
import { catalogReviewBatch03VerifiedSourceIds } from './catalogReviewBatches/batch-03';
import { catalogReviewBatch04FieldReviews, catalogReviewBatch04VerifiedSourceIds } from './catalogReviewBatches/batch-04';
import { nextWaveMarine01FieldReviews, nextWaveMarine01VerifiedSourceIds } from './catalogReviewBatches/next-wave-marine-01';
import { nextWaveFreshwater01FieldReviews, nextWaveFreshwater01VerifiedSourceIds } from './catalogReviewBatches/next-wave-freshwater-01';
import { nextWaveFreshwater02FieldReviews, nextWaveFreshwater02VerifiedSourceIds } from './catalogReviewBatches/next-wave-freshwater-02';
import { nextWaveFreshwater03FieldReviews, nextWaveFreshwater03VerifiedSourceIds } from './catalogReviewBatches/next-wave-freshwater-03';
import { nextWaveFreshwater04FieldReviews, nextWaveFreshwater04VerifiedSourceIds } from './catalogReviewBatches/next-wave-freshwater-04';
import { nextWaveUnified02FieldReviews, nextWaveUnified02VerifiedSourceIds } from './catalogReviewBatches/next-wave-unified-02';
import { nextWaveUnified03FieldReviews, nextWaveUnified03VerifiedSourceIds } from './catalogReviewBatches/next-wave-unified-03';
import { nextWaveUnified04FieldReviews, nextWaveUnified04VerifiedSourceIds } from './catalogReviewBatches/next-wave-unified-04';
import { nextWaveUnified05FieldReviews, nextWaveUnified05VerifiedSourceIds } from './catalogReviewBatches/next-wave-unified-05';
import { nextWaveUnified06FieldReviews, nextWaveUnified06VerifiedSourceIds } from './catalogReviewBatches/next-wave-unified-06';
import { compatibilityAuthorityPatchFieldReviews, compatibilityAuthorityPatchVerifiedSourceIds } from './compatibilityAuthorityPatches';
import { identityCorrectionsWave21FieldReviews, identityCorrectionsWave21VerifiedSourceIds } from './catalogReviewBatches/identity-corrections-wave21';
import { identityCorrectionsWave22FieldReviews, identityCorrectionsWave22VerifiedSourceIds } from './catalogReviewBatches/identity-corrections-wave22';
import { identityCorrectionsWave23FieldReviews, identityCorrectionsWave23VerifiedSourceIds } from './catalogReviewBatches/identity-corrections-wave23';
import { identityCorrectionsWave24FieldReviews, identityCorrectionsWave24VerifiedSourceIds } from './catalogReviewBatches/identity-corrections-wave24';
import { identityCorrectionsWave25FieldReviews, identityCorrectionsWave25VerifiedSourceIds } from './catalogReviewBatches/identity-corrections-wave25';
import { identityCorrectionsWave26FieldReviews, identityCorrectionsWave26VerifiedSourceIds } from './catalogReviewBatches/identity-corrections-wave26';
import { identityCorrectionsWave27FieldReviews, identityCorrectionsWave27VerifiedSourceIds } from './catalogReviewBatches/identity-corrections-wave27';
import { identityCorrectionsWave28FieldReviews, identityCorrectionsWave28VerifiedSourceIds } from './catalogReviewBatches/identity-corrections-wave28';
import { identityCorrectionsWave29FieldReviews, identityCorrectionsWave29VerifiedSourceIds } from './catalogReviewBatches/identity-corrections-wave29';
import { identityCorrectionsPhase2_01FieldReviews, identityCorrectionsPhase2_01VerifiedSourceIds } from './catalogReviewBatches/identity-corrections-phase2-01';
import { identityCorrectionsPhase2_02FieldReviews, identityCorrectionsPhase2_02VerifiedSourceIds } from './catalogReviewBatches/identity-corrections-phase2-02';
import { identityCorrectionsPhase2_03FieldReviews, identityCorrectionsPhase2_03VerifiedSourceIds } from './catalogReviewBatches/identity-corrections-phase2-03';
import { catalogCorrectionPhase2_04FieldReviews, catalogCorrectionPhase2_04VerifiedSourceIds } from './catalogReviewBatches/catalog-correction-phase2-04';
import { behaviorEvidencePhase2_05FieldReviews, behaviorEvidencePhase2_05VerifiedSourceIds } from './catalogReviewBatches/behavior-evidence-phase2-05';
import { identityCorrectionsPhase2_06FieldReviews, identityCorrectionsPhase2_06VerifiedSourceIds } from './catalogReviewBatches/identity-corrections-phase2-06';
import { identityCorrectionsPhase2_07FieldReviews, identityCorrectionsPhase2_07VerifiedSourceIds } from './catalogReviewBatches/identity-corrections-phase2-07';
import { identityCorrectionsPhase2_08FieldReviews, identityCorrectionsPhase2_08VerifiedSourceIds } from './catalogReviewBatches/identity-corrections-phase2-08';
import { identityCorrectionsPhase2_09FieldReviews, identityCorrectionsPhase2_09VerifiedSourceIds } from './catalogReviewBatches/identity-corrections-phase2-09';
import { identityCorrectionsPhase2_10FieldReviews, identityCorrectionsPhase2_10VerifiedSourceIds } from './catalogReviewBatches/identity-corrections-phase2-10';
import { identityCorrectionsPhase2_11FieldReviews, identityCorrectionsPhase2_11VerifiedSourceIds } from './catalogReviewBatches/identity-corrections-phase2-11';
import { identityCorrectionsPhase2_12FieldReviews, identityCorrectionsPhase2_12VerifiedSourceIds } from './catalogReviewBatches/identity-corrections-phase2-12';
import { identityCorrectionsPhase2_13FieldReviews, identityCorrectionsPhase2_13VerifiedSourceIds } from './catalogReviewBatches/identity-corrections-phase2-13';
import { identityCorrectionsPhase2_14FieldReviews, identityCorrectionsPhase2_14VerifiedSourceIds } from './catalogReviewBatches/identity-corrections-phase2-14';
import { identityCorrectionsPhase2_15FieldReviews, identityCorrectionsPhase2_15VerifiedSourceIds } from './catalogReviewBatches/identity-corrections-phase2-15';
import { identityCorrectionsPhase2_21FieldReviews, identityCorrectionsPhase2_21VerifiedSourceIds } from './catalogReviewBatches/identity-corrections-phase2-21';
import { identityCorrectionsPhase2_22FieldReviews, identityCorrectionsPhase2_22VerifiedSourceIds } from './catalogReviewBatches/identity-corrections-phase2-22';
import { identityCorrectionsPhase2_23FieldReviews, identityCorrectionsPhase2_23VerifiedSourceIds } from './catalogReviewBatches/identity-corrections-phase2-23';
import { identityCorrectionsPhase2_25FieldReviews, identityCorrectionsPhase2_25VerifiedSourceIds } from './catalogReviewBatches/identity-corrections-phase2-25';
import { identityHoldsPhase2_24FieldReviews, identityHoldsPhase2_24VerifiedSourceIds } from './catalogReviewBatches/identity-holds-phase2-24';
import { variantEvidencePhase2_17FieldReviews, variantEvidencePhase2_17VerifiedSourceIds } from './catalogReviewBatches/variant-evidence-phase2-17';
import { variantEvidencePhase2_18FieldReviews, variantEvidencePhase2_18VerifiedSourceIds } from './catalogReviewBatches/variant-evidence-phase2-18';
import { variantEvidencePhase2_19FieldReviews, variantEvidencePhase2_19VerifiedSourceIds } from './catalogReviewBatches/variant-evidence-phase2-19';
import { variantEvidencePhase2_20FieldReviews, variantEvidencePhase2_20VerifiedSourceIds } from './catalogReviewBatches/variant-evidence-phase2-20';
import { longfinWhiteCloudFirstReviewCandidates } from './catalogReviewBatches/m2-longfin-white-cloud-first-review-20261123';
import { l240ExactObjectTerritorialityCandidates } from './catalogReviewBatches/m2-l240-territoriality-exact-source-review-20261123';
import { m2GlassCatfishSocialBehaviorDraft } from './catalogReviewBatches/m2-glasscatfish-social-behavior-20261123';
import { m2BlackNeonShoalingDraft } from './catalogReviewBatches/m2-black-neon-herbertaxelrodi-shoaling-20261123';
import { m2BanggaiTerritorialityDraft } from './catalogReviewBatches/m2-banggai-cardinalfish-territoriality-20261127';
import { m2SemaprochilodusWildShoalDraft } from './catalogReviewBatches/m2-semaprochilodus-wild-shoal-20261128';
import { m2SphaerichthysAquariumSocialReviewCandidate } from './catalogReviewBatches/m2-chocolate-gourami-aquarium-captive-social-20261128';
import { m2BeckfordiCommercialCareGroupDraft } from './catalogReviewBatches/m2-beckfordi-ccby-care-group-20261128';
import { m2HomeCardinalPhCareDraft } from './catalogReviewBatches/m2-home-cardinal-ph-20261202';
import { m2HomeNeonRummyGhDrafts } from './catalogReviewBatches/m2-home-neon-rummy-gh-20261202';
import { m2Existing48GhDrafts } from './catalogReviewBatches/m2-reviewed-household-gh-existing48-drafts-20261210';
import { m2CommercialCc0AquariumHqCareGroupBatch } from './catalogReviewBatches/m2-open-cc0-husbandry-bulk-social-20261128';
import { gbifProductionSp0487IdentityFieldReviews, gbifProductionSp0487IdentityVerifiedSourceIds } from './catalogReviewBatches/identity-gbif-production-sp0487-20261209';
import { gbifProductionNext9IdentityFieldReviews, gbifProductionNext9VerifiedSourceIds } from './catalogReviewBatches/identity-gbif-production-next9-20261209';
import { fishbaseFourCareTempFieldReviews, fishbaseFourCareTempVerifiedSourceIds } from './catalogReviewBatches/fishbase4-household-temperature-20261209';
import { fishbaseThreeHomePhFieldReviews, fishbaseThreeHomePhVerifiedSourceIds } from './catalogReviewBatches/fishbase3-household-ph-20261209';
/** Source-controlled field review record. Drafts never enter runtime Catalog. */
export const catalogFieldReviewSchema = z.object({
  speciesId: z.string().trim().min(1),
  field: z.enum([
    'identity', 'water', 'temperature', 'ph', 'gh', 'adult_size', 'tank_size',
    'social_behavior', 'territoriality', 'predation', 'breeding_behavior',
  ]),
  // Research observation is not an approved aquarium husbandry or compatibility fact.
  // Existing historical field approvals retain their prior authority contract.
  usageScope: z.enum(['husbandry_decision', 'research_observation']).optional(),
  proposedValue: z.unknown(),
  status: z.enum(['draft', 'reviewed', 'rejected']),
  resolution: z.enum(['supported', 'unknown']).nullable(),
  confidence: z.enum(['high', 'medium', 'low', 'unknown']),
  citationIds: z.array(z.string().trim().min(1)),
  conflictNotes: z.array(z.string()),
  reviewedAt: z.string().datetime({ offset: true }).nullable(),
});

export type CatalogFieldReview = z.infer<typeof catalogFieldReviewSchema>;
export type CatalogFieldResolution = NonNullable<CatalogFieldReview['resolution']>;

const nullableRangeSchema = z.object({
  min: z.number().finite().nonnegative().nullable(),
  max: z.number().finite().nonnegative().nullable(),
});

const fieldValueSchemas: Partial<Record<SpeciesFactKey, z.ZodType>> = {
  identity: z.object({
    scientificName: z.string().trim().min(1).optional(),
    baseSpeciesKey: z.string().trim().min(1).optional(),
    variantKey: z.string().trim().min(1).nullable().optional(),
  }).refine(value => Object.keys(value).length > 0),
  water: catalogWaterTypeSchema,
  temperature: nullableRangeSchema,
  ph: nullableRangeSchema,
  // Exact-species GH has a separate, non-nullable decision-grade range.
  gh: z.object({
    min: z.number().finite().nonnegative(),
    max: z.number().finite().nonnegative(),
  }).refine(value => value.min <= value.max, 'GH range must be ordered'),
  adult_size: nullableRangeSchema,
  tank_size: z.object({
    liters: z.number().finite().nonnegative().nullable(),
    lengthCm: z.number().finite().nonnegative().nullable(),
  }),
  social_behavior: z.object({
    mode: z.enum(['solitary', 'pair', 'group', 'colony', 'variable', 'unknown']),
    minimumGroupSize: z.number().int().positive().nullable(),
  }),
  territoriality: z.object({ traits: z.array(z.string().trim().min(1)) }),
  predation: z.object({ targets: z.array(z.string().trim().min(1)) }),
  breeding_behavior: z.object({ traits: z.array(z.string().trim().min(1)) }),
};

export const isCatalogFieldReviewValueValid = (review: CatalogFieldReview) => {
  // A research-only review must use its own future display-only approval lane;
  // even a forged reviewed+supported flag cannot promote it into Field Authority.
  if (review.usageScope === 'research_observation' && review.status === 'reviewed') return false;
  if (review.status !== 'reviewed') return true;
  if (review.resolution === 'unknown') {
    return review.proposedValue === null && review.citationIds.length > 0 && review.conflictNotes.some(note => note.trim().length > 0);
  }
  if (review.resolution !== 'supported') return false;
  const schema = fieldValueSchemas[review.field];
  return schema ? schema.safeParse(review.proposedValue).success : false;
};

export const REVIEWABLE_CATALOG_FIELDS: readonly SpeciesFactKey[] = [
  'identity', 'water', 'temperature', 'ph', 'adult_size', 'tank_size',
  'social_behavior', 'territoriality', 'predation', 'breeding_behavior',
];

/** T1 Focus9 direct-species identity REVIEW QUEUE, not signed Field Authority.
 * GBIF original exact-species match is a licensed nomenclatural fact, not an
 * independent approval of an Aqua catalog object or household behavior.
 * Keep every row draft; reviewers must approve identity independently.
 */
const focus9GbifExactIdentityReviewDrafts: CatalogFieldReview[] = [
  {
    speciesId: 'sp_0135', field: 'identity',
    proposedValue: {scientificName: 'Pseudomugil furcatus'},
    status: 'draft', resolution: null, confidence: 'unknown',
    citationIds: ['m2-focus9-gbif-2411765-pseudomugil-furcatus-identity-20261206'],
    conflictNotes: ['GBIF Backbone Taxonomy 2026-11-18 archived API: usageKey 2411765, accepted exact species match, confidence 99; CC BY 4.0 with attribution. Independent Aqua species-to-catalog object identity Reviewer has NOT signed this association. No inheritance or household field approval.'],
    reviewedAt: null,
  },
  {
    speciesId: 'sp_0467', field: 'identity',
    proposedValue: {scientificName: 'Hyphessobrycon megalopterus'},
    status: 'draft', resolution: null, confidence: 'unknown',
    citationIds: ['m2-focus9-gbif-2354646-hyphessobrycon-megalopterus-identity-20261206'],
    conflictNotes: ['GBIF Backbone Taxonomy 2026-11-18 archived API: usageKey 2354646, accepted exact species match, confidence 99; CC BY 4.0 with attribution. Independent Aqua species-to-catalog object identity Reviewer has NOT signed this association. No inheritance or household field approval.', '2026-12-07 common-name identity CONFLICT / HOLD: historical Aqua fishData sp_0467 display name 黑尾大勾 refers in independent aquarium trade records to Moenkhausia costae (https://www.qtaquahk.com/zh-hant/products/%E9%BB%91%E5%B0%BE%E5%A4%A7%E5%8B%BE ; https://acshop.com.tw/goods.php?id=15486 ; https://www.greenflow.hk/zh-eng/products/costae-tetra-moenkhausia-costae), while Hyphessobrycon megalopterus is black phantom tetra / 黑扯旗 (https://tropicals.cn/species/hyphessobrycon-megalopterus). GBIF exact binomial match cannot validate a disputed Chinese common-name binding. This identity MUST remain draft and cannot become Field Authority or household compatibility data until correct catalog object ownership and distinct taxon mapping are independently reconciled. These are external citation references, not approved reusable source text.', '2026-12-07 catalog display correction: sp_0467 is now named 黑扯旗 (black phantom tetra), retaining Hyphessobrycon megalopterus and all existing taxon-scoped evidence; 黑尾大勾 refers to another traded taxon, Moenkhausia costae. This resolves the display-name mismatch ONLY. Identity remains draft pending original independent Reviewer and Field Authority. No new scientific approval or household-field publication.'],
    reviewedAt: null,
  },
  {
    speciesId: 'sp_0113', field: 'identity',
    proposedValue: {scientificName: 'Epiplatys annulatus'},
    status: 'draft', resolution: null, confidence: 'unknown',
    citationIds: ['m2-focus9-gbif-2348780-epiplatys-annulatus-identity-20261206'],
    conflictNotes: ['GBIF Backbone Taxonomy 2026-11-18 archived API: usageKey 2348780, accepted exact species match, confidence 99; CC BY 4.0 with attribution. Independent Aqua species-to-catalog object identity Reviewer has NOT signed this association. No inheritance or household field approval.'],
    reviewedAt: null,
  },
];

/** Aggregated source-controlled reviews; only reviewed+supported values overlay runtime profiles. */
export const catalogFieldReviews: CatalogFieldReview[] = [
  ...gbifProductionSp0487IdentityFieldReviews,
  ...gbifProductionNext9IdentityFieldReviews,
  ...fishbaseFourCareTempFieldReviews,
  ...fishbaseThreeHomePhFieldReviews,  ...focus9GbifExactIdentityReviewDrafts,
  ...catalogReviewBatch01FieldReviews,
  ...catalogReviewBatch02,
  ...catalogReviewBatch03FieldReviews,
  ...catalogReviewBatch04FieldReviews,
  ...nextWaveMarine01FieldReviews,
  ...nextWaveFreshwater01FieldReviews,
  ...nextWaveFreshwater02FieldReviews,
  ...nextWaveFreshwater03FieldReviews,
  ...nextWaveFreshwater04FieldReviews,
  ...nextWaveUnified02FieldReviews,
  ...nextWaveUnified03FieldReviews,
  ...nextWaveUnified04FieldReviews,
  ...nextWaveUnified05FieldReviews,
  ...nextWaveUnified06FieldReviews,
  ...compatibilityAuthorityPatchFieldReviews,
  ...identityCorrectionsWave21FieldReviews,
  ...identityCorrectionsWave22FieldReviews,
  ...identityCorrectionsWave23FieldReviews,
  ...identityCorrectionsWave24FieldReviews,
  ...identityCorrectionsWave25FieldReviews,
  ...identityCorrectionsWave26FieldReviews,
  ...identityCorrectionsWave27FieldReviews,
  ...identityCorrectionsWave28FieldReviews,
  ...identityCorrectionsWave29FieldReviews,
  ...identityCorrectionsPhase2_01FieldReviews,
  ...identityCorrectionsPhase2_02FieldReviews,
  ...identityCorrectionsPhase2_03FieldReviews,
  ...catalogCorrectionPhase2_04FieldReviews,
  ...behaviorEvidencePhase2_05FieldReviews,
  ...identityCorrectionsPhase2_06FieldReviews,
  ...identityCorrectionsPhase2_07FieldReviews,
  ...identityCorrectionsPhase2_08FieldReviews,
  ...identityCorrectionsPhase2_09FieldReviews,
  ...identityCorrectionsPhase2_10FieldReviews,
  ...identityCorrectionsPhase2_11FieldReviews,
  ...identityCorrectionsPhase2_12FieldReviews,
  ...identityCorrectionsPhase2_13FieldReviews,
  ...identityCorrectionsPhase2_14FieldReviews,
  ...identityCorrectionsPhase2_15FieldReviews,
  ...identityCorrectionsPhase2_21FieldReviews,
  ...identityCorrectionsPhase2_22FieldReviews,
  ...identityCorrectionsPhase2_23FieldReviews,
  ...identityCorrectionsPhase2_25FieldReviews,
  ...identityHoldsPhase2_24FieldReviews,
  ...variantEvidencePhase2_17FieldReviews,
  ...variantEvidencePhase2_18FieldReviews,
  ...variantEvidencePhase2_19FieldReviews,
  ...variantEvidencePhase2_20FieldReviews,
  ...longfinWhiteCloudFirstReviewCandidates,
  ...l240ExactObjectTerritorialityCandidates,
  ...m2GlassCatfishSocialBehaviorDraft,
  ...m2BlackNeonShoalingDraft,
  ...m2BanggaiTerritorialityDraft,
  ...m2SemaprochilodusWildShoalDraft,
  ...m2SphaerichthysAquariumSocialReviewCandidate,
  ...m2BeckfordiCommercialCareGroupDraft,
  ...m2HomeCardinalPhCareDraft,
  ...m2HomeNeonRummyGhDrafts,
  ...m2Existing48GhDrafts,
  ...m2CommercialCc0AquariumHqCareGroupBatch,
];

/** Source content must be read and verified before any field can overlay runtime data. */
export const catalogContentVerifiedSourceIds = new Set([
  ...catalogReviewBatch01VerifiedSourceIds,
  ...catalogReviewBatch02VerifiedSourceIds,
  ...catalogReviewBatch03VerifiedSourceIds,
  ...catalogReviewBatch04VerifiedSourceIds,
  ...nextWaveMarine01VerifiedSourceIds,
  ...nextWaveFreshwater01VerifiedSourceIds,
  ...nextWaveFreshwater02VerifiedSourceIds,
  ...nextWaveFreshwater03VerifiedSourceIds,
  ...nextWaveFreshwater04VerifiedSourceIds,
  ...nextWaveUnified02VerifiedSourceIds,
  ...nextWaveUnified03VerifiedSourceIds,
  ...nextWaveUnified04VerifiedSourceIds,
  ...nextWaveUnified05VerifiedSourceIds,
  ...nextWaveUnified06VerifiedSourceIds,
  ...compatibilityAuthorityPatchVerifiedSourceIds,
  ...identityCorrectionsWave21VerifiedSourceIds,
  ...identityCorrectionsWave22VerifiedSourceIds,
  ...identityCorrectionsWave23VerifiedSourceIds,
  ...identityCorrectionsWave24VerifiedSourceIds,
  ...identityCorrectionsWave25VerifiedSourceIds,
  ...identityCorrectionsWave26VerifiedSourceIds,
  ...identityCorrectionsWave27VerifiedSourceIds,
  ...identityCorrectionsWave28VerifiedSourceIds,
  ...identityCorrectionsWave29VerifiedSourceIds,
  ...identityCorrectionsPhase2_01VerifiedSourceIds,
  ...identityCorrectionsPhase2_02VerifiedSourceIds,
  ...identityCorrectionsPhase2_03VerifiedSourceIds,
  ...catalogCorrectionPhase2_04VerifiedSourceIds,
  ...behaviorEvidencePhase2_05VerifiedSourceIds,
  ...identityCorrectionsPhase2_06VerifiedSourceIds,
  ...identityCorrectionsPhase2_07VerifiedSourceIds,
  ...identityCorrectionsPhase2_08VerifiedSourceIds,
  ...identityCorrectionsPhase2_09VerifiedSourceIds,
  ...identityCorrectionsPhase2_10VerifiedSourceIds,
  ...identityCorrectionsPhase2_11VerifiedSourceIds,
  ...identityCorrectionsPhase2_12VerifiedSourceIds,
  ...identityCorrectionsPhase2_13VerifiedSourceIds,
  ...identityCorrectionsPhase2_14VerifiedSourceIds,
  ...identityCorrectionsPhase2_15VerifiedSourceIds,
  ...identityCorrectionsPhase2_21VerifiedSourceIds,
  ...identityCorrectionsPhase2_22VerifiedSourceIds,
  ...identityCorrectionsPhase2_23VerifiedSourceIds,
  ...identityCorrectionsPhase2_25VerifiedSourceIds,
  ...identityHoldsPhase2_24VerifiedSourceIds,
  ...variantEvidencePhase2_17VerifiedSourceIds,
  ...variantEvidencePhase2_18VerifiedSourceIds,
  ...variantEvidencePhase2_19VerifiedSourceIds,
  ...variantEvidencePhase2_20VerifiedSourceIds,
  ...gbifProductionSp0487IdentityVerifiedSourceIds,
  ...gbifProductionNext9VerifiedSourceIds,
  ...fishbaseFourCareTempVerifiedSourceIds,
  ...fishbaseThreeHomePhVerifiedSourceIds,  // GBIF 2026-11-18 archive (SHA-256 5d9314c4…b5a69830d2): exact taxonomic source content checked.
  // Source verification is NOT independent identity review, rights signoff or Field Authority.
  'm2-focus9-gbif-2411765-pseudomugil-furcatus-identity-20261206',
  'm2-focus9-gbif-2354646-hyphessobrycon-megalopterus-identity-20261206',
  'm2-focus9-gbif-2348780-epiplatys-annulatus-identity-20261206',
]);

export const getCatalogFieldReviews = (speciesId: string) => catalogFieldReviews.filter(item => item.speciesId === speciesId);

export const getApprovedCatalogFieldReviews = (speciesId: string) => getCatalogFieldReviews(speciesId)
  .filter(item => item.usageScope !== 'research_observation'
    && item.status === 'reviewed' && item.resolution === 'supported' && item.citationIds.length > 0
    && item.citationIds.every(citationId => catalogContentVerifiedSourceIds.has(citationId))
    && isCatalogFieldReviewValueValid(item));

/** GH joins the original Reviewer/Field Authority without changing required
 * onboarding families. Rejected alternatives and drafts are non-authoritative;
 * a newer independently reviewed UNKNOWN supersedes stale supported GH.
 */
const latestReviewedCatalogGh = (speciesId: string) => [...getCatalogFieldReviews(speciesId)]
  .reverse().find(item => item.field === 'gh' && item.status === 'reviewed');

export const getApprovedCatalogGhReview = (speciesId: string): CatalogFieldReview | null => {
  const latest = latestReviewedCatalogGh(speciesId);
  if (!latest || latest.resolution !== 'supported') return null;
  return getApprovedCatalogFieldReviews(speciesId).includes(latest) ? latest : null;
};

/** An independently reviewed GH=unknown must NOT fall back to obsolete
 * SpeciesKnowledge just because the numerical GH review itself is missing.
 */
export const isReviewedCatalogGhUnknown = (speciesId: string) => {
  const latest = latestReviewedCatalogGh(speciesId);
  return Boolean(latest && latest.resolution === 'unknown'
    && latest.citationIds.length > 0
    && latest.citationIds.every(id => catalogContentVerifiedSourceIds.has(id))
    && isCatalogFieldReviewValueValid(latest));
};

export const isCatalogSpeciesFieldReady = (speciesId: string) => {
  const reviews = getApprovedCatalogFieldReviews(speciesId);
  return REVIEWABLE_CATALOG_FIELDS.every(field => reviews.some(item => item.field === field));
};

const finiteOrNull = (value: unknown) => typeof value === 'number' && Number.isFinite(value) ? value : null;

/** Apply only reviewed values; malformed or partial records are ignored. */
export const applyApprovedCatalogFieldReviews = (
  profile: SpeciesProfile,
  reviews: CatalogFieldReview[] = getApprovedCatalogFieldReviews(profile.id),
): SpeciesProfile => {
  let next = profile;
  for (const review of reviews.filter(item => item.usageScope !== 'research_observation'
    && item.status === 'reviewed' && item.resolution === 'supported' && item.citationIds.length > 0)) {
    if (!isCatalogFieldReviewValueValid(review)) continue;
    const factEvidence: SpeciesFactEvidence = {
      field: review.field,
      citationIds: review.citationIds,
      reviewStatus: review.status,
      confidence: review.confidence,
    };
    next = {
      ...next,
      evidenceSourceIds: Array.from(new Set([...(next.evidenceSourceIds ?? []), ...review.citationIds])),
      factEvidence: [...(next.factEvidence ?? []).filter(item => item.field !== review.field), factEvidence],
    };
    const value = review.proposedValue;
    if (review.field === 'identity' && typeof value === 'object' && value !== null) {
      const candidate = value as { scientificName?: unknown; baseSpeciesKey?: unknown; variantKey?: unknown };
      next = {
        ...next,
        ...(typeof candidate.scientificName === 'string' ? { scientificName: candidate.scientificName } : {}),
        ...(typeof candidate.baseSpeciesKey === 'string' ? { baseSpeciesKey: candidate.baseSpeciesKey } : {}),
        ...(typeof candidate.variantKey === 'string' ? { variantKey: candidate.variantKey } : {}),
      };
    }
    if (review.field === 'water' && ['freshwater', 'saltwater', 'brackish', 'unknown'].includes(String(value))) {
      next = { ...next, waterType: value as SpeciesProfile['waterType'] };
    }
    if ((review.field === 'temperature' || review.field === 'ph' || review.field === 'adult_size') && typeof value === 'object' && value !== null) {
      const candidate = value as { min?: unknown; max?: unknown };
      const min = finiteOrNull(candidate.min);
      const max = finiteOrNull(candidate.max);
      if (review.field === 'temperature') next = { ...next, waterTemperatureMinC: min, waterTemperatureMaxC: max };
      if (review.field === 'ph') next = { ...next, phMin: min, phMax: max };
      if (review.field === 'adult_size') next = { ...next, adultLengthMinCm: min, adultLengthMaxCm: max };
    }
    if (review.field === 'tank_size' && typeof value === 'object' && value !== null) {
      const candidate = value as { liters?: unknown; lengthCm?: unknown };
      next = { ...next, minTankLiters: finiteOrNull(candidate.liters), minTankLengthCm: finiteOrNull(candidate.lengthCm) };
    }
    if (review.field === 'social_behavior' && typeof value === 'object' && value !== null) {
      const candidate = value as { mode?: unknown; minimumGroupSize?: unknown };
      const modes = ['solitary', 'pair', 'group', 'colony', 'variable', 'unknown'];
      const socialMode = modes.includes(String(candidate.mode)) ? candidate.mode as SpeciesProfile['socialMode'] : 'unknown';
      next = { ...next, socialMode, minimumGroupSize: finiteOrNull(candidate.minimumGroupSize) };
    }
  }
  return next;
};


export const compatibilityDecisionBoundarySpeciesIds = new Set([
  'sp_0047', 'sp_0048', 'sp_0050', 'sp_0051', 'sp_0054', 'sp_0056', 'sp_0057', 'sp_0058',
  'sp_0059', 'sp_0062', 'sp_0105', 'sp_0108', 'sp_0109', 'sp_0119',
  'sp_0130', 'sp_0131', 'sp_0138', 'sp_0139', 'sp_0181',
]);

export const applyCatalogReviewDecisionBoundary = (
  profile: SpeciesProfile,
  reviews: CatalogFieldReview[] = getCatalogFieldReviews(profile.id),
): SpeciesProfile => {
  let next = applyApprovedCatalogFieldReviews(profile, reviews);
  if (!compatibilityDecisionBoundarySpeciesIds.has(profile.id)) return next;

  // Reviews are appended in authority order. A historical reviewed_unknown only
  // invalidates a field when it is still the latest reviewed conclusion for that
  // field; a later supported review must restore the value monotonically.
  const latestReviewedByField = new Map<SpeciesFactKey, CatalogFieldReview>();
  for (const review of reviews) {
    if (review.status !== 'reviewed' || !isCatalogFieldReviewValueValid(review)) continue;
    latestReviewedByField.set(review.field, review);
  }

  for (const review of latestReviewedByField.values()) {
    if (review.resolution !== 'unknown') continue;
    if (review.field === 'water') next = { ...next, waterType: 'unknown' };
    if (review.field === 'temperature') next = { ...next, waterTemperatureMinC: null, waterTemperatureMaxC: null };
    if (review.field === 'ph') next = { ...next, phMin: null, phMax: null };
    if (review.field === 'adult_size') next = { ...next, adultLengthMinCm: null, adultLengthMaxCm: null };
    if (review.field === 'tank_size') next = { ...next, minTankLiters: null, minTankLengthCm: null };
    if (review.field === 'social_behavior') next = { ...next, socialMode: 'unknown', minimumGroupSize: null };
  }
  return next;
};
