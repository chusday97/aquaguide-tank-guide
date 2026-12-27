import { Activity, CalendarClock, CheckCircle2, Droplets, Fish, Settings, Utensils, Waves } from 'lucide-react';
import type { CareReminderRecord } from '../../services/care/care-activity.service';
import type { CareTimelineItem } from '../../services/care/care-timeline.service';
import { SurfaceHeader } from '../common/SurfaceHeader';
import { getCareReminderTitlePresentation, presentCareTimelineItem } from '../../services/care/care-timeline-presentation.service';
import { fishData } from '../../data/fishData';
import { getSpeciesVisualSources } from '../../lib/speciesVisual';

type Props = {
  aquariumName: string;
  items: CareTimelineItem[];
  reminders: CareReminderRecord[];
  isEn: boolean;
  onBack: () => void;
  onCreateRecurrence: (type: 'feeding' | 'water_change' | 'general', days: number) => void;
  onChangeRecurrence: (reminder: CareReminderRecord, enabled: boolean, days?: number) => void;
};

const iconFor = (eventType: CareTimelineItem['eventType']) => {
  if (eventType === 'water_change') return <Droplets className="h-4 w-4" />;
  if (eventType === 'feeding') return <Utensils className="h-4 w-4" />;
  if (eventType === 'species_added' || eventType === 'species_removed' || eventType === 'life_stage_updated') return <Fish className="h-4 w-4" />;
  if (eventType === 'settings_updated' || eventType === 'aquarium_created' || eventType === 'aquarium_deleted') return <Settings className="h-4 w-4" />;
  if (eventType === 'daily_check') return <Activity className="h-4 w-4" />;
  return <CheckCircle2 className="h-4 w-4" />;
};

const formatDateTime = (value: string, isEn: boolean) => new Intl.DateTimeFormat(isEn ? 'en' : 'zh-CN', {
  year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
}).format(new Date(value));

const getTimelineTitle = (item: CareTimelineItem, isEn: boolean) => presentCareTimelineItem(item, isEn).title;
const getTimelineLabel = (item: CareTimelineItem, isEn: boolean) => presentCareTimelineItem(item, isEn).label;

export function AquariumTimeline({
  aquariumName,
  items,
  reminders,
  isEn,
  onBack,
  onCreateRecurrence,
  onChangeRecurrence,
}: Props) {
  const activeRecurring = reminders.filter(item => !item.completedAt && item.repeatEnabled);
  const presets = [
    { type: 'feeding' as const, label: isEn ? 'Feeding' : '喂食', days: [1, 2, 3], icon: <Utensils className="h-4 w-4" /> },
    { type: 'water_change' as const, label: isEn ? 'Water change' : '换水', days: [3, 7, 14], icon: <Droplets className="h-4 w-4" /> },
    { type: 'general' as const, label: isEn ? 'General care' : '通用养护', days: [1, 3, 7], icon: <Waves className="h-4 w-4" /> },
  ];

  return (
    <div className="page-frame-wide min-w-0 overflow-x-hidden">
      <section className="overflow-hidden rounded-[26px] border border-white/80 bg-white shadow-sm">
        <SurfaceHeader
          title={isEn ? 'Aquarium timeline' : '鱼缸记录'}
          description={`${aquariumName} · ${isEn ? 'from setup to today' : '从建缸到今天'}`}
          onBack={onBack}
          backLabel={isEn ? 'Back to My Aquarium' : '返回我的鱼缸'}
        />
        <div className="grid min-w-0 gap-4 bg-[#FBFAF6] p-3 md:grid-cols-[minmax(0,1.45fr)_minmax(280px,0.75fr)] md:p-5">
          <section className="min-w-0 rounded-[22px] border border-border bg-white p-4" aria-labelledby="timeline-events-title">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 id="timeline-events-title" className="text-base font-black text-ink">{isEn ? 'Activity history' : '操作时间线'}</h2>
                <p className="mt-1 text-xs font-semibold text-ink/48">{isEn ? 'Newest records appear first.' : '最新记录显示在最前面。'}</p>
              </div>
              <span className="rounded-full bg-[#F4F7F8] px-3 py-1 text-xs font-black text-[#1E3F4B]">{items.length}</span>
            </div>
            {items.length > 0 ? (() => {
              const dayMap = new Map<string, CareTimelineItem[]>();
              items.forEach((item) => {
                const d = new Date(item.occurredAt);
                const key = Number.isFinite(d.getTime())
                  ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
                  : item.occurredAt.slice(0, 10);
                const list = dayMap.get(key) || [];
                list.push(item);
                dayMap.set(key, list);
              });
              const grouped = Array.from(dayMap.entries()).map(([dateKey, dayItems]) => {
                const firstDate = new Date(dayItems[0].occurredAt);
                const dateLabel = Number.isFinite(firstDate.getTime())
                  ? new Intl.DateTimeFormat(isEn ? 'en-US' : 'zh-CN', { year: 'numeric', month: 'short', day: 'numeric' }).format(firstDate)
                  : dateKey;
                return { dateKey, dateLabel, dayItems };
              });
              return (
                <div className="relative mt-4 pl-5 ml-1 space-y-5 before:absolute before:left-[7px] before:top-2 before:bottom-3 before:w-[2px] before:bg-slate-200/80">
                  {grouped.map((group) => (
                    <div key={group.dateKey} className="relative">
                      <span className="absolute -left-[23px] top-1.5 h-3.5 w-3.5 rounded-full border-2 border-white shadow-xs bg-[#1E3F4B] ring-2 ring-slate-200" />
                      <div className="flex items-baseline justify-between mb-2">
                        <div className="font-mono text-[12px] font-bold text-slate-900">{group.dateLabel}</div>
                        <span className="text-[9.5px] font-bold px-2 py-0.5 rounded-full border bg-slate-50 text-slate-600 border-slate-200 tabular-nums">
                          {group.dayItems.length} {isEn ? 'records' : '项记录'}
                        </span>
                      </div>
                      <div className="space-y-2">
                        {group.dayItems.map((item) => {
                          const speciesId = typeof item.payload?.speciesId === 'string' ? item.payload.speciesId : '';
                          const linkedFish = speciesId ? fishData.find((f) => f.id === speciesId) : null;
                          const isDateOnly = Boolean(item.payload?.dateOnly) || /^\d{4}-\d{2}-\d{2}$/.test(item.occurredAt.trim());
                          const timeStr = isDateOnly
                            ? (isEn ? 'Day' : '当日')
                            : (() => {
                                const dt = new Date(item.occurredAt);
                                return Number.isFinite(dt.getTime())
                                  ? new Intl.DateTimeFormat(isEn ? 'en-US' : 'zh-CN', { hour: '2-digit', minute: '2-digit' }).format(dt)
                                  : formatDateTime(item.occurredAt, isEn);
                              })();
                          return (
                            <div
                              key={item.id}
                              className="flex items-center justify-between gap-2.5 p-2.5 rounded-xl border border-slate-200/90 bg-white text-left"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-50 border border-slate-200/80 text-[#1E3F4B] shadow-2xs overflow-hidden p-0.5">
                                  {linkedFish ? (
                                    <img
                                      src={getSpeciesVisualSources(linkedFish).thumbnail}
                                      alt={linkedFish.name}
                                      className="h-full w-full object-contain"
                                      loading="lazy"
                                    />
                                  ) : iconFor(item.eventType)}
                                </span>
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="text-[12.5px] font-bold text-slate-900 truncate">{getTimelineTitle(item, isEn)}</span>
                                    {item.isInferred && <span className="shrink-0 rounded-full bg-slate-100 px-1.5 py-0.5 text-[9.5px] font-semibold text-slate-500">{isEn ? 'Inferred' : '整理'}</span>}
                                  </div>
                                  {getTimelineLabel(item, isEn) && (
                                    <p className="mt-0.5 truncate text-[10.5px] text-slate-500">{getTimelineLabel(item, isEn)}</p>
                                  )}
                                </div>
                              </div>
                              <time className="shrink-0 font-mono text-[10.5px] font-bold text-slate-600 bg-slate-50 px-2 py-0.5 rounded-md border border-slate-200/80 tabular-nums" dateTime={item.occurredAt}>
                                {timeStr}
                              </time>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              );
            })() : (
              <div className="mt-4 rounded-2xl border border-dashed border-border px-4 py-8 text-center text-sm font-bold text-ink/45">{isEn ? 'No aquarium activity yet.' : '还没有鱼缸操作记录。'}</div>
            )}
          </section>

          <aside className="min-w-0 rounded-[22px] border border-border bg-white p-4" aria-labelledby="recurring-care-title">
            <div className="flex items-center gap-2 text-[#1E3F4B]"><CalendarClock className="h-5 w-5" /><h2 id="recurring-care-title" className="text-base font-black text-ink">{isEn ? 'Recurring care' : '循环养护'}</h2></div>
            <p className="mt-1 text-xs font-semibold leading-5 text-ink/48">{isEn ? 'Optional in-app reminders only. No system notifications.' : '可选的应用内提醒，不会申请系统通知权限。'}</p>
            <div className="mt-4 grid gap-3">
              {presets.map(preset => (
                <div key={preset.type} className="rounded-2xl bg-bg p-3">
                  <div className="flex items-center gap-2 text-sm font-black text-ink"><span className="text-[#1E3F4B]">{preset.icon}</span>{preset.label}</div>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {preset.days.map(days => (
                      <button key={days} type="button" onClick={() => onCreateRecurrence(preset.type, days)} className="min-h-11 rounded-full border border-border bg-white px-2 text-xs font-black text-[#1E3F4B] hover:border-[#1E3F4B]/18 hover:bg-[#F4F7F8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3F4B]/30">{days} {isEn ? 'days' : '天'}</button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            {activeRecurring.length > 0 && (
              <div className="mt-4 border-t border-border pt-4">
                <h3 className="text-xs font-black text-ink/55">{isEn ? 'Active cycles' : '已开启循环'}</h3>
                <div className="mt-2 grid gap-2">
                  {activeRecurring.map(reminder => (
                    <div key={reminder.id} className="flex items-center justify-between gap-3 rounded-2xl border border-[#1E3F4B]/10 px-3 py-3">
                      <div className="min-w-0"><div className="truncate text-xs font-black text-ink">{getCareReminderTitlePresentation(reminder, isEn)}</div><div className="mt-0.5 text-[10px] font-bold text-ink/42">{isEn ? `Every ${reminder.repeatIntervalDays} days` : `每 ${reminder.repeatIntervalDays} 天`}</div></div>
                      <button type="button" onClick={() => onChangeRecurrence(reminder, false)} className="min-h-11 shrink-0 rounded-full border border-border px-3 text-xs font-black text-ink/58 hover:bg-bg">{isEn ? 'Turn off' : '关闭循环'}</button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </section>
    </div>
  );
}
