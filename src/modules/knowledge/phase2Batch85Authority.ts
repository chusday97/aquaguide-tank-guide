import type { Phase2AuthorityRecord } from './phase2AuthorityRegistry';
import type { KnowledgeFieldEvidence, SpeciesKnowledgeProfile } from './knowledge.types';

const reviewedAt = '2026-10-24';
const feedingSource = 'jmba-thor-amboinensis-host-feeding-2004';
const socialSource = 'biolbull-thor-amboinensis-group-living-2010';
const ecologySource = 'paz-thor-amboinensis-ecology-2017';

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

export const phase2Batch85ProfileIds = ['sp_0189'] as const;

export const phase2Batch85Knowledge = {
  sp_0189: {
    sexIdentification: {
      title: '本轮不把生殖系统扩展成外观性别识别协议',
      summary: '同行评审研究支持该种存在雄性先熟后转为雌性的生殖系统，但这不等于用户可凭外观稳定判断个体性别。',
      points: ['性系统事实保留为研究背景；对象级外观判别仍不提供。'],
      confidence: 'unknown',
      source: { type: 'unknown', label: '本批次未验收对象级性别识别协议', confidence: 'unknown' },
      reliableFromLifeStage: 'unknown',
      evidence: unknownEvidence([socialSource], 'Batch85 does not convert the documented sexual system into a visual sex-identification protocol.'),
    },
    socialBehavior: {
      mode: 'unknown',
      summary: '野外研究记录其可在大型海葵宿主上形成多只群聚，也可在石缝中单独或小群出现；这些是宿主利用事实，不直接等于水族箱库存规则。',
      evidence: unknownEvidence(
        [socialSource, ecologySource],
        'Exact-species studies support host-associated aggregation, including groups on anemones, but do not establish a universal aquarium conspecific group-size, pair, solitary or stocking prescription.',
      ),
    },
    environment: {
      waterType: 'saltwater',
      waterTypes: ['saltwater'],
      notes: [
        'Peer-reviewed exact-species studies place Thor amboinensis in marine sea-anemone associations.',
        'Ecological records also document free-living individuals under stones or in crevices, alone or in small groups.',
        'These sources establish marine host/reef structural context, not numeric aquarium temperature, pH, hardness or salinity optima.',
      ],
      evidence: evidence(
        [feedingSource, socialSource, ecologySource],
        'Exact-species peer-reviewed ecology supports saltwater host-anemone and rock/crevice habitat without inventing aquarium water-chemistry thresholds.',
      ),
    },
    spaceAndGrowth: {
      activityLevel: 'unknown',
      spaceNotes: [
        'Host anemone tentacles, the host column, stones and crevices are directly documented use areas.',
        'Large structurally heterogeneous hosts can support natural aggregations, but this does not create a minimum host size, aquarium liters or stocking density.',
        'No minimum aquarium volume or tank length is inferred from host use or field group size.',
      ],
      evidence: evidence(
        [feedingSource, socialSource, ecologySource],
        'Exact-species studies support host/crevice structural-space use only; they do not establish household-aquarium minimum dimensions.',
      ),
    },
  },
} satisfies Record<(typeof phase2Batch85ProfileIds)[number], SpeciesKnowledgeProfile['knowledge']>;

export const phase2Batch85Authority: Record<string, Phase2AuthorityRecord> = {
  sp_0189: {
    feeding: {
      status: 'reviewed_supported',
      citationIds: [feedingSource, ecologySource],
      factEvidence: 'Exact-species peer-reviewed observations document Thor amboinensis clipping/eating sea-anemone tentacle tissue and consuming host tentacles/mucus. This supports host-associated animal feeding, not the legacy algae + cooked-vegetable menu or a fixed aquarium feeding schedule.',
    },
    environment: {
      status: 'reviewed_supported',
      citationIds: [feedingSource, socialSource, ecologySource],
      factEvidence: 'Peer-reviewed exact-species studies establish a marine shrimp associated with sea anemones and also found under stones or in crevices. No numeric aquarium temperature, pH, hardness, salinity or minimum liters is inferred.',
    },
    care: {
      status: 'reviewed_unknown',
      citationIds: [feedingSource, socialSource, ecologySource],
      factEvidence: 'Batch85 does not infer a complete captive-care protocol, host requirement, minimum aquarium volume, fixed feeding schedule or conspecific stocking rule from natural host association and group-living observations.',
    },
  },
};
