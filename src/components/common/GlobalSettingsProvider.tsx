import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';
import { Check, ChevronLeft, ChevronRight, Languages, MessageSquareText, Settings, Type } from 'lucide-react';
import { ResponsiveSideDrawer } from './ResponsiveSideDrawer';
import SettingsPage from '../../pages/Settings';
import { setLocale, type SupportedLocale } from '../../i18n';
import { cn } from '@/lib/utils';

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
      >
        {settingsView === 'more' ? (
          <div className="space-y-3">
            <button type="button" onClick={() => requestAction(() => setSettingsView('general'))}
              className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-2 text-xs font-bold text-slate-700 hover:bg-slate-50">
              <ChevronLeft className="h-4 w-4" /> {isEn ? 'Back to global settings' : '返回全局设置'}
            </button>
            <SettingsPage embedded registerDrawerClose={registerDrawerClose} />
          </div>
        ) : (
        <div className="divide-y divide-[#162A33]/[0.06] pb-6 text-xs text-[#415963]">
          {/* Language */}
          <div className="space-y-3 py-4 first:pt-1">
            <div className="flex items-center justify-between text-[13px] font-medium text-[#162A33]">
              <span className="flex items-center gap-2">
                <Languages className="h-4 w-4 text-[#6B828C]" />
                {isEn ? 'Interface Language' : '界面语言'}
              </span>
              <span className="text-[11px] font-normal text-[#8FA3AC]">{isEn ? 'English' : '简体中文'}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => void setLocale('zh-CN')}
                className={cn(
                  'flex cursor-pointer items-center justify-center gap-1.5 rounded-full py-2 text-[12px] font-medium transition-all active:scale-95',
                  currentLocale === 'zh-CN'
                    ? 'bg-[#162A33] text-white'
                    : 'bg-[#F2F7FA] text-[#35505B] hover:bg-[#E6F1F7]',
                )}
              >
                简体中文
                {currentLocale === 'zh-CN' && <Check className="h-3.5 w-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => void setLocale('en')}
                className={cn(
                  'flex cursor-pointer items-center justify-center gap-1.5 rounded-full py-2 text-[12px] font-medium transition-all active:scale-95',
                  currentLocale === 'en'
                    ? 'bg-[#162A33] text-white'
                    : 'bg-[#F2F7FA] text-[#35505B] hover:bg-[#E6F1F7]',
                )}
              >
                English
                {currentLocale === 'en' && <Check className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>

          {/* Font Size */}
          <div className="space-y-3 py-4">
            <div className="flex items-center justify-between text-[13px] font-medium text-[#162A33]">
              <span className="flex items-center gap-2">
                <Type className="h-4 w-4 text-[#6B828C]" />
                {isEn ? 'Global Font Size' : '全局字体大小'}
              </span>
              <span className="text-[11px] font-normal text-[#8FA3AC]">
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
                    'cursor-pointer rounded-full py-2 text-center text-[12px] font-medium transition-all active:scale-95',
                    fontScale === opt.id
                      ? 'bg-[#162A33] text-white'
                      : 'bg-[#F2F7FA] text-[#35505B] hover:bg-[#E6F1F7]',
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <p className="text-[11.5px] leading-relaxed text-[#7B929C]">
              {isEn ? 'Preview: Clear water, calm fish, effortless reading.' : '预览：水质清澈、鱼群悠游，全站文字同步缩放。'}
            </p>
          </div>

          {/* Font Style */}
          <div className="space-y-3 py-4">
            <div className="flex items-center justify-between text-[13px] font-medium text-[#162A33]">
              <span>{isEn ? 'Global Font Style' : '全局字体风格'}</span>
              <span className="text-[11px] font-normal text-[#8FA3AC]">
                {fontStyle === 'serif' ? (isEn ? 'Editorial Serif' : '书卷衬线体') : (isEn ? 'Modern Sans' : '现代无衬线')}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {([
                { id: 'sans', label: isEn ? 'Modern Sans' : '现代无衬线', sample: 'Aa 清晰利落' },
                { id: 'serif', label: isEn ? 'Editorial Serif' : '书卷衬线体', sample: 'Aa 典雅耐读' },
              ] as const).map(opt => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFontStyle(opt.id)}
                  className={cn(
                    'flex cursor-pointer flex-col items-start rounded-2xl px-3.5 py-2.5 text-left transition-all active:scale-95',
                    fontStyle === opt.id
                      ? 'bg-[#EAF3F8] text-[#162A33] ring-1 ring-[#0EA5E9]/40'
                      : 'bg-[#F4F8FA] text-[#415963] hover:bg-[#EAF3F8]/70',
                  )}
                >
                  <span className="text-[12.5px] font-medium">{opt.label}</span>
                  <span
                    className="mt-0.5 text-[11px] text-[#6B828C]"
                    style={opt.id === 'serif' ? { fontFamily: '"Songti SC", "Noto Serif SC", Georgia, serif' } : undefined}
                  >
                    {opt.sample}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* More & Feedback */}
          <button
            type="button"
            onClick={() => setSettingsView('more')}
            className="flex w-full cursor-pointer items-center justify-between py-4 text-left transition-opacity hover:opacity-75"
          >
            <div className="flex items-center gap-2.5">
              <MessageSquareText className="h-4 w-4 text-[#6B828C]" />
              <div>
                <div className="text-[13px] font-medium text-[#162A33]">{isEn ? 'More & Feedback' : '更多设置与意见反馈'}</div>
                <div className="mt-0.5 text-[11px] text-[#8FA3AC]">{isEn ? 'Replay onboarding or send feedback' : '重播新手引导、提交使用建议'}</div>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-[#96AAB3]" />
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
