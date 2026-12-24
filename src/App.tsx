/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Component, Suspense, useEffect, useMemo, useState, type CSSProperties, type ErrorInfo, type ReactNode } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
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
  Plus,
} from 'lucide-react';
import { ToastProvider, useToast } from './components/common/ToastProvider';
import { GlobalSettingsProvider, useGlobalSettings } from './components/common/GlobalSettingsProvider';
import { WorkspaceNavigationProvider, useWorkspaceNavigation } from './components/layout/WorkspaceNavigationProvider';
import { LayoutModeProvider, useLayoutMode } from './components/layout/LayoutModeProvider';
import { DataRecoveryNotice, RouteErrorBoundary } from './components/common/RouteErrorBoundary';
import { lazyWithRecovery } from './lib/lazyWithRecovery';
import { GlobalAquaAssistant } from './components/care/GlobalAquaAssistant';
import { AquaMascotAvatar } from './components/care/AquaMascotAvatar';
import i18n from './i18n';
import { taskRoutes } from './services/navigation/task-routes';
import { activateInteractivePreview, isInteractivePreviewActive, isInteractivePreviewSession } from './services/preview/preview-session.service';
import { BackToTopButton } from './components/common/BackToTopButton';

const loadAquarium = () => import('./pages/Aquarium');
const loadEncyclopedia = () => import('./pages/Encyclopedia');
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
const loadSearch = () => import('./pages/Search');
const loadSettings = () => import('./pages/Settings');
const loadWelcome = () => import('./pages/Welcome');
const loadSharedReport = () => import('./pages/SharedReport');
const loadCarePreview = () => import('./pages/CareGuidePreviewShowcase').then(m => ({ default: m.CareGuidePreviewShowcase }));

const AquariumManager = lazyWithRecovery(loadAquarium, 'aquarium');
const Encyclopedia = lazyWithRecovery(loadEncyclopedia, 'encyclopedia');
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
const SearchPage = lazyWithRecovery(loadSearch, 'search');
const SettingsPage = lazyWithRecovery(loadSettings, 'settings');
const WelcomePage = lazyWithRecovery(loadWelcome, 'welcome');
const SharedReportPage = lazyWithRecovery(loadSharedReport, 'shared-report');
const CareGuidePreviewShowcase = lazyWithRecovery(loadCarePreview, 'care-preview');

const preloadRoute = (path: string) => {
  const loader = path === '/aquarium'
    ? loadAquarium
    : path === '/encyclopedia'
      ? loadEncyclopedia
      : path === '/compatibility'
        ? loadCompatibility
      : path === '/search'
        ? loadSearch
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
  { path: '/aquarium', labelKey: 'nav.aquarium', descriptionKey: 'nav.aquariumDescription', icon: Droplets },
  { path: '/encyclopedia', labelKey: 'nav.encyclopedia', descriptionKey: 'nav.encyclopediaDescription', icon: BookOpen },
  { path: '/care', labelKey: 'nav.care', descriptionKey: 'nav.careDescription', icon: Library },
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
      className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200/80 bg-white/92 pb-[calc(8px+env(safe-area-inset-bottom))] pt-1.5 shadow-[0_-4px_24px_rgba(15,23,42,0.06)] backdrop-blur-2xl transition-all"
    >
      <div className="mx-auto grid w-full max-w-xl grid-cols-4 gap-1 px-4">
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
              onFocus={() => preloadRoute(item.path)}
              className={cn(
                "group relative flex flex-col items-center justify-center py-0.5 rounded-2xl transition-all duration-200 cursor-pointer select-none active:scale-95 focus-visible:outline-none",
                isActive ? "text-[#1E3F4B]" : "text-slate-400 hover:text-slate-600"
              )}
            >
              {/* 高阶动效微胶囊 (Active Pill Capsule - 风格三深湖青) */}
              <div
                className={cn(
                  "relative flex h-7.5 w-12 items-center justify-center rounded-full transition-all duration-200",
                  isActive
                    ? "bg-[#1E3F4B] text-white shadow-xs"
                    : "bg-transparent text-slate-400 group-hover:bg-slate-100/60 group-hover:text-slate-600"
                )}
              >
                <Icon
                  className={cn(
                    "h-5 w-5 transition-transform duration-200",
                    isActive
                      ? "stroke-[2.1] scale-105 text-white"
                      : "stroke-[1.7] text-slate-400 group-hover:text-slate-600"
                  )}
                />
              </div>

              {/* 标签文字：字号统一、字重明确、呼吸感对齐 */}
              <span
                className={cn(
                  "mt-0.5 text-[10.5px] leading-tight tracking-tight transition-colors duration-200",
                  isActive
                    ? "font-extrabold text-[#1E3F4B]"
                    : "font-semibold text-slate-400 group-hover:text-slate-600"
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

function DesktopSidebar({
  collapsed,
  onToggleCollapsed,
  autoCollapsed = false,
}: {
  collapsed: boolean;
  onToggleCollapsed: () => void;
  autoCollapsed?: boolean;
}) {
  const location = useLocation();
  const { navigateToRoute, navigateToView } = useWorkspaceNavigation();
  const { t } = useTranslation();
  const { isOpen: globalSettingsOpen, openSettings } = useGlobalSettings();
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
  const isSubMenuPathActive = (target: string) => {
    const [targetPathname, targetQuery = ''] = target.split('?');
    if (location.pathname === '/compatibility' && (target.includes('compatibility') || target === '/compatibility')) {
      return true;
    }
    if (location.pathname !== targetPathname) return false;
    const currentMode = new URLSearchParams(location.search).get('mode');
    if (targetQuery.includes('mode=browse') && (!currentMode || currentMode === 'browse')) {
      return true;
    }
    if (targetQuery.includes('mode=compatibility') && currentMode === 'compatibility') {
      return true;
    }
    const required = new URLSearchParams(targetQuery);
    const current = new URLSearchParams(location.search);
    return Array.from(required.entries()).every(([key, value]) => current.get(key) === value);
  };

  const handlePrimaryNav = (path: string) => {
    navigateToRoute(path);
  };

  const handleSubNav = (item: { id: string; labelKey: string; descriptionKey: string; path?: string; hash?: string }) => {
    if (item.path) navigateToRoute(item.path);
    else if (item.hash && activePath) navigateToView(activePath, item.hash);
  };

  return (
    <aside
      aria-label="AquaGuide 桌面导航"
      className={cn(
        'desktop-sidebar fixed inset-y-0 left-0 z-50 hidden border-r border-white/80 bg-white/80 shadow-[10px_0_30px_rgba(30,63,75,0.04)] backdrop-blur-xl md:flex',
        collapsed ? 'w-[76px]' : 'w-[280px]'
      )}
    >
      <div className="flex min-h-0 w-full flex-col">
        <div className={cn('flex shrink-0 items-center gap-3 px-4 pb-5 pt-5', collapsed && 'justify-center px-2')}>
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[16px] bg-[#1E3F4B] text-white shadow-[0_10px_24px_rgba(30,63,75,0.22)]">
            <Droplets className="h-6 w-6" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <div className="text-[19px] font-black leading-tight text-ink">AquaGuide</div>
              <div className="mt-0.5 text-[12px] font-bold text-ink/42">{t('nav.assistant')}</div>
            </div>
          )}
        </div>

        {!autoCollapsed && (
          <button
            type="button"
            onClick={onToggleCollapsed}
            className="absolute -right-[22px] top-6 flex h-11 w-11 items-center justify-center rounded-full border border-white bg-white text-ink/50 shadow-[0_8px_24px_rgba(15,23,42,0.12)] transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            aria-label={collapsed ? t('nav.expand') : t('nav.collapse')}
          >
            <ChevronLeft className={cn('h-4 w-4 transition-transform', collapsed && 'rotate-180')} />
          </button>
        )}

        <nav className="app-scrollbar-hidden min-h-0 flex-1 overflow-y-auto px-3 pb-4">
          <div className="grid gap-2">
            {navItems.map((item) => {
              const isActive = activePath === item.path;
              const Icon = item.icon;
              const subItems = desktopSubMenus[item.path] || [];
              return (
                <div key={item.path} className="flex flex-col">
                  <button
                    type="button"
                    onClick={() => handlePrimaryNav(item.path)}
                    onMouseEnter={() => preloadRoute(item.path)}
                    onFocus={() => preloadRoute(item.path)}
                    title={collapsed ? t(item.labelKey) : undefined}
                    className={cn(
                      'flex min-h-[56px] w-full items-center gap-3 rounded-[20px] px-3 text-left transition-colors',
                      collapsed && 'justify-center px-2',
                      isActive
                        ? 'bg-[#1E3F4B] text-white shadow-xs'
                        : 'text-slate-600 hover:bg-white hover:text-slate-900'
                    )}
                  >
                    <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-[15px]', isActive ? 'bg-white/15 text-white' : 'bg-white text-slate-500 shadow-2xs')}>
                      <Icon className="h-5 w-5" />
                    </span>
                    {!collapsed && (
                      <span className="min-w-0">
                        <span className="block truncate text-[15px] font-black leading-tight">{t(item.labelKey)}</span>
                        <span className={cn('mt-1 block truncate text-[10px] font-bold leading-tight', isActive ? 'text-white/65' : 'text-slate-400')}>
                          {t(item.descriptionKey)}
                        </span>
                      </span>
                    )}
                  </button>

                  {/* 对应模块下直接展开子项 (仅图鉴拥有浏览与混养二级功能) */}
                  {isActive && !collapsed && subItems.length > 0 && (
                    <div className="ml-5 my-1.5 flex flex-col gap-1 border-l-2 border-slate-300 pl-2.5">
                      {subItems.map((subItem) => {
                        const SubIcon = subItem.icon;
                        const isSubActive = subItem.path ? isSubMenuPathActive(subItem.path) : location.hash === subItem.hash;
                        return (
                          <button
                            key={subItem.id}
                            type="button"
                            onClick={() => handleSubNav(subItem)}
                            className={cn(
                              'flex min-h-[44px] items-center gap-2.5 rounded-[14px] px-2.5 py-1.5 text-left transition-all',
                              isSubActive
                                ? 'bg-slate-800 text-white font-bold shadow-xs'
                                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-medium'
                            )}
                          >
                            <span className={cn('flex h-7 w-7 shrink-0 items-center justify-center rounded-[10px]', isSubActive ? 'bg-white/20 text-white' : 'bg-white text-slate-700 shadow-2xs')}>
                              <SubIcon className="h-3.5 w-3.5" />
                            </span>
                            <span className="min-w-0">
                              <span className="block truncate text-[12.5px] leading-tight">{t(subItem.labelKey)}</span>
                              <span className={cn('block truncate text-[9.5px] leading-tight mt-0.5', isSubActive ? 'text-white/70' : 'text-slate-400')}>
                                {t(subItem.descriptionKey)}
                              </span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </nav>

        <div className={cn('shrink-0 border-t border-ink/6 py-3', collapsed ? 'px-2.5' : 'px-3.5')}>
          <button
            type="button"
            onClick={openSettings}
            aria-expanded={globalSettingsOpen}
            title={collapsed ? t('common.settings') : undefined}
            aria-label={t('common.settings')}
            className={cn(
              'flex min-h-11 w-full items-center gap-3 rounded-[18px] px-3 text-left transition-all',
              collapsed && 'justify-center px-0',
              globalSettingsOpen
                ? 'bg-slate-900 text-white shadow-xs font-bold'
                : 'text-slate-600 hover:bg-white hover:text-slate-900 font-medium'
            )}
          >
            <span className={cn(
              'flex h-9 w-9 shrink-0 items-center justify-center rounded-[13px]',
              globalSettingsOpen ? 'bg-white/20 text-white' : 'bg-white text-slate-500 shadow-2xs'
            )}>
              <Settings className="h-4.5 w-4.5" />
            </span>
            {!collapsed && <span className="text-[13.5px] font-bold">{t('common.settings')}</span>}
          </button>
          {!collapsed && (
            <div className="mt-2.5 flex items-center justify-between px-2.5 text-[11px] font-medium text-ink/40">
              <span className="flex items-center gap-1.5" title="数据实时保存在本地浏览器">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                <span>本地数据已就绪</span>
              </span>
              <span className="text-[10px] font-semibold text-ink/30 tabular-nums">v1.0</span>
            </div>
          )}
        </div>
      </div>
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
                <AppShell />
                <GlobalAquaAssistant />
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

  const effectiveSidebarCollapsed = isNarrowDesktop || isDesktopSidebarCollapsed || isDetailDrawerActive;
  const desktopShellStyle = useMemo(() => ({
    '--desktop-sidebar-width': effectiveSidebarCollapsed ? '76px' : '280px',
  }) as CSSProperties, [effectiveSidebarCollapsed]);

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
    return (
      <Suspense fallback={<PageLoading />}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Suspense>
    );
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
      <DesktopAppShell
        collapsed={effectiveSidebarCollapsed}
        autoCollapsed={isNarrowDesktop}
        onToggleCollapsed={toggleDesktopSidebar}
        style={desktopShellStyle}
      />
    </>
  );
}

function CollectionEntry() {
  const location = useLocation();
  const tab = new URLSearchParams(location.search).get('tab');
  const routeByTab: Record<string, string> = {
    wishlist: '/collection/wishlist',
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
          <button type="button" onClick={() => navigateToRoute('/search')} className="h-11 rounded-full border border-slate-200 bg-white px-5 text-sm font-black text-slate-700 hover:bg-slate-50 shadow-xs cursor-pointer">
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

function WorkspaceRoutes() {
  const isPreviewSession = isInteractivePreviewActive();
  const page = (content: ReactNode, name: string) => <RouteErrorBoundary page={name}>{content}</RouteErrorBoundary>;
  return (
    <>
      <DataRecoveryNotice />
      <Suspense fallback={<PageLoading />}>
        <Routes>
          <Route path="/" element={<Navigate to={shouldStartOnboarding() ? '/welcome' : '/aquarium'} replace />} />
          <Route path="/login" element={page(<Login />, 'login')} />
          <Route path="/encyclopedia" element={page(<EncyclopediaEntry />, 'encyclopedia')} />
          <Route path="/compatibility" element={<CompatibilityRedirect />} />
          <Route path="/identify" element={<Navigate to="/encyclopedia" replace />} />
          <Route path="/search" element={page(<SearchPage />, 'search')} />
          <Route path="/settings" element={page(<SettingsPage />, 'settings')} />
          <Route path="/welcome" element={page(<WelcomePage />, 'welcome')} />
          <Route path="/care" element={page(<CareEncyclopedia />, 'care')} />
          <Route path="/_preview/care-concepts" element={<CareGuidePreviewShowcase />} />
          <Route path="/care/:topicId" element={page(<CareEncyclopedia />, 'care-topic-en')} />
          <Route path="/zh/care/:topicId" element={page(<CareEncyclopedia />, 'care-topic-zh')} />
          <Route path="/collection" element={page(<CollectionEntry />, 'collection')} />
          <Route path="/collection/history" element={page(<CollectionHistory />, 'collection-history')} />
          <Route path="/collection/history/species/:speciesId" element={page(<CollectionSpeciesHistory />, 'collection-species-history')} />
          <Route path="/collection/wishlist" element={page(<Collection module="wishlist" />, 'collection-wishlist')} />
          <Route path="/collection/care" element={page(<Collection module="care" />, 'collection-care')} />
          <Route path="/collection/memorial/:recordId" element={page(<MemorialDetail />, 'collection-memorial-detail')} />
          <Route path="/collection/memorial" element={page(<Collection module="memorial" />, 'collection-memorial')} />
          <Route path="/collection/achievements" element={page(<Collection module="achievements" />, 'collection-achievements')} />
          <Route path="/wishlist" element={<Navigate to="/collection/wishlist" replace />} />
          <Route path="/care-favorites" element={<Navigate to="/collection/care" replace />} />
          <Route path="/aquarium" element={!isPreviewSession && shouldStartOnboarding() ? <Navigate to="/welcome" replace /> : page(<AquariumManager />, 'aquarium')} />
          <Route path="/admin/content" element={page(<AdminHub />, 'admin-hub')} />
          <Route path="/admin/product-content" element={page(<AdminContent />, 'admin-product-content')} />
          <Route path="/admin/compatibility" element={page(<CompatibilityAdmin />, 'admin-compatibility')} />
          <Route path="/admin/publish-center" element={page(<PublishCenter />, 'admin-publish-center')} />
          <Route path="/admin/seo-pages" element={page(<SeoOperations />, 'admin-seo-operations')} />
          <Route path="*" element={page(<NotFoundPage />, 'not-found')} />
        </Routes>
      </Suspense>
    </>
  );
}

function PreviewMetadataBadge() {
  const localDev = import.meta.env.DEV &&
    typeof window !== 'undefined' &&
    ['127.0.0.1', 'localhost'].includes(window.location.hostname);
  const [localRevision, setLocalRevision] = useState<string | null>(null);
  const [hasNewCode, setHasNewCode] = useState(false);

  useEffect(() => {
    if (!localDev) return;
    let disposed = false;
    let firstRevision: string | null = null;
    const checkRevision = async () => {
      try {
        const response = await fetch('/__aqua_local_preview_version', { cache: 'no-store' });
        if (!response.ok || response.headers.get('content-type')?.includes('text/html')) return;
        const data = await response.json() as {kind?: string;revision?: string};
        if (disposed || data.kind !== 'local-worktree' || !/^[a-f0-9]{12}$/.test(data.revision ?? '')) return;
        if (firstRevision === null) {
          firstRevision = data.revision!;
          setLocalRevision(data.revision!);
        } else if (data.revision !== firstRevision) {
          setHasNewCode(true);
        }
      } catch {
        // Version indicator is optional; never interrupt the actual aquarium task.
      }
    };
    const onFocus = () => { void checkRevision(); };
    const onVisibility = () => { if (!document.hidden) void checkRevision(); };
    void checkRevision();
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);
    const interval = window.setInterval(onFocus, 30000);
    return () => {
      disposed = true;
      window.clearInterval(interval);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [localDev]);

  if (!localDev && !isInteractivePreviewSession()) return null;
  if (localDev && !hasNewCode) return null;
  return (
    <div className="pointer-events-none fixed bottom-20 left-3 z-[45] flex max-w-[min(86vw,420px)] items-center gap-2 rounded-full border border-slate-200/90 bg-white/95 px-3 py-1.5 text-[10px] font-semibold text-slate-700 shadow-sm backdrop-blur-md md:bottom-4 md:left-4" data-preview-metadata>
      {localDev ? (
        <>
          <span data-preview-worktree-revision>
            本地预览 · 代码 {localRevision ?? '检测中'} · Git {__AQUAGUIDE_PREVIEW_METADATA__.sha.slice(0,8)}
          </span>
          {hasNewCode && <span data-preview-stale-notice className="font-bold text-amber-700">源码已更新</span>}
          <button type="button" data-action-id="preview.reload-latest" onClick={() => window.location.reload()}
            className="pointer-events-auto rounded-md border border-slate-300 bg-white px-2 py-1 font-bold text-slate-900 hover:bg-slate-50">
            {hasNewCode ? '刷新查看新版' : '重新加载'}
          </button>
        </>
      ) : (
        <span>{__AQUAGUIDE_PREVIEW_METADATA__.branch} · {__AQUAGUIDE_PREVIEW_METADATA__.sha.slice(0,8)} · {__AQUAGUIDE_PREVIEW_METADATA__.builtAt}</span>
      )}
    </div>
  );
}

function DesktopAppShell({
  collapsed,
  autoCollapsed,
  onToggleCollapsed,
  style,
}: {
  collapsed: boolean;
  autoCollapsed: boolean;
  onToggleCollapsed: () => void;
  style: CSSProperties;
}) {
  return (
    <div
      className="aquaguide-app desktop-shell-active flex min-h-[100dvh] flex-col overflow-hidden bg-gradient-to-b from-[#F0F6F8] via-[#E3EDF1] to-[#D8E6EC] text-ink"
      style={style}
      data-layout-mode="desktop"
    >
      <PreviewMetadataBadge />
      <DesktopSidebar collapsed={collapsed} autoCollapsed={autoCollapsed} onToggleCollapsed={onToggleCollapsed} />
      <div className="desktop-too-narrow" role="status" aria-live="polite">
        <div className="rounded-[28px] bg-white p-6 text-center shadow-[0_24px_70px_rgba(15,23,42,0.16)]">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-accent">
            <ChevronLeft className="h-5 w-5" />
          </div>
          <div className="text-lg font-black text-ink">当前窗口太窄</div>
          <p className="mt-2 text-sm font-bold leading-6 text-ink/55">
            桌面工作台需要更多横向空间。请放大窗口，或收起左侧栏后继续使用。
          </p>
        </div>
      </div>
      <div className="app-main-shell flex min-h-0 w-full flex-1 flex-col overflow-hidden bg-transparent">
        <main className="desktop-workspace-scroll min-h-0 flex-1 overflow-y-auto">
          <div className="desktop-canvas mx-auto w-full">
            <WorkspaceRoutes />
          </div>
        </main>
      </div>
      <BackToTopButton />
    </div>
  );
}

function MobileAppShell() {
  return (
    <div
      className="aquaguide-app phone-shell-active flex min-h-[100dvh] flex-col overflow-x-clip bg-bg text-ink"
      data-layout-mode="phone"
    >
      <PreviewMetadataBadge />
      <div className="app-main-shell mx-auto flex min-h-0 w-full max-w-xl flex-1 flex-col overflow-x-clip bg-bg">
        <main className="min-h-0 flex-1 overflow-x-clip px-4 pb-[calc(88px+env(safe-area-inset-bottom))] pt-1">
          <div className="mx-auto w-full max-w-full min-w-0 overflow-x-clip">
            <WorkspaceRoutes />
          </div>
        </main>
      </div>
      <BackToTopButton />
      <BottomNavigation />
    </div>
  );
}
