import { useMemo } from 'react';
import { X } from 'lucide-react';
import type { Fish } from '../../types';
import { getSpeciesDisplayImage } from '../../lib/speciesVisual';
import { getCleanSpeciesProfile, type CleanWaterLayer } from '../../services/aquarium/clean-profile.service';

type PairSummary = {
  speciesAId: string;
  speciesBId: string;
  severity: 'danger' | 'warning' | 'ok';
  reason?: string;
};

type Props = {
  selectedSpecies: Fish[];
  tankName?: string;
  tankVolumeLiters: number | null;
  overallLevel: 'ok' | 'caution' | 'danger' | 'empty';
  overallHeadline: string;
  pairSummaries: PairSummary[];
  isEn: boolean;
  onRemoveSpecies: (speciesId: string) => void;
  onClearAll: () => void;
  onScrollToPicker: () => void;
  onCreateSeparateTank?: () => void;
  getSpeciesName: (fish: Fish) => string;
};

type WaterLayer = CleanWaterLayer;

const BAR_COLORS = [
  'linear-gradient(90deg, #FB923C, #F97316)',
  'linear-gradient(90deg, #38BDF8, #0284C7)',
  'linear-gradient(90deg, #34D399, #059669)',
  'linear-gradient(90deg, #A78BFA, #7C3AED)',
];

function inferWaterLayer(fish: Fish): WaterLayer {
  return getCleanSpeciesProfile(fish).waterLayer;
}

function parseTempRange(fish: Fish): [number, number] | null {
  const range = getCleanSpeciesProfile(fish).tempRange;
  return range ? [range.min, range.max] : null;
}

export function VisualCompatibilityStage({
  selectedSpecies,
  tankVolumeLiters,
  overallLevel,
  overallHeadline,
  pairSummaries,
  isEn,
  onRemoveSpecies,
  onClearAll,
  onScrollToPicker,
  onCreateSeparateTank,
  getSpeciesName,
}: Props) {
  // Position each selected species inside the 360x214 virtual tank coordinate space
  const placedNodes = useMemo(() => {
    const byLayer: Record<WaterLayer, Fish[]> = { top: [], mid: [], bottom: [] };
    selectedSpecies.slice(0, 4).forEach((fish) => {
      byLayer[inferWaterLayer(fish)].push(fish);
    });

    const layerY: Record<WaterLayer, number> = { top: 64, mid: 120, bottom: 174 };
    const result: Array<{
      fish: Fish;
      layer: WaterLayer;
      xPct: number;
      yPx: number;
      vx: number;
      vy: number;
    }> = [];

    (['top', 'mid', 'bottom'] as WaterLayer[]).forEach((layer) => {
      const list = byLayer[layer];
      list.forEach((fish, idx) => {
        // Stagger horizontally across layers so fish never stack vertically in one column
        let xPct = 50;
        if (list.length === 1) {
          xPct = layer === 'top' ? 72 : layer === 'mid' ? 30 : 68;
        } else if (list.length === 2) {
          xPct = idx === 0 ? 30 : 72;
        } else {
          xPct = 22 + (idx * 56) / Math.max(1, list.length - 1);
        }
        const yPx = layerY[layer];
        result.push({
          fish,
          layer,
          xPct,
          yPx,
          vx: (xPct / 100) * 360,
          vy: yPx,
        });
      });
    });

    return result;
  }, [selectedSpecies]);

  // Conflict pairs for red dashed arcs
  const conflictArcs = useMemo(() => {
    const nodeMap = new Map(placedNodes.map((n) => [n.fish.id, n]));
    const arcs: Array<{
      key: string;
      from: { vx: number; vy: number; id: string };
      to: { vx: number; vy: number; id: string };
      severity: 'danger' | 'warning';
      reason?: string;
    }> = [];

    for (const pair of pairSummaries) {
      if (pair.severity === 'ok') continue;
      const a = nodeMap.get(pair.speciesAId);
      const b = nodeMap.get(pair.speciesBId);
      if (!a || !b) continue;
      arcs.push({
        key: `${a.fish.id}-${b.fish.id}`,
        from: { vx: a.vx, vy: a.vy, id: a.fish.id },
        to: { vx: b.vx, vy: b.vy, id: b.fish.id },
        severity: pair.severity,
        reason: pair.reason,
      });
    }
    return arcs;
  }, [pairSummaries, placedNodes]);

  // Identify primary conflict species (for quick "Remove X" button)
  const conflictSpeciesIds = useMemo(() => {
    const counts = new Map<string, number>();
    conflictArcs.forEach((arc) => {
      counts.set(arc.from.id, (counts.get(arc.from.id) || 0) + 1);
      counts.set(arc.to.id, (counts.get(arc.to.id) || 0) + 1);
    });
    return counts;
  }, [conflictArcs]);

  const primaryConflictFish = useMemo(() => {
    if (overallLevel !== 'danger' || conflictSpeciesIds.size === 0) return null;
    // Prefer turtle/aggressive or highest conflict degree
    const sorted = [...selectedSpecies].sort((a, b) => {
      const aTurtle = /龟|turtle/i.test(`${a.name}${a.category}`) ? 10 : 0;
      const bTurtle = /龟|turtle/i.test(`${b.name}${b.category}`) ? 10 : 0;
      return (bTurtle + (conflictSpeciesIds.get(b.id) || 0)) - (aTurtle + (conflictSpeciesIds.get(a.id) || 0));
    });
    return sorted[0] || null;
  }, [conflictSpeciesIds, overallLevel, selectedSpecies]);

  // Temperature ruler calculation (16°C .. 32°C scale) using CleanSpeciesProfile
  const tempData = useMemo(() => {
    const rows = selectedSpecies.slice(0, 4).map((fish, idx) => ({
      fish,
      range: parseTempRange(fish),
      color: BAR_COLORS[idx % BAR_COLORS.length],
    }));
    const valid = rows.filter((r): r is { fish: Fish; range: [number, number]; color: string } => Boolean(r.range));
    if (valid.length === 0) return { rows, overlap: null as [number, number] | null, hasConflict: false };
    const overlapMin = Math.max(...valid.map((r) => r.range[0]));
    const overlapMax = Math.min(...valid.map((r) => r.range[1]));
    return {
      rows,
      overlap: overlapMin <= overlapMax ? ([overlapMin, overlapMax] as [number, number]) : null,
      hasConflict: valid.length >= 2 && overlapMin > overlapMax,
    };
  }, [selectedSpecies]);

  const clampPct = (temp: number) => Math.max(0, Math.min(100, ((temp - 16) / 16) * 100));

  // Simple visual load estimate for the gauge bar
  const loadEstimate = useMemo(() => {
    if (!tankVolumeLiters || tankVolumeLiters <= 0 || selectedSpecies.length === 0) return null;
    const hasTurtle = selectedSpecies.some((f) => /龟|turtle/i.test(`${f.name}${f.category}`));
    if (hasTurtle && tankVolumeLiters < 60) {
      return { pct: 95, tone: 'danger' as const, label: isEn ? 'Overloaded · separate tank' : '排泄超载 · 建议分缸' };
    }
    const baseLoad = selectedSpecies.reduce((acc, f) => {
      const sz = String(f.size || '').toLowerCase();
      return acc + (sz.includes('large') ? 22 : sz.includes('medium') ? 12 : 5);
    }, 0);
    const pct = Math.min(100, Math.max(16, Math.round((baseLoad / tankVolumeLiters) * 100)));
    if (pct >= 80) return { pct, tone: 'danger' as const, label: isEn ? `${pct}% · Tight space` : `${pct}% · 空间偏紧` };
    if (pct >= 55) return { pct, tone: 'caution' as const, label: isEn ? `${pct}% · Moderate` : `${pct}% · 负荷适中` };
    return { pct, tone: 'ok' as const, label: isEn ? `${pct}% · Roomy` : `${pct}% · 空间充裕` };
  }, [isEn, selectedSpecies, tankVolumeLiters]);

  const isDanger = overallLevel === 'danger';
  const isCaution = overallLevel === 'caution';

  return (
    <div className="space-y-3">
      {/* 1. LIVE AQUARIUM CROSS-SECTION STAGE */}
      <div
        className={`relative h-[222px] w-full overflow-hidden rounded-[24px] transition-colors duration-300 ${
          isDanger
            ? 'bg-gradient-to-b from-[#FDF1EE] via-[#FBF6F4] to-[#E6DFD3] ring-1 ring-orange-500/20 shadow-[0_12px_28px_-14px_rgba(194,65,12,0.18)]'
            : isCaution
              ? 'bg-gradient-to-b from-[#FFF9EB] via-[#FCFBF6] to-[#E8E2D4] ring-1 ring-amber-500/20 shadow-[0_12px_28px_-14px_rgba(180,83,9,0.14)]'
              : 'bg-gradient-to-b from-[#E2F4FC] via-[#EFF8FC] to-[#E7E2D5] ring-1 ring-[#0E7490]/12 shadow-[0_12px_28px_-14px_rgba(14,116,144,0.18)]'
        }`}
      >
        {/* Subtle water surface wave */}
        <svg
          aria-hidden="true"
          viewBox="0 0 360 24"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 top-0 h-5 w-full opacity-50"
        >
          <path
            d="M0,12 Q45,4 90,12 T180,12 T270,12 T360,12 L360,0 L0,0 Z"
            fill={isDanger ? '#FED7AA' : '#BAE6FD'}
          />
        </svg>

        {/* Subtle substrate bed */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-[#DFD8C8]/90 via-[#EAE4D7]/55 to-transparent"
        />

        {/* Depth strata hairlines */}
        <div className="pointer-events-none absolute inset-x-3 top-[86px] border-t border-dashed border-[#162A33]/10" />
        <div className="pointer-events-none absolute inset-x-3 top-[148px] border-t border-dashed border-[#162A33]/10" />
        <span className="pointer-events-none absolute left-3 top-[52px] text-[9.5px] font-semibold tracking-wider text-[#162A33]/35">
          {isEn ? 'TOP' : '上层'}
        </span>
        <span className="pointer-events-none absolute left-3 top-[112px] text-[9.5px] font-semibold tracking-wider text-[#162A33]/35">
          {isEn ? 'MID' : '中层'}
        </span>
        <span className="pointer-events-none absolute left-3 top-[172px] text-[9.5px] font-semibold tracking-wider text-[#162A33]/35">
          {isEn ? 'BTM' : '底层'}
        </span>

        {/* Top-left floating verdict badge */}
        <div className="absolute left-3 top-2.5 z-10 flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold shadow-xs backdrop-blur-md ${
              isDanger
                ? 'text-orange-700'
                : isCaution
                  ? 'text-amber-700'
                  : selectedSpecies.length >= 2
                    ? 'text-teal-700'
                    : 'text-[#162A33]'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isDanger
                  ? 'bg-orange-600'
                  : isCaution
                    ? 'bg-amber-500'
                    : selectedSpecies.length >= 2
                      ? 'bg-teal-500'
                      : 'bg-sky-500'
              }`}
            />
            {selectedSpecies.length >= 2
              ? overallHeadline
              : (isEn ? `Selected ${selectedSpecies.length}/4 · Add to test` : `已放入 ${selectedSpecies.length} 种 · 点下方加鱼试配`)}
          </span>
        </div>

        {/* Top-right clear / count pill */}
        <div className="absolute right-3 top-2.5 z-10 flex items-center gap-1.5">
          {selectedSpecies.length > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="rounded-full bg-white/80 px-2.5 py-1 text-[10.5px] font-semibold text-[#5E7682] shadow-2xs backdrop-blur-md transition hover:bg-white hover:text-rose-600 cursor-pointer"
            >
              {isEn ? 'Clear' : '清空'}
            </button>
          )}
        </div>

        {/* SVG Conflict Dashed Arcs */}
        {conflictArcs.length > 0 && (
          <svg
            aria-hidden="true"
            viewBox="0 0 360 222"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 z-[4] h-full w-full"
          >
            {conflictArcs.map((arc) => {
              const mx = (arc.from.vx + arc.to.vx) / 2;
              const my = Math.min(arc.from.vy, arc.to.vy) - 14;
              const strokeColor = arc.severity === 'danger' ? '#DC2626' : '#D97706';
              return (
                <g key={arc.key}>
                  <path
                    d={`M ${arc.from.vx} ${arc.from.vy} Q ${mx} ${my} ${arc.to.vx} ${arc.to.vy}`}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth="2"
                    strokeDasharray="5 4"
                    opacity="0.88"
                  />
                  <circle cx={arc.from.vx} cy={arc.from.vy} r="3.5" fill={strokeColor} />
                  <circle cx={arc.to.vx} cy={arc.to.vy} r="3.5" fill={strokeColor} />
                </g>
              );
            })}
          </svg>
        )}

        {/* Center conflict badge if any */}
        {conflictArcs.length > 0 && (
          <div className="pointer-events-none absolute left-1/2 top-1/2 z-[7] -translate-x-1/2 -translate-y-1/2">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold text-white shadow-md whitespace-nowrap ${
                isDanger ? 'bg-red-600' : 'bg-amber-600'
              }`}
            >
              ⚡ {conflictArcs[0].reason || (isDanger ? (isEn ? 'Conflict risk' : '存在混养冲突') : (isEn ? 'Caution needed' : '需留意条件'))}
            </span>
          </div>
        )}

        {/* Placed real transparent fish nodes */}
        {placedNodes.length === 0 ? (
          <button
            type="button"
            onClick={onScrollToPicker}
            className="absolute inset-0 z-[5] flex flex-col items-center justify-center gap-1.5 text-center cursor-pointer"
          >
            <span className="rounded-full bg-white/85 px-4 py-2 text-[12.5px] font-semibold text-[#162A33] shadow-xs backdrop-blur-sm">
              {isEn ? '+ Tap fish below to drop into tank' : '+ 点下方鱼图，放入水层测混养'}
            </span>
          </button>
        ) : (
          placedNodes.map(({ fish, xPct, yPx }) => {
            const isConflictNode = isDanger && conflictSpeciesIds.has(fish.id) && primaryConflictFish?.id === fish.id;
            return (
              <div
                key={fish.id}
                style={{ left: `${xPct}%`, top: `${yPx}px` }}
                className="absolute z-[6] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
              >
                <img
                  src={getSpeciesDisplayImage(fish)}
                  alt={fish.name}
                  className="h-9 w-14 object-contain drop-shadow-[0_6px_8px_rgba(18,45,58,0.18)] sm:h-10 sm:w-16"
                  referrerPolicy="no-referrer"
                />
                <button
                  type="button"
                  onClick={() => onRemoveSpecies(fish.id)}
                  aria-label={isEn ? `Remove ${fish.name}` : `移除${fish.name}`}
                  className={`mt-0.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold shadow-2xs transition cursor-pointer whitespace-nowrap ${
                    isConflictNode
                      ? 'bg-[#FFF1EE] text-orange-800 ring-1 ring-orange-500/40 hover:bg-orange-100'
                      : 'bg-white/90 text-[#162A33] hover:bg-white'
                  }`}
                >
                  <span className="max-w-[74px] truncate">{getSpeciesName(fish)}</span>
                  <X className="h-2.5 w-2.5 text-slate-400" />
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* 2. VISUAL TEMPERATURE OVERLAP RULER (shown when >= 1 species selected) */}
      {selectedSpecies.length > 0 && tempData.rows.some((r) => r.range) && (
        <div className="rounded-[20px] bg-white px-4 py-3.5 shadow-[0_6px_20px_-12px_rgba(22,42,51,0.1)] ring-1 ring-[#1E3F4B]/[0.06]">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <span className="text-[12px] font-bold text-[#162A33]">
              {isEn ? 'Temperature Overlap' : '水温重合标尺'}
            </span>
            {tempData.overlap ? (
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-teal-700 tabular-nums">
                {isEn
                  ? `Shared ${tempData.overlap[0]}–${tempData.overlap[1]}°C`
                  : `共同舒适区 ${tempData.overlap[0]}–${tempData.overlap[1]}°C`}
              </span>
            ) : tempData.hasConflict ? (
              <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-bold text-orange-700">
                {isEn ? 'No overlap · temp mismatch' : '水温无重合 · 存在温差冲突'}
              </span>
            ) : null}
          </div>

          <div className="relative pt-1">
            {tempData.overlap && selectedSpecies.length >= 2 && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-5 top-0 z-[1] rounded-md border-x border-dashed border-teal-600/45 bg-teal-500/12"
                style={{
                  left: `calc(64px + (100% - 64px) * ${clampPct(tempData.overlap[0]) / 100})`,
                  width: `calc((100% - 64px) * ${Math.max(4, clampPct(tempData.overlap[1]) - clampPct(tempData.overlap[0])) / 100})`,
                }}
              />
            )}

            <div className="relative z-[2] space-y-1.5">
              {tempData.rows.map(({ fish, range, color }) => {
                if (!range) return null;
                const left = clampPct(range[0]);
                const width = Math.max(6, clampPct(range[1]) - left);
                return (
                  <div key={fish.id} className="flex items-center gap-2">
                    <span className="w-[56px] shrink-0 truncate text-[10.5px] font-semibold text-[#5E7682]">
                      {getSpeciesName(fish)}
                    </span>
                    <div className="relative h-1.5 flex-1 rounded-full bg-slate-100">
                      <div
                        className="absolute inset-y-0 rounded-full"
                        style={{ left: `${left}%`, width: `${width}%`, background: color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-1.5 flex justify-between pl-[64px] text-[9.5px] text-slate-400 tabular-nums">
              <span>16°</span>
              <span>20°</span>
              <span>24°</span>
              <span>28°</span>
              <span>32°</span>
            </div>
          </div>
        </div>
      )}

      {/* 3. VISUAL SPACE LOAD GAUGE + CONFLICT ESCAPE HATCH */}
      {loadEstimate && (
        <div className="rounded-[18px] bg-white px-4 py-3 shadow-[0_4px_14px_-10px_rgba(22,42,51,0.1)] ring-1 ring-[#1E3F4B]/[0.06]">
          <div className="mb-1.5 flex items-center justify-between text-[11.5px]">
            <span className="font-semibold text-[#5E7682] tabular-nums">
              {isEn ? `Tank Load · ${Math.round(tankVolumeLiters || 0)}L` : `缸体负荷 · ${Math.round(tankVolumeLiters || 0)}L`}
            </span>
            <strong
              className={`font-bold tabular-nums ${
                loadEstimate.tone === 'danger'
                  ? 'text-orange-700'
                  : loadEstimate.tone === 'caution'
                    ? 'text-amber-700'
                    : 'text-[#162A33]'
              }`}
            >
              {loadEstimate.label}
            </strong>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EDF3F6]">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                loadEstimate.tone === 'danger'
                  ? 'bg-gradient-to-r from-orange-400 to-red-600'
                  : loadEstimate.tone === 'caution'
                    ? 'bg-gradient-to-r from-amber-400 to-amber-500'
                    : 'bg-gradient-to-r from-sky-400 to-teal-500'
              }`}
              style={{ width: `${loadEstimate.pct}%` }}
            />
          </div>
        </div>
      )}

      {isDanger && primaryConflictFish && (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onRemoveSpecies(primaryConflictFish.id)}
            className="flex !h-9 !min-h-0 flex-1 items-center justify-center rounded-full bg-[#162A33] px-4 text-[12px] font-semibold text-white transition hover:bg-[#1E3F4B] cursor-pointer"
          >
            {isEn ? `Remove ${getSpeciesName(primaryConflictFish)}` : `移除${getSpeciesName(primaryConflictFish)}`}
          </button>
          {onCreateSeparateTank && (
            <button
              type="button"
              onClick={onCreateSeparateTank}
              className="flex !h-9 !min-h-0 flex-1 items-center justify-center rounded-full bg-[#EEF4F7] px-4 text-[12px] font-semibold text-[#162A33] transition hover:bg-[#E2EDF2] cursor-pointer"
            >
              {isEn ? 'Start a separate tank' : '另起一个缸养'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
