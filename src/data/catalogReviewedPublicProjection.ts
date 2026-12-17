/**
 * Browser-safe projection of the ORIGINAL Reviewer -> Field Authority.
 *
 * The generated module contains only verified-source, reviewed decisions.
 * This module must NEVER import catalogFieldReviews, catalogReviewBatches,
 * catalogReviewSourceCandidates, or their unreviewed rights/conflict notes.
 *
 * Source review and permission to publish third-party material are separate:
 * this snapshot is NOT a license approval or a new Field Authority.
 */
import { reviewedPublicSnapshot } from './catalogReviewedPublicProjection.generated';

export type PublicReviewedFieldKey =
  | 'identity' | 'water' | 'temperature' | 'ph' | 'gh'
  | 'adult_size' | 'tank_size' | 'social_behavior'
  | 'territoriality' | 'predation' | 'breeding_behavior';

export type PublicReviewedFieldResolution = 'supported' | 'unknown';

export type PublicReviewedFieldSnapshot = Readonly<{
  metadata: Readonly<{
    schema: 'aqua_reviewed_public_v1';
    sourceCatalogSHA256: string;
    sourceCandidatesSHA256: string;
    recordsSHA256: string;
    recordCount: number;
    supportedCount: number;
    reviewedUnknownCount: number;
    ghApprovedCount: number;
    ghUnknownCount: number;
  }>;
  species: readonly string[];
  /** Verified citation identifiers only; URLs and source licensing notes are forbidden. */
  sources: readonly string[];
  fields: readonly PublicReviewedFieldKey[];
  /** Original Reviewer order. 1=supported, 0=reviewed unknown. */
  rows: readonly (readonly [
    speciesIndex: number,
    fieldIndex: number,
    supported: 0 | 1,
    reviewedValue: unknown,
    citationIndices: readonly number[],
    confidence: 'high' | 'medium' | 'low' | 'unknown',
    reviewedAt: string | null,
    provenance: 'direct' | 'inherited',
  ])[];
}>;

export type PublicReviewedFieldDecision = Readonly<{
  speciesId: string;
  field: PublicReviewedFieldKey;
  status: 'reviewed';
  resolution: PublicReviewedFieldResolution;
  /** No value is ever published for independently reviewed unknown fields. */
  proposedValue: unknown;
  /** Every identifier was source-verified when the snapshot was generated. */
  citationIds: readonly string[];
  /** Sanitized source-review metadata; not a commercial content license. */
  confidence: 'high' | 'medium' | 'low' | 'unknown';
  reviewedAt: string | null;
  provenance: 'direct' | 'inherited';
}>;

export const PUBLIC_REVIEWED_FIELD_PROVENANCE = Object.freeze({
  ...reviewedPublicSnapshot.metadata,
  rightsGate: 'independent_release_signoff_required' as const,
});

/** Return a defensive frozen value so consumers cannot accidentally mutate
 * the reviewed snapshot or treat a draft as a writable record. */
const freezeApprovedValue = (value: unknown): unknown => {
  if (Array.isArray(value)) {
    return Object.freeze(value.map(item => freezeApprovedValue(item)));
  }
  if (value && typeof value === 'object') {
    return Object.freeze(Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, freezeApprovedValue(item)]),
    ));
  }
  return value;
};

const bySpecies = new Map<string, readonly PublicReviewedFieldDecision[]>();
const working = new Map<string, PublicReviewedFieldDecision[]>();

for (const [speciesIndex, fieldIndex, supported, rawValue, citationIndices, confidence, reviewedAt, provenance] of reviewedPublicSnapshot.rows) {
  const speciesId = reviewedPublicSnapshot.species[speciesIndex];
  const field = reviewedPublicSnapshot.fields[fieldIndex];
  if (!speciesId || !field || (supported !== 0 && supported !== 1)
    || !citationIndices.length || (supported === 0 && rawValue !== null)
    || !['high','medium','low','unknown'].includes(confidence)
    || (reviewedAt !== null && !/^\d{4}-\d{2}-\d{2}T/.test(reviewedAt))
    || (provenance !== 'direct' && provenance !== 'inherited')) continue;
  const citations = citationIndices.map(index => reviewedPublicSnapshot.sources[index]);
  if (citations.some(citation => !citation || citation.includes('://'))) continue;
  const record: PublicReviewedFieldDecision = Object.freeze({
    speciesId,
    field,
    status: 'reviewed' as const,
    resolution: supported === 1 ? 'supported' as const : 'unknown' as const,
    proposedValue: supported === 1 ? freezeApprovedValue(rawValue) : null,
    citationIds: Object.freeze(citations),
    confidence,
    reviewedAt,
    provenance,
  });
  const list = working.get(speciesId) ?? [];
  list.push(record);
  working.set(speciesId, list);
}
for (const [speciesId, records] of working) bySpecies.set(speciesId, Object.freeze(records));

/** Includes reviewed unknown, so consumers can prevent obsolete approved
 * values from overriding a newer independent "unknown" decision. */
export const getPublicReviewedCatalogFieldDecisions = (
  speciesId: string,
): readonly PublicReviewedFieldDecision[] => bySpecies.get(speciesId) ?? [];

export const getPublicApprovedCatalogFieldReviews = (
  speciesId: string,
): readonly PublicReviewedFieldDecision[] => getPublicReviewedCatalogFieldDecisions(speciesId)
  .filter(record => record.resolution === 'supported');

export const getPublicReviewedUnknownCatalogFields = (
  speciesId: string,
): readonly PublicReviewedFieldDecision[] => getPublicReviewedCatalogFieldDecisions(speciesId)
  .filter(record => record.resolution === 'unknown');

/** The final VERIFIED reviewed decision wins. Draft and rejected records
 * are omitted from the snapshot, and cannot be injected as new authority. */
export const getPublicLatestReviewedFieldDecision = (
  speciesId: string,
  field: PublicReviewedFieldKey,
): PublicReviewedFieldDecision | null => {
  const rows = getPublicReviewedCatalogFieldDecisions(speciesId);
  for (let index = rows.length - 1; index >= 0; index -= 1) {
    if (rows[index].field === field) return rows[index];
  }
  return null;
};

/** The existing sociability citation was explicitly withdrawn as prey evidence.
 * An ordinary historical unknown is not a withdrawal. This exact correction
 * must not be overridden by an older Git/DB profile or counted as no-risk.
 */
export const hasWithdrawnCatalogPredationEvidence = (speciesId: string): boolean => {
  if (speciesId !== 'sp_0129') return false;
  const latest = getPublicLatestReviewedFieldDecision(speciesId, 'predation');
  return latest?.resolution === 'unknown'
    && latest.reviewedAt === '2026-12-18T00:00:00+08:00'
    && latest.citationIds.includes('journal-ethology-zacco-platypus-sociability');
};

export const applyWithdrawnCatalogPredationEvidence = <T extends {
  behaviorTraits: string[];
  predationTargets: string[];
  requiredFacts?: readonly string[];
}>(speciesId: string, profile: T): T => {
  if (!hasWithdrawnCatalogPredationEvidence(speciesId)) return profile;
  return {
    ...profile,
    behaviorTraits: profile.behaviorTraits.filter(trait => trait !== 'predatory'),
    predationTargets: profile.predationTargets.filter(target => target !== 'small_fish'),
    ...(profile.requiredFacts ? { requiredFacts: profile.requiredFacts.filter(fact => fact !== 'predation') } : {}),
  };
};

/** Exact-species GH is OPTIONAL. A later reviewed unknown must override
 * a historically supported GH value, never silently "fall back" to it. */
export const getPublicApprovedCatalogGhReview = (
  speciesId: string,
): PublicReviewedFieldDecision | null => {
  const latest = getPublicLatestReviewedFieldDecision(speciesId, 'gh');
  return latest?.resolution === 'supported' ? latest : null;
};

export const isPublicReviewedCatalogGhUnknown = (speciesId: string): boolean =>
  getPublicLatestReviewedFieldDecision(speciesId, 'gh')?.resolution === 'unknown';
