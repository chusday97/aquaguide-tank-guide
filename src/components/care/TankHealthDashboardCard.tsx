import { useMemo } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import type { Aquarium, Fish } from '../../types';
import { runtimeFishData as fishData } from '../../data/runtimeContentCatalog';
import { getCleanSpeciesProfile, getCleanTankMetrics } from '../../services/aquarium/clean-profile.service';
import { evaluateTankStockingLoad } from '../../services/aquarium/tank-space-standard.service';
import { getSpeciesImageClass, getSpeciesImageSurfaceClass, getSpeciesVisualSources } from '../../lib/speciesVisual';
import { getLocalDayKey } from '../../services/diagnosis/diagnosis-records.service';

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
};

type ConflictSummary = {
  safeGroup: StockEntry[];
  riskyGroup: StockEntry[];
  badgeText: string;
  headline: string;
  subline: string;
  ctaLabel: string;
};

const TURTLE_OR_PREDATOR_REGEX = /龟|鳖|蟹|螯虾|龙虾|鳄|雷龙|地图|罗汉|鹦鹉|招财|银龙|红龙|虎鱼|狗头|潜水艇|斗鱼/;
const SCHOOLING_REGEX = /红绿灯|宝莲灯|蓝眼灯|三角灯|红鼻剪刀|黑莲灯|樱桃灯|斑马|白云金丝|鼠鱼|熊猫鼠|咖啡鼠|金苔鼠|灯鱼/;

function isPredatorOrTurtle(fish: Fish): boolean {
  const text = `${fish.name} ${fish.category || ''} ${fish.housingReason || ''}`;
  return (
    TURTLE_OR_PREDATOR_REGEX.test(text) ||
    fish.housingMode === '建议单养' ||
    getCleanSpeciesProfile(fish).temperamentKey === 'aggressive'
  );
}

function isSmallPeacefulFish(fish: Fish): boolean {
  return !isPredatorOrTurtle(fish) && getCleanSpeciesProfile(fish).temperamentKey === 'peaceful';
}

export function TankHealthDashboardCard({
  aquarium,
  isEn,
  onAskFollowUp,
  onOpenAquarium,
  onOpenSpecies,
}: TankHealthDashboardProps) {
  const report = useMemo(() => {
    // 1. Aggregate stocked species
    const qtyMap = new Map<string, number>();
    for (const item of aquarium.fishes || []) {
      qtyMap.set(item.fishId, (qtyMap.get(item.fishId) || 0) + (item.quantity || 1));
    }
    const entries: StockEntry[] = [];
    qtyMap.forEach((quantity, fishId) => {
      const fish = fishData.find((f) => f.id === fishId);
      if (fish) entries.push({ fish, quantity });
    });

    const totalCount = entries.reduce((sum, e) => sum + e.quantity, 0);

    // 2. Unified effective water volume & real stocking load (matches /aquarium Care page)
    const cleanMetrics = getCleanTankMetrics(aquarium);
    const volumeL = cleanMetrics.effectiveLiters;
    const spaceLoad = evaluateTankStockingLoad(aquarium, fishData);
    const isCrowded = spaceLoad?.status === 'overloaded' || spaceLoad?.status === 'near_full';

    // 3. Detect high-risk conflicts (e.g. turtle/predator + peaceful small fish)
    const riskyEntries = entries.filter((e) => isPredatorOrTurtle(e.fish));
    const safeEntries = entries.filter((e) => !isPredatorOrTurtle(e.fish));
    const hasMixedConflict =
      riskyEntries.length > 0 && (safeEntries.length > 0 || riskyEntries.length > 1);

    let conflict: ConflictSummary | null = null;
    if (hasMixedConflict) {
      const primaryRisk = riskyEntries[0].fish;
      const isTurtle = /龟|鳖/.test(`${primaryRisk.name} ${primaryRisk.category}`);
      const badgeText = isEn
        ? isTurtle ? 'Predation risk' : 'Aggression risk'
        : isTurtle ? '捕食风险' : '追咬风险';
      const headline = isEn
        ? `${primaryRisk.name} puts tankmates at risk`
        : `${primaryRisk.name}${isTurtle ? '咬鱼' : '混养冲突'}是头号高危项`;
      const subline = isEn
        ? `Separating ${primaryRisk.name} lifts your tank score immediately.`
        : `给${primaryRisk.name}单独分缸后，整缸健康分可大幅提升`;
      conflict = {
        safeGroup: safeEntries.length > 0 ? safeEntries : [riskyEntries[1]].filter(Boolean),
        riskyGroup: safeEntries.length > 0 ? riskyEntries : [riskyEntries[0]],
        badgeText,
        headline,
        subline,
        ctaLabel: isEn ? `Separate ${primaryRisk.name} in My Tank` : `去鱼缸为${primaryRisk.name}分缸`,
      };
    }

    // 4. Temperature comfort window intersection (via unified clean-profile)
    const currentTemp = Number(aquarium.targetTemperature) || 0;
    const tempRanges = entries
      .map((e) => {
        const r = getCleanSpeciesProfile(e.fish).tempRange;
        return r ? ([r.min, r.max] as [number, number]) : null;
      })
      .filter((r): r is [number, number] => Boolean(r));

    const safeMin = tempRanges.length > 0 ? Math.max(...tempRanges.map((r) => r[0])) : 22;
    const safeMax = tempRanges.length > 0 ? Math.min(...tempRanges.map((r) => r[1])) : 26;
    const validOverlap = safeMin <= safeMax;
    const comfortMin = validOverlap ? safeMin : 22;
    const comfortMax = validOverlap ? safeMax : 25;

    let tempStatus: 'ok' | 'edge_high' | 'edge_low' | 'out_high' | 'out_low' | 'unset' = 'unset';
    let tempHint = isEn ? 'Temperature not set' : '暂未设置目标水温';
    if (currentTemp > 0) {
      if (currentTemp > comfortMax) {
        tempStatus = 'out_high';
        tempHint = isEn ? `Current ${currentTemp}°C · Too warm` : `当前 ${currentTemp}°C · 偏高`;
      } else if (currentTemp < comfortMin) {
        tempStatus = 'out_low';
        tempHint = isEn ? `Current ${currentTemp}°C · Too cool` : `当前 ${currentTemp}°C · 偏低`;
      } else if (currentTemp >= comfortMax && comfortMax - comfortMin >= 2) {
        tempStatus = 'edge_high';
        tempHint = isEn ? `Current ${currentTemp}°C · At upper limit` : `当前 ${currentTemp}°C · 踩上限`;
      } else if (currentTemp <= comfortMin && comfortMax - comfortMin >= 2) {
        tempStatus = 'edge_low';
        tempHint = isEn ? `Current ${currentTemp}°C · At lower limit` : `当前 ${currentTemp}°C · 踩下限`;
      } else {
        tempStatus = 'ok';
        tempHint = isEn ? `Current ${currentTemp}°C · Ideal` : `当前 ${currentTemp}°C · 舒适`;
      }
    }

    // 5. Schooling check
    const lonelySchoolers = entries.filter(
      (e) => SCHOOLING_REGEX.test(e.fish.name) && e.quantity < 5,
    );

    // 6. Water change status
    let waterChangeNote = isEn ? 'No water change logged' : '暂未记录换水';
    let waterChangeGood = false;
    if (aquarium.lastWaterChangeDate) {
      const last = new Date(aquarium.lastWaterChangeDate);
      if (Number.isFinite(last.getTime())) {
        const now = new Date();
        if (getLocalDayKey(last) === getLocalDayKey(now)) {
          waterChangeNote = isEn ? 'Changed today' : '今日已换水';
          waterChangeGood = true;
        } else {
          const days = Math.max(1, Math.floor((now.getTime() - last.getTime()) / 86_400_000));
          waterChangeNote = isEn ? `Changed ${days}d ago` : `${days}天前换水`;
          waterChangeGood = days <= 10;
        }
      }
    }

    // 7. Unified space assessment (matches evaluateTankStockingLoad on /aquarium)
    const spaceNote =
      volumeL > 0
        ? totalCount === 0
          ? isEn ? `${volumeL}L empty tank` : `${volumeL}L 空缸待入鱼`
          : spaceLoad?.status === 'overloaded'
            ? isEn ? `${volumeL}L · Crowded` : `${volumeL}L 密度偏高`
            : spaceLoad?.status === 'near_full'
              ? isEn ? `${volumeL}L · Near limit` : `${volumeL}L 空间偏紧`
              : isEn ? `${volumeL}L · Spacious` : `${volumeL}L 空间充裕`
        : isEn ? 'Tank size unset' : '未填鱼缸尺寸';

    // 8. Honest health score (0-100)
    let score = 96;
    if (conflict) score -= 28;
    if (spaceLoad?.status === 'overloaded') score -= 12;
    else if (spaceLoad?.status === 'near_full') score -= 6;
    if (tempStatus === 'out_high' || tempStatus === 'out_low') score -= 14;
    else if (tempStatus === 'edge_high' || tempStatus === 'edge_low') score -= 6;
    if (lonelySchoolers.length > 0) score -= 5;
    if (volumeL === 0) score -= 5;
    if (!waterChangeGood && totalCount > 0) score -= 4;
    score = Math.max(28, Math.min(98, score));

    const projectedScore = conflict ? Math.min(96, score + 28) : score;
    const scoreTone: 'red' | 'amber' | 'green' =
      score < 60 ? 'red' : score < 82 ? 'amber' : 'green';
    const scoreTag =
      scoreTone === 'red'
        ? (isEn ? 'Urgent' : '需尽快处理')
        : scoreTone === 'amber'
          ? (isEn ? 'Attention' : '需微调')
          : (isEn ? 'Healthy' : '状态良好');

    const headline = conflict
      ? conflict.headline
      : entries.length === 0
        ? (isEn ? 'Empty tank ready for setup' : '空缸准备就绪，可以开始挑鱼')
        : tempStatus === 'out_high' || tempStatus === 'out_low'
          ? (isEn ? 'Adjust water temperature first' : '优先微调当前水温')
          : lonelySchoolers.length > 0
            ? (isEn ? `${lonelySchoolers[0].fish.name} prefers a small group` : `整体稳定，${lonelySchoolers[0].fish.name}偏孤单`)
            : (isEn ? 'Your tank balance looks great' : '整缸配置与混养状态良好');

    const subline = conflict
      ? (isEn
          ? `Separating ${conflict.riskyGroup[0].fish.name} lifts score to ${projectedScore}`
          : `给${conflict.riskyGroup[0].fish.name}分缸后，整缸健康分可升至 ${projectedScore} 分`)
      : entries.length === 0
        ? (isEn ? 'Set tank size and temp, then explore compatible beginner fish.' : '确认尺寸与水温后，就可以挑选适配的新手鱼入缸。')
        : (isEn ? `${volumeL > 0 ? `${volumeL}L · ` : ''}${totalCount} livestock · ${waterChangeNote}` : `${spaceNote} · ${waterChangeNote}`);

    // 9. Dynamic natural follow-up chips (these trigger real focused AI answers)
    const followUps: string[] = [];
    if (conflict) {
      const riskName = conflict.riskyGroup[0].fish.name;
      followUps.push(
        isEn ? `How do I set up a separate tank for ${riskName}?` : `${riskName}单独开缸要准备什么？`,
      );
    }
    if (tempStatus === 'edge_high' || tempStatus === 'out_high') {
      const target = Math.max(comfortMin, comfortMax - 1);
      followUps.push(
        isEn ? `How do I safely lower temp to ${target}°C?` : `怎么安全把水温降到 ${target}°C？`,
      );
    }
    if (lonelySchoolers.length > 0) {
      const name = lonelySchoolers[0].fish.name;
      followUps.push(
        isCrowded
          ? (isEn
              ? `${name} needs buddies but ${volumeL}L is tight — what should I do?`
              : `${name}缺同伴但 ${volumeL > 0 ? `${volumeL}L缸` : '这口缸'}偏挤，怎么调整？`)
          : (isEn
              ? `How many ${name} fit comfortably in ${volumeL || 35}L?`
              : `${volumeL > 0 ? `${volumeL}L缸` : '我这口缸'}补几条${name}合适？`),
      );
    }
    if (followUps.length < 2) {
      followUps.push(
        isEn ? `What weekly maintenance routine fits ${aquarium.name}?` : `「${aquarium.name}」每周怎么换水喂食最省心？`,
      );
    }

    return {
      entries,
      totalCount,
      volumeL,
      conflict,
      currentTemp,
      comfortMin,
      comfortMax,
      tempStatus,
      tempHint,
      lonelySchoolers,
      waterChangeNote,
      waterChangeGood,
      spaceNote,
      score,
      scoreTone,
      scoreTag,
      headline,
      subline,
      followUps: followUps.slice(0, 3),
    };
  }, [aquarium, isEn]);

  // Ruler coordinates (scale 18°C to 30°C)
  const scaleMin = 18;
  const scaleMax = 30;
  const clampPct = (val: number) => Math.max(0, Math.min(100, ((val - scaleMin) / (scaleMax - scaleMin)) * 100));
  const safeLeftPct = clampPct(report.comfortMin);
  const safeWidthPct = Math.max(8, clampPct(report.comfortMax) - safeLeftPct);
  const pinPct = report.currentTemp > 0 ? clampPct(report.currentTemp) : null;

  const ringCircumference = 2 * Math.PI * 30;
  const ringDash = (report.score / 100) * ringCircumference;
  const ringColor =
    report.scoreTone === 'red' ? '#EF4444' : report.scoreTone === 'amber' ? '#F59E0B' : '#10B981';

  return (
    <div
      data-testid="tank-health-dashboard-card"
      className="w-full rounded-[24px] bg-gradient-to-b from-[#FFFFFF] via-[#FAFDFE] to-[#F4F8FA] p-4 ring-1 ring-[#162A33]/[0.07] shadow-[0_12px_32px_-16px_rgba(22,42,51,0.14)]"
    >
      {/* 1. Score Ring + Primary Verdict */}
      <div className="flex items-center gap-3.5">
        <div className="relative h-[72px] w-[72px] shrink-0">
          <svg width="72" height="72" viewBox="0 0 72 72" aria-hidden="true">
            <circle cx="36" cy="36" r="30" fill="none" stroke="#E8F0F3" strokeWidth="4.5" />
            <circle
              cx="36"
              cy="36"
              r="30"
              fill="none"
              stroke={ringColor}
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeDasharray={`${ringDash} ${ringCircumference}`}
              transform="rotate(-90 36 36)"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-[24px] font-extralight leading-none tracking-tight text-[#162A33] tabular-nums">
              {report.score}
            </span>
            <span
              className="mt-1 text-[9.5px] font-semibold leading-none"
              style={{ color: ringColor }}
            >
              {report.scoreTag}
            </span>
          </div>
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-serif text-[15.5px] font-bold leading-snug text-[#162A33]">
            {report.headline}
          </h3>
          <p className="mt-1 text-[11.5px] leading-relaxed text-[#6B828C]">
            {report.subline}
          </p>
        </div>
      </div>

      {/* 2. Visual Species Relationship Graph */}
      {report.entries.length > 0 && (
        <div className="mt-4 border-t border-[#162A33]/[0.06] pt-3.5">
          <div className="mb-2.5 flex items-center justify-between text-[11px]">
            <span className="font-medium text-[#7B929C]">
              {isEn ? 'Tankmate relationship' : '缸内生物关系图'}
            </span>
            <span className={report.conflict ? 'font-semibold text-rose-600' : 'font-medium text-emerald-600'}>
              {report.conflict
                ? (isEn ? '1 high-risk conflict' : '1 处高危冲突')
                : (isEn ? 'Compatible group' : '相处融洽')}
            </span>
          </div>

          {report.conflict ? (
            <div className="flex items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#0EA5E9]/18 bg-[#F4F9FC] px-2.5 py-2">
                {report.conflict.safeGroup.slice(0, 3).map(({ fish, quantity }) => (
                  <button
                    key={fish.id}
                    type="button"
                    onClick={() => onOpenSpecies?.(fish.id)}
                    className="flex flex-col items-center gap-1 text-center transition hover:opacity-80 cursor-pointer"
                  >
                    <img
                      src={getSpeciesVisualSources(fish).thumbnail}
                      alt={fish.name}
                      className={`h-6 w-8 rounded-md object-contain ${getSpeciesImageSurfaceClass(fish)} ${getSpeciesImageClass(fish)}`}
                    />
                    <span className="max-w-[60px] truncate text-[10px] font-medium text-[#35505B]">
                      {fish.name} ×{quantity}
                    </span>
                  </button>
                ))}
              </div>

              <div className="flex min-w-[68px] flex-1 flex-col items-center gap-1">
                <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-semibold text-rose-700 whitespace-nowrap">
                  ⚡ {report.conflict.badgeText}
                </span>
                <div className="w-full border-t-[1.5px] border-dashed border-rose-400" />
              </div>

              <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50/80 px-2.5 py-2">
                {report.conflict.riskyGroup.slice(0, 2).map(({ fish, quantity }) => (
                  <button
                    key={fish.id}
                    type="button"
                    onClick={() => onOpenSpecies?.(fish.id)}
                    className="flex flex-col items-center gap-1 text-center transition hover:opacity-80 cursor-pointer"
                  >
                    <img
                      src={getSpeciesVisualSources(fish).thumbnail}
                      alt={fish.name}
                      className={`h-6 w-8 rounded-md object-contain ${getSpeciesImageSurfaceClass(fish)} ${getSpeciesImageClass(fish)}`}
                    />
                    <span className="max-w-[60px] truncate text-[10px] font-semibold text-rose-800">
                      {fish.name} ×{quantity}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-[#0EA5E9]/15 bg-[#F4F9FC] px-3 py-2">
              {report.entries.slice(0, 5).map(({ fish, quantity }) => (
                <button
                  key={fish.id}
                  type="button"
                  onClick={() => onOpenSpecies?.(fish.id)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-2 py-1 text-[11px] font-medium text-[#162A33] shadow-2xs transition hover:opacity-80 cursor-pointer"
                >
                  <img
                    src={getSpeciesVisualSources(fish).thumbnail}
                    alt={fish.name}
                    className={`h-4 w-5 rounded object-contain ${getSpeciesImageSurfaceClass(fish)} ${getSpeciesImageClass(fish)}`}
                  />
                  <span>{fish.name}</span>
                  <span className="text-[10px] text-[#7B929C] tabular-nums">×{quantity}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. Visual Temperature Comfort Ruler */}
      <div className="mt-4 border-t border-[#162A33]/[0.06] pt-3.5">
        <div className="mb-2 flex items-center justify-between text-[11px]">
          <span className="font-medium text-[#7B929C]">
            {isEn ? 'Temperature comfort zone' : '水温舒适区标尺'}
          </span>
          <span
            className={
              report.tempStatus === 'out_high' || report.tempStatus === 'out_low'
                ? 'font-semibold text-rose-600'
                : report.tempStatus === 'edge_high' || report.tempStatus === 'edge_low'
                  ? 'font-semibold text-amber-600'
                  : 'font-medium text-[#0369A1]'
            }
          >
            {report.tempHint}
          </span>
        </div>

        <div className="relative my-3 h-2 rounded-full bg-[#E6EFF3]">
          <div
            className="absolute bottom-0 top-0 rounded-full bg-gradient-to-r from-[#7DD3FC] to-[#0EA5E9]"
            style={{ left: `${safeLeftPct}%`, width: `${safeWidthPct}%` }}
          />
          {pinPct !== null && (
            <div
              className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-sm"
              style={{
                left: `${pinPct}%`,
                backgroundColor:
                  report.tempStatus === 'out_high' || report.tempStatus === 'out_low'
                    ? '#EF4444'
                    : report.tempStatus === 'edge_high' || report.tempStatus === 'edge_low'
                      ? '#F59E0B'
                      : '#0369A1',
              }}
              title={`${report.currentTemp}°C`}
            />
          )}
        </div>

        <div className="flex items-center justify-between text-[10px] text-[#7B929C] tabular-nums">
          <span>{scaleMin}°C</span>
          <span className="font-medium text-[#0369A1]">
            {isEn ? `Ideal ${report.comfortMin}–${report.comfortMax}°C` : `共同舒适 ${report.comfortMin}–${report.comfortMax}°C`}
          </span>
          <span>{scaleMax}°C</span>
        </div>
      </div>

      {/* 4. Compact Space, Water Change & Schooling Strip */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#162A33]/[0.06] pt-3 text-[11px]">
        <span className="text-[#415963]">
          <span className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-emerald-500 align-middle" />
          {report.spaceNote} · {report.waterChangeNote}
        </span>
        {report.lonelySchoolers.length > 0 && (
          <span className="font-medium text-amber-600">
            {isEn
              ? `${report.lonelySchoolers[0].fish.name} needs companions`
              : `${report.lonelySchoolers[0].fish.name}仅 ${report.lonelySchoolers[0].quantity} 条 · 偏孤单`}
          </span>
        )}
      </div>

      {/* 5. Primary Action Button */}
      {report.conflict && (
        <button
          type="button"
          onClick={onOpenAquarium}
          className="mt-3.5 flex h-9 w-full items-center justify-center gap-1.5 rounded-full bg-[#162A33] px-4 text-[12px] font-semibold text-white transition hover:bg-[#1E3F4B] active:scale-[0.98] cursor-pointer"
        >
          <span>{report.conflict.ctaLabel}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      )}

      {/* 6. Natural Follow-up Chips */}
      {report.followUps.length > 0 && (
        <div className="mt-3.5 border-t border-[#162A33]/[0.06] pt-3">
          <div className="mb-2 flex items-center gap-1 text-[10.5px] text-[#8FA3AC]">
            <Sparkles className="h-3 w-3 text-[#0EA5E9]" />
            <span>{isEn ? 'Ask Aqua next:' : '想继续了解？点一下直接问 Aqua：'}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {report.followUps.slice(0, 2).map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => onAskFollowUp(q)}
                className="!h-auto !min-h-0 rounded-lg bg-[#F3F7F9] px-2.5 py-1 text-[11.5px] leading-snug font-medium text-[#3D5863] ring-1 ring-[#162A33]/[0.07] transition-colors hover:bg-[#E5EFF3] active:scale-[0.98] cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
