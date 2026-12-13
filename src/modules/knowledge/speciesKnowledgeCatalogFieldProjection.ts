import { getPublicApprovedCatalogFieldReviews, type PublicReviewedFieldDecision } from '../../data/catalogReviewedPublicProjection';
import type {
  KnowledgeFieldEvidence,
  SpeciesEnvironmentKnowledge,
  SpeciesKnowledgeProfile,
  SpeciesSocialKnowledge,
  SpeciesSpaceKnowledge,
} from './knowledge.types';

type ProjectionSection = 'environment' | 'space' | 'social';
type ProjectionProvenance = 'direct' | 'inherited';

type SectionProjection<T> = {
  value?: T;
  provenance?: ProjectionProvenance;
};

export type SpeciesKnowledgeCatalogFieldProjectionResolution = {
  knowledge?: SpeciesKnowledgeProfile['knowledge'];
  applied: Record<ProjectionSection, boolean>;
  provenance: Partial<Record<ProjectionSection, ProjectionProvenance>>;
};

const latestApprovedByField = (speciesId: string) => {
  const byField = new Map<PublicReviewedFieldDecision['field'], PublicReviewedFieldDecision>();
  for (const review of getPublicApprovedCatalogFieldReviews(speciesId)) byField.set(review.field, review);
  return byField;
};

const isFiniteNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);

// Preserves the original reviewed-only inheritance classification, computed
// offline without exposing private conflict notes to browser JavaScript.
const inheritedReview = (review: PublicReviewedFieldDecision) => review.provenance === 'inherited';

const sectionProvenance = (reviews: PublicReviewedFieldDecision[]): ProjectionProvenance => (
  reviews.length > 0 && reviews.every(inheritedReview) ? 'inherited' : 'direct'
);

const evidenceFor = (
  reviews: PublicReviewedFieldDecision[],
  section: ProjectionSection,
  provenance: ProjectionProvenance,
): KnowledgeFieldEvidence => {
  const sourceIds = Array.from(new Set(reviews.flatMap(review => review.citationIds)));
  const reviewedAt = reviews
    .map(review => review.reviewedAt)
    .filter((value): value is string => Boolean(value))
    .sort()
    .at(-1);
  const weakestConfidence = reviews.some(review => review.confidence === 'low')
    ? 'low'
    : reviews.some(review => review.confidence === 'medium')
      ? 'medium'
      : 'high';

  return {
    confidence: 'verified',
    reviewStatus: 'reviewed',
    sourceIds,
    ...(reviewedAt ? { reviewedAt } : {}),
    note: provenance === 'inherited'
      ? `由已审核 CatalogFieldReview 同步到 Species Knowledge（${section}）；这些字段经过对象身份解析后明确继承自 reviewed base authority。Catalog confidence floor: ${weakestConfidence}。`
      : `由已审核对象级 CatalogFieldReview 同步到 Species Knowledge（${section}）；不从名称或父种猜测缺失字段。Catalog confidence floor: ${weakestConfidence}。`,
  };
};

const buildEnvironment = (
  reviewsByField: Map<PublicReviewedFieldDecision['field'], PublicReviewedFieldDecision>,
): SectionProjection<SpeciesEnvironmentKnowledge> => {
  const reviews = ['water', 'temperature', 'ph']
    .map(field => reviewsByField.get(field as PublicReviewedFieldDecision['field']))
    .filter((review): review is PublicReviewedFieldDecision => Boolean(review));
  if (!reviews.length) return {};

  const water = reviewsByField.get('water')?.proposedValue;
  const temperature = reviewsByField.get('temperature')?.proposedValue as { min?: unknown; max?: unknown } | undefined;
  const ph = reviewsByField.get('ph')?.proposedValue as { min?: unknown; max?: unknown } | undefined;
  const provenance = sectionProvenance(reviews);
  const value: SpeciesEnvironmentKnowledge = {
    evidence: evidenceFor(reviews, 'environment', provenance),
    notes: ['仅同步 reviewed + supported 且来源已验证的目录字段；未审核的 hardness 等相邻字段继续保持未知。'],
  };

  if (['freshwater', 'saltwater', 'brackish'].includes(String(water))) {
    value.waterType = water as SpeciesEnvironmentKnowledge['waterType'];
  }
  if (temperature && isFiniteNumber(temperature.min) && isFiniteNumber(temperature.max)) {
    value.temperatureRangeC = { min: temperature.min, max: temperature.max };
  }
  if (ph && isFiniteNumber(ph.min) && isFiniteNumber(ph.max)) {
    value.phRange = { min: ph.min, max: ph.max };
  }

  return value.waterType || value.temperatureRangeC || value.phRange ? { value, provenance } : {};
};

const buildSpace = (
  reviewsByField: Map<PublicReviewedFieldDecision['field'], PublicReviewedFieldDecision>,
): SectionProjection<SpeciesSpaceKnowledge> => {
  const reviews = ['adult_size', 'tank_size']
    .map(field => reviewsByField.get(field as PublicReviewedFieldDecision['field']))
    .filter((review): review is PublicReviewedFieldDecision => Boolean(review));
  if (!reviews.length) return {};

  const adult = reviewsByField.get('adult_size')?.proposedValue as { min?: unknown; max?: unknown } | undefined;
  const tank = reviewsByField.get('tank_size')?.proposedValue as { liters?: unknown; lengthCm?: unknown } | undefined;
  const provenance = sectionProvenance(reviews);
  const value: SpeciesSpaceKnowledge = {
    evidence: evidenceFor(reviews, 'space', provenance),
    spaceNotes: ['体长与最低缸体只来自已审核目录字段；没有来源支持的活动等级、遮蔽物偏好等继续保持未知。'],
  };

  if (adult) {
    const min = isFiniteNumber(adult.min) ? adult.min : undefined;
    const max = isFiniteNumber(adult.max) ? adult.max : undefined;
    if (min !== undefined || max !== undefined) {
      value.adultLengthCm = {
        ...(min !== undefined ? { min } : {}),
        ...(max !== undefined ? { max } : {}),
        measurement: 'unknown',
      };
    }
  }
  if (tank) {
    if (isFiniteNumber(tank.liters) && tank.liters > 0) value.minVolumeLiters = tank.liters;
    if (isFiniteNumber(tank.lengthCm) && tank.lengthCm > 0) value.minTankLengthCm = tank.lengthCm;
  }

  return value.adultLengthCm || value.minVolumeLiters || value.minTankLengthCm ? { value, provenance } : {};
};

const socialModeLabel: Record<string, string> = {
  solitary: '单独活动',
  pair: '成对',
  group: '群体活动',
  colony: '群落',
  variable: '随个体或情境变化',
  unknown: '未知',
};

const buildSocial = (
  reviewsByField: Map<PublicReviewedFieldDecision['field'], PublicReviewedFieldDecision>,
): SectionProjection<SpeciesSocialKnowledge> => {
  const socialReview = reviewsByField.get('social_behavior');
  if (!socialReview || typeof socialReview.proposedValue !== 'object' || socialReview.proposedValue === null) return {};

  const social = socialReview.proposedValue as { mode?: unknown; minimumGroupSize?: unknown };
  const allowedModes = new Set(['solitary', 'pair', 'group', 'colony', 'variable', 'unknown']);
  const mode = allowedModes.has(String(social.mode))
    ? String(social.mode) as SpeciesSocialKnowledge['mode']
    : 'unknown';
  const territorialityReview = reviewsByField.get('territoriality');
  const predationReview = reviewsByField.get('predation');
  const territoriality = territorialityReview?.proposedValue as { traits?: unknown } | undefined;
  const predation = predationReview?.proposedValue as { targets?: unknown } | undefined;
  const territorialTraits = Array.isArray(territoriality?.traits)
    ? territoriality.traits.filter(item => typeof item === 'string')
    : undefined;
  const predationTargets = Array.isArray(predation?.targets)
    ? predation.targets.filter(item => typeof item === 'string')
    : undefined;
  const reviews = [socialReview, territorialityReview, predationReview]
    .filter((review): review is PublicReviewedFieldDecision => Boolean(review));
  const provenance = sectionProvenance([socialReview]);
  const minimumGroupSize = isFiniteNumber(social.minimumGroupSize) && social.minimumGroupSize > 0
    ? Math.trunc(social.minimumGroupSize)
    : undefined;

  const summaryParts = [`已审核社交模式：${socialModeLabel[mode] ?? mode}。`];
  if (territorialTraits) {
    summaryParts.push(territorialTraits.length === 0
      ? '已审核来源未建立持续领地性。'
      : '存在已审核领地/攻击行为标签，但 Species Knowledge 不把标签自动换算成高/中/低严重度。');
  }
  if (predationTargets) {
    summaryParts.push(predationTargets.length === 0
      ? '已审核目录字段未记录一般捕食对象。'
      : '存在已审核捕食对象边界；具体对象与决策严重度继续由 Compatibility 使用原始规则判断。');
  }

  return {
    provenance,
    value: {
      mode,
      ...(minimumGroupSize ? { minimumGroupSize } : {}),
      ...(territorialTraits?.length === 0 ? { territoriality: 'none' as const } : { territoriality: 'unknown' as const }),
      ...(predationTargets?.length === 0 ? { predationRisk: 'none' as const } : { predationRisk: 'unknown' as const }),
      summary: summaryParts.join(' '),
      evidence: evidenceFor(reviews, 'social', provenance),
    },
  };
};

const hasSupportedReviewedEvidence = (evidence?: KnowledgeFieldEvidence) => (
  evidence?.reviewStatus === 'reviewed' && evidence.confidence !== 'unknown'
);

export const applySpeciesKnowledgeCatalogFieldProjection = (
  speciesId: string,
  existing?: SpeciesKnowledgeProfile['knowledge'],
): SpeciesKnowledgeCatalogFieldProjectionResolution => {
  const reviewsByField = latestApprovedByField(speciesId);
  const environment = buildEnvironment(reviewsByField);
  const space = buildSpace(reviewsByField);
  const social = buildSocial(reviewsByField);
  const applied = { environment: false, space: false, social: false };
  const provenance: Partial<Record<ProjectionSection, ProjectionProvenance>> = {};
  const knowledge: SpeciesKnowledgeProfile['knowledge'] = { ...(existing || {}) };

  if (environment.value && !hasSupportedReviewedEvidence(existing?.environment?.evidence)) {
    knowledge.environment = environment.value;
    applied.environment = true;
    provenance.environment = environment.provenance;
  }
  if (space.value && !hasSupportedReviewedEvidence(existing?.spaceAndGrowth?.evidence)) {
    knowledge.spaceAndGrowth = space.value;
    applied.space = true;
    provenance.space = space.provenance;
  }
  if (social.value && !hasSupportedReviewedEvidence(existing?.socialBehavior?.evidence)) {
    knowledge.socialBehavior = social.value;
    applied.social = true;
    provenance.social = social.provenance;
  }

  return {
    knowledge: Object.keys(knowledge).length ? knowledge : undefined,
    applied,
    provenance,
  };
};
