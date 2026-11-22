import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, ChevronRight, Fish, History as HistoryIcon, Waves } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ResilientImage } from '../components/common/ResilientImage';
import { StandardSubpageHeader } from '../components/common/StandardSubpageHeader';
import { fishData } from '../data/fishData';
import { getSpeciesImageClass, getSpeciesVisualSources } from '../lib/speciesVisual';
import type { KeepingHistoryEvent, KeepingHistorySnapshot } from '../modules/collection/collection.types';
import { loadCurrentKeepingHistory, subscribeToCollection } from '../services/collection/collection.service';
import { taskRoutes } from '../services/navigation/task-routes';

type HistoryPayload = {
  source: 'local' | 'cloud';
  history: KeepingHistorySnapshot;
};

const milestoneTypes = new Set<KeepingHistoryEvent['eventType']>([
  'species_added',
  'species_removed',
  'life_stage_updated',
  'memorial',
]);

const eventLabels: Record<string, { zh: string; en: string }> = {
  species_added: { zh: '加入鱼缸', en: 'Added to aquarium' },
  species_removed: { zh: '移出鱼缸', en: 'Removed from aquarium' },
  life_stage_updated: { zh: '生长状态变化', en: 'Life stage changed' },
  feeding: { zh: '喂食记录', en: 'Feeding' },
  water_change: { zh: '换水记录', en: 'Water change' },
  observation: { zh: '观察记录', en: 'Observation' },
  daily_check: { zh: '每日检查', en: 'Daily check' },
  checklist_completed: { zh: '检查完成', en: 'Checklist completed' },
  care_plan_completed: { zh: '养护完成', en: 'Care completed' },
  memorial: { zh: '生命纪念', en: 'Memorial' },
  compatibility_decision: { zh: '混养判断', en: 'Compatibility decision' },
};

export default function CollectionSpeciesHistory() {
  const { speciesId = '' } = useParams();
  const navigate = useNavigate();
  const { i18n } = useTranslation();
  const isEn = Boolean(i18n.language?.startsWith('en'));
  const [data, setData] = useState<HistoryPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAll, setShowAll] = useState(false);

  const species = useMemo(() => fishData.find(item => item.id === speciesId), [speciesId]);

  useEffect(() => {
    let cancelled = false;
    const refresh = async () => {
      try {
        setError('');
        const next = await loadCurrentKeepingHistory();
        if (!cancelled) setData({ source: next.source, history: next.history });
      } catch {
        if (!cancelled) setError(isEn ? 'This species history could not be loaded.' : '这个物种的个人履历暂时无法加载。');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    const onFocus = () => void refresh();
    void refresh();
    window.addEventListener('focus', onFocus);
    const unsubscribe = subscribeToCollection(onFocus);
    return () => {
      cancelled = true;
      window.removeEventListener('focus', onFocus);
      unsubscribe();
    };
  }, [isEn, speciesId]);

  const history = data?.history;
  const cohorts = useMemo(
    () => history?.activeCohorts.filter(cohort => cohort.speciesId === speciesId) || [],
    [history, speciesId],
  );
  const events = useMemo(
    () => history?.events.filter(event => event.speciesIds.includes(speciesId)) || [],
    [history, speciesId],
  );
  const milestones = useMemo(() => events.filter(event => milestoneTypes.has(event.eventType)), [events]);
  const visibleEvents = showAll ? events : milestones;

  const isCurrent = Boolean(history?.currentSpeciesIds.includes(speciesId));
  const wasRecorded = Boolean(history?.speciesEverKeptIds.includes(speciesId));
  const totalCurrentQuantity = cohorts.reduce((sum, cohort) => sum + cohort.quantity, 0);
  const aquariumNames = useMemo(() => [...new Set([
    ...cohorts.map(cohort => cohort.aquariumName),
    ...events.map(event => event.aquariumName).filter((value): value is string => Boolean(value)),
  ])], [cohorts, events]);

  const recordedDates = useMemo(() => [
    ...cohorts.map(cohort => cohort.entryDate),
    ...events.map(event => event.occurredAt),
  ].map(value => new Date(value).getTime()).filter(value => Number.isFinite(value)), [cohorts, events]);
  const firstRecordedAt = recordedDates.length ? Math.min(...recordedDates) : null;
  const lastRecordedAt = recordedDates.length ? Math.max(...recordedDates) : null;

  const formatDate = (value: number | string, withTime = false) => {
    const date = typeof value === 'number' ? new Date(value) : new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);
    return new Intl.DateTimeFormat(isEn ? 'en-US' : 'zh-CN', withTime
      ? { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }
      : { year: 'numeric', month: 'short', day: 'numeric' }).format(date);
  };

  const recordedDays = firstRecordedAt === null
    ? null
    : Math.max(1, Math.floor(((lastRecordedAt ?? Date.now()) - firstRecordedAt) / 86_400_000) + 1);

  if (!species) {
    return (
      <div data-workspace-layout="standard" className="page-frame-wide mx-auto w-full pb-24">
        <button type="button" onClick={() => navigate('/collection')} className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-black text-emerald-800 hover:bg-emerald-50">
          <ArrowLeft className="h-4 w-4" />{isEn ? 'My Aquarium Book' : '我的水族册'}
        </button>
        <div className="mt-6 rounded-[28px] border border-rose-100 bg-rose-50 p-8 text-center text-sm font-bold text-rose-700">
          {isEn ? 'This species is not available in the current catalog.' : '当前图鉴中找不到这个物种。'}
        </div>
      </div>
    );
  }

  return (
    <div data-workspace-layout="standard" data-collection-species-history={species.id} className="page-frame-wide mx-auto w-full max-w-6xl px-3 sm:px-6 pb-24 flex flex-col gap-6">
      {/* ─── Standard Subpage Header (方案 1: 统一中岛流式头部 - 二级页卡片规范) ─── */}
      <StandardSubpageHeader
        variant="card"
        eyebrow={
          wasRecorded
            ? isCurrent
              ? (isEn ? 'MY SPECIES ARCHIVE · KEEPING NOW' : '私家物种档案 · 正在在养')
              : (isEn ? 'MY SPECIES ARCHIVE · KEPT BEFORE' : '私家物种档案 · 曾经养过')
            : (isEn ? 'MY SPECIES ARCHIVE' : '私家物种档案')
        }
        title={species.name}
        subtitle={
          <span className="flex flex-col gap-1">
            <span className="italic text-slate-500 font-sans text-sm">{species.scientificName}</span>
            <span>
              {isEn
                ? 'This page is built only from your recorded aquarium history. It shows your experience with this species, not generic husbandry facts.'
                : '这里展示的是这个物种与你自己的养鱼记录之间的关系，不重复公共图鉴里的通用知识，真实呈现你的水族羁绊。'}
            </span>
          </span>
        }
        backFallbackPath="/collection"
        actions={
          <button
            type="button"
            onClick={() => navigate(taskRoutes.encyclopedia.species(species.id, 'collection-species-history'))}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-white/95 px-4 py-2 text-[12px] font-bold text-slate-700 shadow-2xs hover:border-emerald-300 hover:text-emerald-800 transition-all cursor-pointer"
          >
            <BookOpen className="h-4 w-4 text-emerald-700" />
            <span>{isEn ? 'Open Species Guide' : '查看完整物种图鉴'}</span>
            <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
          </button>
        }
      />

      {loading && (
        <div className="mt-5 rounded-[28px] border border-black/5 bg-white p-8 text-center text-sm font-bold text-ink/45 shadow-sm">
          {isEn ? 'Loading your records…' : '正在整理这个物种的个人记录…'}
        </div>
      )}

      {!loading && error && (
        <div className="mt-5 rounded-[28px] border border-rose-100 bg-rose-50 p-8 text-center text-sm font-bold text-rose-700">{error}</div>
      )}

      {!loading && !error && history && (
        <div className="mt-5 space-y-5">
          <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label={isEn ? 'Species archive summary' : '物种档案概览'}>
            {[
              [isEn ? 'Current quantity' : '当前数量', isCurrent ? totalCurrentQuantity : 0, isEn ? 'recorded' : '只/条'],
              [isEn ? 'Aquariums' : '养过的鱼缸', aquariumNames.length, isEn ? 'tanks' : '个'],
              [isEn ? 'Milestones' : '重要经历', milestones.length, isEn ? 'events' : '条'],
              [isEn ? 'Recorded span' : '记录跨度', recordedDays ?? 0, isEn ? 'days' : '天'],
            ].map(([label, value, unit]) => (
              <div key={String(label)} className="rounded-[22px] border border-black/5 bg-white p-4 shadow-sm">
                <div className="text-[10px] font-black uppercase tracking-[0.1em] text-ink/38">{label}</div>
                <div className="mt-2 flex items-end gap-1.5">
                  <strong className="text-[26px] font-black leading-none text-ink">{value}</strong>
                  <span className="text-[10px] font-bold text-ink/40">{unit}</span>
                </div>
              </div>
            ))}
          </section>

          {!wasRecorded ? (
            <section className="rounded-[28px] border border-dashed border-emerald-200 bg-emerald-50/45 p-7 text-center">
              <Fish className="mx-auto h-6 w-6 text-emerald-700" />
              <h2 className="mt-3 text-base font-black text-ink">{isEn ? 'No personal history yet' : '还没有这个物种的个人履历'}</h2>
              <p className="mx-auto mt-2 max-w-[520px] text-[11px] font-semibold leading-5 text-ink/50">
                {isEn ? 'Only real keeping records appear here.' : '只有真实发生过的入缸、移出、成长或纪念记录才会出现在这里。'}
              </p>
            </section>
          ) : (
            <>
              <section className="rounded-[28px] border border-black/5 bg-white p-5 shadow-sm md:p-6">
                <div className="flex items-center gap-2">
                  <Waves className="h-5 w-5 text-emerald-700" />
                  <h2 className="text-lg font-black text-ink">{isEn ? 'Where I kept it' : '我在哪里养过它'}</h2>
                </div>
                {aquariumNames.length > 0 ? (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {aquariumNames.map(name => <span key={name} className="rounded-full bg-emerald-50 px-3 py-2 text-[11px] font-black text-emerald-800">{name}</span>)}
                  </div>
                ) : (
                  <p className="mt-4 text-[11px] font-semibold text-ink/45">{isEn ? 'No aquarium name was recorded for these historical events.' : '这些历史记录里没有保存对应的鱼缸名称。'}</p>
                )}
                {firstRecordedAt !== null && (
                  <p className="mt-4 text-[11px] font-semibold text-ink/48">
                    {isEn ? 'First recorded ' : '最早记录于 '}{formatDate(firstRecordedAt)}
                    {lastRecordedAt !== null && lastRecordedAt !== firstRecordedAt && <span> · {isEn ? 'latest ' : '最近记录 '}{formatDate(lastRecordedAt)}</span>}
                  </p>
                )}
              </section>

              <section className="rounded-[28px] border border-black/5 bg-white p-5 shadow-sm md:p-6">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex items-center gap-2">
                      <HistoryIcon className="h-5 w-5 text-emerald-700" />
                      <h2 className="text-lg font-black text-ink">{isEn ? 'My history with this species' : '我和它的经历'}</h2>
                    </div>
                    <p className="mt-1 text-[11px] font-semibold text-ink/45">{isEn ? 'Milestones first; routine records remain available.' : '默认看重要节点，需要时再展开日常记录。'}</p>
                  </div>
                  <div className="inline-flex shrink-0 rounded-full bg-slate-100 p-1">
                    <button type="button" onClick={() => setShowAll(false)} className={`rounded-full px-3 py-1.5 text-[10px] font-black transition ${!showAll ? 'bg-white text-emerald-800 shadow-sm' : 'text-ink/45'}`}>{isEn ? `Milestones ${milestones.length}` : `重要经历 ${milestones.length}`}</button>
                    <button type="button" onClick={() => setShowAll(true)} className={`rounded-full px-3 py-1.5 text-[10px] font-black transition ${showAll ? 'bg-white text-emerald-800 shadow-sm' : 'text-ink/45'}`}>{isEn ? `All ${events.length}` : `全部记录 ${events.length}`}</button>
                  </div>
                </div>

                {visibleEvents.length === 0 ? (
                  <p className="mt-5 rounded-[20px] bg-slate-50 px-4 py-6 text-center text-sm font-semibold text-ink/45">{isEn ? 'No milestone events are recorded yet.' : '目前还没有可展示的重要经历。'}</p>
                ) : (
                  <div className="mt-5 space-y-2">
                    {visibleEvents.map(event => (
                      <article key={event.id} className="rounded-[20px] border border-black/5 bg-slate-50/70 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="text-[13px] font-black text-ink">{eventLabels[event.eventType]?.[isEn ? 'en' : 'zh'] || event.title}</div>
                          <time className="text-[10px] font-bold text-ink/40">{formatDate(event.occurredAt, true)}</time>
                        </div>
                        {(event.label || event.aquariumName) && (
                          <div className="mt-1.5 text-[11px] font-semibold leading-5 text-ink/50">
                            {event.label && <span>{event.label}</span>}
                            {event.aquariumName && <span> · {event.aquariumName}</span>}
                          </div>
                        )}
                        {event.isInferred && <div className="mt-2 text-[10px] font-bold text-ink/32">{isEn ? 'Derived from a recorded aquarium state' : '由已记录的鱼缸状态推导'}</div>}
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      )}
    </div>
  );
}
