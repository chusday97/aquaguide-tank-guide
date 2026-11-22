import type { Phase2AuthorityRecord } from './phase2AuthorityRegistry';

/**
 * Feeding-only bridge for reviewed longfin identities.
 *
 * The longfin identity is already reviewed for each catalog object and the
 * canonical parent has reviewed-supported feeding authority. This batch does
 * not grant environment, space, social or Compatibility inheritance.
 */
export const phase2Batch97Authority: Record<string, Phase2AuthorityRecord> = {
  sp_0240: {
    feeding: {
      status: 'reviewed_supported',
      citationIds: [
        'seriouslyfish-pterophyllum-scalare',
        'aquatic-arts-pterophyllum-scalare-platinum-veiltail-wave29',
        'quality-marine-pterophyllum-scalare-veil-catalog-wave29',
      ],
      factEvidence: 'Reviewed exact-object sources establish Platinum Veiltail/Longfin as a Pterophyllum scalare longfin form. Seriously Fish establishes P. scalare feeding ecology. The bridge is feeding-only: longfin morphology does not authorize parent space/social/tank inheritance.',
    },
  },
  sp_0272: {
    feeding: {
      status: 'reviewed_supported',
      citationIds: [
        'seriouslyfish-pterophyllum-scalare',
        'aquaculture-pterophyllum-scalare-black-veil-wave29',
        'quality-marine-pterophyllum-scalare-veil-catalog-wave29',
      ],
      factEvidence: 'Reviewed exact-object sources establish Black Veil/Longfin as a Pterophyllum scalare longfin form. Seriously Fish establishes P. scalare feeding ecology. The bridge is feeding-only: longfin morphology does not authorize parent space/social/tank inheritance.',
    },
  },
  sp_0155: {
    feeding: {
      status: 'reviewed_supported',
      citationIds: [
        'batch33-fishbase-paracheirodon-innesi',
        'seriouslyfish-paracheirodon-innesi',
        'phase2-12-fishbase-paracheirodon-innesi',
        'phase2-12-aquarium-coop-neon-longfin',
      ],
      factEvidence: 'Reviewed identity evidence links the Longfin catalog object to Paracheirodon innesi. FishBase and Seriously Fish establish the parent taxon feeding ecology. This is a feeding-only bridge and does not release longfin morphology-sensitive space/social fields.',
    },
  },
  sp_0361: {
    feeding: {
      status: 'reviewed_supported',
      citationIds: [
        'seriouslyfish-tanichthys-albonubes',
        'phase2-12-fishbase-tanichthys-albonubes',
        'phase2-12-aquarium-coop-white-cloud-longfin',
      ],
      factEvidence: 'Reviewed identity evidence links the Longfin catalog object to Tanichthys albonubes. Seriously Fish establishes the parent taxon feeding ecology. This is a feeding-only bridge and does not release longfin morphology-sensitive space/social fields.',
    },
  },
};
