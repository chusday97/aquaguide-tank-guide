import type { CatalogFieldReview } from '../catalogFieldReviews';

/** Existing 308-source snapshot, exact P. axelrodi household pH candidate.
 * Site-owned data claims CC BY 4.0 but upstream rightsVerified=false.
 * Draft is visible only to the EXISTING Reviewer and cannot change runtime.
 */
export const m2HomeCardinalPhCareDraft: CatalogFieldReview[] = [{
  speciesId: 'sp_0432',
  field: 'ph',
  usageScope: 'husbandry_decision',
  proposedValue: { min: 4.6, max: 7.0 },
  status: 'draft',
  resolution: null,
  confidence: 'low',
  citationIds: ['m2-tankmatechecker-2026-paracheirodon-axelrodi-household-ph'],
  conflictNotes: [
    'Exact Paracheirodon axelrodi, Aqua sp_0432; existing 308-source private snapshot tankmate:cardinal-tetra, publisher https://tankmatechecker.com/fish/cardinal-tetra/ HTML SHA ae05ed28291cac1eda80db55016c8b54281da01341d360175890e7a870c88a8b.',
    'Publisher household pH 4.6–7 conflicts with existing reviewed environmental pH 4–6 and catalog display pH 5–6. These are different applicability claims; value is not a proven captive long-term optimum or an automatic correction.',
    'Publisher says site-owned species table CC BY 4.0 (https://tankmatechecker.com/terms/ and /how-we-check/), but existing snapshot explicitly rightsVerified=false due unresolved upstream FishBase CC BY-NC and Seriously Fish restricted sources; record-specific ownership and attribution require independent rights signoff.',
    'No copyrighted paragraph, fish images, site pair verdicts or FishBase content is copied into this proposal. Independent care-science and identity checks still required through the original Reviewer → Field Authority.',
    'External TankmateChecker labels cardinal tetra + panda cory as Yes With Care, not unconditional positive. Even approving an expanded pH range does not override direct pair evidence, verified tank conditions, behavior risks or adult/life stages.',
    'The same publisher generic rummy-nose entry refers to Petitella bleheri, not Aqua sp_0433 Petitella rhodostoma; do not reuse that source for GH or exact positive pair evidence.',
  ],
  reviewedAt: null,
}];
