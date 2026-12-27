import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { X } from 'lucide-react';

export interface AquariumSettingsDialogProps {
  [key: string]: any;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const AquariumSettingsDialog: React.FC<AquariumSettingsDialogProps> = (props) => {
  const {
    isEn,
    isSettingsOpen,
    setIsSettingsOpen,
    settingsForm,
    settingsEstimatedWaterLiters,
    settingsBodyRef,
    settingItems,
    activeSettingsPanel,
    openSettingsPanel,
    renderSettingsPanel,
    handleSaveAquariumSettings,
    isSettingsSaving,
  } = props;

  const prefersReducedMotion = useReducedMotion();
  const items: any[] = Array.isArray(settingItems) ? settingItems : [];
  const currentPanelId = activeSettingsPanel || items[0]?.id || 'size';

  // Lock background page scroll & support Escape to close cleanly
  useEffect(() => {
    if (!isSettingsOpen) return;
    const prevOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setIsSettingsOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [isSettingsOpen, setIsSettingsOpen]);

  if (typeof document === 'undefined') return null;

  const dims = settingsForm?.dimensions;
  const dimText =
    dims?.length && dims?.width && dims?.height
      ? `${dims.length}×${dims.width}×${dims.height}cm`
      : '';
  const summaryParts: string[] = [];
  if (dimText) summaryParts.push(dimText);
  if (settingsEstimatedWaterLiters > 0) summaryParts.push(`约 ${settingsEstimatedWaterLiters}L`);
  if (settingsForm?.targetTemperature) summaryParts.push(`${settingsForm.targetTemperature}°C`);

  return createPortal(
    <AnimatePresence>
      {Boolean(isSettingsOpen) && (
        <div
          className="fixed inset-0 z-[150] flex flex-col justify-end items-center md:justify-center md:p-6"
          data-spatial-settings-hud
        >
          {/* Clickable Backdrop — prevents background dragging & allows 1-tap dismiss */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.08 : 0.2 }}
            onClick={() => setIsSettingsOpen(false)}
            onTouchMove={(e) => {
              if (e.target === e.currentTarget) e.preventDefault();
            }}
            className="absolute inset-0 bg-[#162A33]/26 backdrop-blur-[4px] touch-none cursor-pointer"
            aria-hidden="true"
          />

          {/* Unified Fixed-Height Organic Sheet (Mobile 76dvh bottom sheet / Desktop 540px centered modal) */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={isEn ? 'Tank Settings' : '鱼缸设置'}
            initial={prefersReducedMotion ? { opacity: 0 } : { y: 28, opacity: 0, scale: 0.98 }}
            animate={prefersReducedMotion ? { opacity: 1 } : { y: 0, opacity: 1, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { y: 20, opacity: 0, scale: 0.98 }}
            transition={{ duration: prefersReducedMotion ? 0.1 : 0.24, ease: EASE_OUT_EXPO }}
            className="relative z-10 flex h-[76dvh] md:h-[540px] w-full md:w-[min(560px,calc(100vw-48px))] flex-col overflow-hidden rounded-t-[28px] md:rounded-[28px] bg-gradient-to-b from-[#FFFFFF] via-[#FAFDFE] to-[#F2F7FA] ring-1 ring-[#162A33]/[0.08] shadow-[0_-16px_48px_rgba(22,42,51,0.18)] md:shadow-[0_28px_64px_-20px_rgba(22,42,51,0.24)]"
          >
            {/* Mobile subtle drag handle */}
            <div className="flex md:hidden justify-center pt-2.5 pb-0.5 shrink-0">
              <span className="h-1 w-9 rounded-full bg-[#162A33]/12" aria-hidden="true" />
            </div>

            {/* Clean Single-Line Header */}
            <div className="flex shrink-0 items-center justify-between gap-3 px-5 sm:px-7 pt-3.5 md:pt-5 pb-2">
              <div className="min-w-0 flex items-baseline gap-2.5">
                <h2 className="shrink-0 whitespace-nowrap font-serif text-[16px] font-semibold tracking-[0.02em] text-[#162A33]">
                  {isEn ? 'Tank Settings' : '鱼缸设置'}
                </h2>
                <span className="truncate text-[11px] text-[#92A6B0] tabular-nums">
                  {summaryParts.length > 0
                    ? summaryParts.join(' · ')
                    : (isEn ? 'Live 3D sync' : '实时同步 3D 鱼缸')}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setIsSettingsOpen(false)}
                aria-label="关闭设置"
                className="flex !h-8 !w-8 !min-h-0 shrink-0 items-center justify-center rounded-full text-[#92A6B0] hover:bg-[#162A33]/[0.06] hover:text-[#162A33] transition-colors cursor-pointer"
              >
                <X className="h-4 w-4 stroke-[1.7]" />
              </button>
            </div>

            {/* 6-Tab Full-Fit Bar */}
            {items.length > 0 && (
              <div className="shrink-0 px-5 sm:px-7 pb-1">
                <div className="grid grid-cols-6 items-center gap-0.5 border-b border-[#162A33]/[0.08]">
                  {items.map((item) => {
                    const active = currentPanelId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => openSettingsPanel(item.id)}
                        className={`relative !h-9 !min-h-0 px-0.5 text-center text-[12px] transition-colors whitespace-nowrap cursor-pointer ${
                          active ? 'font-medium text-[#162A33]' : 'font-normal text-[#8FA3AC] hover:text-[#162A33]'
                        }`}
                      >
                        <span>{item.title}</span>
                        {active && (
                          <motion.span
                            layoutId="aquarium-spatial-dock-line"
                            transition={
                              prefersReducedMotion
                                ? { duration: 0.08 }
                                : { type: 'spring', stiffness: 460, damping: 34 }
                            }
                            className="absolute inset-x-1.5 bottom-0 h-[1.5px] rounded-full bg-[#0EA5E9]"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Single Fixed-Frame Scrollable Body */}
            <div
              ref={settingsBodyRef}
              className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain px-5 sm:px-7 py-3.5 app-scrollbar"
            >
              <motion.div
                key={currentPanelId}
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: prefersReducedMotion ? 0.08 : 0.16, ease: EASE_OUT_EXPO }}
              >
                {renderSettingsPanel(currentPanelId)}
              </motion.div>
            </div>

            {/* Fixed Bottom Action Row */}
            <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#162A33]/[0.06] px-5 sm:px-7 pt-3 pb-[calc(14px+env(safe-area-inset-bottom))] md:pb-5">
              <button
                type="button"
                onClick={() => setIsSettingsOpen(false)}
                className="!h-auto !min-h-0 text-[12.5px] text-[#536A74] hover:text-[#162A33] transition-colors cursor-pointer"
              >
                {isEn ? 'Cancel' : '取消'}
              </button>
              <button
                type="button"
                onClick={() => void handleSaveAquariumSettings()}
                disabled={isSettingsSaving}
                className="!h-9 !min-h-0 rounded-full bg-[#162A33] px-5 text-[12px] font-medium text-white shadow-[0_10px_22px_-10px_rgba(22,42,51,0.45)] hover:bg-[#102128] active:scale-[0.98] disabled:opacity-50 transition-all cursor-pointer"
              >
                {isSettingsSaving ? (isEn ? 'Saving…' : '保存中…') : (isEn ? 'Save Settings' : '保存设置')}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
};
