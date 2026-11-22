import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface Draggable80SheetProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
  headerActions?: React.ReactNode;
}

export function Draggable80Sheet({
  isOpen,
  onClose,
  title,
  subtitle,
  icon,
  children,
  footer,
  className,
  headerActions,
}: Draggable80SheetProps) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const startYRef = useRef(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // 页面滚动锁定（防止弹窗内滚动带动底层页面）
  useEffect(() => {
    if (!isOpen) {
      setDragY(0);
      return;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  // 下拉拖动处理
  const handleTouchStart = (e: React.TouchEvent | React.MouseEvent) => {
    setIsDragging(true);
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    startYRef.current = clientY;
  };

  const handleTouchMove = (e: React.TouchEvent | React.MouseEvent) => {
    if (!isDragging) return;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    const deltaY = clientY - startYRef.current;
    if (deltaY > 0) {
      setDragY(deltaY);
    }
  };

  const handleTouchEnd = () => {
    if (!isDragging) return;
    setIsDragging(false);
    if (dragY > 140) {
      onClose();
    }
    setDragY(0);
  };

  if (!mounted || !isOpen) return null;

  const sheetModal = (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4">
      {/* 遮罩背景 */}
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity duration-300 animate-in fade-in"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* 80% 高度弹窗面板 */}
      <div
        ref={sheetRef}
        style={{
          transform: dragY > 0 ? `translate3d(0, ${dragY}px, 0)` : undefined,
          transition: isDragging ? 'none' : 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        className={cn(
          "relative z-10 flex flex-col w-full max-w-4xl h-[80vh] bg-white/95 backdrop-blur-2xl rounded-t-[28px] sm:rounded-[28px] border border-white/80 shadow-[0_20px_60px_rgba(30,63,75,0.14)] overflow-hidden animate-in slide-in-from-bottom duration-300",
          className
        )}
      >
        {/* 顶部可下拉拉动区域与手柄 */}
        <div
          className="w-full pt-2.5 pb-1 flex flex-col items-center cursor-grab active:cursor-grabbing select-none shrink-0"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onMouseDown={handleTouchStart}
          onMouseMove={handleTouchMove}
          onMouseUp={handleTouchEnd}
        >
          <div className="h-1.5 w-12 rounded-full bg-slate-300/80 hover:bg-slate-400 transition-colors" />
        </div>

        {/* 顶栏 Header */}
        <div className="px-5 sm:px-6 py-3 border-b border-slate-100 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            {icon && (
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EFF6F8] text-[#1E3F4B] shadow-2xs">
                {icon}
              </span>
            )}
            <div className="min-w-0">
              <h2 className="text-[17px] sm:text-[18px] font-black text-[#1E3F4B] tracking-tight truncate">
                {title}
              </h2>
              {subtitle && (
                <p className="text-[11px] sm:text-[12px] font-medium text-slate-500 truncate">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {headerActions}
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100/80 hover:bg-[#EFF6F8] text-[#1E3F4B] transition-colors cursor-pointer"
              aria-label="关闭"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* 弹窗内容区：默认纵向独立滚动 */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-4 app-scrollbar">
          {children}
        </div>

        {/* 底部可选操作栏 */}
        {footer && (
          <div className="px-5 sm:px-6 py-3 border-t border-slate-100 bg-white/80 backdrop-blur-md shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );

  return createPortal(sheetModal, document.body);
}
