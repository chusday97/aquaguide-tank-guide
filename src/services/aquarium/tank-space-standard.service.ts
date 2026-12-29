import type { Aquarium, Fish } from '../../types';
import { buildSpeciesKnowledgeProfile } from '../../modules/knowledge/speciesKnowledge';
import { getHouseholdSourceOnlyBatchReference } from '../../data/catalogHouseholdSourceOnlyBatchReferences';
import { getCompatibilitySpeciesOverview } from '../compatibility/compatibility-species-overview.service';
import { resolveVariantParentForCompatibility } from '../compatibility/variant-inheritance.service';
import { getCleanTankMetrics } from './clean-profile.service';

export type TankSpaceTierKey = 'nano' | 'small' | 'medium' | 'large';

export type TankSpaceTier = {
  key: TankSpaceTierKey;
  labelZh: string;
  shortLabelZh: string;
  labelEn: string;
  rangeText: string;
};

export type TankStockingLoadStatus = 'relaxed' | 'comfortable' | 'near_full' | 'overloaded';

export type TankStockingLoadSummary = {
  volumeLiters: number | null;
  lengthCm: number | null;
  tier: TankSpaceTier | null;
  hasFilter: boolean;
  /** Sum of sourced adult lengths (cm) for fish residents (excludes shrimp/snails & unmeasured species). */
  totalAdultLengthCm: number;
  /** Measured fish count included in totalAdultLengthCm. */
  measuredFishCount: number;
  /** Fish species missing sourced adult length data (explicitly disclosed, never guessed). */
  unmeasuredSpeciesNames: string[];
  /** Strictest reviewed single-species minimum tank requirement among residents. */
  strictestMinVolumeLiters: number | null;
  strictestMinVolumeSpecies: string | null;
  strictestMinLengthCm: number | null;
  strictestMinLengthSpecies: string | null;
  /** Home empirical guideline volume (1 L/cm normal fish, 4 L/cm goldfish/koi per RSPCA). */
  homeReferenceLiters: number;
  /** RSPCA UK conservative welfare guideline volume (1.5 L/cm tropical, 4 L/cm goldfish). */
  rspcaReferenceLiters: number;
  /** Ratio against homeReferenceLiters (adjusted when no filter). Null when tank size or length data missing. */
  loadPercent: number | null;
  status: TankStockingLoadStatus | null;
  statusLabelZh: string;
  statusLabelEn: string;
  hintZh: string;
  hintEn: string;
  methodologyNoteZh: string;
  methodologyNoteEn: string;
};

export const TANK_SPACE_TIERS: Record<TankSpaceTierKey, TankSpaceTier> = {
  nano: {
    key: 'nano',
    labelZh: '桌面迷你缸',
    shortLabelZh: '迷你缸',
    labelEn: 'Desktop Nano',
    rangeText: '< 20L',
  },
  small: {
    key: 'small',
    labelZh: '家用小缸',
    shortLabelZh: '小缸',
    labelEn: 'Home Small',
    rangeText: '20–45L',
  },
  medium: {
    key: 'medium',
    labelZh: '标准中缸',
    shortLabelZh: '中缸',
    labelEn: 'Standard Medium',
    rangeText: '45–100L',
  },
  large: {
    key: 'large',
    labelZh: '大型生态缸',
    shortLabelZh: '大缸',
    labelEn: 'Large Tank',
    rangeText: '> 100L',
  },
};

export const classifyTankSpaceTier = (volumeLiters: number | null | undefined): TankSpaceTier | null => {
  if (volumeLiters == null || !Number.isFinite(volumeLiters) || volumeLiters <= 0) return null;
  if (volumeLiters < 20) return TANK_SPACE_TIERS.nano;
  if (volumeLiters <= 45) return TANK_SPACE_TIERS.small;
  if (volumeLiters <= 100) return TANK_SPACE_TIERS.medium;
  return TANK_SPACE_TIERS.large;
};

const GOLDFISH_OR_HEAVY_WASTE_RE = /金鱼|锦鲤|草金|兰寿|狮头|琉金|蝶尾|goldfish|koi/i;
const HEAVY_METABOLISM_RE = /清道夫|异型|地图|罗汉|鹦鹉|龙鱼|雷龙|神仙|七彩|龟|六角恐龙|蝾螈|pleco|oscar|arowana|channa|discus|angelfish|turtle|axolotl/i;
const HIGH_BIOLOAD_RE = /金鱼|锦鲤|鹦鹉|清道夫|异型|地图|罗汉|龙鱼|雷龙|龟|六角恐龙|蝾螈|goldfish|koi|pleco|oscar|turtle|axolotl/i;
const LOW_BIOLOAD_INVERT_RE = /虾|螺|蟹|水母|珊瑚|海葵|shrimp|snail|crab|neocaridina|caridina|neritina/i;
const FAST_SMALL_SWIMMER_RE = /斑马鱼|红鼻剪刀|红鼻|Danio rerio|Hemigrammus bleheri|Hemigrammus rhodostomus/i;
const FAST_LARGE_SWIMMER_RE = /一眉道人|倒吊|鲨|龙鱼|锦鲤|锦鲫|雷龙|地图|七彩|神仙|tang|arowana|channa|discus|angelfish/i;
const SLIM_SMALL_SCHOOLER_RE = /红绿灯|宝莲灯|白云金丝|樱桃灯|柠檬灯|红莲灯|琥珀灯|蓝眼灯|绿莲灯|黑莲灯|帝王灯|斑马鱼|红鼻|灯科|Tanichthys|Paracheirodon|Hyphessobrycon|Danio|Hemigrammus|Puntius titteya/i;

export type SpeciesSwimTier = 'calm_nano' | 'small_schooler' | 'fast_swimmer' | 'large_or_heavy';

export type SpeciesSwimSpaceProfile = {
  tier: SpeciesSwimTier;
  homeMinLengthCm: number;
  homeMinVolumeLiters: number;
};

/**
 * Dimension A — Bioload weight (L per cm of adult body length) under home filtration.
 * Decouples metabolic waste from linear body length:
 * - Goldfish/koi: 4.0 L/cm (RSPCA)
 * - Heavy-waste cichlids/plecos/predators: 3.0 L/cm
 * - Slim low-bioload small schooling fish (tetras/white clouds/danios): 0.65 L/cm
 * - Regular community fish (guppies/platies/corys/bettas): 0.9 L/cm
 */
export const getSpeciesBioloadLitersPerCm = (fish: Fish): number => {
  const text = `${fish.name} ${fish.scientificName || ''} ${fish.category || ''}`;
  if (GOLDFISH_OR_HEAVY_WASTE_RE.test(text)) return 4;
  if (HEAVY_METABOLISM_RE.test(text) || fish.size === 'Large') return 3;
  if (fish.size === 'Small' && SLIM_SMALL_SCHOOLER_RE.test(text)) return 0.65;
  return 0.9;
};

/**
 * Dimension B — Horizontal swim-space tier (independent from metabolic bioload).
 * Fast horizontal sprinters (zebra danio, rummy-nose tetra) require >=60cm even though they are small.
 */
export const getSpeciesSwimSpaceProfile = (fish: Fish): SpeciesSwimSpaceProfile => {
  const text = `${fish.name} ${fish.scientificName || ''} ${fish.category || ''}`;
  if (HIGH_BIOLOAD_RE.test(text) || FAST_LARGE_SWIMMER_RE.test(text) || fish.size !== 'Small') {
    const rev = getCompatibilitySpeciesOverview(fish).reviewedTank;
    return {
      tier: 'large_or_heavy',
      homeMinLengthCm: rev?.minLengthCm ?? 60,
      homeMinVolumeLiters: rev?.minVolumeLiters ?? 60,
    };
  }
  if (FAST_SMALL_SWIMMER_RE.test(text)) {
    return { tier: 'fast_swimmer', homeMinLengthCm: 60, homeMinVolumeLiters: 45 };
  }
  if (SLIM_SMALL_SCHOOLER_RE.test(text) || fish.category === '灯科鱼') {
    return { tier: 'small_schooler', homeMinLengthCm: 40, homeMinVolumeLiters: 25 };
  }
  return { tier: 'calm_nano', homeMinLengthCm: 30, homeMinVolumeLiters: 15 };
};

export const isWithinHomeSmallTankComfort = (
  fish: Fish,
  tankVolumeLiters?: number | null,
  tankLengthCm?: number | null,
): boolean => {
  const profile = getSpeciesSwimSpaceProfile(fish);
  if (profile.tier === 'large_or_heavy' || profile.tier === 'fast_swimmer') return false;
  const volOk = tankVolumeLiters != null && tankVolumeLiters >= profile.homeMinVolumeLiters;
  const lenOk = tankLengthCm != null && tankLengthCm >= profile.homeMinLengthCm;
  if (tankVolumeLiters != null && tankLengthCm != null) return volOk && lenOk;
  return volOk || lenOk;
};

const resolveAquariumDimensions = (aquarium: Aquarium): { volumeLiters: number | null; lengthCm: number | null } => {
  const metrics = getCleanTankMetrics(aquarium);
  return {
    volumeLiters: metrics.displayLiters > 0 ? metrics.displayLiters : null,
    lengthCm: metrics.lengthCm,
  };
};

export const parseMinimumTankLitersFromText = (tankSize?: string | null): number | null => {
  if (!tankSize) return null;
  const literMatch = tankSize.match(/(\d+(?:\.\d+)?)\s*(?:L|升)/i);
  if (literMatch) {
    const val = Number(literMatch[1]);
    return Number.isFinite(val) && val > 0 ? val : null;
  }
  const galMatch = tankSize.match(/(\d+(?:\.\d+)?)\s*(?:gal|gallon|加仑)/i);
  if (galMatch) {
    const val = Number(galMatch[1]) * 3.785;
    return Number.isFinite(val) && val > 0 ? Math.round(val) : null;
  }
  return null;
};

const readDirectSourcedAdultLengthCm = (fish: Fish): number | null => {
  const spaceProfile = buildSpeciesKnowledgeProfile(fish).knowledge.spaceAndGrowth;
  const reviewedAdult = spaceProfile?.evidence.reviewStatus === 'reviewed' ? spaceProfile.adultLengthCm : null;
  if (reviewedAdult?.max && Number.isFinite(reviewedAdult.max) && reviewedAdult.max > 0) {
    return reviewedAdult.min && Number.isFinite(reviewedAdult.min) && reviewedAdult.min > 0
      ? Math.round(((reviewedAdult.min + reviewedAdult.max) / 2) * 10) / 10
      : reviewedAdult.max;
  }
  const sourceRef = getHouseholdSourceOnlyBatchReference(fish.id);
  const rawAdult = sourceRef?.values?.adult_size;
  if (rawAdult) {
    const match = rawAdult.match(/(\d+(?:\.\d+)?)(?:\s*[–—-]\s*(\d+(?:\.\d+)?))?\s*cm/i);
    if (match) {
      const first = Number(match[1]);
      const second = match[2] ? Number(match[2]) : null;
      if (Number.isFinite(first) && first > 0) {
        return second && Number.isFinite(second) && second > 0
          ? Math.round(((first + second) / 2) * 10) / 10
          : first;
      }
    }
  }
  return null;
};

/**
 * Resolves a species' sourced adult body length (cm) from reviewed knowledge,
 * registered household reference records, or confirmed color-variant parent species.
 * Returns null if no sourced value exists (never guesses a fallback number).
 */
export const resolveSourcedAdultLengthCm = (fish: Fish): number | null => {
  const direct = readDirectSourcedAdultLengthCm(fish);
  if (direct != null) return direct;
  const parent = resolveVariantParentForCompatibility(fish);
  if (parent.inheritedFromParent) {
    return readDirectSourcedAdultLengthCm(parent.effective);
  }
  return null;
};

/**
 * Unified "小缸" filter definition aligned with the 20–45L common home small tank size.
 */
export const isSmallTankFriendlySpecies = (fish: Fish): boolean => {
  const text = `${fish.name} ${fish.scientificName || ''} ${fish.category || ''}`;
  if (HIGH_BIOLOAD_RE.test(text) || FAST_LARGE_SWIMMER_RE.test(text)) return false;
  if (LOW_BIOLOAD_INVERT_RE.test(text) || ['虾类', '螺类', '虾螺蟹'].includes(fish.category)) {
    return true;
  }
  const reviewedMin = getCompatibilitySpeciesOverview(fish).reviewedTank?.minVolumeLiters;
  const minLiters = reviewedMin ?? parseMinimumTankLitersFromText(fish.tankSize);
  if (minLiters != null) {
    if (minLiters <= 45) return true;
    if (minLiters <= 60 && fish.size === 'Small') return true;
    return false;
  }
  return fish.size === 'Small';
};

/**
 * Approach A (Two-layer transparent space evaluation):
 * Layer 1: Reads sourced adult body length (cm) and reviewed species min volume/length.
 * Layer 2: Applies transparent body-length guidelines (domestic 0.5–1 L/cm with filtration;
 *          RSPCA UK public guideline: 1.5 L/cm tropical, 4 L/cm goldfish), explicitly
 *          disclosing any unmeasured species and never presenting heuristics as lab standards.
 */
export const evaluateTankStockingLoad = (
  aquarium: Aquarium,
  speciesCatalog: readonly Fish[],
): TankStockingLoadSummary => {
  const { volumeLiters, lengthCm } = resolveAquariumDimensions(aquarium);
  const tier = classifyTankSpaceTier(volumeLiters);
  const filterSetting = aquarium.equipment?.filter;
  const hasFilter = Boolean(filterSetting && filterSetting !== '无');

  const speciesById = new Map(speciesCatalog.map((fish) => [fish.id, fish]));
  let totalAdultLengthCm = 0;
  let measuredFishCount = 0;
  let homeReferenceLiters = 0;
  let rspcaReferenceLiters = 0;
  const unmeasuredSpeciesNames: string[] = [];
  let hasUnmeasuredGoldfish = false;

  let strictestMinVolumeLiters: number | null = null;
  let strictestMinVolumeSpecies: string | null = null;
  let strictestMinLengthCm: number | null = null;
  let strictestMinLengthSpecies: string | null = null;

  for (const resident of aquarium.fishes || []) {
    const qty = Math.max(1, Number(resident.quantity) || 1);
    const fish = speciesById.get(resident.fishId);
    if (!fish) continue;

    // Layer 1: Sourced single-species minimum tank footprint / volume
    const overview = getCompatibilitySpeciesOverview(fish);
    const revVol = overview.reviewedTank?.minVolumeLiters ?? null;
    if (revVol != null && (strictestMinVolumeLiters == null || revVol > strictestMinVolumeLiters)) {
      strictestMinVolumeLiters = revVol;
      strictestMinVolumeSpecies = fish.name;
    }
    const revLen = overview.reviewedTank?.minLengthCm ?? null;
    if (revLen != null && (strictestMinLengthCm == null || revLen > strictestMinLengthCm)) {
      strictestMinLengthCm = revLen;
      strictestMinLengthSpecies = fish.name;
    }

    const text = `${fish.name} ${fish.scientificName || ''} ${fish.category || ''}`;
    if (LOW_BIOLOAD_INVERT_RE.test(text) || ['虾类', '螺类', '虾螺蟹'].includes(fish.category)) {
      continue;
    }

    const adultCm = resolveSourcedAdultLengthCm(fish);
    if (adultCm == null) {
      if (!unmeasuredSpeciesNames.includes(fish.name)) {
        unmeasuredSpeciesNames.push(fish.name);
      }
      if (GOLDFISH_OR_HEAVY_WASTE_RE.test(text)) {
        hasUnmeasuredGoldfish = true;
      }
      continue;
    }

    const speciesTotalCm = adultCm * qty;
    totalAdultLengthCm += speciesTotalCm;
    measuredFishCount += qty;

    const isGoldfishType = GOLDFISH_OR_HEAVY_WASTE_RE.test(text);
    const litersPerCm = getSpeciesBioloadLitersPerCm(fish);
    // Dimension A: Tiered home metabolic bioload under filtration (0.65 / 0.9 / 3 / 4 L/cm)
    homeReferenceLiters += speciesTotalCm * litersPerCm;
    // RSPCA UK conservative welfare reference: 1.5 L/cm tropical, 4 L/cm goldfish
    rspcaReferenceLiters += speciesTotalCm * (isGoldfishType ? 4 : 1.5);
  }

  totalAdultLengthCm = Math.round(totalAdultLengthCm * 10) / 10;
  homeReferenceLiters = Math.round(homeReferenceLiters);
  rspcaReferenceLiters = Math.round(rspcaReferenceLiters);

  const methodologyNoteZh = totalAdultLengthCm > 0 && volumeLiters != null && volumeLiters > 0
    ? `已计入成体总长 ${totalAdultLengthCm} cm，按鱼种代谢分档（细长小鱼 0.65 / 常规鱼 0.9 / 重污鱼 3–4 L/cm）估算家用参考水体约 ${homeReferenceLiters}L（当前 ${volumeLiters}L；欧美宽松福利参考约 ${rspcaReferenceLiters}L，不替代水质实测）。`
    : '按物种代谢分档与当前水体综合估算，不替代真实水质检测。';
  const methodologyNoteEn = totalAdultLengthCm > 0 && volumeLiters != null && volumeLiters > 0
    ? `${totalAdultLengthCm} cm total adult length; tiered home bioload estimate ~${homeReferenceLiters}L vs ${volumeLiters}L tank (conservative welfare reference ~${rspcaReferenceLiters}L; does not replace water testing).`
    : 'Estimated from tiered species bioload and tank volume; does not replace water testing.';

  if (volumeLiters == null || volumeLiters <= 0) {
    return {
      volumeLiters: null,
      lengthCm,
      tier: null,
      hasFilter,
      totalAdultLengthCm,
      measuredFishCount,
      unmeasuredSpeciesNames,
      strictestMinVolumeLiters,
      strictestMinVolumeSpecies,
      strictestMinLengthCm,
      strictestMinLengthSpecies,
      homeReferenceLiters,
      rspcaReferenceLiters,
      loadPercent: null,
      status: null,
      statusLabelZh: '待补充尺寸',
      statusLabelEn: 'Add tank size',
      hintZh: '补充鱼缸长宽高后，结合物种真实成体体长为你换算参考密度。',
      hintEn: 'Add tank dimensions to compare against sourced adult fish lengths.',
      methodologyNoteZh,
      methodologyNoteEn,
    };
  }

  if (totalAdultLengthCm <= 0) {
    if (hasUnmeasuredGoldfish) {
      const smallTankForGoldfish = volumeLiters < 60;
      return {
        volumeLiters,
        lengthCm,
        tier,
        hasFilter,
        totalAdultLengthCm: 0,
        measuredFishCount: 0,
        unmeasuredSpeciesNames,
        strictestMinVolumeLiters,
        strictestMinVolumeSpecies,
        strictestMinLengthCm,
        strictestMinLengthSpecies,
        homeReferenceLiters: 0,
        rspcaReferenceLiters: 0,
        loadPercent: null,
        status: smallTankForGoldfish ? 'overloaded' : 'near_full',
        statusLabelZh: smallTankForGoldfish ? '重污预警' : '高排泄提醒',
        statusLabelEn: smallTankForGoldfish ? 'Heavy-waste warning' : 'High-waste species',
        hintZh: smallTankForGoldfish
          ? '金鱼/锦鲤排泄量大，当前小缸负载偏高，建议 ≥60L 以上大水体并配强过滤（体长数据暂缺，不强行估百分比）。'
          : '金鱼/锦鲤排泄量大，请保持强过滤与规律换水（体长数据暂缺，不强行估百分比）。',
        hintEn: smallTankForGoldfish
          ? 'Goldfish/koi produce heavy waste; a small tank under 60L carries high bioload risk—use ≥60L with strong filtration.'
          : 'Goldfish/koi produce heavy waste; maintain strong filtration and regular water changes.',
        methodologyNoteZh,
        methodologyNoteEn,
      };
    }
    return {
      volumeLiters,
      lengthCm,
      tier,
      hasFilter,
      totalAdultLengthCm: 0,
      measuredFishCount: 0,
      unmeasuredSpeciesNames,
      strictestMinVolumeLiters,
      strictestMinVolumeSpecies,
      strictestMinLengthCm,
      strictestMinLengthSpecies,
      homeReferenceLiters: 0,
      rspcaReferenceLiters: 0,
      loadPercent: null,
      status: null,
      statusLabelZh: unmeasuredSpeciesNames.length > 0 ? '缺体长数据' : '仅低负载生物',
      statusLabelEn: unmeasuredSpeciesNames.length > 0 ? 'Length unrecorded' : 'Low-bioload only',
      hintZh: unmeasuredSpeciesNames.length > 0
        ? `当前缸内物种（${unmeasuredSpeciesNames.slice(0, 2).join('、')}）暂缺已收录成体体长，不强行估算百分比。`
        : '目前主要是虾螺等低负载生物，保持过滤与定期换水即可。',
      hintEn: unmeasuredSpeciesNames.length > 0
        ? `Adult length is not yet recorded for ${unmeasuredSpeciesNames.slice(0, 2).join(', ')}; density is not estimated.`
        : 'Mostly low-bioload invertebrates; maintain steady filtration and routine water changes.',
      methodologyNoteZh,
      methodologyNoteEn,
    };
  }

  // Without filtration, water carries less bioload safely; reflect via effective capacity
  const effectiveVolume = hasFilter ? volumeLiters : Math.max(1, volumeLiters * 0.6);
  const loadPercent = Math.round((homeReferenceLiters / effectiveVolume) * 100);

  let status: TankStockingLoadStatus = 'relaxed';
  let statusLabelZh = '宽松参考';
  let statusLabelEn = 'Relaxed';
  let hintZh = hasFilter
    ? '按成体总长估算水体余量较足，保持常规过滤与换水即可。'
    : '当前未记录过滤设备，建议严控尾数并勤观察水质。';
  let hintEn = hasFilter
    ? 'Comfortable headroom based on sourced adult fish length.'
    : 'No filter recorded; keep stocking light and monitor water quality.';

  if (loadPercent > 115) {
    status = 'overloaded';
    statusLabelZh = '密度偏高';
    statusLabelEn = 'High density';
    hintZh = hasFilter
      ? '按分档代谢负载估算已超出家用舒适参考线，建议暂停加鱼、关注氨氮与换水节奏。'
      : '无过滤下按分档代谢负载估算密度偏高，建议加装过滤或减少尾数。';
    hintEn = 'Exceeds the tiered home bioload reference; pause adding fish and watch water parameters.';
  } else if (loadPercent >= 90) {
    status = 'near_full';
    statusLabelZh = '接近参考上限';
    statusLabelEn = 'Near reference limit';
    hintZh = '接近家用分档代谢参考上限，建议维持现有尾数并保持规律换水。';
    hintEn = 'Near the tiered home bioload reference limit; maintain current stocking and routine water changes.';
  } else if (loadPercent >= 60) {
    status = 'comfortable';
    statusLabelZh = '适中参考';
    statusLabelEn = 'Balanced';
    hintZh = '处于家用参考适中区间，保持稳定过滤与定期换水即可。';
    hintEn = 'Within the balanced home reference range.';
  }

  return {
    volumeLiters,
    lengthCm,
    tier,
    hasFilter,
    totalAdultLengthCm,
    measuredFishCount,
    unmeasuredSpeciesNames,
    strictestMinVolumeLiters,
    strictestMinVolumeSpecies,
    strictestMinLengthCm,
    strictestMinLengthSpecies,
    homeReferenceLiters,
    rspcaReferenceLiters,
    loadPercent,
    status,
    statusLabelZh,
    statusLabelEn,
    hintZh,
    hintEn,
    methodologyNoteZh,
    methodologyNoteEn,
  };
};
