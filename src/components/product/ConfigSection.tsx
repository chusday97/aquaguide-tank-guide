import type { ReactNode } from 'react';

type ConfigSectionProps = {
  title?: string;
  subtitle?: string;
  actionText?: string;
  onAction?: () => void;
  children: ReactNode;
};

export function ConfigSection({ title, subtitle, actionText, onAction, children }: ConfigSectionProps) {
  const hasHeader = Boolean(title || subtitle || (actionText && onAction));
  return (
    <section className="rounded-[14px] bg-white p-3">
      {hasHeader && (
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="min-w-0">
            {title && <h3 className="text-[14px] font-bold leading-tight text-[#1E3F4B]">{title}</h3>}
            {subtitle && <p className="mt-0.5 text-[11.5px] font-medium leading-relaxed text-[#6A8389]">{subtitle}</p>}
          </div>
          {actionText && onAction && (
            <button
              type="button"
              onClick={onAction}
              className="shrink-0 rounded-full bg-[#F4F7F8] px-2.5 py-1 text-[11px] font-semibold text-[#1E3F4B] transition-colors hover:bg-[#1E3F4B] hover:text-white"
            >
              {actionText}
            </button>
          )}
        </div>
      )}
      {children}
    </section>
  );
}
