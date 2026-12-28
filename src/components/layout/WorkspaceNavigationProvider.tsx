import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useEffect,
  useState,
  useTransition,
  type ReactNode,
} from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useToast } from '../common/ToastProvider';
import { featureRegistry, isBuildingFeature, isFeatureKey, type FeatureKey } from '../../config/features';
import { recordNavigation } from '../../services/navigation/navigation-stack.service';


import type {
  NavigateToSectionOptions,
  WorkspaceNavigationContext,
  WorkspaceSectionId,
} from '../../types/navigation';

type WorkspaceNavigationValue = {
  navigateToRoute: (path: string) => void;
  navigateToView: (path: string, hash?: string) => void;
  navigateToSection: (sectionId: WorkspaceSectionId, options?: NavigateToSectionOptions) => Promise<boolean>;
  registerSection: (sectionId: WorkspaceSectionId, element: HTMLElement | null) => () => void;
  captureContext: (sourceId?: string) => WorkspaceNavigationContext;
  restoreContext: (context: WorkspaceNavigationContext) => Promise<boolean>;
  registerNavigationGuard: (guard: ((targetPath: string) => boolean) | null) => () => void;
  isRoutePending: boolean;
};

const WorkspaceNavigationContextValue = createContext<WorkspaceNavigationValue | null>(null);

type FeaturePreviewState = {
  kind: FeatureKey;
  title: string;
  description: string;
};

const isEnglishUi = () => typeof document !== 'undefined' && document.documentElement.lang.toLowerCase().startsWith('en');

const buildFeaturePreview = (kind: FeatureKey): FeaturePreviewState => {
  const isEn = isEnglishUi();
  const feature = featureRegistry[kind];
  return {
    kind,
    title: isEn ? feature.title.en : feature.title.zh,
    description: isEn ? feature.description.en : feature.description.zh,
  };
};

const getWorkspaceScroller = () => document.querySelector<HTMLElement>('.desktop-workspace-scroll');

const getScrollTop = () => {
  const scroller = getWorkspaceScroller();
  return scroller ? scroller.scrollTop : window.scrollY;
};

const waitForLayout = () => new Promise<void>((resolve) => {
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => resolve());
  });
});

const getStickyOffset = (scroller: HTMLElement) => {
  const scrollerRect = scroller.getBoundingClientRect();
  let offset = 20;

  scroller.querySelectorAll<HTMLElement>('[data-workspace-sticky="true"]').forEach((element) => {
    const rect = element.getBoundingClientRect();
    if (rect.height <= 0) return;
    const isPinned = rect.top <= scrollerRect.top + 8 && rect.bottom > scrollerRect.top;
    if (isPinned) {
      offset = Math.max(offset, rect.bottom - scrollerRect.top + 12);
    } else if (rect.top > scrollerRect.top && rect.top < scrollerRect.bottom * 0.6) {
      // Even before the sticky bar pins, account for its height when scrolling past it.
      offset = Math.max(offset, rect.height + 12);
    }
  });

  return offset;
};

const getWindowStickyOffset = (targetElement: HTMLElement) => {
  const candidates = document.querySelectorAll<HTMLElement>(
    '[data-testid="global-brand-header"], [data-workspace-sticky="true"], .atlas-sticky-toolbar, .aquarium-toolbar',
  );
  let headerHeight = 0;
  let maxStickyBottom = 0;
  let unpinnedToolbarHeight = 0;

  candidates.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.height <= 0 || rect.width <= 0) return;
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') return;
    const isHeader = el.matches('[data-testid="global-brand-header"]');
    const isFixedOrSticky = style.position === 'fixed' || style.position === 'sticky';
    if (!isFixedOrSticky) return;
    if (isHeader) {
      headerHeight = Math.max(headerHeight, rect.bottom > 0 ? rect.bottom : rect.height);
    }
    const isPinned = rect.top <= headerHeight + 8 && rect.bottom > 0;
    if (isPinned) {
      maxStickyBottom = Math.max(maxStickyBottom, rect.bottom);
    } else {
      unpinnedToolbarHeight = Math.max(unpinnedToolbarHeight, rect.height);
    }
  });

  const computedScrollMargin = Number.parseFloat(window.getComputedStyle(targetElement).scrollMarginTop) || 0;
  const measured = Math.max(maxStickyBottom, headerHeight + unpinnedToolbarHeight);
  return Math.max(20, measured + 12, computedScrollMargin);
};

const focusAndHighlight = (element: HTMLElement) => {
  const hadTabIndex = element.hasAttribute('tabindex');
  if (!hadTabIndex) element.setAttribute('tabindex', '-1');

  const skipVisualOutline = element.id === 'atlas-grid';
  if (!skipVisualOutline) {
    element.classList.add('workspace-section-highlight');
  }
  element.focus({ preventScroll: true });

  window.setTimeout(() => {
    if (!skipVisualOutline) {
      element.classList.remove('workspace-section-highlight');
    }
    if (!hadTabIndex) element.removeAttribute('tabindex');
  }, 1200);
};

const scrollElementIntoWorkspace = (element: HTMLElement, behavior: ScrollBehavior) => {
  const scroller = getWorkspaceScroller();
  if (!scroller) {
    const offset = getWindowStickyOffset(element);
    const targetTop = Math.max(0, window.scrollY + element.getBoundingClientRect().top - offset);
    if (Math.abs(targetTop - window.scrollY) > 6) {
      window.scrollTo({ top: targetTop, behavior });
    }
    focusAndHighlight(element);
    return;
  }

  const scrollerRect = scroller.getBoundingClientRect();
  const elementRect = element.getBoundingClientRect();
  const top = Math.max(0, scroller.scrollTop + elementRect.top - scrollerRect.top - getStickyOffset(scroller));
  if (Math.abs(top - scroller.scrollTop) > 6) {
    scroller.scrollTo({ top, behavior });
  }
  focusAndHighlight(element);
};

export function WorkspaceNavigationProvider({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const sectionsRef = useRef(new Map<WorkspaceSectionId, HTMLElement>());
  const navigationGuardRef = useRef<((targetPath: string) => boolean) | null>(null);
  const [featurePreview, setFeaturePreview] = useState<FeaturePreviewState | null>(null);
  const [isRoutePending, startRouteTransition] = useTransition();

  useEffect(() => {
    recordNavigation(location.pathname, location.search);
  }, [location.pathname, location.search]);

  const showFeaturePreview = useCallback((kind: FeatureKey) => {
    setFeaturePreview(buildFeaturePreview(kind));
  }, []);

  useEffect(() => {
    const resolveBuildingFeature = (target: HTMLElement): FeaturePreviewState['kind'] | null => {
      const explicitTarget = target.closest<HTMLElement>('[data-feature-building]');
      const explicitFeature = explicitTarget?.dataset.featureBuilding;
      if (isFeatureKey(explicitFeature) && isBuildingFeature(explicitFeature)) return explicitFeature;
      const href = target instanceof HTMLAnchorElement ? target.getAttribute('href') || '' : '';
      if (/^\/login(?:[/?#]|$)/.test(href)) return 'auth';
      return null;
    };

    const markBuildingTargets = () => {
      document.querySelectorAll<HTMLElement>('button, a, [role="button"]').forEach(target => {
        const kind = resolveBuildingFeature(target);
        if (!kind) return;
        target.dataset.featureBuilding = kind;
        target.style.display = 'none';
        target.setAttribute('aria-hidden', 'true');
      });
    };

    const handleFeaturePreviewEvent = (event: Event) => {
      const feature = (event as CustomEvent<{ feature?: string }>).detail?.feature || '';
      if (/^auth/i.test(feature)) showFeaturePreview('auth');
      else if (/achievement|badge|medal|成就|勋章/i.test(feature)) showFeaturePreview('achievements');
      else if (/share|sharing|分享/i.test(feature)) showFeaturePreview('sharing');
    };
    const handleFeatureClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>('button, a, [role="button"]') : null;
      if (!target) return;
      const kind = resolveBuildingFeature(target);
      if (!kind) return;
      event.preventDefault();
      event.stopPropagation();
      showFeaturePreview(kind);
    };
    markBuildingTargets();
    const observer = new MutationObserver(markBuildingTargets);
    observer.observe(document.body, { childList: true, subtree: true });
    window.addEventListener('aquaguide:feature-preview', handleFeaturePreviewEvent as EventListener);
    document.addEventListener('click', handleFeatureClick, true);
    return () => {
      observer.disconnect();
      window.removeEventListener('aquaguide:feature-preview', handleFeaturePreviewEvent as EventListener);
      document.removeEventListener('click', handleFeatureClick, true);
    };
  }, [showFeaturePreview]);

  const registerNavigationGuard = useCallback((guard: ((targetPath: string) => boolean) | null) => {
    navigationGuardRef.current = guard;
    return () => {
      if (navigationGuardRef.current === guard) navigationGuardRef.current = null;
    };
  }, []);

  const canNavigate = useCallback((targetPath: string) => navigationGuardRef.current?.(targetPath) ?? true, []);

  const navigateToRoute = useCallback((path: string) => {
    if (/^\/login(?:[/?#]|$)/.test(path)) {
      showFeaturePreview('auth');
      return;
    }
    if (/^\/collection\/achievements(?:[/?#]|$)/.test(path)) {
      showFeaturePreview('achievements');
      return;
    }
    if (!canNavigate(path)) return;
    startRouteTransition(() => {
      navigate(path);
    });
  }, [canNavigate, navigate, showFeaturePreview, startRouteTransition]);

  const navigateToView = useCallback((path: string, hash = '') => {
    const targetPath = `${path}${hash}`;
    if (/^\/login(?:[/?#]|$)/.test(targetPath)) {
      showFeaturePreview('auth');
      return;
    }
    if (/^\/collection\/achievements(?:[/?#]|$)/.test(targetPath)) {
      showFeaturePreview('achievements');
      return;
    }
    if (!canNavigate(targetPath)) return;
    startRouteTransition(() => {
      navigate(targetPath);
    });
  }, [canNavigate, navigate, showFeaturePreview, startRouteTransition]);

  const waitForSection = useCallback((sectionId: WorkspaceSectionId) => new Promise<HTMLElement>((resolve, reject) => {
    const findSection = () => sectionsRef.current.get(sectionId) ?? document.getElementById(sectionId);
    const existing = findSection();
    if (existing) {
      resolve(existing);
      return;
    }

    const observer = new MutationObserver(() => {
      const element = findSection();
      if (!element) return;
      observer.disconnect();
      window.clearTimeout(timeoutId);
      resolve(element);
    });
    observer.observe(document.body, { childList: true, subtree: true });

    const timeoutId = window.setTimeout(() => {
      observer.disconnect();
      reject(new Error(`Workspace section not found: ${sectionId}`));
    }, 2500);
  }), []);

  const navigateToSection = useCallback(async (
    sectionId: WorkspaceSectionId,
    options: NavigateToSectionOptions = {},
  ) => {
    const path = options.path ?? location.pathname;
    const updateHash = options.updateHash ?? true;
    const targetUrl = `${path}${updateHash ? `#${sectionId}` : ''}`;

    if (`${location.pathname}${location.hash}` !== targetUrl) {
      if (!canNavigate(targetUrl)) return false;
      startRouteTransition(() => {
        navigate(targetUrl);
      });
    }

    try {
      const element = await waitForSection(sectionId);
      scrollElementIntoWorkspace(element, options.behavior ?? 'smooth');
      return true;
    } catch (error) {
      console.error('Workspace navigation failed', error);
      showToast(isEnglishUi() ? 'Unable to open this right now. Please try again later.' : '暂时无法打开，请稍后再试。', 'error');
      return false;
    }
  }, [canNavigate, location.hash, location.pathname, navigate, showToast, waitForSection]);

  const registerSection = useCallback((sectionId: WorkspaceSectionId, element: HTMLElement | null) => {
    if (element) sectionsRef.current.set(sectionId, element);
    return () => {
      if (sectionsRef.current.get(sectionId) === element) {
        sectionsRef.current.delete(sectionId);
      }
    };
  }, []);

  const captureContext = useCallback((sourceId?: string): WorkspaceNavigationContext => ({
    route: location.pathname,
    query: location.search,
    hash: location.hash,
    scrollTop: getScrollTop(),
    sourceId,
  }), [location.hash, location.pathname, location.search]);

  const restoreContext = useCallback(async (context: WorkspaceNavigationContext) => {
    const targetUrl = `${context.route}${context.query}${context.hash}`;
    if (`${location.pathname}${location.search}${location.hash}` !== targetUrl) {
      if (!canNavigate(targetUrl)) return false;
      navigate(targetUrl);
    }

    // Route and list state can both change while a detail surface closes. Wait
    // for the next painted layout before restoring the saved scroll position.
    await waitForLayout();
    const scroller = getWorkspaceScroller();
    if (scroller) {
      scroller.scrollTo({ top: context.scrollTop, behavior: 'auto' });
    } else {
      window.scrollTo({ top: context.scrollTop, behavior: 'auto' });
    }

    if (context.sourceId) {
      const source = document.getElementById(context.sourceId);
      if (source) {
        focusAndHighlight(source);
      }
    }
    return true;
  }, [canNavigate, location.hash, location.pathname, location.search, navigate]);

  const value = useMemo<WorkspaceNavigationValue>(() => ({
    navigateToRoute,
    navigateToView,
    navigateToSection,
    registerSection,
    captureContext,
    restoreContext,
    registerNavigationGuard,
    isRoutePending,
  }), [captureContext, isRoutePending, navigateToRoute, navigateToSection, navigateToView, registerNavigationGuard, registerSection, restoreContext]);

  return (
    <WorkspaceNavigationContextValue.Provider value={value}>
      {children}
      {featurePreview && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4" role="presentation">
          <button type="button" aria-label={isEnglishUi() ? 'Close preview' : '关闭说明'} className="absolute inset-0 bg-slate-950/45 backdrop-blur-[2px]" onClick={() => setFeaturePreview(null)} />
          <section role="dialog" aria-modal="true" aria-labelledby="feature-preview-title" className="relative w-full max-w-[460px] rounded-[26px] border border-white/80 bg-white p-5 text-ink shadow-[0_30px_90px_rgba(15,23,42,0.28)]">
            <div className="flex items-center justify-between gap-3">
              <div className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-[11px] font-black text-slate-500">
                {isEnglishUi() ? 'COMING SOON' : '功能建设中'}
              </div>
              <button
                type="button"
                onClick={() => setFeaturePreview(null)}
                aria-label={isEnglishUi() ? 'Close' : '关闭'}
                className="flex h-9 w-9 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                ✕
              </button>
            </div>
            <h2 id="feature-preview-title" className="mt-3 text-[22px] font-black leading-tight">{featurePreview.title}</h2>
            <p className="mt-2 text-sm font-semibold leading-6 text-ink/58">{featurePreview.description}</p>
            <div className="mt-5">
              <button type="button" onClick={() => setFeaturePreview(null)} className="min-h-11 w-full rounded-full border border-slate-200 bg-white px-4 text-sm font-black text-ink/65 hover:bg-slate-50">
                {isEnglishUi() ? 'Close' : '关闭'}
              </button>
            </div>
          </section>
        </div>
      )}
    </WorkspaceNavigationContextValue.Provider>
  );
}

export function useWorkspaceNavigation() {
  const context = useContext(WorkspaceNavigationContextValue);
  if (!context) {
    throw new Error('useWorkspaceNavigation must be used within WorkspaceNavigationProvider');
  }
  return context;
}
