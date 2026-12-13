export type LifeStageValue = 'unknown' | 'fry' | 'juvenile' | 'subadult' | 'adult';

type LifeStageOption = {
  value: LifeStageValue;
  labelZh: string;
  labelEn: string;
  hintZh: string;
  hintEn: string;  sizePx: number;
};

const LIFE_STAGE_OPTIONS: LifeStageOption[] = [
  { value: 'unknown', labelZh: '不确定', labelEn: 'Unknown', hintZh: '不猜年龄', hintEn: 'Not sure', sizePx: 0 },
  { value: 'fry', labelZh: '鱼苗', labelEn: 'Fry', hintZh: '刚孵化', hintEn: 'Newly hatched', sizePx: 14 },
  { value: 'juvenile', labelZh: '小鱼', labelEn: 'Juvenile', hintZh: '仍在生长', hintEn: 'Growing', sizePx: 18 },
  { value: 'subadult', labelZh: '半大鱼', labelEn: 'Subadult', hintZh: '接近成熟', hintEn: 'Nearly mature', sizePx: 22 },
  { value: 'adult', labelZh: '成年鱼', labelEn: 'Adult', hintZh: '已成熟', hintEn: 'Mature', sizePx: 26 },];

export function formatLifeStageDisplay(value: LifeStageValue | string | undefined, isEn = false): string {
  const found = LIFE_STAGE_OPTIONS.find(o => o.value === value) || LIFE_STAGE_OPTIONS[0];
  return isEn ? `${found.labelEn} · ${found.hintEn}` : `${found.labelZh} · ${found.hintZh}`;}

export function LifeStageIconPicker({
  value,
  onChange,
  isEn = false,
  ariaLabel,
}: {
  value: LifeStageValue;
  onChange: (next: LifeStageValue) => void;
  isEn?: boolean;
  ariaLabel?: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel || (isEn ? 'Fish life stage' : '鱼只生命阶段（不同鱼种成熟月龄不同）')}      className="grid grid-cols-5 gap-1.5 w-full"
    >
      {LIFE_STAGE_OPTIONS.map((opt) => {
        const active = value === opt.value;
        const iconH = Math.round(opt.sizePx * 0.72);
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.value)}
            className={`flex min-h-[68px] flex-col items-center justify-end gap-0.5 rounded-[12px] border px-1 py-2 transition-all cursor-pointer ${
              active
                ? 'border-[#162228] bg-[#162228] text-white shadow-xs'
                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
            }`}
          >
            <span className={`flex h-6 items-center justify-center ${active ? 'text-white' : 'text-slate-500'}`}>
              {opt.sizePx === 0 ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="3 3" aria-hidden="true">
                  <circle cx="12" cy="12" r="8" />
                </svg>
              ) : (
                <svg width={opt.sizePx} height={iconH} viewBox="0 0 28 20" fill="currentColor" aria-hidden="true">
                  <path d="M2 10C5.5 4.5 11.5 2.5 17 5.5C19.2 6.7 20.8 8.2 21.8 9.2L26.5 5.2V14.8L21.8 10.8C20.8 11.8 19.2 13.3 17 14.5C11.5 17.5 5.5 15.5 2 10Z" />
                  <circle cx="8" cy="9" r="1.4" fill={active ? '#162228' : '#FFFFFF'} />
                </svg>
              )}
            </span>
            <span className="text-[11px] font-bold leading-tight">{isEn ? opt.labelEn : opt.labelZh}</span>
            <span className={`text-[9.5px] leading-tight ${active ? 'text-white/75' : 'text-slate-400'}`}>
              {isEn ? opt.hintEn : opt.hintZh}            </span>
          </button>
        );
      })}
    </div>
  );
}
