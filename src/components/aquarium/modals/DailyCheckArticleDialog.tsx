import React from 'react';
import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { AdaptiveTaskContent } from '@/src/components/common/AdaptiveTaskContent';
import { ChevronLeft } from 'lucide-react';

export interface DailyCheckArticleDialogProps {
  selectedDailyCheckArticle: any;
  setSelectedDailyCheckArticle: (article: any) => void;
  isEn: boolean;
  t: (key: string, options?: any) => string;
}

export const DailyCheckArticleDialog: React.FC<DailyCheckArticleDialogProps> = ({
  selectedDailyCheckArticle,
  setSelectedDailyCheckArticle,
  isEn,
  t,
}) => {
  return (
    <Dialog
      open={Boolean(selectedDailyCheckArticle)}
      onOpenChange={(open) => !open && setSelectedDailyCheckArticle(null)}
    >
      <AdaptiveTaskContent>
        <DialogHeader className="shrink-0 border-b border-white bg-white px-4 sm:px-5 py-3.5 sm:py-4 text-left">
          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={() => setSelectedDailyCheckArticle(null)}
              className="flex md:hidden h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-2xs hover:bg-slate-100 transition-all cursor-pointer"
              aria-label="返回"
              title="返回"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div>
              <DialogTitle className="text-lg sm:text-xl font-black text-ink">
                {selectedDailyCheckArticle?.title}
              </DialogTitle>
              <DialogDescription className="text-xs leading-relaxed text-ink/55">
                {t('aquarium.selectedDailyCheckArticleDesc')}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>
        {selectedDailyCheckArticle && (
          <div className="min-h-0 flex-1 overflow-y-auto p-4">
            <section className="rounded-[18px] border border-emerald-100 bg-emerald-50/70 p-3">
              <div className="text-[11px] font-black text-emerald-800">
                {t('aquarium.keyConclusion')}
              </div>
              <p className="mt-1 text-[13px] font-bold leading-relaxed text-ink">
                {selectedDailyCheckArticle.summary}
              </p>
            </section>
            <section className="mt-3 rounded-[18px] bg-white p-3 shadow-sm">
              <div className="text-[13px] font-black text-ink">
                {t('aquarium.stepByStepActions')}
              </div>
              <div className="mt-2 grid gap-2">
                {selectedDailyCheckArticle.firstSteps.map(
                  (step: string, index: number) => (
                    <div
                      key={step}
                      className="grid grid-cols-[26px_1fr] gap-2 rounded-[13px] bg-bg p-2.5 text-[11px] font-medium leading-relaxed text-ink/68"
                    >
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-700 text-[10px] font-black text-white">
                        {index + 1}
                      </span>
                      <span>{step}</span>
                    </div>
                  )
                )}
              </div>
            </section>
            <section className="mt-3 rounded-[18px] border border-red-100 bg-red-50 p-3">
              <div className="text-[13px] font-black text-red-800">
                {isEn ? 'Avoid For Now' : '暂时不要做'}
              </div>
              <div className="mt-2 grid gap-1.5">
                {selectedDailyCheckArticle.avoid.map((item: string) => (
                  <div
                    key={item}
                    className="rounded-[12px] bg-white/80 px-3 py-2 text-[11px] font-medium leading-relaxed text-red-900/72"
                  >
                    {item}
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </AdaptiveTaskContent>
    </Dialog>
  );
};
