import type { CatalogFieldReview } from '../catalogFieldReviews';

/**
 * Three exact-species aquarium husbandry values from one open, explicitly
 * CC0-dedicated EDITORIAL dataset. This is batch source intake, not field approval.
 *
 * AquariumHQ declares its own husbandry synthesis under CC0 at
 * https://aquariumhq.app/sources and describes these numbers as EDITORIAL
 * positions rather than measured, independently replicated welfare minima.
 * Every official profile's scientific name, group type, stated minimum,
 * source class and review date was checked separately.
 *
 * Avoid: fish images, copies of source prose, 3rd-party restricted upstream
 * tables, any automatic approval of "none recorded" territoriality, any
 * green PairRule, or inheritance between related species.
 *
 * Original HTML could not be retrieved from the Mac runner (HTTP 429);
 * per-record SHA and independent biological corroboration remain HOLD.
 */
export const m2CommercialCc0AquariumHqCareGroupBatch: CatalogFieldReview[] = [
  {
    speciesId: 'sp_0106', field: 'social_behavior', usageScope: 'husbandry_decision',
    // The source suggests 2+, but an independent risk assessment does not establish a social minimum.
    // Do not expose 2 as an experimentally demonstrated welfare floor.
    proposedValue: { mode: 'variable', minimumGroupSize: null },
    status: 'draft', resolution: null, confidence: 'low',
    citationIds: ['m2-aquariumhq-cc0-202608-rope-fish-social'],
    conflictNotes: [
      'Exact Erpetoichthys calabaricus; AquariumHQ Rope fish official care record says a loose group, at least 2 in an aquarium. Page last reviewed 2026-08-10.',
      'This is AquariumHQ own husbandry editorial CC0 recommendation (https://aquariumhq.app/sources), explicitly NOT an experimentally established universal minimum. Reviewer must check adult 37-40 cm size, adequate 140 cm footprint, escape-proof surface breathing access, individual/captive grouping behavior and scientific independent corroboration.',
      'Independent counterevidence / SCIENCE_HOLD: USFWS Reedfish Ecological Risk Screening Summary p. 6, quoting Miedler 1999, describes NO DEFINED SOCIAL SYSTEM and aquarium aggregation. Public risk review URL https://www.fws.gov/sites/default/files/documents/Ecological-Risk-Screening-Summary-Reedfish.pdf, p.6. This supports possible aggregation only, not an obligatory group of two. Keep AquariumHQ 2+ as its editorial claim, not a universal numeric candidate. Reference is not an independent study establishing a stocking threshold.',
      'Do not infer that 2 fish fit any tank or that a "peaceful" group is safely compatible with smaller fish; no predation or PairRule is approved by this candidate.',
      'Original provider HTML retrieval on Mac returned HTTP 429, therefore source file SHA and record-level rights confirmation remain HOLD; site HTML or photos were not copied.',
    ], reviewedAt: null,
  },
  {
    speciesId: 'sp_0134', field: 'social_behavior', usageScope: 'husbandry_decision',
    // Distinct specialist aquarium sources recommend 5+, 6+, 8+, not one unique hard limit.
    proposedValue: { mode: 'group', minimumGroupSize: null },
    status: 'draft', resolution: null, confidence: 'low',
    citationIds: ['m2-aquariumhq-cc0-202608-threadfin-rainbowfish-social'],
    conflictNotes: [
      'Exact Iriatherina werneri; AquariumHQ Threadfin rainbowfish official care record says shoaling, at least 8, with female-biased sex ratio for displaying males. Page last reviewed 2026-08-10.',
      'AquariumHQ classifies its minimum-group field as an OWN EDITORIAL opinion with low scientific confidence, CC0 dedication for own husbandry synthesis. Not a trial-supported welfare threshold.',
      'Independent reference-only contrast / MINIMUM_SCOPE_UNRESOLVED: ANGFA Home of the Rainbowfish long-term keeper reports 5+ in 60 cm or larger aquarium (https://www.rainbowfish.angfa.org.au/rainbowfish_species/iriatherina/iriatherina_werneri.html); Aquagreen commercial breeder recommends 6+ (https://aquagreen.com.au/plant_data/Iriatherina_werneri.html); DSS Aquatics recommends 8+ with 20 gallon long (https://dssaquatics.com/resources/species-profiles/iriatherina-werneri/), but DSS explicitly cross-checks restricted FishBase/Seriously Fish and is NOT a licensed data source for reuse. External references are for human science comparison ONLY. Exact universal floor not established; leave minimumGroupSize=null.',
      'Independent Reviewer must check sex ratio, adults vs juveniles, slow current, delicate fins, small-food requirement and other husbandry source concordance before any advice or compatibility use.',
      'Original provider HTML retrieval on Mac returned HTTP 429; no original HTML SHA or final record-level rights confirmation yet. Do not copy photos/third-party content or approve pair rule.',
    ], reviewedAt: null,
  },
  {
    speciesId: 'sp_0472', field: 'social_behavior', usageScope: 'husbandry_decision',
    proposedValue: { mode: 'group', minimumGroupSize: 6 },
    status: 'draft', resolution: null, confidence: 'low',
    citationIds: ['m2-aquariumhq-cc0-202608-penguin-tetra-social'],
    conflictNotes: [
      'Exact Thayeria boehlkei; AquariumHQ Penguin tetra official care record says minimum 6, better group 8+, with fin-nipping risk in small groups. Page last reviewed 2026-08-10.',
      'AquariumHQ identifies minimum-group as an OWN CC0 EDITORIAL position, moderate site confidence but not a published biological measurement. Current field schema cannot encode distinct minimum 6 vs better welfare 8+, so no single value is authoritative until independently reviewed.',
      'Independent reference-only contrast / HUSBANDRY_CONVERGENCE: Seriously Fish exact Thayeria boehlkei profile (https://www.seriouslyfish.com/species/thayeria-boehlkei) recommends 6+ and ideally 10+; AquariumHQ own CC0 editorial profile recommends 6+ and better 8+. This convergence supports presenting 6 only as the source-authored lower-bound *recommendation*, NOT an experimental or guaranteed welfare threshold. Seriously Fish is reference-only; its database/prose cannot be ingested for commercial reuse without written permission.',
      'Reviewer must determine whether a basic minimum 6 or a stronger 8+/10+ care recommendation is supported, and whether the existing social_behavior schema loses important welfare conditions; cannot convert absent territorial notes into "safe".',
      'Original HTML not obtained (Mac HTTP 429); source SHA/record-level rights and independent scientific corroboration still pending. No PairRule, source prose, third-party photo or permanent tank addition.',
    ], reviewedAt: null,
  },
];
