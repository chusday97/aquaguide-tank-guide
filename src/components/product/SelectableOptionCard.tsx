import type { ReactNode } from 'react';
import { CheckCircle2, Circle } from 'lucide-react';

type SelectableOptionCardProps = {
  label: string;
  description?: string;
  selected?: boolean;
  disabled?: boolean;
  mode?: 'single' | 'multi';
  visual?: ReactNode;
  onClick?: () => void;
};

export function SelectableOptionCard({
  label,
  description,
  selected = false,
  disabled = false,
  mode = 'single',
  visual,
  onClick,
}: SelectableOptionCardProps) {
  const Marker = selected ? CheckCircle2 : Circle;

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`flex !min-h-[40px] items-center gap-2 rounded-xl border px-2.5 py-1.5 text-left transition-colors ${
        selected
          ? 'border-[#1E3F4B]/40 bg-[#F0F5F6] text-[#1E3F4B]'
          : 'border-[#1E3F4B]/8 bg-white text-[#1E3F4B] hover:border-[#1E3F4B]/22 hover:bg-[#FAF9F6]'
      } ${disabled ? 'cursor-not-allowed opacity-45 hover:border-transparent' : ''}`}
    >
      {visual && <span className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#FAF9F6]">{visual}</span>}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[11.5px] font-semibold leading-tight">{label}</span>
        {description && <span className="mt-0.5 block truncate text-[10px] font-normal leading-tight text-[#6A8389]">{description}</span>}
      </span>
      <Marker className={`h-3.5 w-3.5 shrink-0 ${selected ? 'text-[#1E3F4B]' : mode === 'multi' ? 'text-[#1E3F4B]/25' : 'text-[#1E3F4B]/20'}`} />
    </button>
  );
}
