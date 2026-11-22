import type { Phase2AuthorityRecord } from './phase2AuthorityRegistry';

export const phase2Batch67Authority: Record<string, Phase2AuthorityRecord> = {
  sp_0047: {
    feeding: {
      status: 'reviewed_supported',
      citationIds: ['batch18-fishbase-tachysurus-fulvidraco'],
      factEvidence: 'FishBase records Tachysurus/Pseudobagrus fulvidraco feeding on the bottom on insects, especially trichopterans and chironomids, mollusks and occasionally fishes; diet-composition records also show zoobenthos and fish prey.',
    },
    care: {
      status: 'reviewed_unknown',
      citationIds: ['batch18-fishbase-tachysurus-fulvidraco'],
      factEvidence: 'The reviewed FishBase evidence supports natural diet and bottom-feeding behavior, but does not establish universal aquarium feeding frequency, portion size, formulated-food recipe or avoid-food rules.',
    },
  },
};
