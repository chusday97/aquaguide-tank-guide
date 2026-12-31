/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Component, Suspense, useEffect, useMemo, useRef, useState, type CSSProperties, type ErrorInfo, type ReactNode } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { hydrateOnboardingFromProfile, ONBOARDING_SYNC_FAILED_EVENT, shouldStartOnboarding, subscribeToOnboardingAuth } from './services/onboarding/onboarding.service';
import {
  Activity,
  ArrowLeftRight,
  BookHeart,
  BookOpenCheck,
  BookOpen,
  ChevronLeft,
  Droplets,
  Fish,
  FolderHeart,
  HeartPulse,
  Library,
  Medal,
  Heart,
  Skull,
  Settings,
  Search as SearchIcon,
  Sparkles,
  Plus,
} from 'lucide-react';
import { ToastProvider, useToast } from './components/common/ToastProvider';
import { GlobalSettingsProvider, useGlobalSettings } from './components/common/GlobalSettingsProvider';
import { WorkspaceNavigationProvider, useWorkspaceNavigation } from './components/layout/WorkspaceNavigationProvider';
import { LayoutModeProvider, useLayoutMode } from './components/layout/LayoutModeProvider';
import { DataRecoveryNotice, RouteErrorBoundary } from './components/common/RouteErrorBoundary';
import { lazyWithRecovery } from './lib/lazyWithRecovery';
import { GlobalAquaAssistant, openGlobalAquaAssistant } from './components/care/GlobalAquaAssistant';
import { GlobalSpeciesDetailModal } from './components/layout/GlobalSpeciesDetailModal';
import { AquaMascotAvatar } from './components/care/AquaMascotAvatar';
import { GlobalBrandHeader } from './components/layout/GlobalBrandHeader';
import { GlobalStickySubBarProvider } from './components/layout/GlobalStickySubBarProvider';
import i18n from './i18n';
import { taskRoutes } from './services/navigation/task-routes';
import { activateInteractivePreview, isInteractivePreviewActive, isInteractivePreviewSession } from './services/preview/preview-session.service';

const loadAquarium = () => import('./pages/Aquarium');
const loadEncyclopedia = () => import('./pages/Encyclopedia');
const loadExplore = () => import('./pages/Explore');
const loadCompatibility = () => import('./pages/Compatibility');
const loadCare = () => import('./pages/CareEncyclopedia');
const loadCollection = () => import('./pages/Collection');
const loadCollectionHub = () => import('./pages/CollectionHub');
const loadCollectionHistory = () => import('./pages/CollectionHistory');
const loadCollectionSpeciesHistory = () => import('./pages/CollectionSpeciesHistory');
const loadMemorialDetail = () => import('./pages/MemorialDetail');
const loadInteractivePreview = () => import('./pages/InteractivePreview');
const loadLogin = () => import('./pages/Login');
const loadAdminLogin = () => import('./pages/AdminLogin');
const loadAdminHub = () => import('./pages/AdminHub');
const loadAdminContent = () => import('./pages/AdminContent');
const loadCompatibilityAdmin = () => import('./pages/CompatibilityAdmin');
const loadPublishCenter = () => import('./pages/PublishCenter');
const loadSeoOperations = () => import('./pages/SeoOperations');
const loadSettings = () => import('./pages/Settings');
const loadWelcome = () => import('./pages/Welcome');
const loadSharedReport = () => import('./pages/SharedReport');
const loadCarePreview = () => import('./pages/CareGuidePreviewShowcase').then(m => ({ default: m.CareGuidePreviewShowcase }));

const AquariumManager = lazyWithRecovery(loadAquarium, 'aquarium');
const Encyclopedia = lazyWithRecovery(loadEncyclopedia, 'encyclopedia');
const ExplorePage = lazyWithRecovery(loadExplore, 'explore');
const Compatibility = lazyWithRecovery(loadCompatibility, 'compatibility');
const CareEncyclopedia = lazyWithRecovery(loadCare, 'care');
const Collection = lazyWithRecovery(loadCollection, 'collection-module');
const CollectionHub = lazyWithRecovery(loadCollectionHub, 'collection-hub');
const CollectionHistory = lazyWithRecovery(loadCollectionHistory, 'collection-history');
const CollectionSpeciesHistory = lazyWithRecovery(loadCollectionSpeciesHistory, 'collection-species-history');
const MemorialDetail = lazyWithRecovery(loadMemorialDetail, 'memorial-detail');
const InteractivePreview = lazyWithRecovery(loadInteractivePreview, 'interactive-preview');
const Login = lazyWithRecovery(loadLogin, 'login');
const AdminLogin = lazyWithRecovery(loadAdminLogin, 'admin-login');
const AdminHub = lazyWithRecovery(loadAdminHub, 'admin-hub');
const AdminContent = lazyWithRecovery(loadAdminContent, 'admin-product-content');
const CompatibilityAdmin = lazyWithRecovery(loadCompatibilityAdmin, 'admin-compatibility');
const PublishCenter = lazyWithRecovery(loadPublishCenter, 'admin-publish-center');
const SeoOperations = lazyWithRecovery(loadSeoOperations, 'admin-seo-operations');
const SettingsPage = lazyWithRecovery(loadSettings, 'settings');
const WelcomePage = lazyWithRecovery(loadWelcome, 'welcome');
const SharedReportPage = lazyWithRecovery(loadSharedReport, 'shared-report');
const CareGuidePreviewShowcase = lazyWithRecovery(loadCarePreview, 'care-preview');

const preloadRoute = (path: string) => {
  const loader = path === '/aquarium'
    ? loadAquarium
    : path === '/encyclopedia'
      ? loadEncyclopedia
    : path === '/explore'
      ? loadExplore
      : path === '/compatibility'
        ? loadCompatibility
      : path === '/settings'
        ? loadSettings
      : path === '/care' || path.startsWith('/care/') || path.startsWith('/zh/care/')
        ? loadCare
        : path === '/collection'
          ? loadCollectionHub
          : path.startsWith('/collection/history/species/')
            ? loadCollectionSpeciesHistory
          : path === '/collection/history'
            ? loadCollectionHistory
          : path.startsWith('/collection/memorial/')
            ? loadMemorialDetail
          : path.startsWith('/collection/')
            ? loadCollection
          : null;
  if (loader) void loader().catch(() => undefined);
};


const createWatermarkedImageSrc = (image: HTMLImageElement) => {
  const width = image.naturalWidth || image.width;
  const height = image.naturalHeight || image.height;
  if (!width || !height) return null;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) return null;

  context.clearRect(0, 0, width, height);
  context.drawImage(image, 0, 0, width, height);

  const fontSize = Math.max(18, Math.round(Math.min(width, height) * 0.14));
  context.save();
  context.translate(width / 2, height / 2);
  context.rotate(-Math.PI / 10);
  context.font = `900 ${fontSize}px Arial, sans-serif`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillStyle = 'rgba(27, 77, 62, 0.26)';
  context.strokeStyle = 'rgba(255, 255, 255, 0.56)';
  context.lineWidth = Math.max(2, Math.round(fontSize * 0.08));
  context.strokeText('AquaGuide', 0, 0);
  context.fillText('AquaGuide', 0, 0);
  context.restore();

  return canvas.toDataURL('image/png');
};

const applySaveWatermark = (image: HTMLImageElement | null) => {
  if (!image || image.dataset.aquaguideWatermark === 'active') return;
  if (!image.complete || !image.currentSrc) return;

  try {
    const originalSrc = image.src;
    const watermarkedSrc = createWatermarkedImageSrc(image);
    if (!watermarkedSrc) return;

    image.dataset.aquaguideWatermark = 'active';
    image.dataset.aquaguideOriginalSrc = originalSrc;
    image.src = watermarkedSrc;

    window.setTimeout(() => {
      if (image.dataset.aquaguideOriginalSrc) {
        image.src = image.dataset.aquaguideOriginalSrc;
      }
      delete image.dataset.aquaguideWatermark;
      delete image.dataset.aquaguideOriginalSrc;
    }, 2600);
  } catch {
    delete image.dataset.aquaguideWatermark;
    delete image.dataset.aquaguideOriginalSrc;
  }
};

const getEventImage = (target: EventTarget | null) => {
  if (target instanceof HTMLImageElement) return target;
  if (target instanceof Element) return target.closest('img');
  return null;
};

class AppErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('AquaGuide render error', error, info);
  }

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div className="mx-auto flex min-h-[100dvh] max-w-[430px] items-center justify-center bg-[#eef4f1] p-5 text-ink md:max-w-none">
        <div className="w-full max-w-[430px] rounded-3xl bg-white p-5 shadow-[0_18px_50px_rgba(15,23,42,0.12)] md:max-w-[560px]">
          <div className="mb-3 inline-flex rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-700">
            {i18n.t('common.pageError')}
          </div>
          <h1 className="text-xl font-black">{i18n.t('common.renderError')}</h1>
          <p className="mt-2 text-sm leading-6 text-ink/60">{i18n.t('common.renderErrorHint')}</p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button type="button" className="h-11 rounded-2xl bg-emerald-700 text-sm font-black text-white" onClick={() => this.setState({ error: null })}>{i18n.t('common.retry')}</button>
            <button type="button" className="h-11 rounded-2xl border border-emerald-100 bg-white text-sm font-black text-emerald-800" onClick={() => window.location.assign('/aquarium')}>{i18n.t('common.backToAquarium')}</button>
          </div>
        </div>
      </div>
    );
  }
}

const navItems = [
  { path: '/aquarium', labelKey: 'nav.aquarium', descriptionKey: 'nav.aquariumDescription', icon: Fish },
  { path: '/encyclopedia', labelKey: 'nav.encyclopedia', descriptionKey: 'nav.encyclopediaDescription', icon: BookOpen },
  { path: '/care', labelKey: 'nav.care', descriptionKey: 'nav.careDescription', icon: HeartPulse },
  { path: '/collection', labelKey: 'nav.collection', descriptionKey: 'nav.collectionDescription', icon: BookHeart },
];

const mobileNavItems = [
  { path: '/aquarium', labelKey: 'nav.aquarium', icon: Fish },
  { path: '/encyclopedia', labelKey: 'nav.encyclopedia', icon: BookOpen },
  { path: '/care', labelKey: 'nav.care', icon: HeartPulse },
  { path: '/collection', labelKey: 'nav.collectionMobile', icon: FolderHeart },
];

const desktopSubMenus: Record<string, Array<{
  id: string;
  labelKey: string;
  descriptionKey: string;
  icon: typeof BookOpen;
  hash?: string;
  path?: string;
}>> = {
  '/encyclopedia': [
    { id: 'browse', labelKey: 'nav.browse', descriptionKey: 'nav.browseDescription', icon: BookOpen, path: taskRoutes.encyclopedia.browse },
    { id: 'compatibility', labelKey: 'nav.compatibility', descriptionKey: 'nav.compatibilityDescription', icon: ArrowLeftRight, path: taskRoutes.compatibility.home },
  ],
};

function BottomNavigation() {
  const location = useLocation();
  const { navigateToRoute } = useWorkspaceNavigation();
  const { t, i18n } = useTranslation();
  const isEn = Boolean(i18n.language?.startsWith('en'));
  const shortEnglishLabels: Record<string, string> = {
    '/aquarium': 'Tank',
    '/encyclopedia': 'Species',
    '/care': 'Care',
    '/collection': 'Collection',
  };

  return (
    <nav
      aria-label="移动端底部导航"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50 px-4 pb-[calc(10px+env(safe-area-inset-bottom))] pt-2 transition-all"
    >
      <div className="pointer-events-auto mx-auto grid w-full max-w-[384px] grid-cols-4 items-center gap-1 rounded-full border border-white/90 bg-white/88 p-1.5 shadow-[0_14px_36px_-10px_rgba(22,42,51,0.18),0_2px_8px_rgba(22,42,51,0.06)] ring-1 ring-[#1E3F4B]/[0.06] backdrop-blur-2xl">
        {mobileNavItems.map((item) => {
          const isActive = item.path === '/collection'
            ? location.pathname.startsWith('/collection')
            : item.path === '/care'
              ? location.pathname === '/care' || location.pathname.startsWith('/care/') || location.pathname.startsWith('/zh/care/')
              : location.pathname === item.path;
          const Icon = item.icon;
          return (
            <button
              key={item.path}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => navigateToRoute(item.path)}
              onMouseEnter={() => preloadRoute(item.path)}
              onPointerDown={() => preloadRoute(item.path)}
              onFocus={() => preloadRoute(item.path)}
              className={cn(
                "group relative flex h-[46px] flex-col items-center justify-center gap-0.5 rounded-full px-1 transition-all duration-150 cursor-pointer select-none active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3F4B]/40",
                isActive ? "text-white" : "text-[#7B929C] hover:bg-[#F2F7FA]/80 hover:text-[#1E3F4B]"
              )}
            >
              {/* 整项胶囊选中态 (Spring layoutId Gliding Capsule) */}
              {isActive && (
                <motion.span
                  layoutId="mobile-nav-active-pill"
                  transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                  className="absolute inset-0 rounded-full bg-[#1E3F4B] shadow-[0_8px_18px_-6px_rgba(30,63,75,0.45)]"
                />
              )}
              <Icon
                className={cn(
                  "relative z-10 h-[17px] w-[17px] transition-transform duration-200",
                  isActive
                    ? "stroke-[2.1] text-white"
                    : "stroke-[1.75] text-[#7B929C] group-hover:text-[#1E3F4B]"
                )}
              />
              <span
                className={cn(
                  "relative z-10 text-[10px] leading-none tracking-tight transition-colors duration-200",
                  isActive
                    ? "font-semibold text-white"
                    : "font-medium text-[#7B929C] group-hover:text-[#1E3F4B]"
                )}
              >
                {isEn ? shortEnglishLabels[item.path] : t(item.labelKey)}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

function DesktopSidebar() {
  const location = useLocation();
  const { navigateToRoute } = useWorkspaceNavigation();
  const { i18n } = useTranslation();
  const isEn = Boolean(i18n.language?.startsWith('en'));
  const activePath = location.pathname === '/wishlist'
    ? '/collection'
    : location.pathname === '/care-favorites'
      ? '/collection'
      : location.pathname.startsWith('/collection')
        ? '/collection'
        : location.pathname === '/compatibility'
          ? '/encyclopedia'
          : location.pathname.startsWith('/care')
            ? '/care'
            : navItems.some(item => item.path === location.pathname) ? location.pathname : null;

  const shortLabels: Record<string, string> = isEn
    ? { '/aquarium': 'Tank', '/encyclopedia': 'Atlas', '/care': 'Care', '/collection': 'Album' }
    : { '/aquarium': '鱼缸', '/encyclopedia': '图鉴', '/care': '养护', '/collection': '水族册' };

  return (
    <aside
      aria-label="AquaGuide 桌面导航"
      className="desktop-sidebar fixed bottom-3.5 left-3.5 top-3.5 z-50 hidden w-[68px] flex-col items-center justify-between rounded-[24px] bg-white/88 py-4 ring-1 ring-white/95 shadow-[0_14px_36px_-14px_rgba(22,42,51,0.14)] backdrop-blur-xl md:flex"
    >
      {/* Top: Single Unique Brand Mascot */}
      <button
        type="button"
        onClick={() => navigateToRoute('/aquarium')}
        title="AquaGuide"
        aria-label="AquaGuide 首页"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[25%] transition-transform hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3F4B]/35 cursor-pointer"
      >
        <AquaMascotAvatar size={36} variant="rounded" className="shadow-[0_8px_18px_-4px_rgba(22,42,51,0.28)]" />
      </button>

      {/* Middle: 4 Pure Minimalist Icon + Micro-Label Triggers */}
      <nav className="flex flex-col items-center gap-2.5">
        {navItems.map((item) => {
          const isActive = activePath === item.path;
          const Icon = item.icon;
          const label = shortLabels[item.path] || '';
          return (
            <button
              key={item.path}
              type="button"
              onClick={() => navigateToRoute(item.path)}
              onMouseEnter={() => preloadRoute(item.path)}
              onPointerDown={() => preloadRoute(item.path)}
              onFocus={() => preloadRoute(item.path)}
              title={label}
              aria-label={label}
              className={cn(
                'relative flex h-[48px] w-[48px] flex-col items-center justify-center gap-0.5 rounded-[16px] transition-all duration-150 active:scale-95 cursor-pointer',
                isActive
                  ? 'text-white'
                  : 'text-[#7B929C] hover:bg-[#F2F7FA] hover:text-[#162A33]',
              )}
            >
              {isActive && (
                <motion.span
                  layoutId="desktop-nav-active-pill"
                  transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                  className="absolute inset-0 rounded-[16px] bg-[#162A33] shadow-[0_10px_22px_-8px_rgba(22,42,51,0.45)]"
                />
              )}
              <Icon className="relative z-10 h-[18px] w-[18px]" strokeWidth={isActive ? 2 : 1.75} />
              <span className="relative z-10 text-[9.5px] font-medium leading-none">{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom spacer keeps nav optically balanced without redundant generic icon */}
      <div className="h-6 shrink-0" aria-hidden="true" />
    </aside>
  );
}

function dismissBootSplash() {
  if (typeof document === 'undefined') return;
  const splash = document.getElementById('aqua-boot-splash');
  if (!splash || splash.dataset.dismissed === '1') return;
  splash.dataset.dismissed = '1';
  splash.style.opacity = '0';
  splash.style.visibility = 'hidden';
  splash.style.pointerEvents = 'none';
  window.setTimeout(() => {
    splash.remove();
  }, 340);
}

function PageLoading() {
  const { t } = useTranslation();
  return (
    <div className="flex min-h-[70dvh] items-center justify-center bg-[#FAF9F6] p-6 text-center">
      <div className="flex flex-col items-center">
        <div className="relative flex h-[96px] w-[96px] items-center justify-center">
          <span className="pointer-events-none absolute inset-1 rounded-full border-[1.5px] border-[#1E3F4B]/15 animate-ping" style={{ animationDuration: '2.4s' }} />
          <span className="pointer-events-none absolute inset-3 rounded-full border-[1.5px] border-[#4FD1C5]/35" />
          <AquaMascotAvatar size={58} variant="circle" className="relative z-10 shadow-[0_12px_28px_rgba(30,63,75,0.20)]" />
        </div>
        <p className="mt-4 font-serif text-[16px] font-bold tracking-wide text-[#1E3F4B]">AquaGuide</p>
        <p className="mt-1 text-[12px] font-medium text-[#718790]">{t('common.loading')}</p>
      </div>
    </div>
  );
}

export default function App() {
  useEffect(() => {
    // Safety cap: always dismiss boot splash within 1.4s even on slow chunks
    const fallbackTimer = window.setTimeout(dismissBootSplash, 1400);
    // Wait until initial route paints & layout settles so startup jumps stay hidden behind splash
    let raf1 = 0;
    let raf2 = 0;
    const settleTimer = window.setTimeout(() => {
      raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => {
          dismissBootSplash();
        });
      });
    }, 320);
    return () => {
      window.clearTimeout(fallbackTimer);
      window.clearTimeout(settleTimer);
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
  }, []);

  return (
    <AppErrorBoundary>
      <Router>
        <ToastProvider>
          <LayoutModeProvider>
            <WorkspaceNavigationProvider>
              <GlobalSettingsProvider>
                <GlobalStickySubBarProvider>
                  <AppShell />
                  <GlobalSpeciesDetailModal />
                  <GlobalAquaAssistant />
                </GlobalStickySubBarProvider>
              </GlobalSettingsProvider>
            </WorkspaceNavigationProvider>
          </LayoutModeProvider>
        </ToastProvider>
      </Router>
    </AppErrorBoundary>
  );
}

function AppShell() {
  const location = useLocation();
  const { t } = useTranslation();
  const { showToast } = useToast();
  const { isPhoneLayout } = useLayoutMode();
  const [preferencesReady, setPreferencesReady] = useState(false);
  const isInteractivePreview = location.pathname === '/_preview/interactive';
  const isLogin = location.pathname === '/login';
  const isAdminLogin = location.pathname === '/admin/login';
  const isAdminArea = location.pathname.startsWith('/admin/') && !isAdminLogin;
  const isWelcome = location.pathname === '/welcome';
  const isSharedReport = location.pathname.startsWith('/report/');
  const [isDesktopSidebarCollapsed, setIsDesktopSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem('aquaguide_desktop_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });
  const [isNarrowDesktop, setIsNarrowDesktop] = useState(() => (
    typeof window !== 'undefined' && window.matchMedia('(max-width: 1023px)').matches
  ));

  useEffect(() => {
    const query = window.matchMedia('(max-width: 1023px)');
    const sync = () => setIsNarrowDesktop(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const handleSyncFailure = () => showToast(t('onboarding.syncFailed'), 'error');
    window.addEventListener(ONBOARDING_SYNC_FAILED_EVENT, handleSyncFailure);
    let active = true;
    if (isInteractivePreview || isInteractivePreviewActive()) {
      if (!isInteractivePreviewSession()) activateInteractivePreview('aquarium');
      setPreferencesReady(true);
      return () => {
        active = false;
        window.removeEventListener(ONBOARDING_SYNC_FAILED_EVENT, handleSyncFailure);
      };
    }
    void hydrateOnboardingFromProfile().finally(() => {
      if (active) setPreferencesReady(true);
    });
    const unsubscribeAuth = subscribeToOnboardingAuth(() => {
      void hydrateOnboardingFromProfile().finally(() => {
        if (active) setPreferencesReady(true);
      });
    });
    return () => {
      active = false;
      unsubscribeAuth();
      window.removeEventListener(ONBOARDING_SYNC_FAILED_EVENT, handleSyncFailure);
    };
  }, [isInteractivePreview, showToast, t]);

  const [isDetailDrawerActive, setIsDetailDrawerActive] = useState(false);
  useEffect(() => {
    const checkDrawer = () => setIsDetailDrawerActive(document.body.hasAttribute('data-detail-drawer-open'));
    checkDrawer();
    const observer = new MutationObserver(checkDrawer);
    observer.observe(document.body, { attributes: true, attributeFilter: ['data-detail-drawer-open'] });
    return () => observer.disconnect();
  }, []);

  const desktopShellStyle = useMemo(() => ({
    '--desktop-sidebar-width': '82px',
  }) as CSSProperties, []);

  const toggleDesktopSidebar = () => {
    setIsDesktopSidebarCollapsed(prev => {
      const next = !prev;
      try {
        localStorage.setItem('aquaguide_desktop_sidebar_collapsed', String(next));
      } catch {
        // localStorage can be unavailable in private contexts.
      }
      return next;
    });
  };

  useEffect(() => {
    const root = document.querySelector('.aquaguide-app');
    if (!root) return;

    let touchTimer: number | null = null;
    const clearTouchTimer = () => {
      if (touchTimer !== null) {
        window.clearTimeout(touchTimer);
        touchTimer = null;
      }
    };

    const handleContextMenu = (event: Event) => {
      applySaveWatermark(getEventImage(event.target));
    };

    const handlePointerDown = (event: Event) => {
      const pointerEvent = event as PointerEvent;
      if (pointerEvent.pointerType !== 'touch' && pointerEvent.pointerType !== 'pen') return;
      const image = getEventImage(event.target);
      if (!image) return;
      clearTouchTimer();
      touchTimer = window.setTimeout(() => applySaveWatermark(image), 520);
    };

    root.addEventListener('contextmenu', handleContextMenu, true);
    root.addEventListener('dragstart', handleContextMenu, true);
    root.addEventListener('pointerdown', handlePointerDown, true);
    root.addEventListener('pointerup', clearTouchTimer, true);
    root.addEventListener('pointercancel', clearTouchTimer, true);

    return () => {
      clearTouchTimer();
      root.removeEventListener('contextmenu', handleContextMenu, true);
      root.removeEventListener('dragstart', handleContextMenu, true);
      root.removeEventListener('pointerdown', handlePointerDown, true);
      root.removeEventListener('pointerup', clearTouchTimer, true);
      root.removeEventListener('pointercancel', clearTouchTimer, true);
    };
  }, []);

  useEffect(() => {
    // Warm up the 4 core workspace chunks during idle time so switching tabs feels 0ms instant
    const warmTimer = window.setTimeout(() => {
      ['/aquarium', '/encyclopedia', '/care', '/collection'].forEach(preloadRoute);
    }, 1500);
    return () => window.clearTimeout(warmTimer);
  }, []);

  if (!preferencesReady && !isInteractivePreview && !isLogin && !isAdminLogin && !isAdminArea && !isSharedReport) return <PageLoading />;

  if (isSharedReport) {
    return (
      <Suspense fallback={<PageLoading />}>
        <Routes>
          <Route path="/report/:token" element={<RouteErrorBoundary page="shared-report"><SharedReportPage /></RouteErrorBoundary>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    );
  }

  if (isInteractivePreview) {
    return (
      <Suspense fallback={<PageLoading />}>
        <Routes>
          <Route path="/_preview/interactive" element={<InteractivePreview />} />
          <Route path="*" element={<Navigate to="/_preview/interactive" replace />} />
        </Routes>
      </Suspense>
    );
  }

  if (isLogin) {
    return <Navigate to="/aquarium" replace />;
  }

  if (isAdminLogin) {
    return (
      <Suspense fallback={<PageLoading />}>
        <Routes>
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="*" element={<Navigate to="/admin/login" replace />} />
        </Routes>
      </Suspense>
    );
  }

  if (isAdminArea) {
    return (
      <Suspense fallback={<PageLoading />}>
        <Routes>
          <Route path="/admin/content" element={<RouteErrorBoundary page="admin-hub"><AdminHub /></RouteErrorBoundary>} />
          <Route path="/admin/product-content" element={<RouteErrorBoundary page="admin-product-content"><AdminContent /></RouteErrorBoundary>} />
          <Route path="/admin/compatibility" element={<RouteErrorBoundary page="admin-compatibility"><CompatibilityAdmin /></RouteErrorBoundary>} />
          <Route path="/admin/publish-center" element={<RouteErrorBoundary page="admin-publish-center"><PublishCenter /></RouteErrorBoundary>} />
          <Route path="/admin/seo-pages" element={<RouteErrorBoundary page="admin-seo-operations"><SeoOperations /></RouteErrorBoundary>} />
          <Route path="*" element={<Navigate to="/admin/content" replace />} />
        </Routes>
      </Suspense>
    );
  }

  if (isWelcome) {
    return (
      <Suspense fallback={<PageLoading />}>
        <Routes>
          <Route path="/welcome" element={<RouteErrorBoundary page="welcome"><WelcomePage /></RouteErrorBoundary>} />
          <Route path="*" element={<Navigate to="/welcome" replace />} />
        </Routes>
      </Suspense>
    );
  }

  if (isPhoneLayout) return <MobileAppShell />;

  return (
    <>
      <DesktopAppShell style={desktopShellStyle} />
    </>
  );
}

function CollectionEntry() {
  const location = useLocation();
  const tab = new URLSearchParams(location.search).get('tab');
  const routeByTab: Record<string, string> = {
    care: '/collection/care',
    memorial: '/collection/memorial',
  };
  if (tab && routeByTab[tab]) return <Navigate to={routeByTab[tab]} replace />;
  return <CollectionHub />;
}

function NotFoundPage() {
  const { navigateToRoute } = useWorkspaceNavigation();
  const { i18n } = useTranslation();
  const isEn = Boolean(i18n.language?.startsWith('en'));
  return (
    <section className="workspace--standalone mx-auto flex min-h-[70dvh] w-full max-w-[720px] items-center justify-center px-4 py-10 text-center">
      <div className="w-full rounded-[28px] border border-white/80 bg-white p-7 shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-[20px] bg-slate-100 text-slate-700 border border-slate-200/60">
          <SearchIcon className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-2xl font-black text-ink">{isEn ? 'Page not found' : '没有找到这个页面'}</h1>
        <p className="mt-2 text-sm font-semibold leading-6 text-ink/52">
          {isEn ? 'This page does not exist or has been removed.' : '页面不存在或已被移除。'}
        </p>
        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          <button type="button" onClick={() => navigateToRoute('/aquarium')} className="h-11 rounded-full bg-slate-900 px-5 text-sm font-black text-white hover:bg-slate-800 shadow-xs cursor-pointer">
            {isEn ? 'Back to My Tank' : '返回我的鱼缸'}
          </button>
          <button type="button" onClick={() => window.dispatchEvent(new Event('aquaguide:open-global-search'))} className="h-11 rounded-full border border-slate-200 bg-white px-5 text-sm font-black text-slate-700 hover:bg-slate-50 shadow-xs cursor-pointer">
            {isEn ? 'Search' : '搜索内容'}
          </button>
        </div>
      </div>
    </section>
  );
}

function EncyclopediaEntry() {
  return <Encyclopedia />;
}

function CompatibilityRedirect() {
  const location = useLocation();
  const search = location.search ? `${location.search}&mode=compatibility` : '?mode=compatibility';
  return <Navigate to={`/encyclopedia${search}`} replace />;
}

function getRouteDepth(pathname: string): number {
  const segments = pathname.split('/').filter(Boolean);
  if (segments.length <= 1) return 1;
  return segments.length;
}

function RouteProgressBar() {
  const { isRoutePending } = useWorkspaceNavigation();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!isRoutePending) {
      setVisible(false);
      return;
    }
    const timer = window.setTimeout(() => setVisible(true), 120);
    return () => window.clearTimeout(timer);
  }, [isRoutePending]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          aria-hidden="true"
          initial={{ scaleX: 0, opacity: 0.9 }}
          animate={{ scaleX: 0.78, opacity: 1 }}
          exit={{ scaleX: 1, opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none fixed inset-x-0 top-0 z-[220] h-[2px] origin-left bg-gradient-to-r from-[#7DD3FC] via-[#0EA5E9] to-[#1E3F4B]"
        />
      )}
    </AnimatePresence>
  );
}

function WorkspaceRoutes() {
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const prevPathRef = useRef(location.pathname);
  const prevDepth = getRouteDepth(prevPathRef.current);
  const nextDepth = getRouteDepth(location.pathname);

  let enterInitial: { opacity: number; x?: number; y?: number } = { opacity: 0 };
  if (prefersReducedMotion) {
    enterInitial = { opacity: 0 };
  } else if (nextDepth > prevDepth) {
    enterInitial = { opacity: 0, x: 10 };
  } else if (nextDepth < prevDepth) {
    enterInitial = { opacity: 0, x: -10 };
  }

  useEffect(() => {
    prevPathRef.current = location.pathname;
  }, [location.pathname]);

  const isPreviewSession = isInteractivePreviewActive();
  const page = (content: ReactNode, name: string) => <RouteErrorBoundary page={name}>{content}</RouteErrorBoundary>;
  return (
    <>
      <RouteProgressBar />
      <DataRecoveryNotice />
      <Suspense fallback={<PageLoading />}>
        <motion.div
          key={location.pathname}
          initial={enterInitial}
          animate={{ opacity: 1, x: 0, y: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.06 : 0.14, ease: [0.22, 1, 0.36, 1] }}
          className="min-h-full w-full"
        >
          <Routes location={location}>
          <Route path="/" element={<Navigate to={shouldStartOnboarding() ? '/welcome' : '/aquarium'} replace />} />
          <Route path="/login" element={<Navigate to="/aquarium" replace />} />
          <Route path="/encyclopedia" element={page(<EncyclopediaEntry />, 'encyclopedia')} />
          <Route path="/explore" element={page(<ExplorePage />, 'explore')} />
          <Route path="/compatibility" element={<CompatibilityRedirect />} />
          <Route path="/identify" element={<Navigate to="/encyclopedia" replace />} />
          <Route path="/search" element={<Navigate to="/encyclopedia" replace />} />
          <Route path="/settings" element={page(<SettingsPage />, 'settings')} />
          <Route path="/welcome" element={page(<WelcomePage />, 'welcome')} />
          <Route path="/care" element={page(<CareEncyclopedia />, 'care')} />
          <Route path="/_preview/care-concepts" element={<CareGuidePreviewShowcase />} />
          <Route path="/care/:topicId" element={page(<CareEncyclopedia />, 'care-topic-en')} />
          <Route path="/zh/care/:topicId" element={page(<CareEncyclopedia />, 'care-topic-zh')} />
          <Route path="/collection" element={page(<CollectionEntry />, 'collection')} />
          <Route path="/collection/history" element={page(<CollectionHistory />, 'collection-history')} />
          <Route path="/collection/history/species/:speciesId" element={page(<CollectionSpeciesHistory />, 'collection-species-history')} />
          <Route path="/collection/wishlist" element={<Navigate to="/collection" replace />} />
          <Route path="/collection/care" element={page(<Collection module="care" />, 'collection-care')} />
          <Route path="/collection/memorial/:recordId" element={page(<MemorialDetail />, 'collection-memorial-detail')} />
          <Route path="/collection/memorial" element={page(<Collection module="memorial" />, 'collection-memorial')} />
          <Route path="/collection/achievements" element={<Navigate to="/collection" replace />} />
          <Route path="/wishlist" element={<Navigate to="/collection" replace />} />
          <Route path="/care-favorites" element={<Navigate to="/collection/care" replace />} />
          <Route path="/aquarium" element={!isPreviewSession && shouldStartOnboarding() ? <Navigate to="/welcome" replace /> : page(<AquariumManager />, 'aquarium')} />
          <Route path="/admin/content" element={page(<AdminHub />, 'admin-hub')} />
          <Route path="/admin/product-content" element={page(<AdminContent />, 'admin-product-content')} />
          <Route path="/admin/compatibility" element={page(<CompatibilityAdmin />, 'admin-compatibility')} />
          <Route path="/admin/publish-center" element={page(<PublishCenter />, 'admin-publish-center')} />
          <Route path="/admin/seo-pages" element={page(<SeoOperations />, 'admin-seo-operations')} />
            <Route path="*" element={page(<NotFoundPage />, 'not-found')} />
          </Routes>
        </motion.div>
      </Suspense>
    </>
  );
}

function DesktopAppShell({
  style,
}: {
  style: CSSProperties;
}) {
  return (
    <div
      className="aquaguide-app desktop-shell-active flex min-h-[100dvh] flex-col overflow-hidden bg-gradient-to-br from-[#F3F8FA] via-[#E9F2F6] to-[#E2EEF3] text-ink"
      style={style}
      data-layout-mode="desktop"
    >
      <DesktopSidebar />
      <div className="desktop-too-narrow" role="status" aria-live="polite">
        <div className="rounded-[28px] bg-white p-6 text-center shadow-[0_24px_70px_rgba(15,23,42,0.16)]">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-accent">
            <ChevronLeft className="h-5 w-5" />
          </div>
          <div className="text-lg font-black text-ink">当前窗口太窄</div>
          <p className="mt-2 text-sm font-bold leading-6 text-ink/55">
            桌面工作台需要更多横向空间。请放大窗口后继续使用。
          </p>
        </div>
      </div>
      <div className="app-main-shell flex min-h-0 w-full flex-1 flex-col overflow-hidden bg-transparent p-3.5 pl-0">
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[24px] bg-white/92 ring-1 ring-white/95 shadow-[0_18px_48px_-24px_rgba(22,42,51,0.14)]">
          <GlobalBrandHeader variant="desktop" />
          <main className="desktop-workspace-scroll min-h-0 flex-1 overflow-y-auto">
            <div className="desktop-canvas mx-auto w-full">
              <WorkspaceRoutes />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

function MobileAppShell() {
  return (
    <div
      className="aquaguide-app phone-shell-active flex min-h-[100dvh] flex-col overflow-x-clip bg-bg text-ink"
      data-layout-mode="phone"
    >
      <div className="app-main-shell mx-auto flex min-h-0 w-full max-w-xl flex-1 flex-col overflow-x-clip bg-bg">
        <GlobalBrandHeader variant="mobile" />
        <main className="min-h-0 flex-1 overflow-x-clip px-4 pb-[calc(88px+env(safe-area-inset-bottom))] pt-2">
          <div className="mx-auto w-full max-w-full min-w-0 overflow-x-clip">
            <WorkspaceRoutes />
          </div>
        </main>
      </div>
      <BottomNavigation />
    </div>
  );
}
