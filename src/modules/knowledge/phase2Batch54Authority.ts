import type { Phase2AuthorityRecord } from './phase2AuthorityRegistry';

type Subject = { source: string; factEvidence: string };

export const phase2Batch54Subjects: Record<string, Subject> = {
  sp_0017: { source: 'seriouslyfish-apistogramma-agassizii', factEvidence: 'Seriously Fish describes Apistogramma agassizii as primarily carnivorous, feeding mostly on benthic invertebrates in nature, and recommends live/frozen Artemia, Daphnia and chironomid larvae with dried pellets as accepted alternatives.' },
  sp_0018: { source: 'seriouslyfish-chindongo-socolofi', factEvidence: 'Seriously Fish states that Chindongo socolofi accepts many foods but should receive a diet with a large proportion of vegetable matter such as spirulina flakes, blanched spinach and nori, supplemented by live/frozen foods, while red meat should be avoided.' },
  sp_0019: { source: 'seriouslyfish-pterophyllum-altum', factEvidence: 'Seriously Fish documents that wild-caught Pterophyllum altum can be difficult to feed, often requiring live foods before transition to frozen foods, while captive-bred individuals may accept dried foods.' },
  sp_0020: { source: 'seriouslyfish-phenacogrammus-interruptus', factEvidence: 'Seriously Fish describes Phenacogrammus interruptus as omnivorous in nature, eating small worms, insects, crustaceans, algae and zooplankton, with live/frozen foods forming a useful share of the aquarium diet.' },
  sp_0362: { source: 'wave30-seriouslyfish-hemigrammus-rodwayi', factEvidence: 'Seriously Fish records Hemigrammus rodwayi as easy to feed and accepting small live/frozen bloodworm, Daphnia and brine shrimp together with dried flakes and granules.' },
  sp_0052: { source: 'seriouslyfish-gastrodermus-hastatus', factEvidence: 'Seriously Fish describes Gastrodermus hastatus as a foraging omnivore with a pelagic-zooplankton adaptation, recommending sinking dried foods plus live Daphnia and Artemia and explicitly warning that it must not be expected to survive on leftovers.' },
  sp_0043: { source: 'seriouslyfish-macropodus-ocellatus', factEvidence: 'Seriously Fish reports Macropodus ocellatus likely preys on insect larvae in nature and recommends small live/frozen Daphnia, Artemia, white worm and grindal worm, with some high-quality dried foods also accepted.' },
  sp_0044: { source: 'seriouslyfish-macropodus-spechti', factEvidence: 'Seriously Fish reports Macropodus spechti likely preys on insect larvae in nature and recommends small live/frozen Daphnia, Artemia, white worm and grindal worm, with some high-quality dried foods also accepted.' },
  sp_0045: { source: 'seriouslyfish-sewellia-lineolata', factEvidence: 'Seriously Fish states that Sewellia lineolata naturally grazes benthic algae and associated microorganisms, opportunistically taking insect larvae, and benefits from algae-covered surfaces plus vegetable- and Spirulina-rich foods.' },
  sp_0048: { source: 'seriouslyfish-mastacembelus-armatus', factEvidence: 'Seriously Fish notes that Mastacembelus armatus eats live fish in the wild and can be fed live and frozen foods in captivity; larger specimens require sufficient appropriately sized animal foods rather than a token small-food diet.' },
};

export const phase2Batch54Authority = Object.fromEntries(
  Object.entries(phase2Batch54Subjects).map(([id, subject]) => [id, {
    feeding: { status: 'reviewed_supported', citationIds: [subject.source], factEvidence: subject.factEvidence },
    care: { status: 'reviewed_unknown', citationIds: [subject.source], factEvidence: 'This source was reviewed for feeding evidence only; feeding frequency, portion size, feeding layer and the complete care card are not automatically promoted.' },
  } satisfies Phase2AuthorityRecord]),
) as Record<string, Phase2AuthorityRecord>;
