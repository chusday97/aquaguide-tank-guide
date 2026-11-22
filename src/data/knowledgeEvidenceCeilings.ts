import { nextWaveUnified08EvidenceCeilings } from './catalogReviewBatches/next-wave-unified-08';
import { nextWaveUnified09EvidenceCeilings } from './catalogReviewBatches/next-wave-unified-09';
import { nextWaveUnified10EvidenceCeilings } from './catalogReviewBatches/next-wave-unified-10';
import { nextWaveUnified11EvidenceCeilings } from './catalogReviewBatches/next-wave-unified-11';
import { nextWaveUnified12EvidenceCeilings } from './catalogReviewBatches/next-wave-unified-12';
import { nextWaveUnified13EvidenceCeilings } from './catalogReviewBatches/next-wave-unified-13';
import { nextWaveUnified14EvidenceCeilings } from './catalogReviewBatches/next-wave-unified-14';
import { nextWaveUnified16EvidenceCeilings } from './catalogReviewBatches/next-wave-unified-16';

export type KnowledgeEvidenceCeilingCode =
  | 'variant_social_not_established'
  | 'variant_husbandry_not_established'
  | 'species_social_not_established'
  | 'species_feeding_not_established'
  | 'species_space_minimum_conflicted'
  | 'species_space_minimum_not_established'
  | 'species_temperature_husbandry_not_established'
  | 'species_ph_husbandry_range_not_established'
  | 'species_territoriality_not_established'
  | 'species_fish_predation_not_established';

export type KnowledgeEvidenceField = 'feeding' | 'environment' | 'space' | 'social' | 'care' | 'territoriality' | 'predation';

export type KnowledgeEvidenceCeiling = {
  speciesId: string;
  field: KnowledgeEvidenceField;
  code: KnowledgeEvidenceCeilingCode;
  sourceIds: string[];
  note: string;
  reviewedAt: string;
  researchDisposition?: 'terminal_unknown_hold';
};

// Three independently scoped review routes were checked for exact L240:
// specialist catfish care (ScotCat), aquarium compatibility examples
// (Aquarium Source), and direct L240 supplier warnings (Saburai / Jason's).
// The sources disagree about possible very-small-fish risk and do not record
// verified live-fish predation or a defensible negative fish-prey finding.
// This is a field-specific unknown; it cannot confer safety or prey targets.
export const l240PredationEvidenceCeiling20261028: KnowledgeEvidenceCeiling = {
  speciesId: 'sp_0201',
  field: 'predation',
  code: 'species_fish_predation_not_established',
  sourceIds: [
    'l240-scotcat-husbandry-predation-review',
    'l240-saburai-tankmate-predation-review',
    'l240-jasonsplecos-predation-review',
    'l240-aquariumsource-tankmate-review',
  ],
  note: 'Exact L240 field review across specialist catfish husbandry, L240 tankmate examples, and opposing direct retailer cautions found invertebrate/mollusc diet descriptions, reported coexistence with small schooling fish, and an explicit precaution against extremely small fish. None documents verified active fish/fry consumption or definitively excludes it. Do not infer fish_fry/small_fish targets from carnivorous diet, and do not infer targets: [] from community tankmate examples. Fish-prey scope remains terminal-unknown until direct L240 observations or a qualifying primary prey-scope study supports a field-specific re-review.',
  reviewedAt: '2026-10-28',
  researchDisposition: 'terminal_unknown_hold',
};
export const compatibilityPredationEvidenceCeilingsWave36: KnowledgeEvidenceCeiling[] = [
  {
    speciesId: 'sp_0061',
    field: 'predation',
    code: 'species_fish_predation_not_established',
    sourceIds: ['batch31-fishbase-semaprochilodus-insignis'],
    note: 'Repeated exact-taxon review for Semaprochilodus insignis describes a non-fish, strongly herbivory/detritivory-leaning diet and does not establish direct predation on fish fry or small fish. Harmless/community wording and absence of fish from reported diet are not negative predation proof, so fish-prey scope remains terminal-unknown until direct prey-scope evidence appears.',
    reviewedAt: '2026-10-21',
    researchDisposition: 'terminal_unknown_hold',
  },
  {
    speciesId: 'sp_0137',
    field: 'predation',
    code: 'species_fish_predation_not_established',
    sourceIds: ['batch32-fishbase-semaprochilodus-insignis'],
    note: 'This duplicate exact Semaprochilodus insignis catalog object shares the same exhausted predation boundary: reviewed exact-taxon material does not directly establish fish-fry or small-fish prey scope. Do not turn herbivorous tendency, peaceful wording, or missing fish diet records into targets: []; keep predation terminal-unknown.',
    reviewedAt: '2026-10-21',
    researchDisposition: 'terminal_unknown_hold',
  },
  {
    speciesId: 'sp_0107',
    field: 'predation',
    code: 'species_fish_predation_not_established',
    sourceIds: ['batch31-fishbase-semaprochilodus-taeniurus'],
    note: 'Repeated exact-taxon review for Semaprochilodus taeniurus supports an omnivorous diet with strong herbivorous tendency but does not directly establish fish-fry or small-fish predation safety or risk. Diet labels and inoffensive/community descriptions are insufficient to infer targets: []; keep fish-prey scope terminal-unknown.',
    reviewedAt: '2026-10-21',
    researchDisposition: 'terminal_unknown_hold',
  },
  {
    speciesId: 'sp_0132',
    field: 'predation',
    code: 'species_fish_predation_not_established',
    sourceIds: ['batch32-fishbase-parambassis-ranga'],
    note: 'Targeted exact-taxon review for Parambassis ranga did not establish a defensible adult fish-fry or small-fish prey scope. Peaceful tankmate guidance does not prove absence of opportunistic predation, and egg-related breeding observations cannot be mapped to the current fish_fry prey vocabulary. Keep predation terminal-unknown until direct prey-scope evidence exists.',
    reviewedAt: '2026-10-21',
    researchDisposition: 'terminal_unknown_hold',
  },
  {
    speciesId: 'sp_0046',
    field: 'predation',
    code: 'species_fish_predation_not_established',
    sourceIds: ['batch26-fishbase-aphyocypris-chinensis'],
    note: 'Exact-taxon FishBase review plus targeted spawning and husbandry research for Aphyocypris chinensis does not directly establish adult predation on fish fry or small fish, nor explicit absence of such predation. Reproductive observations are not prey-scope evidence; keep predation terminal-unknown until a direct fish-prey source is available.',
    reviewedAt: '2026-10-21',
    researchDisposition: 'terminal_unknown_hold',
  },
  {
    speciesId: 'sp_0471',
    field: 'predation',
    code: 'species_fish_predation_not_established',
    sourceIds: ['batch38-fishbase-moenkhausia-pittieri'],
    note: 'Exact-taxon review for Moenkhausia pittieri / Makunaima pittieri establishes egg eating in breeding guidance but does not directly establish fry or ordinary small-fish predation. The current prey vocabulary has no fish_egg target, and egg consumption must not be silently widened to fish_fry; keep fish-prey scope terminal-unknown.',
    reviewedAt: '2026-10-21',
    researchDisposition: 'terminal_unknown_hold',
  },
  {
    speciesId: 'sp_0472',
    field: 'predation',
    code: 'species_fish_predation_not_established',
    sourceIds: ['batch38-fishbase-thayeria-boehlkei'],
    note: 'Exact-taxon Thayeria boehlkei review describes invertebrate micropredation and breeding guidance that adults may eat eggs, but no direct fry or small-fish prey scope is established. Egg eating cannot be promoted to fish_fry and an invertebrate diet does not prove fish safety, so predation remains terminal-unknown.',
    reviewedAt: '2026-10-21',
    researchDisposition: 'terminal_unknown_hold',
  },
];

export const speciesFeedingEvidenceCeilingsBatch74: KnowledgeEvidenceCeiling[] = [
  {
    speciesId: 'sp_0046',
    field: 'feeding',
    code: 'species_feeding_not_established',
    sourceIds: [
      'batch26-fishbase-aphyocypris-chinensis',
      'osaka-aphyocypris-chinensis-ecology',
      'jstage-aphyocypris-chinensis-juvenile-feeding-2009',
    ],
    note: 'The institutional exact-species account states that natural food for Aphyocypris chinensis is not established and only presumes omnivory. The available feeding experiment is explicitly limited to larvae and juveniles, so it must not be generalized into an adult routine diet, menu, frequency or portion rule. Keep adult feeding terminal-unknown until direct adult diet evidence appears.',
    reviewedAt: '2026-10-23',
    researchDisposition: 'terminal_unknown_hold',
  },
];

export const assassinSnailSocialEvidenceCeilingsBatch76: KnowledgeEvidenceCeiling[] = [
  ...(['sp_0430', 'sp_0457'] as const).map(speciesId => ({
    speciesId,
    field: 'social' as const,
    code: 'species_social_not_established' as const,
    sourceIds: ['usfws-anentome-helena-erss-2018', 'jeb-anentome-helena-predation-2022', 'plos-anentome-helena-feeding-specialisation-2022'],
    note: 'Exact-species sources establish freshwater predation ecology but do not establish a stable aquarium social/grouping mode. Do not project fish schooling, territoriality, or minimum-group semantics onto this snail; keep social terminal-unknown until direct evidence exists.',
    reviewedAt: '2026-10-23',
    researchDisposition: 'terminal_unknown_hold' as const,
  })),
];

export const vittinaSocialEvidenceCeilingsBatch77: KnowledgeEvidenceCeiling[] = [
  ...(['sp_0004', 'sp_0032'] as const).map(speciesId => ({
    speciesId,
    field: 'social' as const,
    code: 'species_social_not_established' as const,
    sourceIds: ['scientificreports-vittina-turrita-feeding-2021', 'batch04-worms-vittina-turrita'],
    note: 'Exact-species feeding/habitat evidence does not establish a stable aquarium social mode, minimum group size, territoriality or coexistence rule for Vittina turrita. Do not project fish-schooling or generic snail-grouping semantics; keep social terminal-unknown until direct evidence exists.',
    reviewedAt: '2026-10-24',
    researchDisposition: 'terminal_unknown_hold' as const,
  })),
];

export const clithonSocialEvidenceCeilingsBatch78: KnowledgeEvidenceCeiling[] = [
  ...(['sp_0005', 'sp_0033'] as const).map(speciesId => ({
    speciesId,
    field: 'social' as const,
    code: 'species_social_not_established' as const,
    sourceIds: ['uog-clithon-corona-aquatic-snails-2013', 'sinica-clithon-corona-aquatic-import-record'],
    note: 'Exact-species institutional ecology sources establish herbivory, habitat and shell size but not aquarium group size, aggression, territoriality or coexistence rules. Do not project fish-schooling or generic snail-grouping semantics; keep social terminal-unknown until direct evidence exists.',
    reviewedAt: '2026-10-24',
    researchDisposition: 'terminal_unknown_hold' as const,
  })),
];

export const compatibilityGoldfishVariantPredationEvidenceCeilingsWave37: KnowledgeEvidenceCeiling[] = [
  {
    speciesId: 'sp_0063',
    field: 'predation',
    code: 'species_fish_predation_not_established',
    sourceIds: ['batch26-fishbase-carassius-auratus-ranchu'],
    note: 'Reviewed Ranchu variant identity/object provenance is retained, but a fresh exact-variant research pass returned discovery_empty and a materially different breed-specialist husbandry review found tankmate and feeding guidance without any direct statement that Ranchu prey on fish fry or small fish. Diet, constant hunger, and advice to keep Ranchu with similarly slow fancy goldfish are not negative predation proof and must not be converted to targets: []; keep fish-prey scope terminal-unknown until direct exact-variant prey evidence appears.',
    reviewedAt: '2026-10-21',
    researchDisposition: 'terminal_unknown_hold',
  },
  {
    speciesId: 'sp_0149',
    field: 'predation',
    code: 'species_fish_predation_not_established',
    sourceIds: ['batch27-fishbase-carassius-auratus-panda'],
    note: 'Reviewed Panda goldfish variant provenance exists, but exact-variant discovery plus a separate fancy-goldfish breed/association source strategy did not establish direct Panda predation on fish fry or small fish, nor explicit absence of such predation. Do not inherit a generic Carassius auratus diet or peaceful wording into a prey-scope conclusion; keep predation terminal-unknown until direct variant evidence appears.',
    reviewedAt: '2026-10-21',
    researchDisposition: 'terminal_unknown_hold',
  },
  {
    speciesId: 'sp_0180',
    field: 'predation',
    code: 'species_fish_predation_not_established',
    sourceIds: ['batch28-fishbase-carassius-auratus-telescope'],
    note: 'Reviewed Telescope goldfish variant provenance exists, but the exact-variant search and the independent breed-specialist/association route found no direct fish-fry or small-fish prey statement for Telescope goldfish. Visual impairment, slow swimming, community guidance, or a generic omnivorous diet cannot prove either predation risk or safety; keep prey scope terminal-unknown.',
    reviewedAt: '2026-10-21',
    researchDisposition: 'terminal_unknown_hold',
  },
  {
    speciesId: 'sp_0348',
    field: 'predation',
    code: 'species_fish_predation_not_established',
    sourceIds: ['batch30-fishbase-carassius-auratus-tigerhead'],
    note: 'Reviewed Tigerhead variant provenance is available, but materially different exact-variant and fancy-goldfish specialist discovery routes did not produce direct evidence defining Tigerhead fish-fry or small-fish prey scope. Base-species diet evidence is not field-safe inheritance for predation, so this remains a terminal unknown rather than a fabricated safe value.',
    reviewedAt: '2026-10-21',
    researchDisposition: 'terminal_unknown_hold',
  },
  {
    speciesId: 'sp_0349',
    field: 'predation',
    code: 'species_fish_predation_not_established',
    sourceIds: ['batch30-fishbase-carassius-auratus-calico-ranchu'],
    note: 'Reviewed Calico Ranchu variant provenance is retained, but the exact-variant search and separate breed-specialist source strategy did not establish direct predation on fish fry or small fish or direct evidence that none occurs. Ranchu-family husbandry and generic goldfish diet statements cannot be widened into Calico Ranchu prey scope; keep predation terminal-unknown.',
    reviewedAt: '2026-10-21',
    researchDisposition: 'terminal_unknown_hold',
  },
  {
    speciesId: 'sp_0351',
    field: 'predation',
    code: 'species_fish_predation_not_established',
    sourceIds: ['batch30-fishbase-carassius-auratus-butterfly-tail'],
    note: 'Reviewed Butterfly Tail goldfish variant provenance is available, while exact-variant and breed-association/specialist discovery did not establish direct fish-fry or small-fish predation for this morph. Morphology and community compatibility are not prey-scope evidence; retain a terminal unknown instead of inferring targets: [] from missing reports.',
    reviewedAt: '2026-10-21',
    researchDisposition: 'terminal_unknown_hold',
  },
  {
    speciesId: 'sp_0386',
    field: 'predation',
    code: 'species_fish_predation_not_established',
    sourceIds: ['batch30-fishbase-carassius-auratus-black-moor'],
    note: 'Reviewed Black Moor variant provenance is retained, but a fresh exact-variant research pass and an independent fancy-goldfish specialist/association route did not find direct evidence defining fish-fry or small-fish prey scope. Slow swimming, telescope-eye morphology, or generic goldfish diet must not be treated as proof of no opportunistic predation; keep the field terminal-unknown.',
    reviewedAt: '2026-10-21',
    researchDisposition: 'terminal_unknown_hold',
  },
];

export const geosesarmaSocialEvidenceCeilingsBatch79: KnowledgeEvidenceCeiling[] = [
  ...(['sp_0006', 'sp_0035'] as const).map(speciesId => ({
    speciesId,
    field: 'social' as const,
    code: 'species_social_not_established' as const,
    sourceIds: ['batch04-raffles-geosesarma-dennerle', 'la-zoo-geosesarma-dennerle'],
    note: 'Exact-species sources support interspecific predation/aggression risk but do not establish a general conspecific group-size, territorial stocking, or aquarium social-mode rule. Keep social terminal-unknown rather than projecting fish-style semantics.',
    reviewedAt: '2026-10-24',
    researchDisposition: 'terminal_unknown_hold' as const,
  })),
];

export const lysmataAmboinensisSocialEvidenceCeilingsBatch80: KnowledgeEvidenceCeiling[] = [
  {
    speciesId: 'sp_0188',
    field: 'social',
    code: 'species_social_not_established',
    sourceIds: ['taiwan-oca-lysmata-amboinensis', 'georgia-aquarium-lysmata-amboinensis'],
    note: 'Exact-species institutional sources establish cleaning-station mutualism with fishes, but do not establish a universal conspecific group-size, pair, solitary, territorial, or stocking rule. Keep social terminal-unknown rather than translating cleaning behavior into fish-style social semantics.',
    reviewedAt: '2026-10-24',
    researchDisposition: 'terminal_unknown_hold',
  },
];

export const paguristesCadenatiSocialEvidenceCeilingsBatch81: KnowledgeEvidenceCeiling[] = [
  {
    speciesId: 'sp_0191',
    field: 'social',
    code: 'species_social_not_established',
    sourceIds: ['unal-paguristes-cadenati-natural-history', 'oregon-coast-aquarium-paguristes-cadenati'],
    note: 'Exact-species natural-history sources document male fighting and shell use, but do not establish a universal aquarium conspecific group-size, territorial stocking, pair, solitary, or shell-competition rule. Keep social terminal-unknown rather than translating an observed behavior into a stocking prescription.',
    reviewedAt: '2026-10-24',
    researchDisposition: 'terminal_unknown_hold',
  },
];

export const pomaceaDiffusaSocialEvidenceCeilingsBatch82: KnowledgeEvidenceCeiling[] = [
  {
    speciesId: 'sp_0476',
    field: 'social',
    code: 'species_social_not_established',
    sourceIds: ['usgs-pomacea-diffusa-profile', 'usfws-pomacea-diffusa-erss-2025'],
    note: 'Exact-species government ecology does not establish a universal aquarium conspecific group-size, territorial, pair, solitary, or stocking rule. Historical P. bridgesii/P. diffusa confusion is an identity boundary and must never be used as a projection path.',
    reviewedAt: '2026-10-24',
    researchDisposition: 'terminal_unknown_hold',
  },
];

export const natalensisEvidenceCeilingsBatch83: KnowledgeEvidenceCeiling[] = [
  {
    speciesId: 'sp_0455',
    field: 'feeding',
    code: 'species_feeding_not_established',
    sourceIds: ['molluscabase-vittina-natalensis-taxonomy', 'zookeys-neritina-natalensis-st-lucia-2014'],
    note: 'Targeted exact-species review establishes the Neritina natalensis → Vittina natalensis taxonomy bridge and field habitat/size, but does not directly establish an adult diet. Do not borrow Vittina turrita algae-feeding evidence or retain the legacy green-spot/brown-algae menu; keep adult feeding terminal-unknown until direct evidence appears.',
    reviewedAt: '2026-10-24',
    researchDisposition: 'terminal_unknown_hold',
  },
  {
    speciesId: 'sp_0455',
    field: 'social',
    code: 'species_social_not_established',
    sourceIds: ['zookeys-neritina-natalensis-st-lucia-2014'],
    note: 'Exact-species field occurrence does not establish a universal aquarium conspecific group-size, territorial, pair, solitary or stocking rule.',
    reviewedAt: '2026-10-24',
    researchDisposition: 'terminal_unknown_hold',
  },
];

export const caridinaDennerliSocialEvidenceCeilingsBatch84: KnowledgeEvidenceCeiling[] = [
  ...(['sp_0003', 'sp_0029'] as const).map(speciesId => ({
    speciesId,
    field: 'social' as const,
    code: 'species_social_not_established' as const,
    sourceIds: ['iucn-caridina-dennerli-2018', 'platax-caridina-dennerli-feed-shelter-2025'],
    note: 'Exact-species field ecology and controlled culture do not establish a universal aquarium conspecific group-size, territorial, pair, solitary, or stocking rule. Do not map fish schooling or generic shrimp colony assumptions into reviewed social authority.',
    reviewedAt: '2026-10-24',
    researchDisposition: 'terminal_unknown_hold' as const,
  })),
];

export const thorAmboinensisSocialEvidenceCeilingsBatch85: KnowledgeEvidenceCeiling[] = [
  {
    speciesId: 'sp_0189',
    field: 'social',
    code: 'species_social_not_established',
    sourceIds: ['biolbull-thor-amboinensis-group-living-2010', 'paz-thor-amboinensis-ecology-2017'],
    note: 'Exact-species studies document natural host-associated aggregation, including groups on large sea anemones and small groups in crevices. This does not establish a universal aquarium conspecific group-size, pair, solitary, territorial or stocking rule; keep social terminal-unknown rather than converting field aggregation into a prescription.',
    reviewedAt: '2026-10-24',
    researchDisposition: 'terminal_unknown_hold',
  },
];

export const lysmataBoggessiSocialEvidenceCeilingsBatch86: KnowledgeEvidenceCeiling[] = [
  {
    speciesId: 'sp_0190',
    field: 'social',
    code: 'species_social_not_established',
    sourceIds: ['bms-lysmata-boggessi-description-2006', 'jwas-lysmata-boggessi-culture-2016'],
    note: 'Accepted-identity field ecology and adult culture do not establish a universal aquarium conspecific group-size, pair, solitary, territorial or stocking rule. Peppermint-shrimp trade-name behavior and Lysmata wurdemanni records must not be projected into reviewed social authority.',
    reviewedAt: '2026-10-24',
    researchDisposition: 'terminal_unknown_hold',
  },
];

export const briareumViolaceumSocialEvidenceCeilingsBatch88: KnowledgeEvidenceCeiling[] = [
  {
    speciesId: 'sp_0321',
    field: 'social',
    code: 'species_social_not_established',
    sourceIds: ['taichung-aquarium-briareum-violaceum', 'zookeys-briareum-indo-pacific-2016'],
    note: 'Exact-species evidence supports creeping colonial growth across rock substrate, while the peer-reviewed genus review supports colony morphology and photosymbiosis context. Neither establishes universal aquarium conspecific grouping, territoriality, contact aggression or a fixed spacing rule; keep social terminal-unknown rather than translating colony growth into fish-style social semantics.',
    reviewedAt: '2026-10-25',
    researchDisposition: 'terminal_unknown_hold',
  },
];

export const radianthusCrispaSocialEvidenceCeilingsBatch91: KnowledgeEvidenceCeiling[] = [
  {
    speciesId: 'sp_0325',
    field: 'social',
    code: 'species_social_not_established',
    sourceIds: ['zootaxa-radianthus-crispa-2024', 'churaumi-heteractis-crispa'],
    note: 'Exact-species sources establish clownfish host associations and geographically variable space competition/microhabitats, but do not establish a universal aquarium conspecific grouping mode, fish-style territoriality, contact-aggression distance or stocking rule. Do not translate host mutualism, nematocysts or field space competition into a generic aquarium aggression prescription.',
    reviewedAt: '2026-10-25',
    researchDisposition: 'terminal_unknown_hold',
  },
];

export const catalaphylliaJardineiSocialEvidenceCeilingsBatch90: KnowledgeEvidenceCeiling[] = [
  {
    speciesId: 'sp_0323',
    field: 'social',
    code: 'species_social_not_established',
    sourceIds: ['london-zoo-catalaphyllia-jardinei', 'corals-world-catalaphyllia-jardinei', 'japan-coral-monograph-catalaphyllia-jardinei'],
    note: 'Exact-species sources establish prey capture, large fleshy polyps/tentacles, habitat and colony/substrate form, but do not establish a universal aquarium conspecific grouping mode, territoriality, coral-contact aggression rule or fixed clearance distance. Do not translate stinging cells, prey capture or morphology into a generic aggression prescription; keep social terminal-unknown until direct interaction evidence exists.',
    reviewedAt: '2026-10-25',
    researchDisposition: 'terminal_unknown_hold',
  },
];

export const tubastraeaCoccineaSocialEvidenceCeilingsBatch87: KnowledgeEvidenceCeiling[] = [
  {
    speciesId: 'sp_0336',
    field: 'social',
    code: 'species_social_not_established',
    sourceIds: ['usgs-tubastraea-coccinea-profile', 'taiwan-oca-tubastraea-coccinea'],
    note: 'Exact-species sources support colonial growth, substrate occupation and runner expansion under space limitation, but do not establish a universal aquarium contact-aggression distance, conspecific grouping or stocking rule. Keep social terminal-unknown rather than inventing fish-style social semantics or a fixed coral spacing distance.',
    reviewedAt: '2026-10-25',
    researchDisposition: 'terminal_unknown_hold',
  },
];

export const cynopsOrientalisSocialEvidenceCeilingsBatch101: KnowledgeEvidenceCeiling[] = [
  {
    speciesId: 'sp_0008',
    field: 'social',
    code: 'species_social_not_established',
    sourceIds: ['caudata-cynops-orientalis', 'taipei-zoo-cynops-orientalis'],
    note: 'Exact-species zoo and specialist husbandry sources establish habitat, adult aquatic behavior and courtship, but do not establish a universal adult conspecific group-size, pair, solitary, territorial or stocking rule. Do not convert breeding interactions, tolerated co-housing, or keeper anecdotes into a stable social prescription; keep social terminal-unknown until direct behavioral authority appears.',
    reviewedAt: '2026-10-25',
    researchDisposition: 'terminal_unknown_hold',
  },
];

export const caridinaMultidentataSocialEvidenceCeilingsBatch101: KnowledgeEvidenceCeiling[] = [
  ...(['sp_0427', 'sp_0454'] as const).map(speciesId => ({
    speciesId,
    field: 'social' as const,
    code: 'species_social_not_established' as const,
    sourceIds: ['jcb-caridina-multidentata-habitat-selection-2025', 'nfu-caridina-multidentata-microhabitat-2023', 'ada-caridina-multidentata'],
    note: 'Exact-species field and husbandry sources establish adult freshwater ecology, microhabitat and aquarium use. The 2025 behavioral study found no response to conspecific chemical cues, but that result does not establish a universal group-size, pair, solitary, territorial or stocking rule. Keep social terminal-unknown rather than turning absence of cue preference or aquarium stocking examples into a social prescription.',
    reviewedAt: '2026-10-25',
    researchDisposition: 'terminal_unknown_hold' as const,
  })),
];

export const knowledgeEvidenceCeilings: Record<string, KnowledgeEvidenceCeiling[]> = {
  ...Object.fromEntries(nextWaveUnified08EvidenceCeilings.map(outcome => [outcome.speciesId, [{
    ...outcome,
    reviewedAt: '2026-10-12',
    researchDisposition: 'terminal_unknown_hold' as const,
  }]])),
  ...Object.fromEntries(nextWaveUnified09EvidenceCeilings.map(outcome => [outcome.speciesId, [{
    ...outcome,
    reviewedAt: '2026-10-12',
    researchDisposition: 'terminal_unknown_hold' as const,
  }]])),
  ...Object.fromEntries(nextWaveUnified10EvidenceCeilings.map(outcome => [outcome.speciesId, [{
    ...outcome,
    reviewedAt: '2026-10-12',
    researchDisposition: 'terminal_unknown_hold' as const,
  }]])),
  ...Object.fromEntries(nextWaveUnified11EvidenceCeilings.map(outcome => [outcome.speciesId, [{
    ...outcome,
    reviewedAt: '2026-10-12',
    researchDisposition: 'terminal_unknown_hold' as const,
  }]])),
  ...Object.fromEntries(nextWaveUnified12EvidenceCeilings.map(outcome => [outcome.speciesId, [{
    ...outcome,
    reviewedAt: '2026-10-12',
    researchDisposition: 'terminal_unknown_hold' as const,
  }]])),
  ...Object.fromEntries(nextWaveUnified13EvidenceCeilings.map(outcome => [outcome.speciesId, [{
    ...outcome,
    reviewedAt: '2026-10-12',
    researchDisposition: 'terminal_unknown_hold' as const,
  }]])),
  ...Object.fromEntries(nextWaveUnified14EvidenceCeilings.map(outcome => [outcome.speciesId, [{
    ...outcome,
    reviewedAt: '2026-10-12',
    researchDisposition: 'terminal_unknown_hold' as const,
  }]])),
  ...Object.fromEntries(nextWaveUnified16EvidenceCeilings.map(outcome => [outcome.speciesId, [{
    ...outcome,
    reviewedAt: '2026-10-13',
    researchDisposition: 'terminal_unknown_hold' as const,
  }]])),
  sp_0038: [
    {
      speciesId: 'sp_0038',
      field: 'space',
      code: 'species_space_minimum_not_established',
      sourceIds: [
        'fishbase-opsariichthys-bidens',
        'doi-opsariichthys-bidens-enrichment-2024',
        'cnipa-opsariichthys-bidens-parent-culture-wave18',
      ],
      note: 'Targeted exact-taxon review established adult size, managed water conditions, feeding risk and social behavior for Opsariichthys bidens, but found no defensible household-aquarium minimum length or volume. Production ponds, broodstock facilities and experimental vessels are context-specific and must not be converted into a minimum tank size merely to clear coverage.',
      reviewedAt: '2026-10-15',
      researchDisposition: 'terminal_unknown_hold',
    },
    {
      speciesId: 'sp_0038',
      field: 'social',
      code: 'species_territoriality_not_established',
      sourceIds: ['doi-opsariichthys-bidens-enrichment-2024'],
      note: 'The exact-taxon enrichment study documents chasing, nipping, clustering and dominance-hierarchy effects, but does not directly establish territory defense or non-territoriality for Opsariichthys bidens. Keep territoriality terminal-unknown rather than translating general aggression or dominance into a territorial trait.',
      reviewedAt: '2026-10-15',
      researchDisposition: 'terminal_unknown_hold',
    },
  ],
  sp_0051: [
    {
      speciesId: 'sp_0051',
      field: 'environment',
      code: 'species_temperature_husbandry_not_established',
      sourceIds: [
        'cnipa-acrossocheilus-fasciatus-growout-wave19',
        'cnipa-acrossocheilus-fasciatus-breeding-wave19',
        'jwas-acrossocheilus-fasciatus-temperature-wave19',
      ],
      note: 'Targeted exact-taxon review found several valid but life-stage/context-specific temperature observations rather than one defensible all-stage aquarium planning range: grow-out uses a seasonally varying 3–28°C water source and begins feeding around 13–15°C, breeding work uses >=22°C for spawning and 22–25°C for larvae, while the peer-reviewed fry study estimates 23.81–26.57°C as the growth/feeding optimum for fry. Do not collapse these different purposes into a single generic Compatibility temperature range.',
      reviewedAt: '2026-10-15',
      researchDisposition: 'terminal_unknown_hold',
    },
    {
      speciesId: 'sp_0051',
      field: 'space',
      code: 'species_space_minimum_not_established',
      sourceIds: [
        'batch08-fishbase-acrossocheilus-fasciatus',
        'cnipa-acrossocheilus-fasciatus-growout-wave19',
      ],
      note: 'Exact-taxon review found production grow-out pools (including 15 m × 4 m commercial culture units) but no defensible household-aquarium minimum length or volume. A production facility dimension is not a minimum tank requirement and must not be promoted merely to clear Compatibility coverage.',
      reviewedAt: '2026-10-15',
      researchDisposition: 'terminal_unknown_hold',
    },
    {
      speciesId: 'sp_0051',
      field: 'territoriality',
      code: 'species_territoriality_not_established',
      sourceIds: ['doi-acrossocheilus-fasciatus-behavior-2024'],
      note: 'Peer-reviewed exact-taxon behavior work supports shoal cohesion, synchronization, sociability and individual behavioral variation, but does not directly establish stable territory defense or explicit non-territoriality. Keep territoriality fail-closed instead of translating general social or aggressive behavior into a territory rule.',
      reviewedAt: '2026-10-15',
      researchDisposition: 'terminal_unknown_hold',
    },
    {
      speciesId: 'sp_0051',
      field: 'predation',
      code: 'species_fish_predation_not_established',
      sourceIds: [
        'dlou-acrossocheilus-fasciatus-diet-wave19',
        'batch08-fishbase-acrossocheilus-fasciatus',
      ],
      note: 'Recent exact-species literature describes juveniles feeding on plankton and adults mainly on attached algae, aquatic-insect larvae and organic detritus, but does not directly test or state fish-prey safety. Absence of fish from the reported diet is not sufficient evidence for predation targets: []; keep fish-predation scope terminal-unknown until direct prey-scope evidence exists.',
      reviewedAt: '2026-10-15',
      researchDisposition: 'terminal_unknown_hold',
    },
  ],
  sp_0130: [
    {
      speciesId: 'sp_0130',
      field: 'space',
      code: 'species_space_minimum_not_established',
      sourceIds: [
        'fishbase-opsariichthys-bidens',
        'doi-opsariichthys-bidens-enrichment-2024',
        'cnipa-opsariichthys-bidens-parent-culture-wave18',
      ],
      note: 'This duplicate exact Opsariichthys bidens catalog object shares the same targeted evidence boundary as sp_0038: reviewed sources do not provide a defensible household-aquarium minimum length or volume, and production or experimental vessel dimensions must not be promoted as a tank minimum.',
      reviewedAt: '2026-10-15',
      researchDisposition: 'terminal_unknown_hold',
    },
    {
      speciesId: 'sp_0130',
      field: 'social',
      code: 'species_territoriality_not_established',
      sourceIds: ['doi-opsariichthys-bidens-enrichment-2024'],
      note: 'This duplicate exact Opsariichthys bidens object shares the same behavioral evidence ceiling as sp_0038: direct research shows aggression and dominance hierarchy but not explicit territory defense or non-territoriality, so territoriality remains fail-closed.',
      reviewedAt: '2026-10-15',
      researchDisposition: 'terminal_unknown_hold',
    },
  ],
  sp_0047: [
    {
      speciesId: 'sp_0047',
      field: 'social',
      code: 'species_social_not_established',
      sourceIds: ['batch18-fishbase-tachysurus-fulvidraco', 'fws-tachysurus-fulvidraco-erss'],
      note: 'Targeted review established accepted identity, freshwater environment, aquarium planning temperature, adult size and male nest guarding, but did not establish a stable household community/social mode. Keep positive community compatibility fail-closed instead of repeating ordinary source search.',
      reviewedAt: '2026-10-11',
      researchDisposition: 'terminal_unknown_hold',
    },
    {
      speciesId: 'sp_0047',
      field: 'predation',
      code: 'species_fish_predation_not_established',
      sourceIds: ['batch18-fishbase-tachysurus-fulvidraco', 'fws-tachysurus-fulvidraco-erss'],
      note: 'The same targeted exact-taxon review records occasional fish consumption but does not establish a defensible prey-size or fish-prey scope for aquarium planning. Keep predation scope terminal-unknown until direct prey-scope evidence exists; do not widen occasional fish consumption into a generic small-fish rule.',
      reviewedAt: '2026-10-11',
      researchDisposition: 'terminal_unknown_hold',
    },
  ],
  sp_0173: [
    {
      speciesId: 'sp_0173',
      field: 'territoriality',
      code: 'species_territoriality_not_established',
      sourceIds: [
        'wave05-seriouslyfish-salminus-brasiliensis',
        'aquaculture-international-salminus-aggression-wave20',
      ],
      note: 'Targeted exact-species review confirms strong aggression, piscivory and juvenile intraspecific injury/cannibalism in Salminus brasiliensis, but the reviewed sources do not directly establish stable territory defense or explicit non-territoriality. Aggression is already represented by predation/social risk and must not be silently converted into a territorial trait.',
      reviewedAt: '2026-10-15',
      researchDisposition: 'terminal_unknown_hold',
    },
  ],
  sp_0185: [
    {
      speciesId: 'sp_0185',
      field: 'environment',
      code: 'species_ph_husbandry_range_not_established',
      sourceIds: [
        'batch21-fishbase-pomacanthus-annularis',
        'research-wave21-fishipedia-pomacanthus-annularis',
        'adw-pomacanthus-annularis-predation-wave24',
      ],
      note: 'Repeated exact-taxon review across FishBase, Fishipedia and Animal Diversity Web did not establish a tolerated aquarium pH range for Pomacanthus annularis. ADW supplies only an optimum point of pH 8; Wave26 and Wave28 explicitly rejected promoting that point as {8,8}. Keep pH terminal-unknown until a direct min-max husbandry range is available.',
      reviewedAt: '2026-10-17',
      researchDisposition: 'terminal_unknown_hold',
    },
  ],
  sp_0198: [
    {
      speciesId: 'sp_0198',
      field: 'space',
      code: 'species_space_minimum_conflicted',
      sourceIds: [
        'seriouslyfish-channa-diplogramma',
        'baqua-channa-diplogramma-tank-minimum',
        'fishipedia-channa-diplogramma-tank-minimum',
      ],
      note: 'Targeted exact-taxon review found irreconcilable aquarium-minimum guidance: Seriously Fish records no numeric aquarium base and recommends only public installations or the very largest private aquaria, B-Aqua gives 500 L, and Fishi-pedia gives 3000 L. Keep tank_size terminal-unknown until a stronger exact-taxon numeric husbandry authority resolves the conflict; do not infer from adult size or choose a value merely to clear coverage.',
      reviewedAt: '2026-10-14',
      researchDisposition: 'terminal_unknown_hold',
    },
  ],
  sp_0224: [
    {
      speciesId: 'sp_0224',
      field: 'social',
      code: 'variant_husbandry_not_established',
      sourceIds: ['batch03-fishbase-channa-argus', 'northern-snakehead-fws-erss-2024', 'northern-snakehead-usgs-diet-2012'],
      note: 'Reviewed Channa argus sources establish base-species ecology and predation authority, and the reviewed Platinum identity may inherit that evidence through the canonical taxon bridge. Targeted review still does not establish a stable social mode or territoriality value, so those husbandry fields remain fail-closed; this ceiling does not block reviewed predation inheritance.',
      reviewedAt: '2026-09-22',
      researchDisposition: 'terminal_unknown_hold',
    },
    {
      speciesId: 'sp_0224',
      field: 'feeding',
      code: 'variant_husbandry_not_established',
      sourceIds: ['batch03-fishbase-channa-argus', 'northern-snakehead-usgs-diet-2012'],
      note: 'Reviewed sources establish Channa argus feeding ecology, but no reviewed source establishes Platinum-morph-specific feeding authority. Keep this field fail-closed rather than converting base-species diet evidence into a morph husbandry recommendation.',
      reviewedAt: '2026-09-22',
      researchDisposition: 'terminal_unknown_hold',
    },
    {
      speciesId: 'sp_0224',
      field: 'care',
      code: 'variant_husbandry_not_established',
      sourceIds: ['batch03-fishbase-channa-argus', 'northern-snakehead-fws-erss-2024'],
      note: 'Reviewed Channa argus sources do not establish a Platinum-morph-specific aquarium care protocol. Existing base-species temperature, size and ecological evidence remains useful context but is not promoted into morph-specific care authority.',
      reviewedAt: '2026-09-22',
      researchDisposition: 'terminal_unknown_hold',
    },
  ],
  sp_0258: [
    {
      speciesId: 'sp_0258',
      field: 'social',
      code: 'variant_social_not_established',
      sourceIds: [
        'sciadv-betta-phenotypic-diversity',
        'ygcen-betta-behavior-variation-2022',
      ],
      note: 'Koi/candy is a reviewed mosaic commercial phenotype of domesticated Betta splendens, but published aggression work shows substantial individual/strain variation and does not establish a Koi-specific stable social mode. Keep social authority fail-closed; this social ceiling does not block separately reviewed, field-scoped base-species space or trophic inheritance.',
      reviewedAt: '2026-09-22',
      researchDisposition: 'terminal_unknown_hold',
    },
    {
      speciesId: 'sp_0258',
      field: 'feeding',
      code: 'variant_husbandry_not_established',
      sourceIds: ['sciadv-betta-phenotypic-diversity'],
      note: 'The Koi/candy phenotype identity is reviewed, but no reviewed source establishes a Koi-specific feeding protocol. Base-species Betta feeding guidance is not promoted to the commercial phenotype without an explicit reviewed bridge.',
      reviewedAt: '2026-09-22',
      researchDisposition: 'terminal_unknown_hold',
    },
    {
      speciesId: 'sp_0258',
      field: 'care',
      code: 'variant_husbandry_not_established',
      sourceIds: ['sciadv-betta-phenotypic-diversity'],
      note: 'The Koi/candy phenotype identity is reviewed, but no reviewed source establishes Koi-specific husbandry beyond the explicitly bridged water, temperature, pH and adult-size fields. Keep broader care authority fail-closed.',
      reviewedAt: '2026-09-22',
      researchDisposition: 'terminal_unknown_hold',
    },
  ],
};

knowledgeEvidenceCeilings[l240PredationEvidenceCeiling20261028.speciesId] = [
  ...(knowledgeEvidenceCeilings[l240PredationEvidenceCeiling20261028.speciesId] ?? []),
  l240PredationEvidenceCeiling20261028,
];
for (const ceiling of compatibilityPredationEvidenceCeilingsWave36) {
  knowledgeEvidenceCeilings[ceiling.speciesId] = [
    ...(knowledgeEvidenceCeilings[ceiling.speciesId] ?? []),
    ceiling,
  ];
}

for (const ceiling of speciesFeedingEvidenceCeilingsBatch74) {
  knowledgeEvidenceCeilings[ceiling.speciesId] = [
    ...(knowledgeEvidenceCeilings[ceiling.speciesId] ?? []),
    ceiling,
  ];
}

for (const ceiling of assassinSnailSocialEvidenceCeilingsBatch76) {
  knowledgeEvidenceCeilings[ceiling.speciesId] = [
    ...(knowledgeEvidenceCeilings[ceiling.speciesId] ?? []),
    ceiling,
  ];
}

for (const ceiling of vittinaSocialEvidenceCeilingsBatch77) {
  knowledgeEvidenceCeilings[ceiling.speciesId] = [
    ...(knowledgeEvidenceCeilings[ceiling.speciesId] ?? []),
    ceiling,
  ];
}

for (const ceiling of briareumViolaceumSocialEvidenceCeilingsBatch88) {
  knowledgeEvidenceCeilings[ceiling.speciesId] = [
    ...(knowledgeEvidenceCeilings[ceiling.speciesId] ?? []),
    ceiling,
  ];
}

for (const ceiling of radianthusCrispaSocialEvidenceCeilingsBatch91) {
  knowledgeEvidenceCeilings[ceiling.speciesId] = [
    ...(knowledgeEvidenceCeilings[ceiling.speciesId] ?? []),
    ceiling,
  ];
}

for (const ceiling of catalaphylliaJardineiSocialEvidenceCeilingsBatch90) {
  knowledgeEvidenceCeilings[ceiling.speciesId] = [
    ...(knowledgeEvidenceCeilings[ceiling.speciesId] ?? []),
    ceiling,
  ];
}

for (const ceiling of tubastraeaCoccineaSocialEvidenceCeilingsBatch87) {
  knowledgeEvidenceCeilings[ceiling.speciesId] = [
    ...(knowledgeEvidenceCeilings[ceiling.speciesId] ?? []),
    ceiling,
  ];
}

for (const ceiling of lysmataBoggessiSocialEvidenceCeilingsBatch86) {
  knowledgeEvidenceCeilings[ceiling.speciesId] = [
    ...(knowledgeEvidenceCeilings[ceiling.speciesId] ?? []),
    ceiling,
  ];
}

for (const ceiling of thorAmboinensisSocialEvidenceCeilingsBatch85) {
  knowledgeEvidenceCeilings[ceiling.speciesId] = [
    ...(knowledgeEvidenceCeilings[ceiling.speciesId] ?? []),
    ceiling,
  ];
}

for (const ceiling of caridinaDennerliSocialEvidenceCeilingsBatch84) {
  knowledgeEvidenceCeilings[ceiling.speciesId] = [
    ...(knowledgeEvidenceCeilings[ceiling.speciesId] ?? []),
    ceiling,
  ];
}

for (const ceiling of natalensisEvidenceCeilingsBatch83) {
  knowledgeEvidenceCeilings[ceiling.speciesId] = [
    ...(knowledgeEvidenceCeilings[ceiling.speciesId] ?? []),
    ceiling,
  ];
}

for (const ceiling of pomaceaDiffusaSocialEvidenceCeilingsBatch82) {
  knowledgeEvidenceCeilings[ceiling.speciesId] = [
    ...(knowledgeEvidenceCeilings[ceiling.speciesId] ?? []),
    ceiling,
  ];
}

for (const ceiling of paguristesCadenatiSocialEvidenceCeilingsBatch81) {
  knowledgeEvidenceCeilings[ceiling.speciesId] = [
    ...(knowledgeEvidenceCeilings[ceiling.speciesId] ?? []),
    ceiling,
  ];
}

for (const ceiling of lysmataAmboinensisSocialEvidenceCeilingsBatch80) {
  knowledgeEvidenceCeilings[ceiling.speciesId] = [
    ...(knowledgeEvidenceCeilings[ceiling.speciesId] ?? []),
    ceiling,
  ];
}

for (const ceiling of geosesarmaSocialEvidenceCeilingsBatch79) {
  knowledgeEvidenceCeilings[ceiling.speciesId] = [
    ...(knowledgeEvidenceCeilings[ceiling.speciesId] ?? []),
    ceiling,
  ];
}

for (const ceiling of clithonSocialEvidenceCeilingsBatch78) {
  knowledgeEvidenceCeilings[ceiling.speciesId] = [
    ...(knowledgeEvidenceCeilings[ceiling.speciesId] ?? []),
    ceiling,
  ];
}

for (const ceiling of cynopsOrientalisSocialEvidenceCeilingsBatch101) {
  knowledgeEvidenceCeilings[ceiling.speciesId] = [
    ...(knowledgeEvidenceCeilings[ceiling.speciesId] ?? []),
    ceiling,
  ];
}

for (const ceiling of caridinaMultidentataSocialEvidenceCeilingsBatch101) {
  knowledgeEvidenceCeilings[ceiling.speciesId] = [
    ...(knowledgeEvidenceCeilings[ceiling.speciesId] ?? []),
    ceiling,
  ];
}

for (const ceiling of compatibilityGoldfishVariantPredationEvidenceCeilingsWave37) {
  knowledgeEvidenceCeilings[ceiling.speciesId] = [
    ...(knowledgeEvidenceCeilings[ceiling.speciesId] ?? []),
    ceiling,
  ];
}

export const getKnowledgeEvidenceCeilings = (speciesId: string) => knowledgeEvidenceCeilings[speciesId] ?? [];
export const getKnowledgeEvidenceCeiling = (speciesId: string, field?: KnowledgeEvidenceField) => {
  const ceilings = getKnowledgeEvidenceCeilings(speciesId);
  return field ? ceilings.find(item => item.field === field) : ceilings[0];
};
