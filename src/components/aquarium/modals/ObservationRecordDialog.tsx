import React from 'react';
import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { AdaptiveTaskContent } from '@/src/components/common/AdaptiveTaskContent';
import { Button } from '@/components/ui/button';
import { ChevronLeft } from 'lucide-react';
import { format } from 'date-fns';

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
  return (
    <>
      <Dialog modal={false} open={isRiskReminderOpen} onOpenChange={setIsRiskReminderOpen}>
        <AdaptiveTaskContent sceneSide>
          <DialogHeader className="shrink-0 border-b border-white bg-white px-4 sm:px-5 py-3.5 sm:py-4 text-left">
            <div className="flex items-center gap-2 sm:gap-2.5">
              <button
                type="button"
                onClick={() => setIsRiskReminderOpen(false)}
                className="flex md:hidden h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-2xs hover:bg-slate-100 transition-all cursor-pointer"
                aria-label="返回"
                title="返回"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <div>
                <DialogTitle className="font-sans text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
                  {isEn ? 'All Reminders' : '全部提醒'}
                </DialogTitle>
                <DialogDescription className="text-xs font-medium text-ink/55">
                  {isEn
                    ? 'Not every reminder needs immediate action. Start with the clearest next step.'
                    : '不是所有提醒都需要立即处理，先完成最明确的一项。'}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
            <div className="grid gap-2">
              {riskReminders.map((task) => {
                const toneClass =
                  task.tone === 'danger'
                    ? 'border-red-100 bg-red-50 text-red-700'
                    : task.tone === 'warning'
                    ? 'border-amber-100 bg-amber-50 text-amber-700'
                    : 'border-sky-100 bg-sky-50 text-sky-700';
                const isDone = task.isDone;
                return (
                  <div
                    key={task.id}
                    className="rounded-[16px] border border-border/70 bg-white p-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <span
                          className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-black ${
                            isDone
                              ? 'border-emerald-100 bg-emerald-50 text-emerald-700'
                              : toneClass
                          }`}
                        >
                          {isDone ? task.actionText : task.level}
                        </span>
                        <h3 className="mt-2 text-[14px] font-black leading-tight text-ink">
                          {task.title}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-[11px] font-medium leading-relaxed text-ink/58">
                          {task.reason}
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant={isDone ? 'outline' : 'default'}
                        onClick={() => {
                          setIsRiskReminderOpen(false);
                          task.onClick();
                        }}
                        className={`h-8 shrink-0 rounded-full px-3 text-[11px] font-black shadow-none ${
                          isDone
                            ? 'border-emerald-100 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            : task.tone === 'danger'
                            ? 'bg-red-600 text-white hover:bg-red-700'
                            : task.tone === 'warning'
                            ? 'bg-amber-600 text-white hover:bg-amber-700'
                            : 'bg-sky-600 text-white hover:bg-sky-700'
                        }`}
                      >
                        {task.actionText}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </AdaptiveTaskContent>
      </Dialog>

      <Dialog modal={false} open={isObservationOpen} onOpenChange={setIsObservationOpen}>
        <AdaptiveTaskContent sceneSide>
          <DialogHeader className="border-b border-border bg-white px-4 sm:px-5 py-3.5 sm:py-4 text-left">
            <div className="flex items-center gap-2 sm:gap-2.5">
              <button
                type="button"
                onClick={() => setIsObservationOpen(false)}
                className="flex md:hidden h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-2xs hover:bg-slate-100 transition-all cursor-pointer"
                aria-label="返回"
                title="返回"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <div>
                <DialogTitle className="font-sans text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
                  {observationContext === 'cohabitation'
                    ? (isEn ? 'Existing tank · current observation' : '已在混养 · 记录当前观察')
                    : (isEn ? 'Observe Fish Condition' : '观察鱼的状态')}
                </DialogTitle>
                <DialogDescription className="text-xs font-medium text-ink/55">
                  {observationContext === 'cohabitation'
                    ? (isEn
                      ? 'Log only what you see. No observed problem does not remove compatibility warnings or authorize adding fish.'
                      : '仅记录这次实际看到的情况。暂未见异常不代表混养安全，也不会批准继续加鱼。')
                    : (isEn
                      ? 'Did you observe any of these in 2 minutes?'
                      : '2 分钟内你看到以下情况了吗？')}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <div className="grid gap-2 px-5 py-4 md:grid-cols-2">
            {observationOptions.map((option) => {
              const checked = observationChecks.includes(option.value);
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() =>
                    setObservationChecks((prev) =>
                      observationContext === 'cohabitation'
                        ? option.value === '没有明显异常'
                          ? (prev.includes(option.value) ? [] : [option.value])
                          : (prev.includes(option.value)
                            ? prev.filter(value => value !== option.value)
                            : [...prev.filter(value => value !== '没有明显异常'), option.value])
                        : (prev.includes(option.value)
                          ? prev.filter((value) => value !== option.value)
                          : [...prev, option.value])
                    )
                  }
                  className={`flex items-center justify-between rounded-[14px] border px-3 py-3 text-left text-sm font-black transition-colors ${
                    checked
                      ? 'border-red-100 bg-red-50 text-red-700'
                      : 'border-border bg-bg text-ink/68'
                  }`}
                >
                  <span>{getObservationOptionLabel(option.value, isEn)}</span>
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full border text-[11px] ${
                      checked
                        ? 'border-red-300 bg-red-500 text-white'
                        : 'border-ink/20 bg-white text-transparent'
                    }`}
                  >
                    ✓
                  </span>
                </button>
              );
            })}
          </div>
          <DialogFooter className="grid grid-cols-2 gap-2 border-t border-border bg-white md:flex md:gap-2">
            <Button
              variant="outline"
              className="h-10 rounded-full text-sm font-bold"
              disabled={observationContext === 'cohabitation' && observationChecks.some(value => value !== '没有明显异常')}
              onClick={onRecordObservationNormal}
            >
              {observationContext === 'cohabitation'
                ? (isEn ? 'No issue noticed · Save' : '暂未发现异常 · 保存观察')
                : (isEn ? 'No Abnormalities' : '没有异常，记录观察')}
            </Button>
            <Button
              className="h-10 rounded-full bg-red-600 text-sm font-bold text-white hover:bg-red-700"
              disabled={observationContext === 'cohabitation' && observationChecks.includes('没有明显异常')}
              onClick={onRecordObservationAbnormal}
            >
              {isEn ? 'Go to Diagnosis' : '发现异常，去诊断'}
            </Button>
          </DialogFooter>
        </AdaptiveTaskContent>
      </Dialog>
    </>
  );
};
