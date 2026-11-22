import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Info } from 'lucide-react';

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
      <DialogContent className="flex max-h-[86dvh] w-[92vw] max-w-[430px] md:max-w-[600px] flex-col overflow-hidden rounded-[22px] border-border bg-bg p-0">
        <DialogHeader className="shrink-0 border-b border-white bg-white px-5 py-4 text-left">
          <DialogTitle className="text-xl font-black text-ink">
            {t('aquarium.dataSavingTitle')}
          </DialogTitle>
          <DialogDescription className="text-xs font-medium leading-relaxed text-ink/55">
            {t('aquarium.dataSavingDesc')}
          </DialogDescription>
        </DialogHeader>
        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          <div className="grid gap-3 text-[13px] font-medium leading-relaxed text-ink/64">
            <div className="rounded-[18px] border border-emerald-100 bg-emerald-50/70 p-4">
              <div className="flex items-center gap-2 text-[14px] font-black text-emerald-800">
                <Info className="h-4 w-4" />
                {t('aquarium.dataSavingDetailTitle1')}
              </div>
              <p className="mt-2">{t('aquarium.dataSavingDetailDesc1')}</p>
            </div>
            <div className="rounded-[18px] border border-amber-100 bg-amber-50/70 p-4">
              <div className="text-[14px] font-black text-amber-900">
                {t('aquarium.dataSavingDetailTitle2')}
              </div>
              <p className="mt-2">{t('aquarium.dataSavingDetailDesc2')}</p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
