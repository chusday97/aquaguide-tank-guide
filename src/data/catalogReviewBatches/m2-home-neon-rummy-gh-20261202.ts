import type { CatalogFieldReview } from '../catalogFieldReviews';

/**
 * Focus-60 home-aquarium GH batch in the ORIGINAL Reviewer -> Field Authority.
 *
 * AquariumHQ publishes its own GH husbandry synthesis under CC0, but Aqua
 * could not obtain original page HTML (Mac HTTP 429): record SHA, independent
 * rights signoff, and husbandry validity remain pending. No third-party table
 * or species photo is copied. These are non-authoritative DRAFTS only.
 *
 * Crucially the true rummy-nose here is Hemigrammus rhodostomus
 * (= Petitella rhodostoma), NOT Petitella bleheri.
 */
export const m2HomeNeonRummyGhDrafts: CatalogFieldReview[] = [
  {
    speciesId: 'sp_0431', field: 'gh', usageScope: 'husbandry_decision',
    proposedValue: { min: 1, max: 10 },
    status: 'draft', resolution: null, confidence: 'low',
    citationIds: ['m2-aquariumhq-cc0-202608-paracheirodon-innesi-gh'],
    conflictNotes: [
      'Exact taxon Paracheirodon innesi, Aqua sp_0431; publisher https://aquariumhq.app/fish/neon-tetra records household general hardness GH 1–10 dGH as AquariumHQ own editorial husbandry synthesis, not a measured laboratory tolerance.',
      'Current Aqua reviewed SpeciesKnowledge GH 1–2 dGH is far narrower. Professional LICG "Karperzalmen" hobbyist information (https://professionals.licg.nl/media/5596/karperzalmen_bijsluiter2_21.pdf) independently lists 1–12 dGH for Paracheirodon innesi; cite as science context only, not reusable source text/data under assumed CC0.',
      'AquariumHQ /sources declares its OWN husbandry editorial under CC0. Exact page HTML returned HTTP 429 on the controlled Mac runner, so source-record SHA and complete rights confirmation remain HOLD. Do not relabel upstream proprietary sources or third-party photographs as CC0.',
      'Reviewer must distinguish ordinary captive long-term values from exceptionally soft breeding or wild blackwater values and verify stable real tank GH; a numeric overlap never grants unconditional fish-to-fish stocking permission.',
      'Original Field Authority has no GH field until the same GH schema and runtime consumer are tested. No approved GH value and no positive PairRule should be published by this draft.',
    ], reviewedAt: null,
  },
  {
    speciesId: 'sp_0433', field: 'gh', usageScope: 'husbandry_decision',
    proposedValue: { min: 1, max: 8 },
    status: 'draft', resolution: null, confidence: 'low',
    citationIds: ['m2-aquariumhq-cc0-202608-hemigrammus-rhodostomus-gh'],
    conflictNotes: [
      'Exact taxon Hemigrammus rhodostomus (= Petitella rhodostoma), Aqua sp_0433; publisher https://aquariumhq.app/fish/rummy-nose-tetra gives editorial household GH 1–8 dGH, distinct from Aqua reviewed GH 2–15 dGH.',
      'AquariumHQ https://aquariumhq.app/compatibility/neon-tetra/rummy-nose-tetra labels this exact two-fish pairing CONDITIONAL and temperature-limited 24–26°C, not an affirmative safety statement. Group sizes, footprint, stage and water quality remain independently required.',
      'The TankmateChecker generic rummy nose is Petitella bleheri, a different taxon. Its GH or positive verdict must NEVER be assigned to this exact rhodostoma record.',
      'AquariumHQ claims CC0 for own editorial synthesis; controlled Mac original HTML returned HTTP 429. Page SHA, exact rights, and independent scientific corroboration of GH 1–8 remain HOLD. Seriously Fish or other restricted prose is reference-only and not copied.',
      'Reviewer must reconcile conflicting 1–8 vs 2–15 GH ranges and distinguish wild, spawning and established captive husbandry. No unreviewed source automatically overrides Field Authority.',
    ], reviewedAt: null,
  },
];
