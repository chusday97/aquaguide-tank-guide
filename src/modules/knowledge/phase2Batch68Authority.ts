import type { SpeciesKnowledgeProfile } from './knowledge.types';
import type { Phase2AuthorityRecord } from './phase2AuthorityRegistry';

export const phase2Batch68ProfileIds = ['sp_0460','sp_0461','sp_0462','sp_0463','sp_0464','sp_0465','sp_0466'] as const;

const reviewedAt = '2026-10-23';
const evidence = (sourceIds: string[], note: string, confidence: 'verified' | 'derived' = 'verified') => ({
  confidence,
  reviewStatus: 'reviewed' as const,
  sourceIds,
  reviewedAt,
  note,
});

const unknownSex = (sourceIds: string[]): SpeciesKnowledgeProfile['knowledge']['sexIdentification'] => ({
  title: '本轮不提供稳定的外观公母判断',
  summary: '本轮来源用于环境、食性和饲养边界，不把未经审核的外观特征扩展成性别判断规则。',
  points: ['需要配对繁殖时，应使用物种专属的成熟个体性别资料。'],
  confidence: 'unknown',
  source: { type: 'unknown', label: '性别字段未纳入本轮', confidence: 'unknown' },
  reliableFromLifeStage: 'unknown',
  evidence: evidence(sourceIds, 'Turtle Wave A does not promote sex-identification claims from ecology/husbandry sources.', 'derived'),
});

const cautiousAquaticTurtleSocial = (exactSourceIds: string[], note?: string): SpeciesKnowledgeProfile['knowledge']['socialBehavior'] => ({
  mode: 'variable',
  territoriality: 'unknown',
  finNipping: 'unknown',
  predationRisk: 'unknown',
  swimmingPace: 'unknown',
  summary: '没有证据表明该物种需要通过群养来维持健康；Merck 指出大多数非繁殖期水龟更适合单独管理，因为共同进食和资源竞争可能造成创伤。这里采用“默认分开管理、同养需观察”的保守规则，不把它硬写成天生独居或高领地。',
  evidence: evidence(
    [...exactSourceIds, 'merck-reptile-husbandry'],
    note ?? 'Exact-species ecology is combined with Merck aquatic-turtle husbandry. The class source supports conservative captive social management, not a universal hard solitary trait.',
    'derived',
  ),
});

const terrapinSpace = (
  exactSourceIds: string[],
  notes: string[],
  adultLengthCm?: number,
): SpeciesKnowledgeProfile['knowledge']['spaceAndGrowth'] => ({
  ...(adultLengthCm ? { adultLengthCm: { max: adultLengthCm, measurement: 'unknown' as const } } : {}),
  activityLevel: 'unknown',
  spaceNotes: [
    ...notes,
    'Merck 对 tortoises/terrapins 的最低空间基线为每 0.1 m 背甲长度至少 0.2 m²；本轮保留面积公式，不把它伪造为固定“多少升”。',
  ],
  evidence: evidence(
    [...exactSourceIds, 'merck-reptile-space-requirements'],
    'Exact-species aquatic/semiaquatic ecology establishes applicability; Merck supplies the group-level minimum-area formula. No unsupported fixed-liter conversion is inferred.',
    'derived',
  ),
});

export const phase2Batch68Knowledge: Record<string, SpeciesKnowledgeProfile['knowledge']> = {
  sp_0460: {
    sexIdentification: unknownSex(['merck-red-eared-slider-husbandry']),
    environment: {
      waterType: 'freshwater',
      notes: [
        'Merck 将红耳龟列为水栖、温带至亚热带饲养对象；表中 22–27°C 是空气 POTZ，不等同于未经证明的水温目标。',
        '需要广谱 UVB；晒背点通常应高于环境温度，夜间温度可下降。',
      ],
      evidence: evidence(['merck-red-eared-slider-husbandry'], 'Exact red-eared slider husbandry table supports aquatic habitat, broad-spectrum lighting and air POTZ; no legacy pH or water-temperature range is promoted.'),
    },
    socialBehavior: cautiousAquaticTurtleSocial(['merck-red-eared-slider-husbandry']),
    spaceAndGrowth: {
      activityLevel: 'unknown',
      spaceNotes: [
        'Merck 对红耳龟明确要求至少 30 cm 水深，陆地区域约占缸体 1/3。',
        '另按 terrapin 最低面积基线随背甲长度扩展空间；没有审核后的成体背甲长度时，不自动生成固定升数。',
      ],
      evidence: evidence(
        ['merck-red-eared-slider-husbandry', 'merck-reptile-space-requirements'],
        'Species-specific red-eared slider layout requirements are combined with Merck chelonian space guidance; no unsupported fixed-liter minimum is asserted.',
        'derived',
      ),
    },
  },
  sp_0461: {
    sexIdentification: unknownSex(['nies-chinemys-reevesii']),
    environment: {
      waterType: 'freshwater',
      notes: ['日本国立环境研究所记录其为淡水龟，主要利用流速较缓的河流和低地湖沼，并有晒背和水中越冬行为。'],
      evidence: evidence(['nies-chinemys-reevesii'], 'NIES exact-species record supports freshwater slow-flowing river/lake habitat and basking/overwintering behavior.'),
    },
    socialBehavior: cautiousAquaticTurtleSocial(['nies-chinemys-reevesii']),
    spaceAndGrowth: terrapinSpace(
      ['nies-chinemys-reevesii'],
      ['NIES 记录背甲长度雄性最大约 20 cm、雌性可超过 30 cm；空间规划应按较大的成体个体预留。'],
      30,
    ),
  },
  sp_0462: {
    sexIdentification: unknownSex(['npust-mauremys-sinensis']),
    environment: {
      waterType: 'freshwater',
      notes: ['屏东科技大学与 IUCN 均记录其利用低海拔、流速缓慢的河川、池塘、沼泽或沟渠等淡水湿地，并具有明显水栖/游泳行为。'],
      evidence: evidence(['npust-mauremys-sinensis', 'iucn-mauremys-sinensis'], 'Exact-species university and IUCN records support freshwater slow/still wetland habitat.'),
    },
    socialBehavior: cautiousAquaticTurtleSocial(['npust-mauremys-sinensis', 'iucn-mauremys-sinensis']),
    spaceAndGrowth: terrapinSpace(
      ['npust-mauremys-sinensis', 'iucn-mauremys-sinensis'],
      ['该物种为典型水栖泽龟，需要水域与可离水活动/晒背的空间；当前来源不足以生成一个固定“最低升数”。'],
    ),
  },
  sp_0463: {
    sexIdentification: unknownSex(['usgs-sternotherus-carinatus', 'herpconbio-sternotherus-carinatus-diet']),
    environment: {
      waterType: 'freshwater',
      notes: ['USGS 将其列为淡水龟；同行评议饮食研究直接在美国东南部河流系统采集并研究该物种。'],
      evidence: evidence(['usgs-sternotherus-carinatus', 'herpconbio-sternotherus-carinatus-diet'], 'USGS identity/freshwater record plus peer-reviewed riverine field study support freshwater aquatic ecology.'),
    },
    socialBehavior: cautiousAquaticTurtleSocial(['usgs-sternotherus-carinatus', 'herpconbio-sternotherus-carinatus-diet']),
    spaceAndGrowth: terrapinSpace(
      ['usgs-sternotherus-carinatus', 'herpconbio-sternotherus-carinatus-diet'],
      ['作为水栖麝香龟，空间重点是可转身、上浮换气、底层活动和避免拥挤；当前不保留旧模板 100 L 作为 reviewed minimum。'],
    ),
  },
  sp_0464: {
    sexIdentification: unknownSex(['usgs-staurotypus-salvinii']),
    environment: {
      waterType: 'freshwater',
      notes: ['USGS 记录其栖息于流速缓慢、软底并有水生植物的水体。'],
      evidence: evidence(['usgs-staurotypus-salvinii'], 'USGS exact-species ecology supports slow-flowing freshwater with soft substrate and aquatic vegetation.'),
    },
    socialBehavior: cautiousAquaticTurtleSocial(['usgs-staurotypus-salvinii']),
    spaceAndGrowth: terrapinSpace(
      ['usgs-staurotypus-salvinii'],
      ['USGS 支持其水栖生态，但没有直接给出家庭饲养固定升数；旧模板 200 L 不再作为 reviewed minimum。'],
    ),
  },
  sp_0465: {
    sexIdentification: unknownSex(['iucn-carettochelys-insculpta']),
    environment: {
      waterType: 'unknown',
      waterTypes: ['freshwater', 'brackish'],
      notes: ['IUCN 记录猪鼻龟利用河流、三角洲、河口、泻湖、沼泽、湖泊等环境；这里保留淡水与半咸水记录，不推断固定盐度。'],
      evidence: evidence(['iucn-carettochelys-insculpta'], 'IUCN exact-species assessment supports freshwater and estuarine/brackish habitat use; no salinity target is inferred.'),
    },
    socialBehavior: cautiousAquaticTurtleSocial(
      ['iucn-carettochelys-insculpta'],
      'IUCN records congregatory/dispersive behavior in nature, while Merck warns most captive nonbreeding aquatic turtles are safer managed singly. Wild aggregation is not treated as a captive social requirement.',
    ),
    spaceAndGrowth: {
      adultLengthCm: { max: 57, measurement: 'unknown' },
      minVolumeLiters: 1425,
      activityLevel: 'unknown',
      spaceNotes: [
        'IUCN 记录雌性最大可达约 57 cm 背甲长，并显示其高度水栖。',
        'Merck 对 purely aquatic chelonians 的最低空间基线是每 0.1 m 背甲长度 0.25 m³；按 57 cm 成体上限折算约 1.425 m³（1425 L）。',
        '这是一条保守的成体空间下限推导，不等于所有个体一开始都需要按最大体型配置。',
      ],
      evidence: evidence(
        ['iucn-carettochelys-insculpta', 'merck-reptile-space-requirements'],
        'IUCN provides exact-species adult carapace size and highly aquatic ecology; Merck provides the purely-aquatic chelonian minimum-volume formula. 57 cm × 0.25 m³ per 10 cm = 1.425 m³.',
        'derived',
      ),
    },
  },
  sp_0466: {
    sexIdentification: unknownSex(['tn-sternotherus-odoratus']),
    environment: {
      waterType: 'freshwater',
      notes: ['Tennessee Wildlife Resources Agency 记录其主要利用永久或浅水的河流、溪流、沼泽、沟渠、湿地和小池塘，并偏好有水生植物的环境。'],
      evidence: evidence(['tn-sternotherus-odoratus'], 'State wildlife agency exact-species account supports freshwater aquatic habitat and vegetation association.'),
    },
    socialBehavior: cautiousAquaticTurtleSocial(['tn-sternotherus-odoratus']),
    spaceAndGrowth: terrapinSpace(
      ['tn-sternotherus-odoratus'],
      ['州级物种资料记录成体约 2–4.5 英寸；空间应按背甲长度扩展，而不是沿用旧模板 100 L。'],
      11.43,
    ),
  },
};

export const phase2Batch68Authority: Record<string, Phase2AuthorityRecord> = {
  sp_0460: {
    feeding: {
      status: 'reviewed_supported',
      citationIds: ['merck-red-eared-slider-husbandry'],
      factEvidence: 'Merck lists the red-eared slider diet as herbivorous-major with insect and minor carnivorous components, supporting an omnivorous diet with a strong plant component.',
    },
    care: { status: 'reviewed_unknown', citationIds: ['merck-red-eared-slider-husbandry'], factEvidence: 'The source supports core husbandry requirements but not a universal feeding schedule/portion rule for every age and setup.' },
  },
  sp_0461: {
    feeding: {
      status: 'reviewed_supported',
      citationIds: ['nies-chinemys-reevesii'],
      factEvidence: 'NIES describes Chinemys/Mauremys reevesii as omnivorous, feeding on aquatic plants, aquatic insects, crustaceans, earthworms, frogs and fish.',
    },
    care: { status: 'reviewed_unknown', citationIds: ['nies-chinemys-reevesii'], factEvidence: 'Natural ecology does not establish a universal captive feeding frequency or complete husbandry prescription.' },
  },
  sp_0462: {
    feeding: {
      status: 'reviewed_supported',
      citationIds: ['npust-mauremys-sinensis'],
      factEvidence: 'NPUST describes Mauremys sinensis as omnivorous, eating fish, shrimp and aquatic plants, with juveniles more carnivorous and adults more herbivorous.',
    },
    care: { status: 'reviewed_unknown', citationIds: ['npust-mauremys-sinensis'], factEvidence: 'The exact-species ecology source does not establish a universal captive feeding frequency or portion size.' },
  },
  sp_0463: {
    feeding: {
      status: 'reviewed_supported',
      citationIds: ['herpconbio-sternotherus-carinatus-diet'],
      factEvidence: 'Peer-reviewed diet analysis characterizes Sternotherus carinatus as a benthic-feeding omnivore; insects, crayfish, gastropods, unionids and seeds occur in the diet, with strong molluscivory where clams are abundant.',
    },
    care: { status: 'reviewed_unknown', citationIds: ['herpconbio-sternotherus-carinatus-diet'], factEvidence: 'Wild diet evidence does not establish a universal captive schedule or portion rule.' },
  },
  sp_0464: {
    feeding: {
      status: 'reviewed_supported',
      citationIds: ['usgs-staurotypus-salvinii'],
      factEvidence: 'USGS describes Staurotypus salvinii as carnivorous, eating aquatic invertebrates, fish, amphibians and carrion.',
    },
    care: { status: 'reviewed_unknown', citationIds: ['usgs-staurotypus-salvinii'], factEvidence: 'The ecology source does not establish a universal captive feeding schedule or portion rule.' },
  },
  sp_0465: {
    feeding: {
      status: 'reviewed_supported',
      citationIds: ['iucn-carettochelys-insculpta'],
      factEvidence: 'IUCN describes Carettochelys insculpta as omnivorous but principally feeding on fruits, leaves, stems and aquatic plants, with molluscs, crustaceans, insects, fish and carrion also consumed.',
    },
    care: { status: 'reviewed_unknown', citationIds: ['iucn-carettochelys-insculpta'], factEvidence: 'Exact natural diet and ecology do not establish a universal captive feeding schedule or portion rule.' },
  },
  sp_0466: {
    feeding: {
      status: 'reviewed_supported',
      citationIds: ['tn-sternotherus-odoratus'],
      factEvidence: 'Tennessee Wildlife Resources Agency lists crayfish, minnows, tadpoles, fish eggs, algae, aquatic insects and carrion in Sternotherus odoratus diet, supporting omnivory.',
    },
    care: { status: 'reviewed_unknown', citationIds: ['tn-sternotherus-odoratus'], factEvidence: 'The state species account does not establish a universal captive feeding schedule or portion rule.' },
  },
};
