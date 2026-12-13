import type { CatalogFieldReview } from '../catalogFieldReviews';

/**
 * Exact taxon, actual CAPTIVE AQUARIUM study, explicitly CC BY 4.0,
 * but NOT a validated general household social-mode recommendation.
 *
 * Zworykin, Müller, Grundmeijer & Pavlov (2024), Environ Biol Fish
 * DOI 10.1007/s10641-024-01530-5. Original Springer PDF
 * SHA256 02eab304b1abb1f2f8cef19d40759417fa377a897eca3585036370b4291268d9.
 * CC BY license: published Rights and permissions section.
 * The paper's experimental tanks and groups are NOT care minima.
 */
export const m2SphaerichthysAquariumSocialReviewCandidate: CatalogFieldReview[] = [{
  speciesId: 'sp_0060',
  field: 'social_behavior',
  // Proposed use is an aquarium husbandry decision, not yet authorized.
  // No social-mode claim can be encoded until independent science approves
  // its generality and a stage/condition scope that the consumer can enforce.
  usageScope: 'husbandry_decision',
  proposedValue: null,
  status: 'draft',
  resolution: null,
  confidence: 'low',
  citationIds: ['m2-springer-2024-sphaerichthys-captive-breeding'],
  conflictNotes: [
    'Zworykin et al. 2024, DOI 10.1007/s10641-024-01530-5, exactly Sphaerichthys osphromenoides. Original article published 9 March 2024 under CC BY 4.0; final rights and science reviewer signoff not supplied.',
    'Aquarium observations, Netherlands 2019–2021: fish maintained in planted 54/70/120 L aquaria, groups of 4–13, 25–27 C, pH 5.5–6.5; 32 spawning events observed. These are the study conditions, NOT safe species-wide min tank / preferred temp-pH ranges / minimum group size.',
    'Reported breeding always occurred in pairs; some pairs reproduced in community aquaria and two pairs bred in separate tanks. The authors did not observe spawning-behavior differences between pairs, small and large groups. This is reproduction-context behavior, not a general peaceful/tankmate guarantee.',
    'Independent scientific Reviewer must decide if this study supports a husbandry social_mode with generality beyond breeding, and whether the existing catalog field schema can encode the reproductive stage and environment. Until then proposedValue=null and neither group/solitary/pair mode nor minimumGroupSize may be granted.',
    'Springer original publisher PDF SHA-256 02eab304b1abb1f2f8cef19d40759417fa377a897eca3585036370b4291268d9. No embedded copyrighted photos, media or entire article copied into code.',
    'The same scientific name is present under catalog object sp_0136. No automatic draft inheritance / identity merge / approval / PairRule. Human record-level reuse signoff and independent Field Authority approval required.',
  ],
  reviewedAt: null,
}];
