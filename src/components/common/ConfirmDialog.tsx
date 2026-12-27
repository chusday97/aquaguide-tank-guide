import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel,
  destructive = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel: string;
  cancelLabel: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={(nextOpen) => { if (!nextOpen) onCancel(); }}>
      <DialogContent
        surface="blocking"
        showCloseButton={false}
        className="w-[min(380px,calc(100vw-32px))] max-w-[380px] rounded-[28px] bg-gradient-to-b from-[#FFFFFF] via-[#FAFDFE] to-[#F2F7FA] px-7 py-6 ring-1 ring-[#162A33]/[0.06] shadow-[0_28px_64px_-24px_rgba(22,42,51,0.18)]"
      >
        <DialogHeader className="text-left">
          <DialogTitle className="font-serif text-[16.5px] font-semibold tracking-[0.02em] text-[#162A33]">
            {title}
          </DialogTitle>
          {description ? (
            <DialogDescription className="mt-2 text-[12px] leading-relaxed text-[#536A74]">
              {description}
            </DialogDescription>
          ) : null}
        </DialogHeader>
        <DialogFooter className="mt-6 flex-row items-center justify-between gap-3 bg-transparent p-0">
          <button
            type="button"
            onClick={onCancel}
            className="!h-auto !min-h-0 text-[12px] text-[#536A74] hover:text-[#162A33] transition-colors cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`!h-8 !min-h-0 rounded-full px-5 text-[12px] font-medium text-white shadow-[0_10px_22px_-10px_rgba(22,42,51,0.45)] active:scale-[0.98] transition-all cursor-pointer ${
              destructive ? 'bg-rose-600 hover:bg-rose-700' : 'bg-[#162A33] hover:bg-[#102128]'
            }`}
          >
            {confirmLabel}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
