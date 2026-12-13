import type { Fish } from '../../types';
import { getCompatibilityCoreFieldCoverageRow } from './compatibility-field-coverage.service';
import { getReviewedSpeciesKnowledgeForFish } from '../../modules/knowledge/speciesKnowledge';
import { getRuntimeReviewedFieldAuthority } from '../../data/runtimeCompatibilityRegistry';
import { getPublicApprovedCatalogGhReview, getPublicLatestReviewedFieldDecision, isPublicReviewedCatalogGhUnknown } from '../../data/catalogReviewedPublicProjection';
import { getCatalogCanonicalIdentity } from '../../data/catalogCanonicalIdentity';

// Read-only species facts displayed above the existing compatibility result.
// Not an evaluator; never promotes a source field or authorizes stocking.
export type SpeciesOverviewFact = { value: string; reviewed: boolean };
export type CompatibilitySpeciesOverview = {
  speciesId: string;
  identityHeld: boolean;
  temperature: SpeciesOverviewFact;
  ph: SpeciesOverviewFact;
  gh: SpeciesOverviewFact;
  environment: SpeciesOverviewFact;
  /** Other reviewed water-body occurrence, not an aquarium salinity prescription. */
  environmentNote?: string;
  temperament: SpeciesOverviewFact;
  space: SpeciesOverviewFact;
  reviewedTank: { minVolumeLiters: number | null; minLengthCm: number | null } | null;
  reviewedRanges: {
    temperature: CompatibilityReviewedRange | null;
    ph: CompatibilityReviewedRange | null;
    gh: CompatibilityReviewedRange | null;
  };
};

const fact = (value: string | undefined, reviewed = false): SpeciesOverviewFact => ({
  value: value?.trim() || '待核验',
  reviewed: reviewed && Boolean(value?.trim()),
});
const range = (bounds?: { min: number; max: number }, unit = '') => (
  bounds && Number.isFinite(bounds.min) && Number.isFinite(bounds.max)
    ? String(bounds.min) + '–' + String(bounds.max) + unit : undefined
);
const waters: Record<string, string> = {
  freshwater: '淡水', brackish: '汽水', saltwater: '海水',
};
const zones: Record<string, string> = {
  surface: '水面', upper: '上层', middle: '中层', bottom: '底层', all: '全水层',
};
const temperaments: Record<Fish['temperament'], string> = {
  Peaceful: '温和', Territorial: '有领地意识', Aggressive: '具攻击性',
};

export const getCompatibilitySpeciesOverview = (fish: Fish): CompatibilitySpeciesOverview => {
  const coverage = getCompatibilityCoreFieldCoverageRow(fish);
  const knowledge = getReviewedSpeciesKnowledgeForFish(fish);
  const environment = knowledge?.environment;
  const social = knowledge?.socialBehavior;
  const space = knowledge?.spaceAndGrowth;
  // Never inherit a base species' facts for unresolved hybrid/variant identities.
  const identityHeld = coverage.identityReadiness === 'unresolved_identity'
    || coverage.fields.water.status === 'missing_identity_or_domain';
  // The existing runtime Registry accepts only complete, source-cited and
  // independently reviewed partial fields; it never turns them into profiles.
  // An unresolved identity is not allowed to inherit even a reviewed field.
  const partial = identityHeld ? undefined : getRuntimeReviewedFieldAuthority(fish.id);
  const partialReady = (field: 'water' | 'temperature' | 'ph' | 'tank_size') => Boolean(
    partial?.approvedFields.includes(field)
    && partial.fact.compatibilityFactDispositions?.[field] === 'ready'
    && partial.fact.compatibilityReviewedFacts?.includes(field)
    && partial.fieldCitations[field]?.length
    && partial.fieldCitations[field]?.every(source => source.reviewStatus === 'reviewed'),
  );
  const partialRange = (field: 'temperature' | 'ph', min?: number | null, max?: number | null) => (
    partialReady(field) && min != null && max != null ? reviewedRange({ min, max }) : null
  );
  const envReviewed = !identityHeld && environment?.evidence.reviewStatus === 'reviewed';
  const spaceReviewed = !identityHeld && space?.evidence.reviewStatus === 'reviewed';
  const socialReviewed = !identityHeld && social?.evidence.reviewStatus === 'reviewed'
    && coverage.fields.social_behavior.status === 'reviewed_supported';
  const ready = (field: 'water' | 'temperature' | 'ph' | 'tank_size') =>
    !identityHeld && coverage.fields[field].status === 'reviewed_supported';

  const waterTypes = envReviewed && ready('water')
    ? (environment?.waterTypes?.length
      ? environment.waterTypes
      : environment?.waterType && environment.waterType !== 'unknown'
        ? [environment.waterType] : [])
    : [];
  // Freshwater + brackish is reviewed occurrence, not a recommendation to
  // salt a family aquarium. Keep the secondary record visible as context,
  // without presenting both as equivalent everyday care requirements.
  const hasReviewedFreshAndBrackish = waterTypes.includes('freshwater') && waterTypes.includes('brackish');
  const reviewedWater = hasReviewedFreshAndBrackish
    ? '淡水'
    : waterTypes.map(type => waters[type]).filter(Boolean).join(' / ');
  const water = reviewedWater || (!identityHeld && fish.waterType ? waters[fish.waterType] : undefined);
  const environmentNote = hasReviewedFreshAndBrackish
    ? '另有汽水环境记录，不代表家庭饲养需要加盐'
    : undefined;
  const reviewedZone = spaceReviewed && space?.swimmingZone && space.swimmingZone !== 'unknown'
    ? zones[space.swimmingZone]
    : socialReviewed && social?.swimmingZoneEvidence?.reviewStatus === 'reviewed'
      && social.swimmingZone && social.swimmingZone !== 'unknown'
      ? zones[social.swimmingZone] : undefined;

  let socialLabel: string | undefined;
  if (socialReviewed) {
    if (social?.territoriality === 'high') socialLabel = '领地性强';
    else if (social?.territoriality === 'medium') socialLabel = '有领地意识';
    else {
      const groupLabel = social?.mode === 'school' ? '群游'
        : social?.mode === 'shoal' || social?.mode === 'group' ? '结群'
        : social?.mode === 'solitary' ? '偏独居'
        : social?.mode === 'pair' ? '成对' : undefined;
      socialLabel = [temperaments[fish.temperament], groupLabel].filter(Boolean).join(' · ');
    }
  }
  // Some legacy SpeciesKnowledge records are reviewed at the section level
  // but do not include each field in that section. Use the ORIGINAL verified
  // public Field Authority snapshot only for such missing exact-object ranges.
  // Never infer a variant's care from its canonical parent, or use a draft.
  // A later reviewed UNKNOWN must not revive an older supported value.
  const exactCatalogRange = (field: 'temperature' | 'ph') => {
    if (!ready(field) || getCatalogCanonicalIdentity(fish.id)) return null;
    if (field === 'ph' && coverage.fields.ph.authoritySource !== 'catalog_field_review') return null;
    const decision = getPublicLatestReviewedFieldDecision(fish.id, field);
    if (decision?.resolution !== 'supported' || decision.provenance !== 'direct') return null;
    const candidate = decision.proposedValue as { min?: unknown; max?: unknown } | null;
    return candidate && typeof candidate.min === 'number' && typeof candidate.max === 'number'
      ? reviewedRange({ min: candidate.min, max: candidate.max }) : null;
  };
  const temperatureBounds = (envReviewed && ready('temperature')
    ? reviewedRange(environment?.temperatureRangeC) : null)
    ?? exactCatalogRange('temperature')
    ?? partialRange('temperature', partial?.fact.temperatureMinC, partial?.fact.temperatureMaxC);
  // A reviewed exact-taxon Field Authority pH supersedes older section-level
  // SpeciesKnowledge; an identity-held fish must not inherit a decision range.
  const latestPhReview = getPublicLatestReviewedFieldDecision(fish.id, 'ph');
  const phIdentityHeld = identityHeld || coverage.identityReadiness === 'unreviewed_new_object'
    || Boolean(getCatalogCanonicalIdentity(fish.id));
  // Historical public UNKNOWN (e.g. 2026-08-31) cannot cancel a later
  // independently reviewed SpeciesKnowledge range (e.g. 2026-09-22).
  const unknownPhOverridesLegacy = latestPhReview?.resolution === 'unknown'
    && (!latestPhReview.reviewedAt || !environment?.evidence.reviewedAt
      || Date.parse(latestPhReview.reviewedAt) >= Date.parse(environment.evidence.reviewedAt));
  const phBounds = phIdentityHeld || unknownPhOverridesLegacy ? null
    : exactCatalogRange('ph')
      ?? (envReviewed && ready('ph') ? reviewedRange(environment?.phRange) : null)
      ?? partialRange('ph', partial?.fact.phMin, partial?.fact.phMax);
  // GH is an optional exact-taxon Field Authority fact, not a family-level
  // inheritance. Drafts and identity-held commercial variants remain inert.
  const ghReview = !identityHeld && !getCatalogCanonicalIdentity(fish.id)
    ? getPublicApprovedCatalogGhReview(fish.id) : null;
  const ghReviewValue = ghReview?.proposedValue as { min: number; max: number } | undefined;
  const ghBounds = isPublicReviewedCatalogGhUnknown(fish.id) ? null
    : (ghReviewValue ? reviewedRange(ghReviewValue) : null)
      ?? (envReviewed && ready('water') ? reviewedRange(environment?.hardnessDgh) : null);
  const reviewedTemperature = temperatureBounds
    ? range(temperatureBounds, '°C') : undefined;
  const reviewedPh = phBounds ? range(phBounds) : undefined;
  const reviewedGh = ghBounds ? range(ghBounds, ' dGH') : undefined;
  const staticTankReady = spaceReviewed && ready('tank_size');
  const partialTankReady = partialReady('tank_size');
  const minVolumeLiters = staticTankReady && space?.minVolumeLiters
    ? space.minVolumeLiters
    : partialTankReady && partial?.fact.minTankLiters && partial.fact.minTankLiters > 0
      ? partial.fact.minTankLiters : null;
  const minLengthCm = staticTankReady && space?.minTankLengthCm
    ? space.minTankLengthCm
    : partialTankReady && partial?.fact.minTankLengthCm && partial.fact.minTankLengthCm > 0
      ? partial.fact.minTankLengthCm : null;
  const reviewedTank = minVolumeLiters || minLengthCm ? { minVolumeLiters, minLengthCm } : null;
  // Some independently reviewed schooling species have a tank LENGTH
  // minimum but no reviewed volume; do not silently display unreviewed
  // legacy litres or convert a verified 90 cm swimming length into litres.
  const reviewedSpace = minVolumeLiters ? '≥' + String(minVolumeLiters) + 'L'
    : minLengthCm ? '≥' + String(minLengthCm) + 'cm 缸长' : undefined;

  return {
    speciesId: fish.id,
    identityHeld,
    reviewedTank,
    temperature: reviewedTemperature ? fact(reviewedTemperature, true) : fact(fish.waterTemperature),
    reviewedRanges: {
      temperature: temperatureBounds,
      ph: phBounds,
      gh: ghBounds,
    },
    ph: reviewedPh ? fact(reviewedPh, true) : fact(phIdentityHeld || unknownPhOverridesLegacy ? undefined : fish.phLevel),
    gh: fact(reviewedGh, Boolean(reviewedGh)),
    environment: fact([water, reviewedZone].filter(Boolean).join(' · '),
      Boolean(reviewedWater) && (!reviewedZone || Boolean(spaceReviewed || social?.swimmingZoneEvidence?.reviewStatus === 'reviewed'))),
    environmentNote,
    temperament: socialLabel ? fact(socialLabel, true) : fact(temperaments[fish.temperament]),
    space: reviewedSpace ? fact(reviewedSpace, true) : fact(fish.tankSize),
  };
};

// Presentation-only overlap. Never feed this back into compatibility rules or stocking approval.
export type CompatibilityReviewedRange = { min: number; max: number };
export type CompatibilitySharedWaterCondition = {
  key: 'temperature' | 'ph' | 'gh';
  label: string;
  status: 'shared_range' | 'boundary_only' | 'no_overlap' | 'not_reviewed';
  display: string;
};
const reviewedRange = (value?: { min: number; max: number }): CompatibilityReviewedRange | null => (
  value && Number.isFinite(value.min) && Number.isFinite(value.max) && value.min <= value.max
    ? { min: value.min, max: value.max }
    : null
);
const rangeValue = (value: number, key: CompatibilitySharedWaterCondition['key']) =>
  key === 'ph' ? value.toFixed(1) : String(value);

export const getCompatibilitySharedWaterConditions = (
  overviews: readonly CompatibilitySpeciesOverview[],
): CompatibilitySharedWaterCondition[] => {
  if (overviews.length < 2) return [];
  return ([
    { key: 'temperature' as const, label: '水温', unit: '°C' },
    { key: 'ph' as const, label: 'pH', unit: '' },
    { key: 'gh' as const, label: 'GH', unit: ' dGH' },
  ]).map(({ key, label, unit }) => {
    const ranges = overviews.map(item => item.reviewedRanges[key]);
    const approved = ranges.filter((value): value is CompatibilityReviewedRange => value !== null);
    const allApproved = approved.length === ranges.length;
    // Missing an unreviewed fourth species must never hide a proven conflict
    // between two or more reviewed members already in the selected group.
    if (approved.length >= 2) {
      const reviewedMin = Math.max(...approved.map(item => item.min));
      const reviewedMax = Math.min(...approved.map(item => item.max));
      if (reviewedMin > reviewedMax) {
        return {
          key, label, status: 'no_overlap' as const,
          display: allApproved ? '无共同范围' : '已审部分冲突',
        };
      }
    }
    if (!allApproved) {
      return { key, label, status: 'not_reviewed' as const, display: '待核验' };
    }
    const min = Math.max(...approved.map(item => item.min));
    const max = Math.min(...approved.map(item => item.max));
    if (Math.abs(min - max) < 1e-9) {
      return {
        key, label, status: 'boundary_only' as const,
        display: '仅 ' + rangeValue(min, key) + ' 相接',
      };
    }
    return {
      key, label, status: 'shared_range' as const,
      display: rangeValue(min, key) + '–' + rangeValue(max, key) + unit,
    };
  });
};
