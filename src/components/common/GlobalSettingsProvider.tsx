import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';
import { Check, ChevronLeft, ChevronRight, Languages, MessageSquareText, RotateCcw, Type } from 'lucide-react';
import { ResponsiveSideDrawer } from './ResponsiveSideDrawer';
import SettingsPage from '../../pages/Settings';
import { setLocale, type SupportedLocale } from '../../i18n';
import { restartOnboarding } from '../../services/onboarding/onboarding.service';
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
  // Do NOT scale root font-size (%): in Tailwind it inflates all rem paddings,
  // gaps, heights, and rounded corners, squeezing images & cards smaller on mobile.
  // Font-only scaling is handled cleanly via data-font-scale rules in index.css.
  root.style.fontSize = '';
};

const GlobalSettingsContext = createContext<GlobalSettingsContextValue | null>(null);

export function GlobalSettingsProvider({ children }: { children: ReactNode }) {
  const { i18n } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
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

  const openSettings = useCallback(() => {
    setSettingsView('general');
    setIsOpen(true);
  }, []);
  const completeClose = useCallback(() => {
    setIsOpen(false);
    setSettingsView('general');
  }, []);
  const registerDrawerClose = useCallback((request: ((action: () => void) => void) | null) => {
    closeGuardRef.current = request;
  }, []);
  const requestAction = useCallback(
    (action: () => void) => {
      if (settingsView === 'more' && closeGuardRef.current) closeGuardRef.current(action);
      else action();
    },
    [settingsView],
  );
  const closeSettings = useCallback(() => requestAction(completeClose), [requestAction, completeClose]);
  useEffect(() => {
    completeClose();
  }, [location.pathname, completeClose]);
  const setFontScale = useCallback((scale: GlobalFontScale) => setFontScaleState(scale), []);
  const setFontStyle = useCallback((style: GlobalFontStyle) => setFontStyleState(style), []);

  const value = useMemo(
    () => ({ isOpen, openSettings, closeSettings, fontScale, setFontScale, fontStyle, setFontStyle }),
    [isOpen, openSettings, closeSettings, fontScale, setFontScale, fontStyle, setFontStyle],
  );

  const scaleLabel =
    fontScale === 'xlarge'
      ? (isEn ? 'XL' : '超大')
      : fontScale === 'large'
        ? (isEn ? 'Large' : '大号')
        : (isEn ? 'Standard' : '标准');
  const styleLabel =
    fontStyle === 'serif'
      ? (isEn ? 'Serif' : '衬线体')
      : (isEn ? 'Sans' : '无衬线');

  const previewTitleClass = 'text-[17px]';
  const previewDescClass = 'text-[12.5px]';

  return (
    <GlobalSettingsContext.Provider value={value}>
      {children}
      <ResponsiveSideDrawer
        isOpen={isOpen}
        onClose={closeSettings}
        title={settingsView === 'more' ? (isEn ? 'Feedback' : '意见反馈') : (isEn ? 'Settings' : '设置')}
        subtitle={settingsView === 'more' ? undefined : (isEn ? 'Language, typography & preferences' : '语言、字体与显示偏好')}
      >
        {settingsView === 'more' ? (
          <div className="space-y-3 pb-4">
            <button
              type="button"
              onClick={() => requestAction(() => setSettingsView('general'))}
              className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-full px-2.5 text-[12.5px] font-semibold text-[#4A6570] transition hover:bg-[#0F2C36]/[0.05] hover:text-[#0F2C36]"
            >
              <ChevronLeft className="h-4 w-4" />
              {isEn ? 'Back to settings' : '返回设置'}
            </button>
            <SettingsPage embedded registerDrawerClose={registerDrawerClose} />
          </div>
        ) : (
          <div className="space-y-5 pb-6 pt-1 text-[#0F2C36]">
            {/* Unmistakable Typography Specimen Preview Frame */}
            <div className="relative overflow-hidden rounded-[20px] border-[1.5px] border-dashed border-[#0C7489]/25 bg-[#F2F7F8]/75 px-4 py-3.5">
              <span
                aria-hidden="true"
                className="pointer-events-none select-none absolute -bottom-3 right-3 text-[64px] font-semibold leading-none tracking-tight text-[#0C7489]/[0.07]"
                style={
                  fontStyle === 'serif'
                    ? { fontFamily: '"Songti SC", "Noto Serif SC", "STSong", Georgia, serif' }
                    : undefined
                }
              >
                Aa
              </span>
              <div className="relative mb-2 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold tracking-wide text-[#0C7489]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#0C7489]" />
                  {isEn ? 'Font & Size Preview' : '字体与字号示例'}
                </span>
                <span className="rounded-full bg-white/85 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#4A6570] tabular-nums ring-1 ring-[#0F2C36]/[0.06]">
                  {scaleLabel} · {styleLabel}
                </span>
              </div>
              <div
                className="relative"
                style={
                  fontStyle === 'serif'
                    ? { fontFamily: '"Songti SC", "Noto Serif SC", "STSong", Georgia, serif' }
                    : undefined
                }
              >
                <p className={cn('font-bold leading-snug tracking-tight text-[#0F2C36] transition-all', previewTitleClass)}>
                  {isEn ? 'Clear water, calm fish' : '水质清澈，鱼群悠游'}
                </p>
                <p className={cn('mt-1 max-w-[88%] leading-relaxed text-[#4A6570] transition-all', previewDescClass)}>
                  {isEn
                    ? 'Toggle language, size, or font below to see how reading text updates.'
                    : '调整下方语言、字号或字体，这里会实时同步变化。'}
                </p>
              </div>
            </div>

            {/* Preferences Group */}
            <div className="space-y-2">
              <div className="px-1.5 text-[11px] font-bold tracking-wider text-[#7F96A0]">
                {isEn ? 'PREFERENCES' : '偏好设置'}
              </div>
              <div className="overflow-hidden rounded-[20px] bg-white shadow-[0_1px_2px_rgba(15,44,54,0.03),0_10px_28px_-16px_rgba(15,44,54,0.12)] divide-y divide-[#0F2C36]/[0.06]">
                {/* Language */}
                <div className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[#ECF5F7] text-[#0C7489]">
                      <Languages className="h-4 w-4" />
                    </span>
                    <span className="text-[13.5px] font-semibold text-[#0F2C36]">
                      {isEn ? 'Language' : '界面语言'}
                    </span>
                  </div>
                  <div className="inline-flex shrink-0 rounded-[11px] bg-[#0F2C36]/[0.055] p-[3px] gap-0.5">
                    {([
                      { id: 'zh-CN', label: '中文' },
                      { id: 'en', label: 'EN' },
                    ] as const).map(opt => {
                      const active = currentLocale === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => void setLocale(opt.id)}
                          className={cn(
                            'cursor-pointer rounded-[8px] px-3 py-1.5 text-[12px] font-semibold transition-all',
                            active
                              ? 'bg-white text-[#0F2C36] shadow-[0_2px_6px_rgba(15,44,54,0.10)]'
                              : 'text-[#526B75] hover:text-[#0F2C36]',
                          )}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Font Size */}
                <div className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[#EFF3F5] text-[#4A6570]">
                      <Type className="h-4 w-4" />
                    </span>
                    <span className="text-[13.5px] font-semibold text-[#0F2C36]">
                      {isEn ? 'Text size' : '字体大小'}
                    </span>
                  </div>
                  <div className="inline-flex shrink-0 rounded-[11px] bg-[#0F2C36]/[0.055] p-[3px] gap-0.5">
                    {([
                      { id: 'standard', label: isEn ? 'Std' : '标准' },
                      { id: 'large', label: isEn ? 'Lg' : '大号' },
                      { id: 'xlarge', label: isEn ? 'XL' : '超大' },
                    ] as const).map(opt => {
                      const active = fontScale === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setFontScale(opt.id)}
                          className={cn(
                            'cursor-pointer rounded-[8px] px-2.5 py-1.5 text-[12px] font-semibold transition-all',
                            active
                              ? 'bg-white text-[#0F2C36] shadow-[0_2px_6px_rgba(15,44,54,0.10)]'
                              : 'text-[#526B75] hover:text-[#0F2C36]',
                          )}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Typography Cards */}
            <div className="space-y-2">
              <div className="px-1.5 text-[11px] font-bold tracking-wider text-[#7F96A0]">
                {isEn ? 'TYPOGRAPHY' : '字体风格'}
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {([
                  { id: 'sans', label: isEn ? 'Modern Sans' : '无衬线', desc: isEn ? 'Crisp & clean' : '现代 · 清晰利落' },
                  { id: 'serif', label: isEn ? 'Editorial Serif' : '衬线体', desc: isEn ? 'Warm & classic' : '典雅 · 书卷耐读' },
                ] as const).map(opt => {
                  const active = fontStyle === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setFontStyle(opt.id)}
                      style={
                        opt.id === 'serif'
                          ? { fontFamily: '"Songti SC", "Noto Serif SC", "STSong", Georgia, serif' }
                          : undefined
                      }
                      className={cn(
                        'relative flex cursor-pointer flex-col items-start rounded-[20px] p-3.5 text-left transition-all active:scale-[0.98]',
                        active
                          ? 'bg-gradient-to-br from-white to-[#F1F9FA] shadow-[0_0_0_2px_#0C7489,0_12px_24px_-14px_rgba(12,116,137,0.28)]'
                          : 'bg-white shadow-[0_1px_2px_rgba(15,44,54,0.03),0_10px_28px_-16px_rgba(15,44,54,0.12)] hover:bg-[#FAFDFD]',
                      )}
                    >
                      <span
                        className={cn(
                          'absolute right-3 top-3 flex h-[18px] w-[18px] items-center justify-center rounded-full bg-[#0C7489] text-white transition-all',
                          active ? 'scale-100 opacity-100' : 'scale-75 opacity-0',
                        )}
                      >
                        <Check className="h-2.5 w-2.5" strokeWidth={3.2} />
                      </span>
                      <span
                        className={cn(
                          'mb-2 text-[26px] font-semibold leading-none tracking-tight',
                          active ? 'text-[#0C7489]' : 'text-[#0F2C36]',
                        )}
                      >
                        Aa
                      </span>
                      <span className="text-[13px] font-bold text-[#0F2C36]">{opt.label}</span>
                      <span className="mt-0.5 text-[11px] text-[#7F96A0]">{opt.desc}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* More Group (Real existing actions only: Replay Onboarding + Feedback) */}
            <div className="space-y-2">
              <div className="px-1.5 text-[11px] font-bold tracking-wider text-[#7F96A0]">
                {isEn ? 'MORE' : '更多'}
              </div>
              <div className="overflow-hidden rounded-[20px] bg-white shadow-[0_1px_2px_rgba(15,44,54,0.03),0_10px_28px_-16px_rgba(15,44,54,0.12)] divide-y divide-[#0F2C36]/[0.06]">
                <button
                  type="button"
                  onClick={() => {
                    restartOnboarding();
                    completeClose();
                    navigate('/welcome');
                  }}
                  className="flex w-full cursor-pointer items-center justify-between px-4 py-3.5 text-left transition hover:bg-[#0C7489]/[0.03]"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[#ECF5F7] text-[#0C7489]">
                      <RotateCcw className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-semibold text-[#0F2C36]">
                        {isEn ? 'Replay onboarding' : '重播新手引导'}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#7F96A0]">
                        {isEn ? 'Revisit the first-time guide' : '重新选择首次使用引导'}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[#8FA3AC]" />
                </button>

                <button
                  type="button"
                  onClick={() => setSettingsView('more')}
                  className="flex w-full cursor-pointer items-center justify-between px-4 py-3.5 text-left transition hover:bg-[#0C7489]/[0.03]"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[#ECF5F7] text-[#0C7489]">
                      <MessageSquareText className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-semibold text-[#0F2C36]">
                        {isEn ? 'Feedback' : '意见反馈'}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#7F96A0]">
                        {isEn ? 'Suggestions, bugs or data fixes' : '建议、问题或内容纠错'}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[#8FA3AC]" />
                </button>
              </div>
            </div>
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
