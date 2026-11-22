import type { SpeciesKnowledgeProfile } from './knowledge.types';
import type { Phase2AuthorityRecord } from './phase2AuthorityRegistry';

export const phase2Batch72ProfileIds = [
  'sp_0107',
  'sp_0128',
  'sp_0132',
  'sp_0467',
  'sp_0470',
  'sp_0471',
  'sp_0472',
] as const;

const reviewedAt = '2026-10-23';
const evidence = (sourceId: string, note: string) => ({
  confidence: 'verified' as const,
  reviewStatus: 'reviewed' as const,
  sourceIds: [sourceId],
  reviewedAt,
  note,
});

const unknownSex = (sourceId: string): SpeciesKnowledgeProfile['knowledge']['sexIdentification'] => ({
  title: '本轮不提供稳定的公母判断',
  summary: '本批来源用于环境、空间和食性 authority；性别识别不从同页其他描述自动扩展。',
  points: ['需要性别判断时，应使用物种专属且明确审核的性别资料。'],
  confidence: 'unknown',
  source: { type: 'unknown', label: '性别字段未纳入本轮', confidence: 'unknown' },
  reliableFromLifeStage: 'unknown',
  evidence: {
    confidence: 'unknown',
    reviewStatus: 'reviewed',
    sourceIds: [sourceId],
    reviewedAt,
    note: 'Batch72 does not promote sex-identification claims from general husbandry pages.',
  },
});

const unreviewedSocial = (sourceId: string): SpeciesKnowledgeProfile['knowledge']['socialBehavior'] => ({
  mode: 'unknown',
  territoriality: 'unknown',
  finNipping: 'unknown',
  predationRisk: 'unknown',
  swimmingPace: 'unknown',
  summary: '本批只验证 feeding / environment / space；社会行为不在本轮提升范围，不从同一 husbandry 页面顺带生成新的群养或攻击性结论。',
  evidence: {
    confidence: 'unknown',
    reviewStatus: 'reviewed',
    sourceIds: [sourceId],
    reviewedAt,
    note: 'Explicit reviewed-unknown boundary: Batch72 intentionally does not promote social claims.',
  },
});

type Row = {
  sourceId: string;
  waterType: 'freshwater';
  temperature: { min: number; max: number };
  ph?: { min: number; max: number };
  hardness: { min: number; max: number };
  adultLengthCm: number;
  minTankLengthCm: number;
  minVolumeLiters: number;
  spaceNote: string;
};

const rows: Record<(typeof phase2Batch72ProfileIds)[number], Row> = {
  sp_0107: {
    sourceId: 'seriouslyfish-semaprochilodus-taeniurus',
    waterType: 'freshwater',
    temperature: { min: 23, max: 29 },
    ph: { min: 5.5, max: 7.5 },
    hardness: { min: 1, max: 20 },
    adultLengthCm: 30,
    minTankLengthCm: 150,
    minVolumeLiters: 540,
    spaceNote: 'Seriously Fish gives a 150 × 60 cm base and about 540 L as the minimum aquarium footprint/volume for this exact species.',
  },
  sp_0128: {
    sourceId: 'seriouslyfish-beaufortia-kweichowensis',
    waterType: 'freshwater',
    temperature: { min: 16, max: 24 },
    ph: { min: 6.5, max: 8 },
    hardness: { min: 2, max: 15 },
    adultLengthCm: 7.5,
    minTankLengthCm: 60,
    minVolumeLiters: 54,
    spaceNote: 'Seriously Fish gives a 60 × 30 cm base or equivalent, approximately 54 L.',
  },
  sp_0132: {
    sourceId: 'seriouslyfish-chanda-ranga',
    waterType: 'freshwater',
    temperature: { min: 20, max: 30 },
    ph: { min: 6.5, max: 8 },
    hardness: { min: 8, max: 20 },
    adultLengthCm: 8,
    minTankLengthCm: 80,
    minVolumeLiters: 72,
    spaceNote: 'The Chanda ranga page explicitly identifies former Parambassis ranga and gives an 80 × 30 cm base or equivalent, approximately 72 L.',
  },
  sp_0467: {
    sourceId: 'seriouslyfish-megalamphodus-megalopterus',
    waterType: 'freshwater',
    temperature: { min: 20, max: 28 },
    ph: { min: 5, max: 7 },
    hardness: { min: 1, max: 12 },
    adultLengthCm: 3.6,
    minTankLengthCm: 80,
    minVolumeLiters: 72,
    spaceNote: 'The Megalamphodus megalopterus page explicitly identifies former Hyphessobrycon megalopterus and gives an 80 × 30 cm base or equivalent, approximately 72 L.',
  },
  sp_0470: {
    sourceId: 'seriouslyfish-hyphessobrycon-herbertaxelrodi',
    waterType: 'freshwater',
    temperature: { min: 20, max: 28 },
    ph: { min: 5, max: 7.5 },
    hardness: { min: 1, max: 12 },
    adultLengthCm: 3.5,
    minTankLengthCm: 80,
    minVolumeLiters: 72,
    spaceNote: 'Seriously Fish gives an 80 × 30 cm base or equivalent, approximately 72 L.',
  },
  sp_0471: {
    sourceId: 'seriouslyfish-makunaima-pittieri',
    waterType: 'freshwater',
    temperature: { min: 24, max: 28 },
    ph: { min: 5.5, max: 7 },
    hardness: { min: 5, max: 12 },
    adultLengthCm: 6,
    minTankLengthCm: 60,
    minVolumeLiters: 68,
    spaceNote: 'The Makunaima pittieri page explicitly identifies former Moenkhausia pittieri and gives a 60 × 38 cm base or equivalent, approximately 68 L.',
  },
  sp_0472: {
    sourceId: 'seriouslyfish-thayeria-boehlkei',
    waterType: 'freshwater',
    temperature: { min: 22, max: 28 },
    hardness: { min: 0, max: 20 },
    adultLengthCm: 3.6,
    minTankLengthCm: 60,
    minVolumeLiters: 68,
    spaceNote: 'Seriously Fish gives a 60 × 38 cm base or equivalent, approximately 68 L. The reviewed page does not record pH, so Batch72 does not promote a pH range.',
  },
};

export const phase2Batch72Knowledge = Object.fromEntries(Object.entries(rows).map(([id, row]) => [id, {
  sexIdentification: unknownSex(row.sourceId),
  socialBehavior: unreviewedSocial(row.sourceId),
  environment: {
    waterType: row.waterType,
    temperatureRangeC: row.temperature,
    ...(row.ph ? { phRange: row.ph } : {}),
    hardnessDgh: row.hardness,
    evidence: evidence(row.sourceId, 'Exact-species Seriously Fish husbandry profile directly supports the promoted water type, temperature and hardness; pH is included only when the reviewed page records it.'),
  },
  spaceAndGrowth: {
    adultLengthCm: { max: row.adultLengthCm, measurement: 'SL' as const },
    minTankLengthCm: row.minTankLengthCm,
    minVolumeLiters: row.minVolumeLiters,
    activityLevel: 'unknown' as const,
    spaceNotes: [row.spaceNote],
    evidence: evidence(row.sourceId, 'Exact-species Seriously Fish aquarium dimensions/volume are used directly; no smaller legacy template value is retained.'),
  },
} satisfies SpeciesKnowledgeProfile['knowledge']])) as Record<string, SpeciesKnowledgeProfile['knowledge']>;

const feeding = (citationId: string, factEvidence: string): Phase2AuthorityRecord => ({
  feeding: { status: 'reviewed_supported', citationIds: [citationId], factEvidence },
  care: {
    status: 'reviewed_unknown',
    citationIds: [citationId],
    factEvidence: 'The reviewed husbandry source supports diet/food types but Batch72 does not promote a universal feeding frequency, portion rule, feeding layer or avoid-food list.',
  },
});

export const phase2Batch72Authority: Record<string, Phase2AuthorityRecord> = {
  sp_0107: feeding('seriouslyfish-semaprochilodus-taeniurus', 'Seriously Fish describes Semaprochilodus taeniurus as omnivorous but primarily herbivorous, with abundant vegetable matter plus quality dried foods and small frozen foods.'),
  sp_0128: feeding('seriouslyfish-beaufortia-kweichowensis', 'Seriously Fish describes Beaufortia kweichowensis grazing benthic algae and associated microorganisms, with quality dried foods and some live/frozen bloodworm accepted; mature algae-covered surfaces are important.'),
  sp_0132: feeding('seriouslyfish-chanda-ranga', 'Seriously Fish records Chanda ranga, explicitly formerly Parambassis ranga, accepting live and frozen foods with dried foods also usable; no fixed schedule is inferred.'),
  sp_0467: feeding('seriouslyfish-megalamphodus-megalopterus', 'Seriously Fish describes Megalamphodus megalopterus, explicitly formerly Hyphessobrycon megalopterus, as omnivorous and supports dried foods plus live/frozen fare.'),
  sp_0470: feeding('seriouslyfish-hyphessobrycon-herbertaxelrodi', 'Seriously Fish describes Hyphessobrycon herbertaxelrodi as omnivorous, feeding on small invertebrates, crustaceans, algae and fruit in nature and accepting dried plus live/frozen foods in aquaria.'),
  sp_0471: feeding('seriouslyfish-makunaima-pittieri', 'Seriously Fish records Makunaima pittieri, explicitly formerly Moenkhausia pittieri, accepting varied foods, with small live/frozen foods plus flakes and granules recommended.'),
  sp_0472: feeding('seriouslyfish-thayeria-boehlkei', 'Seriously Fish describes Thayeria boehlkei as a micropredator of insects, worms, crustaceans and other small invertebrates, accepting small live/frozen foods plus flakes and granules.'),
};
