import { createContext, Suspense, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';
import { Check, ChevronLeft, ChevronRight, Languages, MessageSquareText, Settings, Type } from 'lucide-react';
import { ResponsiveSideDrawer } from './ResponsiveSideDrawer';
import { lazyWithRecovery } from '../../lib/lazyWithRecovery';
import { setLocale, type SupportedLocale } from '../../i18n';
import { cn } from '@/lib/utils';

const SettingsPage = lazyWithRecovery(() => import('../../pages/Settings'), 'settings');

export type GlobalFontScale = 'standard' | 'large' | 'xlarge';
export type GlobalFontStyle = 'sans' | 'serif';

type StoredGlobalSettings = {
  fontScale: GlobalFontScale;
  fontStyle: GlobalFontStyle;
};

type GlobalSettingsContextValue = {
  isOpen: boolean;
  openSettings: () => void;
  closeSettings: () => void;
  fontScale: GlobalFontScale;
  setFontScale: (scale: GlobalFontScale) => void;
  fontStyle: GlobalFontStyle;
  setFontStyle: (style: GlobalFontStyle) => void;
};

const STORAGE_KEY = 'aquaguide:global-settings:v1';

const readStoredSettings = (): StoredGlobalSettings => {
  if (typeof window === 'undefined') return { fontScale: 'standard', fontStyle: 'sans' };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { fontScale: 'standard', fontStyle: 'sans' };
    const parsed = JSON.parse(raw) as Partial<StoredGlobalSettings>;
    const fontScale: GlobalFontScale =
      parsed.fontScale === 'large' || parsed.fontScale === 'xlarge' ? parsed.fontScale : 'standard';
    const fontStyle: GlobalFontStyle = parsed.fontStyle === 'serif' ? 'serif' : 'sans';
    return { fontScale, fontStyle };
  } catch {
    return { fontScale: 'standard', fontStyle: 'sans' };
  }
};

const applyGlobalTypography = (fontScale: GlobalFontScale, fontStyle: GlobalFontStyle) => {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.dataset.fontScale = fontScale;
  root.dataset.fontStyle = fontStyle;
  root.style.fontSize = fontScale === 'xlarge' ? '118%' : fontScale === 'large' ? '109%' : '';
};

const GlobalSettingsContext = createContext<GlobalSettingsContextValue | null>(null);

export function GlobalSettingsProvider({ children }: { children: ReactNode }) {
  const { i18n } = useTranslation();
  const location = useLocation();
  const isEn = Boolean(i18n.language?.startsWith('en'));
  const currentLocale: SupportedLocale = isEn ? 'en' : 'zh-CN';

  const [isOpen, setIsOpen] = useState(false);
  const [settingsView, setSettingsView] = useState<'general' | 'more'>('general');
  const closeGuardRef = useRef<((action: () => void) => void) | null>(null);
  const [fontScale, setFontScaleState] = useState<GlobalFontScale>(() => readStoredSettings().fontScale);
  const [fontStyle, setFontStyleState] = useState<GlobalFontStyle>(() => readStoredSettings().fontStyle);

  useEffect(() => {
    applyGlobalTypography(fontScale, fontStyle);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ fontScale, fontStyle }));
    } catch {
      /* ignore storage errors */
    }
  }, [fontScale, fontStyle]);

  const openSettings = useCallback(() => { setSettingsView('general'); setIsOpen(true); }, []);
  const completeClose = useCallback(() => { setIsOpen(false); setSettingsView('general'); }, []);
  const registerDrawerClose = useCallback((request: ((action: () => void) => void) | null) => {
    closeGuardRef.current = request;
  }, []);
  const requestAction = useCallback((action: () => void) => {
    if (settingsView === 'more' && closeGuardRef.current) closeGuardRef.current(action);
    else action();
  }, [settingsView]);
  const closeSettings = useCallback(() => requestAction(completeClose), [requestAction, completeClose]);
  useEffect(() => { completeClose(); }, [location.pathname, completeClose]);
  const setFontScale = useCallback((scale: GlobalFontScale) => setFontScaleState(scale), []);
  const setFontStyle = useCallback((style: GlobalFontStyle) => setFontStyleState(style), []);

  const value = useMemo(
    () => ({ isOpen, openSettings, closeSettings, fontScale, setFontScale, fontStyle, setFontStyle }),
    [isOpen, openSettings, closeSettings, fontScale, setFontScale, fontStyle, setFontStyle],
  );

  return (
    <GlobalSettingsContext.Provider value={value}>
      {children}
      <ResponsiveSideDrawer
        isOpen={isOpen}
        onClose={closeSettings}
        title={settingsView === 'more' ? (isEn ? 'More settings & feedback' : '更多设置与意见反馈') : (isEn ? 'Global Settings' : '系统全局设置')}
        subtitle={settingsView === 'more' ? undefined : (isEn ? 'Language, typography, and app-wide preferences' : '语言、字体与全站显示偏好')}
        icon={<Settings className="h-5 w-5 text-slate-700" />}
      >
        {settingsView === 'more' ? (
          <div className="space-y-3">
            <button type="button" onClick={() => requestAction(() => setSettingsView('general'))}
              className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-2 text-xs font-bold text-slate-700 hover:bg-slate-50">
              <ChevronLeft className="h-4 w-4" /> {isEn ? 'Back to global settings' : '返回全局设置'}
            </button>
            <Suspense fallback={<p role="status" className="px-4 py-8 text-center text-sm text-slate-500">{isEn ? 'Loading settings…' : '正在加载设置…'}</p>}>
              <SettingsPage embedded registerDrawerClose={registerDrawerClose} />
            </Suspense>
          </div>
        ) : (
        <div className="space-y-4 pb-6 text-xs text-slate-600">
          <div className="space-y-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs">
            <div className="flex items-center justify-between text-[13px] font-bold text-slate-800">
              <span className="flex items-center gap-2">
                <Languages className="h-4 w-4 text-[#1E3F4B]" />
                {isEn ? 'Interface Language' : '界面语言'}
              </span>
              <span className="font-normal text-slate-400">{isEn ? 'English' : '简体中文'}</span>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => void setLocale('zh-CN')}
                className={cn(
                  'flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-bold transition-all',
                  currentLocale === 'zh-CN'
                    ? 'border-[#1E3F4B] bg-[#1E3F4B] text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100',
                )}
              >
                简体中文
                {currentLocale === 'zh-CN' && <Check className="h-3.5 w-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => void setLocale('en')}
                className={cn(
                  'flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-bold transition-all',
                  currentLocale === 'en'
                    ? 'border-[#1E3F4B] bg-[#1E3F4B] text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100',
                )}
              >
                English
                {currentLocale === 'en' && <Check className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>

          <div className="space-y-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs">
            <div className="flex items-center justify-between text-[13px] font-bold text-slate-800">
              <span className="flex items-center gap-2">
                <Type className="h-4 w-4 text-[#1E3F4B]" />
                {isEn ? 'Global Font Size' : '全局字体大小'}
              </span>
              <span className="font-normal text-slate-400">
                {fontScale === 'xlarge' ? (isEn ? 'Extra Large' : '超大') : fontScale === 'large' ? (isEn ? 'Large' : '大号') : (isEn ? 'Standard' : '标准')}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {([
                { id: 'standard', label: isEn ? 'Standard' : '标准' },
                { id: 'large', label: isEn ? 'Large' : '大号' },
                { id: 'xlarge', label: isEn ? 'XL' : '超大' },
              ] as const).map(opt => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFontScale(opt.id)}
                  className={cn(
                    'cursor-pointer rounded-xl border py-2 text-center text-xs font-bold transition-all',
                    fontScale === opt.id
                      ? 'border-[#1E3F4B] bg-[#1E3F4B] text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100',
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <p className="rounded-xl bg-slate-50 px-3 py-2 text-[12px] text-slate-600">
              {isEn ? 'Preview: Clear water, calm fish, effortless reading.' : '预览效果：水质清澈、鱼群悠游，全站文字同步缩放。'}
            </p>
          </div>

          <div className="space-y-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs">
            <div className="flex items-center justify-between text-[13px] font-bold text-slate-800">
              <span>{isEn ? 'Global Font Style' : '全局字体风格'}</span>
              <span className="font-normal text-slate-400">
                {fontStyle === 'serif' ? (isEn ? 'Editorial Serif' : '书卷衬线体') : (isEn ? 'Modern Sans' : '现代无衬线')}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {([
                { id: 'sans', label: isEn ? 'Modern Sans' : '现代无衬线', sample: 'Aa 清晰利落' },
                { id: 'serif', label: isEn ? 'Editorial Serif' : '书卷衬线体', sample: 'Aa 典雅耐读' },
              ] as const).map(opt => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFontStyle(opt.id)}
                  className={cn(
                    'flex cursor-pointer flex-col items-start rounded-xl border px-3 py-2.5 text-left transition-all',
                    fontStyle === opt.id
                      ? 'border-[#1E3F4B] bg-[#EFF6F8] text-[#1E3F4B]'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100',
                  )}
                >
                  <span className="text-xs font-bold">{opt.label}</span>
                  <span
                    className="mt-0.5 text-[11px] opacity-75"
                    style={opt.id === 'serif' ? { fontFamily: '"Songti SC", "Noto Serif SC", Georgia, serif' } : undefined}
                  >
                    {opt.sample}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSettingsView('more')}
            className="flex w-full cursor-pointer items-center justify-between rounded-2xl border border-slate-200/90 bg-white p-4 text-left shadow-2xs transition-colors hover:bg-slate-50"
          >
            <div className="flex items-center gap-2.5">
              <MessageSquareText className="h-4 w-4 text-[#1E3F4B]" />
              <div>
                <div className="text-[13px] font-bold text-slate-800">{isEn ? 'More & Feedback' : '更多设置与意见反馈'}</div>
                <div className="text-[11px] text-slate-400">{isEn ? 'Replay onboarding or send feedback' : '重播新手引导、提交使用建议'}</div>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-slate-400" />
          </button>
        </div>
        )}
      </ResponsiveSideDrawer>
    </GlobalSettingsContext.Provider>
  );
}

export function useGlobalSettings() {
  const ctx = useContext(GlobalSettingsContext);
  if (!ctx) {
    throw new Error('useGlobalSettings must be used within GlobalSettingsProvider');
  }
  return ctx;
}
