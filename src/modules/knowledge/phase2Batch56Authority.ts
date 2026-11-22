import type { Phase2AuthorityRecord } from './phase2AuthorityRegistry';

export const phase2Batch56Authority: Record<string, Phase2AuthorityRecord> = {
  sp_0120: {
    feeding: {
      status: 'reviewed_supported',
      citationIds: ['batch20-fishbase-gymnotus-carapo'],
      factEvidence: 'FishBase exact-taxon records Gymnotus carapo feeding mainly at night on worms, insects, shrimps, small fishes and some plant matter. This supports an animal-prey-biased omnivorous feeding classification while keeping predation risk independently high.',
    },
    care: {
      status: 'reviewed_unknown',
      citationIds: ['batch20-fishbase-gymnotus-carapo'],
      factEvidence: 'The feeding record does not by itself establish aquarium feeding frequency, portion size, feeding layer, or a complete care protocol.',
    },
  },
};
