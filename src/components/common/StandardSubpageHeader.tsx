import React, { type ReactNode } from 'react';
import { SmartBackButton } from './SmartBackButton';
import { cn } from '@/lib/utils';

export interface StandardSubpageHeaderProps {
  /** 显示形态：'external' (纯净流式外层大标题，与鱼缸/百科首页完全一致，无多余大色块) | 'card' (卡片包裹，适合内嵌二级详情页) */
  variant?: 'external' | 'card';
  /** 顶部微型眉标 (如：CARE & HEALTH SYSTEM · 科学养护) */
  eyebrow?: ReactNode;
  /** 主标题 (支持富文本或自然叙事大标题) */
  title: ReactNode;
  /** 副标题或简短描述 */
  subtitle?: ReactNode;
  /** 右侧操作扩展槽 (如搜索、过滤、视图切换、主要操作按钮) */
  actions?: ReactNode;
  /** 自定义返回兜底路径 (传入 SmartBackButton) */
  backFallbackPath?: string;
  /** 是否隐藏内置的 SmartBackButton (默认 false) */
  hideBackButton?: boolean;
  /** 主题风格 (仅在 variant="card" 时生效)：'nature' (翡翠薄荷微渐变) | 'clean' (极简晶白毛玻璃) */
  theme?: 'nature' | 'clean';
  /** 额外的容器类名 */
  className?: string;
}

/**
 * 全站标准页面与模块中岛头部组件 (StandardSubpageHeader)
 * 遵循【方案 1：统一中岛流式框架】设计契约：
 * 1. 统一标题字阶 (font-serif 大标题 + 诗意副标题 + 显式眉标)
 * 2. 统一导航心智 (内置 SmartBackButton 无环回退与面包屑)
 * 3. 统一操作区对齐 (右侧高质感胶囊动作坞，兼容 interactive-tank-tools 体系)
 * 4. 支持 variant="external" (一级 Tab 外部无边框流式排版，与鱼缸/百科 100% 统一) 与 variant="card" (二级详情页独立卡片)
 */
export const StandardSubpageHeader: React.FC<StandardSubpageHeaderProps> = ({
  variant = 'external',
  eyebrow,
  title,
  subtitle,
  actions,
  backFallbackPath,
  hideBackButton = false,
  theme = 'nature',
  className = '',
}) => {
  if (variant === 'external') {
    return (
      <header
        className={cn(
          'interactive-tank-external-header sticky top-[calc(52px+env(safe-area-inset-top))] md:top-0 z-30 -mx-4 px-4 md:mx-0 md:px-0 bg-white/95 backdrop-blur-md border-b border-[#162A33]/[0.06] w-auto md:w-full pb-3 pt-2 transition-all',
          className
        )}
      >
        {/* 左侧：返回链 + 眉标 + 大标题 + 描述 */}
        <div className="interactive-tank-copy min-w-0 max-w-2xl lg:max-w-3xl flex-1">
          {/* 顶部导航行：返回药丸 + 眉标 */}
          <div className="interactive-tank-eyebrow mb-1.5 flex flex-wrap items-center gap-2.5">
            {!hideBackButton && (
              <SmartBackButton fallbackPath={backFallbackPath} />
            )}
            {eyebrow && (
              <span className="flex items-center gap-1.5 text-[#1E3F4B] text-[11px] font-extrabold uppercase tracking-[0.14em]">
                {eyebrow}
              </span>
            )}
          </div>

          {/* H1 现代精炼大标题 */}
          <h1 className="font-serif text-[20px] sm:text-[32px] md:text-[38px] font-bold tracking-tight text-slate-900 leading-tight">
            {title}
          </h1>

          {/* 副标题说明 */}
          {subtitle && (
            <p className="mt-1.5 text-[13px] md:text-[14px] font-medium leading-relaxed text-slate-600">
              {subtitle}
            </p>
          )}
        </div>

        {/* 右侧：功能胶囊操作坞 (Actions Dock) */}
        {actions && (
          <div className="interactive-tank-tools flex flex-wrap items-center gap-2 self-start md:self-end shrink-0">
            {actions}
          </div>
        )}
      </header>
    );
  }

  const bgThemeClass =
    theme === 'nature'
      ? 'border-emerald-200/70 bg-[linear-gradient(135deg,#eaf5f0_0%,#d8eee5_50%,#ecf7f3_100%)] shadow-[0_4px_24px_rgba(27,77,62,0.04)]'
      : 'border-white/80 bg-white/75 backdrop-blur-xl shadow-[0_4px_24px_rgba(15,23,42,0.04)]';

  return (
    <header
      className={cn(
        'standard-subpage-header relative overflow-hidden rounded-[26px] md:rounded-[30px] border p-5 sm:p-6 md:p-8 transition-all',
        bgThemeClass,
        className
      )}
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        {/* 左侧：返回链 + 眉标 + 大标题 + 描述 */}
        <div className="min-w-0 max-w-3xl flex-1">
          {/* 顶部导航行：返回药丸 + 眉标 */}
          <div className="mb-2 flex flex-wrap items-center gap-2.5">
            {!hideBackButton && <SmartBackButton fallbackPath={backFallbackPath} compact />}
            {eyebrow && (
              <span className="inline-flex items-center rounded-full bg-emerald-900/10 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-emerald-950">
                {eyebrow}
              </span>
            )}
          </div>

          {/* H1 现代精炼大标题 */}
          <h1 className="font-sans text-[24px] sm:text-[28px] md:text-[34px] font-extrabold tracking-tight text-slate-900 leading-snug">
            {title}
          </h1>

          {/* 副标题诗意说明 */}
          {subtitle && (
            <p className="mt-1.5 text-[12px] sm:text-[13px] md:text-[14px] font-medium leading-relaxed text-slate-600/90 max-w-2xl">
              {subtitle}
            </p>
          )}
        </div>

        {/* 右侧：功能胶囊操作坞 (Actions Dock) */}
        {actions && (
          <div className="flex flex-wrap items-center gap-2 self-start md:self-center shrink-0">
            {actions}
          </div>
        )}
      </div>
    </header>
  );
};
