import type { Phase2AuthorityRecord } from './phase2AuthorityRegistry';
import type { KnowledgeFieldEvidence, SpeciesKnowledgeProfile } from './knowledge.types';

const reviewedAt = '2026-10-23';

const evidence = (sourceIds: string[], note: string): KnowledgeFieldEvidence => ({
  confidence: 'verified',
  reviewStatus: 'reviewed',
  sourceIds,
  reviewedAt,
  note,
});

const unknownEvidence = (sourceId: string, note: string): KnowledgeFieldEvidence => ({
  confidence: 'unknown',
  reviewStatus: 'reviewed',
  sourceIds: [sourceId],
  reviewedAt,
  note,
});

const unknownSex = (sourceId: string): SpeciesKnowledgeProfile['knowledge']['sexIdentification'] => ({
  title: '本轮不提供稳定的公母辨别规则',
  summary: '本轮新增证据不用于推断稳定的对象级性别判断。',
  points: ['不凭类别模板或未复核描述推断性别。'],
  confidence: 'unknown',
  source: { type: 'unknown', label: '本批次性别证据不足', confidence: 'unknown' },
  reliableFromLifeStage: 'unknown',
  evidence: unknownEvidence(sourceId, 'Batch74 does not promote a sex-identification rule.'),
});

const unknownSocial = (sourceId: string): SpeciesKnowledgeProfile['knowledge']['socialBehavior'] => ({
  mode: 'unknown',
  summary: '本轮不新增稳定水族箱社会模式判断。',
  evidence: unknownEvidence(sourceId, 'Batch74 preserves the existing reviewed-unknown social boundary and does not add community/group claims.'),
});

const fangiFishBase = 'batch31-fishbase-pseudogastromyzon-fangi';
const fangiTaxonomy = 'eschmeyer-labigastromyzon-fangi-2026';
const fangiRevision = 'wiley-labigastromyzon-taxonomic-revision-2024';
const fangiHusbandry = 'loaches-online-pseudogastromyzon-fangi';
const aphyFishBase = 'batch26-fishbase-aphyocypris-chinensis';
const aphyTempSpawning = 'temperature-wave30-aphyocypris-spawning-2001';
const aphyTempManaged = 'temperature-wave30-aphyocypris-managed-rearing-22c';
const aphyDietBoundary = 'osaka-aphyocypris-chinensis-ecology';

export const phase2Batch74ProfileIds = ['sp_0039', 'sp_0046'] as const;

export const phase2Batch74Knowledge = {
  sp_0039: {
    sexIdentification: unknownSex(fangiFishBase),
    socialBehavior: unknownSocial(fangiFishBase),
    environment: {
      waterType: 'freshwater',
      temperatureRangeC: { min: 20, max: 23.8 },
      phRange: { min: 7, max: 8 },
      notes: [
        'Eschmeyer 2026 accepts Labigastromyzon fangi; the catalog retains the historical combination Pseudogastromyzon fangi in this batch to avoid a broad taxonomy migration.',
        'The peer-reviewed Pseudogastromyzon revision and Eschmeyer record establish that the historical-name husbandry record refers to the same species.',
        'Loaches Online supports cool, fast-flowing, highly oxygenated conditions; no full min/max hardness range is promoted from a maximum-only hardness statement.',
      ],
      evidence: evidence(
        [fangiFishBase, fangiTaxonomy, fangiRevision, fangiHusbandry],
        'Reviewed taxonomy bridges the historical and current genus combinations before exact historical-name husbandry values are promoted.',
      ),
    },
    spaceAndGrowth: {
      adultLengthCm: { max: 10, measurement: 'TL' },
      activityLevel: 'unknown',
      spaceNotes: [
        'Reviewed exact-taxon sources support a maximum length of 10 cm.',
        'No numeric minimum aquarium volume or footprint is promoted; the husbandry source instead directly requires strong flow, high oxygen and mature rocky grazing surfaces.',
      ],
      evidence: evidence(
        [fangiFishBase, fangiTaxonomy, fangiRevision, fangiHusbandry],
        'Adult size is exact-taxon reviewed; Batch74 does not derive a minimum tank volume from body length or stream ecology.',
      ),
    },
  },
  sp_0046: {
    sexIdentification: unknownSex(aphyFishBase),
    socialBehavior: unknownSocial(aphyFishBase),
    environment: {
      waterType: 'freshwater',
      temperatureRangeC: { min: 19, max: 25 },
      notes: [
        'FishBase supports freshwater occurrence.',
        'The 19–25°C interval reuses the already reviewed exact-taxon Compatibility temperature authority based on adult spawning trials and independent managed rearing evidence.',
        'No reviewed aquarium pH range is promoted in Batch74.',
      ],
      evidence: evidence(
        [aphyFishBase, aphyTempSpawning, aphyTempManaged],
        'Exact-taxon freshwater occurrence plus already-reviewed adult temperature evidence; unsupported pH remains absent.',
      ),
    },
    spaceAndGrowth: {
      adultLengthCm: { max: 6, measurement: 'TL' },
      activityLevel: 'unknown',
      spaceNotes: ['FishBase supports 6 cm maximum TL. No numeric aquarium minimum is inferred from body size alone.'],
      evidence: evidence(
        [aphyFishBase],
        'Exact-taxon adult size is reviewed; minimum aquarium volume remains unpromoted.',
      ),
    },
  },
} satisfies Record<(typeof phase2Batch74ProfileIds)[number], SpeciesKnowledgeProfile['knowledge']>;

export const phase2Batch74Authority: Record<string, Phase2AuthorityRecord> = {
  sp_0039: {
    feeding: {
      status: 'reviewed_supported',
      citationIds: [fangiHusbandry, fangiTaxonomy, fangiRevision],
      factEvidence: 'After reviewed synonym/current-name bridging, the exact historical-name Loaches Online account supports a mixed grazing diet: natural algae and associated microorganisms plus prepared algae/sinking foods, vegetables and some frozen animal foods. It does not support the legacy Herbivore-only classification or a fixed feeding schedule.',
    },
    care: {
      status: 'reviewed_unknown',
      citationIds: [fangiHusbandry],
      factEvidence: 'The source supports strong flow/high oxygen and food types, but Batch74 does not infer a universal feeding frequency, portion rule, feeding layer, avoid-food list or full care protocol.',
    },
  },
  sp_0046: {
    care: {
      status: 'reviewed_unknown',
      citationIds: [aphyDietBoundary],
      factEvidence: 'The institutional exact-species account states that natural food is not established and only presumes omnivory. Batch74 therefore does not promote a concrete adult menu or broader care protocol.',
    },
  },
};
