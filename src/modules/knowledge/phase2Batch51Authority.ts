import type { Phase2AuthorityRecord } from './phase2AuthorityRegistry';

type Subject = { source: string; title: string; factEvidence: string };

export const phase2Batch51Subjects: Record<string, Subject> = {
  sp_0435: { source: 'seriouslyfish-danio-rerio', title: 'Danio rerio feeding review', factEvidence: 'Seriously Fish describes wild Danio rerio as a micropredator and supports a balanced aquarium diet of quality dried foods plus small live/frozen Daphnia, Artemia and bloodworm.' },
  sp_0436: { source: 'seriouslyfish-poecilia-reticulata', title: 'Poecilia reticulata feeding review', factEvidence: 'Seriously Fish records wild Poecilia reticulata as primarily insectivorous while modern tank-bred fish accept most aquarium foods; this supports a broad omnivorous/insectivorous feeding classification but not a fixed feeding schedule.' },
  sp_0437: { source: 'seriouslyfish-poecilia-sphenops', title: 'Poecilia sphenops feeding review', factEvidence: 'Seriously Fish describes Poecilia sphenops as omnivorous, feeding on zoobenthos and detritus, and recommends that a good portion of the aquarium diet consist of vegetable matter.' },
  sp_0438: { source: 'seriouslyfish-xiphophorus-hellerii', title: 'Xiphophorus hellerii feeding review', factEvidence: 'Seriously Fish describes Xiphophorus hellerii as a generalised omnivore and recommends quality dried foods together with small live/frozen Daphnia, Artemia and bloodworm.' },
  sp_0439: { source: 'seriouslyfish-puntigrus-tetrazona', title: 'Puntigrus tetrazona feeding review', factEvidence: 'Seriously Fish describes Puntigrus tetrazona as probably omnivorous and recommends small live/frozen foods plus quality dried flakes or granules with some plant content.' },
  sp_0443: { source: 'seriouslyfish-corydoras-panda', title: 'Corydoras panda feeding review', factEvidence: 'Seriously Fish describes Corydoras panda as omnivorous and recommends a quality sinking pellet or tablet as the staple diet, supplemented with live/frozen Daphnia, Artemia and bloodworm.' },
  sp_0444: { source: 'seriouslyfish-trichopodus-leerii', title: 'Trichopodus leerii feeding review', factEvidence: 'Seriously Fish describes Trichopodus leerii as unfussy and accepting most foods offered; this supports broad feeding tolerance but does not establish a fixed feeding schedule or portion rule.' },
  sp_0446: { source: 'seriouslyfish-pterophyllum-scalare', title: 'Pterophyllum scalare feeding review', factEvidence: 'Seriously Fish describes Pterophyllum scalare as omnivorous, with wild fish feeding mainly on zoobenthos, and notes that aquarium fish accept pellet or flake foods and relish live or frozen foods.' },
  sp_0451: { source: 'seriouslyfish-astronotus-ocellatus', title: 'Astronotus ocellatus feeding review', factEvidence: 'Seriously Fish describes Astronotus ocellatus as a generalised omnivore with a preference for meatier foods and supports quality cichlid pellets supplemented with live/frozen foods while cautioning against mammalian/avian meat and long-term feeder fish.' },
};

export const phase2Batch51Authority = Object.fromEntries(
  Object.entries(phase2Batch51Subjects).map(([id, subject]) => [id, {
    feeding: { status: 'reviewed_supported', citationIds: [subject.source], factEvidence: subject.factEvidence },
    care: { status: 'reviewed_unknown', citationIds: [subject.source], factEvidence: subject.title + ' was reviewed for diet evidence only; it does not by itself establish the full species-specific care card.' },
  } satisfies Phase2AuthorityRecord]),
) as Record<string, Phase2AuthorityRecord>;
