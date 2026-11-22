import type { Phase2AuthorityRecord } from './phase2AuthorityRegistry';

type Subject = { source: string; factEvidence: string };

export const phase2Batch55Subjects: Record<string, Subject> = {
  sp_0053: { source: 'seriouslyfish-gastrodermus-pygmaeus', factEvidence: 'Seriously Fish documents Gastrodermus pygmaeus taking appropriately small dried foods plus a good proportion of small live/frozen foods such as sifted Daphnia and Artemia nauplii, with the species frequently swimming in midwater.' },
  sp_0058: { source: 'seriouslyfish-neolamprologus-multifasciatus', factEvidence: 'Seriously Fish states that live and frozen foods should form the bulk of the diet for Neolamprologus multifasciatus, while dried foods are usually accepted.' },
  sp_0059: { source: 'seriouslyfish-macropodus-opercularis', factEvidence: 'Seriously Fish reports Macropodus opercularis likely preys on insect larvae and recommends small live/frozen Daphnia, Artemia, white worm and grindal worm, with high-quality dried foods also accepted by many commercial strains.' },
  sp_0062: { source: 'seriouslyfish-bario-sanctaefilomenae', factEvidence: 'Seriously Fish records Bario sanctaefilomenae (formerly Moenkhausia sanctaefilomenae) as taking small live/frozen foods together with dried flakes and granules, with vegetable matter also recommended.' },
};

export const phase2Batch55Authority = Object.fromEntries(
  Object.entries(phase2Batch55Subjects).map(([id, subject]) => [id, {
    feeding: { status: 'reviewed_supported', citationIds: [subject.source], factEvidence: subject.factEvidence },
    care: { status: 'reviewed_unknown', citationIds: [subject.source], factEvidence: 'This source was reviewed for feeding evidence only; feeding frequency, portion size and the complete care card are not automatically promoted.' },
  } satisfies Phase2AuthorityRecord]),
) as Record<string, Phase2AuthorityRecord>;
