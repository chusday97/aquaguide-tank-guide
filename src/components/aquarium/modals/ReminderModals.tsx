import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';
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
        <DialogContent className="w-[90vw] max-w-[380px] rounded-[22px] border-border bg-white p-5">
          <DialogHeader>
            <DialogTitle className="text-lg font-black text-ink">
              {t('aquarium.rescheduleReminderTitle')}
            </DialogTitle>
            <DialogDescription className="text-xs font-medium leading-relaxed text-ink/55">
              {t('aquarium.rescheduleReminderDesc')}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 grid gap-2">
            {[1, 3, 7].map((days) => (
              <Button
                key={days}
                type="button"
                variant="outline"
                onClick={() =>
                  pendingReminderReschedule &&
                  handleRescheduleReminder(pendingReminderReschedule, days)
                }
                className="h-11 justify-start rounded-[16px] border-border bg-bg px-4 text-[12px] font-black text-ink/70"
              >
                {days === 1
                  ? t('aquarium.tomorrow')
                  : t('aquarium.daysLater', { count: days })}
              </Button>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(pendingReminderDelete)}
        onOpenChange={(open) => !open && setPendingReminderDelete(null)}
      >
        <DialogContent
          showCloseButton={false}
          className="w-[90vw] max-w-[380px] rounded-[22px] border-red-100 bg-white p-5"
        >
          <DialogHeader>
            <DialogTitle className="text-lg font-black text-ink">
              {t('aquarium.deleteReminderTitle')}
            </DialogTitle>
            <DialogDescription className="text-xs font-medium leading-relaxed text-ink/55">
              {t('aquarium.deleteReminderDesc', {
                title: pendingReminderDelete?.title,
              })}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setPendingReminderDelete(null)}
              className="h-11 rounded-full"
            >
              {t('aquarium.cancel')}
            </Button>
            <Button
              type="button"
              onClick={handleDeleteReminder}
              className="h-11 rounded-full bg-red-600 text-white hover:bg-red-700"
            >
              {t('aquarium.deleteReminderBtn')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!pendingDeleteAquariumId}
        onOpenChange={(open) => !open && setPendingDeleteAquariumId(null)}
      >
        <DialogContent
          showCloseButton={false}
          className="w-[90vw] max-w-[380px] rounded-[22px] border-red-100 bg-white p-5"
        >
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg font-black text-ink">
              <X className="h-5 w-5 rounded-full bg-red-50 p-1 text-red-600" />
              {t('aquarium.deleteTank')}
            </DialogTitle>
            <DialogDescription className="text-xs font-medium leading-relaxed text-ink/55">
              {aquariums.length <= 1
                ? t('aquarium.deleteTankDescSingle')
                : t('aquarium.deleteTankDescConfirm', {
                    name:
                      pendingDeleteAquarium?.name ||
                      t('aquarium.switchTank'),
                  })}
            </DialogDescription>
          </DialogHeader>
          <div className="rounded-[16px] border border-red-100 bg-red-50 px-4 py-3 text-[12px] font-bold leading-relaxed text-red-700">
            {aquariums.length <= 1
              ? t('aquarium.deleteTankHintSingle')
              : t('aquarium.deleteTankHintConfirm')}
          </div>
          <DialogFooter className="mt-2 grid grid-cols-2 gap-2 sm:space-x-0">
            <Button
              type="button"
              variant="outline"
              className="min-h-11 rounded-full text-sm font-bold"
              onClick={() => setPendingDeleteAquariumId(null)}
            >
              {t('aquarium.cancel')}
            </Button>
            <Button
              type="button"
              className="min-h-11 rounded-full bg-red-600 text-sm font-bold text-white hover:bg-red-700 disabled:bg-red-100 disabled:text-red-300"
              disabled={aquariums.length <= 1}
              onClick={confirmDeleteAquarium}
            >
              {t('aquarium.confirmDelete')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
