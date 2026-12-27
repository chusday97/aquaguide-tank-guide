import { useRef, useState } from 'react';
import { Thermometer, Eye, Activity, Utensils, Users, Baby, CheckCircle2, AlertTriangle, RotateCcw } from 'lucide-react';
import type { Aquarium } from '../../types';
import type { CareTimelineRecord } from '../../services/repository/aquaguide.repository';
import type { PersonalizedCareSuggestion } from '../../services/aquarium/personalized-care-preview.service';
import {
  findPersonalizedCareFeedback,
  makePersonalizedCareFeedback,
  PERSONALIZED_FEEDBACK_SOURCE,
} from '../../services/aquarium/personalized-care-feedback.service';
import { fishData } from '../../data/fishData';
import { getSpeciesVisualSources } from '../../lib/speciesVisual';

type Props = {
  aquarium: Aquarium;
  tasks: PersonalizedCareSuggestion[];
  events: CareTimelineRecord[];
  isEn: boolean;
  speciesId?: string;
  onSave: (event: Omit<CareTimelineRecord, 'id'>) => Promise<CareTimelineRecord>;
  onUndo: (aquariumId: string, sourceType: string, sourceId: string) => Promise<void>;
  onCheck: () => void;
};

const titles: Record<PersonalizedCareSuggestion['kind'], [string, string]> = {
  feeding_access: ['检查摄食情况', 'Check food access'],
  diet_reference: ['核对食性需求', 'Review food needs'],
  group_review: ['核对群养数量', 'Review group size'],
  fry_reference: ['幼鱼照护提醒', 'Young livestock care'],
  new_stock_observe: ['新鱼入缸观察', 'Observe new residents'],
  measure_temperature: ['记录实测水温', 'Record actual water temp'],
  state_check: ['日常状态检查', 'Check current condition'],
  observation_followup: ['跟进异常状态', 'Follow up observation'],
  knowledge_pending: ['待确认信息', 'Information pending'],
};

const enActions: Record<PersonalizedCareSuggestion['kind'], string> = {
  feeding_access: 'Check whether suitable sinking food reaches each species.',
  diet_reference: 'Check food requirements and whether suitable food is available.',
  group_review: 'Review space, stocking load and observed behavior before changing numbers.',
  fry_reference: 'Check food or shelter appropriate to the young life stage.',
  new_stock_observe: 'Observe activity, breathing and feeding in this batch.',
  measure_temperature: 'Measure actual water temperature with a thermometer.',
  state_check: 'Review fish breathing, posture and tank conditions.',
  observation_followup: 'Record the actual signs and affected residents.',
  knowledge_pending: 'Verify the missing information before relying on species-specific advice.',
};

const zhFriendlyActions: Partial<Record<PersonalizedCareSuggestion['kind'], string>> = {
  measure_temperature: '用温度计测一下缸内实际水温（加热棒设定值可能有偏差）。',
  new_stock_observe: '留意活动、呼吸频率和开口情况，顺手打个卡。',
  state_check: '花 1 分钟看下鱼只呼吸、游姿与抢食状态，记录本次观察。',
  feeding_access: '确认沉底粮或专用粮能顺利到达每一种鱼面前。',
};

function getKindIcon(kind: PersonalizedCareSuggestion['kind']) {
  switch (kind) {
    case 'measure_temperature':
      return <Thermometer className="h-4 w-4 text-[#2A5B6C]" />;
    case 'feeding_access':
    case 'diet_reference':
      return <Utensils className="h-4 w-4 text-[#2A5B6C]" />;
    case 'group_review':
      return <Users className="h-4 w-4 text-[#2A5B6C]" />;
    case 'fry_reference':
      return <Baby className="h-4 w-4 text-[#2A5B6C]" />;
    case 'new_stock_observe':
      return <Eye className="h-4 w-4 text-[#2A5B6C]" />;
    default:
      return <Activity className="h-4 w-4 text-[#2A5B6C]" />;
  }
}

function getThumb(speciesId: string): string | null {
  const f = fishData.find((item) => item.id === speciesId);
  return f ? getSpeciesVisualSources(f).thumbnail || null : null;
}

export function PersonalizedCarePanel({
  aquarium,
  tasks,
  events,
  isEn,
  speciesId,
  onSave,
  onUndo,
  onCheck,
}: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [temperature, setTemperature] = useState(() => String(aquarium.targetTemperature || '26.0'));
  const lock = useRef(false);

  const visible = tasks.filter((t) =>
    speciesId ? t.subjects.some((s) => s.speciesId === speciesId) : true
  );
  const text = (zh: string, en: string) => (isEn ? en : zh);
  const execute = async (fn: () => Promise<unknown>) => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError('');
    try {
      await fn();
    } catch {
      setError(text('没有保存成功，请重试。', 'Could not save. Please retry.'));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  const save = (
    t: PersonalizedCareSuggestion,
    id: string | undefined,
    value: Parameters<typeof makePersonalizedCareFeedback>[0]['value']
  ) =>
    void execute(() =>
      onSave(
        makePersonalizedCareFeedback({
          aquarium,
          task: t,
          speciesId: id,
          value,
          now: new Date(),
          sourceId: crypto.randomUUID(),
        })
      )
    );

  if (!visible.length) return null;

  return (
    <section
      data-testid={speciesId ? 'species-personalized-care' : 'tank-personalized-care'}
      className="min-w-0 space-y-3 text-left"
    >
      <p className="px-1 text-[11.5px] leading-relaxed text-[#6A8389]">
        {text(
          '结合当前鱼缸记录整理的养护待办，记录后会自动同步到时间线。',
          'Care checks based on your current tank records. Saved logs sync to your timeline.'
        )}
      </p>

      <div className="divide-y divide-[#1E3F4B]/[0.07]">
        {visible.map((t) => (
          <div
            key={t.id}
            data-care-kind={t.kind}
            className="min-w-0 py-4 first:pt-1"
          >
            <div className="min-w-0">
              <h4
                className={`text-[14px] font-bold leading-snug ${
                  t.priority === 'urgent' ? 'text-rose-700' : 'text-[#1E3F4B]'
                }`}
              >
                {titles[t.kind][isEn ? 1 : 0]}
              </h4>
              <p className="mt-1 text-[12px] leading-relaxed text-[#526D74]">
                {isEn ? enActions[t.kind] : (zhFriendlyActions[t.kind] || t.action)}
              </p>
            </div>

            {/* 1. Measure actual temperature */}
            {t.kind === 'measure_temperature' &&
              (() => {
                const feedback = findPersonalizedCareFeedback({
                  aquarium,
                  task: t,
                  events,
                  now: new Date(),
                });
                return feedback?.value.outcome === 'measured' ? (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F4F7F8] px-3 py-2 text-xs">
                    <span
                      data-testid="care-temperature-recorded"
                      className="inline-flex items-center gap-1.5 font-bold text-[#1E3F4B] tabular-nums"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#2A9D8F]" />
                      {feedback.value.temperatureC}°C · {text('已记录实测值', 'Measured')}
                    </span>
                    <button
                      type="button"
                      disabled={busy}
                      className="inline-flex !h-7 !min-h-0 items-center gap-1 rounded-full bg-white px-2.5 text-[11px] font-semibold text-[#526D74] ring-1 ring-[#1E3F4B]/10 hover:text-[#1E3F4B] cursor-pointer"
                      onClick={() =>
                        void execute(() =>
                          onUndo(aquarium.id, PERSONALIZED_FEEDBACK_SOURCE, feedback.event.sourceId!)
                        )
                      }
                    >
                      <RotateCcw className="h-3 w-3" />
                      {text('撤回', 'Undo')}
                    </button>
                  </div>
                ) : (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <div className="flex items-center rounded-full bg-[#FAF9F6] px-3 ring-1 ring-[#1E3F4B]/12 focus-within:ring-[#1E3F4B]/40">
                      <input
                        aria-label={text('实际水温（摄氏度）', 'Actual water temperature (°C)')}
                        type="number"
                        inputMode="decimal"
                        min="0"
                        max="60"
                        step="0.1"
                        placeholder={aquarium.targetTemperature || '25.0'}
                        value={temperature}
                        onChange={(e) => setTemperature(e.target.value)}
                        className="h-9 w-20 bg-transparent text-sm font-bold text-[#1E3F4B] placeholder:font-normal placeholder:text-slate-400 outline-none tabular-nums"
                      />
                      <span className="text-xs font-semibold text-[#6A8389]">°C</span>
                    </div>
                    <button
                      type="button"
                      disabled={
                        busy ||
                        temperature.trim() === '' ||
                        !Number.isFinite(Number(temperature)) ||
                        Number(temperature) < 0 ||
                        Number(temperature) > 60
                      }
                      className="inline-flex !h-9 !min-h-0 items-center justify-center rounded-full bg-[#1E3F4B] px-4 text-xs font-semibold text-white shadow-xs transition hover:bg-[#162F38] disabled:opacity-40 cursor-pointer"
                      onClick={() =>
                        save(t, undefined, {
                          outcome: 'measured',
                          temperatureC: Number(temperature),
                        })
                      }
                    >
                      {text('保存实测', 'Save')}
                    </button>
                  </div>
                );
              })()}

            {/* 2. Per-species observation / feeding check */}
            {['feeding_access', 'diet_reference', 'new_stock_observe'].includes(t.kind) &&
              t.subjects
                .filter((s) => !speciesId || s.speciesId === speciesId)
                .map((s) => {
                  const feedback = findPersonalizedCareFeedback({
                    aquarium,
                    task: t,
                    speciesId: s.speciesId,
                    events,
                    now: new Date(),
                  });
                  const thumb = getThumb(s.speciesId);
                  return (
                    <div
                      key={s.speciesId + ':' + (s.batchId || '')}
                      className="mt-3 rounded-xl bg-[#FAF9F6] p-3 ring-1 ring-[#1E3F4B]/6"
                      data-feedback-species={s.speciesId}
                    >
                      <div className="flex items-center gap-2">
                        {thumb && (
                          <img
                            src={thumb}
                            alt={s.name}
                            className="h-7 w-9 shrink-0 rounded-lg bg-white object-contain p-0.5 shadow-2xs"
                          />
                        )}
                        <p className="text-[12.5px] font-bold text-[#1E3F4B]">
                          {s.name} ×{s.quantity}
                        </p>
                      </div>
                      {feedback ? (
                        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span
                            data-testid="care-feedback-status"
                            className={`inline-flex items-center gap-1 font-semibold ${
                              feedback.value.outcome === 'needs_review'
                                ? 'text-amber-700'
                                : 'text-[#2A9D8F]'
                            }`}
                          >
                            {feedback.value.outcome === 'needs_review' ? (
                              <AlertTriangle className="h-3.5 w-3.5" />
                            ) : (
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            )}
                            {feedback.value.outcome === 'needs_review'
                              ? text('已记录异常 · 建议复查', 'Concern recorded · follow up')
                              : text('本次观察已记录', 'Observation recorded')}
                          </span>
                          <div className="flex items-center gap-1.5">
                            {feedback.value.outcome === 'needs_review' && (
                              <button
                                type="button"
                                onClick={onCheck}
                                className="inline-flex !h-7 !min-h-0 items-center rounded-full bg-amber-600 px-3 text-[11px] font-semibold text-white cursor-pointer"
                              >
                                {text('继续排查', 'Follow up')}
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                void execute(() =>
                                  onUndo(
                                    aquarium.id,
                                    PERSONALIZED_FEEDBACK_SOURCE,
                                    feedback.event.sourceId!
                                  )
                                )
                              }
                              className="inline-flex !h-7 !min-h-0 items-center gap-1 rounded-full bg-white px-2.5 text-[11px] font-semibold text-[#526D74] ring-1 ring-[#1E3F4B]/10 hover:text-[#1E3F4B] cursor-pointer"
                            >
                              <RotateCcw className="h-3 w-3" />
                              {text('撤回', 'Undo')}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="mt-2.5 flex flex-wrap gap-2">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => save(t, s.speciesId, { outcome: 'observed_normal' })}
                            className="inline-flex !h-8 !min-h-0 items-center rounded-full bg-white px-3.5 text-[12px] font-semibold text-[#1E3F4B] ring-1 ring-[#1E3F4B]/15 hover:bg-[#EFF5F7] transition-colors cursor-pointer"
                          >
                            {t.kind === 'new_stock_observe'
                              ? text('状态正常', 'Looks normal')
                              : text('正常开口', 'Eating normally')}
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => save(t, s.speciesId, { outcome: 'needs_review' })}
                            className="inline-flex !h-8 !min-h-0 items-center rounded-full bg-amber-50 px-3.5 text-[12px] font-semibold text-amber-800 ring-1 ring-amber-200 hover:bg-amber-100/80 transition-colors cursor-pointer"
                          >
                            {text('发现异常', 'Report concern')}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}

            {/* 3. General state check / follow-up */}
            {['state_check', 'observation_followup'].includes(t.kind) && (
              <div className="mt-3">
                <button
                  type="button"
                  onClick={onCheck}
                  className="inline-flex !h-8 !min-h-0 items-center rounded-full bg-[#1E3F4B] px-4 text-[12px] font-semibold text-white hover:bg-[#162F38] transition-colors cursor-pointer"
                >
                  {text('去记录观察', 'Record observation')}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {error && (
        <p role="alert" className="px-1 text-xs font-medium text-rose-700">
          {error}
        </p>
      )}
    </section>
  );
}
