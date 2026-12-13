import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

type Props = {
  isOpen: boolean; onClose: () => void; title: string; subtitle?: string;
  icon?: ReactNode; children: ReactNode; footer?: ReactNode;
  headerActions?: ReactNode; className?: string;
};

/** Modular desktop right drawer and partial-height mobile detail panel. */
export function ResponsiveSideDrawer({
  isOpen, onClose, title, subtitle, icon, children, footer, headerActions, className,
}: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  // Parents often create a new onClose callback while editing drawer inputs.
  // Keep the latest callback without re-running the open/close focus effect.
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return;
    const root = document.getElementById('root');
    const prior = {
      transform: root?.style.transform ?? '',
      transformOrigin: root?.style.transformOrigin ?? '',
      transition: root?.style.transition ?? '',
      borderRadius: root?.style.borderRadius ?? '',
      overflow: root?.style.overflow ?? '',
      bodyOverflow: document.body.style.overflow,
    };
    if (root) {
      root.style.transition = 'transform 240ms ease, border-radius 240ms ease';
      root.style.transformOrigin = 'left center';
      root.style.transform = window.innerWidth >= 768 ? 'scale(0.965) translateX(-1%)' : 'scale(0.97)';
      root.style.borderRadius = '22px';
      root.style.overflow = 'hidden';
    }
    document.body.style.overflow = 'hidden';
    const priorFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); onCloseRef.current(); }
      if (event.key !== 'Tab' || !panelRef.current) return;
      const elements = [...panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )].filter(el => el.getClientRects().length > 0);
      if (!elements.length) return;
      if (event.shiftKey && document.activeElement === elements[0]) {
        event.preventDefault(); elements[elements.length - 1].focus();
      } else if (!event.shiftKey && document.activeElement === elements[elements.length - 1]) {
        event.preventDefault(); elements[0].focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prior.bodyOverflow;
      if (root) {
        root.style.transform = prior.transform;
        root.style.transformOrigin = prior.transformOrigin;
        root.style.transition = prior.transition;
        root.style.borderRadius = prior.borderRadius;
        root.style.overflow = prior.overflow;
      }
      priorFocus?.focus();
    };
  }, [isOpen]);

  if (!isOpen || typeof document === 'undefined') return null;
  return createPortal(
    <div className="fixed inset-0 z-[120]" data-collection-side-overlay>
      <div className="absolute inset-0 bg-slate-900/20 backdrop-blur-[1px]" aria-hidden="true" />
      <div
        ref={panelRef} role="dialog" aria-modal="true" aria-label={title}
        data-collection-side-drawer
        className={cn(
          'absolute bottom-0 left-0 right-0 flex h-[72dvh] max-h-[720px] flex-col overflow-hidden rounded-t-[26px] border border-slate-200 bg-white shadow-2xl',
          'md:bottom-0 md:left-auto md:top-0 md:right-0 md:h-dvh md:max-h-none md:w-[min(520px,48vw)] md:rounded-none md:rounded-l-[26px]',
          className,
        )}
      >
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div className="flex min-w-0 items-center gap-3">
            {icon && <span className="shrink-0">{icon}</span>}
            <div className="min-w-0">
              <h2 className="truncate text-base font-bold text-[#1E3F4B]">{title}</h2>
              {subtitle && <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">{subtitle}</p>}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {headerActions}
            <button
              ref={closeRef} type="button" onClick={onClose} aria-label="关闭侧栏"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3F4B]"
            ><X size={18} /></button>
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 app-scrollbar">{children}</div>
        {footer && <div className="shrink-0 border-t border-slate-100 px-5 py-3">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}
