import type { Phase2AuthorityRecord } from './phase2AuthorityRegistry';
import type { KnowledgeFieldEvidence, SpeciesKnowledgeProfile } from './knowledge.types';

const reviewedAt = '2026-10-24';
const guamSource = 'uog-clithon-corona-aquatic-snails-2013';
const sinicaSource = 'sinica-clithon-corona-aquatic-import-record';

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
  summary: '现有 exact-species 生态资料不用于推断稳定的对象级性别判断。',
  points: ['不凭腹足类类别模板或外壳形态推断性别。'],
  confidence: 'unknown',
  source: { type: 'unknown', label: '本批次性别证据不足', confidence: 'unknown' },
  reliableFromLifeStage: 'unknown',
  evidence: unknownEvidence([guamSource, sinicaSource], 'Batch78 does not promote a sex-identification rule.'),
});

const unknownSocial = (): SpeciesKnowledgeProfile['knowledge']['socialBehavior'] => ({
  mode: 'unknown',
  summary: '现有 exact-species 资料未建立稳定的水族箱社会/群体饲养模式。',
  evidence: unknownEvidence(
    [guamSource, sinicaSource],
    'Exact-species ecology and grazing records do not establish aquarium group size, territoriality, aggression or coexistence rules.',
  ),
});

export const phase2Batch78ProfileIds = ['sp_0005', 'sp_0033'] as const;

const clithonKnowledge = (): SpeciesKnowledgeProfile['knowledge'] => ({
  sexIdentification: unknownSex(),
  socialBehavior: unknownSocial(),
  environment: {
    waterType: 'unknown',
    waterTypes: ['freshwater', 'brackish'],
    notes: [
      'University of Guam records the species from fresh to brackish-water streams and intertidal areas.',
      'Academia Sinica records estuarine brackish habitat on rocky substrate.',
      'No aquarium temperature, pH, hardness or salinity optimum is promoted from these ecology records.',
    ],
    evidence: evidence(
      [guamSource, sinicaSource],
      'Independent exact-species institutional records support freshwater/brackish habitat context without inventing numeric aquarium water thresholds.',
    ),
  },
  spaceAndGrowth: {
    adultLengthCm: { min: 0.7, max: 2.1, measurement: 'unknown' },
    activityLevel: 'unknown',
    spaceNotes: [
      'University of Guam reports shell size 7–21 mm.',
      'No minimum aquarium liters or tank length is inferred from shell size, habitat or category.',
    ],
    evidence: evidence(
      [guamSource],
      'Exact-species institutional ecology evidence supports shell size only; it does not establish a household-aquarium minimum volume.',
    ),
  },
});

export const phase2Batch78Knowledge = {
  sp_0005: clithonKnowledge(),
  sp_0033: clithonKnowledge(),
} satisfies Record<(typeof phase2Batch78ProfileIds)[number], SpeciesKnowledgeProfile['knowledge']>;

const authority = (): Phase2AuthorityRecord => ({
  feeding: {
    status: 'reviewed_supported',
    citationIds: [guamSource, sinicaSource],
    factEvidence: 'University of Guam describes Clithon corona as herbivorous; Academia Sinica specifically records scraping algae from rocks. This supports herbivorous algal grazing, not the old omnivore/shrimp-feed/vegetable menu or fixed feeding schedule.',
  },
  environment: {
    status: 'reviewed_supported',
    citationIds: [guamSource, sinicaSource],
    factEvidence: 'Independent exact-species institutional sources support fresh-to-brackish stream/estuarine habitat and rocky substrate. No numeric aquarium temperature, pH, hardness or salinity optimum is inferred.',
  },
  care: {
    status: 'reviewed_unknown',
    citationIds: [guamSource, sinicaSource],
    factEvidence: 'Batch78 does not infer a complete care protocol, minimum aquarium volume, fixed feeding frequency, portion rule or social rule from ecology records.',
  },
});

export const phase2Batch78Authority: Record<string, Phase2AuthorityRecord> = {
  sp_0005: authority(),
  sp_0033: authority(),
};
