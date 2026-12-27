import React, { useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Home, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import {
  getNavigationBackTarget,
  popNavigation,
  PRIMARY_HUBS,
  type PrimaryHubInfo,
} from '../../services/navigation/navigation-stack.service';

interface SmartBackButtonProps {
  /** 可选：自定义兜底路径（当无历史记录时优先使用） */
  fallbackPath?: string;
  /** 可选：当前页面的标题展示 */
  currentPageTitle?: string;
  /** 是否只显示简洁的返回按钮，不显示长面包屑 */
  compact?: boolean;
  /** 额外的容器类名 */
  className?: string;
}

export const SmartBackButton: React.FC<SmartBackButtonProps> = ({
  fallbackPath,
  currentPageTitle,
  compact = false,
  className = '',
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { i18n } = useTranslation();
  const isEn = Boolean(i18n.language?.startsWith('en'));

  const backTarget = useMemo(() => {
    return getNavigationBackTarget(location.pathname, location.search);
  }, [location.pathname, location.search]);

  const handleBack = () => {
    // Browser history length may include in-page hash changes or external pages;
    // prefer the app's last real route before a deterministic safe fallback.
    const target = popNavigation();
    if (target && target !== `${location.pathname}${location.search}`) {
      navigate(target);
      return;
    }
    navigate(fallbackPath || backTarget.backPath || '/');
  };

  const handleGoPrimaryHub = (hub: PrimaryHubInfo) => {
    navigate(hub.path);
  };

  const handleGoHome = () => {
    navigate('/');
  };

  const currentHub = backTarget.primaryHub;
  const previousHub = backTarget.previousHub;
  const isRootPage = (location.pathname === '/' || location.pathname === '/aquarium') && location.search === '' && !backTarget.hasHistory;

  // 如果是在全站根首页且无历史来源，不需要返回按钮
  if (isRootPage) {
    return null;
  }

  const originHub = backTarget.hasHistory && previousHub ? previousHub : currentHub;
  const originLabel = isEn ? originHub.label.en : originHub.label.zh;
  const hubLabel = backTarget.hasHistory && previousHub
    ? (isEn ? `Back to ${originLabel}` : `返回 ${originLabel}`)
    : originLabel;
  const isDuplicateTitle = Boolean(
    currentPageTitle && (
      currentPageTitle.toLowerCase() === currentHub.label.en.toLowerCase() ||
      currentPageTitle === currentHub.label.zh ||
      currentPageTitle.toLowerCase() === currentHub.key.toLowerCase() ||
      (currentHub.key === 'compatibility' && (currentPageTitle.includes('混养') || currentPageTitle.toLowerCase().includes('compat'))) ||
      (currentHub.key === 'encyclopedia' && (currentPageTitle.includes('图鉴') || currentPageTitle.toLowerCase().includes('atlas') || currentPageTitle.toLowerCase().includes('encyclopedia'))) ||
      (currentHub.key === 'care' && (currentPageTitle.includes('养护') || currentPageTitle.toLowerCase().includes('care'))) ||
      (currentHub.key === 'collection' && (currentPageTitle.includes('收藏') || currentPageTitle.includes('水族册') || currentPageTitle.toLowerCase().includes('collection')))
    )
  );

  const showSubTitle = Boolean(currentPageTitle && !isDuplicateTitle);

  return (
    <nav
      aria-label="Navigation Breadcrumb & Back"
      className={`inline-flex items-center gap-2 py-1 ${className}`}
    >
      {/* 1. 规范纯图标圆形返回按钮（无多余文字，Style 3 湖光青墨交互质感） */}
      <button
        type="button"
        onClick={handleBack}
        data-testid="smart-back-button"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-2xs hover:border-[#1E3F4B]/40 hover:bg-[#EFF6F8] hover:text-[#1E3F4B] active:scale-95 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3F4B]/30 cursor-pointer"
        aria-label={isEn ? `Back to: ${backTarget.backPath}` : `返回上一级`}
        title={isEn ? `Back to: ${backTarget.backPath}` : `返回上一级`}
      >
        <ArrowLeft className="h-4 w-4" />
      </button>

      {/* 2. 明确且纯净的返回层级面包屑路径 (严防同名重复) */}
      <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-slate-400">
        <ChevronRight className="h-3.5 w-3.5 text-slate-300 shrink-0 select-none" />

        {/* 真实来源板块或归属板块：点击返回真实上一页 */}
        <button
          type="button"
          onClick={() => (backTarget.hasHistory ? handleBack() : handleGoPrimaryHub(currentHub))}
          className={cn(
            "inline-flex items-center rounded-md px-1.5 py-0.5 font-bold transition-colors cursor-pointer",
            showSubTitle
              ? "text-slate-600 hover:bg-slate-100 hover:text-[#1E3F4B]"
              : "text-[#1E3F4B] font-extrabold hover:bg-slate-100"
          )}
          title={backTarget.hasHistory
            ? (isEn ? `Back to ${backTarget.backPath}` : `返回上一页：${originLabel}`)
            : (isEn ? `Jump to ${currentHub.label.en}` : `主板块：${currentHub.label.zh}`)}
        >
          <span>{hubLabel}</span>
        </button>

        {/* 仅在真正处于更深子层级且不重复时显示子标题 */}
        {showSubTitle && (
          <>
            <ChevronRight className="h-3.5 w-3.5 text-slate-300 shrink-0 select-none" />
            <span className="font-bold text-[#1E3F4B] truncate max-w-[160px] sm:max-w-[220px]">
              {currentPageTitle}
            </span>
          </>
        )}
      </div>
    </nav>
  );
};
