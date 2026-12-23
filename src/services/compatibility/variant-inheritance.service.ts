import type { Fish } from '../../types';
import { fishData } from '../../data/fishData';
import { getCatalogIdentityBoundary } from '../../data/catalogIdentityBoundaries';

/**
 * Morphology / aggression / fin-vulnerability exceptions that must NOT
 * blindly inherit their parent species' compatibility profile.
 */
const SPECIAL_MORPH_PATTERN =
  /斗鱼|半月|狮王|将军|高鳍|大帆|长鳍|大耳|燕尾|蝶尾|兰寿|水泡|琉金|狮头|泰狮|龙睛|球鱼|皮球|气球|短身|鹤顶|betta|longfin|crowntail|halfmoon|dragon|dumbo|balloon|shortbody|veil/i;

const reviewedBaseByBinomial = (() => {
  const map = new Map<string, Fish>();
  for (const fish of fishData) {
    const sci = (fish.scientificName || '').trim();
    if (!sci || sci.includes(' var.') || getCatalogIdentityBoundary(fish.id)) continue;
    map.set(sci.toLowerCase(), fish);
  }
  return map;
})();

export type VariantParentResolution = {
  original: Fish;
  effective: Fish;
  inheritedFromParent: boolean;
};

/**
 * Tiered variant inheritance for household compatibility checks:
 * - Confirmed same-species color variants (`<Binomial> var. <Color>`) inherit
 *   their reviewed base species' compatibility facts so beginners aren't hit
 *   with `insufficient_data` for standard guppy/danio/angelfish color morphs.
 * - Long-fin, balloon/short-body, fancy goldfish, and Betta morphs remain
 *   isolated and fail closed on morphology-sensitive checks.
 */
export const resolveVariantParentForCompatibility = (
  fish: Fish,
  otherSpeciesIds: ReadonlySet<string> = new Set(),
): VariantParentResolution => {
  const sci = (fish.scientificName || '').trim();
  if (!sci.includes(' var.')) {
    return { original: fish, effective: fish, inheritedFromParent: false };
  }
  if (SPECIAL_MORPH_PATTERN.test(`${fish.name} ${sci}`)) {
    return { original: fish, effective: fish, inheritedFromParent: false };
  }
  const baseBinomial = sci.split(' var.')[0].trim().toLowerCase();
  const parent = reviewedBaseByBinomial.get(baseBinomial);
  if (!parent || parent.id === fish.id || otherSpeciesIds.has(parent.id)) {
    return { original: fish, effective: fish, inheritedFromParent: false };
  }
  return {
    original: fish,
    effective: {
      ...parent,
      name: fish.name,
    },
    inheritedFromParent: true,
  };
};

export const formatVariantInheritanceSuggestions = (
  resolutions: readonly VariantParentResolution[],
): string[] =>
  resolutions
    .filter(item => item.inheritedFromParent)
    .map(item => {
      const parent = reviewedBaseByBinomial.get(
        item.original.scientificName.split(' var.')[0].trim().toLowerCase(),
      );
      return `「${item.original.name}」为同种色系品系，已按原种「${parent?.name || item.effective.name}」的已审核基础条件评估；若个体偏长鳍或体质偏弱，仍需注意缓流与防咬鳍。`;
    });
