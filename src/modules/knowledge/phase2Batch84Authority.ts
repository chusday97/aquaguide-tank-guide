import type { Phase2AuthorityRecord } from './phase2AuthorityRegistry';
import type { KnowledgeFieldEvidence, SpeciesKnowledgeProfile } from './knowledge.types';

const reviewedAt = '2026-10-24';
const iucnSource = 'iucn-caridina-dennerli-2018';
const feedStudySource = 'platax-caridina-dennerli-feed-shelter-2025';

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
  title: '本轮不提供稳定的公母辨别协议',
  summary: '现有 exact-species 来源足以支持栖息与受控投喂，但本批次不扩展为对象级性别识别方法。',
  points: ['不凭虾类类别模板或体色推断性别。'],
  confidence: 'unknown',
  source: { type: 'unknown', label: '本批次未验收性别识别协议', confidence: 'unknown' },
  reliableFromLifeStage: 'unknown',
  evidence: unknownEvidence([iucnSource, feedStudySource], 'Batch84 does not promote a sex-identification protocol.'),
});

const unknownSocial = (): SpeciesKnowledgeProfile['knowledge']['socialBehavior'] => ({
  mode: 'unknown',
  summary: '现有 exact-species 资料未建立可复用的水族箱同种数量、领地或群体库存规则。',
  evidence: unknownEvidence(
    [iucnSource, feedStudySource],
    'Field habitat and controlled culture do not establish a universal conspecific group-size, territorial, pair, solitary or stocking rule.',
  ),
});

export const phase2Batch84ProfileIds = ['sp_0003', 'sp_0029'] as const;

const dennerliKnowledge = (): SpeciesKnowledgeProfile['knowledge'] => ({
  sexIdentification: unknownSex(),
  socialBehavior: unknownSocial(),
  environment: {
    waterType: 'freshwater',
    waterTypes: ['freshwater'],
    notes: [
      'IUCN records Caridina dennerli as endemic to Lake Matano, a permanent freshwater lake.',
      'The species is generally found on rocks and gravel from shallow water to about 10 m depth.',
      'The 2025 controlled-culture study reports experimental pH, temperature and TDS values, but Batch84 treats those as study conditions rather than universal aquarium optima or tolerance ranges.',
    ],
    evidence: evidence(
      [iucnSource, feedStudySource],
      'Exact-species IUCN field ecology supports freshwater Lake Matano rock/gravel habitat; the culture study corroborates controlled freshwater rearing without establishing universal aquarium chemistry.',
    ),
  },
  spaceAndGrowth: {
    activityLevel: 'unknown',
    spaceNotes: [
      'IUCN directly supports rocks and gravel as natural structural habitat.',
      'The controlled-culture study compared stone and Hydrilla shelter, supporting the relevance of physical shelter structure in captivity.',
      'No minimum aquarium liters, tank length or adult total-length threshold is inferred from habitat depth, shelter treatments or growth response.',
    ],
    evidence: evidence(
      [iucnSource, feedStudySource],
      'Exact-species field and culture evidence supports hard-substrate/shelter structure only; no household-aquarium minimum dimensions are established.',
    ),
  },
});

export const phase2Batch84Knowledge = {
  sp_0003: dennerliKnowledge(),
  sp_0029: dennerliKnowledge(),
} satisfies Record<(typeof phase2Batch84ProfileIds)[number], SpeciesKnowledgeProfile['knowledge']>;

const authority = (): Phase2AuthorityRecord => ({
  feeding: {
    status: 'reviewed_supported',
    citationIds: [feedStudySource],
    factEvidence: 'A 2025 exact-species controlled-culture study directly compared commercial pellets and biofilm as feeds for Caridina dennerli. This supports pellets and biofilm as demonstrated feeding inputs, but does not justify the legacy algae + cooked-vegetable menu, a fixed feeding frequency, portion rule, feeding layer, or a claim that one feed is universally optimal.',
  },
  environment: {
    status: 'reviewed_supported',
    citationIds: [iucnSource, feedStudySource],
    factEvidence: 'IUCN directly establishes freshwater Lake Matano habitat on rocks/gravel from shallow water to about 10 m. Experimental pH/temperature/TDS are retained only as study conditions and are not promoted as universal aquarium ranges.',
  },
  care: {
    status: 'reviewed_unknown',
    citationIds: [iucnSource, feedStudySource],
    factEvidence: 'Batch84 does not infer a complete captive-care protocol, minimum aquarium volume, numeric water-chemistry target, fixed feeding schedule, special-salt requirement, or conspecific stocking rule.',
  },
});

export const phase2Batch84Authority: Record<string, Phase2AuthorityRecord> = {
  sp_0003: authority(),
  sp_0029: authority(),
};
