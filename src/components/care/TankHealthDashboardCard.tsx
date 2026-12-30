import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ChevronRight } from 'lucide-react';
import type { Aquarium, Fish } from '../../types';
import { runtimeFishData as fishData } from '../../data/runtimeContentCatalog';
import { getCleanSpeciesProfile, getCleanTankMetrics } from '../../services/aquarium/clean-profile.service';
import { evaluateTankTemperatureState } from '../../services/aquarium/tank-smart-care.service';
import { evaluateTankStockingLoad } from '../../services/aquarium/tank-space-standard.service';
import { deriveUnifiedAquariumDecision } from '../../services/decision/unified-aquarium-decision.service';
import { getLocalDayKey } from '../../services/diagnosis/diagnosis-records.service';
import {
  evaluateTankCompatibility,
  type TankCompatibilityRule,
} from '../../services/compatibility/compatibility.service';

export interface TankHealthDashboardProps {
  aquarium: Aquarium;
  isEn: boolean;
  onAskFollowUp: (question: string) => void;
  onOpenAquarium: () => void;
  onOpenSpecies?: (fishId: string) => void;
}

type StockEntry = {
  fish: Fish;
  quantity: number;
  tempMin: number | null;
  tempMax: number | null;
};

type AdviceItem = {
  id: string;
  tone: 'high' | 'mid' | 'ok';
  badge: string;
  title: string;
  copy: string;
  askLabel?: string;
  askPrompt?: string;
};

function isPredatorOrAggressive(fish: Fish): boolean {
  return (
    fish.housingMode === '建议单养' ||
    getCleanSpeciesProfile(fish).temperamentKey === 'aggressive'
  );
}

export function TankHealthDashboardCard({
  aquarium,
  isEn,
  onAskFollowUp,
  onOpenAquarium,
  onOpenSpecies,
}: TankHealthDashboardProps) {
  const baseTemp = Number(aquarium.targetTemperature) || 0;
  const [previewTemp, setPreviewTemp] = useState<number>(baseTemp || 24);

  useEffect(() => {
    setPreviewTemp(Number(aquarium.targetTemperature) || 24);
  }, [aquarium.id, aquarium.targetTemperature]);

  const report = useMemo(() => {
    // 1. Aggregate stocked species
    const qtyMap = new Map<string, number>();
    for (const item of aquarium.fishes || []) {
      qtyMap.set(item.fishId, (qtyMap.get(item.fishId) || 0) + (item.quantity || 1));
    }
    const entries: StockEntry[] = [];
    qtyMap.forEach((quantity, fishId) => {
      const fish = fishData.find((f) => f.id === fishId);
      if (!fish) return;
      const r = getCleanSpeciesProfile(fish).tempRange;
      entries.push({
        fish,
        quantity,
        tempMin: r ? r.min : null,
        tempMax: r ? r.max : null,
      });
    });

    const totalCount = entries.reduce((sum, e) => sum + e.quantity, 0);

    // 2. Unified volume & stocking load
    const cleanMetrics = getCleanTankMetrics(aquarium);
    const volumeL = cleanMetrics.effectiveLiters;
    const spaceLoad = evaluateTankStockingLoad(aquarium, fishData);
    const isOverloaded = spaceLoad?.status === 'overloaded';
    const isNearFull = spaceLoad?.status === 'near_full';

    // 3. Canonical 4-state temperature evaluation (shared with tank-smart-care & RAG)
    const tempEntries = entries.filter(
      (e): e is StockEntry & { tempMin: number; tempMax: number } =>
        e.tempMin !== null && e.tempMax !== null,
    );
    const currentTemp = previewTemp;
    const tempEval = evaluateTankTemperatureState(
      tempEntries.map((e) => ({ min: e.tempMin, max: e.tempMax })),
      currentTemp,
    );
    const overlapMin = tempEval.overlapMin ?? 22;
    const overlapMax = tempEval.overlapMax ?? 26;
    const hasTempOverlap = tempEval.mode !== 'no_overlap';
    const suggestedTemp = tempEval.suggestedTempC;

    const outOfTempEntries = tempEntries.filter(
      (e) => currentTemp < e.tempMin || currentTemp > e.tempMax,
    );
    const hasTempIssue = tempEntries.length > 0 && (outOfTempEntries.length > 0 || !hasTempOverlap);

    const tempDirection = tempEval.direction;

    // 4. Canonical compatibility engine evaluation (deduped by rule.code so duplicate warnings collapse!)
    const nonTempBlocking: TankCompatibilityRule[] = [];
    const nonTempWarnings: TankCompatibilityRule[] = [];
    const seenCodes = new Set<string>();
    const isTempRule = (code: string) => /temp|temperature/i.test(code);
    const collect = (bucket: TankCompatibilityRule[], rule: TankCompatibilityRule) => {
      if (isTempRule(rule.code)) return;
      if (seenCodes.has(rule.code)) return;
      seenCodes.add(rule.code);
      bucket.push(rule);
    };

    if (entries.length >= 2) {
      const residents = entries.map((e) => ({
        species: e.fish,
        record: { quantity: e.quantity },
      }));
      for (let i = 0; i < residents.length; i += 1) {
        const res = evaluateTankCompatibility({
          tank: aquarium,
          scope: 'tank',
          intent: 'record_existing',
          existingSpecies: residents.filter((_, idx) => idx !== i),
          candidateSpecies: residents[i].species,
          candidateQuantity: residents[i].record.quantity,
        });
        for (const r of res.blockingRules) collect(nonTempBlocking, r);
        for (const r of res.warningRules) collect(nonTempWarnings, r);
      }
    }

    const unifiedDecision = deriveUnifiedAquariumDecision({
      aquarium,
      speciesCatalog: fishData,
      previewTempC: currentTemp,
    });

    // Fallback check for clear aggressive/single-housing mix only if engine had no non-temp blocking rules
    const riskyEntries = entries.filter((e) => isPredatorOrAggressive(e.fish));
    const safeEntries = entries.filter((e) => !isPredatorOrAggressive(e.fish));
    const hasBehaviorConflict =
      unifiedDecision.hasBehaviorConflict ||
      nonTempBlocking.length > 0 ||
      (riskyEntries.length > 0 && (safeEntries.length > 0 || riskyEntries.length > 1));

    // 5. Equipment & water change check
    const filterLabel = (aquarium.equipment?.filter || '').trim();
    const hasFilter = Boolean(filterLabel) && !/无|未设置|没有|none/i.test(filterLabel);
    const hasHeater = Boolean(aquarium.equipment?.heater);
    const needsHeater = hasTempOverlap && tempEntries.length > 0 && overlapMin >= 22;
    const equipmentWarnings: string[] = [];
    if (totalCount > 0 && !hasFilter) {
      equipmentWarnings.push(isEn ? 'Missing filter' : '缺过滤设备');
    }
    if (totalCount > 0 && needsHeater && !hasHeater) {
      equipmentWarnings.push(isEn ? 'No heater for warm-water fish' : '喜温鱼缺加热棒');
    }

    const lonelySchoolers = entries.filter((e) => {
      const reviewedMin = getCleanSpeciesProfile(e.fish, isEn).minimumGroupSize;
      return reviewedMin !== null && e.quantity < reviewedMin;
    });

    let waterChangeNote = isEn ? 'No log' : '暂未记录换水';
    if (aquarium.lastWaterChangeDate) {
      const last = new Date(aquarium.lastWaterChangeDate);
      if (Number.isFinite(last.getTime())) {
        const now = new Date();
        if (getLocalDayKey(last) === getLocalDayKey(now)) {
          waterChangeNote = isEn ? 'Changed today' : '今日已换水';
        } else {
          const days = Math.max(1, Math.floor((now.getTime() - last.getTime()) / 86_400_000));
          waterChangeNote = isEn ? `${days}d ago` : `${days} 天前换水`;
        }
      }
    }

    // 6. Clean, human-readable deduplicated advice list
    const adviceItems: AdviceItem[] = [];

    if (hasBehaviorConflict) {
      const primary = nonTempBlocking[0];
      const riskFish = riskyEntries[0]?.fish;
      adviceItems.push({
        id: 'compat-block',
        tone: 'high',
        badge: isEn ? 'Priority' : '优先',
        title: primary
          ? primary.title
          : riskFish
            ? (isEn ? `Separate ${riskFish.name}` : `建议将${riskFish.name}分缸`)
            : (isEn ? 'Resolve tankmate conflict' : '优先处理混养冲突'),
        copy: primary
          ? primary.evidence.replace(/候选物种/g, '缸内物种')
          : isEn
            ? 'Keeping aggressive or predatory species with peaceful tankmates carries ongoing injury risk.'
            : '攻击性或捕食性较强的生物与温和鱼同缸容易发生追咬或受伤，建议尽快分缸。',
        askLabel: isEn ? 'Ask Aqua how to separate safely' : '问 Aqua 怎么安排分缸',
        askPrompt: isEn
          ? `How should I separate conflicting species in "${aquarium.name}"?`
          : `「${aquarium.name}」有混养冲突，怎么安排分缸最稳妥？`,
      });
    }

    if (!hasTempOverlap && tempEntries.length >= 2) {
      adviceItems.push({
        id: 'temp-conflict',
        tone: 'high',
        badge: isEn ? 'Priority' : '优先',
        title: isEn ? 'Incompatible temperature needs' : '缸内生物适温无交集',
        copy: isEn
          ? 'These species cannot share a single comfortable temperature. Consider grouping them into separate tanks.'
          : '当前鱼种的适温区间没有交集，单一水温无法同时照顾，建议按冷暖分开饲养。',
        askLabel: isEn ? 'Ask Aqua how to split by temperature' : '问 Aqua 怎么按水温分缸',
        askPrompt: isEn
          ? `Which fish in "${aquarium.name}" have conflicting temperature ranges?`
          : `「${aquarium.name}」哪些鱼适温冲突，怎么分缸最稳？`,
      });
    } else if (outOfTempEntries.length > 0 && suggestedTemp !== null) {
      const affectedNames = outOfTempEntries.map((e) => e.fish.name).join('、');
      const isWarm = tempDirection === 'high';
      const targetTemp = tempEval.isNarrowOverlap
        ? (tempEval.transitionTempC ?? suggestedTemp)
        : suggestedTemp;
      adviceItems.push({
        id: 'temp-adjust',
        tone: 'high',
        badge: isEn ? 'Priority' : '优先',
        title: tempEval.isNarrowOverlap
          ? (isEn
              ? `Bridge to ${targetTemp}°C first, then plan separate tanks`
              : `先缓调至 ${targetTemp}°C 过渡，长期建议分缸`)
          : (isEn ? `Adjust water temp to ${targetTemp}°C` : `把水温调到 ${targetTemp}°C`),
        copy: tempEval.isNarrowOverlap
          ? (isEn
              ? `${affectedNames} ${outOfTempEntries.length > 1 ? 'are' : 'is'} outside comfort range at ${currentTemp}°C, and the shared ${overlapMin}–${overlapMax}°C window is very narrow. Step by 1–2°C/day toward ${targetTemp}°C short-term and consider splitting.`
              : `${affectedNames}不在当前 ${currentTemp}°C 的舒适区内，且冷/热带鱼共同窗口仅 ${overlapMin}–${overlapMax}°C。短期请每天慢调 1–2°C 先过渡到 ${targetTemp}°C，长期更建议分缸。`)
          : (isEn
              ? `${affectedNames} ${outOfTempEntries.length > 1 ? 'are' : 'is'} outside comfort range at ${currentTemp}°C. Shift ~1–2°C per day so all ${entries.length} species stay comfortable.`
              : `${affectedNames}不在当前 ${currentTemp}°C 的舒适范围内。建议每天慢调 1–2°C，避免温差应激。`),
        askLabel: isEn
          ? `Ask Aqua how to ${isWarm ? 'cool' : 'warm'} safely`
          : `问 Aqua 怎么安全${isWarm ? '降温' : '升温'}`,
        askPrompt: isEn
          ? `How do I safely adjust "${aquarium.name}" from ${currentTemp}°C to ${targetTemp}°C?`
          : `怎么安全把「${aquarium.name}」从 ${currentTemp}°C 缓调到 ${targetTemp}°C？`,
      });
    }

    if (equipmentWarnings.length > 0) {
      adviceItems.push({
        id: 'equipment',
        tone: 'high',
        badge: isEn ? 'Priority' : '优先',
        title: isEn ? `Basic gear: ${equipmentWarnings[0]}` : `补齐基础设备：${equipmentWarnings[0]}`,
        copy: isEn
          ? `Adding ${equipmentWarnings.join(' and ')} helps keep water quality and temperature steady.`
          : `当前配置提示${equipmentWarnings.join('、')}，完善后能明显降低水质波动与应激风险。`,
        askLabel: isEn ? 'Ask Aqua for gear recommendations' : '问 Aqua 配什么规格合适',
        askPrompt: isEn
          ? `What filter or heater fits a ${volumeL > 0 ? `${volumeL}L ` : ''}tank?`
          : `${volumeL > 0 ? `${volumeL}L 缸` : '我这口缸'}该配什么过滤或加热棒？`,
      });
    }

    // Add concise non-temp engine warnings (deduped)
    const lengthWarn = nonTempWarnings.find((w) => /length|size|volume|space/i.test(w.code));
    if (lengthWarn || isOverloaded || isNearFull) {
      adviceItems.push({
        id: 'space',
        tone: isOverloaded ? 'high' : 'mid',
        badge: isOverloaded ? (isEn ? 'Priority' : '优先') : (isEn ? 'Watch' : '留意'),
        title: isOverloaded
          ? (isEn ? 'Tank stocking is crowded' : '缸内密度偏高')
          : (isEn ? 'Avoid adding many more fish' : '暂缓大幅加鱼'),
        copy: isEn
          ? `${volumeL > 0 ? `${volumeL}L` : 'Current tank'} is slightly tight for horizontal swimming; keep current ${totalCount} livestock steady or add slowly.`
          : `${volumeL > 0 ? `${volumeL}L ` : ''}缸体横向活动空间略紧，现有 ${totalCount} 条生物够用，后续如需补鱼建议少量分批。`,
      });
    }

    if (lonelySchoolers.length > 0 && adviceItems.length < 3) {
      const target = lonelySchoolers[0];
      adviceItems.push({
        id: 'schooling',
        tone: 'mid',
        badge: isEn ? 'Watch' : '留意',
        title: isEn ? `${target.fish.name} prefers a small group` : `${target.fish.name}数量偏少`,
        copy: isEn
          ? `Only ${target.quantity} recorded. Schooling fish feel calmer in groups of 5+ when tank space allows.`
          : `目前仅记录 ${target.quantity} 条，群游鱼在空间允许下凑到 5 条以上会更有安全感。`,
      });
    }

    // All good fallback row
    if (adviceItems.length === 0) {
      adviceItems.push({
        id: 'all-good',
        tone: 'ok',
        badge: isEn ? 'Healthy' : '正常',
        title:
          tempEntries.length > 0
            ? (isEn ? `Keep temperature at ${currentTemp}°C` : `保持 ${currentTemp}°C 即可`)
            : (isEn ? 'Tank setup looks balanced' : '当前配置与混养状态良好'),
        copy:
          entries.length === 0
            ? (isEn ? 'Empty tank is ready. Add species to get tailored advice.' : '当前为空缸，加入鱼种后会自动生成针对性体检建议。')
            : (isEn
                ? `All ${entries.length} species fit well together. Keep water changes consistent (${waterChangeNote}).`
                : `缸内 ${entries.length} 种生物当前适配良好，保持规律换水（${waterChangeNote}）并留意新鱼检疫即可。`),
      });
    }

    // 7. Verdict Hero copy (truthful, never recommends separating when temp is the real fix!)
    const priorityCount = adviceItems.filter((i) => i.tone === 'high').length;
    let heroTone: 'warn' | 'ok' = priorityCount > 0 ? 'warn' : 'ok';
    let heroBadge =
      priorityCount > 0
        ? (isEn ? `${priorityCount} priority fix${priorityCount > 1 ? 'es' : ''}` : `优先调整 ${priorityCount} 项`)
        : (isEn ? 'Well balanced' : '整体适配良好');
    let heroTitle = '';
    let heroDesc = '';

    if (entries.length === 0) {
      heroTone = 'ok';
      heroBadge = isEn ? 'Ready' : '空缸就绪';
      heroTitle = isEn ? 'Empty tank ready for setup' : '空缸准备就绪，可以开始挑鱼';
      heroDesc = isEn
        ? 'Confirm tank size and target temperature, then pick compatible species.'
        : '确认好缸体尺寸与目标水温后，就可以挑选适配的鱼种入缸。';
    } else if (hasBehaviorConflict) {
      const top = adviceItems[0];
      heroTitle = top.title;
      heroDesc = top.copy;
    } else if (!hasTempOverlap && tempEntries.length >= 2) {
      heroTitle = isEn ? 'Separate cold- and warm-water species' : '缸内生物适温无交集，建议按冷暖分缸';
      heroDesc = isEn
        ? 'No single water temperature keeps every species in this tank comfortable.'
        : '当前生物没有共同舒适水温区间，单一温度无法兼顾所有成员。';
    } else if (outOfTempEntries.length > 0 && suggestedTemp !== null) {
      const affectedNames = outOfTempEntries.map((e) => e.fish.name).join('、');
      const overlapSpan = tempEval.overlapSpan ?? (overlapMax - overlapMin);
      const isNarrowOverlap = tempEval.isNarrowOverlap;
      const transitionTemp = tempEval.transitionTempC ?? suggestedTemp;
      const tempDelta = tempEval.tempDelta ?? Math.abs(currentTemp - transitionTemp);
      const isLargeShift = tempEval.isLargeShift;

      if (isNarrowOverlap) {
        heroTitle = isEn
          ? `Very narrow shared window (${overlapMin}–${overlapMax}°C); splitting is safer long-term`
          : `共同温区极窄（${overlapMin}–${overlapMax}°C），长期建议按冷暖分缸`;
        heroDesc = isEn
          ? `Current ${currentTemp}°C is ${tempDirection === 'high' ? 'above' : 'below'} ${affectedNames}'s range. Step ${tempDirection === 'high' ? 'down' : 'up'} gradually by 1–2°C/day to ${transitionTemp}°C as a short-term bridge, then separate cool- and warm-water fish.`
          : `当前 ${currentTemp}°C ${tempDirection === 'high' ? '超出' : '低于'} ${affectedNames} 的舒适区，但冷/热带鱼共同窗口仅 ${overlapSpan}°C、容错很低；短期可每天慢${tempDirection === 'high' ? '降' : '升'} 1–2°C 先过渡到 ${transitionTemp}°C，长期更建议分缸。`;
      } else if (isLargeShift) {
        heroTitle = isEn
          ? `Gradually shift temp to ${suggestedTemp}°C over several days`
          : `分几天将水温缓慢调到 ${suggestedTemp}°C`;
        heroDesc = isEn
          ? `Current ${currentTemp}°C is ${tempDelta}°C off for ${affectedNames}. Adjust no more than 1–2°C per day to avoid temperature shock.`
          : `当前 ${currentTemp}°C ${tempDirection === 'high' ? '超出' : '低于'} ${affectedNames} 的舒适区间（相差 ${tempDelta}°C），请每天慢调 1–2°C，避免温差应激。`;
      } else {
        heroTitle = isEn
          ? `Adjust temp to ${suggestedTemp}°C to fit all ${entries.length} species`
          : `把水温微调到 ${suggestedTemp}°C，${entries.length} 种鱼都能兼顾`;
        heroDesc = isEn
          ? `Current ${currentTemp}°C is ${tempDirection === 'high' ? 'above' : 'below'} comfort range for ${affectedNames}. A small adjustment resolves this without splitting.`
          : `当前 ${currentTemp}°C ${tempDirection === 'high' ? '超出' : '低于'} ${affectedNames} 的舒适区间，不必急着分缸，微调水温即可化解冲突。`;
      }
    } else if (equipmentWarnings.length > 0) {
      heroTitle = isEn ? `Add ${equipmentWarnings[0].toLowerCase()}` : `先补齐「${equipmentWarnings[0]}」`;
      heroDesc = isEn
        ? 'Livestock compatibility looks fine; stabilizing basic equipment comes first.'
        : '缸内生物相处基本稳定，先补齐基础设备更能保证长期健康。';
    } else {
      heroTitle = isEn
        ? `${currentTemp}°C suits all ${entries.length} species well`
        : `${currentTemp}°C 刚刚好，${entries.length} 种鱼都能安心共处`;
      heroDesc = isEn
        ? `Temperature stays within the shared ${overlapMin}–${overlapMax}°C window. ${waterChangeNote}.`
        : `当前水温落在 ${overlapMin}–${overlapMax}°C 共同舒适区内，无需分缸；${waterChangeNote}。`;
    }

    const tempKpiVal =
      tempEntries.length === 0
        ? (baseTemp > 0 ? `${currentTemp}°C` : isEn ? 'Unset' : '未设置')
        : hasTempIssue
          ? `${currentTemp}°C ${tempDirection === 'high' ? (isEn ? 'High' : '偏高') : (isEn ? 'Low' : '偏低')}`
          : `${currentTemp}°C ${isEn ? 'Ideal' : '舒适'}`;

    const spaceKpiVal =
      volumeL > 0
        ? isOverloaded
          ? `${volumeL}L ${isEn ? 'Tight' : '偏挤'}`
          : isNearFull
            ? `${volumeL}L ${isEn ? 'Snug' : '偏紧'}`
            : `${volumeL}L ${isEn ? 'Good' : '充裕'}`
        : (isEn ? 'Unset' : '未填尺寸');

    const ctaLabel =
      entries.length > 0 && hasTempOverlap && outOfTempEntries.length > 0 && suggestedTemp !== null
        ? (isEn ? `Set tank temp to ${suggestedTemp}°C` : `去鱼缸将水温设为 ${suggestedTemp}°C`)
        : hasBehaviorConflict
          ? (isEn ? 'Manage tankmates in My Tank' : '去鱼缸调整分缸')
          : (isEn ? `Open "${aquarium.name}"` : `去「${aquarium.name}」查看配置`);

    return {
      entries,
      tempEntries,
      totalCount,
      volumeL,
      overlapMin,
      overlapMax,
      hasTempOverlap,
      suggestedTemp,
      currentTemp,
      outOfTempEntries,
      hasTempIssue,
      adviceItems: adviceItems.slice(0, 3),
      heroTone,
      heroBadge,
      heroTitle,
      heroDesc,
      tempKpiVal,
      tempKpiTone: hasTempIssue ? 'warn' : 'good',
      spaceKpiVal,
      spaceKpiTone: isOverloaded ? 'warn' : isNearFull ? 'caution' : 'good',
      memberKpiVal:
        hasBehaviorConflict
          ? (isEn ? `${entries.length} species · Conflict` : `${entries.length} 种 · 有冲突`)
          : hasTempIssue
            ? (isEn ? `${entries.length} species · Temp off` : `${entries.length} 种 · 温区待调`)
            : (isEn ? `${entries.length} species · ${unifiedDecision.relationshipBadgeEn}` : `${entries.length} 种 · ${unifiedDecision.relationshipBadgeZh}`),
      memberKpiTone: hasBehaviorConflict || hasTempIssue ? 'warn' : 'good',
      ctaLabel,
    };
  }, [aquarium, isEn, previewTemp]);

  // Dynamic chart scale covering all species ranges + previewTemp
  const scaleMin = useMemo(() => {
    const mins = report.tempEntries.map((e) => e.tempMin);
    const rawMin = mins.length > 0 ? Math.min(...mins, report.currentTemp) : 18;
    return Math.min(18, Math.floor(rawMin / 2) * 2);
  }, [report.tempEntries, report.currentTemp]);

  const scaleMax = useMemo(() => {
    const maxs = report.tempEntries.map((e) => e.tempMax);
    const rawMax = maxs.length > 0 ? Math.max(...maxs, report.currentTemp) : 30;
    return Math.max(30, Math.ceil(rawMax / 2) * 2);
  }, [report.tempEntries, report.currentTemp]);

  const toPct = (v: number) =>
    Math.max(0, Math.min(100, ((v - scaleMin) / Math.max(1, scaleMax - scaleMin)) * 100));

  const targetLinePct = toPct(report.currentTemp);
  const overlapLeftPct = toPct(report.overlapMin);
  const overlapWidthPct = Math.max(0, toPct(report.overlapMax) - overlapLeftPct);
  const midTickA = Math.round(scaleMin + (scaleMax - scaleMin) / 3);
  const midTickB = Math.round(scaleMin + ((scaleMax - scaleMin) * 2) / 3);

  return (
    <div data-testid="tank-health-dashboard-card" className="w-full space-y-4">
      {/* 1. Editorial Verdict Hero */}
      <div
        className={`relative overflow-hidden rounded-[22px] border border-[#16343F]/[0.08] bg-gradient-to-br from-white to-[#F7FBFC] p-4 sm:p-5 shadow-[0_8px_26px_-14px_rgba(22,52,63,0.10)]`}
      >
        <div
          className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full blur-2xl"
          style={{
            background:
              report.heroTone === 'ok'
                ? 'rgba(29, 127, 95, 0.12)'
                : 'rgba(200, 75, 62, 0.10)',
          }}
        />
        <div
          className={`relative inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wide ${
            report.heroTone === 'ok' ? 'text-[#1D7F5F]' : 'text-[#C84B3E]'
          }`}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-current" />
          <span>{report.heroBadge}</span>
        </div>

        <h3 className="relative mt-2 font-serif text-[19px] sm:text-[21px] font-bold leading-snug tracking-tight text-[#16343F]">
          {report.heroTitle}
        </h3>
        <p className="relative mt-1.5 text-[12.5px] leading-relaxed text-[#4A636D]">
          {report.heroDesc}
        </p>

        <div className="relative mt-4 grid grid-cols-3 gap-2 border-t border-[#16343F]/[0.06] pt-3.5">
          <div className="min-w-0">
            <div className="text-[10.5px] font-medium text-[#8397A0]">
              {isEn ? 'Target temp' : '目标水温'}
            </div>
            <div
              className={`mt-0.5 truncate text-[13px] font-bold tabular-nums ${
                report.tempKpiTone === 'warn' ? 'text-[#C84B3E]' : 'text-[#1D7F5F]'
              }`}
            >
              {report.tempKpiVal}
            </div>
          </div>
          <div className="min-w-0">
            <div className="text-[10.5px] font-medium text-[#8397A0]">
              {isEn ? 'Tank volume' : '有效水体'}
            </div>
            <div
              className={`mt-0.5 truncate text-[13px] font-bold tabular-nums ${
                report.spaceKpiTone === 'warn'
                  ? 'text-[#C84B3E]'
                  : report.spaceKpiTone === 'caution'
                    ? 'text-[#B4690E]'
                    : 'text-[#1D7F5F]'
              }`}
            >
              {report.spaceKpiVal}
            </div>
          </div>
          <div className="min-w-0">
            <div className="text-[10.5px] font-medium text-[#8397A0]">
              {isEn ? 'Tankmates' : '缸内成员'}
            </div>
            <div
              className={`mt-0.5 truncate text-[13px] font-bold ${
                report.memberKpiTone === 'warn' ? 'text-[#C84B3E]' : 'text-[#1D7F5F]'
              }`}
            >
              {report.memberKpiVal}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Interactive Temperature Overlap Chart */}
      {report.tempEntries.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-baseline justify-between px-0.5">
            <span className="text-[13px] font-bold text-[#16343F]">
              {isEn ? 'Temperature overlap' : '水温适配重叠图'}
            </span>
            <span className="text-[11px] text-[#8397A0]">
              {isEn ? 'Tap − / + to preview' : '点 − / + 试调目标水温'}
            </span>
          </div>

          <div className="rounded-[20px] border border-[#16343F]/[0.08] bg-white p-4">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-baseline gap-2 min-w-0">
                <span className="text-[24px] font-light tracking-tight text-[#16343F] tabular-nums leading-none">
                  {report.currentTemp}°C
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold whitespace-nowrap ${
                    report.hasTempIssue
                      ? 'bg-[#FDF2F1] text-[#C84B3E]'
                      : 'bg-[#EDF7F3] text-[#1D7F5F]'
                  }`}
                >
                  {!report.hasTempOverlap
                    ? (isEn ? 'No overlap' : '区间无交集')
                    : report.outOfTempEntries.length > 0
                      ? (isEn
                          ? `${report.outOfTempEntries.length} out of range`
                          : `超出 ${report.outOfTempEntries.length} 种鱼范围`)
                      : (isEn ? 'All comfortable' : `${report.tempEntries.length} 种鱼均舒适`)}
                </span>
              </div>

              <div className="inline-flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  aria-label={isEn ? 'Lower temperature' : '降温'}
                  onClick={() => setPreviewTemp((t) => Math.max(scaleMin, t - 1))}
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-[#16343F]/10 bg-[#F6F8F9] text-[14px] font-semibold text-[#16343F] hover:bg-[#ECF4F6] cursor-pointer"
                >
                  −
                </button>
                <button
                  type="button"
                  aria-label={isEn ? 'Raise temperature' : '升温'}
                  onClick={() => setPreviewTemp((t) => Math.min(scaleMax, t + 1))}
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-[#16343F]/10 bg-[#F6F8F9] text-[14px] font-semibold text-[#16343F] hover:bg-[#ECF4F6] cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            <div className="relative pt-4 pb-1">
              {/* Background overlay container aligned with bar column */}
              <div className="pointer-events-none absolute inset-y-0 left-[82px] right-[52px]">
                {report.hasTempOverlap && overlapWidthPct > 0 && (
                  <div
                    className="absolute top-2 bottom-5 rounded-md border-x border-dashed border-[#0F6E85]/30 bg-gradient-to-b from-[#0F6E85]/10 to-[#0F6E85]/[0.03]"
                    style={{ left: `${overlapLeftPct}%`, width: `${overlapWidthPct}%` }}
                  >
                    <span className="absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap text-[9.5px] font-bold text-[#0F6E85]">
                      {isEn ? 'Shared zone' : '共同舒适区'}
                    </span>
                  </div>
                )}
                <div
                  className="absolute top-2 bottom-5 w-[2px] -translate-x-1/2 rounded-full transition-all duration-200"
                  style={{
                    left: `${targetLinePct}%`,
                    backgroundColor: report.hasTempIssue ? '#C84B3E' : '#1D7F5F',
                  }}
                >
                  <span
                    className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full ring-2 ring-white"
                    style={{
                      backgroundColor: report.hasTempIssue ? '#C84B3E' : '#1D7F5F',
                    }}
                  />
                </div>
              </div>

              <div className="relative z-10 space-y-2.5">
                {report.tempEntries.map((entry) => {
                  const outside =
                    report.currentTemp < entry.tempMin || report.currentTemp > entry.tempMax;
                  const left = toPct(entry.tempMin);
                  const width = Math.max(4, toPct(entry.tempMax) - left);
                  return (
                    <div
                      key={entry.fish.id}
                      className="grid grid-cols-[72px_1fr_42px] items-center gap-2.5"
                    >
                      <button
                        type="button"
                        onClick={() => onOpenSpecies?.(entry.fish.id)}
                        className="truncate text-left text-[11.5px] font-semibold text-[#16343F] hover:text-[#0F6E85] cursor-pointer"
                        title={entry.fish.name}
                      >
                        {entry.fish.name}
                      </button>
                      <div className="relative h-2 rounded-full bg-[#EDF2F4]">
                        <div
                          className={`absolute inset-y-0 rounded-full ${
                            outside
                              ? 'bg-gradient-to-r from-[#F1B3AC] to-[#C84B3E]'
                              : 'bg-gradient-to-r from-[#9AD1DE] to-[#0F6E85]'
                          }`}
                          style={{ left: `${left}%`, width: `${width}%` }}
                        />
                      </div>
                      <span className="text-right text-[10.5px] text-[#8397A0] tabular-nums whitespace-nowrap">
                        {entry.tempMin}–{entry.tempMax}°C
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="mt-2 grid grid-cols-[72px_1fr_42px] gap-2.5">
                <span />
                <div className="flex justify-between text-[10px] text-[#8397A0] tabular-nums">
                  <span>{scaleMin}°C</span>
                  <span>{midTickA}°C</span>
                  <span>{midTickB}°C</span>
                  <span>{scaleMax}°C</span>
                </div>
                <span />
              </div>
            </div>

            {report.hasTempOverlap && report.suggestedTemp !== null && (
              <div className="mt-3 flex items-center justify-between gap-2 border-t border-dashed border-[#16343F]/10 pt-2.5 text-[11.5px] text-[#4A636D]">
                <span>
                  {isEn ? 'Shared range: ' : '共同舒适区：'}
                  <strong className="font-semibold text-[#16343F] tabular-nums">
                    {report.overlapMin}–{report.overlapMax}°C
                  </strong>
                </span>
                {report.outOfTempEntries.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setPreviewTemp(report.suggestedTemp!)}
                    className="rounded-full bg-[#ECF4F6] px-2.5 py-1 text-[11px] font-bold text-[#0F6E85] hover:bg-[#DFEEF1] cursor-pointer"
                  >
                    {isEn ? `Try ${report.suggestedTemp}°C` : `设为建议值 ${report.suggestedTemp}°C`}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. Full-Width Editorial Action List (Zero Nested Boxes) */}
      <div className="space-y-2">
        <div className="flex items-baseline justify-between px-0.5">
          <span className="text-[13px] font-bold text-[#16343F]">
            {isEn ? 'Recommended steps' : '建议先处理'}
          </span>
          <span className="text-[11px] text-[#8397A0] tabular-nums">
            {isEn ? `${report.adviceItems.length} item${report.adviceItems.length > 1 ? 's' : ''}` : `${report.adviceItems.length} 项`}
          </span>
        </div>

        <div className="overflow-hidden rounded-[20px] border border-[#16343F]/[0.08] bg-white divide-y divide-[#16343F]/[0.05]">
          {report.adviceItems.map((item) => (
            <div key={item.id} className="px-4 py-3.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`h-[7px] w-[7px] shrink-0 rounded-full ${
                      item.tone === 'high'
                        ? 'bg-[#C84B3E]'
                        : item.tone === 'mid'
                          ? 'bg-[#B4690E]'
                          : 'bg-[#1D7F5F]'
                    }`}
                  />
                  <span className="truncate text-[13.5px] font-bold text-[#16343F]">
                    {item.title}
                  </span>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-bold ${
                    item.tone === 'high'
                      ? 'bg-[#FDF2F1] text-[#C84B3E]'
                      : item.tone === 'mid'
                        ? 'bg-[#FEF7EB] text-[#B4690E]'
                        : 'bg-[#EDF7F3] text-[#1D7F5F]'
                  }`}
                >
                  {item.badge}
                </span>
              </div>

              <p className="text-[12.5px] leading-relaxed text-[#4A636D]">
                {item.copy}
              </p>

              {item.askLabel && item.askPrompt && (
                <button
                  type="button"
                  onClick={() => onAskFollowUp(item.askPrompt!)}
                  className="inline-flex items-center gap-0.5 pt-0.5 text-[12px] font-semibold text-[#0F6E85] hover:underline cursor-pointer"
                >
                  <span>{item.askLabel}</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 4. Primary Action Button */}
      <button
        type="button"
        onClick={onOpenAquarium}
        className="flex h-10 w-full items-center justify-center gap-1.5 rounded-full bg-[#16343F] px-4 text-[13px] font-bold text-white transition hover:bg-[#1E4250] active:scale-[0.985] cursor-pointer"
      >
        <span>{report.ctaLabel}</span>
        <ArrowRight className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
