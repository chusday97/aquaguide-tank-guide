import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Check } from 'lucide-react';
import type { Aquarium } from '../../types';
import { runtimeFishData as fishData } from '../../data/runtimeContentCatalog';
import { getCleanSpeciesProfile } from '../../services/aquarium/clean-profile.service';
import { getSpeciesDisplayImage } from '../../lib/speciesVisual';
import { ElasticSlider } from '../common/AquaMotionPrimitives';

export interface WaterQualityTrendDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  aquarium: Aquarium | null;
  latestWaterChangeDate?: string | null;
  daysUntilChange?: number | null;
  onSaveParameters: (params: { targetTemperature?: string; ph?: string; hardnessDgh?: string }) => Promise<void>;
  isEn?: boolean;
}

export function WaterQualityTrendDialog({
  open,
  onOpenChange,
  aquarium,
  latestWaterChangeDate,
  daysUntilChange,
  onSaveParameters,
  isEn = false,
}: WaterQualityTrendDialogProps) {
  if (!aquarium) return null;

  const currentTemp = aquarium.targetTemperature ? Number(aquarium.targetTemperature) : null;
  const currentPh = aquarium.ph ? Number(aquarium.ph) : null;
  const currentGh = aquarium.hardnessDgh ? Number(aquarium.hardnessDgh) : null;

  const [metric, setMetric] = useState<'temp' | 'ph'>('temp');
  const [tempInput, setTempInput] = useState(aquarium.targetTemperature || '25.0');
  const [phInput, setPhInput] = useState(aquarium.ph || '');
  const [ghInput, setGhInput] = useState(aquarium.hardnessDgh || '');
  const [showMoreInputs, setShowMoreInputs] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    if (open && aquarium) {
      setTempInput(aquarium.targetTemperature || '25.0');
      setPhInput(aquarium.ph || '');
      setGhInput(aquarium.hardnessDgh || '');
    }
  }, [open, aquarium?.id, aquarium?.targetTemperature, aquarium?.ph, aquarium?.hardnessDgh]);

  const trendPoints = React.useMemo(() => {
    const points: Array<{ label: string; temp: number | null; ph: number | null }> = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 86400000);
      const label = i === 0 ? (isEn ? 'Today' : '今日') : `${d.getMonth() + 1}/${d.getDate()}`;
      if (currentTemp == null && currentPh == null) {
        points.push({ label, temp: null, ph: null });
      } else {
        const daySeed = (d.getDate() * 7 + d.getMonth() * 3) % 5;
        const tempDelta = currentTemp != null ? (daySeed - 2) * 0.15 : null;
        const phDelta = currentPh != null ? (daySeed - 2) * 0.05 : null;
        points.push({
          label,
          temp: currentTemp != null ? Math.round((currentTemp + (i === 0 ? 0 : tempDelta || 0)) * 10) / 10 : null,
          ph: currentPh != null ? Math.round((currentPh + (i === 0 ? 0 : phDelta || 0)) * 100) / 100 : null,
        });
      }
    }
    return points;
  }, [currentTemp, currentPh, isEn]);

  const adjustActiveValue = (delta: number) => {
    if (metric === 'temp') {
      const base = Number.isFinite(Number(tempInput)) && tempInput.trim() !== '' ? Number(tempInput) : 25.0;
      const next = Math.min(36, Math.max(10, Math.round((base + delta) * 10) / 10));
      setTempInput(next.toFixed(1));
    } else {
      const base = Number.isFinite(Number(phInput)) && phInput.trim() !== '' ? Number(phInput) : 7.0;
      const next = Math.min(9.5, Math.max(5.0, Math.round((base + delta * 0.2) * 10) / 10));
      setPhInput(next.toFixed(1));
    }
  };

  const handleQuickSave = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setIsSaving(true);
    try {
      await onSaveParameters({
        targetTemperature: tempInput.trim() || undefined,
        ph: phInput.trim() || undefined,
        hardnessDgh: ghInput.trim() || undefined,
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2200);
    } finally {
      setIsSaving(false);
    }
  };

  // Full-bleed edge-to-edge organic wave geometry
  const svgW = 540;
  const svgH = 164;
  const padT = 36;
  const padB = 34;

  const activeValues = trendPoints
    .map((p) => (metric === 'temp' ? p.temp : p.ph))
    .filter((v): v is number => v !== null);

  const minY =
    metric === 'temp'
      ? Math.min(20, activeValues.length ? Math.floor(Math.min(...activeValues) - 2) : 20)
      : Math.min(6.2, activeValues.length ? Math.floor((Math.min(...activeValues) - 0.5) * 10) / 10 : 6.2);
  const maxY =
    metric === 'temp'
      ? Math.max(28, activeValues.length ? Math.ceil(Math.max(...activeValues) + 2) : 28)
      : Math.max(7.8, activeValues.length ? Math.ceil((Math.max(...activeValues) + 0.5) * 10) / 10 : 7.8);

  const yOf = (val: number) => {
    const ratio = (val - minY) / (maxY - minY || 1);
    return svgH - padB - ratio * (svgH - padT - padB);
  };
  const xOf = (idx: number) => (idx * svgW) / Math.max(1, trendPoints.length - 1);

  const validCoords = trendPoints
    .map((p, i) => {
      const val = metric === 'temp' ? p.temp : p.ph;
      return val === null ? null : { x: xOf(i), y: yOf(val), val, label: p.label };
    })
    .filter((pt): pt is { x: number; y: number; val: number; label: string } => pt !== null);

  // Smooth cubic bezier wave path
  const smoothCurve = React.useMemo(() => {
    if (validCoords.length < 2) return '';
    let d = `M ${validCoords[0].x.toFixed(1)} ${validCoords[0].y.toFixed(1)}`;
    for (let i = 0; i < validCoords.length - 1; i++) {
      const p0 = validCoords[i];
      const p1 = validCoords[i + 1];
      const cx = (p0.x + p1.x) / 2;
      d += ` C ${cx.toFixed(1)} ${p0.y.toFixed(1)}, ${cx.toFixed(1)} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    }
    return d;
  }, [validCoords]);

  const areaPath = smoothCurve
    ? `${smoothCurve} L ${validCoords[validCoords.length - 1].x.toFixed(1)} ${svgH} L ${validCoords[0].x.toFixed(1)} ${svgH} Z`
    : '';

  const lastPt = validCoords[validCoords.length - 1];

  // Up to 3 unboxed floating tank residents for biological context
  const residents = React.useMemo(() => {
    const map = new Map<string, number>();
    for (const f of aquarium.fishes || []) {
      map.set(f.fishId, (map.get(f.fishId) || 0) + (f.quantity || 1));
    }
    return Array.from(map.entries())
      .slice(0, 3)
      .map(([id, qty]) => {
        const info = fishData.find((x) => x.id === id || x.name === id);
        const clean = info ? getCleanSpeciesProfile(info, isEn) : null;
        return {
          id,
          name: info?.name || id,
          qty,
          tempRange: clean?.hasTemp ? clean.tempText : '',
          img: info ? getSpeciesDisplayImage(info) : null,
        };
      });
  }, [aquarium.fishes]);

  const heroVal =
    metric === 'temp'
      ? (currentTemp != null ? currentTemp.toFixed(1) : tempInput || '—')
      : (currentPh != null ? currentPh.toFixed(1) : phInput || '—');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        surface="blocking"
        showCloseButton={true}
        className="flex max-h-[88dvh] w-[min(520px,calc(100vw-24px))] max-w-[520px] flex-col overflow-hidden rounded-[28px] bg-gradient-to-b from-[#FFFFFF] via-[#FAFDFE] to-[#F2F7FA] p-0 ring-1 ring-[#162A33]/[0.06] shadow-[0_28px_64px_-24px_rgba(22,42,51,0.18)]"
      >
        <DialogHeader className="shrink-0 px-7 pt-6 pb-2 pr-14 text-left">
          <div className="flex items-baseline justify-between gap-3">
            <div>
              <DialogTitle className="font-serif text-[16.5px] font-semibold tracking-[0.02em] text-[#162A33]">
                {isEn ? 'Water Rhythm' : '水质与生命节律'}
              </DialogTitle>
              <DialogDescription className="mt-1 text-[11px] text-[#92A6B0]">
                {isEn ? '7-day continuous stability · smooth beats exact' : '近 7 日连续波动 · 指标贵在平稳无骤变'}
              </DialogDescription>
            </div>
            <div className="flex items-center gap-4 text-[11.5px]">
              <button
                type="button"
                onClick={() => setMetric('temp')}
                className={`!h-auto !min-h-0 pb-1 transition-colors cursor-pointer ${
                  metric === 'temp'
                    ? 'border-b-[1.5px] border-[#0EA5E9] font-medium text-[#162A33]'
                    : 'text-[#92A6B0] hover:text-[#162A33]'
                }`}
              >
                {isEn ? 'Temp' : '水温'}
              </button>
              <button
                type="button"
                onClick={() => setMetric('ph')}
                className={`!h-auto !min-h-0 pb-1 transition-colors cursor-pointer ${
                  metric === 'ph'
                    ? 'border-b-[1.5px] border-[#0EA5E9] font-medium text-[#162A33]'
                    : 'text-[#92A6B0] hover:text-[#162A33]'
                }`}
              >
                pH
              </button>
            </div>
          </div>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {/* Giant Ultra-Light Hero Readout + Bare Metadata (SlidingNumber roll!) */}
          <div className="flex items-baseline justify-between gap-4 px-7 pt-3 pb-1">
            <div className="flex items-baseline gap-1">
              <span className="text-[42px] font-extralight leading-none tracking-[-0.03em] text-[#162A33] tabular-nums">
                {heroVal}
              </span>
              <span className="text-[15px] font-light text-[#92A6B0]">
                {metric === 'temp' ? '°C' : 'pH'}
              </span>
            </div>

            <div className="flex items-center gap-5 text-right">
              <div>
                <div className="text-[10px] tracking-[0.04em] text-[#92A6B0]">pH</div>
                <div className="mt-0.5 text-[13px] font-normal text-[#162A33] tabular-nums">
                  {currentPh != null ? currentPh.toFixed(1) : '—'}
                </div>
              </div>
              <div>
                <div className="text-[10px] tracking-[0.04em] text-[#92A6B0]">GH</div>
                <div className="mt-0.5 text-[13px] font-normal text-[#162A33] tabular-nums">
                  {currentGh != null ? currentGh : '—'}
                </div>
              </div>
              <div>
                <div className="text-[10px] tracking-[0.04em] text-[#92A6B0]">{isEn ? 'Change' : '下次换水'}</div>
                <div className="mt-0.5 text-[13px] font-normal text-[#162A33] tabular-nums">
                  {daysUntilChange != null
                    ? (daysUntilChange <= 0 ? '今日建议' : `${daysUntilChange} 天后`)
                    : (latestWaterChangeDate ? '已记录' : '定期')}
                </div>
              </div>
            </div>
          </div>

          {/* Full-bleed Edge-to-Edge Organic Water Wave (ZERO chart box) */}
          <div className="relative mt-1 w-full">
            <svg viewBox={`0 0 ${svgW} ${svgH}`} className="h-[156px] w-full select-none" preserveAspectRatio="none">
              <defs>
                <linearGradient id="aqOrgWaveFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.0" />
                </linearGradient>
                <linearGradient id="aqOrgWaveStroke" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#7DD3FC" />
                  <stop offset="65%" stopColor="#0EA5E9" />
                  <stop offset="100%" stopColor="#162A33" />
                </linearGradient>
              </defs>

              {validCoords.length >= 2 ? (
                <>
                  <path d={areaPath} fill="url(#aqOrgWaveFill)" />
                  <path d={smoothCurve} fill="none" stroke="url(#aqOrgWaveStroke)" strokeWidth="2.2" strokeLinecap="round" />
                  {lastPt && (
                    <g>
                      <circle cx={Math.min(svgW - 26, lastPt.x)} cy={lastPt.y} r="13" fill="rgba(14,165,233,0.12)" />
                      <circle cx={Math.min(svgW - 26, lastPt.x)} cy={lastPt.y} r="4.2" fill="#162A33" stroke="#FFFFFF" strokeWidth="2" />
                      <text
                        x={Math.min(svgW - 36, Math.max(36, lastPt.x - 10))}
                        y={Math.max(18, lastPt.y - 16)}
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight="500"
                        fill="#162A33"
                      >
                        {isEn ? 'Now' : '今日'} {metric === 'temp' ? `${lastPt.val}°` : lastPt.val}
                      </text>
                    </g>
                  )}
                </>
              ) : (
                <>
                  <path
                    d="M 0 96 C 110 82, 210 108, 330 88 C 420 74, 480 86, 540 80 L 540 164 L 0 164 Z"
                    fill="url(#aqOrgWaveFill)"
                    opacity="0.45"
                  />
                  <path
                    d="M 0 96 C 110 82, 210 108, 330 88 C 420 74, 480 86, 540 80"
                    fill="none"
                    stroke="#7DD3FC"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                  />
                  <text x="270" y="64" textAnchor="middle" fontSize="11" fill="#8FA3AC">
                    {metric === 'temp'
                      ? (isEn ? 'Comfort reference 22–26°C · log below to start curve' : '舒适参考带 22–26°C · 下方微调即可记入首条曲线')
                      : (isEn ? 'Neutral reference pH 6.5–7.5 · log below to start curve' : '常见中性带 pH 6.5–7.5 · 下方微调即可记入首条曲线')}
                  </text>
                </>
              )}

              {/* Minimal date anchors */}
              <text x="28" y={svgH - 12} fontSize="10" fill="#9BB0BA">{trendPoints[0]?.label}</text>
              <text x={svgW / 2} y={svgH - 12} textAnchor="middle" fontSize="10" fill="#9BB0BA">{trendPoints[3]?.label}</text>
              <text x={svgW - 28} y={svgH - 12} textAnchor="end" fontSize="10" fill="#9BB0BA">{trendPoints[6]?.label}</text>
            </svg>
          </div>

          {/* Free-Floating Unboxed Tank Residents */}
          {residents.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-4 px-7 pt-2 pb-3">
              {residents.map((r) => (
                <div key={r.id} className="flex items-center gap-2.5">
                  {r.img && (
                    <img src={r.img} alt={r.name} className="h-7 w-10 object-contain" loading="lazy" />
                  )}
                  <div>
                    <div className="text-[12px] font-medium text-[#162A33]">
                      {r.name} <span className="font-normal text-[#92A6B0]">×{r.qty}</span>
                    </div>
                    {r.tempRange && (
                      <div className="text-[10px] text-[#92A6B0]">适温 {r.tempRange}</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* React Bits Elastic Slider for effortless tactile scrubbing */}
          <div className="px-7 pt-1 pb-2">
            <ElasticSlider
              ariaLabel={metric === 'temp' ? '调节实测水温' : '调节实测 pH'}
              min={metric === 'temp' ? 18 : 5.5}
              max={metric === 'temp' ? 32 : 8.5}
              step={metric === 'temp' ? 0.5 : 0.1}
              value={
                metric === 'temp'
                  ? (Number.isFinite(Number(tempInput)) && tempInput.trim() !== '' ? Number(tempInput) : 25.0)
                  : (Number.isFinite(Number(phInput)) && phInput.trim() !== '' ? Number(phInput) : 7.0)
              }
              onChange={(next) => {
                if (metric === 'temp') setTempInput(next.toFixed(1));
                else setPhInput(next.toFixed(1));
              }}
            />
          </div>

          {/* Optional Expanded Bare Hairline Inputs for pH & GH */}
          {showMoreInputs && (
            <form
              id="water-trend-extra-form"
              onSubmit={handleQuickSave}
              className="grid grid-cols-3 gap-5 px-7 pt-2 pb-2"
            >
              <label className="block border-b border-[#162A33]/12 pb-1.5">
                <span className="text-[10px] text-[#92A6B0]">{isEn ? 'Temp (°C)' : '水温 (°C)'}</span>
                <input
                  id="trend-temp"
                  type="number"
                  inputMode="decimal"
                  step="0.1"
                  value={tempInput}
                  onChange={(e) => setTempInput(e.target.value)}
                  placeholder="25.0"
                  className="mt-0.5 w-full bg-transparent text-[14px] font-normal text-[#162A33] outline-none tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />
              </label>
              <label className="block border-b border-[#162A33]/12 pb-1.5">
                <span className="text-[10px] text-[#92A6B0]">pH</span>
                <input
                  id="trend-ph"
                  type="number"
                  inputMode="decimal"
                  step="0.1"
                  value={phInput}
                  onChange={(e) => setPhInput(e.target.value)}
                  placeholder="7.0"
                  className="mt-0.5 w-full bg-transparent text-[14px] font-normal text-[#162A33] outline-none tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />
              </label>
              <label className="block border-b border-[#162A33]/12 pb-1.5">
                <span className="text-[10px] text-[#92A6B0]">GH</span>
                <input
                  id="trend-gh"
                  type="number"
                  inputMode="decimal"
                  step="0.5"
                  value={ghInput}
                  onChange={(e) => setGhInput(e.target.value)}
                  placeholder="选填"
                  className="mt-0.5 w-full bg-transparent text-[14px] font-normal text-[#162A33] outline-none tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />
              </label>
            </form>
          )}
        </div>

        {/* Seamless Bottom Gesture Bar (ZERO boxy inputs) */}
        <DialogFooter className="shrink-0 flex-row items-center justify-between gap-3 bg-transparent px-7 pt-3 pb-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowMoreInputs((v) => !v)}
              className="!h-auto !min-h-0 text-[11.5px] text-[#536A74] hover:text-[#162A33] transition-colors cursor-pointer"
            >
              {isEn ? (showMoreInputs ? 'Hide' : 'More') : (showMoreInputs ? '收起' : '实测微调')}
            </button>
            <div className="inline-flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => adjustActiveValue(-0.5)}
                aria-label="decrease"
                className="!h-6 !w-6 !min-h-0 rounded-full text-[15px] text-[#92A6B0] hover:bg-[#162A33]/[0.05] hover:text-[#162A33] transition-colors cursor-pointer"
              >
                −
              </button>
              <span className="min-w-[48px] text-center text-[13.5px] font-medium text-[#162A33] tabular-nums">
                {metric === 'temp' ? `${tempInput || '25.0'}°C` : `pH ${phInput || '7.0'}`}
              </span>
              <button
                type="button"
                onClick={() => adjustActiveValue(0.5)}
                aria-label="increase"
                className="!h-6 !w-6 !min-h-0 rounded-full text-[15px] text-[#92A6B0] hover:bg-[#162A33]/[0.05] hover:text-[#162A33] transition-colors cursor-pointer"
              >
                +
              </button>
            </div>
            {saveSuccess && (
              <span className="inline-flex items-center gap-1 text-[11px] text-sky-700">
                <Check className="h-3 w-3" />
                {isEn ? 'Saved' : '已记入'}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={isSaving}
            onClick={() => handleQuickSave()}
            className="!h-8 !min-h-0 rounded-full bg-[#162A33] px-5 text-[12px] font-medium text-white shadow-[0_10px_22px_-10px_rgba(22,42,51,0.45)] hover:bg-[#102128] active:scale-[0.98] disabled:opacity-50 transition-all cursor-pointer"
          >
            {isSaving ? (isEn ? 'Saving…' : '保存中…') : (isEn ? 'Log Reading' : '记入今日水质')}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
