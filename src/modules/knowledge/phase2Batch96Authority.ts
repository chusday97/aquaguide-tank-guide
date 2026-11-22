import type { Phase2AuthorityRecord } from './phase2AuthorityRegistry';
import type { KnowledgeFieldEvidence, SpeciesKnowledgeProfile } from './knowledge.types';

const reviewedAt = '2026-10-25';

const sources = {
  astro: ['batch34-worms-astropecten-polyacanthus', 'sealifebase-astropecten-polyacanthus'],
  trachy: ['batch34-worms-trachyphyllia-geoffroyi', 'coraltraits-trachyphyllia-geoffroyi', 'corals-world-trachyphyllia-geoffroyi'],
  fromia: ['batch35-worms-fromia-milleporella', 'sealifebase-fromia-milleporella'],
  tub: ['batch35-worms-tubastraea-faulkneri', 'churaumi-tubastraea-faulkneri'],
  micro: ['batch36-worms-micromussa-lordhowensis', 'coraltraits-micromussa-lordhowensis'],
  ptera: ['batch31-fishbase-pterapogon-kauderni'],
  chaeto: ['batch32-fishbase-chaetodon-auriga'],
} as const;

const evidence = (sourceIds: readonly string[], note: string): KnowledgeFieldEvidence => ({
  confidence: 'verified',
  reviewStatus: 'reviewed',
  sourceIds: [...sourceIds],
  reviewedAt,
  note,
});

const unknownSocial = (sourceIds: readonly string[], summary: string): NonNullable<SpeciesKnowledgeProfile['knowledge']['socialBehavior']> => ({
  mode: 'unknown',
  territoriality: 'unknown',
  finNipping: 'unknown',
  predationRisk: 'unknown',
  summary,
  evidence: evidence(sourceIds, 'Available exact-species ecology does not establish a universal aquarium social, aggression or stocking rule.'),
});

const colonySocial = (sourceIds: readonly string[], summary: string): NonNullable<SpeciesKnowledgeProfile['knowledge']['socialBehavior']> => ({
  mode: 'colony',
  territoriality: 'unknown',
  finNipping: 'unknown',
  predationRisk: 'unknown',
  summary,
  evidence: evidence(sourceIds, 'Colony form is retained as coral morphology/ecology only; it does not establish a household stocking or aggression rule.'),
});

export const phase2Batch96ProfileIds = [
  'sp_0195',
  'sp_0326',
  'sp_0328',
  'sp_0331',
  'sp_0369',
  'sp_0025',
  'sp_0186',
] as const;

export const phase2Batch96Knowledge = {
  sp_0195: {
    environment: {
      waterType: 'saltwater',
      waterTypes: ['saltwater'],
      notes: [
        'Astropecten polyacanthus 是海水底栖海星；SeaLifeBase 记录其白天埋在沙中、夜间到沙面活动觅食。',
        '遗留温度、pH、最低升数和海水鱼通用模板不进入 reviewed authority。',
      ],
      evidence: evidence(sources.astro, 'WoRMS identity plus exact-species SeaLifeBase ecology support marine, sand-burying and nocturnal sand-surface activity.'),
    },
    socialBehavior: unknownSocial(sources.astro, '现有 exact-species 资料支持捕食和沙地活动，但不足以建立固定单养/群养数量或鱼类式领地等级。'),
    spaceAndGrowth: {
      activityLevel: 'unknown',
      substrateNotes: ['沙底是其自然活动与潜埋结构的一部分；白天可埋沙，夜间在沙面觅食。'],
      spaceNotes: ['SeaLifeBase 记录最大约 12 cm 盘宽；该尺度用于理解身体占位，不换算成固定最低升数。'],
      evidence: evidence(sources.astro, 'Exact-species body scale and sand-use evidence support substrate/space semantics without a fixed aquarium volume.'),
    },
  },
  sp_0326: {
    environment: {
      waterType: 'saltwater',
      waterTypes: ['saltwater'],
      notes: [
        'Trachyphyllia geoffroyi 为含共生藻的海水珊瑚。',
        'Corals of the World 记录其常见于 inter-reef 软底和受保护浅水海湾；遗留 23–26°C、pH 8.1–8.4 及通用光流数值不升级为 exact-species aquarium optimum。',
      ],
      evidence: evidence(sources.trachy, 'Exact-species sources support marine, zooxanthellate, protected soft-substrate/inter-reef ecology.'),
    },
    socialBehavior: colonySocial(sources.trachy, 'colony 仅描述珊瑚群体形态，不代表家庭水族箱固定数量，也不转换成 Peaceful/Aggressive 等级。'),
    spaceAndGrowth: {
      activityLevel: 'unknown',
      substrateNotes: ['Coral Trait Database 记录为 unattached；Corals of the World 记录其自由生活于软底环境。'],
      spaceNotes: ['Coral Trait Database 给出约 8 cm colony maximum diameter；这是形态尺度，不换算成固定最低升数或固定珊瑚间距。'],
      evidence: evidence(sources.trachy, 'Exact-species unattached/free-living soft-substrate form and colony scale support coral-specific space semantics.'),
    },
  },
  sp_0328: {
    environment: {
      waterType: 'saltwater',
      waterTypes: ['saltwater'],
      notes: [
        'Fromia milleporella 为 Indo-West Pacific 的 benthic marine 海星。',
        '遗留温度、pH、缸体积和海水鱼通用模板不进入 reviewed authority。',
      ],
      evidence: evidence(sources.fromia, 'WoRMS identity plus exact-species SeaLifeBase support benthic marine ecology.'),
    },
    socialBehavior: unknownSocial(sources.fromia, '现有 exact-species 资料不支持固定群养数量、鱼类式领地等级或 Peaceful 标签。'),
    spaceAndGrowth: {
      activityLevel: 'unknown',
      substrateNotes: ['SeaLifeBase 记录 benthic 与 substrate film/deposit feeding；空间判断围绕可持续底质表面觅食，而不是固定最低升数。'],
      spaceNotes: ['不把旧海水鱼模板中的全层活动或缸体积语义投射给海星。'],
      evidence: evidence(sources.fromia, 'Exact-species benthic and substrate-feeding evidence supports bottom-surface use without fixed aquarium volume.'),
    },
  },
  sp_0331: {
    environment: {
      waterType: 'saltwater',
      waterTypes: ['saltwater'],
      notes: [
        'Okinawa Churaumi Aquarium 记录 Tubastraea faulkneri 生活在岩礁壁面/岩阴等弱光位置，并明确体内没有褐虫藻。',
        '遗留 23–26°C、pH 8.1–8.4 和固定光照/水流模板不升级为 exact-species aquarium optimum。',
      ],
      evidence: evidence(sources.tub, 'Exact-species taxonomy and aquarium-institution evidence support marine rocky/shaded habitat and azooxanthellate biology.'),
    },
    socialBehavior: colonySocial(sources.tub, 'Tubastraea faulkneri 的 colony 仅描述珊瑚群体形态，不推导固定水族箱数量、间距或鱼类式 aggression。'),
    spaceAndGrowth: {
      activityLevel: 'unknown',
      substrateNotes: ['自然记录指向岩礁壁面、岩阴等硬质结构；空间语义围绕附着基底和群体扩展。'],
      spaceNotes: ['不从捕食触手、弱光生境或群体形态推导固定厘米间距或最低升数。'],
      evidence: evidence(sources.tub, 'Exact-species habitat supports hard-substrate colony placement without fixed aquarium volume or clearance.'),
    },
  },
  sp_0369: {
    environment: {
      waterType: 'saltwater',
      waterTypes: ['saltwater'],
      notes: [
        'WoRMS 维持 Micromussa lordhowensis 为 accepted species；Acanthastrea lordhowensis 为旧组合。',
        'Coral Trait Database 记录其为 zooxanthellate、attached，并偏好 protected reef；遗留水温、pH、光流模板不进入 reviewed authority。',
      ],
      evidence: evidence(sources.micro, 'Current accepted identity plus exact-species trait data support marine, zooxanthellate, attached protected-reef ecology.'),
    },
    socialBehavior: colonySocial(sources.micro, 'Coral Trait Database 的 colonial 仅作为形态事实，不翻译成固定混养数量、间距或 Peaceful/Aggressive 标签。'),
    spaceAndGrowth: {
      activityLevel: 'unknown',
      substrateNotes: ['Coral Trait Database 记录 substrate attachment 为 attached。'],
      spaceNotes: ['massive/colonial 形态用于理解附着与扩展空间；不换算成固定家庭水族箱最低升数。'],
      evidence: evidence(sources.micro, 'Exact-species attached colonial morphology supports coral-specific space semantics without a numeric aquarium minimum.'),
    },
  },
  sp_0025: {
    environment: {
      waterType: 'saltwater',
      waterTypes: ['saltwater'],
      notes: [
        'FishBase 记录 Pterapogon kauderni 为 marine demersal，常见于淤泥沙底、海草床，并与长棘海胆等庇护结构关联。',
        '不把遗留海水模板的温度、pH 或最低升数升级为 reviewed aquarium threshold。',
      ],
      evidence: evidence(sources.ptera, 'Exact-species FishBase ecology supports marine demersal seagrass/silty-sand habitat and refuge associations.'),
    },
    socialBehavior: {
      mode: 'group',
      territoriality: 'unknown',
      finNipping: 'unknown',
      predationRisk: 'unknown',
      summary: 'FishBase 记录其自然环境中可形成群体并与长棘海胆等庇护结构关联；这里只保留自然 group 语义，不推导家庭水族箱最低群体数量或固定性别比例。',
      evidence: evidence(sources.ptera, 'Exact-species FishBase supports natural group occurrence without establishing a household minimum group size or stocking prescription.'),
    },
    spaceAndGrowth: {
      adultLengthCm: { max: 8.6, measurement: 'TL' },
      activityLevel: 'unknown',
      substrateNotes: ['自然记录包括淤泥沙底、海草床和海胆等庇护结构。'],
      spaceNotes: ['FishBase 最大体长约 8.6 cm TL；现有来源不建立家庭水族箱最低升数或最小缸长。'],
      evidence: evidence(sources.ptera, 'Exact-species FishBase size and habitat evidence support body scale/refuge semantics without a fixed aquarium minimum.'),
    },
  },
  sp_0186: {
    environment: {
      waterType: 'saltwater',
      waterTypes: ['saltwater'],
      notes: [
        'FishBase 记录 Chaetodon auriga 为 reef-associated marine species，可见于富珊瑚礁、藻丛和碎石覆盖环境。',
        '不把遗留海水模板的温度、pH 或最低升数升级为 reviewed aquarium threshold。',
      ],
      evidence: evidence(sources.chaeto, 'Exact-species FishBase ecology supports marine reef/weedy/rubble habitat.'),
    },
    socialBehavior: {
      mode: 'variable',
      territoriality: 'unknown',
      finNipping: 'unknown',
      predationRisk: 'unknown',
      summary: 'FishBase 记录 Chaetodon auriga 可单独、成对或形成聚集并在较大范围觅食；因此保留 variable，不转换成固定家庭水族箱配对/群养数量。',
      evidence: evidence(sources.chaeto, 'Exact-species FishBase supports solitary, paired and aggregated occurrence without a universal aquarium stocking rule.'),
    },
    spaceAndGrowth: {
      adultLengthCm: { max: 25, measurement: 'TL' },
      activityLevel: 'unknown',
      spaceNotes: [
        'FishBase 最大体长约 25 cm TL，并记录个体/成对/群体会在较大范围游动觅食。',
        '这些自然尺度用于说明体型和活动空间，不机械换算成未经来源支持的家庭水族箱最低升数。',
      ],
      evidence: evidence(sources.chaeto, 'Exact-species FishBase size and roaming ecology support body/activity scale without a fixed aquarium minimum.'),
    },
  },
} satisfies Record<(typeof phase2Batch96ProfileIds)[number], SpeciesKnowledgeProfile['knowledge']>;

export const phase2Batch96Authority: Record<string, Phase2AuthorityRecord> = {
  sp_0195: {
    feeding: { status: 'reviewed_supported', citationIds: [sources.astro[1]], factEvidence: 'SeaLifeBase records Astropecten polyacanthus feeding primarily on bivalves, gastropods and other small invertebrates buried in sand. The Google marine-fish template is removed; no fixed menu, frequency, portion, layer or avoid-food list is invented.' },
    environment: { status: 'reviewed_supported', citationIds: [...sources.astro], factEvidence: 'Exact-species authority supports a marine reef-associated sand-burying sea star; legacy aquarium chemistry and volume values are not promoted.' },
    care: { status: 'reviewed_unknown', citationIds: [sources.astro[1]], factEvidence: 'Exact-species ecology does not establish a universal household feeding schedule, sand depth, minimum volume, numeric chemistry target or social stocking rule.' },
  },
  sp_0326: {
    feeding: { status: 'reviewed_supported', citationIds: [sources.trachy[1]], factEvidence: 'Coral Trait Database records Trachyphyllia geoffroyi as zooxanthellate. The legacy shrimp/mysis/pellet menu and fixed 1–3x/week target-feeding schedule are not promoted without exact-species support.' },
    environment: { status: 'reviewed_supported', citationIds: [...sources.trachy], factEvidence: 'Exact-species sources support marine, zooxanthellate, unattached/free-living soft-substrate ecology in protected inter-reef/shallow embayment settings.' },
    care: { status: 'reviewed_unknown', citationIds: [sources.trachy[1], sources.trachy[2]], factEvidence: 'No universal supplemental menu/frequency, numeric light/flow target, minimum aquarium volume or coral clearance is established by the promoted evidence.' },
  },
  sp_0328: {
    feeding: { status: 'reviewed_supported', citationIds: [sources.fromia[1]], factEvidence: 'SeaLifeBase records Fromia milleporella as a substrate film/deposit feeder. The generic marine-fish pellet/brine/mysis daily template is removed.' },
    environment: { status: 'reviewed_supported', citationIds: [...sources.fromia], factEvidence: 'Exact-species authority supports a benthic marine Indo-West Pacific sea star; no numeric aquarium chemistry or minimum-volume threshold is promoted.' },
    care: { status: 'reviewed_unknown', citationIds: [sources.fromia[1]], factEvidence: 'The reviewed evidence does not establish a universal substitute-food schedule, minimum aquarium volume or social stocking rule.' },
  },
  sp_0331: {
    feeding: { status: 'reviewed_supported', citationIds: [sources.tub[1]], factEvidence: 'Okinawa Churaumi Aquarium states Tubastraea faulkneri lacks zooxanthellae and captures zooplankton with its tentacles. The fixed 3–5x/week shrimp/mysis/pellet prescription and absolute “must hand-feed or starve” wording are not promoted.' },
    environment: { status: 'reviewed_supported', citationIds: [...sources.tub], factEvidence: 'Exact-species authority supports a marine azooxanthellate coral associated with rocky walls/shaded rock settings; generic numeric light/flow/chemistry targets remain unpromoted.' },
    care: { status: 'reviewed_unknown', citationIds: [sources.tub[1]], factEvidence: 'Natural zooplankton capture is established, but a universal household feeding frequency/portion, numeric flow/light target, minimum volume or fixed spacing is not.' },
  },
  sp_0369: {
    feeding: { status: 'reviewed_supported', citationIds: [sources.micro[1]], factEvidence: 'Coral Trait Database records Micromussa lordhowensis as zooxanthellate. The generic coral-template pellet/mysis/shrimp menu and fixed 1–3x/week schedule are not promoted.' },
    environment: { status: 'reviewed_supported', citationIds: [...sources.micro], factEvidence: 'WoRMS accepted identity plus exact-species Coral Trait data support a marine zooxanthellate attached coral in protected reef settings; legacy numeric aquarium chemistry/light/flow values remain unpromoted.' },
    care: { status: 'reviewed_unknown', citationIds: [sources.micro[1]], factEvidence: 'The promoted exact-species evidence does not establish a universal supplemental food menu/frequency, numeric light/flow target, minimum volume or fixed spacing.' },
  },
  sp_0025: {
    feeding: { status: 'reviewed_supported', citationIds: [sources.ptera[0]], factEvidence: 'FishBase records Pterapogon kauderni feeding on small benthic and planktonic crustaceans, probably at night. The generic marine carnivore pellet/shrimp/fish-meat schedule is removed.' },
    environment: { status: 'reviewed_supported', citationIds: [sources.ptera[0]], factEvidence: 'FishBase supports marine demersal habitat on silty sand/seagrass with refuge associations such as long-spined sea urchins.' },
    care: { status: 'reviewed_unknown', citationIds: [sources.ptera[0]], factEvidence: 'FishBase ecology does not establish a universal household feeding frequency/portion, minimum aquarium volume or numeric water-chemistry target.' },
  },
  sp_0186: {
    feeding: { status: 'reviewed_supported', citationIds: [sources.chaeto[0]], factEvidence: 'FishBase records adult Chaetodon auriga feeding mainly on polychaetes, sea anemones, coral polyps and algae. This replaces the generic prepared-food template without inventing a fixed schedule.' },
    environment: { status: 'reviewed_supported', citationIds: [sources.chaeto[0]], factEvidence: 'FishBase supports marine reef-associated habitat across coral reef, weedy and rubble-covered areas.' },
    care: { status: 'reviewed_unknown', citationIds: [sources.chaeto[0]], factEvidence: 'Exact-species ecology and natural diet do not establish one universal household feeding schedule, minimum aquarium volume or numeric chemistry target.' },
  },
};
