import type { Phase2AuthorityRecord } from './phase2AuthorityRegistry';
import type { KnowledgeFieldEvidence, SpeciesKnowledgeProfile } from './knowledge.types';

const reviewedAt = '2026-10-24';
const taxonomySource = 'molluscabase-vittina-natalensis-taxonomy';
const ecologySource = 'zookeys-neritina-natalensis-st-lucia-2014';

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

export const phase2Batch83ProfileIds = ['sp_0455'] as const;

export const phase2Batch83Knowledge = {
  sp_0455: {
    sexIdentification: {
      title: '本轮不提供稳定的公母辨别规则',
      summary: '现有 exact-species taxonomy/ecology 资料不足以形成可操作的对象级性别识别协议。',
      points: ['不凭蜑螺类别模板或外壳花纹推断性别。'],
      confidence: 'unknown',
      source: { type: 'unknown', label: '本批次性别证据不足', confidence: 'unknown' },
      reliableFromLifeStage: 'unknown',
      evidence: unknownEvidence([taxonomySource, ecologySource], 'Batch83 does not promote a sex-identification protocol.'),
    },
    socialBehavior: {
      mode: 'unknown',
      summary: '现有 exact-species 资料未建立稳定的水族箱同种数量、领地或群体饲养规则。',
      evidence: unknownEvidence(
        [ecologySource],
        'The exact-species field census describes occurrence and habitat, not aquarium conspecific group size, territoriality or stocking rules.',
      ),
    },
    environment: {
      waterType: 'unknown',
      notes: [
        'MolluscaBase/WoRMS treats catalog name Neritina natalensis as an unaccepted combination whose accepted name is Vittina natalensis.',
        'The exact-species Lake St Lucia census reports occurrence in mangroves and on Phragmites stems in estuaries.',
        'Batch83 keeps this as estuarine/mangrove habitat context; it does not invent a universal freshwater/brackish aquarium profile or numeric temperature, pH, hardness or salinity optimum.',
      ],
      evidence: evidence(
        [taxonomySource, ecologySource],
        'An explicit taxonomy bridge connects Neritina natalensis to accepted Vittina natalensis, while peer-reviewed exact-species ecology supports estuarine/mangrove habitat context only.',
      ),
    },
    spaceAndGrowth: {
      adultLengthCm: { max: 2, measurement: 'unknown' },
      activityLevel: 'unknown',
      spaceNotes: [
        'The peer-reviewed Lake St Lucia census reports maximum shell height of about 20 mm.',
        'The source measurement is shell height; the current schema has no shell-height enum, so measurement remains unknown while the original measurement semantics stay explicit here.',
        'No minimum aquarium liters or tank length is inferred from shell height or estuarine occurrence.',
      ],
      evidence: evidence(
        [ecologySource],
        'Peer-reviewed exact-species evidence supports maximum shell height only; it does not establish household-aquarium minimum dimensions.',
      ),
    },
  },
} satisfies Record<(typeof phase2Batch83ProfileIds)[number], SpeciesKnowledgeProfile['knowledge']>;

export const phase2Batch83Authority: Record<string, Phase2AuthorityRecord> = {
  sp_0455: {
    feeding: {
      status: 'reviewed_unknown',
      citationIds: [taxonomySource, ecologySource],
      factEvidence: 'Targeted exact-species review establishes identity and habitat but does not directly establish an adult diet/menu for Vittina natalensis. Do not borrow Vittina turrita feeding evidence or retain the legacy green-spot/brown-algae schedule as reviewed authority.',
    },
    environment: {
      status: 'reviewed_supported',
      citationIds: [taxonomySource, ecologySource],
      factEvidence: 'MolluscaBase explicitly bridges Neritina natalensis to accepted Vittina natalensis, and peer-reviewed exact-species ecology records mangrove/estuarine occurrence and Phragmites-stem habitat. No numeric aquarium water chemistry is inferred.',
    },
    care: {
      status: 'reviewed_unknown',
      citationIds: [taxonomySource, ecologySource],
      factEvidence: 'Batch83 does not infer a complete captive-care protocol, minimum aquarium volume, fixed feeding schedule or social stocking rule from taxonomy and field-occurrence evidence.',
    },
  },
};
