import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';

type SubBarState = {
  content: ReactNode | null;
  threshold: number;
};

type GlobalStickySubBarContextValue = {
  state: SubBarState;
  setSubBar: (next: SubBarState) => void;
};

const GlobalStickySubBarContext = createContext<GlobalStickySubBarContextValue | null>(null);

export function GlobalStickySubBarProvider({ children }: { children: ReactNode }) {
  const [state, setSubBar] = useState<SubBarState>({ content: null, threshold: 120 });

  const value = useMemo(() => ({ state, setSubBar }), [state]);

  return (
    <GlobalStickySubBarContext.Provider value={value}>
      {children}
    </GlobalStickySubBarContext.Provider>
  );
}

/**
 * Registers a unified 40px seamless sub-bar directly underneath GlobalBrandHeader.
 * Automatically appears once scrolled past `threshold` px, and cleans up on unmount.
 */
export function useGlobalStickySubBar(content: ReactNode | null, threshold = 110) {
  const ctx = useContext(GlobalStickySubBarContext);
  const setSubBar = ctx?.setSubBar;

  useEffect(() => {
    if (!setSubBar) return;
    setSubBar({ content, threshold });
  }, [setSubBar, content, threshold]);

  useEffect(() => {
    if (!setSubBar) return;
    return () => {
      setSubBar({ content: null, threshold: 110 });
    };
  }, [setSubBar]);
}

export function GlobalStickySubBarSlot({ variant = 'mobile' }: { variant?: 'mobile' | 'desktop' }) {
  const ctx = useContext(GlobalStickySubBarContext);
  const location = useLocation();
  const [isVisible, setIsVisible] = useState(false);

  const content = ctx?.state.content ?? null;
  const threshold = ctx?.state.threshold ?? 110;

  useEffect(() => {
    setIsVisible(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!content) {
      setIsVisible(false);
      return;
    }

    const desktopScroller = document.querySelector<HTMLElement>('.desktop-workspace-scroll');

    const update = () => {
      const scrollTop = desktopScroller ? desktopScroller.scrollTop : window.scrollY;
      setIsVisible(scrollTop >= threshold);
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    desktopScroller?.addEventListener('scroll', update, { passive: true });

    return () => {
      window.removeEventListener('scroll', update);
      desktopScroller?.removeEventListener('scroll', update);
    };
  }, [content, threshold, location.pathname]);

  if (!content) return null;

  return (
    <div
      data-testid="global-sticky-subbar"
      aria-hidden={!isVisible}
      className={cn(
        'grid transition-[grid-template-rows,opacity] duration-200 ease-out',
        isVisible
          ? 'grid-rows-[1fr] opacity-100 border-t border-[#162A33]/[0.05]'
          : 'grid-rows-[0fr] opacity-0 pointer-events-none',
      )}
    >
      <div className="overflow-hidden">
        <div
          className={cn(
            'mx-auto flex h-10 w-full items-center justify-between gap-2.5',
            variant === 'mobile' ? 'max-w-xl px-4' : 'max-w-[1280px] px-6',
          )}
        >
          {content}
        </div>
      </div>
    </div>
  );
}
