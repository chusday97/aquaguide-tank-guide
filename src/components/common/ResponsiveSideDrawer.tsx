import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

type Props = {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  headerActions?: ReactNode;
  className?: string;
};

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Unified right drawer (desktop) / bottom sheet (mobile) with smooth
 * Motion Primitives / Animate UI damped transitions and reduced-motion support.
 */
export function ResponsiveSideDrawer({
  isOpen,
  onClose,
  title,
  subtitle,
  icon,
  children,
  footer,
  headerActions,
  className,
}: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return;
    const priorBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const priorFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
      }
      if (event.key !== 'Tab' || !panelRef.current) return;
      const elements = [
        ...panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        ),
      ].filter((el) => el.getClientRects().length > 0);
      if (!elements.length) return;
      if (event.shiftKey && document.activeElement === elements[0]) {
        event.preventDefault();
        elements[elements.length - 1].focus();
      } else if (!event.shiftKey && document.activeElement === elements[elements.length - 1]) {
        event.preventDefault();
        elements[0].focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = priorBodyOverflow;
      priorFocus?.focus();
    };
  }, [isOpen]);

  if (typeof document === 'undefined') return null;

  const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 768;
  const initialTransform = prefersReducedMotion
    ? { opacity: 0 }
    : isDesktop
      ? { x: 40, opacity: 0 }
      : { y: 40, opacity: 0 };
  const animateTransform = prefersReducedMotion
    ? { opacity: 1 }
    : { x: 0, y: 0, opacity: 1 };
  const exitTransform = prefersReducedMotion
    ? { opacity: 0, transition: { duration: 0.08 } }
    : isDesktop
      ? { x: 14, opacity: 0, transition: { duration: 0.12, ease: 'easeOut' as const } }
      : { y: 14, opacity: 0, transition: { duration: 0.12, ease: 'easeOut' as const } };

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[120]" data-collection-side-overlay>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            transition={{ duration: prefersReducedMotion ? 0.08 : 0.18, ease: 'easeOut' }}
            className="absolute inset-0 bg-[#162A33]/22 backdrop-blur-[3px] cursor-pointer"
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            data-collection-side-drawer
            initial={initialTransform}
            animate={animateTransform}
            exit={exitTransform}
            transition={{ duration: prefersReducedMotion ? 0.08 : 0.22, ease: EASE_OUT_EXPO }}
            className={cn(
              'absolute bottom-0 left-0 right-0 flex h-[84dvh] max-h-[760px] flex-col overflow-hidden rounded-t-[28px] bg-gradient-to-b from-[#FFFFFF] via-[#FAFDFE] to-[#F2F7FA] ring-1 ring-[#162A33]/[0.06] shadow-[0_-20px_56px_rgba(22,42,51,0.16)]',
              'md:bottom-4 md:left-auto md:top-4 md:right-4 md:h-[calc(100dvh-32px)] md:max-h-none md:w-[min(460px,calc(100vw-32px))] md:rounded-[28px] md:shadow-[0_28px_64px_-24px_rgba(22,42,51,0.2)]',
              className,
            )}
          >
            {/* Mobile subtle pill handle */}
            <div className="flex md:hidden justify-center pt-2.5 pb-0.5 shrink-0">
              <span className="h-1 w-9 rounded-full bg-[#162A33]/12" aria-hidden="true" />
            </div>

            <div className="flex shrink-0 items-start justify-between gap-3 px-7 pt-6 pb-3">
              <div className="flex min-w-0 items-start gap-2.5">
                {icon && <span className="mt-0.5 shrink-0">{icon}</span>}
                <div className="min-w-0">
                  <h2 className="truncate font-serif text-[16.5px] font-semibold tracking-[0.02em] text-[#162A33]">
                    {title}
                  </h2>
                  {subtitle && (
                    <p className="mt-1 line-clamp-1 text-[11px] text-[#92A6B0]">{subtitle}</p>
                  )}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {headerActions}
                <button
                  ref={closeRef}
                  type="button"
                  onClick={onClose}
                  aria-label="关闭侧栏"
                  className="flex !h-8 !w-8 !min-h-0 items-center justify-center rounded-full bg-transparent text-[#92A6B0] hover:bg-[#162A33]/[0.05] hover:text-[#162A33] active:scale-95 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#162A33]/30"
                >
                  <X className="h-4 w-4 stroke-[1.6]" />
                </button>
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-5 sm:px-7 py-2 app-scrollbar">
              {children}
            </div>

            {footer && (
              <div className="shrink-0 px-7 pt-3 pb-6">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
