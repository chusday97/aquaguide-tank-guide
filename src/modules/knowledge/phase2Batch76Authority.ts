import type { Phase2AuthorityRecord } from './phase2AuthorityRegistry';
import type { KnowledgeFieldEvidence, SpeciesKnowledgeProfile } from './knowledge.types';

const reviewedAt = '2026-10-23';
const usfws = 'usfws-anentome-helena-erss-2018';
const predation = 'jeb-anentome-helena-predation-2022';
const feedingStudy = 'plos-anentome-helena-feeding-specialisation-2022';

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

const profile = (): SpeciesKnowledgeProfile['knowledge'] => ({
  sexIdentification: {
    title: '本轮不提供稳定的公母辨别规则',
    summary: '现有 exact-species 来源不足以建立稳定、可操作的性别判断。',
    points: ['不凭壳形或体型差异推断性别。'],
    confidence: 'unknown',
    source: { type: 'unknown', label: '本批次性别证据不足', confidence: 'unknown' },
    reliableFromLifeStage: 'unknown',
    evidence: unknownEvidence([usfws, predation], 'Batch76 does not promote a sex-identification rule.'),
  },
  socialBehavior: {
    mode: 'unknown',
    summary: '现有研究建立了捕食生态，但没有建立可投射为鱼类式群游/领地/最小群体数量的稳定水族箱社会规则。',
    evidence: unknownEvidence(
      [predation, feedingStudy, usfws],
      'Anentome helena predation studies do not establish a household social/grouping mode. Keep fish-style social semantics terminal-unknown rather than guessing solitary or schooling.',
    ),
  },
  environment: {
    waterType: 'freshwater',
    notes: [
      'USFWS exact-species review records Anentome helena as a freshwater snail occurring in streams, rivers, lakes and reservoirs.',
      'Soft substrate/mud is reported habitat context. Batch76 does not promote laboratory or incidental salinity observations as routine aquarium salinity.',
      'No numeric aquarium temperature or pH range is promoted from the reviewed ecology/predation sources.',
    ],
    evidence: evidence(
      [usfws, predation],
      'Government exact-species ecology and peer-reviewed freshwater predation evidence directly support freshwater habitat only; unsupported aquarium thresholds remain absent.',
    ),
  },
  spaceAndGrowth: {
    adultLengthCm: { max: 3, measurement: 'unknown' },
    activityLevel: 'unknown',
    spaceNotes: [
      'USFWS and the peer-reviewed predation literature report fully grown shell length around 30 mm.',
      'No minimum aquarium liters or footprint is inferred from shell length alone.',
    ],
    evidence: evidence(
      [usfws, predation],
      'Exact-species sources support approximately 30 mm adult shell length; Batch76 does not convert body size into a fish-style tank minimum.',
    ),
  },
});

export const phase2Batch76ProfileIds = ['sp_0430', 'sp_0457'] as const;

export const phase2Batch76Knowledge = {
  sp_0430: profile(),
  sp_0457: profile(),
} satisfies Record<(typeof phase2Batch76ProfileIds)[number], SpeciesKnowledgeProfile['knowledge']>;

const authority = (): Phase2AuthorityRecord => ({
  feeding: {
    status: 'reviewed_supported',
    citationIds: [predation, feedingStudy, usfws],
    factEvidence: 'Peer-reviewed exact-species experiments establish Anentome helena as a freshwater predatory/carnivorous snail that consumes other freshwater snails. A separate controlled feeding study also records consumption of frozen bloodworms. Batch76 replaces the generic algae/vegetable invertebrate template with direct predation evidence.',
  },
  care: {
    status: 'reviewed_unknown',
    citationIds: [predation, feedingStudy, usfws],
    factEvidence: 'The reviewed sources support freshwater predation ecology and adult size, but not a universal aquarium feeding frequency, portion rule, feeding layer, medication rule or minimum tank volume.',
  },
});

export const phase2Batch76Authority: Record<string, Phase2AuthorityRecord> = {
  sp_0430: authority(),
  sp_0457: authority(),
};
