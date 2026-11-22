import type { Phase2AuthorityRecord } from './phase2AuthorityRegistry';
import type { KnowledgeFieldEvidence, SpeciesKnowledgeProfile } from './knowledge.types';

const reviewedAt = '2026-10-25';
const wormsSource = 'batch23-worms-catalaphyllia-jardinei';
const londonZooSource = 'london-zoo-catalaphyllia-jardinei';
const coralsWorldSource = 'corals-world-catalaphyllia-jardinei';
const japanMonographSource = 'japan-coral-monograph-catalaphyllia-jardinei';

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

export const phase2Batch90ProfileIds = ['sp_0323'] as const;

export const phase2Batch90Knowledge = {
  sp_0323: {
    sexIdentification: {
      title: '本轮不提供肉眼性别判断',
      summary: '本批次来源用于身份、营养方式、栖地和群体/底物形态，不把形态或生态描述扩展成水族箱内可操作的公母识别。',
      points: ['如需繁殖或配子层面的判断，应使用 Catalaphyllia jardinei 的专门生殖研究。'],
      confidence: 'unknown',
      source: { type: 'unknown', label: '本批次未验收性别识别协议', confidence: 'unknown' },
      reliableFromLifeStage: 'unknown',
      evidence: unknownEvidence([wormsSource, japanMonographSource], 'Batch90 does not promote a visual sex-identification protocol from taxonomy, morphology or habitat evidence.'),
    },
    environment: {
      waterType: 'saltwater',
      waterTypes: ['saltwater'],
      notes: [
        'WoRMS 将 Catalaphyllia jardinei 记录为 accepted marine species；taxonomy authority 只确认身份和海水域，不单独授权 aquarium husbandry。',
        'Corals of the World 记录该物种偏好受保护、浑浊水域；日本珊瑚专著记录其见于静稳内湾以及砂泥至砾底的浅海到中深度环境。',
        'London Zoo 的 exact-species 资料也记录其常见于泥质、砂质区域，并与海草和藻类环境相关。',
        '不把遗留 23–26°C、pH 8.1–8.4 或其他通用 LPS 数值升级为该物种固定 aquarium optimum。',
      ],
      evidence: evidence(
        [wormsSource, coralsWorldSource, japanMonographSource, londonZooSource],
        'Accepted marine identity plus exact-species professional habitat accounts support protected/turbid, muddy-sandy or gravelly marine placement context without creating aquarium chemistry thresholds.',
      ),
    },
    socialBehavior: {
      mode: 'unknown',
      summary: '现有 exact-species 来源证明其具有肉质口盘和触手，并能捕捉小型猎物，但不足以建立通用的同种群养、领地性、对邻近珊瑚攻击性或固定安全间距规则。',
      evidence: unknownEvidence(
        [londonZooSource, coralsWorldSource, japanMonographSource],
        'Exact-species morphology and prey-capture evidence do not establish a universal aquarium conspecific social mode, coral-contact aggression rule or fixed clearance distance.',
      ),
    },
    spaceAndGrowth: {
      activityLevel: 'unknown',
      spaceNotes: [
        'Corals of the World 记录其具有大型肉质口盘和管状触手，并可在水族环境形成卫星群体。',
        '日本珊瑚专著记录大型群体可接近 1 m，既可固着，也可在砂泥底呈游离状态；活体软组织可明显膨胀和收缩。',
        '空间判断因此应围绕底物类型、肉质组织/触手充分展开和群体扩展，而不是鱼类式最低缸长或最低升数。',
        '不从野外群体尺寸推导固定家庭水族箱体积，也不从触手形态推导固定厘米安全距离。',
      ],
      evidence: evidence(
        [coralsWorldSource, japanMonographSource],
        'Exact-species colony morphology, substrate mode and tissue expansion support placement/expansion semantics but not a household-aquarium minimum volume or fixed clearance distance.',
      ),
    },
  },
} satisfies Record<(typeof phase2Batch90ProfileIds)[number], SpeciesKnowledgeProfile['knowledge']>;

export const phase2Batch90Authority: Record<string, Phase2AuthorityRecord> = {
  sp_0323: {
    feeding: {
      status: 'reviewed_supported',
      citationIds: [londonZooSource, wormsSource],
      factEvidence: 'London Zoo exact-species authority states that Catalaphyllia jardinei catches small prey with its tentacles while obtaining most of its energy through symbiotic zooxanthellae photosynthesis. WoRMS independently records the species as zooxanthellate. This supports photosymbiotic plus small-prey capture feeding semantics, but not the legacy pellet/mysis/chopped-shrimp menu, fixed weekly target-feeding frequency, portion rule or feeding-layer template.',
    },
    environment: {
      status: 'reviewed_supported',
      citationIds: [wormsSource, coralsWorldSource, japanMonographSource, londonZooSource],
      factEvidence: 'Exact-species sources establish a marine coral associated with protected/turbid water and muddy, sandy or gravelly substrates, including quiet bay environments. Legacy 23–26°C, pH 8.1–8.4 and 240 L values are not promoted as reviewed exact-species husbandry thresholds.',
    },
    care: {
      status: 'reviewed_unknown',
      citationIds: [londonZooSource, coralsWorldSource, japanMonographSource],
      factEvidence: 'Batch90 does not infer a universal household care protocol, target-feeding frequency, food quantity/menu, numeric light or flow target, fixed spacing distance, or minimum aquarium volume from feeding ecology, habitat and morphology sources.',
    },
  },
};
