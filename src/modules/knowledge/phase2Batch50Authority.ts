import type { Phase2AuthorityRecord } from './phase2AuthorityRegistry';

type Subject = {
  source: string;
  title: string;
  factEvidence: string;
};

export const phase2Batch50Subjects: Record<string, Subject> = {
  sp_0010: { source: 'seriouslyfish-gymnocorymbus-ternetzi', title: 'Gymnocorymbus ternetzi feeding review', factEvidence: 'Seriously Fish describes Gymnocorymbus ternetzi as omnivorous and supports a varied aquarium diet including quality dried foods plus live/frozen Daphnia and bloodworm.' },
  sp_0011: { source: 'seriouslyfish-xiphophorus-maculatus', title: 'Xiphophorus maculatus feeding review', factEvidence: 'Seriously Fish documents Xiphophorus maculatus accepting dried, frozen and live foods, supporting an omnivorous varied aquarium diet.' },
  sp_0012: { source: 'seriouslyfish-puntius-titteya', title: 'Puntius titteya feeding review', factEvidence: 'Seriously Fish documents wild intake of algae, detritus, insects, worms, crustaceans and zooplankton and recommends varied live/frozen and dried foods with plant or algal content.' },
  sp_0049: { source: 'seriouslyfish-channa-asiatica', title: 'Channa asiatica feeding review', factEvidence: 'Seriously Fish describes Channa asiatica as an obligate predator and supports meaty foods such as shrimp, earthworms, prawns, mussels and whole fish while cautioning against mammal/avian meat and feeder fish.' },
  sp_0431: { source: 'seriouslyfish-paracheirodon-innesi', title: 'Paracheirodon innesi feeding review', factEvidence: 'Seriously Fish describes Paracheirodon innesi as likely omnivorous and supports small dried foods together with live/frozen bloodworm, mosquito larvae, Daphnia and Moina.' },
  sp_0432: { source: 'seriouslyfish-paracheirodon-axelrodi', title: 'Paracheirodon axelrodi feeding review', factEvidence: 'Seriously Fish provides species-specific diet guidance for Paracheirodon axelrodi supporting a varied small-food omnivorous aquarium diet with dried and live/frozen items.' },
  sp_0434: { source: 'seriouslyfish-tanichthys-albonubes', title: 'Tanichthys albonubes feeding review', factEvidence: 'Seriously Fish describes Tanichthys albonubes as a micropredator in nature and supports live/frozen bloodworm, Daphnia and Artemia plus quality dried foods with some plant or algal content.' },
};

export const phase2Batch50Authority = Object.fromEntries(
  Object.entries(phase2Batch50Subjects).map(([id, subject]) => [id, {
    feeding: { status: 'reviewed_supported', citationIds: [subject.source], factEvidence: subject.factEvidence },
    care: { status: 'reviewed_unknown', citationIds: [subject.source], factEvidence: subject.title + ' was reviewed for diet evidence only; it does not by itself establish the full species-specific care card.' },
  } satisfies Phase2AuthorityRecord]),
) as Record<string, Phase2AuthorityRecord>;
