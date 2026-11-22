import type { Phase2AuthorityRecord } from './phase2AuthorityRegistry';

/**
 * Feeding-only bridges for reviewed trade/geographic/selectively-bred identities.
 *
 * Each object has reviewed identity evidence and a parent taxon with reviewed
 * feeding authority. No Compatibility, environment, space or social
 * inheritance is granted by this batch.
 */
export const phase2Batch98Authority: Record<string, Phase2AuthorityRecord> = {
  sp_0221: {
    feeding: {
      status: 'reviewed_supported',
      citationIds: [
        'seriouslyfish-apistogramma-agassizii',
        'aquarium-glaser-apistogramma-agassizii-fire-red-wave25',
        'aquarium-coop-apistogramma-fire-red-wave25',
      ],
      factEvidence: 'Reviewed object sources establish Fire Red as an Apistogramma agassizii selectively-bred form. Seriously Fish establishes the parent feeding ecology. This is a feeding-only bridge and does not grant parent space/social/tank inheritance.',
    },
  },
  sp_0266: {
    feeding: {
      status: 'reviewed_supported',
      citationIds: [
        'seriouslyfish-altolamprologus-calvus',
        'france-cichlid-altolamprologus-calvus-gold-phase2-01',
        'destin-tanganyika-altolamprologus-calvus-gold-phase2-01',
      ],
      factEvidence: 'Reviewed identity evidence links the Gold/Nkamba Bay object to Altolamprologus calvus. Seriously Fish establishes predatory feeding ecology. This is feeding-only and does not grant parent space/social/tank inheritance.',
    },
  },
  sp_0407: {
    feeding: {
      status: 'reviewed_supported',
      citationIds: [
        'batch19-fishbase-scleropages-formosus',
        'aquaculture-research-scleropages-blood-red-identity-wave22',
        'kkp-scleropages-blood-red-first-grade-wave22',
      ],
      factEvidence: 'Reviewed identity sources establish Blood Red A as a Scleropages formosus trade strain. FishBase establishes parent feeding ecology with life-stage diet differences. This is feeding-only and does not grant parent space/social/tank inheritance.',
    },
  },
  sp_0411: {
    feeding: {
      status: 'reviewed_supported',
      citationIds: [
        'seriouslyfish-channa-stewartii',
        'fishbook-channa-stewartii-karbi-anglong-phase2-07',
        'golden-aquaria-channa-stewartii-karbi-anglong-phase2-07',
      ],
      factEvidence: 'Reviewed identity evidence links Karbi Anglong to Channa stewartii. Seriously Fish establishes predatory feeding ecology. This is feeding-only and does not grant parent space/social/tank inheritance.',
    },
  },
  sp_0143: {
    feeding: {
      status: 'reviewed_supported',
      citationIds: [
        'seriouslyfish-poecilia-reticulata',
        'phase2-13-ufc-guppy-grass-lines',
        'phase2-13-gfi-red-grass-guppy',
      ],
      factEvidence: 'Reviewed strain evidence links Red Grass to Poecilia reticulata. Seriously Fish establishes parent feeding ecology and notes modern aquarium strains accept most foods offered. This bridge is feeding-only.',
    },
  },
  sp_0144: {
    feeding: {
      status: 'reviewed_supported',
      citationIds: [
        'seriouslyfish-poecilia-reticulata',
        'phase2-13-ufc-guppy-grass-lines',
        'phase2-13-mas-blue-grass-guppy',
      ],
      factEvidence: 'Reviewed strain evidence links Blue Grass to Poecilia reticulata. Seriously Fish establishes parent feeding ecology and notes modern aquarium strains accept most foods offered. This bridge is feeding-only.',
    },
  },
};
