import type { CatalogFieldReview } from '../catalogFieldReviews';

/** Exact-species aquarium husbandry source. Draft only: no independent expert or
 * record-level rights signature yet. Never grant pair compatibility from this. */
export const m2BanggaiTerritorialityDraft: CatalogFieldReview[] = [{
  speciesId: 'sp_0025',
  field: 'territoriality',
  usageScope: 'husbandry_decision',
  proposedValue: { traits: ['conspecific_aggression_after_pair_formation'] },
  status: 'draft',
  resolution: null,
  confidence: 'medium',
  citationIds: ['m2-abwak-2008-banggai-conspecific-pair-aggression'],
  conflictNotes: [
    'Apogonidae Taxon Advisory Group / E. Bruins (Artis Royal Zoo), 2008: Pterapogon kauderni adult pair formation can increase aggression between conspecific individuals under aquarium husbandry.',
    'Conditional intra-specific pairing risk only. This source does not prove aggression toward unrelated fish or negative compatibility with all species.',
    'Publisher PDF bytes preserved outside repository: SHA-256 5ba71bfa5d015b2afd56452ed8fecaf4369c987564625078adb98f59e23834bd. Original use-rights scope and independent scientific field approval remain HOLD.',
    'Independent aquarium-culture corroboration: Hopkins, Ako & Tamaru (University of Hawaii Sea Grant), 2005 manual pp.5-6 describes pair-associated territory and communal-tank aggression. NOAA PDF is publicly discoverable, but original bytes SHA could not be retrieved via Mac due SSL timeout and reuse terms remain unverified. Keep supporting source out of formal citationIds until verified and cleared.',
    'Do not convert specific tank examples into general minimum volumes, derive a positive PairRule, or authorize production field publication.',
  ],
  reviewedAt: null,
}];
