import type { Phase2AuthorityRecord } from './phase2AuthorityRegistry';

const feedingUnknown = (citationIds: string[], factEvidence: string) => ({
  feeding: { status: 'reviewed_supported' as const, citationIds, factEvidence },
  care: {
    status: 'reviewed_unknown' as const,
    citationIds,
    factEvidence: 'The cited evidence supports diet/food composition, but universal feeding frequency, portion size and feeding-layer rules are not established and remain unreviewed.',
  },
});

export const phase2Batch66Authority: Record<string, Phase2AuthorityRecord> = {
  sp_0452: feedingUnknown(
    ['fishbase-amphiprion-ocellaris-diet'],
    'FishBase diet-composition data for Amphiprion ocellaris includes filamentous/benthic algae together with copepods, fish eggs/larvae, sea-anemone material and shrimps, supporting an omnivorous diet rather than a purely animal or plant diet.',
  ),
  sp_0450: feedingUnknown(
    ['batch17-fishbase-andinoacara-pulcher'],
    'FishBase reports Andinoacara pulcher feeding on worms, crustaceans and insects, supporting an animal-based carnivorous natural diet.',
  ),
  sp_0441: feedingUnknown(
    ['batch25-fishbase-gyrinocheilus-aymonieri'],
    'FishBase describes Gyrinocheilus aymonieri as mostly herbivorous, feeding largely on algae, periphyton and phytoplankton while also taking insect larvae or zooplankton; the aquarium note also states that plant feed is needed.',
  ),
  sp_0469: feedingUnknown(
    ['seriouslyfish-hyphessobrycon-amandae'],
    'Seriously Fish describes Hyphessobrycon amandae as probably a micropredator of tiny invertebrates and zooplankton and recommends suitably sized dried foods plus small live/frozen foods such as Artemia nauplii, Moina and grindal worm.',
  ),
  sp_0449: feedingUnknown(
    ['seriouslyfish-labidochromis-caeruleus'],
    'Seriously Fish states that Labidochromis caeruleus accepts most foods but that vegetable matter such as spirulina flakes or blanched spinach should form a large proportion of the diet, supplemented with live and frozen foods.',
  ),
  sp_0448: feedingUnknown(
    ['seriouslyfish-mikrogeophagus-ramirezi'],
    'Seriously Fish describes Mikrogeophagus ramirezi as benthophagous and recommends varied live/frozen foods such as bloodworm, Artemia, Daphnia and grindal worm, supplemented with suitably small sinking dried foods.',
  ),
  sp_0453: feedingUnknown(
    ['batch26-fishbase-pterois-volitans'],
    'FishBase describes Pterois volitans as a nocturnal predator that hunts small fishes, shrimps and crabs, supporting a carnivorous predatory diet.',
  ),
  sp_0440: feedingUnknown(
    ['seriouslyfish-sahyadria-denisonii'],
    'Seriously Fish reports Sahyadria denisonii consuming worms, insects, crustaceans, plant material and organic debris in nature, with small live/frozen foods plus quality dried sinking foods recommended in aquaria.',
  ),
  sp_0038: feedingUnknown(
    ['doi-opsariichthys-bidens-ontogeny-diet'],
    'A peer-reviewed diet study of Opsariichthys bidens found ontogenetic animal-prey specialization: small fish ate benthic macroinvertebrates and zooplankton, medium fish specialized on benthic macroinvertebrates, and fish prey dominated in large individuals.',
  ),
  sp_0130: feedingUnknown(
    ['doi-opsariichthys-bidens-ontogeny-diet'],
    'A peer-reviewed diet study of Opsariichthys bidens found ontogenetic animal-prey specialization: small fish ate benthic macroinvertebrates and zooplankton, medium fish specialized on benthic macroinvertebrates, and fish prey dominated in large individuals.',
  ),
};
