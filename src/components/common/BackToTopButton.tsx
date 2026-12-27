import React, { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';

interface BackToTopButtonProps {
  threshold?: number;
  className?: string;
}

export const BackToTopButton: React.FC<BackToTopButtonProps> = ({
  threshold = 180,
  className = '',
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const { i18n } = useTranslation();
  const isEn = Boolean(i18n.language?.startsWith('en'));

  useEffect(() => {
    let ticking = false;

    const checkScroll = () => {
      // Find all potential scroll containers in desktop and mobile shells
      const desktopScroller = document.querySelector<HTMLElement>('.desktop-workspace-scroll');
      const mobileScroller = document.querySelector<HTMLElement>('.phone-shell-active main');
      
      const scrollTop = Math.max(
        window.scrollY || 0,
        window.pageYOffset || 0,
        desktopScroller?.scrollTop || 0,
        mobileScroller?.scrollTop || 0,
        document.documentElement.scrollTop || 0,
        document.body.scrollTop || 0
      );

      setIsVisible(scrollTop > threshold);
      ticking = false;
    };

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(checkScroll);
        ticking = true;
      }
    };

    // Attach listeners to window and document
    window.addEventListener('scroll', handleScroll, { passive: true });
    
    // Also listen directly on the containers if they exist
    const desktopScroller = document.querySelector<HTMLElement>('.desktop-workspace-scroll');
    const mobileScroller = document.querySelector<HTMLElement>('.phone-shell-active main');
    desktopScroller?.addEventListener('scroll', handleScroll, { passive: true });
    mobileScroller?.addEventListener('scroll', handleScroll, { passive: true });

    // Initial check
    checkScroll();

    // Re-check periodically or on DOM mutations to capture late-mounted containers
    const interval = window.setInterval(checkScroll, 1200);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      desktopScroller?.removeEventListener('scroll', handleScroll);
      mobileScroller?.removeEventListener('scroll', handleScroll);
      window.clearInterval(interval);
    };
  }, [threshold]);

  const scrollToTop = () => {
    const behavior: ScrollBehavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'auto' : 'smooth';
    // The desktop workspace and the mobile page have different scroll roots.
    // Calling scrollTo on all of them at once starts competing animations and
    // visibly shakes the page. Move exactly ONE active scroll container.
    const root = [
      document.querySelector<HTMLElement>('.desktop-workspace-scroll'),
      document.querySelector<HTMLElement>('.phone-shell-active main'),
    ].find(element => element && element.getClientRects().length > 0 && element.scrollTop > 0);
    if (root) {
      root.scrollTo({ top: 0, behavior });
      return;
    }
    const pageRoot = document.scrollingElement;
    if (pageRoot && pageRoot.scrollTop > 0) {
      pageRoot.scrollTo({ top: 0, behavior });
      return;
    }
    // Fallback for environments where the scrolling element is not exposed.
    window.scrollTo({ top: 0, behavior });
  };

  if (!isVisible) return null;

  return (
    <button
      type="button"
      onClick={scrollToTop}
      data-testid="back-to-top-button"
      aria-label={isEn ? 'Back to top' : '回到最上方'}
      title={isEn ? 'Back to top' : '回到最上方'}
      className={cn(
        'group fixed z-40 flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/95 text-slate-800 shadow-[0_6px_20px_rgba(0,0,0,0.08)] transition-all duration-300 hover:bg-slate-100 hover:scale-105 active:scale-95 cursor-pointer backdrop-blur-md',
        // Desktop positioning
        'md:bottom-8 md:right-8 md:px-3.5 md:py-2 md:text-[12px] md:font-bold',
        // Mobile positioning: safely clear bottom navigation and safe-area
        'bottom-[calc(76px+env(safe-area-inset-bottom))] right-4 p-2.5 sm:px-3 sm:py-2 text-[11px] font-bold',
        className
      )}
    >
      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-100 text-slate-700 transition-transform group-hover:-translate-y-0.5">
        <ArrowUp className="h-3.5 w-3.5" />
      </span>
      <span className="hidden sm:inline font-bold">
        {isEn ? 'Top' : '顶部'}
      </span>
    </button>
  );
};
