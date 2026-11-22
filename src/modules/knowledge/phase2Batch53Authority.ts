import type { Phase2AuthorityRecord } from './phase2AuthorityRegistry';

export const phase2Batch53Authority: Record<string, Phase2AuthorityRecord> = {
  sp_0013: {
    feeding: {
      status: 'reviewed_supported',
      citationIds: ['scotcat-otocinclus-vittatus'],
      factEvidence: 'ScotCat records Otocinclus vittatus as omnivorous, feeding on algae plus tablet, flake and small frozen foods. This supports diet classification and food types, but not a fixed feeding frequency or portion rule.',
    },
    care: { status: 'reviewed_unknown', citationIds: ['scotcat-otocinclus-vittatus'], factEvidence: 'Diet evidence reviewed; full care-card frequency, portion and water-quality claims remain outside this evidence scope.' },
  },
  sp_0475: {
    feeding: {
      status: 'reviewed_supported',
      citationIds: ['suisan-rhodeus-ocellatus-feeding-1985'],
      factEvidence: 'A 1985 gut-content study of Rhodeus ocellatus ocellatus found a diet dominated by diatoms with smaller proportions of crustaceans and green algae, directly supporting an omnivorous/algae-heavy wild diet.',
    },
    care: { status: 'reviewed_unknown', citationIds: ['suisan-rhodeus-ocellatus-feeding-1985'], factEvidence: 'Wild diet evidence does not establish aquarium feeding frequency, portion size, feeding layer, or a complete care card.' },
  },
};
