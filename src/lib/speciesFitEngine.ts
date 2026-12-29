import type { Aquarium, Fish } from '../types';
import { getLifeType, isSaltwaterSpecies } from '../modules/species/species.service';
import { isAquaticPlantSpecies, isHardscapeSpecies } from './speciesClassification';
import { getReviewedCompatibilityProfileForFish } from '../data/compatibilityEvidence';
import { getReviewedSpeciesKnowledgeForFish } from '../modules/knowledge/speciesKnowledge';
import { speciesProfileFromFish } from '../services/catalog/species-profile.adapter';
import { getPublicApprovedCatalogFieldReviews, getPublicApprovedCatalogGhReview, getPublicLatestReviewedFieldDecision, isPublicReviewedCatalogGhUnknown } from '../data/catalogReviewedPublicProjection';
import { getCompatibilityCoreFieldCoverageRow } from '../services/compatibility/compatibility-field-coverage.service';
import { getCatalogCanonicalIdentity } from '../data/catalogCanonicalIdentity';
import { getCatalogIdentityBoundary } from '../data/catalogIdentityBoundaries';
import { resolveKnowledgeSources } from '../modules/knowledge/knowledgeSources';import { getCanonicalRuntimeFish } from '../data/runtimeRuleContent';
import { getReviewedTemperatureAuthorityResolution } from '../data/reviewedEnvironmentConflictResolutions';
import { parseCleanTankSize } from '../services/aquarium/clean-profile.service';

export type SpeciesFitStatus = 'suitable' | 'adjustable' | 'unsuitable' | 'unknown';

export type SpeciesFitItem = {
  type: string;
  title: string;
  detail: string;
  severity?: 'low' | 'medium' | 'high';
  affectedSpeciesIds?: string[];
};

export type SpeciesFitEvaluation = {
  speciesId: string;
  status: SpeciesFitStatus;
  score: number;
  hardBlocks: SpeciesFitItem[];
  warnings: SpeciesFitItem[];
  confirmations: SpeciesFitItem[];
  matchedItems: SpeciesFitItem[];
  reasonSummary: string;
};

type SpeciesWaterType = 'freshwater' | 'saltwater' | 'brackish' | 'unknown';

const textOf = (species: Fish) => {
  const canonical = getCanonicalRuntimeFish(species) || species;
  // Fit heuristics must only read structured identity/housing fields, never free-form description
  // or diet copy where prey names (e.g. "shrimp") or caution notes can cause false matches.
  return [
    canonical.name,
    canonical.scientificName,
    canonical.category,
    canonical.housingMode,
    canonical.housingReason,
  ].filter(Boolean).join(' ');
};

const identityTextOf = (species: Fish) => {
  const canonical = getCanonicalRuntimeFish(species) || species;
  return [
    canonical.name,
    canonical.scientificName,
    canonical.category,
    canonical.housingMode,
    canonical.housingReason,
  ].filter(Boolean).join(' ');
};

const parseRange = (value?: string) => {
  const matches = value?.match(/(\d+(?:\.\d+)?)/g);
  if (!matches || matches.length === 0) return null;
  const values = matches.map(Number).filter(Number.isFinite);
  if (values.length === 0) return null;
  return { min: Math.min(...values), max: Math.max(...values) };
};

/** Decision-grade GH requires an approved exact species field and real source parity.
 * Legacy SpeciesKnowledge hardness can be displayed as background, not used to
 * score aquarium fit, issue mismatch warnings or authorize stocking. */
const getDecisionGradeGhRange = (species: Fish): { min: number; max: number } | null => {
  if (getCatalogCanonicalIdentity(species.id) || getCatalogIdentityBoundary(species.id)) return null;
  if (isPublicReviewedCatalogGhUnknown(species.id)) return null;
  const approved = getPublicApprovedCatalogGhReview(species.id);
  if (!approved) return null;
  const range = approved.proposedValue as { min: number; max: number };
  if (!Number.isFinite(range.min) || !Number.isFinite(range.max)
    || range.min < 0 || range.max < range.min) return null;
  const citations = resolveKnowledgeSources([...approved.citationIds])
    .filter(source => source.reviewStatus === 'reviewed');
  if (!citations.length || citations.length !== approved.citationIds.length) return null;
  return range;
};

export const getAquariumVolumeLiters = (aquarium?: Aquarium | null) => {
  if (!aquarium?.dimensions) return null;
  const length = Number(aquarium.dimensions.length);
  const width = Number(aquarium.dimensions.width);
  const height = Number(aquarium.dimensions.height);
  if (!Number.isFinite(length) || !Number.isFinite(width) || !Number.isFinite(height) || length <= 0 || width <= 0 || height <= 0) return null;
  return Math.round((length * width * height * 0.85) / 1000);
};

const getAquariumLengthCm = (aquarium?: Aquarium | null) => {
  const length = Number(aquarium?.dimensions?.length);
  return Number.isFinite(length) && length > 0 ? length : null;
};

const getSpeciesMinVolumeLiters = (species: Fish) => {
  species = getCanonicalRuntimeFish(species) || species;
  const cleanLiters = parseCleanTankSize(species.tankSize)?.liters;
  if (cleanLiters !== null && cleanLiters !== undefined) return cleanLiters;
  const raw = String(species.tankSize || '').replace(/－/g, '-').replace(/~|～|至|到/g, '-');
  // Extract only values attached to volume units so dimensions like "180×60 cm"
  // inside parentheses are never misread as 60 L.
  const volumeMatches = [...raw.matchAll(/(\d+(?:\.\d+)?)\s*(?:-\s*\d+(?:\.\d+)?\s*)?(?:升|公升|L|l)\b/g)];
  if (volumeMatches.length > 0) {
    return Math.min(...volumeMatches.map(m => Number(m[1])).filter(n => Number.isFinite(n) && n > 0));
  }
  const range = parseRange(species.tankSize);
  return range?.min ?? null;
};

const getSpeciesMinLengthCm = (species: Fish) => {
  species = getCanonicalRuntimeFish(species) || species;
  const explicit = (species as Fish & { minLengthCm?: unknown }).minLengthCm;
  if (typeof explicit === 'number' && Number.isFinite(explicit)) return explicit;
  // Scan only tankSize (not free-form description) so body/shell sizes like
  // "壳高可达约 6 cm" are never mistaken for minimum tank length.
  const text = String(species.tankSize || '');
  const match = text.match(/(\d+(?:\.\d+)?)\s*(?:×\s*\d+(?:\.\d+)?)?\s*(?:cm|厘米|公分)/i);
  return match ? Number(match[1]) : null;
};

// This fit-only adapter consumes the same reviewed Field Authority values as
// the legacy applyApprovedCatalogFieldReviews, without importing private
// Reviewer batches. The fit engine only reads waterType and tank_size facts;
// its science checks, hard blocks and stocking permissions are unchanged.
const finiteCatalogOrNull = (value: unknown): number | null =>
  typeof value === 'number' && Number.isFinite(value) ? value : null;

const applyPublicReviewedCatalogFitFacts = (species: Fish) => {
  let profile = speciesProfileFromFish(species);
  for (const review of getPublicApprovedCatalogFieldReviews(profile.id)) {
    const value = review.proposedValue;
    if (review.field === 'water' && ['freshwater', 'saltwater', 'brackish', 'unknown'].includes(String(value))) {
      profile = { ...profile, waterType: value as typeof profile.waterType };
    }
    if (review.field === 'tank_size' && value && typeof value === 'object') {
      const tank = value as { liters?: unknown; lengthCm?: unknown };
      profile = {
        ...profile,
        minTankLiters: finiteCatalogOrNull(tank.liters),
        minTankLengthCm: finiteCatalogOrNull(tank.lengthCm),
      };
    }
  }
  return profile;
};

const getSpeciesWaterTypes = (species: Fish): SpeciesWaterType[] => {
  species = getCanonicalRuntimeFish(species) || species;
  const reviewedProfile = getReviewedCompatibilityProfileForFish(species);
  if (reviewedProfile?.waterTypes?.length) return [...reviewedProfile.waterTypes];

  const reviewedEnvironment = getReviewedSpeciesKnowledgeForFish(species)?.environment;
  if (reviewedEnvironment?.evidence.reviewStatus === 'reviewed' && reviewedEnvironment.waterTypes?.length) {
    return [...reviewedEnvironment.waterTypes];
  }

  const reviewedWaterType = reviewedProfile?.waterType;
  if (reviewedWaterType) return [reviewedWaterType];

  const catalogWaterType = applyPublicReviewedCatalogFitFacts(species).waterType;
  if (catalogWaterType !== 'unknown') return [catalogWaterType];

  const text = textOf(species);
  if (/汽水|半咸|brackish/i.test(text)) return ['brackish'];
  if (isSaltwaterSpecies(species) || /海水|珊瑚|海葵|水母|蛋白分离|盐度|reef|marine|coral|anemone|jellyfish/i.test(text)) return ['saltwater'];
  if (species.category || /淡水|水草|灯科|鼠鱼|虾|螺|斗鱼|慈鲷|孔雀|金鱼|锦鲤|freshwater/i.test(text)) return ['freshwater'];
  return [];
};

const isSpecialTankSpecies = (species: Fish) => {
  const canonical = getCanonicalRuntimeFish(species) || species;
  // Special-tank identity must come from taxonomic/display identity, not free-form
  // husbandry copy. A stale housingReason once made the freshwater shell-dweller
  // Neolamprologus multifasciatus look like coral/anemone livestock.
  const identity = [
    canonical.name,
    canonical.scientificName,
    canonical.category,
  ].filter(Boolean).join(' ');
  if (/水母|jellyfish|Aurelia|Chrysaora|Phyllorhiza|Cassiopea|Cotylorhiza|Sanderia/i.test(identity)) return 'jellyfish';
  if (/珊瑚|coral|\bSPS\b|\bLPS\b|Zoanthus|Acropora|Euphyllia|Tubastraea/i.test(identity)) return 'coral';
  if (/海葵|anemone|Entacmaea|Stichodactyla|Heteractis/i.test(identity)) return 'anemone';
  return null;
};

const isAnimalSpecies = (species: Fish) => {
  const lifeType = getLifeType(species);
  return lifeType !== 'plant' && lifeType !== 'hardscape' && !isAquaticPlantSpecies(species) && !isHardscapeSpecies(species);
};

const reviewedProfileTargetsSpecies = (predator: Fish, prey: Fish) => {
  const reviewed = getReviewedCompatibilityProfileForFish(predator);
  if (!reviewed) return false;
  if (reviewed.predationTargets.length > 0) {
    if (reviewed.predationTargets.includes(prey.id)) return true;
    if (reviewed.predationTargets.includes('small_fish') && getLifeType(prey) === 'fish' && prey.size === 'Small') return true;
    return false;
  }
  return reviewed.behaviorTraits.includes('predatory') && prey.size === 'Small';
};

export const getCurrentLivestockForAquarium = (aquarium: Aquarium | null | undefined, allSpecies: Fish[]) => (
  (aquarium?.fishes || [])
    .map(item => ({ record: item, species: allSpecies.find(species => species.id === item.fishId) }))
    .filter((item): item is { record: Aquarium['fishes'][number]; species: Fish } => Boolean(item.species) && isAnimalSpecies(item.species))
);

const hasEquipment = (aquarium: Aquarium | null | undefined, keyword: string) => {
  const equipment = aquarium?.equipment;
  if (!equipment) return false;
  const text = `${equipment.filter || ''} ${equipment.heater ? '加热棒 heater' : ''} ${equipment.oxygen ? '氧气 oxygen' : ''} ${equipment.light || ''}`;
  return text.toLowerCase().includes(keyword.toLowerCase());
};

const getCompatibilityRisk = (species: Fish, currentLivestock: Array<{ species?: Fish; record?: { quantity?: number } }>): SpeciesFitItem | null => {
  const validLivestock = currentLivestock.filter((item): item is { species: Fish; record?: { quantity?: number } } => (
    Boolean(item?.species?.id) && item.species?.id !== species.id
  ));
  if (validLivestock.length === 0) return null;
  const speciesText = textOf(species);
  const selectedIsSmall = species.size === 'Small';
  const reviewedTargetSocial = getReviewedSpeciesKnowledgeForFish(species)?.socialBehavior;
  const selectedIsFinNipVulnerable = reviewedTargetSocial?.evidence.reviewStatus === 'reviewed'
    ? reviewedTargetSocial.finNipVulnerability === 'medium'
      || reviewedTargetSocial.finNipVulnerability === 'high'
      || reviewedTargetSocial.swimmingPace === 'slow'
    : /长鳍|蝶尾|神仙|斗鱼|孔雀/i.test(speciesText);
  const predator = validLivestock.find(item => {
    const reviewed = getReviewedCompatibilityProfileForFish(item.species);
    if (reviewed) return reviewedProfileTargetsSpecies(item.species, species);
    const canonicalPredator = getCanonicalRuntimeFish(item.species) || item.species;
    const predatorIdentity = `${canonicalPredator.name} ${canonicalPredator.scientificName || ''} ${canonicalPredator.category}`;
    return selectedIsSmall && /掠食鱼|肉食鱼|龙鱼|雷龙|地图(?:鱼)?|雀鳝|魟|鳗/i.test(predatorIdentity);
  });
  if (predator) {
    return {
      type: 'predation_risk',
      title: '存在捕食或吞食风险',
      detail: `当前鱼缸已有 ${predator.species.name}，不建议再加入体型明显更小的 ${species.name}。`,
      severity: 'high',
      affectedSpeciesIds: [predator.species.id, species.id],
    };
  }

  const nipper = validLivestock.find(item => {
    const reviewed = getReviewedCompatibilityProfileForFish(item.species);
    return reviewed ? reviewed.behaviorTraits.includes('fin_nipping') : /虎皮|黑裙|红十字|彩裙|玫瑰鲫|啄鳍|追咬/i.test(textOf(item.species));
  });
  if (nipper && selectedIsFinNipVulnerable) {
    return {
      type: 'fin_nipping_risk',
      title: '长鳍被啄咬风险',
      detail: `当前鱼缸已有 ${nipper.species.name}，长鳍或慢游鱼可能被追咬。`,
      severity: 'medium',
      affectedSpeciesIds: [nipper.species.id, species.id],
    };
  }

  const territorial = validLivestock.find(item => {
    const canonical = getCanonicalRuntimeFish(item.species) || item.species;
    return canonical.temperament === 'Territorial' || canonical.housingMode === '建议单养';
  });
  const canonicalSpecies = getCanonicalRuntimeFish(species) || species;
  if (territorial && (canonicalSpecies.temperament === 'Territorial' || canonicalSpecies.housingMode === '建议单养')) {
    return {
      type: 'territorial_conflict',
      title: '领地冲突风险',
      detail: `当前已有 ${territorial.species.name}，不建议再加入强领地或建议单养物种。`,
      severity: 'high',
      affectedSpeciesIds: [territorial.species.id, species.id],
    };
  }

  return null;
};

export const evaluateSpeciesForAquarium = (
  species: Fish,
  aquarium: Aquarium | null | undefined,
  currentLivestock: Array<{ species: Fish; record?: { quantity?: number } }> = [],
): SpeciesFitEvaluation => {
  const hardBlocks: SpeciesFitItem[] = [];
  const warnings: SpeciesFitItem[] = [];
  const confirmations: SpeciesFitItem[] = [];
  const matchedItems: SpeciesFitItem[] = [];
  let score = 40;
  const otherLivestock = currentLivestock.filter(item => item.species?.id !== species.id);

  if (!aquarium) {
    return {
      speciesId: species.id,
      status: 'unknown',
      score: 0,
      hardBlocks: [],
      warnings: [],
      confirmations: [{ type: 'missing_aquarium', title: '缺少当前鱼缸', detail: '请先选择一个鱼缸，再判断适配。' }],
      matchedItems: [],
      reasonSummary: '缺少当前鱼缸，无法判断。',
    };
  }

  const speciesWaterTypes = getSpeciesWaterTypes(species);
  const aquariumWaterType: SpeciesWaterType = aquarium.waterType === 'Saltwater'
    ? 'saltwater'
    : aquarium.waterType === 'Freshwater'
      ? 'freshwater'
      : 'unknown';
  const specialTankType = isSpecialTankSpecies(species);
  const lifeType = getLifeType(species);
  const missingCoreSpeciesData = !species.category || !species.waterTemperature || !species.tankSize;

  if (aquariumWaterType === 'unknown') {
    confirmations.push({ type: 'missing_water_type', title: '需要确认水体类型', detail: '当前鱼缸尚未记录淡水或海水类型，不能据此判断物种是否适配。', severity: 'medium' });
  } else if (speciesWaterTypes.length === 0) {
    confirmations.push({ type: 'unknown_water_type', title: '物种水体资料不足', detail: '该物种缺少可靠水体类型，不应默认判断为适合。' });
  } else if (!speciesWaterTypes.includes(aquariumWaterType)) {
    hardBlocks.push({
      type: 'water_type_mismatch',
      title: '水体类型不匹配',
      detail: aquariumWaterType === 'freshwater'
        ? '当前是淡水鱼缸，该物种的已审核水体类型不包含淡水。'
        : '当前是海水鱼缸，该物种的已审核水体类型不包含海水。',
      severity: 'high',
    });
  } else {
    matchedItems.push({
      type: 'water_type',
      title: '水体类型匹配',
      detail: speciesWaterTypes.length > 1
        ? '当前鱼缸水体属于该物种已审核的可适应水体范围。'
        : aquariumWaterType === 'saltwater'
          ? '当前为海水鱼缸。'
          : '当前为淡水鱼缸。',
    });
    score += 24;
  }

  if (specialTankType === 'jellyfish') {
    hardBlocks.push({ type: 'special_tank_required', title: '需要水母专用缸', detail: '水母需要圆形缸体和柔和循环水流，普通鱼缸不应推荐。', severity: 'high' });
  } else if ((specialTankType === 'coral' || specialTankType === 'anemone') && aquariumWaterType !== 'saltwater' && aquariumWaterType !== 'unknown') {
    hardBlocks.push({ type: 'special_tank_required', title: '需要海水特殊缸体', detail: '珊瑚和海葵需要稳定盐度、光照和水流条件。', severity: 'high' });
  } else if ((specialTankType === 'coral' || specialTankType === 'anemone') && aquarium.equipment?.light !== '海水灯') {
    warnings.push({ type: 'special_light_required', title: '需要确认海水灯光', detail: '珊瑚或海葵通常需要海水灯和稳定水流，当前设备未完整确认。', severity: 'medium' });
    score -= 18;
  }

  const reviewedKnowledge = getReviewedSpeciesKnowledgeForFish(species);
  const reviewedEnvironment = reviewedKnowledge?.environment?.evidence.reviewStatus === 'reviewed'
    ? reviewedKnowledge.environment
    : undefined;
  const reviewedSpace = reviewedKnowledge?.spaceAndGrowth?.evidence.reviewStatus === 'reviewed'
    ? reviewedKnowledge.spaceAndGrowth
    : undefined;
  const reviewedSocial = reviewedKnowledge?.socialBehavior?.evidence.reviewStatus === 'reviewed'
    ? reviewedKnowledge.socialBehavior
    : undefined;

  const catalogProfile = applyPublicReviewedCatalogFitFacts(species);

  const volumeLiters = getAquariumVolumeLiters(aquarium);
  const minVolume = reviewedSpace?.minVolumeLiters ?? catalogProfile.minTankLiters ?? getSpeciesMinVolumeLiters(species);
  if (!volumeLiters || !minVolume) {
    confirmations.push({ type: 'missing_volume', title: '需要确认水体容量', detail: '当前鱼缸或物种缺少可靠容量数据。' });
    score -= 8;
  } else if (volumeLiters < minVolume * 0.8) {
    // Keep volume shortfall aligned with canonical-result.adapter.ts: warn clearly
    // about long-term space/maintenance load instead of hard-blocking alone.
    warnings.push({ type: 'volume_too_small', title: '水体明显偏小', detail: `按 85% 有效水体估算约 ${volumeLiters}L，明显低于该物种参考 ${minVolume}L，建议评估升级空间。`, severity: 'medium' });
    score -= 24;
  } else if (volumeLiters < minVolume) {
    warnings.push({ type: 'volume_needs_adjustment', title: '水体略小', detail: `按 85% 有效水体估算约 ${volumeLiters}L，略低于参考 ${minVolume}L。`, severity: 'medium' });
    score -= 16;
  } else {
    matchedItems.push({ type: 'volume', title: '水体容量匹配', detail: `按 85% 有效水体估算约 ${volumeLiters}L，满足参考 ${minVolume}L。` });
    score += 16;
  }

  const aquariumLength = getAquariumLengthCm(aquarium);
  const minLength = reviewedSpace?.minTankLengthCm ?? catalogProfile.minTankLengthCm ?? getSpeciesMinLengthCm(species);
  if (minLength && aquariumLength === null) {
    // Missing measurements are NOT evidence of a short tank. The canonical
    // decision engine must decide whether the absent input is blocking;
    // this fit summary only reports that a measurement is still needed.
    confirmations.push({ type: 'missing_length', title: '待确认鱼缸长度', detail: `该物种的参考最低缸长为 ${minLength}cm，但当前尚未记录缸长，无法判定是否满足。` });
    score -= 8;
  } else if (minLength && aquariumLength !== null && aquariumLength < minLength) {
    warnings.push({ type: 'length_too_short', title: '鱼缸长度不足', detail: `该物种建议至少 ${minLength}cm 缸长，当前实际记录约 ${aquariumLength}cm，低于参考要求。`, severity: 'medium' });
    score -= 12;
  } else if (minLength && aquariumLength !== null) {
    matchedItems.push({ type: 'length', title: '鱼缸长度匹配', detail: `当前缸长约 ${aquariumLength}cm。` });
    score += 6;
  }

  const catalogTempRange = catalogProfile.waterTemperatureMinC != null && catalogProfile.waterTemperatureMaxC != null
    ? { min: catalogProfile.waterTemperatureMinC, max: catalogProfile.waterTemperatureMaxC }
    : null;
  const tempRange = reviewedEnvironment?.temperatureRangeC ?? catalogTempRange ?? parseRange(species.waterTemperature);
  const temperatureResolution = getReviewedTemperatureAuthorityResolution(species.id);
  const contextualTempRange = temperatureResolution?.contextualRangeC;
  const currentTemp = aquarium.targetTemperature ? Number(aquarium.targetTemperature) : null;
  if (!tempRange || !currentTemp || !Number.isFinite(currentTemp)) {
    confirmations.push({ type: 'missing_temperature', title: '需要确认温度', detail: '当前鱼缸或物种缺少可靠温度数据。' });
    score -= 8;
  } else if (currentTemp < tempRange.min || currentTemp > tempRange.max) {
    const withinReviewedContext = Boolean(contextualTempRange && currentTemp >= contextualTempRange.min && currentTemp <= contextualTempRange.max);
    if (withinReviewedContext) {
      warnings.push({ type: 'temperature_contextual_caution', title: '温度超出核心区间', detail: `当前 ${currentTemp}℃ 超出核心审核区间 ${tempRange.min}-${tempRange.max}℃，但仍在已审核的较宽养护区间 ${contextualTempRange!.min}-${contextualTempRange!.max}℃ 内；按谨慎条件处理，不作为硬性不匹配。`, severity: 'medium' });
      score -= 10;
    } else if (contextualTempRange) {
      hardBlocks.push({ type: 'temperature_mismatch', title: '温度明显不匹配', detail: `当前 ${currentTemp}℃，已超出核心区间 ${tempRange.min}-${tempRange.max}℃ 和已审核上下文区间 ${contextualTempRange.min}-${contextualTempRange.max}℃。`, severity: 'high' });
    } else {
      const delta = currentTemp < tempRange.min ? tempRange.min - currentTemp : currentTemp - tempRange.max;
      if (delta <= 1) {
        warnings.push({ type: 'temperature_adjustable', title: '温度轻微偏差', detail: `当前 ${currentTemp}℃，需求 ${tempRange.min}-${tempRange.max}℃。`, severity: 'low' });
        score -= 8;
      } else {
        hardBlocks.push({ type: 'temperature_mismatch', title: '温度明显不匹配', detail: `当前 ${currentTemp}℃，需求 ${tempRange.min}-${tempRange.max}℃。`, severity: 'high' });
      }
    }
  } else {
    matchedItems.push({ type: 'temperature', title: '温度匹配', detail: `当前 ${currentTemp}℃，需求 ${tempRange.min}-${tempRange.max}℃。` });
    score += 14;
  }

  const catalogPhRange = catalogProfile.phMin != null && catalogProfile.phMax != null
    ? { min: catalogProfile.phMin, max: catalogProfile.phMax }
    : null;
  // The exact Field Authority source applies only to an independently
  // identified species and a reviewed, source-matched pH cell. Keep older
  // SpeciesKnowledge if it was approved after a historical public UNKNOWN.
  const phCoverage = getCompatibilityCoreFieldCoverageRow(species);
  const latestPhReview = getPublicLatestReviewedFieldDecision(species.id, 'ph');
  const proposedPh = latestPhReview?.proposedValue as { min?: unknown; max?: unknown } | null;
  const phIdentityHeld = phCoverage.identityReadiness === 'unreviewed_new_object'
    || phCoverage.identityReadiness === 'unresolved_identity'
    || Boolean(getCatalogCanonicalIdentity(species.id))
    || Boolean(getCatalogIdentityBoundary(species.id));
  const unknownPhOverridesLegacy = latestPhReview?.resolution === 'unknown'
    && (!latestPhReview.reviewedAt || !reviewedEnvironment?.evidence.reviewedAt
      || Date.parse(latestPhReview.reviewedAt) >= Date.parse(reviewedEnvironment.evidence.reviewedAt));
  const reviewedCatalogPh = phCoverage.identityReadiness === 'reviewed_direct_identity'
    && !phIdentityHeld && phCoverage.fields.ph.disposition === 'ready'
    && phCoverage.fields.ph.status === 'reviewed_supported'
    && phCoverage.fields.ph.authoritySource === 'catalog_field_review'
    && latestPhReview?.resolution === 'supported' && latestPhReview.provenance === 'direct'
    && latestPhReview.citationIds.length > 0
    && latestPhReview.citationIds.every(id => phCoverage.fields.ph.evidenceIds.includes(id))
    && typeof proposedPh?.min === 'number' && typeof proposedPh.max === 'number'
    && Number.isFinite(proposedPh.min) && Number.isFinite(proposedPh.max)
    && proposedPh.min <= proposedPh.max
    ? { min: proposedPh.min, max: proposedPh.max } : null;
  const phRange = phIdentityHeld || unknownPhOverridesLegacy ? null
    : reviewedCatalogPh ?? reviewedEnvironment?.phRange ?? catalogPhRange ?? parseRange(species.phLevel);
  const currentPh = aquarium.ph !== undefined && aquarium.ph !== '' && Number.isFinite(Number(aquarium.ph))
    ? Number(aquarium.ph)
    : null;
  const identityText = identityTextOf(species);
  const phSensitive = Boolean(phRange && (phRange.max - phRange.min <= 1.5 || species.difficulty === 'Hard' || /水晶虾|苏虾|虾|短鲷|七彩|珊瑚|海葵|水母/i.test(identityText)));
  if (phRange && currentPh != null) {
    if (currentPh < phRange.min || currentPh > phRange.max) {
      warnings.push({
        type: 'ph_mismatch',
        title: 'pH 超出适宜范围',
        detail: `当前记录 pH ${currentPh}，已审核参考范围为 ${phRange.min}-${phRange.max}；先复测确认稳定值，不要按一次测量结果大幅调水。`,
        severity: 'medium',
      });
      score -= 8;
    } else {
      matchedItems.push({ type: 'ph', title: 'pH 在适宜范围内', detail: `当前记录 pH ${currentPh}，已审核参考范围为 ${phRange.min}-${phRange.max}。` });
      score += 5;
    }
  } else if (phSensitive && phRange) {
    confirmations.push({
      type: 'missing_ph',
      title: '敏感物种建议实测 pH',
      detail: `当前鱼缸尚未记录稳定 pH；该物种已审核参考范围为 ${phRange.min}-${phRange.max}。记录实测值后可用于适配复核。`,
      severity: 'low',
    });
    score -= 2;
  }

  const hardnessRange = getDecisionGradeGhRange(species);  const currentHardnessDgh = aquarium.hardnessDgh !== undefined && aquarium.hardnessDgh !== '' && Number.isFinite(Number(aquarium.hardnessDgh))
    ? Number(aquarium.hardnessDgh)
    : null;
  const hardnessSensitive = /虾|螺|珊瑚|海葵|水母|苏拉威西|水晶/i.test(identityText);
  if (hardnessRange && currentHardnessDgh != null) {
    if (currentHardnessDgh < hardnessRange.min || currentHardnessDgh > hardnessRange.max) {
      warnings.push({
        type: 'hardness_mismatch',
        title: 'GH 超出已审核范围',
        detail: `当前记录 GH ${currentHardnessDgh} dGH，已审核参考范围为 ${hardnessRange.min}-${hardnessRange.max} dGH。`,
        severity: 'medium',
      });
      score -= 6;
    } else {
      matchedItems.push({ type: 'hardness', title: 'GH 在已审核范围内', detail: `当前记录 GH ${currentHardnessDgh} dGH，参考范围为 ${hardnessRange.min}-${hardnessRange.max} dGH。` });
      score += 4;
    }
  } else if (hardnessSensitive && currentHardnessDgh == null) {
    confirmations.push({
      type: 'missing_hardness',
      title: '敏感物种建议实测 GH',
      detail: '该物种对硬度或矿物质较敏感；可用滴定或可靠试剂实测 GH。记录后仅在存在已审核范围时参与适配复核，未填写不会单独阻断混养结论。',
      severity: 'low',
    });
    score -= 2;
  }

  if (!aquarium.equipment?.filter || aquarium.equipment.filter === '无') {
    confirmations.push({ type: 'missing_filter', title: '需要确认过滤', detail: '当前未确认稳定过滤设备。' });
    score -= 8;
  } else {
    matchedItems.push({ type: 'filter', title: '过滤已配置', detail: `当前过滤：${aquarium.equipment.filter}。` });
    score += 7;
  }
  const needsHeater = tempRange ? tempRange.min >= 20 : false;
  if (needsHeater && aquarium.equipment?.heater === false) {
    warnings.push({ type: 'heater_needed', title: '需要加热设备', detail: '该物种需要较稳定的热带水温，建议配置加热棒。', severity: 'medium' });
    score -= 12;
  } else if (needsHeater && aquarium.equipment?.heater === undefined) {
    confirmations.push({ type: 'missing_heater', title: '需要确认加热', detail: '当前未确认是否有加热设备。' });
    score -= 5;
  }
  if (/高氧|强氧|溪流|吸鳅|虾虎/i.test(textOf(species)) && !aquarium.equipment?.oxygen) {
    warnings.push({ type: 'oxygen_needed', title: '可能需要增氧', detail: '该物种可能更适合高溶氧环境，建议确认打氧或水流。', severity: 'low' });
    score -= 7;
  }
  if (/CO2|强光|水草泥/i.test(textOf(species)) && lifeType === 'plant' && !hasEquipment(aquarium, '水草灯')) {
    warnings.push({ type: 'plant_equipment_needed', title: '水草设备需确认', detail: '该水草可能需要较强光照或 CO2，当前设备未完全确认。', severity: 'low' });
    score -= 7;
  }

  const compatibilityRisk = getCompatibilityRisk(species, otherLivestock);
  if (compatibilityRisk?.severity === 'high') {
    hardBlocks.push(compatibilityRisk);
  } else if (compatibilityRisk) {
    warnings.push(compatibilityRisk);
    score -= 18;
  } else if (otherLivestock.length === 0) {
    matchedItems.push({ type: 'empty_tank', title: '暂无混养冲突', detail: '当前鱼缸没有活体生物，不触发混养冲突。' });
    score += 8;
  } else {
    matchedItems.push({ type: 'compatibility', title: '未发现明确混养冲突', detail: '已有活体中未发现明确捕食、吞食或强领地冲突。' });
    score += 8;
  }

  if (species.difficulty === 'Easy') score += 8;
  if (species.difficulty === 'Hard') {
    warnings.push({ type: 'hard_species', title: '养护难度较高', detail: '该物种对经验和稳定性要求更高。', severity: 'low' });
    score -= 10;
  }
  if (species.temperament === 'Peaceful') score += 5;
  const reviewedHousing = getReviewedCompatibilityProfileForFish(species);
  const canonicalSpecies = getCanonicalRuntimeFish(species) || species;
  const solitaryRequired = reviewedSocial?.mode === 'solitary'
    || (reviewedHousing
      ? reviewedHousing.behaviorTraits.includes('solitary_required')
      : canonicalSpecies.housingMode === '建议单养');
  if (solitaryRequired && otherLivestock.length > 0) {
    warnings.push({ type: 'single_housing', title: '更适合单养', detail: '该物种更适合单独规划缸位。', severity: 'medium' });
    score -= 15;
  }

  const status: SpeciesFitStatus = hardBlocks.length > 0
    ? 'unsuitable'
    : matchedItems.length === 0 || speciesWaterTypes.length === 0 || missingCoreSpeciesData
      ? 'unknown'
      : warnings.length > 0 || confirmations.length > 0
        ? 'adjustable'
        : 'suitable';

  const reasonSummary = status === 'suitable'
    ? '已通过水质、温度、空间、设备和混养基础条件筛选。'
    : status === 'adjustable'
      ? [...warnings, ...confirmations][0]?.detail || '基础条件接近匹配，但需要补充确认。'
      : status === 'unsuitable'
        ? hardBlocks[0]?.detail || '存在硬性不匹配。'
        : confirmations[0]?.detail || '信息不足，无法可靠判断。';

  return {
    speciesId: species.id,
    status,
    score: Math.max(0, Math.min(100, Math.round(score))),
    hardBlocks,
    warnings,
    confirmations,
    matchedItems,
    reasonSummary,
  };
};

export const getSuitableSpeciesForCurrentTank = (
  currentAquarium: Aquarium | null | undefined,
  allSpecies: Fish[],
  currentLivestock: Array<{ species: Fish; record?: { quantity?: number } }> = getCurrentLivestockForAquarium(currentAquarium, allSpecies),
) => (
  allSpecies
    .map(species => ({
      species,
      evaluation: evaluateSpeciesForAquarium(species, currentAquarium, currentLivestock),
    }))
    .filter(item => item.evaluation.status === 'suitable')
    .sort((a, b) => b.evaluation.score - a.evaluation.score || a.species.name.localeCompare(b.species.name, 'zh-Hans-CN'))
);
