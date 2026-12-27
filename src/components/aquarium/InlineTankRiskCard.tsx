import { fishData } from '../../data/fishData';
import { getSpeciesDisplayImage } from '../../lib/speciesVisual';

export type InlineTankRiskSubject = {
  id: string;
  name: string;
  quantity?: number;
};

export type InlineTankRiskItem = {
  group?: string;
  title: string;
  detail: string;
  severity?: string;
  subjects?: InlineTankRiskSubject[];
};

type Props = {
  risks: InlineTankRiskItem[];
  isEn: boolean;
  tankVolumeLiters?: number | null;
  stockedSpeciesNames?: string[];
  onSplitSpecies: (speciesId?: string | null) => void;
  onAddBuddies: (speciesId?: string | null) => void;
  onOpenTempSettings: () => void;
  onAskAqua: (prompt: string) => void;
};

type RiskActionKind = 'split' | 'add_buddies' | 'temp' | 'ask_aqua';

function resolveRiskPresentation(item: InlineTankRiskItem, isEn: boolean): {
  title: string;
  fixLine: string;
  actionKind: RiskActionKind;
  actionLabel: string;
  dotColor: string;
} {
  const combined = `${item.group || ''} ${item.title} ${item.detail}`;
  const mainSubject = item.subjects?.[0];
  const fishName = mainSubject?.name || '';
  const isDanger = item.severity === 'danger' || item.severity === 'high' || /容量|缸长|追咬|攻击|掠食|海淡|盐度/.test(combined);
  const dotColor = isDanger ? 'bg-[#D9483B]' : 'bg-amber-500';

  // 1. Tank length / volume / space too small
  if (/缸长|容积|水体|空间|容量/.test(combined)) {
    const cmMatch = item.detail.match(/(\d+)\s*cm[\s\S]*?(\d+)\s*cm/i);
    const shortMetric = cmMatch ? `（${cmMatch[2]}cm < 建议 ${cmMatch[1]}cm）` : '';
    return {
      title: isEn ? item.title : `缸长偏短${shortMetric}`,
      fixLine: isEn
        ? `Move ${fishName || 'this species'} to a larger or separate tank.`
        : `建议给${fishName || '该物种'}换大缸或单独分缸`,
      actionKind: 'split',
      actionLabel: isEn ? '⇄ Split' : '⇄ 分缸',
      dotColor,
    };
  }

  // 2. Schooling / group size too small
  if (/群体|群游|同伴|数量还不够|至少\s*\d+\s*条/.test(combined)) {
    const minMatch = item.detail.match(/(\d+)\s*[条尾只]/);
    const qtySuffix =
      mainSubject?.quantity && minMatch
        ? `（${mainSubject.quantity}/${minMatch[1]} 尾）`
        : '';
    return {
      title: isEn
        ? item.title
        : `${fishName ? `${fishName}缺同伴` : '群体数量偏少'}${qtySuffix}`,
      fixLine: isEn
        ? 'Schooling species feel safer in a small group.'
        : '喜群游，再补几条更不怕生',
      actionKind: 'add_buddies',
      actionLabel: isEn ? '+ Buddies' : '＋ 补同伴',
      dotColor: 'bg-amber-500',
    };
  }

  // 3. Aggression / predation / saltwater-freshwater incompatibility
  if (/追咬|攻击|掠食|吞食|欺负|海淡|盐度|不建议混养/.test(combined)) {
    return {
      title: item.title,
      fixLine: isEn
        ? 'Separate incompatible tankmates to prevent injury.'
        : '建议尽快分缸隔开，避免追咬或受伤',
      actionKind: 'split',
      actionLabel: isEn ? '⇄ Split' : '⇄ 分缸',
      dotColor: 'bg-[#D9483B]',
    };
  }

  // 4. Temperature mismatch
  if (/水温|温度/.test(combined)) {
    const conciseDetail = item.detail.split(/[。；;]/)[0]?.trim() || item.detail;
    return {
      title: item.title,
      fixLine: conciseDetail.length > 32 ? `${conciseDetail.slice(0, 31)}…` : conciseDetail,
      actionKind: 'temp',
      actionLabel: isEn ? '🌡️ Temp' : '调水温',
      dotColor,
    };
  }

  // 5. pH / water chemistry / fallback
  const phRange = item.detail.match(/(\d+(?:\.\d+)?)\s*[–—\-~]\s*(\d+(?:\.\d+)?)/);
  const cleanDetail = item.detail.split(/[。；;]/)[0]?.trim() || item.detail;
  return {
    title: /pH/i.test(item.title) && !isEn ? '水质 pH 区间略窄' : item.title,
    fixLine:
      /pH/i.test(combined) && phRange && !isEn
        ? `同缸建议稳在 pH ${phRange[1]}–${phRange[2]}，少折腾水质`
        : cleanDetail.length > 32
          ? `${cleanDetail.slice(0, 31)}…`
          : cleanDetail,
    actionKind: 'ask_aqua',
    actionLabel: isEn ? 'Ask Aqua' : '问 Aqua',
    dotColor: 'bg-amber-500',
  };
}

function buildNaturalAskAquaPrompt(
  item: InlineTankRiskItem,
  tankVolumeLiters: number | null | undefined,
  stockedSpeciesNames: string[] | undefined,
  isEn: boolean,
): string {
  const combined = `${item.group || ''} ${item.title} ${item.detail}`;
  const subjectNames = (item.subjects ?? []).map((s) => s.name).filter(Boolean);
  const allNames =
    subjectNames.length >= 2
      ? subjectNames
      : (stockedSpeciesNames && stockedSpeciesNames.length >= 2
          ? stockedSpeciesNames
          : subjectNames.length > 0
            ? subjectNames
            : stockedSpeciesNames ?? []);
  const uniqueNames = Array.from(new Set(allNames));
  const roundedVol = tankVolumeLiters && tankVolumeLiters > 0 ? Math.round(tankVolumeLiters) : null;

  if (isEn) {
    const tankPrefix = roundedVol ? `My ${roundedVol}L tank` : 'My tank';
    const fishPart =
      uniqueNames.length >= 2
        ? ` keeps ${uniqueNames.slice(0, 2).join(' and ')}${uniqueNames.length > 2 ? ' (and others)' : ''} together`
        : uniqueNames.length === 1
          ? ` has ${uniqueNames[0]}`
          : '';
    const phRange = item.detail.match(/(\d+(?:\.\d+)?)\s*[–—\-~]\s*(\d+(?:\.\d+)?)/);
    const issuePart =
      /pH/i.test(combined) && phRange
        ? phRange[1] === phRange[2]
          ? `and flags that their pH ranges only meet at ${phRange[1]}`
          : `and flags a narrow pH overlap (${phRange[1]}–${phRange[2]})`
        : `and flags "${item.title}" (${item.detail.split(/[.;。；]/)[0]?.trim() || item.detail})`;
    return `${tankPrefix}${fishPart} ${issuePart}. What is the safest, lowest-fuss way to handle this at home?`;
  }

  const tankPrefix = roundedVol ? `我的 ${roundedVol}L 缸` : '我的鱼缸';
  const fishPart =
    uniqueNames.length >= 2
      ? `同时养了${uniqueNames.slice(0, 2).join('和')}${uniqueNames.length > 2 ? '等鱼' : ''}`
      : uniqueNames.length === 1
        ? `养了${uniqueNames[0]}`
        : '';

  const phRange = item.detail.match(/(\d+(?:\.\d+)?)\s*[–—\-~]\s*(\d+(?:\.\d+)?)/);
  const singlePhPoint = item.detail.match(/pH\s*(?:仅|只在|交集|边界)?\s*(\d+(?:\.\d+)?)/i);
  let issuePart: string;
  if (/pH/i.test(combined)) {
    if (phRange && phRange[1] === phRange[2]) {
      issuePart = `提示 pH 区间只在 ${phRange[1]} 边界相接`;
    } else if (/边界|相接|交集仅|仅.{0,4}\d/.test(combined) && (phRange || singlePhPoint)) {
      const point = phRange ? phRange[1] : singlePhPoint![1];
      issuePart = `提示 pH 区间只在 ${point} 边界相接`;
    } else if (phRange) {
      issuePart = `提示 pH 适宜区间交集偏窄（${phRange[1]}–${phRange[2]}）`;
    } else {
      issuePart = '提示水质 pH 区间交集偏窄';
    }
  } else {
    const cleanClause = item.detail.split(/[。；;]/)[0]?.trim() || item.title;
    issuePart = `提示${cleanClause}`;
  }

  return `${tankPrefix}${fishPart}，${issuePart}，家庭养鱼最稳妥怎么处理？`;
}

export function InlineTankRiskCard({
  risks,
  isEn,
  tankVolumeLiters,
  stockedSpeciesNames,
  onSplitSpecies,
  onAddBuddies,
  onOpenTempSettings,
  onAskAqua,
}: Props) {
  const actionableRisks = risks.filter((r) => r.severity !== 'info');
  if (actionableRisks.length === 0) return null;

  return (
    <section
      id="aquarium-inline-risks"
      aria-label={isEn ? 'Tank risks to address' : '待处理风险'}
      className="rounded-[16px] bg-white ring-1 ring-[#162A33]/[0.08] divide-y divide-[#162A33]/[0.07]"
    >
      {actionableRisks.map((item, idx) => {
        const subject = item.subjects?.[0];
        const fish = subject ? fishData.find((f) => f.id === subject.id) : null;
        const thumb = fish ? getSpeciesDisplayImage(fish) : null;
        const view = resolveRiskPresentation(item, isEn);

        const handleAction = () => {
          if (view.actionKind === 'split') {
            onSplitSpecies(subject?.id ?? null);
          } else if (view.actionKind === 'add_buddies') {
            onAddBuddies(subject?.id ?? null);
          } else if (view.actionKind === 'temp') {
            onOpenTempSettings();
          } else {
            onAskAqua(
              buildNaturalAskAquaPrompt(item, tankVolumeLiters, stockedSpeciesNames, isEn)
            );
          }
        };

        const buttonClass =
          view.actionKind === 'split'
            ? 'bg-[#162A33] text-white hover:bg-[#1E3F4B]'
            : view.actionKind === 'add_buddies'
              ? 'bg-[#E9F3F5] text-[#0E7490] hover:bg-[#DCECEF]'
              : 'bg-white text-[#162A33] ring-1 ring-[#162A33]/[0.14] hover:bg-[#F5F8FA]';

        return (
          <div
            key={`${item.title}-${idx}`}
            className="flex items-center justify-between gap-3 px-3.5 py-3"
          >
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              {thumb && (
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F4F7F8] p-1">
                  <img src={thumb} alt={subject?.name || ''} className="h-full w-full object-contain" loading="lazy" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className={`h-2 w-2 shrink-0 rounded-full ${view.dotColor}`} aria-hidden="true" />
                  <p className="truncate text-[13px] font-bold text-[#142730]">
                    {view.title}
                  </p>
                </div>
                <p className="mt-0.5 text-[11.5px] leading-snug text-[#647B86]">
                  {view.fixLine}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleAction}
              className={`inline-flex !h-8 !min-h-0 shrink-0 items-center justify-center rounded-[10px] px-3 text-[12px] font-semibold whitespace-nowrap transition active:scale-[0.97] cursor-pointer ${buttonClass}`}
            >
              {view.actionLabel}
            </button>
          </div>
        );
      })}
    </section>
  );
}
