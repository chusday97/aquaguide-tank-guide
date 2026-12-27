import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';

export interface LocalDataDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  t: (key: string, options?: any) => string;
}

export const LocalDataDialog: React.FC<LocalDataDialogProps> = ({
  open,
  onOpenChange,
  t,
}) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        surface="blocking"
        className="flex max-h-[84dvh] w-[min(440px,calc(100vw-24px))] max-w-[440px] flex-col overflow-hidden rounded-[28px] bg-gradient-to-b from-[#FFFFFF] via-[#FAFDFE] to-[#F2F7FA] p-0 ring-1 ring-[#162A33]/[0.06] shadow-[0_28px_64px_-24px_rgba(22,42,51,0.18)]"
      >
        <DialogHeader className="shrink-0 px-7 pt-6 pb-3 pr-14 text-left">
          <DialogTitle className="font-serif text-[16.5px] font-semibold tracking-[0.02em] text-[#162A33]">
            {t('aquarium.dataSavingTitle')}
          </DialogTitle>
          <DialogDescription className="mt-1 text-[11px] leading-relaxed text-[#92A6B0]">
            {t('aquarium.dataSavingDesc')}
          </DialogDescription>
        </DialogHeader>
        <div className="min-h-0 flex-1 overflow-y-auto px-7 pb-7">
          <div className="divide-y divide-[#162A33]/[0.07]">
            <div className="py-4">
              <div className="text-[13px] font-medium text-[#162A33]">
                {t('aquarium.dataSavingDetailTitle1')}
              </div>
              <p className="mt-1.5 text-[12px] leading-relaxed text-[#536A74]">
                {t('aquarium.dataSavingDetailDesc1')}
              </p>
            </div>
            <div className="py-4">
              <div className="text-[13px] font-medium text-[#162A33]">
                {t('aquarium.dataSavingDetailTitle2')}
              </div>
              <p className="mt-1.5 text-[12px] leading-relaxed text-[#536A74]">
                {t('aquarium.dataSavingDetailDesc2')}
              </p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
