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
  conflictNotes: ["GBIF CC BY 4.0 taxonomy source. The accepted species identity is reviewed for this catalog record only; it does not prove a particular trade strain, household care parameters, positive compatibility, or stocking authorization."],
  reviewedAt,
}];