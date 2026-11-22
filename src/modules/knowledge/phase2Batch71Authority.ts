import type { SpeciesKnowledgeProfile } from './knowledge.types';
import type { Phase2AuthorityRecord } from './phase2AuthorityRegistry';

export const phase2Batch71ProfileIds = [
  'sp_0113',
  'sp_0106',
  'sp_0134',
  'sp_0458',
  'sp_0135',
  'sp_0111',
  'sp_0060',
  'sp_0136',
  'sp_0061',
  'sp_0137',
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
    note: 'Batch71 does not promote sex-identification claims from general husbandry pages.',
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
    note: 'Explicit reviewed-unknown boundary: Batch71 intentionally does not promote social claims. This prevents a partial direct profile from turning an untouched field into a false needs_research regression.',
  },
});

type Row = {
  sourceId: string;
  waterType: 'freshwater';
  temperature: { min: number; max: number };
  ph: { min: number; max: number };
  hardness: { min: number; max: number };
  adultLengthCm: number;
  minTankLengthCm: number;
  minVolumeLiters: number;
  spaceNote: string;
};

const rows: Record<string, Row> = {
  sp_0113: {
    sourceId: 'seriouslyfish-epiplatys-annulatus',
    waterType: 'freshwater',
    temperature: { min: 20, max: 26 },
    ph: { min: 4, max: 7 },
    hardness: { min: 1, max: 8 },
    adultLengthCm: 3.5,
    minTankLengthCm: 45,
    minVolumeLiters: 41,
    spaceNote: 'Seriously Fish recommends a 45 × 30 cm base or equivalent; smaller aquaria are mentioned only for breeding, not as the general maintenance minimum.',
  },
  sp_0106: {
    sourceId: 'seriouslyfish-erpetoichthys-calabaricus',
    waterType: 'freshwater',
    temperature: { min: 23, max: 30 },
    ph: { min: 6, max: 7.5 },
    hardness: { min: 5, max: 20 },
    adultLengthCm: 90,
    minTankLengthCm: 150,
    minVolumeLiters: 540,
    spaceNote: 'Seriously Fish gives 150 × 60 × 60 cm (~540 L) for an adult and explicitly requires a tight-fitting cover because the species escapes readily.',
  },
  sp_0134: {
    sourceId: 'seriouslyfish-iriatherina-werneri',
    waterType: 'freshwater',
    temperature: { min: 22, max: 30 },
    ph: { min: 5, max: 8 },
    hardness: { min: 1, max: 12 },
    adultLengthCm: 4,
    minTankLengthCm: 60,
    minVolumeLiters: 54,
    spaceNote: 'Seriously Fish recommends a 60 × 30 cm base (~54 L) and notes that strong current is unsuitable.',
  },
  sp_0458: {
    sourceId: 'seriouslyfish-kryptopterus-vitreolus',
    waterType: 'freshwater',
    temperature: { min: 20, max: 26 },
    ph: { min: 4, max: 7 },
    hardness: { min: 1, max: 10 },
    adultLengthCm: 6.5,
    minTankLengthCm: 90,
    minVolumeLiters: 81,
    spaceNote: 'Seriously Fish gives 90 × 30 cm (~81 L) as the smallest aquarium base considered for this exact species.',
  },
  sp_0135: {
    sourceId: 'seriouslyfish-pseudomugil-furcatus',
    waterType: 'freshwater',
    temperature: { min: 24, max: 28 },
    ph: { min: 7, max: 8 },
    hardness: { min: 15, max: 30 },
    adultLengthCm: 6,
    minTankLengthCm: 60,
    minVolumeLiters: 54,
    spaceNote: 'Seriously Fish recommends a 60 × 30 cm base (~54 L) and well-oxygenated water with some flow.',
  },
  sp_0111: {
    sourceId: 'seriouslyfish-sawbwa-resplendens',
    waterType: 'freshwater',
    temperature: { min: 18, max: 22 },
    ph: { min: 6, max: 8 },
    hardness: { min: 3, max: 15 },
    adultLengthCm: 3.5,
    minTankLengthCm: 60,
    minVolumeLiters: 54,
    spaceNote: 'Seriously Fish states that 60 × 30 cm (~54 L) or larger should be the smallest considered.',
  },
  sp_0060: {
    sourceId: 'seriouslyfish-sphaerichthys-osphromenoides',
    waterType: 'freshwater',
    temperature: { min: 26, max: 31 },
    ph: { min: 4, max: 6.5 },
    hardness: { min: 0, max: 3 },
    adultLengthCm: 5,
    minTankLengthCm: 60,
    minVolumeLiters: 54,
    spaceNote: 'Seriously Fish gives a 60 × 30 cm base (~54 L) and very soft, acidic water for this exact species.',
  },
  sp_0136: {
    sourceId: 'seriouslyfish-sphaerichthys-osphromenoides',
    waterType: 'freshwater',
    temperature: { min: 26, max: 31 },
    ph: { min: 4, max: 6.5 },
    hardness: { min: 0, max: 3 },
    adultLengthCm: 5,
    minTankLengthCm: 60,
    minVolumeLiters: 54,
    spaceNote: 'Duplicate exact-identity catalog object receives the same explicitly attached exact-species source; no implicit runtime inheritance is used.',
  },
  sp_0061: {
    sourceId: 'seriouslyfish-semaprochilodus-insignis',
    waterType: 'freshwater',
    temperature: { min: 23, max: 29 },
    ph: { min: 5.5, max: 7.2 },
    hardness: { min: 1, max: 15 },
    adultLengthCm: 35,
    minTankLengthCm: 150,
    minVolumeLiters: 540,
    spaceNote: 'Seriously Fish states that an adult needs at least 150 × 60 × 60 cm (~540 L).',
  },
  sp_0137: {
    sourceId: 'seriouslyfish-semaprochilodus-insignis',
    waterType: 'freshwater',
    temperature: { min: 23, max: 29 },
    ph: { min: 5.5, max: 7.2 },
    hardness: { min: 1, max: 15 },
    adultLengthCm: 35,
    minTankLengthCm: 150,
    minVolumeLiters: 540,
    spaceNote: 'Duplicate exact-identity catalog object receives the same explicitly attached exact-species source; no implicit runtime inheritance is used.',
  },
};

export const phase2Batch71Knowledge = Object.fromEntries(Object.entries(rows).map(([id, row]) => [id, {
  sexIdentification: unknownSex(row.sourceId),
  socialBehavior: unreviewedSocial(row.sourceId),
  environment: {
    waterType: row.waterType,
    temperatureRangeC: row.temperature,
    phRange: row.ph,
    hardnessDgh: row.hardness,
    evidence: evidence(row.sourceId, 'Exact-species Seriously Fish husbandry profile directly supports the promoted temperature, pH and hardness range.'),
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
    factEvidence: 'The reviewed husbandry source supports diet/food types but this batch does not promote a universal feeding frequency, portion rule, feeding layer or avoid-food list.',
  },
});

export const phase2Batch71Authority: Record<string, Phase2AuthorityRecord> = {
  sp_0113: feeding('seriouslyfish-epiplatys-annulatus', 'Seriously Fish describes Epiplatys annulatus as a micropredator of terrestrial/aquatic invertebrates and zooplankton, accepting suitably sized dried foods plus small live/frozen foods such as Artemia, Daphnia and Moina.'),
  sp_0106: feeding('seriouslyfish-erpetoichthys-calabaricus', 'Seriously Fish describes Erpetoichthys calabaricus as a nocturnal hunter of invertebrates and small fish, supporting a carnivorous predatory diet.'),
  sp_0134: feeding('seriouslyfish-iriatherina-werneri', 'Seriously Fish records Iriatherina werneri feeding on floating/suspended phytoplankton, diatoms and zooplankton; aquarium foods must be tiny, with live Daphnia, Moina, Artemia nauplii, microworm and small crushed dried foods accepted.'),
  sp_0458: feeding('seriouslyfish-kryptopterus-vitreolus', 'Seriously Fish describes Kryptopterus vitreolus as a predator of small invertebrates and zooplankton, accepting suitably sized dried foods plus small live/frozen foods.'),
  sp_0135: feeding('seriouslyfish-pseudomugil-furcatus', 'Seriously Fish records Pseudomugil furcatus feeding chiefly on floating/suspended zooplankton, phytoplankton and invertebrates, with tiny live foods and crushed floating dried foods accepted.'),
  sp_0111: feeding('seriouslyfish-sawbwa-resplendens', 'Seriously Fish states Sawbwa resplendens likely feeds chiefly on small invertebrates and zooplankton, accepting suitably sized dried foods plus small live/frozen fare.'),
  sp_0060: feeding('seriouslyfish-sphaerichthys-osphromenoides', 'Seriously Fish describes Sphaerichthys osphromenoides as chiefly a micropredator of small aquatic crustaceans, worms, insect larvae and zooplankton, often requiring small live/frozen fare.'),
  sp_0136: feeding('seriouslyfish-sphaerichthys-osphromenoides', 'Seriously Fish describes Sphaerichthys osphromenoides as chiefly a micropredator of small aquatic crustaceans, worms, insect larvae and zooplankton, often requiring small live/frozen fare.'),
  sp_0061: feeding('seriouslyfish-semaprochilodus-insignis', 'Seriously Fish describes Semaprochilodus insignis as omnivorous but primarily herbivorous, recommending abundant vegetable matter while also accepting quality dried foods and small frozen foods.'),
  sp_0137: feeding('seriouslyfish-semaprochilodus-insignis', 'Seriously Fish describes Semaprochilodus insignis as omnivorous but primarily herbivorous, recommending abundant vegetable matter while also accepting quality dried foods and small frozen foods.'),
};
