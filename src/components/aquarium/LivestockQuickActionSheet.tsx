import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  HeartPulse,
  Minus,
  Pencil,
  Plus,
  X,
} from 'lucide-react';
import type { AquariumFishCareStatus, MemorialCauseCode } from '../../types';
import { MemorialCauseSelector } from '../memorial/MemorialCauseSelector';

export type LivestockQuickSheetMode = 'status' | 'change' | 'death' | 'qty';

export const CARE_STATUS_META: Record<
  AquariumFishCareStatus,
  {
    zh: string;
    en: string;
    descZh: string;
    descEn: string;
    dotClass: string;
    pillClass: string;
    cardRingClass: string;
  }
> = {
  healthy: {
    zh: '健康',
    en: 'Healthy',
    descZh: '进食正常、游姿稳定',
    descEn: 'Eating well & active',
    dotClass: 'bg-emerald-500',
    pillClass: 'bg-emerald-50 text-emerald-700 ring-emerald-200/80 hover:bg-emerald-100/80',
    cardRingClass: 'ring-[#1E3F4B]/[0.06]',
  },
  acclimation: {
    zh: '适应期',
    en: 'Acclimating',
    descZh: '新入缸观察 7 天',
    descEn: '7-day arrival watch',
    dotClass: 'bg-sky-500',
    pillClass: 'bg-sky-50 text-sky-700 ring-sky-200/80 hover:bg-sky-100/80',
    cardRingClass: 'ring-sky-300/60',
  },
  watch: {
    zh: '观察',
    en: 'Watch',
    descZh: '稍有异常，持续留意',
    descEn: 'Minor signs, monitor closely',
    dotClass: 'bg-amber-500',
    pillClass: 'bg-amber-50 text-amber-800 ring-amber-300/80 hover:bg-amber-100/80',
    cardRingClass: 'ring-amber-400/65',
  },
  isolated: {
    zh: '隔离',
    en: 'Isolated',
    descZh: '已隔离检疫或单独照护',
    descEn: 'Quarantined or separated',
    dotClass: 'bg-rose-500',
    pillClass: 'bg-rose-50 text-rose-700 ring-rose-300/80 hover:bg-rose-100/80',
    cardRingClass: 'ring-rose-400/60',
  },
};

export interface LivestockQuickActionSheetProps {
  open: boolean;
  initialMode: LivestockQuickSheetMode;
  speciesId: string;
  speciesName: string;
  speciesScientificName?: string;
  speciesImage?: string;
  currentStatus: AquariumFishCareStatus;
  currentQty: number;
  isEn: boolean;
  onClose: () => void;
  onSelectStatus: (status: AquariumFishCareStatus) => void | Promise<void>;
  onQuickAddOne: () => void | Promise<void>;
  onOpenTransfer: () => void;
  onRecordDeath: (input: {
    count: number;
    causeCodes: MemorialCauseCode[];
    reason?: string;
  }) => Promise<void>;
  onAdjustQty: (nextQty: number) => void | Promise<void>;
}

export function LivestockQuickActionSheet({
  open,
  initialMode,
  speciesName,
  speciesScientificName,
  speciesImage,
  currentStatus,
  currentQty,
  isEn,
  onClose,
  onSelectStatus,
  onQuickAddOne,
  onOpenTransfer,
  onRecordDeath,
  onAdjustQty,
}: LivestockQuickActionSheetProps) {
  const [mode, setMode] = useState<LivestockQuickSheetMode>(initialMode);
  const [deathCount, setDeathCount] = useState(1);
  const [causeCodes, setCauseCodes] = useState<MemorialCauseCode[]>([]);
  const [reasonNote, setReasonNote] = useState('');
  const [draftQty, setDraftQty] = useState(currentQty);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setMode(initialMode);
    setDeathCount(1);
    setCauseCodes([]);
    setReasonNote('');
    setDraftQty(currentQty);
    setIsSubmitting(false);
    setErrorMsg(null);
  }, [open, initialMode, currentQty]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, isSubmitting, onClose]);

  if (!open || typeof document === 'undefined') return null;

  const canGoBack = mode === 'death' || mode === 'qty';

  const handleConfirmDeath = async () => {
    if (isSubmitting || deathCount < 1 || deathCount > currentQty) return;
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      await onRecordDeath({
        count: deathCount,
        causeCodes,
        reason: reasonNote.trim() || undefined,
      });
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : (isEn ? 'Failed to save memorial record. Please try again.' : '记录失败，请稍后重试。')
      );
      setIsSubmitting(false);
    }
  };

  const handleConfirmQty = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      await onAdjustQty(Math.max(0, Math.min(999, Math.round(draftQty))));
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  const headerTitle =
    mode === 'status'
      ? (isEn ? 'Update status' : '标记状态')
      : mode === 'change'
      ? (isEn ? 'Log livestock change' : '记录生物变动')
      : mode === 'death'
      ? (isEn ? 'Record loss / memorial' : '记录死亡 / 归入纪念册')
      : (isEn ? 'Adjust quantity' : '仅修正数量');

  return createPortal(
    <div
      className="fixed inset-0 z-[1200] flex items-end justify-center sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label={headerTitle}
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label={isEn ? 'Close' : '关闭'}
        onClick={() => !isSubmitting && onClose()}
        className="absolute inset-0 bg-[#12262E]/40 backdrop-blur-[2px] transition-opacity"
      />

      {/* Sheet */}
      <div className="relative z-10 flex max-h-[88vh] w-full max-w-[460px] flex-col overflow-hidden rounded-t-[28px] bg-white shadow-[0_-12px_40px_rgba(18,38,46,0.18)] sm:rounded-[28px] sm:shadow-[0_24px_60px_rgba(18,38,46,0.22)]">
        {/* Mobile grab handle */}
        <div className="flex justify-center pt-2.5 sm:hidden">
          <span className="h-1 w-10 rounded-full bg-[#1E3F4B]/15" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[#1E3F4B]/[0.07] px-5 pb-3.5 pt-3">
          <div className="flex min-w-0 items-center gap-2.5">
            {canGoBack && (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setMode(initialMode === 'status' ? 'status' : 'change')}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F4F7F8] text-[#1E3F4B] transition hover:bg-[#E6EFF2] cursor-pointer"
                aria-label={isEn ? 'Back' : '返回'}
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            )}
            {speciesImage && (
              <img
                src={speciesImage}
                alt={speciesName}
                className="h-9 w-9 shrink-0 rounded-xl bg-[#F4F7F8] object-contain p-1"
              />
            )}
            <div className="min-w-0">
              <p className="truncate font-serif text-[15px] font-bold text-[#1E3F4B]">
                {headerTitle}
              </p>
              <p className="truncate text-[11.5px] text-[#6A8389]">
                {speciesName}
                {speciesScientificName ? ` · ${speciesScientificName}` : ''}
                {` · ×${currentQty}`}
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F4F7F8] text-[#526D74] transition hover:bg-[#E6EFF2] hover:text-[#1E3F4B] cursor-pointer"
            aria-label={isEn ? 'Close' : '关闭'}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto px-5 py-4 pb-[calc(20px+env(safe-area-inset-bottom))]">
          {errorMsg && (
            <div className="mb-3 rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {errorMsg}
            </div>
          )}

          {mode === 'status' && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 gap-2">
                {(['healthy', 'acclimation', 'watch', 'isolated'] as AquariumFishCareStatus[]).map((statusKey) => {
                  const meta = CARE_STATUS_META[statusKey];
                  const active = currentStatus === statusKey;
                  return (
                    <button
                      key={statusKey}
                      type="button"
                      onClick={() => {
                        void onSelectStatus(statusKey);
                        onClose();
                      }}
                      className={`flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition cursor-pointer ${
                        active
                          ? 'border-[#0E7490] bg-[#EEF7F9] shadow-[0_2px_10px_rgba(14,116,144,0.08)]'
                          : 'border-[#1E3F4B]/10 bg-white hover:bg-[#F7FAFB]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className={`h-3 w-3 shrink-0 rounded-full ${meta.dotClass}`} />
                        <div>
                          <p className="text-[14px] font-bold text-[#1E3F4B]">
                            {isEn ? meta.en : meta.zh}
                          </p>
                          <p className="text-[11.5px] text-[#6A8389]">
                            {isEn ? meta.descEn : meta.descZh}
                          </p>
                        </div>
                      </div>
                      {active && (
                        <span className="rounded-full bg-[#0E7490] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                          {isEn ? 'Current' : '当前'}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="border-t border-[#1E3F4B]/[0.08] pt-3">
                <button
                  type="button"
                  onClick={() => setMode('death')}
                  className="flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-left transition hover:bg-slate-100 cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-600 ring-1 ring-slate-200">
                      <HeartPulse className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-[13.5px] font-bold text-slate-800">
                        {isEn ? 'Record loss / memorial' : '记录死亡 / 归入纪念册'}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {isEn
                          ? 'Log anytime, even when more than 1 remains'
                          : '随时可记，无需等到数量归零'}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-400" />
                </button>
              </div>
            </div>
          )}

          {mode === 'change' && (
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => setMode('status')}
                className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[#1E3F4B]/12 bg-white px-4 py-3.5 text-left transition hover:bg-[#F7FAFB] cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F2F7F8]">
                    <span className={`h-3 w-3 rounded-full ${CARE_STATUS_META[currentStatus].dotClass}`} />
                  </span>
                  <div>
                    <p className="text-[14px] font-bold text-[#1E3F4B]">
                      {isEn ? 'Update health status' : '标记健康状态'}
                    </p>
                    <p className="text-[11.5px] text-[#526D74]">
                      {isEn
                        ? `Current: ${CARE_STATUS_META[currentStatus].en}`
                        : `当前：${CARE_STATUS_META[currentStatus].zh}`}
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-[#8FA4AB]" />
              </button>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={async () => {
                  setIsSubmitting(true);
                  try {
                    await onQuickAddOne();
                    onClose();
                  } finally {
                    setIsSubmitting(false);
                  }
                }}
                className="flex w-full items-center justify-between gap-3 rounded-2xl border border-emerald-200/80 bg-emerald-50/70 px-4 py-3.5 text-left transition hover:bg-emerald-50 cursor-pointer disabled:opacity-60"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
                    <Plus className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[14px] font-bold text-[#1E3F4B]">
                      {isEn ? 'Add 1 new arrival' : '新购 / 补入 1 尾'}
                    </p>
                    <p className="text-[11.5px] text-[#526D74]">
                      {isEn
                        ? `Quantity ${currentQty} → ${currentQty + 1}`
                        : `数量 ${currentQty} → ${currentQty + 1}`}
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-emerald-700/60" />
              </button>

              <button
                type="button"
                onClick={() => setMode('death')}
                className="flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-300/80 bg-slate-50 px-4 py-3.5 text-left transition hover:bg-slate-100 cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-700 text-white">
                    <HeartPulse className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[14px] font-bold text-slate-900">
                      {isEn ? 'Record loss / memorial' : '记录死亡 / 归入纪念册'}
                    </p>
                    <p className="text-[11.5px] text-slate-600">
                      {isEn
                        ? 'Deduct count & save to Memorial Book'
                        : '扣减当前数量并同步写入纪念册'}
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-slate-500" />
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenTransfer();
                }}
                className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[#0E7490]/20 bg-[#F2F7FA] px-4 py-3.5 text-left transition hover:bg-[#E5F1F6] cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0E7490] text-white">
                    <ArrowLeftRight className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[14px] font-bold text-[#1E3F4B]">
                      {isEn ? 'Move to another tank / rehome' : '移到其他缸 / 转出送人'}
                    </p>
                    <p className="text-[11.5px] text-[#526D74]">
                      {isEn
                        ? 'Transfer without logging a loss'
                        : '打开分缸面板，不计入死亡纪念册'}
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-[#0E7490]/60" />
              </button>

              <button
                type="button"
                onClick={() => setMode('qty')}
                className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[#1E3F4B]/12 bg-white px-4 py-3.5 text-left transition hover:bg-[#F7FAFB] cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F4F7F8] text-[#1E3F4B]">
                    <Pencil className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[14px] font-bold text-[#1E3F4B]">
                      {isEn ? 'Correct count only' : '仅修正数量（盘点误差）'}
                    </p>
                    <p className="text-[11.5px] text-[#6A8389]">
                      {isEn
                        ? 'Fix inventory typo without memorial record'
                        : '直接改数字，不污染纪念册与变动史'}
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-[#1E3F4B]/40" />
              </button>
            </div>
          )}

          {mode === 'death' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3 ring-1 ring-slate-200/80">
                <div>
                  <p className="text-[13px] font-bold text-slate-800">
                    {isEn ? 'Loss count' : '本次死亡数量'}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {isEn
                      ? `Currently ${currentQty} in tank`
                      : `当前在养 ${currentQty} 尾`}
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    disabled={deathCount <= 1 || isSubmitting}
                    onClick={() => setDeathCount((n) => Math.max(1, n - 1))}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 disabled:opacity-40 cursor-pointer"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="min-w-[2.25rem] text-center text-lg font-extrabold text-slate-900 tabular-nums">
                    {deathCount}
                  </span>
                  <button
                    type="button"
                    disabled={deathCount >= currentQty || isSubmitting}
                    onClick={() => setDeathCount((n) => Math.min(currentQty, n + 1))}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 disabled:opacity-40 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <MemorialCauseSelector
                value={causeCodes}
                onChange={setCauseCodes}
                disabled={isSubmitting}
                isEn={isEn}
              />

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#1E3F4B]/70">
                  {isEn ? 'Note (optional)' : '补充说明（选填）'}
                </label>
                <input
                  type="text"
                  value={reasonNote}
                  disabled={isSubmitting}
                  onChange={(e) => setReasonNote(e.target.value)}
                  placeholder={isEn ? 'e.g. jump incident, after water change…' : '例如：昨晚跳缸、换水后状态急转…'}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-[#1E3F4B] placeholder:text-slate-400 focus:border-[#0E7490] focus:outline-none"
                />
              </div>

              <div className="rounded-xl bg-slate-100/80 px-3.5 py-2.5 text-[11.5px] leading-relaxed text-slate-600">
                {deathCount >= currentQty
                  ? (isEn
                      ? `After confirming, ${speciesName} will be removed from this tank and saved to the Memorial Book.`
                      : `确认后：将从本缸移除「${speciesName}」，并同步写入「纪念册」。`)
                  : (isEn
                      ? `After confirming, quantity ${currentQty} → ${currentQty - deathCount}, and ${deathCount} memorial record(s) will be saved.`
                      : `确认后：数量 ${currentQty} → ${currentQty - deathCount}，并写入「纪念册」${deathCount} 条记录。`)}
              </div>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => void handleConfirmDeath()}
                className="flex h-11 w-full items-center justify-center rounded-full bg-slate-900 px-5 text-[14px] font-bold text-white shadow-sm transition hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
              >
                {isSubmitting
                  ? (isEn ? 'Saving…' : '正在保存…')
                  : (isEn ? `Confirm loss (-${deathCount})` : `确认记录死亡（-${deathCount}）`)}
              </button>
            </div>
          )}

          {mode === 'qty' && (
            <div className="space-y-4">
              <div className="flex items-center justify-center gap-5 rounded-2xl bg-[#F4F7F8] py-5">
                <button
                  type="button"
                  disabled={draftQty <= 0 || isSubmitting}
                  onClick={() => setDraftQty((n) => Math.max(0, n - 1))}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#1E3F4B]/15 bg-white text-[#1E3F4B] shadow-sm transition hover:bg-white/80 disabled:opacity-40 cursor-pointer"
                >
                  <Minus className="h-5 w-5" />
                </button>
                <input
                  type="number"
                  min={0}
                  max={999}
                  value={draftQty}
                  onChange={(e) => {
                    const parsed = Number.parseInt(e.target.value, 10);
                    setDraftQty(Number.isNaN(parsed) ? 0 : Math.max(0, Math.min(999, parsed)));
                  }}
                  className="h-12 w-24 rounded-2xl border border-[#1E3F4B]/15 bg-white text-center text-2xl font-extrabold text-[#1E3F4B] tabular-nums focus:border-[#0E7490] focus:outline-none"
                />
                <button
                  type="button"
                  disabled={draftQty >= 999 || isSubmitting}
                  onClick={() => setDraftQty((n) => Math.min(999, n + 1))}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#1E3F4B]/15 bg-white text-[#1E3F4B] shadow-sm transition hover:bg-white/80 disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="h-5 w-5" />
                </button>
              </div>

              <p className={`rounded-xl px-3.5 py-2.5 text-[11.5px] leading-relaxed ${
                draftQty === 0
                  ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200/80'
                  : 'bg-[#F2F7FA] text-[#526D74]'
              }`}>
                {draftQty === 0
                  ? (isEn
                      ? 'Setting count to 0 removes this species from the tank without creating a memorial record.'
                      : '数量设为 0 后将从本缸移除，不会写入「纪念册」。')
                  : (isEn
                      ? 'Updates the inventory count only — no memorial or transfer record will be created.'
                      : '仅修正盘点误差，不会写入「纪念册」。')}
              </p>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => void handleConfirmQty()}
                className="flex h-11 w-full items-center justify-center rounded-full bg-[#1E3F4B] px-5 text-[14px] font-bold text-white shadow-sm transition hover:bg-[#162F38] disabled:opacity-60 cursor-pointer"
              >
                {isEn ? 'Save quantity' : '保存数量'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
