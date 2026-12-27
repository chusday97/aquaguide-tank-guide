import type { Aquarium, Fish } from '../../types';
import { fishData } from '../../data/fishData';

export type CleanWaterLayer = 'top' | 'mid' | 'bottom';

export type CleanSpeciesProfile = {
  id: string;
  name: string;
  tempRange: { min: number; max: number } | null;
  tempText: string;
  temperamentKey: 'peaceful' | 'territorial' | 'aggressive';
  temperamentLabel: string;
  difficultyKey: 'easy' | 'medium' | 'hard';
  difficultyLabel: string;
  waterLayer: CleanWaterLayer;
  waterLayerLabel: string;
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

const baseSpeciesCache = new Map<string, Fish | null>();

function findBaseSpecies(fish: Fish): Fish | null {
  if (!fish.scientificName || !fish.scientificName.includes(' var.')) return null;
  const cached = baseSpeciesCache.get(fish.id);
  if (cached !== undefined) return cached;

  const baseBinomial = fish.scientificName.split(' var.')[0].trim().toLowerCase();
  const parent =
    fishData.find(
      (candidate) =>
        candidate.id !== fish.id &&
        candidate.scientificName?.trim().toLowerCase() === baseBinomial
    ) || null;
  baseSpeciesCache.set(fish.id, parent);
  return parent;
}

export function parseCleanTempRange(raw?: string | null): { min: number; max: number } | null {
  if (!raw) return null;
  const nums = raw
    .match(/\d+(?:\.\d+)?/g)
    ?.map(Number)
    .filter((n) => Number.isFinite(n) && n >= 4 && n <= 40);
  if (!nums || nums.length === 0) return null;
  if (nums.length === 1) return { min: nums[0], max: nums[0] };
  return { min: Math.min(nums[0], nums[1]), max: Math.max(nums[0], nums[1]) };
}

export function inferCleanWaterLayer(fish: Fish): CleanWaterLayer {
  const hay = `${fish.name || ''} ${fish.category || ''} ${fish.feedingProfile?.feedingLayer || ''} ${fish.description || ''}`.toLowerCase();
  if (/龟|turtle|虾|shrimp|螺|snail|鼠|cory|清道夫|异型|pleco|鳅|loach|底栖|蟹|crab|螯虾|bottom/.test(hay)) {
    return 'bottom';
  }
  if (/孔雀|guppy|斑马|danio|斗鱼|betta|曼龙|丽丽|gourami|玛丽|molly|剑尾|swordtail|米奇|青鳉|稻田|top|surface/.test(hay)) {
    return 'top';
  }
  return 'mid';
}

/**
 * Single Source of Truth for displaying any species' key traits across
 * 3D tank overlay, livestock cards, favorites, encyclopedia, and compatibility stage.
 * Automatically falls back to the base species for cultivated variants (e.g. Albino Guppy)
 * so UI never leaks raw English enums ("Peaceful") or missing temperature blanks.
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

  const isTurtle = /龟|turtle/i.test(`${fish.name || ''} ${fish.category || ''}`);

  return {
    id: fish.id,
    name: fish.name,
    tempRange,
    tempText,
    temperamentKey,
    temperamentLabel,
    difficultyKey,
    difficultyLabel,
    waterLayer,
    waterLayerLabel,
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
