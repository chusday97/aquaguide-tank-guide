import type { SpeciesKnowledgeProfile } from './knowledge.types';
import type { Phase2AuthorityRecord } from './phase2AuthorityRegistry';

export const phase2Batch69ProfileIds = ['sp_0377','sp_0378','sp_0379','sp_0380','sp_0381','sp_0382','sp_0383','sp_0384'] as const;

const reviewedAt = '2026-10-23';
const evidence = (sourceIds: string[], note: string, confidence: 'verified' | 'derived' = 'verified') => ({
  confidence,
  reviewStatus: 'reviewed' as const,
  sourceIds,
  reviewedAt,
  note,
});

const unknownSex = (sourceIds: string[]): SpeciesKnowledgeProfile['knowledge']['sexIdentification'] => ({
  title: '本轮不提供外观性别判断',
  summary: '本轮来源用于水母的环境、空间、社会结构和食性，不把未审核的生殖/性别特征扩展为识别规则。',
  points: ['需要繁殖判断时，应使用物种与生命阶段专属资料。'],
  confidence: 'unknown',
  source: { type: 'unknown', label: '性别字段未纳入本轮', confidence: 'unknown' },
  reliableFromLifeStage: 'unknown',
  evidence: evidence(sourceIds, 'Jellyfish Wave B does not promote sex-identification claims from rearing/husbandry sources.', 'derived'),
});

const jellySocial = (
  exactSourceIds: string[],
  exceptionNote?: string,
): SpeciesKnowledgeProfile['knowledge']['socialBehavior'] => ({
  mode: 'variable',
  territoriality: 'unknown',
  finNipping: 'unknown',
  predationRisk: 'unknown',
  swimmingPace: 'unknown',
  summary: exceptionNote
    ? '水母没有需要维持的社会结构或层级；AZA 通常建议同种、体型接近的个体展示以减少抢食与损伤。' + exceptionNote
    : '水母没有需要维持的社会结构或层级；AZA 通常建议同种、体型接近的个体展示。长期拥挤或体型差异过大会增加抢食、物理损伤和生长失败风险。',
  evidence: evidence(
    [...exactSourceIds, 'aza-jellyfish-care-manual-2025'],
    'AZA 2025 states that jellies do not require specific social groups or structures, are usually displayed monospecifically and should be managed to avoid overcrowding and large size disparities. Exact-species sources remain attached for species context.',
    'derived',
  ),
});

const jellySpace = (
  exactSourceIds: string[],
  notes: string[],
): SpeciesKnowledgeProfile['knowledge']['spaceAndGrowth'] => ({
  activityLevel: 'unknown',
  spaceNotes: [
    ...notes,
    '空间判断以安全流场、避免吸入口/气泡损伤、允许正常伞体运动和避免长期拥挤为核心；没有直接证据时不生成固定“最低升数”。',
  ],
  evidence: evidence(
    [...exactSourceIds, 'aza-jellyfish-care-manual-2025'],
    'Space is reviewed using exact rearing context plus the AZA class-level enclosure/crowding baseline. Experimental vessel volumes are context, not universal minimum-liter requirements.',
    'derived',
  ),
});

export const phase2Batch69Knowledge: Record<string, SpeciesKnowledgeProfile['knowledge']> = {
  sp_0377: {
    sexIdentification: unknownSex(['springer-aurelia-aurita-metagenesis-2025']),
    environment: {
      waterType: 'saltwater',
      notes: [
        'Aurelia aurita 的 2025 培养研究在 23°C、盐度 33、pH 8.2 的海水条件维持 stock culture；这些是已验证培养背景，不当作全球通用最适范围。',
        '水体变化时应渐进适应盐度；AZA 指出水母会因盐度差异发生明显浮沉变化。',
      ],
      evidence: evidence(['springer-aurelia-aurita-metagenesis-2025', 'aza-jellyfish-care-manual-2025'], 'Exact A. aurita culture conditions establish marine rearing context; AZA supports careful salinity acclimation. Numeric culture settings are not promoted as universal optima.', 'derived'),
    },
    socialBehavior: jellySocial(['springer-aurelia-aurita-metagenesis-2025']),
    spaceAndGrowth: jellySpace(
      ['springer-aurelia-aurita-metagenesis-2025'],
      ['A. aurita 可在专用水母培养系统中维持；本轮不把研究容器体积或旧模板 160 L 解释成最低缸体。'],
    ),
  },
  sp_0378: {
    sexIdentification: unknownSex(['pmc-aurelia-coerulea-metagenesis-2025']),
    environment: {
      waterType: 'saltwater',
      notes: [
        'Aurelia coerulea 的长期培养研究使用海水并以 Artemia 维持；另一项 exact-species 研究记录 20°C、盐度 30–31 的永久培养背景。',
        '这些数值是实验/培养上下文，不直接等同于所有谱系的通用最适温盐度。',
      ],
      evidence: evidence(['pmc-aurelia-coerulea-metagenesis-2025', 'frontiers-aurelia-coerulea-2022'], 'Exact-species culture studies support marine rearing and contextual temperature/salinity values without asserting a universal optimum.', 'derived'),
    },
    socialBehavior: jellySocial(['pmc-aurelia-coerulea-metagenesis-2025']),
    spaceAndGrowth: jellySpace(
      ['pmc-aurelia-coerulea-metagenesis-2025'],
      ['研究中幼小 medusae 转入 30 L Kreisel；该体积仅是实验培养上下文，不是“最低 30 L”规则。'],
    ),
  },
  sp_0379: {
    sexIdentification: unknownSex(['aza-jellyfish-care-manual-2025']),
    environment: {
      waterType: 'saltwater',
      temperatureRangeC: { min: 21, max: 25 },
      notes: [
        'AZA 2025 East Coast Nettle appendix 将 C. quinquecirrha medusa 的理想参数列为 21–25°C、盐度 18–33 ppt、moderate flow。',
        '盐度记录保留在说明中；当前模型没有把 ppt 强行转成其他水化学字段。',
      ],
      evidence: evidence(['aza-jellyfish-care-manual-2025'], 'AZA 2025 species appendix provides explicit ideal medusa temperature, salinity and flow parameters for C. quinquecirrha / East Coast Nettle husbandry.'),
    },
    socialBehavior: jellySocial(
      ['aza-jellyfish-care-manual-2025'],
      '该属长触手易互相缠绕，AZA 还特别指出低流速、漂浮杂物和拥挤会提高缠绕率。',
    ),
    spaceAndGrowth: jellySpace(
      ['aza-jellyfish-care-manual-2025'],
      ['C. quinquecirrha 可达约 25 cm 伞径；AZA 指出 reduced flow、漂浮杂物和 overcrowding 会增加长触手/口腕缠绕。'],
    ),
  },
  sp_0380: {
    sexIdentification: unknownSex(['frontiers-jellyfish-rearing-2022']),
    environment: {
      waterType: 'saltwater',
      notes: [
        'Phyllorhiza punctata 的已发表 rearing system 使用 13–25°C、盐度 36–37 的培养条件。',
        '该物种带共生藻，研究明确要求所有生命阶段提供光照；这些是培养条件，不直接升级为全球通用最适范围。',
      ],
      evidence: evidence(['frontiers-jellyfish-rearing-2022'], 'Exact P. punctata rearing conditions support marine environment and light requirement for its zooxanthellate life stages.', 'derived'),
    },
    socialBehavior: jellySocial(
      ['frontiers-jellyfish-rearing-2022'],
      'Phyllorhiza 属 Rhizostomeae；AZA 说明部分 Rhizostomeae 存在混合展示例外，但这不代表需要混养。',
    ),
    spaceAndGrowth: jellySpace(
      ['frontiers-jellyfish-rearing-2022'],
      ['已发表系统通过受控气泡流和可更换 mesh 维持早期生命阶段；旧模板 240 L 不再作为 reviewed minimum。'],
    ),
  },
  sp_0381: {
    sexIdentification: unknownSex(['pmc-cassiopea-andromeda-rearing-2025']),
    environment: {
      waterType: 'saltwater',
      notes: [
        'Cassiopea andromeda 的 exact rearing study 在 25±1°C、盐度 36–39 ppt、12:12 明暗周期下维持 medusae。',
        '其共生藻使光照成为核心环境条件；研究参数用于培养上下文，不自动定义唯一最适值。',
      ],
      evidence: evidence(['pmc-cassiopea-andromeda-rearing-2025', 'aza-jellyfish-care-manual-2025'], 'Exact C. andromeda rearing plus AZA photosymbiosis guidance support marine/light requirements and contextual culture parameters.', 'derived'),
    },
    socialBehavior: jellySocial(
      ['pmc-cassiopea-andromeda-rearing-2025'],
      'Cassiopea 是 AZA 明确列出的展示例外之一，有时会与鱼类或无脊椎混展，但成功与否高度依赖缸体设计和密度。',
    ),
    spaceAndGrowth: jellySpace(
      ['pmc-cassiopea-andromeda-rearing-2025'],
      ['研究将 ephyrae 转入 200 L medusa tank；这是研究培养容量而非最低缸体。倒立水母的底栖展示模式也不应被强行套用自由游动水母的通用 Kreisel 体积规则。'],
    ),
  },
  sp_0382: {
    sexIdentification: unknownSex(['dlou-chrysaora-melanaster-2011']),
    environment: {
      waterType: 'saltwater',
      phRange: { min: 7.3, max: 8.8 },
      notes: [
        'C. melanaster 幼体实验在 pH 7.3–8.8 获得最高存活/最佳生长，并记录盐度 20–45 的适宜范围。',
        '本轮不使用 C. pacifica 的资料替代 C. melanaster；两者的现代分类不可静默互换。',
      ],
      evidence: evidence(['dlou-chrysaora-melanaster-2011'], 'Exact C. melanaster study directly tested pH, salinity and food effects; no C. pacifica substitution is used.'),
    },
    socialBehavior: jellySocial(['dlou-chrysaora-melanaster-2011']),
    spaceAndGrowth: jellySpace(
      ['dlou-chrysaora-melanaster-2011'],
      ['exact study 支持幼体水质与饵料，但未建立固定家庭饲养升数；空间仅采用 AZA 的安全流场/防拥挤基线。'],
    ),
  },
  sp_0383: {
    sexIdentification: unknownSex(['frontiers-jellyfish-rearing-2022']),
    environment: {
      waterType: 'saltwater',
      notes: [
        'Cotylorhiza tuberculata 的已发表 rearing system 使用 13–25°C、盐度 36–37 的培养条件。',
        '该物种带共生藻，研究明确要求所有生命阶段提供光照。',
      ],
      evidence: evidence(['frontiers-jellyfish-rearing-2022'], 'Exact C. tuberculata rearing supports marine conditions and light requirement; culture ranges are contextual rather than universal optima.', 'derived'),
    },
    socialBehavior: jellySocial(
      ['frontiers-jellyfish-rearing-2022'],
      'Cotylorhiza 属 Rhizostomeae；AZA 允许存在部分混合展示例外，但不把混养当作社会需求。',
    ),
    spaceAndGrowth: jellySpace(
      ['frontiers-jellyfish-rearing-2022'],
      ['已发表系统使用受控气泡流和 mesh 管理早期阶段；旧模板 280 L 不再作为 reviewed minimum。'],
    ),
  },
  sp_0384: {
    sexIdentification: unknownSex(['frontiers-jellyfish-rearing-2022']),
    environment: {
      waterType: 'saltwater',
      notes: [
        'Sanderia malayensis 的已发表 rearing system 使用 13–25°C、盐度 36–37 的培养条件。',
        '这些是生产/培养上下文，不直接升级成所有个体的唯一最适范围。',
      ],
      evidence: evidence(['frontiers-jellyfish-rearing-2022'], 'Exact S. malayensis rearing study supports marine culture conditions and flow-through system requirements.', 'derived'),
    },
    socialBehavior: jellySocial(['frontiers-jellyfish-rearing-2022']),
    spaceAndGrowth: jellySpace(
      ['frontiers-jellyfish-rearing-2022'],
      ['已发表系统使用受控气泡流和 mesh 管理早期阶段；旧模板 120 L 不再作为 reviewed minimum。'],
    ),
  },
};

export const phase2Batch69Authority: Record<string, Phase2AuthorityRecord> = {
  sp_0377: {
    feeding: { status: 'reviewed_supported', citationIds: ['springer-aurelia-aurita-metagenesis-2025'], factEvidence: 'Exact Aurelia aurita culture used Artemia nauplii as prey throughout fed life stages, supporting carnivorous/planktivorous feeding rather than a generic liquid-food template.' },
    care: { status: 'reviewed_unknown', citationIds: ['springer-aurelia-aurita-metagenesis-2025'], factEvidence: 'Experimental feeding frequency and water-change schedules are study context, not universal care rules.' },
  },
  sp_0378: {
    feeding: { status: 'reviewed_supported', citationIds: ['pmc-aurelia-coerulea-metagenesis-2025'], factEvidence: 'Exact Aurelia coerulea culture fed Artemia nauplii to polyps/ephyrae and enriched Artemia to small medusae, directly supporting planktivorous animal prey.' },
    care: { status: 'reviewed_unknown', citationIds: ['pmc-aurelia-coerulea-metagenesis-2025'], factEvidence: 'Study-specific feeding intervals and cleaning schedules are not promoted as universal care.' },
  },
  sp_0379: {
    feeding: { status: 'reviewed_supported', citationIds: ['aza-jellyfish-care-manual-2025'], factEvidence: 'AZA 2025 exact East Coast Nettle appendix lists enriched Artemia nauplii, gelatinous zooplankton and diced/blended seafood for medusae.' },
    care: { status: 'reviewed_unknown', citationIds: ['aza-jellyfish-care-manual-2025'], factEvidence: 'Exact husbandry is strong, but this field remains reserved for broader care-guide completion rather than converting every appendix routine into a universal care rule.' },
  },
  sp_0380: {
    feeding: { status: 'reviewed_supported', citationIds: ['frontiers-jellyfish-rearing-2022'], factEvidence: 'Exact Phyllorhiza punctata rearing used rotifers and Artemia by life stage; the species is zooxanthellate and all life stages require light.' },
    care: { status: 'reviewed_unknown', citationIds: ['frontiers-jellyfish-rearing-2022'], factEvidence: 'Culture schedules are not universal care rules.' },
  },
  sp_0381: {
    feeding: { status: 'reviewed_supported', citationIds: ['pmc-cassiopea-andromeda-rearing-2025', 'aza-jellyfish-care-manual-2025'], factEvidence: 'Exact Cassiopea andromeda rearing fed fresh Artemia nauplii, while AZA notes that Cassiopea nutrition is strongly supported by photosymbiotic zooxanthellae and requires appropriate light.' },
    care: { status: 'reviewed_unknown', citationIds: ['pmc-cassiopea-andromeda-rearing-2025'], factEvidence: 'Experimental daily feeding and weekly cleaning are context, not universal care frequency.' },
  },
  sp_0382: {
    feeding: { status: 'reviewed_supported', citationIds: ['dlou-chrysaora-melanaster-2011'], factEvidence: 'Exact Chrysaora melanaster larval study tested Artemia nauplii, mixed copepods and moon-jelly prey, directly supporting animal prey and medusivorous potential.' },
    care: { status: 'reviewed_unknown', citationIds: ['dlou-chrysaora-melanaster-2011'], factEvidence: 'Experimental feeding treatments do not establish a universal schedule.' },
  },
  sp_0383: {
    feeding: { status: 'reviewed_supported', citationIds: ['frontiers-jellyfish-rearing-2022'], factEvidence: 'Exact Cotylorhiza tuberculata rearing used rotifers and Artemia by life stage; it is zooxanthellate and requires light across all life stages.' },
    care: { status: 'reviewed_unknown', citationIds: ['frontiers-jellyfish-rearing-2022'], factEvidence: 'Culture schedules are not universal care rules.' },
  },
  sp_0384: {
    feeding: { status: 'reviewed_supported', citationIds: ['frontiers-jellyfish-rearing-2022'], factEvidence: 'Exact Sanderia malayensis rearing used rotifers and Artemia by life stage, directly supporting animal plankton feeding.' },
    care: { status: 'reviewed_unknown', citationIds: ['frontiers-jellyfish-rearing-2022'], factEvidence: 'Culture schedules are not universal care rules.' },
  },
};
