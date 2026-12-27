import type { CatalogFieldReview } from '../catalogFieldReviews';

/**
 * First net-new, exact-species, open-licensed M2 social observation.
 * This is a research observation of seasonal WILD migrating groups,
 * NOT a household aquarium shoal-size, companion-fish or territorial rule.
 *
 * Nunes et al., PeerJ 11:e15503 (2023), DOI 10.7717/peerj.15503.
 * License: Creative Commons Attribution 4.0, checked against article record.
 * Open full article via NCBI PMC BioC XML, PMC10289084:
 * SHA-256 8f1185bb345c6c1faa617f0c8df6536871f50e36ab23d14a8fd991e0d6048a6b.
 * Discussion passage index 146 SHA-256:
 * 0a86778c5534ea62577a82be51f8d1ce91985e35e3332893ecb896e32333c67e.
 * This mirror is not the publisher's original PDF; do not conflate hashes.
 */
export const m2SemaprochilodusWildShoalDraft: CatalogFieldReview[] = [{
  speciesId: 'sp_0061',
  field: 'social_behavior',
  usageScope: 'research_observation',
  proposedValue: { mode: 'group', minimumGroupSize: null },
  status: 'draft',
  resolution: null,
  confidence: 'medium',
  citationIds: ['m2-peerj-15503-semaprochilodus-wild-shoal'],
  conflictNotes: [
    'Nunes et al. (2023), PeerJ 11:e15503, DOI 10.7717/peerj.15503, exact taxon Semaprochilodus insignis. Study sampled 241 individuals at 11 Amazon sites, included migrating aggregations, and discusses genetically connected seasonal migrating schools.',
    'Field-scope: wild conspecific migration / aggregation observation only. School structure is contextual interpretation of population genetics and prior field literature; no direct household aquarium social minimum or mixed-species test.',
    'Original open full-text NCBI PMC BioC XML SHA-256 8f1185bb345c6c1faa617f0c8df6536871f50e36ab23d14a8fd991e0d6048a6b; paragraph 146 SHA-256 0a86778c5534ea62577a82be51f8d1ce91985e35e3332893ecb896e32333c67e. Mirror XML SHA is NOT publisher PDF SHA.',
    'Article is marked CC BY 4.0. Final record-level commercial reuse and independent scientific applicability signoffs are pending; source is not automatically publishable.',
    'Aqua has another catalog object sp_0137 with the same scientific name. Do not auto-copy this review to that object until identity/duplicate catalog scope is independently approved.',
    'Research observations cannot change stocking, compatible PairRules, minimumGroupSize, predation, territoriality, or general husbandry permissions.',
  ],
  reviewedAt: null,
}];
