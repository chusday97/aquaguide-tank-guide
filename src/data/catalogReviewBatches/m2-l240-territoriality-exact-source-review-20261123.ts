import type { CatalogFieldReview } from '../catalogFieldReviews';

/** Direct L240 source candidate only. The catalog object's identity is already
 * reviewed: do not repeat taxonomy approval or copy L. galaxias care thresholds.
 * A source page is not an independent scientific approval or copyright release.
 */
export const l240ExactObjectTerritorialityCandidates: CatalogFieldReview[] = [
  {
    speciesId: 'sp_0201',
    field: 'territoriality',
    proposedValue: { traits: ['conspecific_territoriality_possible'] },
    status: 'draft',
    resolution: null,
    confidence: 'medium',
    citationIds: ['risk-candidate-l240-samekind-territoriality-20261118'],
    conflictNotes: [
      'ScotCat L240-specific profile says L240 may be territorial toward its own kind when more than one is kept; this supports a conditional conspecific risk lead, not generalized aggression toward every other species.',
      'L240 is explicitly distinguished from L241 and similar L. galaxias forms; do not inherit tank length 150 cm from a different L. galaxias factsheet or invent a fish–fish positive PairRule.',
      'ScotCat publisher content and rights have not received original-byte SHA / source reuse clearance and independent scientific field review. Candidate is not authorized for runtime use.',
    ],
    reviewedAt: null,
  },
];
