import type { CatalogFieldReview } from '../catalogFieldReviews';

/** CC BY 4.0 Zenodo source-recorded experimental shoaling candidate.
 * Source: 10.5281/zenodo.17141691; article 10.1038/s42003-026-10861-1.
 * 27 original figure data files have publisher MD5 checksum evidence.
 * A published experiment using shoals of N=16 does NOT establish
 * N=16 as a minimum aquarium care group size. Human/science approval HOLD.
 */
export const m2BlackNeonShoalingDraft: CatalogFieldReview[] = [
  {
    speciesId: 'sp_0470',
    field: 'social_behavior',
    // N=16 is study sample size, never an aquarium minimum or pair permission.
    usageScope: 'research_observation',
    proposedValue: { mode: 'group', minimumGroupSize: null },
    status: 'draft',
    resolution: null,
    confidence: 'medium',
    citationIds: ['m2-zenodo-17141691-h-herbertaxelrodi-shoaling'],
    conflictNotes: [
      '2026 Puy et al. Communications Biology study and original Zenodo source data explicitly examine Hyphessobrycon herbertaxelrodi individuals in conspecific shoals, N=16, across habituated/non-habituated conditions. Supports observed group interactions, not a husbandry minimum.',
      'Official Zenodo record license is CC BY 4.0, 27 original figure datasets were obtained with independently checked publisher MD5 values; three very large raw trajectory files were deliberately not downloaded.',
      'Existing FishBase/BMELF 1998 generic social record is noncommercial and cannot automatically be inherited into a commercial Aqua knowledge base or used as a 2026 minimum group prescription.',
      'Independently model-reviewed source scope is nonauthoritative. Human scientific reviewer and field-level commercial publication authorization remain pending; no social minimum, territoriality or positive mixed-pair rule is approved.',
    ],
    reviewedAt: null,
  },
];
