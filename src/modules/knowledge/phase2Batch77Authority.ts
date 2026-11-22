import type { Phase2AuthorityRecord } from './phase2AuthorityRegistry';
import type { KnowledgeFieldEvidence, SpeciesKnowledgeProfile } from './knowledge.types';

const reviewedAt = '2026-10-24';
const natureSource = 'scientificreports-vittina-turrita-feeding-2021';
const taxonomySource = 'batch04-worms-vittina-turrita';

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

const unknownSex = (): SpeciesKnowledgeProfile['knowledge']['sexIdentification'] => ({
  title: '本轮不提供稳定的公母辨别规则',
  summary: '现有 exact-species 证据不用于推断稳定的对象级性别判断。',
  points: ['不凭腹足类类别模板或未复核外形描述推断性别。'],
  confidence: 'unknown',
  source: { type: 'unknown', label: '本批次性别证据不足', confidence: 'unknown' },
  reliableFromLifeStage: 'unknown',
  evidence: unknownEvidence([natureSource, taxonomySource], 'Batch77 does not promote a sex-identification rule.'),
});

const unknownSocial = (): SpeciesKnowledgeProfile['knowledge']['socialBehavior'] => ({
  mode: 'unknown',
  summary: '现有研究未建立可复用的水族箱社会/群体饲养模式。',
  evidence: unknownEvidence(
    [natureSource],
    'The exact-species feeding study does not establish a stable aquarium social mode, group size, territoriality or coexistence rule.',
  ),
});

export const phase2Batch77ProfileIds = ['sp_0004', 'sp_0032'] as const;

const vittinaKnowledge = (): SpeciesKnowledgeProfile['knowledge'] => ({
  sexIdentification: unknownSex(),
  socialBehavior: unknownSocial(),
  environment: {
    waterType: 'unknown',
    waterTypes: ['brackish', 'freshwater'],
    notes: [
      'The exact-species study describes natural occurrence in brackish mangrove and riverine environments between Indonesia and Thailand.',
      'Adult animals used in the feeding experiments were maintained in freshwater aquaria for seven to eight weeks; this is maintenance context, not a numeric aquarium optimum.',
      'The paper notes brackish water is required for breeding; Batch77 does not convert that reproductive condition into a universal adult salinity requirement.',
      'No temperature, pH or hardness range is promoted from this source.',
    ],
    evidence: evidence(
      [natureSource],
      'Exact-species peer-reviewed evidence directly supports brackish/riverine natural habitat context and short-term adult freshwater maintenance without inventing numeric aquarium water thresholds.',
    ),
  },
  spaceAndGrowth: {
    adultLengthCm: { min: 1.5, max: 2.6, measurement: 'unknown' },
    activityLevel: 'unknown',
    spaceNotes: [
      'The exact-species study reports adult shell heights of 15–26 mm.',
      'No minimum aquarium liters or tank length is inferred from shell size or experimental vessel dimensions.',
    ],
    evidence: evidence(
      [natureSource],
      'Exact-species peer-reviewed evidence supports adult shell height only; it does not establish a household-aquarium minimum volume.',
    ),
  },
});

export const phase2Batch77Knowledge = {
  sp_0004: vittinaKnowledge(),
  sp_0032: vittinaKnowledge(),
} satisfies Record<(typeof phase2Batch77ProfileIds)[number], SpeciesKnowledgeProfile['knowledge']>;

const authority = (): Phase2AuthorityRecord => ({
  feeding: {
    status: 'reviewed_supported',
    citationIds: [natureSource],
    factEvidence: 'Adult Vittina turrita were directly observed feeding on algae paste in a controlled exact-species feeding study. This supports algal grazing/feeding evidence, but not the old green-spot/brown-algae menu, weekly schedule, portion rule, feeding-layer rule or avoid-food template.',
  },
  environment: {
    status: 'reviewed_supported',
    citationIds: [natureSource],
    factEvidence: 'The exact-species study documents natural brackish mangrove/riverine habitat and adult freshwater experimental maintenance. No numeric temperature, pH, hardness or salinity optimum is inferred.',
  },
  care: {
    status: 'reviewed_unknown',
    citationIds: [natureSource],
    factEvidence: 'Batch77 does not infer a complete care protocol, feeding frequency, portion rule, social rule or minimum aquarium volume from a feeding experiment.',
  },
});

export const phase2Batch77Authority: Record<string, Phase2AuthorityRecord> = {
  sp_0004: authority(),
  sp_0032: authority(),
};
