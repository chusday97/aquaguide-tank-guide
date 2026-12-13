import type { CatalogFieldReview } from '../catalogFieldReviews';

/**
 * First exact-taxon prescriptive aquarium husbandry field from a source that
 * expressly publishes its OWN species data under CC BY 4.0. Draft != permission.
 *
 * TankmateChecker (2026-11-14) explicitly names Nannostomus beckfordi and
 * recommends groups of 6+. The number is an authored care recommendation,
 * unlike experimental N in the previous wild-shoaling or captive-spawning studies.
 *
 * IMPORTANT: Site content draws on multiple sources including FishBase (NC) and
 * Seriously Fish (written consent required). Their claim of independent table
 * authorship and CC BY 4.0 does not itself prove upstream data provenance.
 * Independent original-record rights and scientific corroboration are PENDING.
 * Do not promote or copy any third-party photos or 4,851 generated pair verdicts.
 */
export const m2BeckfordiCommercialCareGroupDraft: CatalogFieldReview[] = [{
  speciesId: 'sp_0473',
  field: 'social_behavior',
  usageScope: 'husbandry_decision',
  proposedValue: { mode: 'group', minimumGroupSize: 6 },
  status: 'draft',
  resolution: null,
  confidence: 'low',
  citationIds: ['m2-tankmatechecker-2026-nannostomus-beckfordi-social'],
  conflictNotes: [
    'Exact binomial Nannostomus beckfordi on https://tankmatechecker.com/fish/pencilfish/ (site says care figures checked October 2026, updated November 14 2026). The page explicitly advises a group of 6+ in an aquarium; this is a prescriptive HUSBANDRY minimum candidate, not an experiment size.',
    'The source separately lists 75-82 F, pH 5-7.5 and a 15-gallon minimum tank. These values are NOT proposed here: they require independently approved temperature, pH and tank_size fields and unit/context checks.',
    'Official https://tankmatechecker.com/terms/ and /how-we-check/ expressly place the own species table and 4,851 pair verdicts under CC BY 4.0, with credit/link; the fish illustrations are excluded. Record-specific use, upstream ownership, and exact attribution must be independently signed.',
    'Original publisher HTML raw SHA is not available from the controlled Mac network due TLS failure; web source and dated official licence were checked independently. Obtain original HTML/snapshot SHA before final rights signoff. No scraped source body or image entered the repo.',
    'The editorial page says its independent facts were checked against FishBase CC BY-NC, Seriously Fish restricted, and other guides; their downstream provenance is NOT resolved by a blanket CC BY badge. Do not copy, relicense, or infer authority from those upstream records.',
    'Cross-source minimum group divergence: TankmateChecker 6+; DSS Aquatics husbandry recommends 8 minimum/10+ ideal; Seriously Fish prefers ideally 10+; historical FishBase cites 5+. DSS/SF/FishBase are reference-only and NOT commercially reusable source payloads here. Reviewer must distinguish absolute lower bound from recommended welfare optimum and avoid synthesizing a false universal threshold.',
    'A separate independent professional Reviewer must check the recommendation against a second source and its life-stage/tank-size scope. Until reviewed+supported and final rights signoff, do not publish minimumGroupSize 6, produce a green PairRule, or allow add-to-tank.',
  ],
  reviewedAt: null,
}];
