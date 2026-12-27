import { useMemo, useState } from 'react';
import { ChevronRight, X } from 'lucide-react';
import type { Aquarium } from '../../types';
import { fishData } from '../../data/fishData';
import { getSpeciesVisualSources } from '../../lib/speciesVisual';

export type CareOverviewSpeciesOption = {
  speciesId: string;
  name: string;
};

type Props = {
  aquarium: Aquarium;
  tankVolumeLiters: number;
  totalStockedQuantity: number;
  conflictsCount: number;
  spaceLoadStatus?: string | null;
  waterChangedToday: boolean;
  daysSinceWaterChange: number | null;
  daysUntilWaterChange: number | null;
  waterCycleDays: number;
  speciesGuides?: CareOverviewSpeciesOption[];
  activeAcclimationSpeciesIds?: string[];
  isEn: boolean;
  onOpenCareGuide?: (guideId: string) => void;
  onToggleAcclimationWatch?: (speciesId: string, enabled: boolean) => void;
};

function getSpeciesThumb(speciesId: string): string | null {
  const fish = fishData.find((f) => f.id === speciesId);
  if (!fish) return null;
  return getSpeciesVisualSources(fish).thumbnail || null;
}

export function CareJournalOverview({
  aquarium,
  totalStockedQuantity,
  conflictsCount,
  spaceLoadStatus,
  waterChangedToday,
  daysSinceWaterChange,
  daysUntilWaterChange,
  waterCycleDays,
  speciesGuides = [],
  activeAcclimationSpeciesIds = [],
  isEn,
  onOpenCareGuide,
  onToggleAcclimationWatch,
}: Props) {
  const [acclimationPickerOpen, setAcclimationPickerOpen] = useState(false);

  const isOverdue = daysUntilWaterChange !== null && daysUntilWaterChange < 0;
  const isDueSoon = daysUntilWaterChange !== null && daysUntilWaterChange >= 0 && daysUntilWaterChange <= 1;
  const changedToday = waterChangedToday || daysSinceWaterChange === 0;

  const progressPercent = useMemo(() => {
    if (changedToday) return 14;
    if (daysSinceWaterChange === null || waterCycleDays <= 0) return 22;
    return Math.min(100, Math.max(14, Math.round((daysSinceWaterChange / waterCycleDays) * 100)));
  }, [changedToday, daysSinceWaterChange, waterCycleDays]);

  // Up to 3 real species thumbnails from the current tank for the editorial avatar stack
  const residentThumbs = useMemo(() => {
    const seen = new Set<string>();
    const list: { id: string; name: string; src: string }[] = [];
    for (const row of aquarium.fishes) {
      if (seen.has(row.fishId)) continue;
      seen.add(row.fishId);
      const fish = fishData.find((f) => f.id === row.fishId);
      if (!fish) continue;
      const src = getSpeciesVisualSources(fish).thumbnail;
      if (src) {
        list.push({ id: fish.id, name: fish.name, src });
      }
      if (list.length >= 3) break;
    }
    return list;
  }, [aquarium.fishes]);

  const activeAcclimationSet = useMemo(
    () => new Set(activeAcclimationSpeciesIds),
    [activeAcclimationSpeciesIds]
  );

  const statusTone =
    conflictsCount > 0
      ? 'warn'
      : isOverdue
        ? 'due'
        : spaceLoadStatus === 'overloaded'
          ? 'crowded'
          : 'calm';

  const metaStatusText =
    statusTone === 'warn'
      ? (isEn ? `${conflictsCount} reminders` : `${conflictsCount} 条混养提醒`)
      : statusTone === 'due'
        ? (isEn ? 'Water refresh due' : '该换水了')
        : (isEn ? 'Water stable' : '水质稳定');

  const headlineText =
    statusTone === 'warn'
      ? (isEn ? 'Check tank harmony soon' : '水体平稳，有提醒待看')
      : statusTone === 'due'
        ? (isEn ? 'Fresh water keeps them lively' : '水体该焕新了，抽空换点水')
        : statusTone === 'crowded'
          ? (isEn ? 'Water is steady, tank is snug' : '水质很稳，缸里略挤')
          : (isEn ? 'Clear water, calm tank.' : '水清鱼稳，安心赏鱼就好');

  const waterChangeLabel = isOverdue
    ? (isEn ? `Overdue ${Math.abs(daysUntilWaterChange || 0)}d` : `已超期 ${Math.abs(daysUntilWaterChange || 0)} 天`)
    : changedToday
      ? (isEn ? 'Changed today' : '今日已换水')
      : isDueSoon
        ? (isEn ? 'Change today' : '今明建议换水')
        : daysUntilWaterChange !== null
          ? (isEn ? `Change in ${daysUntilWaterChange}d` : `${daysUntilWaterChange} 天后换水`)
          : (isEn ? `Every ${waterCycleDays}d` : `每 ${waterCycleDays} 天换水`);

  return (
    <section className="px-0.5 pt-1 pb-1 space-y-2.5">
      {/* Open Editorial Header — Directly on page canvas (Zero "查看详情 ›", zero outer card box) */}
      <div>
        <div className="flex items-center gap-2 min-w-0">
          {residentThumbs.length > 0 && (
            <div className="flex -space-x-1.5 shrink-0" aria-hidden="true">
              {residentThumbs.map((item) => (
                <span
                  key={item.id}
                  className="inline-flex h-6 w-6 items-center justify-center overflow-hidden rounded-full bg-white p-0.5 ring-1 ring-[#162A33]/10"
                >
                  <img src={item.src} alt={item.name} className="h-full w-full object-contain" loading="lazy" />
                </span>
              ))}
            </div>
          )}
          <span className="truncate text-[12px] font-medium text-[#647B86] tabular-nums">
            {isEn ? `${totalStockedQuantity} residents` : `${totalStockedQuantity} 条生物`} ·{' '}
            <span
              className={
                statusTone === 'warn'
                  ? 'font-semibold text-amber-700'
                  : statusTone === 'due'
                    ? 'font-semibold text-[#0369A1]'
                    : 'text-[#526D74]'
              }
            >
              {metaStatusText}
            </span>
          </span>
        </div>

        <h2 className="mt-2 font-serif text-[23px] font-bold leading-snug tracking-tight text-[#142730]">
          {headlineText}
        </h2>
      </div>

      {/* Water-Change Rhythm Pill with Embedded "指南 ›" Trigger */}
      <div className="flex items-center gap-2.5 rounded-full bg-[#EEF4F6] py-1.5 pl-3.5 pr-1.5">
        <span className="shrink-0 text-[12px] font-semibold text-[#162A33] tabular-nums">
          💧 {waterChangeLabel}
        </span>
        <div className="h-1.5 min-w-[36px] flex-1 overflow-hidden rounded-full bg-[#162A33]/[0.08]">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              isOverdue ? 'bg-amber-500' : 'bg-[#2A8596]'
            }`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        {onOpenCareGuide && (
          <button
            type="button"
            onClick={() => onOpenCareGuide('care_21')}
            className="inline-flex !h-7 !min-h-0 shrink-0 items-center gap-0.5 rounded-full bg-white px-2.5 text-[11.5px] font-semibold text-[#142730] ring-1 ring-[#162A33]/[0.08] transition-colors hover:bg-[#F7FAFB] active:scale-[0.97] cursor-pointer"
          >
            <span>{isEn ? 'Guide' : '指南'}</span>
            <ChevronRight className="h-3 w-3 text-[#7A9096]" />
          </button>
        )}
      </div>

      {/* Single-Row Top New-Fish Acclimation Strip */}
      {onToggleAcclimationWatch && speciesGuides.length > 0 && (
        <div className="rounded-[14px] bg-white px-3.5 py-2.5 ring-1 ring-[#162A33]/[0.08]">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-[12.5px] font-semibold text-[#142730]">
              🐟{' '}
              {activeAcclimationSpeciesIds.length > 0
                ? (isEn
                    ? `Watching ${activeAcclimationSpeciesIds.length} new arrival(s)`
                    : `新鱼 7 天适应期观察中（${activeAcclimationSpeciesIds.length} 种）`)
                : (isEn ? 'Just brought new fish home?' : '刚买回新鱼？')}
            </span>
            <button
              type="button"
              onClick={() => setAcclimationPickerOpen((prev) => !prev)}
              className={`inline-flex !h-7 !min-h-0 shrink-0 items-center rounded-full px-3 text-[11.5px] font-semibold transition-colors active:scale-[0.97] cursor-pointer ${
                activeAcclimationSpeciesIds.length > 0
                  ? 'bg-[#162A33] text-white hover:bg-[#1E3F4B]'
                  : 'bg-[#E8F2F5] text-[#0E7490] hover:bg-[#DCEBF0]'
              }`}
            >
              {acclimationPickerOpen
                ? (isEn ? 'Done' : '收起')
                : activeAcclimationSpeciesIds.length > 0
                  ? (isEn ? 'Manage' : '调整观察')
                  : (isEn ? 'Start 7-day watch' : '开启 7 天适应期')}
            </button>
          </div>

          {acclimationPickerOpen && (
            <div className="mt-2.5 border-t border-[#162A33]/[0.06] pt-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-[#647B86]">
                  {isEn
                    ? 'Tap newly added species to turn on 7-day watch'
                    : '点选刚入缸的新鱼，开启 7 天适应期提醒'}
                </span>
                <button
                  type="button"
                  onClick={() => setAcclimationPickerOpen(false)}
                  className="inline-flex !h-5 !w-5 !min-h-0 items-center justify-center rounded-full text-[#7A9096] hover:bg-[#F2F7FA] hover:text-[#162A33] cursor-pointer"
                  aria-label={isEn ? 'Close' : '收起'}
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {speciesGuides.map((sp) => {
                  const enabled = activeAcclimationSet.has(sp.speciesId);
                  const thumb = getSpeciesThumb(sp.speciesId);
                  return (
                    <button
                      key={sp.speciesId}
                      type="button"
                      onClick={() => onToggleAcclimationWatch(sp.speciesId, !enabled)}
                      className={`inline-flex !h-8 !min-h-0 items-center gap-1.5 rounded-full px-2.5 text-[11.5px] font-semibold transition-all active:scale-95 cursor-pointer ${
                        enabled
                          ? 'bg-[#162A33] text-white'
                          : 'bg-[#F2F7FA] text-[#162A33] hover:bg-[#E4EFF5]'
                      }`}
                    >
                      {thumb && (
                        <img src={thumb} alt="" className="h-4 w-5 rounded object-contain bg-white/90 p-px" />
                      )}
                      <span>{sp.name}</span>
                      <span className={`text-[10px] ${enabled ? 'text-[#7DD3FC]' : 'text-[#6A8389]'}`}>
                        {enabled ? (isEn ? 'On' : '已开') : (isEn ? '+ Watch' : '+ 开启')}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
