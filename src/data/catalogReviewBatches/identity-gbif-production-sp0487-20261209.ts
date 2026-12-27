import type { CatalogEvidenceSource } from '../../../packages/contracts/src';
import type { CatalogFieldReview } from '../catalogFieldReviews';

// The original independent Reviewer validated the ACTUAL Production UUID, not
// the earlier unrelated local candidate ID. This is an IDENTITY-only authority.
const reviewedAt = '2026-12-09T10:56:49.122Z';
const gbifIdentitySource = {
  id: 'gbif-strict-accepted-2366587-20261209',
  title: 'Boraras brigittae — GBIF Backbone Taxonomy, accepted exact species',
  publisher: 'GBIF Secretariat',
  url: 'https://www.gbif.org/species/2366587',
  sourceType: 'professional_association',
  reviewStatus: 'reviewed',
} satisfies CatalogEvidenceSource;

export const gbifProductionSp0487IdentityVerifiedSourceIds = [gbifIdentitySource.id];

export const gbifProductionSp0487IdentityFieldReviews: CatalogFieldReview[] = [{
  speciesId: 'sp_0487',
  field: 'identity',
  usageScope: 'husbandry_decision',
  proposedValue: {
    scientificName: 'Boraras brigittae',
    baseSpeciesKey: 'Boraras brigittae',
    variantKey: null,
  },
  status: 'reviewed',
  resolution: 'supported',
  confidence: 'high',
  citationIds: [gbifIdentitySource.id],
  conflictNotes: [
    'Production catalogKey sp_0487 is unique and bound to species.id 4436cfb8-5e1d-4a12-8116-09b9afe86e19 at source_version 1.',
    'Immutable GBIF source archive SHA-256 836d6017d1789795b806f18bec5717f78c5f4efd449d16066ea52fe607290d8a records accepted exact species, usageKey 2366587, canonical name Boraras brigittae (CC BY 4.0 GBIF attribution).',
    'Independent ORIGINAL Aqua Reviewer qwen3.5:9b passed the exact schema: taxonomySupport=supported and catalogObjectBinding=supported for this Production UUID; receipt evals/AQUA_T1_PRODUCTION_SP0487_OBJECT_BOUND_INDEPENDENT_REVIEWER_RECEIPT_20261209.json.',
    'Field Authority approves ONLY the digital fish catalog taxonomic identity; no husbandry, stocking, temperature, pH, GH, size, tank-space, group or behavior fact is implied or inherited; this alone never permits a positive PairRule.',
  ],
  reviewedAt,
}];
