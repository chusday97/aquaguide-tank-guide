import type { Phase2AuthorityRecord } from './phase2AuthorityRegistry';

type Subject = { sources: string[]; title: string; factEvidence: string };

export const phase2Batch52Subjects: Record<string, Subject> = {
  sp_0014: { sources: ['seriouslyfish-corydoras-aeneus'], title: 'Osteogaster aenea / Corydoras aeneus feeding review', factEvidence: 'Seriously Fish describes bronze corys as foraging omnivores accepting sinking dried foods and small live/frozen foods, and explicitly warns that they must not be expected to survive on leftovers.' },
  sp_0433: { sources: ['seriouslyfish-petitella-rhodostoma'], title: 'Petitella rhodostoma / Hemigrammus rhodostomus feeding review', factEvidence: 'Seriously Fish describes the rummy-nose tetra as omnivorous with a small mouth and recommends a varied mixture of appropriately-sized dried flakes or granules plus small live and frozen foods.' },
  sp_0447: { sources: ['fishbase-symphysodon-aequifasciatus', 'seriouslyfish-symphysodon-aequifasciatus'], title: 'Symphysodon aequifasciatus feeding review', factEvidence: 'FishBase classifies Symphysodon aequifasciatus as feeding mainly on animals and records insect larvae, insects and planktonic invertebrates; Seriously Fish likewise records wild fish feeding mainly on zooplankton, insects and other small invertebrates.' },
  sp_0468: { sources: ['seriouslyfish-trigonostigma-heteromorpha'], title: 'Trigonostigma heteromorpha feeding review', factEvidence: 'Seriously Fish reports wild Trigonostigma heteromorpha as a micropredator taking small insects, worms, crustaceans and zooplankton, with aquarium feeding based on small live/frozen foods and quality dried flakes or granules.' },
};

export const phase2Batch52Authority = Object.fromEntries(
  Object.entries(phase2Batch52Subjects).map(([id, subject]) => [id, {
    feeding: { status: 'reviewed_supported', citationIds: subject.sources, factEvidence: subject.factEvidence },
    care: { status: 'reviewed_unknown', citationIds: subject.sources, factEvidence: subject.title + ' was reviewed for diet evidence only; it does not establish feeding frequency, portion size, feeding layer, or the full care card.' },
  } satisfies Phase2AuthorityRecord]),
) as Record<string, Phase2AuthorityRecord>;
