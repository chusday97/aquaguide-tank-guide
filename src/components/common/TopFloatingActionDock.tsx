import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Search, ArrowLeftRight, Sparkles, ChevronsUpDown, Heart, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ActionDockItemKey = 'search' | 'compatibility' | 'ai' | 'pagination' | 'wishlist' | 'settings';

export interface ActionDockItem {
  key: ActionDockItemKey;
  label: string;
  icon?: React.ReactNode;
  badge?: string | number;
  onClick: () => void;
  isActive?: boolean;
}

export interface TopFloatingActionDockProps {
  threshold?: number;
  items: ActionDockItem[];
  className?: string;
  alwaysVisible?: boolean;
}

export function TopFloatingActionDock({
  threshold = 80,
  items,
  className,
  alwaysVisible = false,
}: TopFloatingActionDockProps) {
  const [isVisible, setIsVisible] = useState(alwaysVisible);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (alwaysVisible) {
      setIsVisible(true);
      return;
    }

    const getScrollTop = () => {
      const scrollEl = document.querySelector('.desktop-workspace-scroll') as HTMLElement | null;
      const elTop = scrollEl ? scrollEl.scrollTop : 0;
      const winTop = window.scrollY || document.documentElement.scrollTop || 0;
      return Math.max(elTop, winTop);
    };

    const handleScroll = () => {
      const top = getScrollTop();
      setIsVisible(top > threshold);
    };

    window.addEventListener('scroll', handleScroll, { passive: true, capture: true });
    const scrollEl = document.querySelector('.desktop-workspace-scroll');
    if (scrollEl) {
      scrollEl.addEventListener('scroll', handleScroll, { passive: true });
    }
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll, { capture: true });
      if (scrollEl) {
        scrollEl.removeEventListener('scroll', handleScroll);
      }
    };
  }, [threshold, alwaysVisible]);

  if (!mounted || !isVisible) return null;

  // 标准图标顺序映射
  const defaultIcons: Record<ActionDockItemKey, React.ReactNode> = {
    search: <Search className="h-4 w-4" />,
    compatibility: <ArrowLeftRight className="h-4 w-4" />,
    ai: <Sparkles className="h-4 w-4" />,
    pagination: <ChevronsUpDown className="h-4 w-4" />,
    wishlist: <Heart className="h-4 w-4" />,
    settings: <Settings className="h-4 w-4" />,
  };

  const dockContent = (
    <aside
      data-testid="top-floating-action-dock"
      aria-label="快捷工具栏"
      className={cn(
        "fixed top-4 right-6 sm:right-8 z-[99] flex items-center gap-1 sm:gap-1.5 p-1 sm:p-1.5 rounded-full bg-white/90 backdrop-blur-2xl border border-white/95 shadow-[0_10px_35px_rgba(30,63,75,0.12)] transition-all duration-300 animate-in fade-in slide-in-from-top-3",
        className
      )}
    >
      {items.map((item) => {
        const icon = item.icon || defaultIcons[item.key];
        return (
          <button
            key={item.key}
            type="button"
            onClick={item.onClick}
            title={item.label}
            aria-label={item.label}
            className={cn(
              "relative flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full text-[#1E3F4B] transition-all cursor-pointer",
              item.isActive
                ? "bg-[#1E3F4B] text-white shadow-xs"
                : "bg-transparent hover:bg-[#EFF6F8] hover:scale-105 active:scale-95"
            )}
          >
            {icon}
            {item.badge !== undefined && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#1E3F4B] px-1 text-[9px] font-black text-white shadow-xs ring-2 ring-white">
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </aside>
  );

  return createPortal(dockContent, document.body);
}
