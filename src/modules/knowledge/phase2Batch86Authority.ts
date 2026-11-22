import type { Phase2AuthorityRecord } from './phase2AuthorityRegistry';
import type { KnowledgeFieldEvidence, SpeciesKnowledgeProfile } from './knowledge.types';

const reviewedAt = '2026-10-24';
const taxonomySource = 'itis-lysmata-boggessi-taxonomy';
const descriptionSource = 'bms-lysmata-boggessi-description-2006';
const cultureSource = 'jwas-lysmata-boggessi-culture-2016';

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

export const phase2Batch86ProfileIds = ['sp_0190'] as const;

export const phase2Batch86Knowledge = {
  sp_0190: {
    sexIdentification: {
      title: '本轮不把生殖系统扩展成对象级性别识别协议',
      summary: '原始物种资料记录该种的雌雄同体生殖背景，但不足以形成用户可操作的外观性别判断。',
      points: ['生殖系统事实不能替代稳定的外观性别识别标准。'],
      confidence: 'unknown',
      source: { type: 'unknown', label: '本批次未验收对象级性别识别协议', confidence: 'unknown' },
      reliableFromLifeStage: 'unknown',
      evidence: unknownEvidence([taxonomySource, descriptionSource], 'Batch86 does not promote a visual sex-identification protocol.'),
    },
    socialBehavior: {
      mode: 'unknown',
      summary: '现有 exact-species identity、field ecology 与成体培养资料不足以建立通用的水族箱同种数量、配对、领地或群养规则。',
      evidence: unknownEvidence(
        [descriptionSource, cultureSource],
        'Exact-species habitat and culture records do not establish a universal aquarium conspecific group-size, pair, solitary, territorial or stocking prescription.',
      ),
    },
    environment: {
      waterType: 'saltwater',
      waterTypes: ['saltwater'],
      notes: [
        'ITIS and the 2006 original description use the accepted spelling Lysmata boggessi; the catalog string Lysmata boggesi is retained as a legacy object spelling in Batch86 rather than silently re-keyed.',
        'The original description records shallow seagrass beds on west Florida, sponge/gorgonian-covered hard bottoms in Florida Bay, and under ledges around Key West Lakes.',
        'The reported field depth range is about 1–15 m; this is habitat context only and is not converted into aquarium dimensions.',
        'No numeric aquarium temperature, pH, hardness or salinity optimum is promoted from the identity, field-ecology or culture sources.',
      ],
      evidence: evidence(
        [taxonomySource, descriptionSource],
        'Verified taxonomy plus the original species description support accepted spelling, marine western-Florida habitat, seagrass/hard-bottom/ledge structure and field depth context without inventing aquarium water-chemistry thresholds.',
      ),
    },
    spaceAndGrowth: {
      activityLevel: 'unknown',
      spaceNotes: [
        'Seagrass beds, sponge/gorgonian-covered hard bottoms and ledges are directly documented habitat structures.',
        'The 2016 adult culture study is evidence that the species can be maintained in controlled systems, but its experimental tank setup does not establish a household aquarium minimum.',
        'No minimum aquarium liters, tank length, stocking density or shelter count is inferred.',
      ],
      evidence: evidence(
        [descriptionSource, cultureSource],
        'Exact-species field and culture evidence supports structural habitat context only; it does not establish minimum household aquarium dimensions.',
      ),
    },
  },
} satisfies Record<(typeof phase2Batch86ProfileIds)[number], SpeciesKnowledgeProfile['knowledge']>;

export const phase2Batch86Authority: Record<string, Phase2AuthorityRecord> = {
  sp_0190: {
    feeding: {
      status: 'reviewed_supported',
      citationIds: [cultureSource],
      factEvidence: 'A 2016 exact-species adult culture study fed Lysmata boggessi a varied animal-based diet including mussel gonad, squid, polychaete, enriched Artemia, mini mysis and bloodworms. These are demonstrated culture foods only; the study feeding frequency and ad-libitum protocol are experimental conditions, not a universal aquarium schedule or complete natural-diet claim.',
    },
    environment: {
      status: 'reviewed_supported',
      citationIds: [taxonomySource, descriptionSource],
      factEvidence: 'ITIS and the original species description establish accepted Lysmata boggessi identity and marine habitat in shallow seagrass beds, sponge/gorgonian hard bottoms and under ledges at roughly 1–15 m. No numeric aquarium water chemistry or minimum liters is inferred.',
    },
    care: {
      status: 'reviewed_unknown',
      citationIds: [taxonomySource, descriptionSource, cultureSource],
      factEvidence: 'Batch86 does not infer a complete captive-care protocol, Aiptasia-control guarantee, coral-safety claim, minimum aquarium volume, numeric water-chemistry target, fixed feeding schedule or conspecific stocking rule. The legacy catalog spelling is bridged to accepted Lysmata boggessi without silently renaming the stable object.',
    },
  },
};
