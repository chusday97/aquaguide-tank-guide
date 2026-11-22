import type { Phase2AuthorityRecord } from './phase2AuthorityRegistry';
import type { KnowledgeFieldEvidence, SpeciesKnowledgeProfile } from './knowledge.types';

const reviewedAt = '2026-10-25';
const wormsSource = 'batch33-worms-entacmaea-quadricolor';
const zootaxaSource = 'zootaxa-entacmaea-quadricolor-2024';
const oregonSource = 'oregon-aquarium-entacmaea-quadricolor';
const aquacultureSource = 'aquaculture-research-entacmaea-quadricolor-2022';
const systematicsSource = 'systematic-biology-entacmaea-quadricolor-complex-2026';

const evidence = (sourceIds: string[], note: string): KnowledgeFieldEvidence => ({
  confidence: 'verified',
  reviewStatus: 'reviewed',
  sourceIds,
  reviewedAt,
  note,
});

export const phase2Batch94ProfileIds = ['sp_0192'] as const;

export const phase2Batch94Knowledge = {
  sp_0192: {
    environment: {
      waterType: 'saltwater',
      waterTypes: ['saltwater'],
      notes: [
        'WoRMS 维持 Entacmaea quadricolor 为 accepted nominal species；2026 Systematic Biology 同时提示该名义物种内部存在多个 cryptic lineages/species，因此本批 authority 只绑定 sp_0192 nominal base object，不自动投射到 Red/Rose trade variants。',
        '2024 Zootaxa field guide 将其描述为珊瑚礁裂隙/孔洞中的海葵，足盘和柱部深藏于稳定硬质结构；不以沙埋为正常附着方式。',
        'Oregon Coast Aquarium 记录其生境为浅水亚潮带珊瑚礁。',
        '不把遗留 24–27°C、pH 8.1–8.4、通用强光/水流话术或零售模板数值升级为 exact-species aquarium optimum。',
      ],
      evidence: evidence(
        [wormsSource, zootaxaSource, oregonSource, systematicsSource],
        'Accepted nominal identity plus exact-species field/institutional records support marine coral-reef crevice/hard-substrate habitat. The 2026 cryptic-species result is a projection boundary, not permission to invent lineage-specific aquarium thresholds.',
      ),
    },
    socialBehavior: {
      mode: 'variable',
      territoriality: 'unknown',
      finNipping: 'unknown',
      predationRisk: 'unknown',
      summary: '2024 Zootaxa 直接记录两种自然生长形态：较大的个体可独居，较小个体可形成克隆聚集；聚集规模与深度、地域和生长形态有关。这里保留“variable”，不把自然克隆群体转换成家庭水族箱固定群养数量或鱼类式领地等级。',
      evidence: evidence(
        [zootaxaSource],
        'Exact-species field guide directly supports solitary large individuals and clonal aggregations of smaller individuals. It does not establish a universal aquarium group-size prescription or fish-style aggression/territoriality score.',
      ),
    },
    spaceAndGrowth: {
      activityLevel: 'unknown',
      substrateNotes: [
        '足盘/柱部通常深藏于珊瑚礁裂隙或孔洞并依赖稳定硬质底物；2024 field guide 明确指出该物种不是以足盘埋在沙中的类型。',
      ],
      spaceNotes: [
        '2024 Zootaxa 记录大型独居个体口盘直径可达约 400 mm，小型个体则可形成克隆聚集甚至大范围群落。',
        '空间判断应围绕完整口盘展开、稳定硬质附着位点、可收缩进礁体的结构空间和移动/扩张余量，而不是把体径机械换算成固定家庭水族箱最低升数。',
        '遗留 240 L 不进入 reviewed Knowledge；自然聚集也不自动生成固定个体数或厘米间距。',
      ],
      evidence: evidence(
        [zootaxaSource, oregonSource],
        'Exact-species morphology and habitat authority support large oral-disc expansion, crevice attachment and variable clonal growth forms without authorizing a fixed household aquarium volume, tank length or spacing distance.',
      ),
    },
  },
} satisfies Record<(typeof phase2Batch94ProfileIds)[number], SpeciesKnowledgeProfile['knowledge']>;

export const phase2Batch94Authority: Record<string, Phase2AuthorityRecord> = {
  sp_0192: {
    feeding: {
      status: 'reviewed_supported',
      citationIds: [oregonSource, aquacultureSource],
      factEvidence: 'Oregon Coast Aquarium documents zooxanthellate nutrition. Exact-species Aquaculture Research demonstrates additional heterotrophic/direct-feeding and dissolved-nutrient pathways, while also showing feeding-regime outcomes are context-dependent. Batch94 therefore promotes photosymbiosis plus heterotrophic nutrition but no universal 1–2 week schedule, shrimp/fish-meat menu, portion rule, feeding layer or avoid-food list.',
    },
    environment: {
      status: 'reviewed_supported',
      citationIds: [wormsSource, zootaxaSource, oregonSource, systematicsSource],
      factEvidence: 'Exact-species authority establishes a marine coral-reef anemone attached deep in hard reef crevices/holes, with shallow subtidal reef occurrence. The recent cryptic-species result is kept as an identity/projection caution; legacy aquarium chemistry and generic lighting/flow targets are not promoted.',
    },
    care: {
      status: 'reviewed_unknown',
      citationIds: [zootaxaSource, oregonSource, aquacultureSource, systematicsSource],
      factEvidence: 'Available field, institutional and aquaculture evidence does not establish one universal household care protocol, fixed feeding frequency/menu/portion, numeric light/flow target, fixed spacing distance or minimum aquarium volume across the nominal E. quadricolor complex.',
    },
  },
};
