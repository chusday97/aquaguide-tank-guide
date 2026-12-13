import type { CatalogFieldReview } from '../catalogFieldReviews';

/** CC BY scientific sources staged only. As of 2026-11-28, both ORIGINAL
 * publisher PDFs exist in protected Aqua-Recovery and their SHA-256 hashes
 * match the original reviewer manifest (2/2); publisher sites explicitly
 * declare CC BY. This is source provenance QA, NOT final field-level usage
 * rights signoff, independent scientific approval, or FieldAuthority.
 * Do not include either citation in verified runtime IDs until all gates pass.
 */
export const m2GlassCatfishSocialBehaviorDraft: CatalogFieldReview[] = [
  {
    speciesId: 'sp_0458',
    field: 'social_behavior',
    proposedValue: { mode: 'group', minimumGroupSize: null },
    status: 'draft',
    resolution: null,
    confidence: 'medium',
    citationIds: [
      'm2-ccby-gong2025-kryptopterus-schooling',
      'm2-ccby-smith2023-kryptopterus-welfare',
    ],
    conflictNotes: [
      'Gong et al. 2025 (DOI 10.1088/1748-3190/ae17fd) experimentally observed coordinated schooling in exact Kryptopterus vitreolus; the context is controlled swimming under different oxygen saturation, not household aquarium stocking.',
      'Smith 2023 (DOI 10.3390/ani13162548) explicitly names Kryptopterus vitreolus as an example of a schooling/shoaling species for which conspecific interaction should be facilitated; no species-specific numeric group minimum or safe pair claim follows.',
      '2026-11-28 publisher-source reconciliation: both original stored PDF files SHA-256 match the exact original Reviewer manifest (2/2). Aberystwyth institution repository (Gong) and MDPI official article (Smith) each publish CC BY licence declarations. Objective source integrity + public licence evidence is now verified; final record-specific use/attribution rights signoff and independent scientific Field Authority signature remain PENDING. Supabase private staging stays scope_hold, rights_verified=false. Evidence: evals/AQUA_M2_SP0458_PUBLISHER_ORIGINAL_RIGHTS_SCOPE_20261128.json.',
      'No minimumGroupSize, tank length, territoriality or positive species pairing can be inferred. Separate review and browser verification are required before approving a field.',
    ],
    reviewedAt: null,
  },
];
