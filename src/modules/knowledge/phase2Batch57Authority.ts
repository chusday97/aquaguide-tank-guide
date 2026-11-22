import type { Phase2AuthorityRecord } from './phase2AuthorityRegistry';

type Subject = { source: string; factEvidence: string };

export const phase2Batch57Subjects: Record<string, Subject> = {
  sp_0108: { source: 'seriouslyfish-channa-bleheri', factEvidence: 'Seriously Fish describes Channa bleheri as an obligate predator, likely taking smaller fishes and insects in nature, and recommends animal-based live/frozen or dead foods while dried foods should not form the staple diet.' },
  sp_0109: { source: 'seriouslyfish-channa-aurantimaculata', factEvidence: 'Seriously Fish describes Channa aurantimaculata as an obligate predator, likely taking smaller fishes and insects, with captive foods including bloodworm, earthworms, prawn, fish flesh, mussels and shrimp; mammalian/avian meat and feeder fish are discouraged.' },
  sp_0119: { source: 'seriouslyfish-pantodon-buchholzi', factEvidence: 'Seriously Fish describes Pantodon buchholzi as mainly insectivorous and surface-feeding, recommending varied live/frozen foods such as bloodworm, brine shrimp, prawn, mealworms and insects; flake may be accepted but should not be the diet basis.' },
  sp_0125: { source: 'seriouslyfish-hypancistrus-inspector', factEvidence: 'Seriously Fish describes Hypancistrus inspector as probably omnivorous with a preference for aquatic invertebrates and other small animals; aquarium feeding should mix sinking dried foods, frozen invertebrates/shrimp and some fresh fruit or vegetable/Spirulina ingredients.' },
  sp_0105: { source: 'seriouslyfish-polypterus-ornatipinnis', factEvidence: 'Seriously Fish describes Polypterus ornatipinnis as carnivorous and recommends meaty live/frozen foods such as prawns, earthworms, mussel and lancefish; dried foods are usually refused although some individuals take pellets.' },
  sp_0117: { source: 'seriouslyfish-osteoglossum-bicirrhosum', factEvidence: 'Seriously Fish describes Osteoglossum bicirrhosum as a generalised predator whose wild diet includes fishes, terrestrial insects, aquatic invertebrates and plant material such as fallen nuts and fruits; captive foods include shrimp, fish flesh, mussels, earthworms and limited floating dried foods.' },
  sp_0114: { source: 'seriouslyfish-hyphessobrycon-amandae', factEvidence: 'Seriously Fish describes Hyphessobrycon amandae as probably a micropredator feeding on tiny invertebrates and zooplankton, accepting suitably small dried foods and benefiting from daily small live/frozen fare such as Artemia nauplii, Moina and grindal worm.' },
};

export const phase2Batch57Authority = Object.fromEntries(
  Object.entries(phase2Batch57Subjects).map(([id, subject]) => [id, {
    feeding: { status: 'reviewed_supported', citationIds: [subject.source], factEvidence: subject.factEvidence },
    care: { status: 'reviewed_unknown', citationIds: [subject.source], factEvidence: 'This source was reviewed for feeding evidence only; unrelated husbandry fields are not automatically promoted.' },
  } satisfies Phase2AuthorityRecord]),
) as Record<string, Phase2AuthorityRecord>;
