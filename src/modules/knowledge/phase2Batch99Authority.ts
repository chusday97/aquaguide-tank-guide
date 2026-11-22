import type { Phase2AuthorityRecord } from './phase2AuthorityRegistry';

/**
 * Parent feeding authority for the final explicit-parent variant gaps.
 *
 * These records establish only feeding authority. Variant identity provenance
 * remains separate, and no environment/space/social/Compatibility facts are
 * promoted by this batch.
 */
export const phase2Batch99Authority: Record<string, Phase2AuthorityRecord> = {
  sp_0116: {
    feeding: {
      status: 'reviewed_supported',
      citationIds: [
        'batch19-fishbase-scleropages-formosus',
        'batch19-fishbase-scleropages-formosus-green',
      ],
      factEvidence: 'FishBase establishes Scleropages formosus as a predatory feeder with life-stage diet shift: juveniles take surface insects while adults take fishes and smaller vertebrates. The reviewed Green Arowana identity source anchors this catalog object to that taxon. No fixed household menu, frequency or portion is inferred.',
    },
  },
  sp_0214: {
    feeding: {
      status: 'reviewed_supported',
      citationIds: [
        'wave05-seriouslyfish-pelvicachromis-pulcher',
        'batch12-fishbase-pelvicachromis-pulcher-albino',
      ],
      factEvidence: 'Seriously Fish establishes Pelvicachromis pulcher feeding as a varied diet accepting quality dried foods plus live/frozen foods. The reviewed Albino identity source anchors this catalog object to P. pulcher. Feeding only; breeding-territory and space semantics are not inherited here.',
    },
  },
};
