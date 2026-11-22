import type { Phase2AuthorityRecord } from './phase2AuthorityRegistry';
import type { KnowledgeFieldEvidence, SpeciesKnowledgeProfile } from './knowledge.types';

const reviewedAt = '2026-10-25';
const wormsSource = 'worms-stichodactyla-haddoni';
const zootaxaSource = 'zootaxa-stichodactyla-haddoni-2024';
const nparksSource = 'nparks-stichodactyla-haddoni';
const oregonSource = 'oregon-aquarium-stichodactyla-haddoni';

const evidence = (sourceIds: string[], note: string): KnowledgeFieldEvidence => ({
  confidence: 'verified',
  reviewStatus: 'reviewed',
  sourceIds,
  reviewedAt,
  note,
});

const unknownEvidence = (sourceIds: string[], note: string): KnowledgeFieldEvidence => ({
  confidence: 'unknown',
  reviewStatus: 'reviewed',
  sourceIds,
  reviewedAt,
  note,
});

export const phase2Batch92ProfileIds = ['sp_0193', 'sp_0333'] as const;

const sharedKnowledge: SpeciesKnowledgeProfile['knowledge'] = {
  sexIdentification: {
    title: '本轮不提供肉眼性别判断',
    summary: '本批次来源支持身份、颜色变异、栖地、营养方式和自然独居状态，但没有提供可验收的外观公母识别规则。',
    points: ['不要根据蓝色、绿色、紫色等体色判断性别。'],
    confidence: 'unknown',
    source: { type: 'unknown', label: '本批次未验收性别识别协议', confidence: 'unknown' },
    reliableFromLifeStage: 'unknown',
    evidence: unknownEvidence(
      [wormsSource, zootaxaSource],
      'Batch92 does not infer a visual sex-identification protocol from color, morphology, solitary occurrence or spawning ecology.',
    ),
  },
  environment: {
    waterType: 'saltwater',
    waterTypes: ['saltwater'],
    notes: [
      'WoRMS 与 2024 Zootaxa 均将当前物种记录为 Stichodactyla haddoni；蓝色只是该物种可出现的颜色之一，不是独立物种或独立 husbandry taxon。',
      'Zootaxa 将其描述为 sand-dwelling host anemone，常见于平静沙地和海草床，足盘与柱体可深埋在沉积物中；NParks 与 Oregon Coast Aquarium 的 exact-species 页面也记录沙地/海草或软沙礁区栖地。',
      '因此环境事实应优先表达“海水 + 可稳定埋足的沙质底床/邻近礁体结构”，而不是把 trade color 转成另一套参数。',
      '不把遗留 24–27°C、pH 8.1–8.4、通用“极强光”或其他零售模板数值升级为 exact-species aquarium optimum。',
    ],
    evidence: evidence(
      [wormsSource, zootaxaSource, nparksSource, oregonSource],
      'Accepted identity plus exact-species field, government and aquarium records establish marine sandy/seagrass habitat and show blue as intraspecific color variation without creating aquarium chemistry or lighting thresholds.',
    ),
  },
  socialBehavior: {
    mode: 'solitary',
    territoriality: 'unknown',
    finNipping: 'unknown',
    predationRisk: 'unknown',
    summary: '2024 Zootaxa 明确记录该物种在野外仅以单只出现、不形成聚集；NParks 记录其黏性触手可捕捉经过的小鱼、蟹和其他小型猎物。这里保留“自然独居 + 有捕食能力”事实，但不把捕食或刺细胞转换成鱼类式 Aggressive/Peaceful 领地等级。',
    evidence: evidence(
      [zootaxaSource, nparksSource],
      'Exact-species field evidence directly supports solitary occurrence without aggregations; government ecology records support predation on small passing animals. These do not establish a fish-style territoriality score or universal aquarium aggression distance.',
    ),
  },
  spaceAndGrowth: {
    activityLevel: 'unknown',
    substrateNotes: [
      '足盘和柱体通常埋入沙质沉积物；受扰时可进一步缩入沙中。',
    ],
    spaceNotes: [
      'Zootaxa 记录口盘直径可达约 80 cm；Oregon Coast Aquarium 记录常见约 50 cm、部分可达约 95 cm，均说明这是大型展开型海葵。',
      '空间判断应围绕足盘可稳定埋藏、口盘与短密触手完整展开，并预留不会持续接触周边生物的实际展开空间。',
      '野外/展示体型不自动换算成固定家庭水族箱最低升数，也不从刺细胞或黏性推导固定厘米安全距离。',
    ],
    evidence: evidence(
      [zootaxaSource, oregonSource],
      'Exact-species large oral-disc size and deeply buried sandy-substrate attachment support substrate and expansion semantics without authorizing a fixed household aquarium volume or clearance distance.',
    ),
  },
};

export const phase2Batch92Knowledge = {
  sp_0193: sharedKnowledge,
  sp_0333: sharedKnowledge,
} satisfies Record<(typeof phase2Batch92ProfileIds)[number], SpeciesKnowledgeProfile['knowledge']>;

const sharedAuthority: Phase2AuthorityRecord = {
  feeding: {
    status: 'reviewed_supported',
    citationIds: [nparksSource, oregonSource, wormsSource],
    factEvidence: 'Exact-species government and accredited-aquarium records show that Stichodactyla haddoni receives nutrition from symbiotic zooxanthellae and also captures small animals such as small fish, crabs, small invertebrates and juvenile fish. This supports photosymbiotic plus heterotrophic predation semantics, but not the legacy shrimp/fish-meat menu, 1–2-week target-feeding schedule, portion rule, feeding layer or generic strong-light prescription.',
  },
  environment: {
    status: 'reviewed_supported',
    citationIds: [wormsSource, zootaxaSource, nparksSource, oregonSource],
    factEvidence: 'Exact-species sources establish a marine sand-dwelling host anemone associated with calm sand flats, seagrass and soft-sand reef habitats; the 2024 field guide also confirms that bright blue is an intraspecific color phenotype rather than a separate species identity. Legacy 24–27°C, pH 8.1–8.4, 400 L and generic extreme-light claims remain unpromoted.',
  },
  care: {
    status: 'reviewed_unknown',
    citationIds: [zootaxaSource, nparksSource, oregonSource],
    factEvidence: 'Batch92 does not infer one universal household care protocol, fixed feeding frequency/menu/portion, numeric light or flow target, fixed spacing distance, or minimum aquarium volume from natural-history, morphology and institutional display records.',
  },
};

export const phase2Batch92Authority: Record<string, Phase2AuthorityRecord> = {
  sp_0193: sharedAuthority,
  sp_0333: sharedAuthority,
};
