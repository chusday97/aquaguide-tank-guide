import type { Phase2AuthorityRecord } from './phase2AuthorityRegistry';
import type { KnowledgeFieldEvidence, SpeciesKnowledgeProfile } from './knowledge.types';

const reviewedAt = '2026-10-24';
const unalSource = 'unal-paguristes-cadenati-natural-history';
const oregonSource = 'oregon-coast-aquarium-paguristes-cadenati';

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

export const phase2Batch81ProfileIds = ['sp_0191'] as const;

export const phase2Batch81Knowledge = {
  sp_0191: {
    sexIdentification: {
      title: '本轮不提供性别识别协议',
      summary: '现有来源提到雄性间争斗，但不足以形成用户可操作的公母辨别规则。',
      points: ['行为记录不能替代稳定的形态性别识别标准。'],
      confidence: 'unknown',
      source: { type: 'unknown', label: '本批次未验收性别识别协议', confidence: 'unknown' },
      reliableFromLifeStage: 'unknown',
      evidence: unknownEvidence([unalSource, oregonSource], 'Batch81 does not promote a sex-identification protocol.'),
    },
    socialBehavior: {
      mode: 'unknown',
      summary: '自然史资料记录雄性之间可使用螯足争斗，但不足以建立通用的同种数量、领地或库存规则。',
      evidence: unknownEvidence(
        [unalSource, oregonSource],
        'Male fighting is directly documented, but exact-species sources do not establish a universal aquarium conspecific group-size, territorial stocking, pair or solitary rule.',
      ),
    },
    environment: {
      waterType: 'saltwater',
      waterTypes: ['saltwater'],
      notes: [
        'Universidad Nacional de Colombia records the species from Caribbean coral reefs to about 15 m depth.',
        'Oregon Coast Aquarium records shallow-reef habitat in the Gulf of Mexico and Caribbean.',
        'These institutional records establish marine reef habitat, not numeric aquarium temperature, pH, hardness or salinity optima.',
      ],
      evidence: evidence(
        [unalSource, oregonSource],
        'Independent exact-species institutional sources support saltwater coral/shallow-reef habitat without inventing aquarium water-chemistry thresholds.',
      ),
    },
    spaceAndGrowth: {
      activityLevel: 'unknown',
      spaceNotes: [
        'The species occupies empty mollusk shells as its protective housing; shell dependence is a directly supported structural-space fact.',
        'Oregon Coast Aquarium describes adults as around one inch long; Batch81 keeps this as contextual size wording rather than converting it into a precise numeric growth field.',
        'No minimum aquarium liters, tank length, shell count or shell-replacement schedule is inferred from reef habitat or body size.',
      ],
      evidence: evidence(
        [unalSource, oregonSource],
        'Exact-species institutional sources support shell dependence and shallow-reef structural context only; they do not establish household-aquarium minimum dimensions.',
      ),
    },
  },
} satisfies Record<(typeof phase2Batch81ProfileIds)[number], SpeciesKnowledgeProfile['knowledge']>;

export const phase2Batch81Authority: Record<string, Phase2AuthorityRecord> = {
  sp_0191: {
    feeding: {
      status: 'reviewed_supported',
      citationIds: [unalSource, oregonSource],
      factEvidence: 'Independent exact-species institutional sources describe Paguristes cadenati as a detritivore/scavenger feeding on plant and animal debris from the reef/seafloor. This supports omnivorous detrital feeding, not the legacy sinking-pellet/vegetable/meat menu or fixed feeding schedule.',
    },
    environment: {
      status: 'reviewed_supported',
      citationIds: [unalSource, oregonSource],
      factEvidence: 'The species is directly documented from Caribbean/Gulf shallow coral-reef habitat. No numeric aquarium temperature, pH, hardness, salinity or minimum liters is inferred.',
    },
    care: {
      status: 'reviewed_unknown',
      citationIds: [unalSource, oregonSource],
      factEvidence: 'Batch81 does not infer a complete captive-care protocol, numeric water chemistry, minimum aquarium volume, shell provisioning schedule, feeding frequency or conspecific stocking rule.',
    },
  },
};
