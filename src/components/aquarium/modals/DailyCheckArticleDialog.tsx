import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';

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
      <DialogContent
        surface="blocking"
        className="flex max-h-[85dvh] w-[min(480px,calc(100vw-24px))] max-w-[480px] flex-col overflow-hidden rounded-[28px] bg-gradient-to-b from-[#FFFFFF] via-[#FAFDFE] to-[#F2F7FA] p-0 ring-1 ring-[#162A33]/[0.06] shadow-[0_28px_64px_-24px_rgba(22,42,51,0.18)]"
      >
        <DialogHeader className="shrink-0 px-7 pt-6 pb-2 pr-14 text-left">
          <DialogTitle className="font-serif text-[16.5px] font-semibold tracking-[0.02em] text-[#162A33]">
            {selectedDailyCheckArticle?.title}
          </DialogTitle>
          <DialogDescription className="mt-1 text-[11px] leading-relaxed text-[#92A6B0]">
            {t('aquarium.selectedDailyCheckArticleDesc')}
          </DialogDescription>
        </DialogHeader>

        {selectedDailyCheckArticle && (
          <div className="min-h-0 flex-1 overflow-y-auto px-7 pt-2 pb-7">
            <div className="border-b border-[#162A33]/[0.07] pb-4">
              <div className="text-[10.5px] text-[#0369A1]">{t('aquarium.keyConclusion')}</div>
              <p className="mt-1.5 text-[13px] font-medium leading-relaxed text-[#162A33]">
                {selectedDailyCheckArticle.summary}
              </p>
            </div>

            <div className="border-b border-[#162A33]/[0.07] py-4">
              <div className="text-[11px] text-[#92A6B0]">{t('aquarium.stepByStepActions')}</div>
              <ol className="mt-3 space-y-2.5">
                {selectedDailyCheckArticle.firstSteps.map((step: string, index: number) => (
                  <li key={step} className="flex items-start gap-3 text-[12.5px] leading-relaxed text-[#162A33]">
                    <span className="mt-0.5 text-[11px] font-medium text-[#0369A1] tabular-nums">
                      0{index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            {selectedDailyCheckArticle.avoid?.length > 0 && (
              <div className="mt-4 border-l-2 border-rose-400/70 pl-3.5">
                <div className="text-[11px] font-medium text-rose-700">
                  {isEn ? 'Avoid For Now' : '暂时不要做'}
                </div>
                <ul className="mt-1.5 space-y-1.5 text-[11.5px] leading-relaxed text-[#536A74]">
                  {selectedDailyCheckArticle.avoid.map((item: string) => (
                    <li key={item}>· {item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
