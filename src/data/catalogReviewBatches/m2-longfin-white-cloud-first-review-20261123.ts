import type { CatalogFieldReview } from '../catalogFieldReviews';

// Source-bound but UNAPPROVED. Historical user-facing catalog object
// sp_0172 has a distinct long-fin phenotype and must not inherit the entire
// Tanichthys albonubes profile merely because the base scientific name matches.
export const longfinWhiteCloudFirstReviewCandidates: CatalogFieldReview[] = [
  {
    speciesId: 'sp_0172',
    field: 'identity',
    proposedValue: {
      baseSpeciesKey: 'Tanichthys albonubes',
      variantKey: 'Longfin',
    },
    status: 'draft',
    resolution: null,
    confidence: 'medium',
    citationIds: [
      'm2-longfin-white-cloud-jse-2026-genomic-identity',
      'm2-longfin-white-cloud-oata-2026-husbandry',
      'm2-longfin-white-cloud-trade-object',
    ],
    conflictNotes: [
      '2026 JSE genomic analysis of 126 individuals identifies the long-fin Tanichthys albonubes strain as deriving from a different wild lineage than the golden strain and native hatchery stock. This establishes the named ornamental strain but neither verifies the exact lineage of every retail individual nor authorizes blind parent-species care-field inheritance.',
      'OATA current online husbandry page expressly includes long-finned White Cloud Mountain Minnows and a conspecific grouping recommendation; commercial product listings identify the same named longfin trade form, but no record traces this catalog object to an individual sampled by the genomic paper.',
      'Original publisher HTML could not be locally downloaded due TLS failure; source-page SHA and final reuse rights remain unverified. Require explicit individual Reviewer approval; no automatic inheritance even after identity review.',
    ],
    reviewedAt: null,
  },
  {
    speciesId: 'sp_0172',
    field: 'social_behavior',
    proposedValue: {
      mode: 'group',
      minimumGroupSize: 5,
    },
    status: 'draft',
    resolution: null,
    confidence: 'medium',
    citationIds: [
      'm2-longfin-white-cloud-oata-2026-husbandry',
    ],
    conflictNotes: [
      'OATA guidance explicitly covers the long-finned variety of Tanichthys albonubes and recommends groups of at least five; this is a published care recommendation, not a statutory number or positive fish-fish PairRule.',
      'No verified local original-source SHA or independent field-science / rights approval. Do not permit group-size hard stocking rule before Reviewer and CatalogFieldAuthority pass.',
    ],
    reviewedAt: null,
  },
];
