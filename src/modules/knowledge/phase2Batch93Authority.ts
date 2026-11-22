import type { Phase2AuthorityRecord } from './phase2AuthorityRegistry';
import type { KnowledgeFieldEvidence, SpeciesKnowledgeProfile } from './knowledge.types';

const reviewedAt = '2026-10-25';
const wormsSource = 'batch24-worms-stichodactyla-gigantea';
const zootaxaSource = 'zootaxa-stichodactyla-gigantea-2024';
const churaumiSource = 'churaumi-stichodactyla-gigantea';
const cmfriSource = 'cmfri-stichodactyla-gigantea';
const asedSource = 'ased-stichodactyla-gigantea-kosrae-2016';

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

export const phase2Batch93ProfileIds = ['sp_0334'] as const;

export const phase2Batch93Knowledge = {
  sp_0334: {
    sexIdentification: {
      title: '本轮不提供肉眼性别判断',
      summary: '冲绳美丽海水族馆明确说明该物种长期难以区分雌雄；本轮没有找到可供普通用户可靠执行的外观性别识别规则。',
      points: ['不要根据体色、触手长度或口盘大小判断雌雄。'],
      confidence: 'unknown',
      source: { type: 'unknown', label: '暂无可验收的外观性别识别协议', confidence: 'unknown' },
      reliableFromLifeStage: 'unknown',
      evidence: unknownEvidence(
        [churaumiSource],
        'Exact-species institutional breeding work states that sex distinction is difficult; Batch93 does not invent a visual sexing rule.',
      ),
    },
    environment: {
      waterType: 'saltwater',
      waterTypes: ['saltwater'],
      notes: [
        'WoRMS 将 Stichodactyla gigantea 作为 accepted species；当前 catalog 分类“珊瑚/海水无脊椎”已经修正，历史 marine-fish type mismatch 只保留为审计记录，runtime boundary 已被纠正状态覆盖。',
        'CMFRI 与 2016 exact-species field study 均记录其生活在浅水沙质环境；Kosrae 个体出现在沙底和海草区，通常邻近岩石、死珊瑚或活珊瑚等硬底结构。',
        'CMFRI 记录口盘位于沙面、足部可附着硬底并在条件不合适时移动，因此环境/空间表达采用“沙质底床 + 可附着的硬底结构”，而不是鱼类缸体语义。',
        '不把遗留 24–27°C、pH 8.1–8.4 或通用零售模板数值升级为 exact-species aquarium optimum。',
      ],
      evidence: evidence(
        [wormsSource, zootaxaSource, cmfriSource, asedSource],
        'Accepted identity plus exact-species field/government records establish marine shallow sandy/seagrass habitat and sand-surface attachment semantics without authorizing the legacy aquarium chemistry range.',
      ),
    },
    socialBehavior: {
      mode: 'solitary',
      territoriality: 'unknown',
      finNipping: 'unknown',
      predationRisk: 'unknown',
      summary: 'CMFRI 的 exact-species profile 将其记录为自然独居；同时记录其可利用刺细胞捕捉海胆、螺、蟹、虾和小鱼。这里保留“自然独居 + 有捕食能力”，但不把刺细胞、黏性或捕食转换成鱼类式 Aggressive/Peaceful 领地等级。',
      evidence: evidence(
        [cmfriSource],
        'Exact-species government mariculture authority directly describes solitary occurrence and prey capture. This does not establish a fish-style territoriality score, conspecific stocking rule or fixed aquarium aggression distance.',
      ),
    },
    spaceAndGrowth: {
      activityLevel: 'unknown',
      substrateNotes: [
        '口盘位于沙面，足柱通过黏性足附着在沙下或邻近的硬质结构；条件不合适时个体可以移动。',
      ],
      spaceNotes: [
        '冲绳美丽海水族馆记录该物种直径可达约 50 cm；2024 field guide 同样将其描述为大型但通常不到约 50 cm 口盘直径的 carpet anemone。',
        '空间判断应围绕完整口盘展开、沙床/硬底附着和移动余量，不把大型体径机械换算成固定家庭水族箱最低升数。',
        '遗留 480 L 不进入 reviewed Knowledge；刺细胞和黏性也不自动生成固定厘米安全距离。',
      ],
      evidence: evidence(
        [zootaxaSource, churaumiSource, cmfriSource],
        'Exact-species morphology and institutional records support large oral-disc expansion plus sandy/hard-substrate attachment semantics without authorizing a fixed household aquarium volume or clearance distance.',
      ),
    },
  },
} satisfies Record<(typeof phase2Batch93ProfileIds)[number], SpeciesKnowledgeProfile['knowledge']>;

export const phase2Batch93Authority: Record<string, Phase2AuthorityRecord> = {
  sp_0334: {
    feeding: {
      status: 'reviewed_supported',
      citationIds: [churaumiSource, cmfriSource],
      factEvidence: 'Exact-species institutional/government sources show zooxanthellate photosymbiosis plus carnivorous prey capture. CMFRI also provides supplemental marine-meat aquarium feeding context, but the same profile reports long juvenile growth without direct feeding; Batch93 therefore promotes feeding mode and provenance while leaving a universal fixed frequency, menu, portion rule and feeding layer absent.',
    },
    environment: {
      status: 'reviewed_supported',
      citationIds: [wormsSource, zootaxaSource, cmfriSource, asedSource],
      factEvidence: 'Exact-species sources establish a marine shallow-water carpet anemone associated with sandy substrate, seagrass and nearby hard attachment structure. Legacy 24–27°C, pH 8.1–8.4 and 480 L are not promoted as reviewed aquarium thresholds.',
    },
    care: {
      status: 'reviewed_unknown',
      citationIds: [zootaxaSource, churaumiSource, cmfriSource, asedSource],
      factEvidence: 'Batch93 does not infer one universal household care protocol, fixed feeding frequency/menu/portion, numeric light/flow target, fixed spacing distance or minimum aquarium volume from field ecology, mariculture and institutional display records.',
    },
  },
};
