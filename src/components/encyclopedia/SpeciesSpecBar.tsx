import { useMemo } from 'react';
import { useLiveAquariums } from '../../services/store/aqua-global-store';
import { getCleanTankMetrics } from '../../services/aquarium/clean-profile.service';

export type SpecBarField = 'temperature' | 'ph' | 'tank_size';

function parseNumericRange(text: string): { min: number; max: number } | null {
  const m = text.match(/(\d+(?:\.\d+)?)\s*[–—\-~～]\s*(\d+(?:\.\d+)?)/);
  if (!m) return null;
  const min = Number(m[1]);
  const max = Number(m[2]);
  if (!Number.isFinite(min) || !Number.isFinite(max) || max < min) return null;
  return { min, max };
}

function parseMinLiters(text: string, fallbackLiters?: number | null): number | null {
  if (fallbackLiters && Number.isFinite(fallbackLiters) && fallbackLiters > 0) {
    return Math.round(fallbackLiters);
  }
  const m = text.match(/(\d+(?:\.\d+)?)\s*L\b/i);
  if (!m) return null;
  const val = Number(m[1]);
  return Number.isFinite(val) && val > 0 ? Math.round(val) : null;
}

export function SpeciesSpecBar({
  field,
  displayVal,
  parsedRange,
  parsedMinLiters,
  isEn,
}: {
  field: SpecBarField;
  displayVal: string;
  parsedRange?: { min: number; max: number } | null;
  parsedMinLiters?: number | null;
  isEn: boolean;
}) {
  const { activeAquarium } = useLiveAquariums();

  const myTank = useMemo(() => {
    if (!activeAquarium) return { tempC: null as number | null, liters: null as number | null };
    const metrics = getCleanTankMetrics(activeAquarium);
    const parsedTemp = Number.parseFloat(String(activeAquarium.targetTemperature || ''));
    return {
      tempC: Number.isFinite(parsedTemp) && parsedTemp >= 10 && parsedTemp <= 40 ? parsedTemp : null,
      liters: metrics.effectiveLiters > 0 ? metrics.effectiveLiters : null,
    };
  }, [activeAquarium]);

  if (field === 'temperature') {
    const range = parsedRange || parseNumericRange(displayVal);
    if (!range) return null;
    const lower = 14;
    const upper = 34;
    const toPct = (v: number) => Math.max(0, Math.min(100, ((v - lower) / (upper - lower)) * 100));
    const left = toPct(range.min);
    const width = Math.max(8, Math.min(100 - left, toPct(range.max) - left));
    const hasMyTemp = myTank.tempC !== null;
    const myTempPct = hasMyTemp ? toPct(myTank.tempC!) : null;
    const inRange = hasMyTemp && myTank.tempC! >= range.min && myTank.tempC! <= range.max;
    const isTooLow = hasMyTemp && myTank.tempC! < range.min;

    return (
      <div className="mt-2.5">
        <div className="relative h-1.5 w-full rounded-full bg-[#1E3F4B]/10">
          <div
            className="absolute inset-y-0 rounded-full bg-[#1E3F4B]"
            style={{ left: `${left}%`, width: `${width}%` }}
          />
          {myTempPct !== null && (
            <span
              className={`absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-white ${
                inRange ? 'bg-[#0F766E]' : 'bg-amber-500'
              }`}
              style={{ left: `${myTempPct}%` }}
              title={isEn ? `My tank ${myTank.tempC}°C` : `我家缸 ${myTank.tempC}°C`}
            />
          )}
        </div>
        <div className="mt-1.5 flex items-center justify-between gap-1 text-[10px] tabular-nums">
          <span className="text-[#8FA3AC]">14°</span>
          {hasMyTemp ? (
            <span className={`truncate font-semibold ${inRange ? 'text-[#0F766E]' : 'text-amber-700'}`}>
              {inRange
                ? (isEn ? `Mine ${myTank.tempC}°C ✓` : `我家 ${myTank.tempC}°C ✓`)
                : isTooLow
                  ? (isEn ? `Mine ${myTank.tempC}°C low` : `我家 ${myTank.tempC}°C 偏低`)
                  : (isEn ? `Mine ${myTank.tempC}°C high` : `我家 ${myTank.tempC}°C 偏高`)}
            </span>
          ) : (
            <span className="text-[#8FA3AC]">{isEn ? 'Range' : '适温区间'}</span>
          )}
          <span className="text-[#8FA3AC]">34°</span>
        </div>
      </div>
    );
  }

  if (field === 'ph') {
    const range = parsedRange || parseNumericRange(displayVal);
    if (!range) return null;
    const lower = 5.0;
    const upper = 9.0;
    const toPct = (v: number) => Math.max(0, Math.min(100, ((v - lower) / (upper - lower)) * 100));
    const left = toPct(range.min);
    const width = Math.max(8, Math.min(100 - left, toPct(range.max) - left));
    const neutralPct = toPct(7.0);
    const prefLabel =
      range.max <= 7.0
        ? (isEn ? 'Acidic' : '喜弱酸')
        : range.min >= 7.0
          ? (isEn ? 'Alkaline' : '喜弱碱')
          : (isEn ? 'Neutral ok' : '含 7.0 中性');

    return (
      <div className="mt-2.5">
        <div className="relative h-1.5 w-full rounded-full bg-[#1E3F4B]/10">
          <div
            className="absolute inset-y-0 rounded-full bg-[#1E3F4B]"
            style={{ left: `${left}%`, width: `${width}%` }}
          />
          {/* Neutral pH 7.0 reference tick */}
          <span
            className="absolute top-1/2 h-2.5 w-[2px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#647B86]/70"
            style={{ left: `${neutralPct}%` }}
            title="pH 7.0"
          />
        </div>
        <div className="mt-1.5 flex items-center justify-between gap-1 text-[10px] tabular-nums">
          <span className="text-[#8FA3AC]">5.0</span>
          <span className="truncate font-medium text-[#526D74]">{prefLabel}</span>
          <span className="text-[#8FA3AC]">9.0</span>
        </div>
      </div>
    );
  }

  if (field === 'tank_size') {
    const minLiters = parseMinLiters(displayVal, parsedMinLiters);
    if (!minLiters) return null;
    const scaleMax = Math.max(120, Math.ceil((Math.max(minLiters, myTank.liters || 0) * 1.25) / 20) * 20);
    const reqPct = Math.max(10, Math.min(100, (minLiters / scaleMax) * 100));
    const hasMyLiters = myTank.liters !== null;
    const myPct = hasMyLiters ? Math.max(4, Math.min(100, (myTank.liters! / scaleMax) * 100)) : null;
    const enough = hasMyLiters && myTank.liters! >= minLiters;

    return (
      <div className="mt-2.5">
        <div className="relative h-1.5 w-full rounded-full bg-[#1E3F4B]/10">
          <div
            className="h-full rounded-full bg-[#1E3F4B]"
            style={{ width: `${reqPct}%` }}
          />
          {myPct !== null && (
            <span
              className={`absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-white ${
                enough ? 'bg-[#0F766E]' : 'bg-[#D9483B]'
              }`}
              style={{ left: `${myPct}%` }}
              title={isEn ? `My tank ${myTank.liters}L` : `我家缸 ${myTank.liters}L`}
            />
          )}
        </div>
        <div className="mt-1.5 flex items-center justify-between gap-1 text-[10px] tabular-nums">
          <span className="text-[#8FA3AC]">0L</span>
          {hasMyLiters ? (
            <span className={`truncate font-semibold ${enough ? 'text-[#0F766E]' : 'text-[#D9483B]'}`}>
              {enough
                ? (isEn ? `Mine ${myTank.liters}L ✓` : `我家 ${myTank.liters}L 够大 ✓`)
                : (isEn ? `Mine ${myTank.liters}L small` : `我家 ${myTank.liters}L 偏小`)}
            </span>
          ) : (
            <span className="text-[#8FA3AC]">{isEn ? 'Min tank' : '起步容积'}</span>
          )}
          <span className="text-[#8FA3AC]">{scaleMax}L</span>
        </div>
      </div>
    );
  }

  return null;
}
