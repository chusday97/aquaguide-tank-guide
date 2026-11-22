import type { Phase2AuthorityRecord } from './phase2AuthorityRegistry';
import type { KnowledgeFieldEvidence, SpeciesKnowledgeProfile } from './knowledge.types';

const reviewedAt = '2026-10-25';
const usgsSource = 'usgs-tubastraea-coccinea-profile';
const ocaSource = 'taiwan-oca-tubastraea-coccinea';
const lifeHistorySource = 'pmc-tubastraea-coccinea-life-history-2020';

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

export const phase2Batch87ProfileIds = ['sp_0336'] as const;

export const phase2Batch87Knowledge = {
  sp_0336: {
    sexIdentification: {
      title: '本轮不提供肉眼性别判断',
      summary: '本批次来源用于摄食、栖地和群体生长语义，不把生殖研究扩展成可操作的公母识别。',
      points: ['如需配子或繁殖层面的判断，应使用专门生殖研究。'],
      confidence: 'unknown',
      source: { type: 'unknown', label: '本批次未验收性别识别协议', confidence: 'unknown' },
      reliableFromLifeStage: 'unknown',
      evidence: unknownEvidence([lifeHistorySource], 'Batch87 does not promote a visual sex-identification protocol.'),
    },
    socialBehavior: {
      mode: 'unknown',
      summary: '现有来源支持其殖民生长、空间扩展和底物占据，但不足以建立通用的相邻珊瑚攻击性、最小间距或“群养”规则。',
      evidence: unknownEvidence(
        [usgsSource, ocaSource],
        'Exact-species sources support colonial growth and substrate occupation but do not establish a universal aquarium contact-aggression distance, conspecific grouping or stocking rule.',
      ),
    },
    environment: {
      waterType: 'saltwater',
      waterTypes: ['saltwater'],
      notes: [
        'USGS records shallow rocky shores, dock pilings, cave ceilings and undersides of large rocks as occupied habitats.',
        'Taiwan Ocean Conservation Administration records growth on reef walls and cave walls from shallow water to broad marine depth.',
        'The species is azooxanthellate/non-photosymbiotic; lack of symbiotic algae is a feeding/light-dependence fact, not evidence that light level is irrelevant to all aquarium placement.',
        'No legacy 23–26°C, pH 8.1–8.4 or salinity range is promoted as an exact-species aquarium optimum.',
      ],
      evidence: evidence(
        [usgsSource, ocaSource],
        'Independent government exact-species sources support marine rocky/reef/cave habitat and azooxanthellate biology without inventing household aquarium water-chemistry thresholds.',
      ),
    },
    spaceAndGrowth: {
      activityLevel: 'unknown',
      spaceNotes: [
        'USGS describes colonial calcareous cups and reports that when space is limited the species can extend runner tissue until unoccupied substrate is reached and a new polyp forms.',
        'Placement semantics are therefore attachment substrate, colony expansion and physical clearance rather than fish-style minimum liters.',
        'No minimum aquarium volume, fixed centimeter clearance or tank length is inferred from colony morphology or field distribution.',
      ],
      evidence: evidence(
        [usgsSource],
        'Exact-species government ecology supports colonial substrate expansion and runner growth under space limitation; it does not establish a household-aquarium minimum volume or fixed clearance distance.',
      ),
    },
  },
} satisfies Record<(typeof phase2Batch87ProfileIds)[number], SpeciesKnowledgeProfile['knowledge']>;

export const phase2Batch87Authority: Record<string, Phase2AuthorityRecord> = {
  sp_0336: {
    feeding: {
      status: 'reviewed_supported',
      citationIds: [usgsSource, lifeHistorySource, ocaSource],
      factEvidence: 'USGS directly records feeding on plankton and organic matter in the water column and confirms that T. coccinea lacks symbiotic algae. A peer-reviewed exact-species life-history study maintained parent colonies with freshly collected 50–200 µm zooplankton, directly demonstrating zooplankton acceptance in culture. This supports heterotrophic planktonic/particulate feeding, not the legacy marine-pellet/mysis/brine-shrimp menu or daily feeding schedule.',
    },
    environment: {
      status: 'reviewed_supported',
      citationIds: [usgsSource, ocaSource],
      factEvidence: 'Government exact-species sources document saltwater rocky-shore, reef-wall, cave-wall, piling and shaded-underhang habitat. Numeric aquarium temperature, pH, salinity and minimum liters remain unpromoted.',
    },
    care: {
      status: 'reviewed_unknown',
      citationIds: [usgsSource, ocaSource, lifeHistorySource],
      factEvidence: 'Batch87 does not infer a complete captive-care protocol, universal feeding frequency, target-feeding schedule, fixed spacing distance, aquarium volume or numeric water chemistry from field ecology or a life-history maintenance experiment.',
    },
  },
};
