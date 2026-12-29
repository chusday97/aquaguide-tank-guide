import type { Aquarium, Fish } from '../../types';
import { getCleanSpeciesProfile, type CleanRange } from './clean-profile.service';
import { normalizeSpeciesBatches } from './species-batches.service';
import {
  evaluateTankStockingLoad,
  type TankStockingLoadSummary,
} from './tank-space-standard.service';

export type TankTemperatureMode =
  | 'no_data'
  | 'no_overlap'
  | 'narrow_bridge'
  | 'adjustable_shift'
  | 'comfortable';

export type TankTemperatureEvaluation = {
  mode: TankTemperatureMode;
  speciesWithTempCount: number;
  overlapMin: number | null;
  overlapMax: number | null;
  overlapSpan: number | null;
  isNarrowOverlap: boolean;
  currentTempC: number | null;
  suggestedTempC: number | null;
  transitionTempC: number | null;
  tempDelta: number | null;
  isLargeShift: boolean;
  direction: 'high' | 'low' | 'ok';
};

/**
 * Canonical 4-state tank temperature evaluator shared by Smart Care Board,
 * Tank Health Dashboard Card, and Aqua RAG context injection.
 */
export function evaluateTankTemperatureState(
  ranges: readonly CleanRange[],
  currentTempC: number | null,
): TankTemperatureEvaluation {
  if (ranges.length === 0) {
    return {
      mode: 'no_data',
      speciesWithTempCount: 0,
      overlapMin: null,
      overlapMax: null,
      overlapSpan: null,
      isNarrowOverlap: false,
      currentTempC,
      suggestedTempC: null,
      transitionTempC: null,
      tempDelta: null,
      isLargeShift: false,
      direction: 'ok',
    };
  }
  const overlapMin = Math.max(...ranges.map((r) => r.min));
  const overlapMax = Math.min(...ranges.map((r) => r.max));
  if (ranges.length >= 2 && overlapMin > overlapMax) {
    return {
      mode: 'no_overlap',
      speciesWithTempCount: ranges.length,
      overlapMin: null,
      overlapMax: null,
      overlapSpan: null,
      isNarrowOverlap: false,
      currentTempC,
      suggestedTempC: null,
      transitionTempC: null,
      tempDelta: null,
      isLargeShift: false,
      direction: 'ok',
    };
  }
  const overlapSpan = overlapMax - overlapMin;
  const isNarrowOverlap = ranges.length >= 2 && overlapSpan <= 2;
  const suggestedTempC = Math.round((overlapMin + overlapMax) / 2);
  const hasCurrent = currentTempC !== null && Number.isFinite(currentTempC);
  const direction: 'high' | 'low' | 'ok' = !hasCurrent
    ? 'ok'
    : currentTempC! > overlapMax
      ? 'high'
      : currentTempC! < overlapMin
        ? 'low'
        : 'ok';
  const transitionTempC = isNarrowOverlap
    ? (direction === 'high' ? overlapMax : direction === 'low' ? overlapMin : suggestedTempC)
    : suggestedTempC;
  const tempDelta = hasCurrent ? Math.abs(currentTempC! - transitionTempC) : null;
  const isLargeShift = tempDelta !== null && tempDelta >= 3;
  const mode: TankTemperatureMode = isNarrowOverlap
    ? 'narrow_bridge'
    : direction !== 'ok'
      ? 'adjustable_shift'
      : 'comfortable';

  return {
    mode,
    speciesWithTempCount: ranges.length,
    overlapMin,
    overlapMax,
    overlapSpan,
    isNarrowOverlap,
    currentTempC: hasCurrent ? currentTempC : null,
    suggestedTempC,
    transitionTempC,
    tempDelta,
    isLargeShift,
    direction,
  };
}

export type SmartCareGuideLink = {
  guideId: string;
  labelZh: string;
  labelEn: string;
};

export type TankNewResidentNotice = {
  speciesId: string;
  name: string;
  quantity: number;
  daysInTank: number;
  tipZh: string;
  tipEn: string;
  guideId: string;
};

export type TankGroupNudge = {
  speciesId: string;
  name: string;
  currentQuantity: number;
  recommendedMin: number;
};

export type SpeciesSmartCareSummary = {
  speciesId: string;
  name: string;
  quantity: number;
  tempText?: string;
  feedingTagZh: string;
  feedingTagEn: string;
  actionTipZh: string;
  actionTipEn: string;
  isNewResident: boolean;
  daysInTank?: number;
  recommendedGuide: SmartCareGuideLink;
};

export type TankSmartCareOverview = {
  stockedSpeciesCount: number;
  tempState: TankTemperatureEvaluation;
  commonTempRange: { min: number; max: number } | null;
  hasTempConflict: boolean;
  tempAdviceZh: string;
  tempAdviceEn: string;
  targetTempWarningZh?: string;
  targetTempWarningEn?: string;
  feedingStrategyZh: string;
  feedingStrategyEn: string;
  newResidents: TankNewResidentNotice[];
  groupNudges: TankGroupNudge[];
  speciesGuides: SpeciesSmartCareSummary[];
  speciesGuidesById: Record<string, SpeciesSmartCareSummary>;
  spaceLoad: TankStockingLoadSummary;
};

const DAY_MS = 86_400_000;

const isSurfaceOrAggressive = (fish: Fish): boolean => {
  const hay = `${fish.name} ${fish.scientificName || ''} ${fish.temperament || ''}`.toLowerCase();
  return /斗鱼|曼龙|丽丽|领地|凶猛|半攻击|betta|gourami|cichlid|aggressive|territorial/.test(hay);
};

export const deriveTankSmartCareOverview = (
  aquarium: Aquarium,
  speciesCatalog: readonly Fish[],
  now: Date = new Date()
): TankSmartCareOverview => {
  const nowMs = now.getTime();
  const speciesById = new Map(speciesCatalog.map(item => [item.id, item]));
  const grouped = new Map<string, { fish: Fish; quantity: number; newestEntryMs: number | null; hasFry: boolean; acclimationWatch: boolean }>();

  for (const row of aquarium.fishes) {
    const fish = speciesById.get(row.fishId);
    if (!fish || !Number.isFinite(row.quantity) || row.quantity <= 0) continue;
    const batches = normalizeSpeciesBatches(row);
    const entryCandidates = [
      row.entryDate,
      ...batches.map(b => b.entryDate),
    ]
      .map(d => Date.parse(d))
      .filter(ts => Number.isFinite(ts) && ts <= nowMs);
    const newestEntryMs = entryCandidates.length ? Math.max(...entryCandidates) : null;
    const hasFry = batches.some(b => b.lifeStage === 'fry');
    const acclimationWatch = Boolean(row.acclimationWatch);

    const prev = grouped.get(fish.id);
    grouped.set(fish.id, {
      fish,
      quantity: (prev?.quantity ?? 0) + row.quantity,
      newestEntryMs:
        prev?.newestEntryMs && newestEntryMs
          ? Math.max(prev.newestEntryMs, newestEntryMs)
          : (newestEntryMs ?? prev?.newestEntryMs ?? null),
      hasFry: Boolean(prev?.hasFry || hasFry),
      acclimationWatch: Boolean(prev?.acclimationWatch || acclimationWatch),
    });
  }

  const tempRanges: CleanRange[] = [];

  let hasBottom = false;
  let hasHerbivore = false;
  let hasUpperMid = false;

  const newResidents: TankNewResidentNotice[] = [];
  const groupNudges: TankGroupNudge[] = [];
  const speciesGuides: SpeciesSmartCareSummary[] = [];
  const speciesGuidesById: Record<string, SpeciesSmartCareSummary> = {};

  for (const { fish, quantity, newestEntryMs, hasFry, acclimationWatch } of grouped.values()) {
    const cleanProfile = getCleanSpeciesProfile(fish, false);
    const temp = cleanProfile.hasTemp ? cleanProfile.tempRange : null;
    if (temp) {
      tempRanges.push(temp);
    }

    const bottom = cleanProfile.feedingRole === 'bottom_sinking';
    const herb = cleanProfile.feedingRole === 'algae_herbivore';
    const isAmphibianOrReptile = cleanProfile.feedingRole === 'amphibian_reptile';
    const territorial = isSurfaceOrAggressive(fish);

    if (bottom) hasBottom = true;
    else if (!isAmphibianOrReptile && cleanProfile.feedingRole !== 'non_living') hasUpperMid = true;
    if (herb) hasHerbivore = true;

    const daysInTank = newestEntryMs != null ? Math.max(1, Math.floor((nowMs - newestEntryMs) / DAY_MS) + 1) : undefined;
    const isNewResident = acclimationWatch && daysInTank != null && daysInTank <= 7;

    if (isNewResident && daysInTank != null) {
      newResidents.push({
        speciesId: fish.id,
        name: fish.name,
        quantity,
        daysInTank,
        tipZh: daysInTank <= 2
          ? '刚入缸前 48 小时关灯静养、暂不喂食，重点看呼吸是否平稳、有没有躲角落或浮头。'
          : `入缸第 ${daysInTank} 天：少量试探开口，观察是否正常抢食、体表有无白点或夹尾。`,
        tipEn: daysInTank <= 2
          ? 'Keep lights dim and skip feeding for the first 24–48h; watch breathing and hiding behavior.'
          : `Day ${daysInTank} in tank: offer a tiny meal and check appetite, fins, and swimming posture.`,
        guideId: 'care_01',
      });
    }

    const minGroup = cleanProfile.minimumGroupSize;
    if (minGroup && quantity < minGroup) {
      groupNudges.push({
        speciesId: fish.id,
        name: fish.name,
        currentQuantity: quantity,
        recommendedMin: minGroup,
      });
    }

    const feedingTagZh = bottom
      ? '需沉底粮'
      : herb
        ? '偏素食/藻片'
        : '常规薄片/小颗粒';
    const feedingTagEn = bottom
      ? 'Sinking food'
      : herb
        ? 'Algae / veggie'
        : 'Flakes / micro-pellets';

    let actionTipZh: string;
    let actionTipEn: string;
    let recommendedGuide: SmartCareGuideLink = {
      guideId: 'care_21',
      labelZh: '例行吸污换水',
      labelEn: 'Routine water change',
    };

    if (isNewResident) {
      actionTipZh = `入缸第 ${daysInTank} 天：减少开灯惊扰，少量试喂并留意游姿和体表。`;
      actionTipEn = `Day ${daysInTank}: keep lighting gentle, feed sparingly, and observe posture.`;
      recommendedGuide = { guideId: 'care_01', labelZh: '新鱼入缸过水', labelEn: 'New fish acclimation' };
    } else if (hasFry) {
      actionTipZh = '缸内有幼体阶段：换水放慢水流，按开口阶段少量多次投喂。';
      actionTipEn = 'Contains fry: keep water changes gentle and offer frequent tiny meals.';
      recommendedGuide = { guideId: 'care_17', labelZh: '幼鱼开口喂食', labelEn: 'Fry feeding care' };
    } else if (bottom) {
      actionTipZh = '偏底栖觅食：喂完上层鱼后补 1–2 粒沉底粮，避免被中上层抢光。';
      actionTipEn = 'Bottom feeder: drop sinking wafers after upper fish eat so it gets enough food.';
    } else if (herb) {
      actionTipZh = '偏植物性取食：定期补充藻片或煮熟菠菜叶，别只靠缸壁残留藻。';
      actionTipEn = 'Herbivore/grazer: supplement with algae wafers rather than relying on tank algae alone.';
    } else if (territorial) {
      actionTipZh = '略带领地意识：多留水草或沉木遮挡视线，留意是否追咬同缸弱小个体。';
      actionTipEn = 'Territorial tendency: provide plant cover and watch for chasing or fin nipping.';
      recommendedGuide = { guideId: 'care_18', labelZh: '打架追咬处理', labelEn: 'Handling aggression' };
    } else if (minGroup && quantity < minGroup) {
      actionTipZh = `偏群游习性（当前 ${quantity} 尾，参考 ${minGroup}+ 尾）：数量偏少时易胆小躲藏，保持环境安静。`;
      actionTipEn = `Schooling fish (${quantity} now, ${minGroup}+ typical): keep tank calm while in a small group.`;
    } else {
      actionTipZh = '日常每天少量喂 1–2 次、2 分钟吃完即可，每周换 1/4 除氯等温新水。';
      actionTipEn = 'Feed lightly 1–2× daily (finish in 2 min) and do a 25% matched weekly water change.';
    }

    const summary: SpeciesSmartCareSummary = {
      speciesId: fish.id,
      name: fish.name,
      quantity,
      tempText: temp ? `${temp.min}–${temp.max}°C` : undefined,
      feedingTagZh,
      feedingTagEn,
      actionTipZh,
      actionTipEn,
      isNewResident,
      daysInTank,
      recommendedGuide,
    };
    speciesGuides.push(summary);
    speciesGuidesById[fish.id] = summary;
  }

  const parsedTarget = aquarium.targetTemperature ? Number(aquarium.targetTemperature) : NaN;
  const tempState = evaluateTankTemperatureState(
    tempRanges,
    Number.isFinite(parsedTarget) ? parsedTarget : null,
  );
  const hasTempConflict = tempState.mode === 'no_overlap';
  const commonTempRange =
    tempState.overlapMin !== null && tempState.overlapMax !== null
      ? { min: tempState.overlapMin, max: tempState.overlapMax }
      : null;

  let tempAdviceZh = '暂无温度区间记录，换水时注意新旧水温差不超过 1–2°C。';
  let tempAdviceEn = 'No temperature range recorded; keep water-change temp within 1–2°C.';
  if (tempState.mode === 'no_overlap') {
    tempAdviceZh = '缸内物种适温区间没有交集，建议核对耐温范围并考虑分缸饲养。';
    tempAdviceEn = 'Stocked species have non-overlapping temperature ranges; review or separate them.';
  } else if (commonTempRange && tempState.isNarrowOverlap) {
    tempAdviceZh = `共同温区极窄（仅 ${commonTempRange.min}–${commonTempRange.max}°C），冷/热带鱼同缸容错很低，长期建议按温区分缸。`;
    tempAdviceEn = `Very narrow shared window (${commonTempRange.min}–${commonTempRange.max}°C); separating cool- and warm-water species is safer long-term.`;
  } else if (commonTempRange) {
    tempAdviceZh = `共同舒适水温 ${commonTempRange.min}–${commonTempRange.max}°C，日常保持恒温最稳妥。`;
    tempAdviceEn = `Shared comfort range: ${commonTempRange.min}–${commonTempRange.max}°C; keep it steady.`;
  }

  let targetTempWarningZh: string | undefined;
  let targetTempWarningEn: string | undefined;
  if (commonTempRange && tempState.currentTempC !== null && tempState.direction !== 'ok') {
    const boundary = tempState.transitionTempC ?? commonTempRange.max;
    if (tempState.isNarrowOverlap) {
      targetTempWarningZh = `当前设定 ${tempState.currentTempC}°C 超出极窄共同区（${commonTempRange.min}–${commonTempRange.max}°C）；短期可每天慢调 1–2°C 先过渡到 ${boundary}°C，长期建议分缸。`;
      targetTempWarningEn = `Target ${tempState.currentTempC}°C is outside the narrow ${commonTempRange.min}–${commonTempRange.max}°C overlap; adjust by 1–2°C/day toward ${boundary}°C short-term and consider splitting.`;
    } else if (tempState.isLargeShift) {
      targetTempWarningZh = `当前设定 ${tempState.currentTempC}°C 偏离共同区间（${commonTempRange.min}–${commonTempRange.max}°C）较大，建议每天慢调 1–2°C 避免温差应激。`;
      targetTempWarningEn = `Target ${tempState.currentTempC}°C is ${tempState.tempDelta}°C outside ${commonTempRange.min}–${commonTempRange.max}°C; shift gradually by 1–2°C/day.`;
    } else {
      targetTempWarningZh = `当前设定 ${tempState.currentTempC}°C 超出共同区间（${commonTempRange.min}–${commonTempRange.max}°C），建议微调。`;
      targetTempWarningEn = `Target ${tempState.currentTempC}°C is outside the shared ${commonTempRange.min}–${commonTempRange.max}°C range.`;
    }
  }

  let feedingStrategyZh = '每天少量喂 1–2 次，以 2 分钟内吃完不留残饵为准。';
  let feedingStrategyEn = 'Feed lightly 1–2× daily; finish within 2 minutes with no leftovers.';
  if (hasBottom && hasUpperMid) {
    feedingStrategyZh = '缸内兼有中上层与底栖生物：建议浮性/缓沉粮搭配沉底粮（可熄灯前补底粮）。';
    feedingStrategyEn = 'Mix of upper & bottom feeders: pair regular pellets with sinking wafers so bottom dwellers eat.';
  } else if (hasBottom) {
    feedingStrategyZh = '以底栖/除藻生物为主：使用沉底粮或藻片，定期吸走底床残渣。';
    feedingStrategyEn = 'Mostly bottom/algae feeders: use sinking wafers and siphon leftovers regularly.';
  } else if (hasHerbivore) {
    feedingStrategyZh = '含偏素食/除藻生物：除日常饲料外，每周补充 1–2 次藻片或蔬果。';
    feedingStrategyEn = 'Includes grazers: supplement regular feed with algae wafers 1–2× weekly.';
  }

  return {
    stockedSpeciesCount: grouped.size,
    tempState,
    commonTempRange,
    hasTempConflict,
    tempAdviceZh,
    tempAdviceEn,
    targetTempWarningZh,
    targetTempWarningEn,
    feedingStrategyZh,
    feedingStrategyEn,
    newResidents,
    groupNudges,
    speciesGuides,
    speciesGuidesById,
    spaceLoad: evaluateTankStockingLoad(aquarium, speciesCatalog),
  };
};
