import type { ComponentProps } from 'react';
import { DialogContent } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { useLayoutMode } from '../layout/LayoutModeProvider';

type AdaptiveTaskContentProps = ComponentProps<typeof DialogContent> & { sceneSide?: boolean };

export function AdaptiveTaskContent({
  className,
  style,
  withOverlay = true,
  sceneSide = false,
  children,
  ...props
}: AdaptiveTaskContentProps) {
  const { isPhoneLayout } = useLayoutMode();
  const isDesktopRail = sceneSide && !isPhoneLayout;

  return (
    <DialogContent
      data-surface={isDesktopRail ? 'aquarium-scene-right-rail' : isPhoneLayout ? 'task-flow-mobile' : 'task-flow-modal'}
      data-scene-side={isDesktopRail ? 'true' : undefined}
      data-scene-side-mobile={sceneSide && isPhoneLayout ? 'true' : undefined}
      data-detail-viewport={isPhoneLayout ? 'phone-sheet' : 'task-dialog'}
      surface={isDesktopRail ? 'detail' : 'task'}
      withOverlay={isDesktopRail ? false : withOverlay}
      className={cn(
        'flex flex-col overflow-hidden duration-200 ease-out bg-white p-0 text-slate-900 outline-none overscroll-contain touch-pan-y',
        // Mobile: Perfectly centered bottom sheet using inset-x-0 mx-auto (immune to animation transform overrides)
        'inset-x-0 bottom-0 mx-auto top-auto h-[88dvh] max-h-[92dvh] w-full max-w-[430px] rounded-t-[28px] rounded-b-none border-t border-slate-200/80 shadow-[0_-16px_48px_rgba(15,23,42,0.18)] data-open:slide-in-from-bottom data-closed:slide-out-to-bottom',
        // Desktop: Comfortable centered modal card (when not desktop rail)
        isDesktopRail ? '' : 'md:inset-x-auto md:mx-0 md:bottom-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:h-auto md:max-h-[85vh] md:w-[min(580px,calc(100vw-48px))] md:max-w-[580px] md:rounded-[28px] md:border md:border-slate-200/80 md:shadow-2xl md:data-open:zoom-in-95 md:data-closed:zoom-out-95',
        className,
      )}
      // Opt-in right rail for the existing Aquarium dialogs only on desktop.
      // The underlying mounted 3D canvas must not be replaced or resized.
      style={isDesktopRail ? {
        right: 0, left: 'auto', top: 0, bottom: 0, margin: 0,
        transform: 'none', translate: 'none', height: '100dvh', maxHeight: '100dvh',
        width: 'min(95vw, 600px)', maxWidth: '600px',
        borderRadius: 0, borderLeft: '1px solid rgba(148,163,184,0.3)',
        ...style,
      } : style}
      {...props}
    >
      {/* Mobile Top Drag Handle Bar */}
      <div className="flex md:hidden items-center justify-center w-full pt-3 pb-1 cursor-grab active:cursor-grabbing touch-none select-none shrink-0 bg-white">
        <div className="w-12 h-1.5 bg-slate-300 rounded-full" />
      </div>
      {children}
    </DialogContent>
  );
}
