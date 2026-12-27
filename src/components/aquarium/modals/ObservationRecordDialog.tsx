import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';

export interface ObservationRecordDialogProps {
  isRiskReminderOpen: boolean;
  setIsRiskReminderOpen: (open: boolean) => void;
  riskReminders: any[];

  isObservationOpen: boolean;
  observationContext?: 'routine' | 'cohabitation';
  setIsObservationOpen: (open: boolean) => void;
  observationOptions: readonly any[] | any[];
  observationChecks: any[];
  setObservationChecks: any;
  getObservationOptionLabel: (value: string, isEn: boolean) => string;
  onRecordObservationNormal: () => Promise<void> | void;
  onRecordObservationAbnormal: () => Promise<void> | void;

  isEn: boolean;
}

export const ObservationRecordDialog: React.FC<ObservationRecordDialogProps> = ({
  isRiskReminderOpen,
  setIsRiskReminderOpen,
  riskReminders,
  isObservationOpen,
  setIsObservationOpen,
  observationContext = 'routine',
  observationOptions,
  observationChecks,
  setObservationChecks,
  getObservationOptionLabel,
  onRecordObservationNormal,
  onRecordObservationAbnormal,
  isEn,
}) => {
  const hasAbnormalSelected = observationChecks.some((v) => v !== '没有明显异常');

  return (
    <>
      {/* 全部提醒 — Zero-box hairline list */}
      <Dialog open={isRiskReminderOpen} onOpenChange={setIsRiskReminderOpen}>
        <DialogContent
          surface="blocking"
          className="flex max-h-[82dvh] w-[min(460px,calc(100vw-24px))] max-w-[460px] flex-col overflow-hidden rounded-[28px] bg-gradient-to-b from-[#FFFFFF] via-[#FAFDFE] to-[#F2F7FA] p-0 ring-1 ring-[#162A33]/[0.06] shadow-[0_28px_64px_-24px_rgba(22,42,51,0.18)]"
        >
          <DialogHeader className="shrink-0 px-7 pt-6 pb-3 pr-14 text-left">
            <DialogTitle className="font-serif text-[16.5px] font-semibold tracking-[0.02em] text-[#162A33]">
              {isEn ? 'All Reminders' : '全部提醒'}
            </DialogTitle>
            <DialogDescription className="mt-1 text-[11px] text-[#92A6B0]">
              {isEn
                ? 'Start with the clearest next step.'
                : '无需焦虑，先完成最明确的一项即可。'}
            </DialogDescription>
          </DialogHeader>
          <div className="min-h-0 flex-1 overflow-y-auto px-7 pb-6">
            <div className="divide-y divide-[#162A33]/[0.07]">
              {riskReminders.map((task) => {
                const dotColor =
                  task.isDone
                    ? 'bg-[#92A6B0]'
                    : task.tone === 'danger'
                      ? 'bg-rose-500'
                      : task.tone === 'warning'
                        ? 'bg-amber-500'
                        : 'bg-sky-500';
                return (
                  <div key={task.id} className="flex items-start justify-between gap-4 py-3.5">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${dotColor}`} />
                        <h3 className="text-[13px] font-medium text-[#162A33] leading-snug">
                          {task.title}
                        </h3>
                      </div>
                      <p className="mt-1 pl-3.5 text-[11px] leading-relaxed text-[#536A74]">
                        {task.reason}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setIsRiskReminderOpen(false);
                        task.onClick();
                      }}
                      className="!h-7 !min-h-0 shrink-0 rounded-full px-3 text-[11.5px] font-medium text-[#162A33] hover:bg-[#162A33]/[0.06] transition-colors cursor-pointer"
                    >
                      {task.actionText} →
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* 今日观察 — Organic circular orbs + bare underlined tags (ZERO boxes) */}
      <Dialog open={isObservationOpen} onOpenChange={setIsObservationOpen}>
        <DialogContent
          surface="blocking"
          className="flex max-h-[85dvh] w-[min(440px,calc(100vw-24px))] max-w-[440px] flex-col overflow-hidden rounded-[28px] bg-gradient-to-b from-[#FFFFFF] via-[#FAFDFE] to-[#F2F7FA] p-0 ring-1 ring-[#162A33]/[0.06] shadow-[0_28px_64px_-24px_rgba(22,42,51,0.18)]"
        >
          <DialogHeader className="shrink-0 px-7 pt-6 pb-2 pr-14 text-left">
            <DialogTitle className="font-serif text-[16.5px] font-semibold tracking-[0.02em] text-[#162A33]">
              {observationContext === 'cohabitation'
                ? (isEn ? 'Cohabitation Observation' : '混养状态观察')
                : (isEn ? 'Today’s Observation' : '今日观察')}
            </DialogTitle>
            <DialogDescription className="mt-1 text-[11px] text-[#92A6B0]">
              {observationContext === 'cohabitation'
                ? (isEn
                  ? 'Log what you observe right now for future reference.'
                  : '记录此刻看到的游姿与进食状态，方便后续对比变化。')
                : (isEn
                  ? '10 seconds to log fish & water condition.'
                  : '10 秒记录鱼群游姿、摄食与水质状态')}
            </DialogDescription>
          </DialogHeader>

          <div className="min-h-0 flex-1 overflow-y-auto px-7 py-4">
            {/* Two Organic Circular Orbs (Zero boxy cards) */}
            <div className="flex items-center justify-center gap-10 py-2">
              <button
                type="button"
                onClick={() => {
                  setObservationChecks(observationContext === 'cohabitation' ? ['没有明显异常'] : []);
                }}
                className="group flex flex-col items-center gap-2 !min-h-0 cursor-pointer"
              >
                <span
                  className={`flex h-16 w-16 items-center justify-center rounded-full text-[20px] transition-all ${
                    !hasAbnormalSelected
                      ? 'bg-gradient-to-br from-[#E0F2FE] to-[#BAE6FD] text-[#0369A1] ring-[1.5px] ring-[#162A33] shadow-[0_12px_24px_-12px_rgba(14,165,233,0.45)]'
                      : 'bg-[#162A33]/[0.04] text-[#92A6B0] group-hover:bg-[#162A33]/[0.07]'
                  }`}
                >
                  ✓
                </span>
                <span className={`text-[12.5px] transition-colors ${!hasAbnormalSelected ? 'font-medium text-[#162A33]' : 'text-[#92A6B0]'}`}>
                  {isEn ? 'All Normal' : '状态正常'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!hasAbnormalSelected && observationOptions.length > 0) {
                    const firstAbnormal = observationOptions.find((o) => o.value !== '没有明显异常');
                    if (firstAbnormal) setObservationChecks([firstAbnormal.value]);
                  }
                }}
                className="group flex flex-col items-center gap-2 !min-h-0 cursor-pointer"
              >
                <span
                  className={`flex h-16 w-16 items-center justify-center rounded-full text-[20px] transition-all ${
                    hasAbnormalSelected
                      ? 'bg-gradient-to-br from-rose-50 to-amber-100 text-rose-700 ring-[1.5px] ring-rose-600 shadow-[0_12px_24px_-12px_rgba(225,29,72,0.3)]'
                      : 'bg-[#162A33]/[0.04] text-[#92A6B0] group-hover:bg-[#162A33]/[0.07]'
                  }`}
                >
                  !
                </span>
                <span className={`text-[12.5px] transition-colors ${hasAbnormalSelected ? 'font-medium text-rose-700' : 'text-[#92A6B0]'}`}>
                  {isEn ? 'Issue Found' : '发现异常'}
                </span>
              </button>
            </div>

            {/* Bare Underlined Observation Tags (Zero rectangular cards) */}
            <div className="mt-5 border-t border-[#162A33]/[0.07] pt-4">
              <div className="mb-3 text-center text-[10.5px] text-[#92A6B0]">
                {isEn ? 'Tap any observed signs' : '点选观察到的现象（可多选）'}
              </div>
              <div className="flex flex-wrap justify-center gap-x-5 gap-y-3">
                {observationOptions.map((option) => {
                  const checked = observationChecks.includes(option.value);
                  const isNormalOpt = option.value === '没有明显异常';
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() =>
                        setObservationChecks((prev: string[]) =>
                          observationContext === 'cohabitation'
                            ? isNormalOpt
                              ? (prev.includes(option.value) ? [] : [option.value])
                              : (prev.includes(option.value)
                                ? prev.filter((value) => value !== option.value)
                                : [...prev.filter((value) => value !== '没有明显异常'), option.value])
                            : (prev.includes(option.value)
                              ? prev.filter((value) => value !== option.value)
                              : [...prev, option.value])
                        )
                      }
                      className={`!h-auto !min-h-0 pb-1 text-[12px] transition-colors cursor-pointer ${
                        checked
                          ? isNormalOpt
                            ? 'border-b-[1.5px] border-[#0EA5E9] font-medium text-[#162A33]'
                            : 'border-b-[1.5px] border-rose-500 font-medium text-rose-700'
                          : 'text-[#8FA3AC] hover:text-[#162A33]'
                      }`}
                    >
                      {getObservationOptionLabel(option.value, isEn)}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <DialogFooter className="shrink-0 flex-row items-center justify-between gap-3 bg-transparent px-7 pt-2 pb-6">
            <button
              type="button"
              onClick={() => setIsObservationOpen(false)}
              className="!h-auto !min-h-0 text-[12px] text-[#536A74] hover:text-[#162A33] transition-colors cursor-pointer"
            >
              {isEn ? 'Cancel' : '取消'}
            </button>
            {hasAbnormalSelected ? (
              <button
                type="button"
                disabled={observationContext === 'cohabitation' && observationChecks.includes('没有明显异常')}
                onClick={onRecordObservationAbnormal}
                className="!h-8 !min-h-0 rounded-full bg-rose-600 px-5 text-[12px] font-medium text-white shadow-[0_10px_22px_-10px_rgba(225,29,72,0.45)] hover:bg-rose-700 active:scale-[0.98] disabled:opacity-45 transition-all cursor-pointer"
              >
                {isEn ? 'Go to Diagnosis' : '发现异常 · 去排查'}
              </button>
            ) : (
              <button
                type="button"
                disabled={observationContext === 'cohabitation' && observationChecks.some((v) => v !== '没有明显异常')}
                onClick={onRecordObservationNormal}
                className="!h-8 !min-h-0 rounded-full bg-[#162A33] px-5 text-[12px] font-medium text-white shadow-[0_10px_22px_-10px_rgba(22,42,51,0.45)] hover:bg-[#102128] active:scale-[0.98] disabled:opacity-45 transition-all cursor-pointer"
              >
                {observationContext === 'cohabitation'
                  ? (isEn ? 'Save Observation' : '暂未见异常 · 记入履历')
                  : (isEn ? 'Log Normal' : '记入履历')}
              </button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
