import { ArrowRight, Sparkles, Thermometer, Utensils, Users, Clock } from 'lucide-react';
import type { TankSmartCareOverview } from '../../services/aquarium/tank-smart-care.service';

type Props = {
  overview: TankSmartCareOverview;
  targetTemperature?: string;
  isEn: boolean;
  onOpenCareGuide: (guideId: string) => void;
};

export function TankSmartCareSummaryCard({ overview, targetTemperature, isEn, onOpenCareGuide }: Props) {
  if (overview.stockedSpeciesCount === 0) return null;

  const tempRange = overview.commonTempRange;
  // Normalize 12°C–34°C onto a clean visual bar (0%–100%)
  const clampPct = (c: number) => Math.max(0, Math.min(100, ((c - 12) / 22) * 100));
  const barLeft = tempRange ? clampPct(tempRange.min) : 25;
  const barWidth = tempRange ? Math.max(10, clampPct(tempRange.max) - barLeft) : 50;
  const parsedTarget = targetTemperature ? Number(targetTemperature) : NaN;
  const targetPct = Number.isFinite(parsedTarget) ? clampPct(parsedTarget) : null;
  const hasTempAlert = Boolean(overview.hasTempConflict || overview.targetTempWarningZh);

  const feedingHeadlineZh = overview.feedingStrategyZh.includes('沉底粮')
    ? '浮粮 + 沉底粮'
    : overview.feedingStrategyZh.includes('藻片')
      ? '主粮 + 藻片'
      : '少量 1–2 次/天';
  const feedingHeadlineEn = overview.feedingStrategyEn.includes('sinking')
    ? 'Pellets + Sinking'
    : overview.feedingStrategyEn.includes('algae')
      ? 'Main + Algae'
      : '1–2× light/day';

  const feedingSubZh = overview.feedingStrategyZh.includes('沉底粮')
    ? '熄灯前补底粮'
    : overview.feedingStrategyZh.includes('藻片')
      ? '每周补 1–2 次素食'
      : '2 分钟吃完不留残饵';
  const feedingSubEn = overview.feedingStrategyEn.includes('sinking')
    ? 'Drop wafers at dusk'
    : overview.feedingStrategyEn.includes('algae')
      ? 'Supplement weekly'
      : 'Finish in 2 min';

  return (
    <section
      data-testid="tank-smart-care-summary"
      className="rounded-[24px] bg-white p-4 shadow-[0_6px_22px_rgba(30,63,75,0.05)] ring-1 ring-[#1E3F4B]/8"
    >
      {/* Compact Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#1E3F4B] text-white">
            <Sparkles className="h-3 w-3" />
          </span>
          <h2 className="font-serif text-[15px] font-bold text-[#1E3F4B]">
            {isEn ? 'Smart Care Brief' : '整缸照护看板'}
          </h2>
          <span className="rounded-full bg-[#F4F7F8] px-2 py-0.5 text-[10px] font-semibold text-[#526D74]">
            {overview.stockedSpeciesCount} {isEn ? 'species' : '种鱼'}
          </span>
        </div>
        <button
          type="button"
          onClick={() => onOpenCareGuide('care_21')}
          className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#2A5B6C] hover:text-[#1E3F4B]"
        >
          {isEn ? 'Water guide' : '换水指南'}
          <ArrowRight className="h-3 w-3" />
        </button>
      </div>

      {/* New Resident 7-Day Visual Strip */}
      {overview.newResidents.length > 0 && (
        <div className="mt-3 rounded-2xl bg-[#FAF9F6] p-3 ring-1 ring-[#1E3F4B]/8">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1E3F4B]">
              <Clock className="h-3.5 w-3.5 text-[#2A5B6C]" />
              {isEn ? 'New Arrival · 7-Day Watch' : '新鱼 7 天适应期'}
            </span>
            <button
              type="button"
              onClick={() => onOpenCareGuide('care_01')}
              className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#1E3F4B] underline underline-offset-2"
            >
              {isEn ? 'Acclimation' : '过水指南'}
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
          <div className="mt-2 space-y-2">
            {overview.newResidents.slice(0, 2).map(item => (
              <div key={item.speciesId} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#1E3F4B]">
                    {item.name} ×{item.quantity}
                  </span>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 7 }).map((_, idx) => (
                      <span
                        key={idx}
                        className={`h-1.5 w-2.5 rounded-full ${
                          idx < item.daysInTank ? 'bg-[#1E3F4B]' : 'bg-[#1E3F4B]/15'
                        }`}
                      />
                    ))}
                    <span className="ml-1 text-[10px] font-bold text-[#1E3F4B]">
                      {item.daysInTank}/7天
                    </span>
                  </div>
                </div>
                <p className="text-[11.5px] leading-snug text-[#526D74]">
                  {item.daysInTank <= 2 ? (
                    <>
                      <strong className="font-bold text-[#1E3F4B]">
                        {isEn ? 'Dim lights · Skip feeding 48h' : '关灯静养 · 暂不喂食'}
                      </strong>
                      {isEn ? ' — watch breathing & posture.' : '，观察呼吸平稳即可。'}
                    </>
                  ) : (
                    <>
                      <strong className="font-bold text-[#1E3F4B]">
                        {isEn ? 'Tiny test meal' : '少量试探开口'}
                      </strong>
                      {isEn ? ' — check appetite & fins.' : '，留意抢食与体表状态。'}
                    </>
                  )}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3-Column Visual KPI Grid */}
      <div className="mt-3 grid grid-cols-3 gap-2">
        {/* 1. Temperature Visual Bar */}
        <div
          className={`rounded-2xl p-2.5 ${
            hasTempAlert ? 'bg-amber-50/80 ring-1 ring-amber-200/80' : 'bg-[#F6F8F8]'
          }`}
        >
          <div className="flex items-center gap-1 text-[10px] font-semibold text-[#6A8389]">
            <Thermometer className="h-3 w-3 text-[#2A5B6C]" />
            {isEn ? 'Temp' : '共同适温'}
          </div>
          <div className="mt-1 text-[13px] font-extrabold tracking-tight text-[#1E3F4B]">
            {overview.hasTempConflict
              ? (isEn ? 'Conflict' : '区间冲突')
              : tempRange
                ? `${tempRange.min}–${tempRange.max}°C`
                : '--'}
          </div>
          {/* Mini visual temperature gauge */}
          <div className="relative mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#1E3F4B]/10">
            {!overview.hasTempConflict && tempRange && (
              <div
                className="absolute top-0 bottom-0 rounded-full bg-[#1E3F4B]"
                style={{ left: `${barLeft}%`, width: `${barWidth}%` }}
              />
            )}
            {targetPct !== null && (
              <span
                className={`absolute top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full ring-1 ring-white ${
                  hasTempAlert ? 'bg-amber-600' : 'bg-sky-500'
                }`}
                style={{ left: `${targetPct}%` }}
              />
            )}
          </div>
          <p className={`mt-1 truncate text-[10px] ${hasTempAlert ? 'font-bold text-amber-800' : 'text-[#6A8389]'}`}>
            {overview.targetTempWarningZh
              ? (isEn ? `Set ${parsedTarget}°C off` : `现设 ${parsedTarget}°C 偏离`)
              : overview.hasTempConflict
                ? (isEn ? 'Split tank' : '建议分缸')
                : (isEn ? 'Keep steady' : '恒温最稳妥')}
          </p>
        </div>

        {/* 2. Feeding KPI */}
        <div className="rounded-2xl bg-[#F6F8F8] p-2.5">
          <div className="flex items-center gap-1 text-[10px] font-semibold text-[#6A8389]">
            <Utensils className="h-3 w-3 text-[#2A5B6C]" />
            {isEn ? 'Feeding' : '喂食方式'}
          </div>
          <div className="mt-1 text-[12.5px] font-extrabold leading-tight text-[#1E3F4B]">
            {isEn ? feedingHeadlineEn : feedingHeadlineZh}
          </div>
          <p className="mt-1.5 text-[10px] leading-snug text-[#6A8389]">
            {isEn ? feedingSubEn : feedingSubZh}
          </p>
        </div>

        {/* 3. Group Status KPI */}
        <div className="rounded-2xl bg-[#F6F8F8] p-2.5">
          <div className="flex items-center gap-1 text-[10px] font-semibold text-[#6A8389]">
            <Users className="h-3 w-3 text-[#2A5B6C]" />
            {isEn ? 'Group' : '群养状态'}
          </div>
          {overview.groupNudges.length > 0 ? (
            <>
              <div className="mt-1 text-[12.5px] font-extrabold leading-tight text-[#1E3F4B]">
                {isEn
                  ? `${overview.groupNudges[0].currentQuantity}/${overview.groupNudges[0].recommendedMin}+`
                  : `建议补同伴`}
              </div>
              <p className="mt-1.5 truncate text-[10px] text-[#6A8389]">
                {overview.groupNudges[0].name} {overview.groupNudges[0].currentQuantity}→{overview.groupNudges[0].recommendedMin}尾
              </p>
            </>
          ) : (
            <>
              <div className="mt-1 text-[12.5px] font-extrabold leading-tight text-[#1E3F4B]">
                {isEn ? 'Balanced' : '搭配平稳'}
              </div>
              <p className="mt-1.5 text-[10px] leading-snug text-[#6A8389]">
                {isEn ? 'Routine care' : '规律换水即可'}
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
