import { useState, useRef, type ComponentProps } from 'react';
import { DialogContent } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { useLayoutMode } from '../layout/LayoutModeProvider';

type AdaptiveDetailContentProps = ComponentProps<typeof DialogContent> & {
  /** Desktop browsing details stay open as a non-modal right rail. */
  workspace?: boolean;
  workspaceOpen?: boolean;
  /** Mobile dismiss callback when dragging down */
  onClose?: () => void;
};

export function AdaptiveDetailContent({
  className,
  workspace = false,
  workspaceOpen = false,
  withOverlay,
  onClose,
  children,
  style,
  ...props
}: AdaptiveDetailContentProps) {
  const { isPhoneLayout } = useLayoutMode();
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const touchStartRef = useRef<{ y: number; time: number } | null>(null);

  if (workspace && !isPhoneLayout && !workspaceOpen) return null;

  const handleDragStart = (clientY: number) => {
    if (!isPhoneLayout) return;
    touchStartRef.current = { y: clientY, time: Date.now() };
    setIsDragging(true);

    const onMove = (moveY: number) => {
      if (!touchStartRef.current) return;
      const dy = moveY - touchStartRef.current.y;
      setDragY(dy);
    };

    const onEnd = (endY: number) => {
      cleanup();
      if (!touchStartRef.current) return;
      const dy = endY - touchStartRef.current.y;
      const elapsed = Date.now() - touchStartRef.current.time;
      const velocity = dy / Math.max(1, elapsed);
      touchStartRef.current = null;
      setIsDragging(false);

      // Tap on handle toggles compact <-> expanded height
      if (Math.abs(dy) < 8 && elapsed < 260) {
        setIsExpanded(prev => !prev);
        setDragY(0);
        return;
      }

      if (!isExpanded) {
        if (dy < -36 || velocity < -0.25) {
          // Dragged up -> stretch to expanded height (94dvh)
          setIsExpanded(true);
        } else if (dy > 110 || velocity > 0.55) {
          // Dragged far down -> close
          onClose?.();
        }
      } else {
        if (dy > 140 || velocity > 0.65) {
          // Dragged far down from expanded -> close
          onClose?.();
        } else if (dy > 36 || velocity > 0.25) {
          // Dragged slightly down from expanded -> back to default (88dvh)
          setIsExpanded(false);
        }
      }
      setDragY(0);
    };

    const onPointerMove = (e: PointerEvent) => onMove(e.clientY);
    const onPointerUp = (e: PointerEvent) => onEnd(e.clientY);
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches && e.touches[0]) onMove(e.touches[0].clientY);
    };
    const onTouchEnd = (e: TouchEvent) => {
      const lastTouch = e.changedTouches && e.changedTouches[0];
      onEnd(lastTouch ? lastTouch.clientY : (touchStartRef.current?.y || 0) + 100);
    };
    const onMouseMove = (e: MouseEvent) => onMove(e.clientY);
    const onMouseUp = (e: MouseEvent) => onEnd(e.clientY);

    const cleanup = () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  const baseHeightDvh = isExpanded ? 94 : 88;
  const resolvedStyle = typeof style === 'object' && style !== null ? (style as React.CSSProperties) : undefined;
  const dynamicStyle: React.CSSProperties = {
    ...resolvedStyle,
    height: isPhoneLayout
      ? (dragY !== 0 ? `clamp(48dvh, calc(${baseHeightDvh}dvh - ${dragY}px), 96dvh)` : `${baseHeightDvh}dvh`)
      : resolvedStyle?.height,
    maxHeight: isPhoneLayout ? '96dvh' : resolvedStyle?.maxHeight,
    minHeight: isPhoneLayout ? '48dvh' : resolvedStyle?.minHeight,
    transition: isDragging
      ? 'none'
      : 'height 0.28s cubic-bezier(0.16, 1, 0.3, 1)',
  };

  return (
    <DialogContent
      surface="detail"
      data-surface={isPhoneLayout ? 'bottom-sheet' : 'detail-rail'}
      data-detail-viewport={isPhoneLayout ? 'phone-sheet' : 'desktop-rail'}
      data-detail-behavior={isPhoneLayout ? 'bottom-sheet' : 'persistent-browse-rail'}
      data-sheet-expanded={isPhoneLayout ? String(isExpanded) : undefined}
      withOverlay={withOverlay !== undefined ? withOverlay : isPhoneLayout}
      style={dynamicStyle}
      className={cn(
        'flex min-h-0 flex-col overflow-hidden border-border bg-[#FDFCF8] p-0 duration-200',
        isPhoneLayout
          ? cn(
              'bottom-0 left-1/2 -translate-x-1/2 top-auto !w-[min(100vw,440px)] !max-w-[440px] translate-y-0 rounded-b-none rounded-t-[28px] shadow-[0_-18px_56px_rgba(15,23,42,0.18)] data-open:zoom-in-100 data-open:slide-in-from-bottom data-closed:zoom-out-100 data-closed:slide-out-to-bottom',
              isExpanded ? 'h-[94dvh] max-h-[96dvh]' : 'h-[88dvh] min-h-[48dvh] max-h-[96dvh]'
            )
          : 'bottom-0 left-auto right-0 top-0 h-[100dvh] max-h-[100dvh] w-[clamp(480px,42vw,600px)] max-w-[calc(100vw-280px)] translate-x-0 translate-y-0 rounded-l-[24px] rounded-r-none border-y-0 border-r-0 border-l border-slate-200/80 shadow-[-14px_0_40px_rgba(15,23,42,0.08)] data-open:zoom-in-100 data-open:slide-in-from-right data-closed:zoom-out-100 data-closed:slide-out-to-right',
        className,
      )}
      {...props}
    >
      {/* Mobile Interactive Drag Bar: pull down to close, pull up to expand */}
      {isPhoneLayout && (
        <div
          data-sheet-drag-handle
          onPointerDown={(e) => handleDragStart(e.clientY)}
          onTouchStart={(e) => {
            if (e.touches && e.touches[0]) {
              handleDragStart(e.touches[0].clientY);
            }
          }}
          className="flex items-center justify-center w-full pt-3 pb-1 cursor-grab active:cursor-grabbing touch-none select-none shrink-0"
          title="上下拖拽调整弹窗"
        >
          <div className="w-12 h-1.5 bg-[#C5C2B6] hover:bg-[#1F201D] active:bg-[#1F201D] rounded-full transition-colors" />
        </div>
      )}
      {children}
    </DialogContent>
  );
}

(AdaptiveDetailContent as typeof AdaptiveDetailContent & { dialogSurface?: 'detail' }).dialogSurface = 'detail';
