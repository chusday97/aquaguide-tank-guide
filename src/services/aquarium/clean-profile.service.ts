import type { Aquarium, Fish } from '../../types';
import { runtimeFishData } from '../../data/runtimeContentCatalog';
import { getRuntimeReviewedCompatibilityProfile } from '../../data/runtimeCompatibilityRegistry';
import { getReviewedSpeciesKnowledgeForFish } from '../../modules/knowledge/speciesKnowledge';
import { resolveSpeciesFeedingPresentation } from '../../modules/knowledge/speciesFeedingPresentation';
import { isAquaticPlantSpecies, isHardscapeSpecies } from '../../lib/speciesClassification';

export type CleanWaterLayer = 'top' | 'mid' | 'bottom';

export type CleanFeedingRole =
  | 'bottom_sinking'
  | 'algae_herbivore'
  | 'standard_upper_mid'
  | 'amphibian_reptile'
  | 'non_living';

export type CleanRange = { min: number; max: number };

export type CleanTankSizeInfo = {
  liters: number | null;
  footprintText: string | null;
  text: string;
};

export type CleanSpeciesProfile = {
  id: string;
  name: string;
  hasTemp: boolean;
  tempRange: CleanRange | null;
  tempText: string;
  phRange: CleanRange | null;
  phText: string | null;
  minTankLiters: number | null;
  minTankLengthCm: number | null;
  tankSizeText: string | null;
  adultLengthText: string | null;
  temperamentKey: 'peaceful' | 'territorial' | 'aggressive';
  temperamentLabel: string;
  temperamentDetailLabel: string;
  difficultyKey: 'easy' | 'medium' | 'hard';
  difficultyLabel: string;
  waterLayer: CleanWaterLayer;
  waterLayerLabel: string;
  feedingRole: CleanFeedingRole;
  minimumGroupSize: number | null;
  isTurtle: boolean;
  inheritedFromBaseName?: string;
};

export type CleanTankMetrics = {
  /** Raw glass box volume (L * W * H / 1000). */
  grossLiters: number;
  /** Actual water volume (~85% of gross, accounting for substrate, hardscape & headspace). */
  effectiveLiters: number;
  /** Canonical single display volume used everywhere in the app (= effectiveLiters). */
  displayLiters: number;
  lengthCm: number | null;
  targetTempC: number;
  totalSpeciesCount: number;
  totalResidentCount: number;
};

/** Canonical runtime species list (reflects published overrides when hydrated). */
export function getRuntimeFishList(): Fish[] {
  return runtimeFishData;
}

/** Canonical runtime species lookup by id. */
export function getRuntimeFishById(id: string): Fish | undefined {
  return runtimeFishData.find((item) => item.id === id);
}

const baseSpeciesCache = new Map<string, Fish | null>();

function findBaseSpecies(fish: Fish): Fish | null {
  if (!fish.scientificName || !fish.scientificName.includes(' var.')) return null;
  const cached = baseSpeciesCache.get(fish.id);
  if (cached !== undefined) return cached;

  const baseBinomial = fish.scientificName.split(' var.')[0].trim().toLowerCase();
  const parent =
    runtimeFishData.find(
      (candidate) =>
        candidate.id !== fish.id &&
        candidate.scientificName?.trim().toLowerCase() === baseBinomial
    ) || null;
  baseSpeciesCache.set(fish.id, parent);
  return parent;
}

export function parseCleanTempRange(raw?: string | null): CleanRange | null {
  if (!raw) return null;
  const nums = raw
    .match(/\d+(?:\.\d+)?/g)
    ?.map(Number)
    .filter((n) => Number.isFinite(n) && n >= 4 && n <= 40);
  if (!nums || nums.length === 0) return null;
  if (nums.length === 1) return { min: nums[0], max: nums[0] };
  return { min: Math.min(nums[0], nums[1]), max: Math.max(nums[0], nums[1]) };
}

export function parseCleanPhRange(raw?: string | null): CleanRange | null {
  if (!raw) return null;
  const nums = raw
    .match(/\d+(?:\.\d+)?/g)
    ?.map(Number)
    .filter((n) => Number.isFinite(n) && n >= 3.0 && n <= 10.5);
  if (!nums || nums.length === 0) return null;
  if (nums.length === 1) return { min: nums[0], max: nums[0] };
  return { min: Math.min(nums[0], nums[1]), max: Math.max(nums[0], nums[1]) };
}

export function parseCleanTankSize(raw?: string | null): CleanTankSizeInfo | null {
  if (!raw) return null;
  const text = raw.trim();
  if (!text) return null;

  // Never convert a minimum tank footprint (e.g. 缸底≥60×30cm) into liters.
  const footprint = text.match(/缸底[^；。]*?≥\s*(\d+)\s*[×xX]\s*(\d+)\s*cm/i);
  if (footprint) {
    const label = `缸底≥${footprint[1]}×${footprint[2]}cm`;
    return {
      liters: null,
      footprintText: label,
      text: label,
    };
  }

  const literMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:L\b|升)/i);
  if (literMatch) {
    const liters = Math.round(Number(literMatch[1]));
    if (Number.isFinite(liters) && liters > 0) {
      const isAtLeast = /(?:≥|>=|至少|不低于|以上)/.test(text);
      return {
        liters,
        footprintText: null,
        text: `${isAtLeast ? '≥' : '约'}${liters}L`,
      };
    }
  }

  return { liters: null, footprintText: null, text };
}

export function parseCleanTankLengthCm(raw?: string | null): number | null {
  if (!raw) return null;
  const text = raw.trim();
  if (!text) return null;
  const footprint = text.match(/缸底[^；。]*?≥\s*(\d+)\s*[×xX]\s*(\d+)\s*cm/i);
  if (footprint) {
    const maxDim = Math.max(Number(footprint[1]), Number(footprint[2]));
    return Number.isFinite(maxDim) && maxDim > 0 ? maxDim : null;
  }
  const lengthMatch = text.match(/(?:缸长|长)\s*(?:≥|>=|至少|不低于)?\s*(\d+(?:\.\d+)?)\s*cm/i)
    || text.match(/(\d+(?:\.\d+)?)\s*[×xX]\s*\d+(?:\.\d+)?\s*cm/i);
  if (lengthMatch) {
    const cm = Math.round(Number(lengthMatch[1]));
    return Number.isFinite(cm) && cm > 0 ? cm : null;
  }
  return null;
}

export function formatCleanAdultLength(raw?: string | null): string | null {
  if (!raw) return null;
  const m = raw.match(/(\d+(?:\.\d+)?)(?:\s*[–—\-~～]\s*(\d+(?:\.\d+)?))?\s*cm/i);
  if (!m) return null;
  const fmt = (n: string) => Number(n).toFixed(1).replace(/\.0$/, '');
  return `${fmt(m[1])}${m[2] ? `–${fmt(m[2])}` : ''} cm`;
}

const BENTHIC_IDENTITY_REGEX =
  /龟|turtle|虾|shrimp|螺|snail|蟹|crab|螯虾|鼠鱼|异型|胡子|清道夫|青苔鼠|金苔鼠|吸鳅|爬岩鳅|花鳅|蛇鱼|沙鳅|恐龙鱼|黄颡鱼|底栖|corydoras|ancistrus|otocinclus|pleco|pangio|botia|chromobotia|sewellia|beaufortia|pseudogastromyzon|polypterus|erpetoichthys|hypostomus|pterygoplichthys|gyrinocheilus|crossocheilus|synodontis|loach|neocaridina|caridina|neritina|clithon/i;

const TOP_WATER_IDENTITY_REGEX =
  /龙鱼|红龙|银龙|金龙|星点龙|古代蝴蝶鱼|scleropages|osteoglossum|pantodon|孔雀|guppy|斑马|danio|斗鱼|betta|曼龙|丽丽|gourami|玛丽|molly|剑尾|swordtail|米奇|青鳉|稻田|鳉|白云金丝|燕子美人|马口鱼|tanichthys|pseudomugil|zacco|opsariichthys|epiplatys/i;

const AMPHIBIAN_REPTILE_REGEX =
  /龟|蛙|蝾螈|六角恐龙|axolotl|turtle|frog|newt|ambystoma|cynops|ceratophrys|两栖|爬宠/i;

const ALGAE_HERBIVORE_IDENTITY_REGEX =
  /飞狐|小精灵|胡子|异型|清道夫|青苔鼠|金苔鼠|飞凤|倒吊|角螺|斑马螺|洋葱螺|鲍螺|otocinclus|ancistrus|crossocheilus|gyrinocheilus|semaprochilodus|zebrasoma|paracanthurus|neritina|clithon|vittina/i;

/**
 * Infer water layer strictly from structured feedingLayer and canonical species identity
 * (name, scientificName, category). NEVER scans free-form description text so mid/top fish
 * mentioning "shrimp" as prey are never misclassified as bottom-dwellers.
 */
export function inferCleanWaterLayer(fish: Fish): CleanWaterLayer {
  const nameAndSci = `${fish.name || ''} ${fish.scientificName || ''}`;
  const cat = String(fish.category || '');
  // Top-water identity takes precedence before generic feedingLayer strings
  if (TOP_WATER_IDENTITY_REGEX.test(nameAndSci)) return 'top';
  if (cat === '虾螺蟹' || cat === '龟类' || BENTHIC_IDENTITY_REGEX.test(nameAndSci)) {
    return 'bottom';
  }

  const explicitLayer = String(fish.feedingProfile?.feedingLayer || '').trim().toLowerCase();
  if (/^(?:bottom|底层|底栖|仅底层)$/.test(explicitLayer)) return 'bottom';
  if (/^(?:top|surface|上层|水面|中上层)$/.test(explicitLayer)) return 'top';
  if (/^(?:mid|middle|中层|中下层|中底层|全水层)$/.test(explicitLayer)) return 'mid';

  return 'mid';
}

export function inferCleanFeedingRole(fish: Fish): CleanFeedingRole {
  if (isAquaticPlantSpecies(fish) || isHardscapeSpecies(fish)) return 'non_living';
  const nameAndSci = `${fish.name || ''} ${fish.scientificName || ''}`;
  const cat = String(fish.category || '');
  if (cat === '两栖/爬宠' || cat === '龟类' || AMPHIBIAN_REPTILE_REGEX.test(nameAndSci)) {
    return 'amphibian_reptile';
  }
  if (cat === '珊瑚/海水无脊椎') return 'non_living';

  const feeding = resolveSpeciesFeedingPresentation(fish);
  const isInvert = cat === '虾螺蟹' || /虾|螺|蟹|neocaridina|caridina|neritina|clithon|pomacea|anentome/i.test(nameAndSci);
  if (isInvert && !/恶魔蟹|吸血鬼蟹|geosesarma/i.test(nameAndSci)) {
    return 'bottom_sinking';
  }
  if (BENTHIC_IDENTITY_REGEX.test(nameAndSci) && !TOP_WATER_IDENTITY_REGEX.test(nameAndSci)) {
    return 'bottom_sinking';
  }
  if (
    (feeding?.feedingType && /草食|素食|植食|藻食|herbivor/i.test(feeding.feedingType))
    || ALGAE_HERBIVORE_IDENTITY_REGEX.test(nameAndSci)
  ) {
    return 'algae_herbivore';
  }
  return 'standard_upper_mid';
}

export function resolveCleanMinimumGroupSize(fish: Fish): number | null {
  const own =
    getReviewedSpeciesKnowledgeForFish(fish)?.socialBehavior?.minimumGroupSize
    ?? getRuntimeReviewedCompatibilityProfile(fish.id)?.minimumGroupSize;
  if (Number.isSafeInteger(own) && Number(own) > 1) return Number(own);
  const parent = findBaseSpecies(fish);
  if (parent) {
    const inherited =
      getReviewedSpeciesKnowledgeForFish(parent)?.socialBehavior?.minimumGroupSize
      ?? getRuntimeReviewedCompatibilityProfile(parent.id)?.minimumGroupSize;
    if (Number.isSafeInteger(inherited) && Number(inherited) > 1) return Number(inherited);
  }
  return null;
}

/**
 * Single Source of Truth for displaying any species' key traits across
 * 3D tank overlay, livestock cards, favorites, encyclopedia, and compatibility stage.
 * Automatically falls back to the base species for cultivated variants (e.g. Albino Guppy)
 * so UI never leaks raw English enums ("Peaceful") or inconsistent dash/unit formats.
 */
export function getCleanSpeciesProfile(fish: Fish, isEn = false): CleanSpeciesProfile {
  const parent = findBaseSpecies(fish);

  const tempRange =
    parseCleanTempRange(fish.waterTemperature) ||
    (parent ? parseCleanTempRange(parent.waterTemperature) : null);

  const tempText = tempRange
    ? tempRange.min === tempRange.max
      ? `${tempRange.min}°C`
      : `${tempRange.min}–${tempRange.max}°C`
    : (isEn ? 'Temp TBD' : '常温参考');

  const phRange =
    parseCleanPhRange(fish.phLevel) ||
    (parent ? parseCleanPhRange(parent.phLevel) : null);

  const fmtPh = (n: number) => (Number.isInteger(n) ? n.toFixed(1) : String(n));
  const phText = phRange
    ? phRange.min === phRange.max
      ? `pH ${fmtPh(phRange.min)}`
      : `pH ${fmtPh(phRange.min)}–${fmtPh(phRange.max)}`
    : null;

  const tankInfo =
    parseCleanTankSize(fish.tankSize) ||
    (parent ? parseCleanTankSize(parent.tankSize) : null);

  const adultLengthText =
    formatCleanAdultLength(fish.size) ||
    (parent ? formatCleanAdultLength(parent.size) : null);

  const rawTemp = String(fish.temperament || parent?.temperament || '');
  const isAggressive =
    /aggressive|凶猛|好斗|攻击/i.test(rawTemp) && !/semi|半|领地/i.test(rawTemp);
  const isTerritorial = !isAggressive && /territorial|semi|领地|半攻击/i.test(rawTemp);

  const temperamentKey = isAggressive
    ? 'aggressive'
    : isTerritorial
      ? 'territorial'
      : 'peaceful';

  const temperamentLabel = isEn
    ? temperamentKey === 'aggressive'
      ? 'Aggressive'
      : temperamentKey === 'territorial'
        ? 'Territorial'
        : 'Peaceful'
    : temperamentKey === 'aggressive'
      ? '凶猛'
      : temperamentKey === 'territorial'
        ? '有领地性'
        : '温和';

  const temperamentDetailLabel = isEn
    ? temperamentLabel
    : temperamentKey === 'aggressive'
      ? '具攻击性'
      : temperamentKey === 'territorial'
        ? '领地意识明显'
        : '性格温顺';

  const rawDiff = String(fish.difficulty || parent?.difficulty || 'Easy').toLowerCase();
  const difficultyKey =
    rawDiff.includes('hard') || rawDiff.includes('难')
      ? 'hard'
      : rawDiff.includes('medium') || rawDiff.includes('中')
        ? 'medium'
        : 'easy';

  const difficultyLabel = isEn
    ? difficultyKey === 'hard'
      ? 'Advanced'
      : difficultyKey === 'medium'
        ? 'Moderate'
        : 'Easy'
    : difficultyKey === 'hard'
      ? '较难'
      : difficultyKey === 'medium'
        ? '中等'
        : '新手友好';

  const waterLayer = inferCleanWaterLayer(fish);
  const waterLayerLabel = isEn
    ? waterLayer === 'top'
      ? 'Top'
      : waterLayer === 'bottom'
        ? 'Bottom'
        : 'Mid'
    : waterLayer === 'top'
      ? '上层'
      : waterLayer === 'bottom'
        ? '底层'
        : '中层';

  const feedingRole = inferCleanFeedingRole(fish);
  const minimumGroupSize = resolveCleanMinimumGroupSize(fish);
  const explicitMinLength = (fish as Fish & { minLengthCm?: unknown }).minLengthCm;
  const minTankLengthCm =
    typeof explicitMinLength === 'number' && Number.isFinite(explicitMinLength) && explicitMinLength > 0
      ? explicitMinLength
      : parseCleanTankLengthCm(fish.tankSize) ?? (parent ? parseCleanTankLengthCm(parent.tankSize) : null);

  const isTurtle = /龟|turtle/i.test(`${fish.name || ''} ${fish.category || ''}`);

  return {
    id: fish.id,
    name: fish.name,
    hasTemp: tempRange !== null,
    tempRange,
    tempText,
    phRange,
    phText,
    minTankLiters: tankInfo?.liters ?? null,
    minTankLengthCm,
    tankSizeText: tankInfo?.text ?? null,
    adultLengthText,
    temperamentKey,
    temperamentLabel,
    temperamentDetailLabel,
    difficultyKey,
    difficultyLabel,
    waterLayer,
    waterLayerLabel,
    feedingRole,
    minimumGroupSize,
    isTurtle,
    inheritedFromBaseName: parent?.name,
  };
}

/**
 * Single Source of Truth for aquarium volume & resident metrics.
 * Always standardizes on effective water volume (~85% of glass box) across
 * 3D tank status strip, Care Journal, Smart Care Board, and Compatibility Stage.
 */
export function getCleanTankMetrics(aquarium: Aquarium | null | undefined): CleanTankMetrics {
  if (!aquarium) {
    return {
      grossLiters: 0,
      effectiveLiters: 0,
      displayLiters: 0,
      lengthCm: null,
      targetTempC: 26,
      totalSpeciesCount: 0,
      totalResidentCount: 0,
    };
  }

  const length = Number(aquarium.dimensions?.length);
  const width = Number(aquarium.dimensions?.width);
  const height = Number(aquarium.dimensions?.height);
  const lengthCm = Number.isFinite(length) && length > 0 ? length : null;

  const grossLiters =
    lengthCm && Number.isFinite(width) && width > 0 && Number.isFinite(height) && height > 0
      ? Math.round((length * width * height) / 1000)
      : 0;
  const effectiveLiters = grossLiters > 0 ? Math.round(grossLiters * 0.85) : 0;

  const parsedTemp = Number.parseFloat(String(aquarium.targetTemperature || '26'));
  const targetTempC = Number.isFinite(parsedTemp) && parsedTemp >= 10 && parsedTemp <= 40 ? parsedTemp : 26;

  const fishes = aquarium.fishes || [];
  const totalSpeciesCount = new Set(fishes.map((f) => f.fishId)).size;
  const totalResidentCount = fishes.reduce((sum, f) => sum + Math.max(1, Number(f.quantity) || 1), 0);

  return {
    grossLiters,
    effectiveLiters,
    displayLiters: effectiveLiters,
    lengthCm,
    targetTempC,
    totalSpeciesCount,
    totalResidentCount,
  };
}
