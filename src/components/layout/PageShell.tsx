import React, { type ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface PageShellProps {
  children: ReactNode;
  /** 自定义外层样式名 */
  className?: string;
  /** 容器最大宽度，默认 'max-w-6xl' (1152px 适合阅读与网格流)，也可选 'max-w-7xl' 或 'full' */
  maxWidth?: 'max-w-5xl' | 'max-w-6xl' | 'max-w-7xl' | 'w-full';
  /** 是否需要底部避让移动端 Tab 栏 (默认 true，提供 pb-28 sm:pb-32) */
  bottomNavigationSpacing?: boolean;
  /** 页面交互布局属性标识 (如 immersive / standard) */
  layoutMode?: 'immersive' | 'standard' | 'minimal';
  /** 是否需要顶部呼吸间距 (默认 true，pt-1 sm:pt-2 md:pt-4) */
  topSpacing?: boolean;
}

/**
 * 全站统一页面容器外壳 (PageShell)
 * 遵循「方案 A：统一页面骨架」规范：
 * 1. 消除页面间 max-w 各异 (统一使用 max-w-6xl 居中流式)
 * 2. 统一移动端与桌面端的安全留白 (px-3 sm:px-6 md:px-8)
 * 3. 统一底部导航栏避让机制 (pb-28 sm:pb-32，杜绝底部内容被遮挡)
 */
export const PageShell: React.FC<PageShellProps> = ({
  children,
  className = '',
  maxWidth = 'max-w-6xl',
  bottomNavigationSpacing = true,
  layoutMode = 'standard',
  topSpacing = true,
}) => {
  return (
    <main
      data-workspace-layout={layoutMode}
      className={cn(
        'page-shell mx-auto w-full min-w-0 transition-all duration-200',
        maxWidth,
        'px-0 md:px-8',
        topSpacing && 'pt-1 sm:pt-2 md:pt-4',
        bottomNavigationSpacing && 'pb-28 sm:pb-32',
        className
      )}
    >
      {children}
    </main>
  );
};
