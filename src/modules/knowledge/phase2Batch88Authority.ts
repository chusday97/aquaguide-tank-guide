import type { Phase2AuthorityRecord } from './phase2AuthorityRegistry';
import type { KnowledgeFieldEvidence, SpeciesKnowledgeProfile } from './knowledge.types';

const reviewedAt = '2026-10-25';
const aquariumSource = 'taichung-aquarium-briareum-violaceum';
const traitSource = 'coraltraits-briareum-violaceum';
const genusReviewSource = 'zookeys-briareum-indo-pacific-2016';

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

export const phase2Batch88ProfileIds = ['sp_0321'] as const;

export const phase2Batch88Knowledge = {
  sp_0321: {
    sexIdentification: {
      title: '本轮不提供肉眼性别判断',
      summary: '本批次来源用于物种身份、摄食、珊瑚礁栖地和群体扩展语义，不把形态或群体资料扩展成可操作的公母识别。',
      points: ['如需繁殖或配子层面的判断，应使用该物种专门的生殖研究。'],
      confidence: 'unknown',
      source: { type: 'unknown', label: '本批次未验收性别识别协议', confidence: 'unknown' },
      reliableFromLifeStage: 'unknown',
      evidence: unknownEvidence([genusReviewSource], 'Batch88 does not promote a visual sex-identification protocol from taxonomic or colony-morphology evidence.'),
    },
    socialBehavior: {
      mode: 'unknown',
      summary: '现有 exact-species 来源支持其为匍匐生长的群体并沿岩石扩展，但不足以建立通用的同种群养、领地性、相邻珊瑚攻击性或固定安全间距规则。',
      evidence: unknownEvidence(
        [aquariumSource, genusReviewSource],
        'Exact-species colony growth plus peer-reviewed genus morphology do not establish aquarium conspecific grouping, territoriality, contact aggression or a fixed clearance rule.',
      ),
    },
    environment: {
      waterType: 'saltwater',
      waterTypes: ['saltwater'],
      notes: [
        '台中海洋馆的 exact-species 资料记录 Briareum violaceum 栖息于珊瑚礁区，属于海水珊瑚。',
        '同行评审的 Briareum 属综述记录该属具有共生藻并主要见于浅水、光照充足环境；这仅作为属级生态上下文，不升级为该物种固定灯光强度。',
        '不把遗留 24–27°C、pH 8.1–8.4 或其他通用珊瑚模板数值升级为 exact-species 最适范围。',
      ],
      evidence: evidence(
        [aquariumSource, genusReviewSource],
        'Exact-species professional-aquarium habitat evidence establishes marine reef context; genus-level peer-reviewed photosymbiosis/light ecology remains contextual and does not create numeric husbandry thresholds.',
      ),
    },
    spaceAndGrowth: {
      activityLevel: 'unknown',
      spaceNotes: [
        '台中海洋馆记录该物种为匍匐生长群体，会像地毯一样沿岩石持续延伸，并可覆盖大面积礁石。',
        '空间判断因此使用附着底物、群体扩展和避免被快速覆盖的摆位语义，而不是鱼类式最低缸体升数。',
        '不从野外/展示资料推导固定厘米间距、最低缸长或最低水体体积。',
      ],
      evidence: evidence(
        [aquariumSource],
        'Exact-species professional-aquarium evidence supports creeping colony expansion over rock substrate, but not a household-aquarium minimum volume or fixed clearance distance.',
      ),
    },
  },
} satisfies Record<(typeof phase2Batch88ProfileIds)[number], SpeciesKnowledgeProfile['knowledge']>;

export const phase2Batch88Authority: Record<string, Phase2AuthorityRecord> = {
  sp_0321: {
    feeding: {
      status: 'reviewed_supported',
      citationIds: [aquariumSource, traitSource, genusReviewSource],
      factEvidence: 'The exact-species Taichung Aquarium account states that B. violaceum receives energy from symbiotic algae while also absorbing dissolved organic matter and capturing small plankton. Coral Trait Database independently records the exact species as a suspension feeder. The peer-reviewed Briareum review supports zooxanthellate biology at genus level. This supports mixed photosymbiotic plus suspension/particulate feeding semantics, not a fixed target-feeding schedule, portion rule or generic coral-food menu.',
    },
    environment: {
      status: 'reviewed_supported',
      citationIds: [aquariumSource, genusReviewSource],
      factEvidence: 'Exact-species professional-aquarium evidence places B. violaceum in coral-reef marine habitat. Peer-reviewed genus ecology supplies shallow/well-illuminated context only; no legacy aquarium temperature, pH, salinity or light-intensity number is promoted as an exact-species optimum.',
    },
    care: {
      status: 'reviewed_unknown',
      citationIds: [aquariumSource, traitSource, genusReviewSource],
      factEvidence: 'Batch88 does not infer a complete captive-care protocol, universal feeding frequency, target-feeding quantity, fixed spacing distance, minimum aquarium volume or numeric water chemistry from ecology and trait sources.',
    },
  },
};
