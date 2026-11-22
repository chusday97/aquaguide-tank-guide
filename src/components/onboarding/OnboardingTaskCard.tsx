import { Check, ChevronDown, ChevronRight, ChevronUp, Circle, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useWorkspaceNavigation } from '../layout/WorkspaceNavigationProvider';
import { subscribeToFavorites } from '../../services/favorites/favorites.service';
import { subscribeToAppState } from '../../services/storage/local-app-state';
import {
  dismissOnboardingTaskCard,
  getOnboardingState,
  getOnboardingTaskProgress,
  getOnboardingTasks,
  syncOnboardingCompletion,
} from '../../services/onboarding/onboarding.service';

export function OnboardingTaskCard({ variant = 'page' }: { variant?: 'page' | 'sidebar' }) {
  const { t } = useTranslation();
  const { navigateToRoute } = useWorkspaceNavigation();
  const [, setRevision] = useState(0);
  const [isMobileExpanded, setIsMobileExpanded] = useState(false);
  const onboarding = getOnboardingState();
  const progress = getOnboardingTaskProgress();

  useEffect(() => {
    const refresh = () => setRevision(value => value + 1);
    const unsubscribeState = subscribeToAppState(refresh);
    const unsubscribeFavorites = subscribeToFavorites(refresh);
    return () => { unsubscribeState(); unsubscribeFavorites(); };
  }, []);

  useEffect(() => {
    if (progress.complete) syncOnboardingCompletion();
  }, [progress.complete]);

  const tasks = useMemo(() => getOnboardingTasks(onboarding?.goal ?? 'build_tank', progress).map(task => ({ ...task, label: t(task.labelKey) })), [onboarding?.goal, progress, t]);
  const nextTask = tasks.find(task => !task.done);

  if (!onboarding || onboarding.taskCardDismissed) return null;

  const isSidebar = variant === 'sidebar';

  return (
    <section
      className={isSidebar
        ? 'aquarium-onboarding aquarium-onboarding-sidebar mt-3 min-w-0 rounded-[18px] border border-slate-200/80 bg-white p-3 text-slate-900 shadow-2xs'
        : 'aquarium-onboarding order-[1] min-w-0 rounded-[20px] md:rounded-[22px] border border-slate-200/80 bg-white p-3.5 md:p-4 text-slate-900 shadow-2xs md:order-none transition-all'}
      aria-labelledby={isSidebar ? 'onboarding-sidebar-title' : 'onboarding-task-title'}
    >
      {/* 头部摘要行：移动端支持一键展开/收起 */}
      <div className="flex items-center justify-between gap-3">
        <div
          className={`min-w-0 flex-1 ${!isSidebar ? 'cursor-pointer' : ''}`}
          onClick={() => !isSidebar && setIsMobileExpanded(prev => !prev)}
        >
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-500">
              {progress.completedCount} / {progress.totalCount}
            </span>
            <span className={`h-1.5 w-1.5 rounded-full ${progress.complete ? 'bg-emerald-500' : 'bg-slate-900'}`} />
            {!isSidebar && (
              <span className="text-[11px] font-bold text-slate-400 sm:hidden">
                {isMobileExpanded ? '点击收起' : '新手起步指南'}
              </span>
            )}
          </div>
          <h2 id={isSidebar ? 'onboarding-sidebar-title' : 'onboarding-task-title'} className={`${isSidebar ? 'mt-0.5 text-[13px]' : 'mt-0.5 text-base md:text-lg'} font-extrabold tracking-tight leading-tight text-slate-900`}>
            {progress.complete ? t('onboarding.completeTitle') : t('onboarding.taskTitle')}
          </h2>
          {/* 描述信息：移动端折叠时隐藏，展开时显示 */}
          <p className={`${isSidebar ? 'mt-0.5 text-[10px] leading-4 text-slate-500' : `${isMobileExpanded ? 'block' : 'hidden md:block'} mt-1 text-xs leading-5 text-slate-500`} font-medium`}>
            {progress.complete ? t('onboarding.completeSubtitle') : t('onboarding.taskSubtitle')}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {!isSidebar && (
            <button
              type="button"
              onClick={() => setIsMobileExpanded(prev => !prev)}
              aria-label={isMobileExpanded ? '收起' : '展开'}
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-900 transition-colors sm:hidden"
            >
              {isMobileExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>
          )}
          <button
            type="button"
            onClick={dismissOnboardingTaskCard}
            aria-label={t('onboarding.dismiss')}
            className="flex h-8 w-8 md:h-9 md:w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-400 hover:bg-slate-200 hover:text-slate-800 transition-colors focus-visible:outline-none"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* 进度条 */}
      <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
        <div className="h-full rounded-full bg-slate-900 transition-[width] duration-300" style={{ width: `${progress.completedCount / progress.totalCount * 100}%` }} />
      </div>

      {/* 步骤与操作区域（移动端展开或桌面端展示） */}
      <div className={`${isSidebar ? 'mt-2 grid' : `${isMobileExpanded ? 'mt-3 flex' : 'mt-2.5 hidden md:flex'} flex-wrap items-center`} gap-2 transition-all`}>
        {nextTask && (
          <button
            type="button"
            onClick={() => navigateToRoute(nextTask.route)}
            className="inline-flex min-h-9 min-w-0 items-center justify-between gap-2 rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-bold text-white shadow-2xs hover:bg-slate-800 focus-visible:outline-none"
          >
            <span className="min-w-0 break-words text-left">{nextTask.label}</span>
            <ChevronRight className="h-3.5 w-3.5 shrink-0" />
          </button>
        )}
        <details data-disclosure-purpose="secondary_evidence" className="min-w-0 flex-1">
          <summary className="cursor-pointer select-none rounded-full px-3 py-1.5 text-[11px] font-bold text-slate-500 hover:text-slate-800 focus-visible:outline-none">
            {t('onboarding.showSteps')}
          </summary>
          <div className={`mt-2 grid gap-2 ${isSidebar ? '' : 'sm:grid-cols-2 lg:grid-cols-4'}`}>
            {tasks.map(task => (
              <div
                key={task.label}
                className={`flex min-w-0 items-center gap-2 rounded-xl px-3 py-2 ${
                  task.done ? 'bg-slate-100 text-slate-800 font-semibold' : 'bg-slate-50 text-slate-400'
                }`}
              >
                {task.done ? <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" /> : <Circle className="h-3.5 w-3.5 shrink-0" />}
                <span className="min-w-0 text-xs leading-5">{task.label}</span>
              </div>
            ))}
          </div>
        </details>
      </div>
    </section>
  );
}
