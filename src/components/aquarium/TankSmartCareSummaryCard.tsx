import { useMemo, useState } from 'react';
import { ArrowRight, Clock, Moon, Ban, Eye, Utensils, Minus, Plus, X } from 'lucide-react';
import type { TankSmartCareOverview } from '../../services/aquarium/tank-smart-care.service';
import type { CareTimelineRecord } from '../../services/repository/aquaguide.repository';
import { PERSONALIZED_FEEDBACK_SOURCE } from '../../services/aquarium/personalized-care-feedback.service';
import { fishData } from '../../data/fishData';
import { getSpeciesVisualSources } from '../../lib/speciesVisual';

type Props = {
  overview: TankSmartCareOverview;
  aquariumId?: string;
  targetTemperature?: string;
  events?: CareTimelineRecord[];
  isEn: boolean;
  spaceBlockedSpeciesIds?: string[];
  shownSchoolingSpeciesIds?: string[];
  onOpenCareGuide: (guideId: string) => void;
  onSaveTemperature?: (tempC: number) => Promise<void>;
  onToggleAcclimationWatch?: (speciesId: string, enabled: boolean) => void;
  onOpenSplitTank?: () => void;
};

function getSpeciesThumb(speciesId: string): string | null {
  const fish = fishData.find((f) => f.id === speciesId);
  if (!fish) return null;
  return getSpeciesVisualSources(fish).thumbnail || null;
}

/** Minimalist rectangular glass aquarium water-level gauge visualizing tank bio-load */
function RectangularTankFillGauge({
  loadPercent,
  status,
}: {
  loadPercent: number;
  status: string;
}) {
  // Recommended 100% waterline sits at y=28 (out of tank interior y=10..86)
  // Fill rises from y=86 up toward y=12; >100% visually crosses the dashed waterline
  const visualRatio = Math.min(1, Math.max(0.14, loadPercent / 145));
  const fillHeight = Math.round(visualRatio * 74);
  const fillY = 86 - fillHeight;
  const fillColor =
    status === 'overloaded'
      ? '#E06657'
      : status === 'near_full'
        ? '#E29A3B'
        : '#3A9EA5';
  const fillTint =
    status === 'overloaded'
      ? '#FBEAE7'
      : status === 'near_full'
        ? '#FDF4E3'
        : '#E8F5F6';

  return (
    <svg viewBox="0 0 84 94" className="mx-auto my-2 h-[88px] w-[78px]" fill="none" aria-hidden="true">
      {/* Subtle glass tank backdrop */}
      <rect x="10" y="8" width="64" height="80" rx="8" fill="#FAFBF9" stroke="#162A33" strokeOpacity="0.22" strokeWidth="1.6" />
      {/* Liquid fill clipped inside the tank */}
      <clipPath id="aqua-bento-tank-clip">
        <rect x="12" y="10" width="60" height="76" rx="6.5" />
      </clipPath>
      <g clipPath="url(#aqua-bento-tank-clip)">
        <rect x="12" y={fillY} width="60" height={fillHeight + 4} fill={fillTint} />
        <rect x="12" y={fillY + 5} width="60" height={fillHeight} fill={fillColor} fillOpacity="0.82" />
        {/* Gentle flat water surface line */}
        <path
          d={`M12 ${fillY + 5} Q27 ${fillY + 2} 42 ${fillY + 5} T72 ${fillY + 5}`}
          stroke={fillColor}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </g>
      {/* Dashed 100% recommended waterline marker */}
      <line
        x1="4"
        y1="34"
        x2="80"
        y2="34"
        stroke={status === 'overloaded' ? '#D9483B' : '#647B86'}
        strokeOpacity={status === 'overloaded' ? '0.65' : '0.45'}
        strokeWidth="1.2"
        strokeDasharray="3 3"
      />
    </svg>
  );
}

/** Delicate flat water-ripple graphic for the compact feeding Bento tile */
function FeedingRippleVisual({ hasSinking, hasAlgae }: { hasSinking: boolean; hasAlgae: boolean }) {
  return (
    <svg viewBox="0 0 96 20" className="mt-2 h-4 w-full max-w-[104px]" fill="none" aria-hidden="true">
      <path d="M2 8 Q14 4 26 8 T50 8 T74 8 T94 8" stroke="#64A6B8" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
      <path d="M8 14 Q20 11 32 14 T56 14 T80 14" stroke="#9CC4D0" strokeWidth="1.1" strokeLinecap="round" opacity="0.55" />
      <circle cx="22" cy="5.5" r="1.8" fill="#E07A5F" />
      <circle cx="36" cy="6.5" r="1.5" fill="#E07A5F" opacity="0.85" />
      {(hasSinking || hasAlgae) && (
        <rect x="58" y="13" width="8" height="2.8" rx="1.4" fill={hasAlgae ? '#2A9D8F' : '#B45309'} opacity="0.85" />
      )}
    </svg>
  );
}

/** Mini school dots SVG showing current count vs recommended minimum */
function SchoolingMeterDiagram({ current, recommended }: { current: number; recommended: number }) {
  const totalSlots = Math.min(8, Math.max(4, recommended));
  const filledSlots = Math.min(totalSlots, Math.max(1, Math.round((current / Math.max(1, recommended)) * totalSlots)));
  return (
    <div className="mt-2 flex items-center gap-1.5" aria-hidden="true">
      {Array.from({ length: totalSlots }).map((_, idx) => {
        const active = idx < filledSlots;
        return (
          <svg key={idx} viewBox="0 0 14 10" className="h-2.5 w-3.5 shrink-0" fill="none">
            <ellipse cx="8" cy="5" rx="5" ry="3.2" fill={active ? '#162A33' : '#CBD5E1'} />
            <path d="M3.5 5 L0.5 2.2 L0.5 7.8 Z" fill={active ? '#3A9EA5' : '#CBD5E1'} />
          </svg>
        );
      })}
    </div>
  );
}

/** Mini balanced harmony school SVG when no group warning */
function BalancedSchoolDiagram() {
  return (
    <svg viewBox="0 0 76 24" className="h-6 w-[72px]" fill="none" aria-hidden="true">
      <g transform="translate(4, 2)">
        <ellipse cx="14" cy="7" rx="8" ry="4.2" fill="#3A9EA5" />
        <path d="M6.5 7 L1.5 3.5 L1.5 10.5 Z" fill="#2A7F86" />
        <circle cx="17.5" cy="6" r="1.1" fill="#162A33" />
      </g>
      <g transform="translate(28, 10)">
        <ellipse cx="14" cy="6.5" rx="8" ry="4" fill="#162A33" />
        <path d="M6.5 6.5 L1.5 3.2 L1.5 9.8 Z" fill="#7DD3FC" />
        <circle cx="17.5" cy="5.8" r="1.1" fill="#FFFFFF" />
      </g>
      <g transform="translate(48, 2)">
        <ellipse cx="11" cy="5.5" rx="6.5" ry="3.5" fill="#E07A5F" />
        <path d="M5 5.5 L1 2.8 L1 8.2 Z" fill="#E9A84C" />
        <circle cx="14" cy="5" r="1" fill="#162A33" />
      </g>
    </svg>
  );
}

export function TankSmartCareSummaryCard({
  overview,
  aquariumId,
  targetTemperature,
  events = [],
  isEn,
  spaceBlockedSpeciesIds = [],
  shownSchoolingSpeciesIds = [],
  onOpenCareGuide,
  onSaveTemperature,
  onToggleAcclimationWatch,
  onOpenSplitTank,
}: Props) {
  const spaceBlockedSet = useMemo(() => new Set(spaceBlockedSpeciesIds), [spaceBlockedSpeciesIds]);
  const shownSchoolingSet = useMemo(() => new Set(shownSchoolingSpeciesIds), [shownSchoolingSpeciesIds]);
  const hasSpaceLengthOrVolumeRisk = spaceBlockedSpeciesIds.length > 0;
  const [showTempTray, setShowTempTray] = useState(false);
  const [showBasisNote, setShowBasisNote] = useState(false);

  const defaultTemp = useMemo(() => {
    const parsed = Number.parseFloat(String(targetTemperature || '26'));
    return Number.isFinite(parsed) && parsed >= 10 && parsed <= 40 ? parsed : 26;
  }, [targetTemperature]);

  const [tempDraft, setTempDraft] = useState<number>(defaultTemp);
  const [savingTemp, setSavingTemp] = useState(false);

  const todayKey = new Date().toISOString().slice(0, 10);
  const latestTodayTemp = useMemo(() => {
    if (!aquariumId) return null;
    const match = events
      .filter(
        (e) =>
          e.aquariumId === aquariumId &&
          !e.isInferred &&
          e.occurredAt.slice(0, 10) === todayKey &&
          e.sourceType === PERSONALIZED_FEEDBACK_SOURCE &&
          typeof e.payload?.temperatureC === 'number'
      )
      .sort((a, b) => Date.parse(b.occurredAt) - Date.parse(a.occurredAt))[0];
    return typeof match?.payload?.temperatureC === 'number' ? match.payload.temperatureC : null;
  }, [aquariumId, events, todayKey]);

  if (overview.stockedSpeciesCount === 0) return null;

  const displayTemp = latestTodayTemp ?? defaultTemp;

  const tempRange = overview.commonTempRange;
  const scaleMin = 14;
  const scaleMax = 32;
  const clampPct = (c: number) => Math.max(0, Math.min(100, ((c - scaleMin) / (scaleMax - scaleMin)) * 100));
  const barLeft = tempRange ? clampPct(tempRange.min) : 25;
  const barWidth = tempRange ? Math.max(14, clampPct(tempRange.max) - barLeft) : 50;
  const targetPct = clampPct(displayTemp);
  const hasTempAlert = Boolean(overview.hasTempConflict || overview.targetTempWarningZh);

  const hasSinking = overview.feedingStrategyZh.includes('沉底粮');
  const hasAlgae = overview.feedingStrategyZh.includes('藻片');
  const feedingBadgeZh = hasSinking ? '浮粮 + 沉底' : hasAlgae ? '主粮 + 藻片' : '1–2 次/天';
  const feedingBadgeEn = hasSinking ? 'Top + Sinking' : hasAlgae ? 'Main + Algae' : '1–2× / day';
  const feedingSubZh = hasSinking ? '熄灯前补底粮' : hasAlgae ? '每周补藻片' : '2 分钟吃完';
  const feedingSubEn = hasSinking ? 'Wafers at dusk' : hasAlgae ? 'Weekly algae' : 'Finish in 2m';

  const groupNudges = overview.groupNudges;
  const spaceLoad = overview.spaceLoad;

  const handleConfirmTemp = async () => {
    if (!onSaveTemperature || savingTemp) return;
    setSavingTemp(true);
    try {
      await onSaveTemperature(Number(tempDraft.toFixed(1)));
      setShowTempTray(false);
    } finally {
      setSavingTemp(false);
    }
  };

  return (
    <div data-testid="tank-smart-care-summary" className="space-y-3">
      {/* New Resident 7-Day Visual Strip (Only shown when explicitly opted in) */}
      {overview.newResidents.length > 0 && (
        <section className="rounded-[16px] bg-white px-4 py-3.5 ring-1 ring-[#162A33]/[0.08]">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#162A33]">
              <Clock className="h-3.5 w-3.5 text-[#0E7490]" />
              {isEn ? 'New Arrival · 7-Day Watch' : '新鱼 7 天适应期'}
            </span>
            <button
              type="button"
              onClick={() => onOpenCareGuide('care_01')}
              className="inline-flex !h-6 !min-h-0 items-center gap-0.5 text-[11px] font-semibold text-[#0284C7] hover:text-[#0369A1] transition-colors cursor-pointer"
            >
              <span>{isEn ? 'Acclimation guide' : '过水指南'}</span>
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
          <div className="mt-2.5 space-y-2.5">
            {overview.newResidents.slice(0, 2).map((item) => {
              const thumb = getSpeciesThumb(item.speciesId);
              const isRestPhase = item.daysInTank <= 2;
              return (
                <div key={item.speciesId} className="flex items-center gap-2.5">
                  <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4F7F8] p-1">
                    {thumb ? (
                      <img src={thumb} alt={item.name} className="h-full w-full object-contain" loading="lazy" />
                    ) : (
                      <span className="text-base">🐟</span>
                    )}
                    <span className="absolute -bottom-1 -right-1 rounded-full bg-[#162A33] px-1.5 py-px text-[9px] font-bold text-white tabular-nums">
                      ×{item.quantity}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-[12px] font-bold text-[#162A33]">{item.name}</span>
                      <div className="flex shrink-0 items-center gap-1">
                        {Array.from({ length: 7 }).map((_, idx) => (
                          <span
                            key={idx}
                            className={`h-1.5 w-2 rounded-full ${
                              idx < item.daysInTank ? 'bg-[#162A33]' : 'bg-[#162A33]/12'
                            }`}
                          />
                        ))}
                        <span className="ml-0.5 text-[10px] font-bold text-[#162A33] tabular-nums">
                          {item.daysInTank}/7天
                        </span>
                        {onToggleAcclimationWatch && (
                          <button
                            type="button"
                            onClick={() => onToggleAcclimationWatch(item.speciesId, false)}
                            title={isEn ? 'Mark as established' : '已养稳，关闭提醒'}
                            className="ml-1 inline-flex !h-5 !w-5 !min-h-0 items-center justify-center rounded-full text-[#7A9096] hover:bg-[#F4F7F8] hover:text-[#162A33] cursor-pointer"
                            aria-label={isEn ? 'Turn off new fish watch' : '关闭新鱼提醒'}
                          >
                            <X className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      {isRestPhase ? (
                        <>
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF5F7] px-2 py-0.5 text-[10px] font-semibold text-[#162A33]">
                            <Moon className="h-2.5 w-2.5 text-[#2A5B6C]" />
                            {isEn ? 'Dim lights' : '关灯静养'}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                            <Ban className="h-2.5 w-2.5 text-amber-600" />
                            {isEn ? 'No food 48h' : '暂不喂食'}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#F6F8F8] px-2 py-0.5 text-[10px] font-medium text-[#526D74]">
                            <Eye className="h-2.5 w-2.5" />
                            {isEn ? 'Watch gills' : '观呼吸'}
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF5F7] px-2 py-0.5 text-[10px] font-semibold text-[#162A33]">
                            <Utensils className="h-2.5 w-2.5 text-[#2A5B6C]" />
                            {isEn ? 'Tiny test meal' : '少量开口'}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#F6F8F8] px-2 py-0.5 text-[10px] font-medium text-[#526D74]">
                            <Eye className="h-2.5 w-2.5" />
                            {isEn ? 'Check fins' : '查抢食与鱼鳍'}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Asymmetric Visual Bento Grid: Left Tall Tank Density Gauge + Right Stacked Temp & Feeding */}
      <div className="grid grid-cols-2 gap-3">
        {/* LEFT TALL BENTO TILE: Visual Tank Density */}
        {spaceLoad ? (
          <div className="row-span-2 flex flex-col justify-between rounded-[16px] bg-white p-3.5 ring-1 ring-[#162A33]/[0.08]">
            <div className="flex items-center justify-between gap-1">
              <span className="text-[11.5px] font-semibold text-[#5E7682]">
                📦 {isEn ? 'Density' : '鱼缸密度'}
              </span>
              <button
                type="button"
                onClick={() => setShowBasisNote((v) => !v)}
                className="text-[10px] font-medium text-[#8A9EA6] hover:text-[#162A33] cursor-pointer"
              >
                {showBasisNote ? (isEn ? 'Hide' : '收起') : (isEn ? 'Basis' : '口径')}
              </button>
            </div>

            <div className="my-auto flex flex-col items-center py-1">
              <RectangularTankFillGauge
                loadPercent={spaceLoad.loadPercent ?? 45}
                status={spaceLoad.status}
              />
              <div
                className={`mt-1 text-[22px] font-bold leading-none tracking-tight tabular-nums ${
                  spaceLoad.status === 'overloaded'
                    ? 'text-[#D9483B]'
                    : spaceLoad.status === 'near_full'
                      ? 'text-amber-700'
                      : 'text-[#162A33]'
                }`}
              >
                {spaceLoad.loadPercent != null ? `${spaceLoad.loadPercent}%` : '--'}
              </div>
              <p className="mt-1 text-center text-[11px] text-[#6B828D] tabular-nums">
                {spaceLoad.volumeLiters}L · {isEn ? spaceLoad.statusLabelEn : spaceLoad.statusLabelZh}
              </p>
              {hasSpaceLengthOrVolumeRisk && (
                <p className="mt-1 text-center text-[10.5px] font-medium text-amber-700">
                  {isEn ? 'Bioload light, tank space short' : '水体宽松，但缸长/空间偏短'}
                </p>
              )}
              {spaceLoad.status === 'overloaded' && onOpenSplitTank && (
                <button
                  type="button"
                  onClick={onOpenSplitTank}
                  className="mt-2.5 inline-flex !h-7 !min-h-0 items-center gap-1 rounded-full bg-[#FEF2F2] px-2.5 text-[11px] font-semibold text-[#C94035] transition hover:bg-[#FDE2E1] cursor-pointer"
                >
                  <span>⇄ {isEn ? 'Split tank' : '分缸减负'}</span>
                </button>
              )}
            </div>

            {showBasisNote && (
              <p className="mt-2 border-t border-[#162A33]/[0.06] pt-2 text-[10px] leading-relaxed text-[#6B828D]">
                {isEn ? spaceLoad.methodologyNoteEn : spaceLoad.methodologyNoteZh}
              </p>
            )}
          </div>
        ) : (
          <div className="row-span-2 flex flex-col justify-between rounded-[16px] bg-white p-3.5 ring-1 ring-[#162A33]/[0.08]">
            <span className="text-[11.5px] font-semibold text-[#5E7682]">
              📦 {isEn ? 'Tank Space' : '鱼缸空间'}
            </span>
            <p className="my-auto py-4 text-[12px] leading-relaxed text-[#6B828D]">
              {isEn ? 'Set tank dimensions to view density.' : '补充鱼缸尺寸后可查看密度水尺。'}
            </p>
          </div>
        )}

        {/* RIGHT TOP COMPACT TILE: Temperature + Inline Calibrate Trigger */}
        <div className="flex flex-col justify-between rounded-[16px] bg-white p-3.5 ring-1 ring-[#162A33]/[0.08]">
          <span className="text-[11.5px] font-semibold text-[#5E7682]">
            🌡️ {isEn ? 'Water Temp' : '实测水温'}
          </span>

          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-[20px] font-bold leading-none tracking-tight text-[#162A33] tabular-nums">
              {displayTemp.toFixed(1)}°C
            </span>
            <span
              className={`text-[12px] font-bold ${
                hasTempAlert ? 'text-amber-600' : 'text-teal-600'
              }`}
              title={hasTempAlert ? (isEn ? 'Outside range' : '偏离适温') : (isEn ? 'In range' : '在适温内')}
            >
              {hasTempAlert ? '!' : '✓'}
            </span>
          </div>

          <div className="mt-2.5">
            <div className="relative h-1.5 w-full rounded-full bg-[#162A33]/[0.08]">
              {!overview.hasTempConflict && tempRange && (
                <div
                  className="absolute top-0 bottom-0 rounded-full bg-[#2A8596]"
                  style={{ left: `${barLeft}%`, width: `${barWidth}%` }}
                />
              )}
              <span
                className={`absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-white ${
                  hasTempAlert ? 'bg-amber-600' : 'bg-[#162A33]'
                }`}
                style={{ left: `${targetPct}%` }}
              />
            </div>

            <div className="mt-2 flex items-center justify-between gap-1 text-[10.5px] tabular-nums">
              <span className="truncate text-[#7A9096]">
                {overview.hasTempConflict
                  ? (isEn ? 'Conflict' : '区间冲突')
                  : tempRange
                    ? `${tempRange.min}–${tempRange.max}°C`
                    : '--'}
              </span>
              {onSaveTemperature && (
                <button
                  type="button"
                  onClick={() => {
                    setTempDraft(displayTemp);
                    setShowTempTray((v) => !v);
                  }}
                  className="shrink-0 font-semibold text-[#0E7490] hover:text-[#162A33] cursor-pointer"
                >
                  {showTempTray ? (isEn ? 'Close' : '收起') : (isEn ? 'Adjust ›' : '调水温 ›')}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT BOTTOM COMPACT TILE: Daily Feeding */}
        <div className="flex flex-col justify-between rounded-[16px] bg-white p-3.5 ring-1 ring-[#162A33]/[0.08]">
          <span className="text-[11.5px] font-semibold text-[#5E7682]">
            🍽️ {isEn ? 'Daily Feeding' : '每日喂食'}
          </span>

          <div className="mt-2">
            <div className="text-[16px] font-bold leading-snug tracking-tight text-[#162A33] whitespace-nowrap">
              {isEn ? feedingBadgeEn : feedingBadgeZh}
            </div>
            <FeedingRippleVisual hasSinking={hasSinking} hasAlgae={hasAlgae} />
          </div>

          <p className="mt-1.5 text-[10.5px] text-[#7A9096] whitespace-nowrap">
            {isEn ? feedingSubEn : feedingSubZh}
          </p>
        </div>
      </div>

      {/* Inline Temperature Calibration Tray (Only expands when user taps "校温 ›") */}
      {showTempTray && onSaveTemperature && (
        <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-[14px] bg-white px-4 py-3 ring-1 ring-[#162A33]/[0.08]">
          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              aria-label={isEn ? 'Decrease temperature' : '降低水温'}
              onClick={() => setTempDraft((v) => Math.max(10, Number((v - 0.5).toFixed(1))))}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F2F6F8] text-[#162A33] hover:bg-[#E4EEF2] cursor-pointer"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-[62px] text-center text-[14px] font-bold text-[#162A33] tabular-nums">
              {tempDraft.toFixed(1)} °C
            </span>
            <button
              type="button"
              aria-label={isEn ? 'Increase temperature' : '升高水温'}
              onClick={() => setTempDraft((v) => Math.min(40, Number((v + 0.5).toFixed(1))))}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F2F6F8] text-[#162A33] hover:bg-[#E4EEF2] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
          <button
            type="button"
            disabled={savingTemp}
            onClick={() => void handleConfirmTemp()}
            className="inline-flex !h-8 !min-h-0 items-center rounded-full bg-[#162A33] px-4 text-[12px] font-semibold text-white transition hover:bg-[#1E3F4B] disabled:opacity-50 cursor-pointer"
          >
            {isEn ? `Save ${tempDraft.toFixed(1)}°C` : `确认 ${tempDraft.toFixed(1)}°C`}
          </button>
        </div>
      )}

      {/* FULL-WIDTH SERENE SCHOOLING TILE */}
      <section className="rounded-[16px] bg-white px-4 py-3.5 ring-1 ring-[#162A33]/[0.08]">
        {groupNudges.length > 0 ? (
          <div className="space-y-2.5">
            {groupNudges.map((nudge) => {
              const thumb = getSpeciesThumb(nudge.speciesId);
              const isSpaceBlocked = spaceBlockedSet.has(nudge.speciesId);
              const isShownAbove = shownSchoolingSet.has(nudge.speciesId);
              const labelText = isSpaceBlocked
                ? (isEn ? 'Upgrade tank first' : '扩缸后再补')
                : isShownAbove
                  ? (isEn ? 'Schooling progress' : '群养进度')
                  : (isEn ? 'Needs buddies' : '建议补同伴');
              return (
                <div key={nudge.speciesId}>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      {thumb ? (
                        <img
                          src={thumb}
                          alt={nudge.name}
                          className="h-5 w-7 shrink-0 rounded-md bg-[#F4F7F8] object-contain p-0.5"
                          loading="lazy"
                        />
                      ) : (
                        <span className="text-[13px]">🐟</span>
                      )}
                      <span className="truncate text-[12.5px] font-semibold text-[#162A33]">
                        {nudge.name} · {labelText}
                      </span>
                    </div>
                    <span className="shrink-0 text-[13px] font-bold text-[#162A33] tabular-nums">
                      {nudge.currentQuantity}/{nudge.recommendedMin}{isEn ? '' : ' 尾'}
                    </span>
                  </div>
                  <SchoolingMeterDiagram
                    current={nudge.currentQuantity}
                    recommended={nudge.recommendedMin}
                  />
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <span className="text-[12px] font-semibold text-[#162A33]">
                🐟 {isEn ? 'Schooling · Balanced' : '群养状态 · 搭配平稳'}
              </span>
              <p className="mt-0.5 text-[11px] text-[#7A9096]">
                {isEn ? 'All residents are comfortable together' : '缸内生物群养数量合适'}
              </p>
            </div>
            <BalancedSchoolDiagram />
          </div>
        )}
      </section>
    </div>
  );
}
