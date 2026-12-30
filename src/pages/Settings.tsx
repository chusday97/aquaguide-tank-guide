import { useEffect, useRef, useState } from 'react';
import { Check, ChevronRight, Languages, MessageSquareText, RotateCcw, Settings2 } from 'lucide-react';
import { SmartBackButton } from '../components/common/SmartBackButton';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { setLocale, type SupportedLocale } from '../i18n';
import { useWorkspaceNavigation } from '../components/layout/WorkspaceNavigationProvider';
import { restartOnboarding } from '../services/onboarding/onboarding.service';
import { submitFeedback } from '../services/feedback/feedback.service';
import { useLayoutMode } from '../components/layout/LayoutModeProvider';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { useUnsavedChangesGuard } from '../hooks/useUnsavedChangesGuard';

const localeOptions: Array<{ locale: SupportedLocale; label: string }> = [
  { locale: 'zh-CN', label: '简体中文' },
  { locale: 'en', label: 'English' },
];

export default function SettingsPage({
  embedded = false,
  registerDrawerClose,
}: {
  embedded?: boolean;
  registerDrawerClose?: (guard: ((action: () => void) => void) | null) => void;
} = {}) {
  const { t, i18n } = useTranslation();
  const currentLocale: SupportedLocale = i18n.language === 'zh-CN' ? 'zh-CN' : 'en';
  const isEn = currentLocale === 'en';
  const { registerNavigationGuard } = useWorkspaceNavigation();
  const navigate = useNavigate();
  const { isPhoneLayout } = useLayoutMode();
  const [feedbackCategory, setFeedbackCategory] = useState<'suggestion' | 'problem' | 'content' | 'other'>(() => {
    const raw = new URLSearchParams(window.location.search).get('category');
    return raw === 'content' || raw === 'problem' || raw === 'other' ? raw : 'suggestion';
  });
  const [feedbackMessage, setFeedbackMessage] = useState(() => (
    new URLSearchParams(window.location.search).get('prefill') || ''
  ));
  const [feedbackStatus, setFeedbackStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [feedbackError, setFeedbackError] = useState('');
  const feedbackInputRef = useRef<HTMLTextAreaElement | null>(null);
  const hasUnsavedFeedback = feedbackMessage.trim().length > 0;

  const unsavedGuard = useUnsavedChangesGuard({
    enabled: hasUnsavedFeedback,
    registerNavigationGuard,
  });

  useEffect(() => {
    if (!embedded || !registerDrawerClose) return;
    registerDrawerClose(unsavedGuard.requestAction);
    return () => registerDrawerClose(null);
  }, [embedded, registerDrawerClose, unsavedGuard.requestAction]);

  const handleFeedbackSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const message = feedbackMessage.trim();
    if (message.length < 10) {
      setFeedbackStatus('error');
      setFeedbackError(isEn ? 'Please enter at least 10 characters.' : '请至少填写 10 个字。');
      feedbackInputRef.current?.focus();
      return;
    }
    setFeedbackStatus('submitting');
    setFeedbackError('');
    try {
      await submitFeedback({
        category: feedbackCategory,
        message,
        pagePath: window.location.pathname + window.location.search + window.location.hash,
        locale: currentLocale,
        appVersion: import.meta.env.VITE_APP_VERSION || 'local-preview',
        deviceLayout: isPhoneLayout ? 'phone' : 'desktop',
      });
      setFeedbackMessage('');
      setFeedbackStatus('success');
    } catch {
      setFeedbackStatus('error');
      setFeedbackError(
        isEn ? 'Your feedback could not be submitted. Try again later.' : '反馈暂时没有提交成功，请稍后重试。',
      );
    }
  };

  const focusSection = (id: string) => {
    const section = document.getElementById(id);
    if (!section) return;
    section.scrollIntoView({
      block: 'start',
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
    section.focus({ preventScroll: true });
  };

  return (
    <div className={embedded ? 'w-full pb-4' : 'workspace--content page-frame mx-auto w-full max-w-[1180px] pb-24'}>
      {!embedded && (
        <div className="sticky top-[calc(52px+env(safe-area-inset-top))] md:top-0 z-30 -mx-4 px-4 md:mx-0 md:px-1 pt-2 pb-3 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
          <div className="mb-2">
            <SmartBackButton fallbackPath="/aquarium" currentPageTitle={t('settingsPage.title')} />
          </div>
          <header className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px] bg-[#0F2C36] text-white">
              <Settings2 className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <h1 className="font-serif text-[22px] md:text-[25px] font-bold tracking-tight text-[#0F2C36]">
                {t('settingsPage.title')}
              </h1>
            </div>
          </header>
        </div>
      )}

      <div
        data-settings-workspace
        className={embedded ? 'grid min-w-0 gap-4' : 'mt-5 grid min-w-0 gap-5 min-[900px]:grid-cols-[210px_minmax(0,1fr)]'}
      >
        {!embedded && (
          <aside data-settings-navigation className="hidden min-[900px]:block">
            <nav
              aria-label={isEn ? 'Settings sections' : '设置分类'}
              className="sticky top-5 rounded-[20px] bg-white p-2 shadow-[0_1px_2px_rgba(15,44,54,0.03),0_10px_28px_-16px_rgba(15,44,54,0.12)]"
            >
              {[
                { id: 'settings-general', label: isEn ? 'General' : '通用', icon: Languages },
                { id: 'settings-onboarding', label: isEn ? 'Getting started' : '新手引导', icon: RotateCcw },
                { id: 'feedback', label: isEn ? 'Feedback' : '意见反馈', icon: MessageSquareText },
              ].map(item => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => focusSection(item.id)}
                    className="flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-[12px] px-3 text-left text-sm font-semibold text-[#4A6570] transition hover:bg-[#ECF5F7] hover:text-[#0C7489]"
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="min-w-0 flex-1">{item.label}</span>
                    <ChevronRight className="h-4 w-4 text-[#8FA3AC]" />
                  </button>
                );
              })}
            </nav>
          </aside>
        )}

        <div className="grid min-w-0 gap-4">
          {!embedded && (
            <section
              id="settings-general"
              tabIndex={-1}
              className="scroll-mt-6 rounded-[20px] bg-white p-4 shadow-[0_1px_2px_rgba(15,44,54,0.03),0_10px_28px_-16px_rgba(15,44,54,0.12)] sm:p-5"
              aria-labelledby="settings-language-title"
            >
              <div className="grid min-w-0 gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                <div className="min-w-0">
                  <h2 id="settings-language-title" className="text-[15px] font-bold text-[#0F2C36]">
                    {t('common.language')}
                  </h2>
                  <p className="mt-1 text-xs leading-5 text-[#7F96A0]">{t('common.languageHint')}</p>
                </div>
                <div
                  className="inline-grid grid-cols-2 rounded-[12px] bg-[#0F2C36]/[0.055] p-1 gap-0.5"
                  role="radiogroup"
                  aria-label={t('common.language')}
                >
                  {localeOptions.map(option => {
                    const selected = option.locale === currentLocale;
                    return (
                      <button
                        key={option.locale}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => void setLocale(option.locale)}
                        className={`inline-flex min-h-10 min-w-[104px] cursor-pointer items-center justify-center gap-1.5 rounded-[9px] px-3 text-[13px] font-semibold transition-all ${
                          selected
                            ? 'bg-white text-[#0F2C36] shadow-[0_2px_6px_rgba(15,44,54,0.10)]'
                            : 'text-[#526B75] hover:text-[#0F2C36]'
                        }`}
                      >
                        {option.label}
                        {selected && <Check className="h-3.5 w-3.5 text-[#0C7489]" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {!embedded && (
            <section
              id="settings-onboarding"
              tabIndex={-1}
              className="scroll-mt-6 rounded-[20px] bg-white p-4 shadow-[0_1px_2px_rgba(15,44,54,0.03),0_10px_28px_-16px_rgba(15,44,54,0.12)] sm:p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <h2 className="text-[15px] font-bold text-[#0F2C36]">{t('settingsPage.onboardingTitle')}</h2>
                  <p className="mt-1 text-xs leading-5 text-[#7F96A0]">{t('settingsPage.onboardingHint')}</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    unsavedGuard.requestAction(() => {
                      restartOnboarding();
                      navigate('/welcome');
                    })
                  }
                  className="min-h-10 cursor-pointer rounded-full bg-[#ECF5F7] px-4 text-[13px] font-semibold text-[#0C7489] transition hover:bg-[#DFEEF1]"
                >
                  {t('settingsPage.replayOnboarding')}
                </button>
              </div>
            </section>
          )}

          <section
            id="feedback"
            tabIndex={-1}
            className={
              embedded
                ? 'scroll-mt-6 space-y-4'
                : 'scroll-mt-6 rounded-[20px] bg-white p-4 shadow-[0_1px_2px_rgba(15,44,54,0.03),0_10px_28px_-16px_rgba(15,44,54,0.12)] sm:p-5'
            }
            aria-labelledby="settings-feedback-title"
          >
            {!embedded ? (
              <div className="mb-4 flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] bg-[#ECF5F7] text-[#0C7489]">
                  <MessageSquareText className="h-4 w-4" />
                </span>
                <div>
                  <h2 id="settings-feedback-title" className="text-[15px] font-bold text-[#0F2C36]">
                    {isEn ? 'Feedback' : '意见反馈'}
                  </h2>
                  <p className="mt-0.5 text-xs leading-5 text-[#7F96A0]">
                    {isEn
                      ? 'Tell us what is difficult or what you would like us to add.'
                      : '告诉我们哪里难用，或希望增加什么功能。'}
                  </p>
                </div>
              </div>
            ) : (
              <p id="settings-feedback-title" className="px-0.5 text-[13px] leading-relaxed text-[#4A6570]">
                {isEn
                  ? 'Choose a topic and share what feels rough or needs fixing.'
                  : '选一个类型，写下你的想法或发现的数据问题，我们会逐条查看。'}
              </p>
            )}

            <form className="grid gap-4" onSubmit={handleFeedbackSubmit}>
              <fieldset disabled={feedbackStatus === 'submitting'}>
                <legend className="sr-only">{isEn ? 'Feedback type' : '反馈类型'}</legend>
                <div className="flex flex-wrap gap-2">
                  {[
                    ['suggestion', isEn ? 'Suggestion' : '功能建议'],
                    ['problem', isEn ? 'Problem' : '使用问题'],
                    ['content', isEn ? 'Content fix' : '内容纠错'],
                    ['other', isEn ? 'Other' : '其他'],
                  ].map(([value, label]) => {
                    const selected = feedbackCategory === value;
                    return (
                      <label
                        key={value}
                        className={`inline-flex cursor-pointer items-center justify-center rounded-full px-3.5 py-2 text-[12.5px] font-semibold transition-all ${
                          selected
                            ? 'bg-gradient-to-br from-[#10323E] to-[#0C7489] text-white shadow-[0_8px_18px_-8px_rgba(12,116,137,0.5)]'
                            : 'bg-white text-[#4A6570] shadow-[0_2px_8px_-4px_rgba(15,44,54,0.14)] hover:bg-[#F4F9FA]'
                        }`}
                      >
                        <input
                          type="radio"
                          name="feedback-category"
                          value={value}
                          checked={selected}
                          onChange={() => setFeedbackCategory(value as typeof feedbackCategory)}
                          className="sr-only"
                        />
                        {label}
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <div className="rounded-[20px] bg-white p-4 pb-3 shadow-[0_1px_2px_rgba(15,44,54,0.03),0_10px_28px_-16px_rgba(15,44,54,0.12)] transition-shadow focus-within:shadow-[0_0_0_2px_rgba(12,116,137,0.28),0_10px_28px_-16px_rgba(15,44,54,0.12)]">
                <label className="sr-only" htmlFor="feedback-message-input">
                  {isEn ? 'Your feedback' : '你的意见'}
                </label>
                <textarea
                  id="feedback-message-input"
                  ref={feedbackInputRef}
                  value={feedbackMessage}
                  onChange={event => {
                    setFeedbackMessage(event.target.value);
                    if (feedbackStatus !== 'idle') setFeedbackStatus('idle');
                  }}
                  minLength={10}
                  maxLength={2000}
                  rows={5}
                  disabled={feedbackStatus === 'submitting'}
                  placeholder={
                    isEn
                      ? 'For example: Show which species needs adjustment when I open a compatibility result.'
                      : '例如：点击混养结果后，我希望直接看到需要调整哪一种鱼。'
                  }
                  className="min-h-[140px] w-full resize-none bg-transparent text-[13.5px] leading-relaxed text-[#0F2C36] outline-none placeholder:text-[#8FA3AC]"
                />
                <div className="mt-2 flex items-center justify-between border-t border-[#0F2C36]/[0.06] pt-2 text-[11px] text-[#7F96A0]">
                  <span>{isEn ? 'Minimum 10 characters' : '至少填写 10 个字'}</span>
                  <span className="tabular-nums">{feedbackMessage.length} / 2000</span>
                </div>
              </div>

              {feedbackStatus === 'success' && (
                <p
                  role="status"
                  className="rounded-[14px] bg-[#EDF7F3] px-4 py-3 text-[13px] font-semibold text-[#1D7F5F]"
                >
                  {isEn ? 'Feedback submitted. Thank you!' : '反馈已提交，谢谢你的建议。'}
                </p>
              )}
              {feedbackStatus === 'error' && (
                <p
                  role="alert"
                  className="rounded-[14px] bg-[#FDF2F1] px-4 py-3 text-[13px] font-semibold text-[#C84B3E]"
                >
                  {feedbackError}
                </p>
              )}

              <button
                type="submit"
                disabled={feedbackStatus === 'submitting'}
                className="h-11 w-full cursor-pointer rounded-full bg-gradient-to-br from-[#10323E] to-[#0C6578] px-6 text-[13.5px] font-bold text-white shadow-[0_12px_24px_-10px_rgba(12,101,120,0.52)] transition hover:opacity-95 active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-45 sm:w-fit"
              >
                {feedbackStatus === 'submitting'
                  ? (isEn ? 'Submitting…' : '提交中…')
                  : (isEn ? 'Submit feedback' : '提交反馈')}
              </button>
            </form>
          </section>
        </div>
      </div>

      <ConfirmDialog
        open={unsavedGuard.pending}
        title={isEn ? 'Leave without submitting feedback?' : '放弃未提交的反馈？'}
        description={isEn ? 'Your current feedback text will not be submitted.' : '当前填写的反馈不会被提交。'}
        confirmLabel={isEn ? 'Leave' : '离开'}
        cancelLabel={isEn ? 'Keep editing' : '继续编辑'}
        destructive
        onConfirm={unsavedGuard.confirmPending}
        onCancel={unsavedGuard.cancelPending}
      />
    </div>
  );
}
