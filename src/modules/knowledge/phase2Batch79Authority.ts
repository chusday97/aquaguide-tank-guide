import type { Phase2AuthorityRecord } from './phase2AuthorityRegistry';
import type { KnowledgeFieldEvidence, SpeciesKnowledgeProfile } from './knowledge.types';

const reviewedAt = '2026-10-24';
const rafflesSource = 'batch04-raffles-geosesarma-dennerle';
const zooSource = 'la-zoo-geosesarma-dennerle';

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
  title: '本轮不扩展公母辨别规则',
  summary: '现有来源可支持部分外观差异，但本批次聚焦食性、栖息与空间语义，不把外观描述扩展成完整性别识别协议。',
  points: ['如后续需要性别识别，应单独验收可靠特征、适用阶段与误判边界。'],
  confidence: 'unknown',
  source: { type: 'unknown', label: '本批次未验收性别识别协议', confidence: 'unknown' },
  reliableFromLifeStage: 'unknown',
  evidence: unknownEvidence([rafflesSource, zooSource], 'Batch79 does not promote a sex-identification protocol.'),
});

const unknownSocial = (): SpeciesKnowledgeProfile['knowledge']['socialBehavior'] => ({
  mode: 'unknown',
  summary: '机构资料记录对异种存在攻击/捕食风险，但不足以建立可复用的同种群体、领地或最小数量规则。',
  evidence: unknownEvidence(
    [zooSource, rafflesSource],
    'Exact-species sources support interspecific predation/aggression risk but do not establish a general aquarium social mode, conspecific group size or territorial stocking rule.',
  ),
});

export const phase2Batch79ProfileIds = ['sp_0006', 'sp_0035'] as const;

const geosesarmaKnowledge = (): SpeciesKnowledgeProfile['knowledge'] => ({
  sexIdentification: unknownSex(),
  socialBehavior: unknownSocial(),
  environment: {
    waterType: 'unknown',
    notes: [
      'The species description records terrestrial crabs living on valley slopes under/between rocks and dense vegetation, with burrows at the edge of a creek.',
      'Los Angeles Zoo records wet soil along freshwater streams and reports adults spend about 80–95% of their time on land and burrow in soil.',
      'These sources establish a terrestrial/semi-terrestrial freshwater-edge habitat, not a fully aquatic water-type profile.',
      'No aquarium temperature, pH or hardness range is promoted from these sources.',
    ],
    evidence: evidence(
      [rafflesSource, zooSource],
      'Exact-species peer-reviewed ecology plus institutional husbandry observations support terrestrial freshwater-edge habitat and humidity/land-use context without inventing numeric aquarium water thresholds.',
    ),
  },
  spaceAndGrowth: {
    activityLevel: 'unknown',
    spaceNotes: [
      'Primary ecology records rocks, dense vegetation and creek-edge burrows; the zoo reports adults spend about 80–95% of their time on land and actively burrow.',
      'For this crab, reviewed space semantics are land-water geometry, moist terrestrial substrate, cover and burrowing structure rather than fish-style aquarium liters.',
      'The zoo reports fully grown adults at roughly 1–2 inches across including legs; this span is kept as contextual morphology and is not converted into a minimum enclosure volume.',
    ],
    evidence: evidence(
      [rafflesSource, zooSource],
      'Exact-species sources directly support terrestrial structural-space requirements and adult land use. No minimum liters, tank length or enclosure dimensions are inferred.',
    ),
  },
});

export const phase2Batch79Knowledge = {
  sp_0006: geosesarmaKnowledge(),
  sp_0035: geosesarmaKnowledge(),
} satisfies Record<(typeof phase2Batch79ProfileIds)[number], SpeciesKnowledgeProfile['knowledge']>;

const authority = (): Phase2AuthorityRecord => ({
  feeding: {
    status: 'reviewed_supported',
    citationIds: [rafflesSource, zooSource],
    factEvidence: 'The original species description records a diet mainly of small terrestrial insects such as grasshoppers, probably also chironomid larvae and plant detritus. Los Angeles Zoo independently records scavenging on animal prey plus plant matter and algae. This supports a mixed diet with strong animal-prey evidence, but not a fixed feeding schedule, portion rule or generic pellet/vegetable menu.',
  },
  environment: {
    status: 'reviewed_supported',
    citationIds: [rafflesSource, zooSource],
    factEvidence: 'Exact-species sources establish a predominantly terrestrial crab associated with freshwater-stream edges, wet soil, rocks, dense vegetation and burrows. No numeric aquarium temperature, pH or hardness optimum is inferred.',
  },
  care: {
    status: 'reviewed_unknown',
    citationIds: [rafflesSource, zooSource],
    factEvidence: 'Batch79 does not infer a complete captive-care protocol, minimum enclosure volume, numeric water chemistry, feeding frequency, portion rule or conspecific stocking rule.',
  },
});

export const phase2Batch79Authority: Record<string, Phase2AuthorityRecord> = {
  sp_0006: authority(),
  sp_0035: authority(),
};
