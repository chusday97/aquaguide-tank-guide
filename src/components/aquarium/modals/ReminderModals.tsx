import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Aquarium } from '@/src/types';

export interface ReminderModalsProps {
  pendingReminderReschedule: any;
  setPendingReminderReschedule: (val: any) => void;
  handleRescheduleReminder: (reminder: any, days: number) => void;

  pendingReminderDelete: any;
  setPendingReminderDelete: (val: any) => void;
  handleDeleteReminder: () => void;

  pendingDeleteAquariumId: string | null;
  setPendingDeleteAquariumId: (val: string | null) => void;
  pendingDeleteAquarium: Aquarium | undefined;
  aquariums: Aquarium[];
  confirmDeleteAquarium: () => void;

  t: (key: string, options?: any) => string;
}

export const ReminderModals: React.FC<ReminderModalsProps> = ({
  pendingReminderReschedule,
  setPendingReminderReschedule,
  handleRescheduleReminder,
  pendingReminderDelete,
  setPendingReminderDelete,
  handleDeleteReminder,
  pendingDeleteAquariumId,
  setPendingDeleteAquariumId,
  pendingDeleteAquarium,
  aquariums,
  confirmDeleteAquarium,
  t,
}) => {
  return (
    <>
      <Dialog
        open={Boolean(pendingReminderReschedule)}
        onOpenChange={(open) => !open && setPendingReminderReschedule(null)}
      >
        <DialogContent
          surface="blocking"
          className="w-[min(380px,calc(100vw-32px))] max-w-[380px] rounded-[28px] bg-gradient-to-b from-[#FFFFFF] via-[#FAFDFE] to-[#F2F7FA] px-7 py-6 ring-1 ring-[#162A33]/[0.06] shadow-[0_28px_64px_-24px_rgba(22,42,51,0.18)]"
        >
          <DialogHeader className="pr-8 text-left">
            <DialogTitle className="font-serif text-[16.5px] font-semibold tracking-[0.02em] text-[#162A33]">
              {t('aquarium.rescheduleReminderTitle')}
            </DialogTitle>
            <DialogDescription className="mt-1 text-[11px] leading-relaxed text-[#92A6B0]">
              {t('aquarium.rescheduleReminderDesc')}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 divide-y divide-[#162A33]/[0.07]">
            {[1, 3, 7].map((days) => (
              <button
                key={days}
                type="button"
                onClick={() =>
                  pendingReminderReschedule &&
                  handleRescheduleReminder(pendingReminderReschedule, days)
                }
                className="flex !h-10 !min-h-0 w-full items-center justify-between text-left text-[13px] font-normal text-[#162A33] hover:text-[#0369A1] transition-colors cursor-pointer"
              >
                <span>
                  {days === 1
                    ? t('aquarium.tomorrow')
                    : t('aquarium.daysLater', { count: days })}
                </span>
                <span className="text-[11px] text-[#92A6B0]">→</span>
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(pendingReminderDelete)}
        onOpenChange={(open) => !open && setPendingReminderDelete(null)}
      >
        <DialogContent
          surface="blocking"
          showCloseButton={false}
          className="w-[min(380px,calc(100vw-32px))] max-w-[380px] rounded-[28px] bg-gradient-to-b from-[#FFFFFF] via-[#FAFDFE] to-[#F2F7FA] px-7 py-6 ring-1 ring-[#162A33]/[0.06] shadow-[0_28px_64px_-24px_rgba(22,42,51,0.18)]"
        >
          <DialogHeader className="text-left">
            <DialogTitle className="font-serif text-[16.5px] font-semibold tracking-[0.02em] text-[#162A33]">
              {t('aquarium.deleteReminderTitle')}
            </DialogTitle>
            <DialogDescription className="mt-1.5 text-[12px] leading-relaxed text-[#536A74]">
              {t('aquarium.deleteReminderDesc', {
                title: pendingReminderDelete?.title,
              })}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-6 flex-row items-center justify-between gap-3 bg-transparent p-0">
            <button
              type="button"
              onClick={() => setPendingReminderDelete(null)}
              className="!h-auto !min-h-0 text-[12px] text-[#536A74] hover:text-[#162A33] transition-colors cursor-pointer"
            >
              {t('aquarium.cancel')}
            </button>
            <button
              type="button"
              onClick={handleDeleteReminder}
              className="!h-8 !min-h-0 rounded-full bg-rose-600 px-5 text-[12px] font-medium text-white shadow-[0_10px_22px_-10px_rgba(225,29,72,0.45)] hover:bg-rose-700 active:scale-[0.98] transition-all cursor-pointer"
            >
              {t('aquarium.deleteReminderBtn')}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!pendingDeleteAquariumId}
        onOpenChange={(open) => !open && setPendingDeleteAquariumId(null)}
      >
        <DialogContent
          surface="blocking"
          showCloseButton={false}
          className="w-[min(380px,calc(100vw-32px))] max-w-[380px] rounded-[28px] bg-gradient-to-b from-[#FFFFFF] via-[#FAFDFE] to-[#F2F7FA] px-7 py-6 ring-1 ring-[#162A33]/[0.06] shadow-[0_28px_64px_-24px_rgba(22,42,51,0.18)]"
        >
          <DialogHeader className="text-left">
            <DialogTitle className="font-serif text-[16.5px] font-semibold tracking-[0.02em] text-[#162A33]">
              {t('aquarium.deleteTank')}
            </DialogTitle>
            <DialogDescription className="mt-1.5 text-[12px] leading-relaxed text-[#536A74]">
              {aquariums.length <= 1
                ? t('aquarium.deleteTankDescSingle')
                : t('aquarium.deleteTankDescConfirm', {
                    name:
                      pendingDeleteAquarium?.name ||
                      t('aquarium.switchTank'),
                  })}
            </DialogDescription>
          </DialogHeader>
          <p className="mt-3 border-l-2 border-rose-400/70 pl-3 text-[11.5px] leading-relaxed text-rose-700">
            {aquariums.length <= 1
              ? t('aquarium.deleteTankHintSingle')
              : t('aquarium.deleteTankHintConfirm')}
          </p>
          <DialogFooter className="mt-6 flex-row items-center justify-between gap-3 bg-transparent p-0">
            <button
              type="button"
              onClick={() => setPendingDeleteAquariumId(null)}
              className="!h-auto !min-h-0 text-[12px] text-[#536A74] hover:text-[#162A33] transition-colors cursor-pointer"
            >
              {t('aquarium.cancel')}
            </button>
            <button
              type="button"
              disabled={aquariums.length <= 1}
              onClick={confirmDeleteAquarium}
              className="!h-8 !min-h-0 rounded-full bg-rose-600 px-5 text-[12px] font-medium text-white shadow-[0_10px_22px_-10px_rgba(225,29,72,0.45)] hover:bg-rose-700 active:scale-[0.98] disabled:opacity-35 transition-all cursor-pointer"
            >
              {t('aquarium.confirmDelete')}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
