export type SpeciesFeedingTaxonBridgeAuthority = {
  canonicalScientificName: string;
  eligibleSpeciesIds: readonly string[];
  sourceIds: readonly string[];
  feedingType: string;
  recommendedFoods: string;
  reviewedAt: string;
  note: string;
};

const carassiusAuratusEligibleSpeciesIds = [
  'sp_0067',
  'sp_0162',
  'sp_0066',
  'sp_0068',
  'sp_0063',
  'sp_0149',
  'sp_0180',
  'sp_0348',
  'sp_0349',
  'sp_0351',
  'sp_0386',
] as const;

const scleropagesFormosusEligibleSpeciesIds = ['sp_0408'] as const;
const channaArgusEligibleSpeciesIds = ['sp_0224'] as const;
const bettaSplendensEligibleSpeciesIds = ['sp_0258'] as const;
const trichopodusTrichopterusEligibleSpeciesIds = ['sp_0156', 'sp_0445'] as const;
const pelvicachromisPulcherEligibleSpeciesIds = ['sp_0214'] as const;

export const speciesFeedingTaxonBridgeAuthorities: SpeciesFeedingTaxonBridgeAuthority[] = [
  {
    canonicalScientificName: 'Scleropages formosus',
    eligibleSpeciesIds: scleropagesFormosusEligibleSpeciesIds,
    sourceIds: ['batch19-fishbase-scleropages-formosus'],
    feedingType: '捕食性肉食（随生长阶段变化）',
    recommendedFoods: '自然资料显示幼鱼偏表层昆虫，成鱼可摄食鱼类及较小脊椎动物；这里不把物种级自然食性转换成固定商品饵、频率或份量。',
    reviewedAt: '2026-10-25',
    note: 'Reviewed taxon-level feeding core for the Gold Head trade strain only; exact strain identity is supplied separately by the canonical identity registry.',
  },
  {
    canonicalScientificName: 'Channa argus',
    eligibleSpeciesIds: channaArgusEligibleSpeciesIds,
    sourceIds: ['northern-snakehead-usgs-diet-2012', 'batch03-fishbase-channa-argus'],
    feedingType: '捕食性肉食',
    recommendedFoods: '成体自然食性以鱼类为主；幼体还会摄食浮游动物、昆虫幼虫、小型甲壳类和鱼苗。这里不转化为固定家庭菜单或投喂频率。',
    reviewedAt: '2026-10-25',
    note: 'Reviewed taxon-level feeding core for the Platinum color morph; exact morph identity remains separately reviewed.',
  },
  {
    canonicalScientificName: 'Betta splendens',
    eligibleSpeciesIds: bettaSplendensEligibleSpeciesIds,
    sourceIds: ['seriouslyfish-betta-splendens'],
    feedingType: '无脊椎动物捕食为主',
    recommendedFoods: '自然会捕食水生与陆生小型无脊椎动物；人工环境可接受适口干饵并搭配小型活饵或冷冻饵。这里不继承固定频率、份量或社交规则。',
    reviewedAt: '2026-10-25',
    note: 'Reviewed taxon-level feeding core for the Koi trade strain; social/territorial fields remain outside this feeding bridge.',
  },
  {
    canonicalScientificName: 'Trichopodus trichopterus',
    eligibleSpeciesIds: trichopodusTrichopterusEligibleSpeciesIds,
    sourceIds: ['seriouslyfish-trichopodus-trichopterus'],
    feedingType: '广谱杂食性',
    recommendedFoods: '自然会摄食水生/陆生植物、藻类、小型无脊椎动物、浮游动物和碎屑；这里不把物种级食性转换成固定商品饵、频率或份量。',
    reviewedAt: '2026-10-25',
    note: 'Reviewed taxon-level feeding core for Platinum and Blue color morphs only.',
  },
  {
    canonicalScientificName: 'Pelvicachromis pulcher',
    eligibleSpeciesIds: pelvicachromisPulcherEligibleSpeciesIds,
    sourceIds: ['wave05-seriouslyfish-pelvicachromis-pulcher'],
    feedingType: '杂食性',
    recommendedFoods: '可接受优质干饵，并搭配多样化活饵或冷冻饵；这里不把物种级 feeding core 转换成固定频率、份量或繁殖期行为规则。',
    reviewedAt: '2026-10-25',
    note: 'Reviewed taxon-level feeding core for the Albino color morph; object identity remains separately reviewed.',
  },
  {
    canonicalScientificName: 'Carassius auratus',
    eligibleSpeciesIds: carassiusAuratusEligibleSpeciesIds,
    sourceIds: [
      'fishbase-carassius-auratus-feeding',
      'usgs-carassius-auratus-ecology',
    ],
    feedingType: '杂食性',
    recommendedFoods: '自然食性包括植物性物质、浮游与底栖甲壳类、昆虫及其他小型无脊椎动物和碎屑；这里不把物种级自然食性转换成固定商品饲料、频率或份量。',
    reviewedAt: '2026-10-25',
    note: 'Reviewed field bridge for the current Carassius auratus ornamental cohort. It transfers only taxon-level feeding core. sp_0065 is intentionally excluded because its existing reviewed policy explicitly keeps trophic fields object-specific.',
  },
];

export const getSpeciesFeedingTaxonBridgeAuthority = (
  speciesId: string,
  canonicalScientificName: string,
) => speciesFeedingTaxonBridgeAuthorities.find(authority => (
  authority.canonicalScientificName.toLowerCase() === canonicalScientificName.trim().toLowerCase()
  && authority.eligibleSpeciesIds.includes(speciesId as never)
));
