import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Activity, AlertTriangle, Check, Droplets, Thermometer } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { Aquarium } from '../../types';
import {
  assessWaterQuality, dailyWaterReadings, localDayKey, readingsInDays,
  validateWaterQualityDraft, WATER_QUALITY_FIELDS,
  type WaterQualityDraft, type WaterQualityField, type WaterQualityReading, type WaterQualitySpeciesNeed,
} from '../../services/aquarium/water-quality.service';

export interface WaterQualityTrendDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  aquarium: Aquarium | null;
  readings: WaterQualityReading[];
  speciesNeeds: WaterQualitySpeciesNeed[];
  latestWaterChangeDate?: string | null;
  daysUntilChange?: number | null;
  onSaveReading: (draft: WaterQualityDraft) => Promise<void>;
  isEn?: boolean;
}

const FIELD_LABELS: Record<WaterQualityField, { zh: string; en: string; unit: string; step: string }> = {
  temperatureC: { zh: '实测水温', en: 'Measured temperature', unit: '°C', step: '0.1' },
  ph: { zh: 'pH', en: 'pH', unit: '', step: '0.1' },
  ghDgh: { zh: 'GH（选填）', en: 'GH (optional)', unit: '°dGH', step: '0.5' },
  ammoniaMgL: { zh: '总氨（氨／铵）', en: 'Total ammonia (NH₃/NH₄⁺)', unit: 'mg/L', step: 'any' },
  nitriteMgL: { zh: '亚硝酸盐', en: 'Nitrite (NO₂⁻)', unit: 'mg/L', step: 'any' },
  nitrateMgL: { zh: '硝酸盐', en: 'Nitrate (NO₃⁻)', unit: 'mg/L', step: 'any' },
};

const emptyDraft = (): WaterQualityDraft => ({ date: localDayKey() });

/** Draw only actual dated observations. Lines connect measured points, never generated daily values. */
function RealTrend({ rows, field, label, unit }: {
  rows: WaterQualityReading[];
  field: WaterQualityField;
  label: string;
  unit: string;
}) {
  const samples = rows.filter(r => r[field] !== undefined);
  if (samples.length === 0) return (
    <div className="rounded-xl border border-dashed border-slate-200 bg-white px-3 py-4 text-center text-xs text-slate-500"
      data-water-trend-empty={field}>{label}：暂无实测记录</div>
  );
  const values = samples.map(r => r[field]!);
  const min = Math.min(...values), max = Math.max(...values);
  const pad = Math.max((max - min) * 0.15,
    field === 'ph' ? 0.1 : field === 'temperatureC' ? 0.3 : field === 'ghDgh' ? 0.5 : Math.max(max * 0.08, 0.01));
  const bottom = min - pad, top = max + pad, range = top - bottom || 1;
  const startDay = new Date(rows[0].date + 'T12:00:00').getTime();
  const endDay = new Date(rows[rows.length - 1].date + 'T12:00:00').getTime();
  const span = Math.max(1, endDay - startDay);
  const coords = samples.map(r => ({
    x: 28 + (new Date(r.date + 'T12:00:00').getTime() - startDay) / span * 304,
    y: 95 - (r[field]! - bottom) / range * 70,
    value: r[field]!, date: r.date,
  }));
  const path = coords.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  return (
    <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-3" data-water-trend-field={field}>
      <div className="flex justify-between gap-2 text-xs font-semibold text-slate-700">
        <span>{label}</span><span className="text-slate-500">{samples.length} 次实测</span>
      </div>
      <svg viewBox="0 0 360 122" className="mt-1 w-full" role="img" aria-label={`${label}实测趋势，${samples.length} 个采样点`}>
        <line x1="28" y1="103" x2="332" y2="103" stroke="#CBD5E1" />
        <line x1="28" y1="18" x2="28" y2="103" stroke="#CBD5E1" />
        {coords.length > 1 && <path d={path} fill="none" stroke="#0F766E" strokeWidth="2" strokeLinejoin="round" />}
        {coords.map(p => <circle key={p.date} cx={p.x} cy={p.y} r="4.5" fill="#0F766E" stroke="white" strokeWidth="1.5">
          <title>{p.date} · {p.value} {unit}</title>
        </circle>)}
        <text x="28" y="117" fontSize="10" fill="#64748B">{rows[0].date.slice(5)}</text>
        <text x="332" y="117" textAnchor="end" fontSize="10" fill="#64748B">{rows[rows.length - 1].date.slice(5)}</text>
        <text x="31" y="17" fontSize="10" fill="#64748B">{max} {unit}</text>
      </svg>
    </div>
  );
}

export function WaterQualityTrendDialog({
  open, onOpenChange, aquarium, readings, speciesNeeds, latestWaterChangeDate,
  daysUntilChange, onSaveReading, isEn = false,
}: WaterQualityTrendDialogProps) {
  const [draft, setDraft] = useState<WaterQualityDraft>(emptyDraft);
  const [days, setDays] = useState<7 | 30>(7);
  const [showExtraTrends, setShowExtraTrends] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (open) { setDraft(emptyDraft()); setError(''); setSaved(false); }
  }, [open, aquarium?.id]);

  const periodRows = useMemo(() => dailyWaterReadings(readings, days), [readings, days]);
  const recent = useMemo(() => readingsInDays(readings, days), [readings, days]);
  const guidance = useMemo(() => assessWaterQuality(
    readings, Boolean(aquarium?.fishes.some(f => f.quantity > 0)), new Date(), speciesNeeds,
  ), [readings, aquarium, speciesNeeds]);
  const latest = readings[0];
  const lastTemperature = readings.find(row => row.temperatureC !== undefined);
  const lastPh = readings.find(row => row.ph !== undefined);
  const lastAmmonia = readings.find(row => row.ammoniaMgL !== undefined);
  const lastNitrite = readings.find(row => row.nitriteMgL !== undefined);

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    if (!aquarium || saving) return;
    try {
      validateWaterQualityDraft(draft);
      setSaving(true); setError(''); setSaved(false);
      await onSaveReading(draft);
      setDraft(emptyDraft());
      setSaved(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '水质记录保存失败，请重试。');
    } finally { setSaving(false); }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton className="flex h-[90dvh] max-h-[90dvh] w-[94vw] max-w-2xl flex-col overflow-hidden rounded-[20px] bg-[#FAF9F6] p-0">
        <DialogHeader className="shrink-0 border-b border-slate-200 bg-white px-4 py-3 sm:px-5">
          <DialogTitle className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Droplets className="h-4 w-4 text-teal-700" />
            {isEn ? 'Water quality log' : '水质管理'}
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            {isEn ? 'Measured readings only. No estimated trend or automatic safety certificate.'
              : '只记录真实测量值 · 没测的项目留空 · 不以单次测量判断鱼缸安全'}
          </DialogDescription>
        </DialogHeader>
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5">
          {!aquarium ? <p className="text-sm text-slate-600">请先选择鱼缸。</p> : (
            <>
              <section className="grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label="最新水质数据">
                <div className="rounded-xl border border-slate-200 bg-white p-3">
                  <div className="flex items-center gap-1 text-xs text-slate-500"><Thermometer className="h-3.5 w-3.5" />实测水温</div>
                  <div className="mt-1 text-lg font-bold tabular-nums">{lastTemperature?.temperatureC !== undefined ? `${lastTemperature.temperatureC}°C` : '未测'}</div>
                  <div className="text-[10px] text-slate-500">{lastTemperature?.date || '暂无记录'}</div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3">
                  <div className="text-xs text-slate-500">pH</div><div className="mt-1 text-lg font-bold tabular-nums">{lastPh?.ph ?? '未测'}</div>
                  <div className="text-[10px] text-slate-500">{lastPh?.date || '暂无记录'}</div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3">
                  <div className="text-xs text-slate-500">总氨 · mg/L</div><div className="mt-1 text-lg font-bold tabular-nums">{lastAmmonia?.ammoniaMgL ?? '未测'}</div>
                  <div className="text-[10px] text-slate-500">{lastAmmonia?.date || '暂无记录'}</div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3">
                  <div className="text-xs text-slate-500">亚硝酸盐 · mg/L</div><div className="mt-1 text-lg font-bold tabular-nums">{lastNitrite?.nitriteMgL ?? '未测'}</div>
                  <div className="text-[10px] text-slate-500">{lastNitrite?.date || '暂无记录'}</div>
                </div>
              </section>
              <p className="text-[11px] text-slate-500">
                {latest ? `最近一次实测：${latest.date}；本次未填写的参数不表示为零。` : '尚无水质测量记录。原有鱼缸设定值不会冒充实测值。'}
              </p>
              <section data-water-quality-guidance={guidance.severity}
                className={`rounded-xl border p-3 ${guidance.severity === 'urgent' ? 'border-rose-200 bg-rose-50' : guidance.severity === 'attention' ? 'border-amber-200 bg-amber-50' : 'border-slate-200 bg-white'}`}>
                <div className="flex gap-2">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-slate-600" />
                  <div>
                    <div className="text-sm font-semibold text-slate-900">{guidance.title}</div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-700">{guidance.message}</p>
                  </div>
                </div>
                <p className="mt-2 text-[11px] text-slate-500">
                  {aquarium.fishes.some(f => f.quantity > 0) ? '当前按有鱼缸提供提醒。' : '当前按无鱼缸提供提醒。'}
                  {aquarium.waterType === 'Saltwater' ? ' 海水缸还需使用适用的盐度等专项检测，不能套用淡水养护方案。' : ' 请结合缸内鱼种耐受范围和原水条件。'}
                </p>
              </section>

              <section data-water-quality-trend>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <h3 className="flex items-center gap-1.5 text-sm font-semibold"><Activity className="h-4 w-4 text-teal-700" />真实水质趋势</h3>
                  <div className="flex rounded-lg border border-slate-200 bg-white p-0.5">
                    {([7, 30] as const).map(n => <button key={n} type="button"
                      onClick={() => setDays(n)}
                      aria-pressed={days === n} data-water-quality-period={n}
                      className={`rounded-md px-3 py-1.5 text-xs ${days === n ? 'bg-teal-800 text-white' : 'text-slate-600'}`}>{n} 日</button>)}
                  </div>
                </div>
                {periodRows.length === 0 ? (
                  <div data-water-quality-no-measurements className="rounded-xl border border-dashed border-slate-200 bg-white p-5 text-center text-sm text-slate-500">
                    最近 {days} 天暂无实测数据。录入后才会显示走势。
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <RealTrend rows={periodRows} field="temperatureC" label="水温" unit="°C" />
                      <RealTrend rows={periodRows} field="ph" label="pH" unit="" />
                    </div>
                    <button type="button" data-water-quality-extra-trends
                      aria-expanded={showExtraTrends} onClick={() => setShowExtraTrends(x => !x)}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-teal-800">
                      {showExtraTrends ? '收起其它指标' : '查看氨、亚硝酸盐、硝酸盐及 GH 趋势'}
                    </button>
                    {showExtraTrends && <div data-water-quality-extra-charts className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <RealTrend rows={periodRows} field="ammoniaMgL" label="总氨" unit="mg/L" />
                      <RealTrend rows={periodRows} field="nitriteMgL" label="亚硝酸盐" unit="mg/L" />
                      <RealTrend rows={periodRows} field="nitrateMgL" label="硝酸盐" unit="mg/L" />
                      <RealTrend rows={periodRows} field="ghDgh" label="GH" unit="°dGH" />
                    </div>}
                  </div>
                )}
                <p className="mt-2 text-[11px] text-slate-500">
                  {recent.length} 条检测记录，覆盖 {periodRows.length} 天。折线只连接有实际读数的采样点；未测日期不补值、不插值。
                </p>
              </section>

              <form onSubmit={handleSave} className="space-y-3 rounded-xl border border-slate-200 bg-white p-3 sm:p-4"
                data-water-quality-entry>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold">新增水质检测</h3>
                  {saved && <span className="flex items-center gap-1 text-xs text-teal-700"><Check className="h-3.5 w-3.5" />已保存实测记录</span>}
                </div>
                <div>
                  <Label htmlFor="water-test-date" className="text-xs">检测日期</Label>
                  <Input id="water-test-date" type="date" max={localDayKey()} required
                    value={draft.date} onChange={e => setDraft(p => ({ ...p, date: e.target.value }))}
                    className="mt-1 h-10 text-sm" />
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {WATER_QUALITY_FIELDS.map(field => {
                    const metadata = FIELD_LABELS[field];
                    return <div key={field} className="min-w-0">
                      <Label htmlFor={`water-test-${field}`} className="text-[11px] leading-snug text-slate-700">
                        {isEn ? metadata.en : metadata.zh}{metadata.unit ? `（${metadata.unit}）` : ''}
                      </Label>
                      <Input id={`water-test-${field}`} type="number" inputMode="decimal" min="0"
                        step={metadata.step} placeholder="未测"
                        value={draft[field] || ''} onChange={e => setDraft(p => ({ ...p, [field]: e.target.value }))}
                        className="mt-1 h-10 text-sm" />
                    </div>;
                  })}
                </div>
                <p className="text-[11px] leading-relaxed text-slate-500">
                  氨、亚硝酸盐、硝酸盐按试剂读数录入 mg/L；先确认试剂单位。未测留空，0 只表示实际检测为 0，不代表绝对安全。
                </p>
                {error && <p role="alert" className="text-xs text-rose-700">{error}</p>}
                <Button type="submit" disabled={saving} className="w-full rounded-xl bg-teal-800 text-white hover:bg-teal-900">
                  {saving ? '保存中…' : '保存这次检测'}
                </Button>
              </form>

              <section aria-label="水质检测历史">
                <h3 className="mb-2 text-sm font-semibold">最近 {days} 天检测历史</h3>
                {recent.length === 0 ? <p className="text-xs text-slate-500">暂无检测记录。</p> : (
                  <div className="space-y-2">
                    {recent.slice(0, 30).map(row => (
                      <div key={row.id} data-water-quality-history-row={row.date}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2">
                        <div className="text-xs font-semibold text-slate-800">{row.date}</div>
                        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-600">
                          {WATER_QUALITY_FIELDS.filter(k => row[k] !== undefined).map(k =>
                            <span key={k}>{FIELD_LABELS[k].zh} {row[k]} {FIELD_LABELS[k].unit}</span>)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
              <p className="border-t border-slate-200 pt-2 text-xs text-slate-500">
                最近换水：{latestWaterChangeDate || '暂无记录'} · {daysUntilChange === null || daysUntilChange === undefined ? '换水安排待确定' : daysUntilChange <= 0 ? '建议复核换水安排' : `${daysUntilChange} 天后复核换水安排`}。
                是否换水、换多少应结合检测结果、鱼种及补水条件，不按固定比例操作。
              </p>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
