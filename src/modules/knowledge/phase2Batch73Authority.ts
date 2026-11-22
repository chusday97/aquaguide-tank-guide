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
  evidence: unknownEvidence(sourceId, 'Batch73 does not promote a sex-identification rule.'),
});

const unknownSocial = (sourceId: string): SpeciesKnowledgeProfile['knowledge']['socialBehavior'] => ({
  mode: 'unknown',
  summary: '本轮不新增稳定水族箱社会模式判断。',
  evidence: unknownEvidence(sourceId, 'Batch73 preserves the existing reviewed-unknown social boundary and does not add community/group claims.'),
});

const acheilognathusFishBase = 'batch26-fishbase-acheilognathus-macropterus';
const acheilognathusHusbandry = 'seriouslyfish-acheilognathus-macropterus-numeric-husbandry';
const cobitisFishBase = 'batch31-fishbase-cobitis-sinensis';
const cobitisEcology = 'fishdb-taiwan-cobitis-sinensis-ecology';
const abbottinaFishBase = 'batch26-fishbase-abbottina-rivularis';
const abbottinaHusbandry = 'seriouslyfish-abbottina-rivularis-numeric-husbandry';

export const phase2Batch73ProfileIds = ['sp_0037', 'sp_0040', 'sp_0041'] as const;

export const phase2Batch73Knowledge = {
  sp_0037: {
    sexIdentification: unknownSex(acheilognathusFishBase),
    socialBehavior: unknownSocial(acheilognathusFishBase),
    environment: {
      waterType: 'unknown',
      waterTypes: ['freshwater', 'brackish'],
      temperatureRangeC: { min: 14, max: 22 },
      phRange: { min: 6, max: 8 },
      hardnessDgh: { min: 2, max: 15 },
      notes: [
        'The existing exact-taxon FishBase review records freshwater and brackish occurrence; Batch73 preserves both instead of collapsing them.',
        'Seriously Fish directly supplies the promoted aquarium temperature, pH and hardness ranges.',
      ],
      evidence: evidence(
        [acheilognathusFishBase, acheilognathusHusbandry],
        'Exact-taxon FishBase preserves the multi-water ecology boundary, while exact-species Seriously Fish supplies aquarium water ranges.',
      ),
    },
    spaceAndGrowth: {
      adultLengthCm: { max: 27.5, measurement: 'SL' },
      minTankLengthCm: 180,
      minVolumeLiters: 648,
      activityLevel: 'unknown',
      spaceNotes: ['Seriously Fish records 275 mm maximum SL and a minimum 180 × 60 cm aquarium footprint, approximately 648 L.'],
      evidence: evidence(
        [acheilognathusHusbandry],
        'Exact-species Seriously Fish directly supports the promoted adult size and aquarium minimum; the older 96 L legacy value is not retained.',
      ),
    },
  },
  sp_0040: {
    sexIdentification: unknownSex(cobitisFishBase),
    socialBehavior: unknownSocial(cobitisFishBase),
    environment: {
      waterType: 'freshwater',
      notes: [
        'Taiwan Fish Database records Cobitis sinensis in clear low-elevation rivers and lakes, commonly over shallow sand or mud.',
        'No numeric aquarium temperature or pH range is promoted from this ecology record.',
      ],
      evidence: evidence(
        [cobitisEcology],
        'The institutional exact-taxon ecology account directly supports freshwater habitat context without inventing aquarium water thresholds.',
      ),
    },
    spaceAndGrowth: {
      adultLengthCm: { max: 13.5, measurement: 'unknown' },
      activityLevel: 'unknown',
      spaceNotes: ['Taiwan Fish Database reports a maximum body length of 13.5 cm. No minimum aquarium volume is inferred from body length alone.'],
      evidence: evidence(
        [cobitisEcology],
        'The institutional exact-taxon account supports maximum body length only; Batch73 does not promote the legacy 96 L value as reviewed authority.',
      ),
    },
  },
  sp_0041: {
    sexIdentification: unknownSex(abbottinaFishBase),
    socialBehavior: unknownSocial(abbottinaFishBase),
    environment: {
      waterType: 'unknown',
      waterTypes: ['freshwater', 'brackish'],
      temperatureRangeC: { min: 16, max: 24 },
      phRange: { min: 6, max: 8 },
      hardnessDgh: { min: 2, max: 15 },
      notes: [
        'The existing exact-taxon FishBase review records freshwater and brackish occurrence; Batch73 preserves both instead of collapsing them.',
        'Seriously Fish directly supplies the promoted aquarium temperature, pH and hardness ranges.',
      ],
      evidence: evidence(
        [abbottinaFishBase, abbottinaHusbandry],
        'Exact-taxon FishBase preserves the multi-water ecology boundary, while exact-species Seriously Fish supplies aquarium water ranges.',
      ),
    },
    spaceAndGrowth: {
      adultLengthCm: { max: 15, measurement: 'SL' },
      minTankLengthCm: 150,
      minVolumeLiters: 304,
      activityLevel: 'unknown',
      spaceNotes: ['Seriously Fish records 150 mm maximum SL and a minimum 150 × 45 cm aquarium footprint, approximately 304 L.'],
      evidence: evidence(
        [abbottinaHusbandry],
        'Exact-species Seriously Fish directly supports the promoted adult size and aquarium minimum; the older 80 L legacy value is not retained.',
      ),
    },
  },
} satisfies Record<(typeof phase2Batch73ProfileIds)[number], SpeciesKnowledgeProfile['knowledge']>;

const feeding = (citationId: string, factEvidence: string): Phase2AuthorityRecord => ({
  feeding: { status: 'reviewed_supported', citationIds: [citationId], factEvidence },
  care: {
    status: 'reviewed_unknown',
    citationIds: [citationId],
    factEvidence: 'Batch73 promotes only directly supported food/diet facts. It does not infer a universal feeding frequency, portion rule, feeding layer, avoid-food list or broader care protocol.',
  },
});

export const phase2Batch73Authority: Record<string, Phase2AuthorityRecord> = {
  sp_0037: feeding(
    acheilognathusHusbandry,
    'Seriously Fish describes Acheilognathus macropterus as omnivorous, feeding on insects/larvae plus algae and other vegetation, and supports quality dried foods with small live/frozen bloodworm, Daphnia and Artemia in aquaria.',
  ),
  sp_0040: feeding(
    cobitisEcology,
    'Taiwan Fish Database records Cobitis sinensis filtering plant detritus, algae and other small organisms from the substrate. Batch73 records this natural diet without inventing a commercial diet or fixed schedule.',
  ),
  sp_0041: feeding(
    abbottinaHusbandry,
    'Seriously Fish describes Abbottina rivularis as feeding chiefly on invertebrates while also browsing algae/biofilm, and supports live/frozen meaty foods plus sinking dried foods with some vegetable/Spirulina content.',
  ),
};
