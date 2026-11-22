import type { Phase2AuthorityRecord } from './phase2AuthorityRegistry';
import type { KnowledgeFieldEvidence, SpeciesKnowledgeProfile } from './knowledge.types';

const reviewedAt = '2026-10-24';
const usgsSource = 'usgs-pomacea-diffusa-profile';
const fwsSource = 'usfws-pomacea-diffusa-erss-2025';
const qldSource = 'qld-pomacea-diffusa-profile';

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

export const phase2Batch82ProfileIds = ['sp_0476'] as const;

export const phase2Batch82Knowledge = {
  sp_0476: {
    sexIdentification: {
      title: '本轮不提供对象级性别识别协议',
      summary: '现有权威资料可说明苹果螺类雌雄分开，但不足以形成稳定、可操作的外观性别识别规则。',
      points: ['不把属级生殖事实扩展成对象级外观判别方法。'],
      confidence: 'unknown',
      source: { type: 'unknown', label: '本批次未验收性别识别协议', confidence: 'unknown' },
      reliableFromLifeStage: 'unknown',
      evidence: unknownEvidence([usgsSource, fwsSource], 'Batch82 does not promote a visual sex-identification protocol.'),
    },
    socialBehavior: {
      mode: 'unknown',
      summary: '现有 exact-species 权威资料未建立通用的水族箱同种数量、领地或群体规则。',
      evidence: unknownEvidence(
        [usgsSource, fwsSource],
        'Ecology and risk-assessment sources do not establish a universal aquarium conspecific group-size, territorial, pair, solitary or stocking rule.',
      ),
    },
    environment: {
      waterType: 'freshwater',
      waterTypes: ['freshwater'],
      notes: [
        'USGS and USFWS record Pomacea diffusa from freshwater rivers, streams, ponds and wetlands.',
        'Queensland government likewise describes it as a freshwater snail associated with tropical/subtropical freshwater wetlands.',
        'These sources establish freshwater ecology, not a reviewed aquarium pH, hardness or minimum temperature range.',
      ],
      evidence: evidence(
        [usgsSource, fwsSource, qldSource],
        'Independent government exact-species sources support freshwater habitat. Climate/tolerance context is not converted into a household-aquarium water-chemistry optimum.',
      ),
    },
    spaceAndGrowth: {
      adultLengthCm: { min: 4.5, max: 6.5, measurement: 'unknown' },
      activityLevel: 'unknown',
      spaceNotes: [
        'USGS reports shell height up to about 60 mm; Queensland reports shell height about 45–65 mm.',
        'Batch82 uses the directly reported shell-height envelope as body-size authority.',
        'No minimum aquarium liters or tank length is inferred from shell size, wetland habitat or trade use.',
      ],
      evidence: evidence(
        [usgsSource, qldSource],
        'Government exact-species sources support shell height only; they do not establish a household-aquarium minimum volume or length.',
      ),
    },
  },
} satisfies Record<(typeof phase2Batch82ProfileIds)[number], SpeciesKnowledgeProfile['knowledge']>;

export const phase2Batch82Authority: Record<string, Phase2AuthorityRecord> = {
  sp_0476: {
    feeding: {
      status: 'reviewed_supported',
      citationIds: [usgsSource],
      factEvidence: 'USGS states that Pomacea diffusa feeds primarily on plants and readily consumes carcasses of dead aquatic animals. This supports plant-primary omnivorous/scavenging feeding, not the legacy algae/shrimp-feed/vegetable menu or a fixed feeding schedule.',
    },
    environment: {
      status: 'reviewed_supported',
      citationIds: [usgsSource, fwsSource, qldSource],
      factEvidence: 'Government exact-species sources document freshwater rivers, streams, ponds and wetlands. No numeric aquarium pH, hardness, minimum liters or husbandry temperature range is inferred.',
    },
    care: {
      status: 'reviewed_unknown',
      citationIds: [usgsSource, fwsSource, qldSource],
      factEvidence: 'Batch82 does not infer a complete captive-care protocol, minimum aquarium volume, fixed feeding schedule or stocking rule. Historic P. bridgesii/P. diffusa taxonomic confusion is explicitly treated as an identity boundary, not a projection path.',
    },
  },
};
