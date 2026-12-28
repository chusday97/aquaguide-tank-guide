import { runtimeFishData as fishData } from '../../data/runtimeContentCatalog';
import { getSpeciesDisplayImage } from '../../lib/speciesVisual';
import type {
  AquariumCompatibilityRiskItem,
  StructuredRiskAction,
} from '../../services/aquarium/aquarium-compatibility-risk.service';

type Props = {
  risks: AquariumCompatibilityRiskItem[];
  isEn: boolean;
  tankVolumeLiters?: number;
  stockedSpeciesNames?: string[];
  onSplitSpecies: (speciesId?: string | null) => void;
  onAddBuddies: (speciesId?: string | null) => void;
  onOpenTempSettings: () => void;
  onOpenSizeSettings?: () => void;
  onAskAqua: (prompt: string) => void;
};

function renderStructuredRiskView(
  item: AquariumCompatibilityRiskItem,
  isEn: boolean,
): {
  title: string;
  fixLine: string;
  actionKind: StructuredRiskAction;
  actionLabel: string;
  dotColor: string;
} {
  const fishName = item.subjects?.[0]?.name || '';
  const m = item.metrics;
  const firstSentence = item.detail.split('。')[0]?.trim() || item.detail;
  const conciseDetail = firstSentence.length > 32 ? `${firstSentence.slice(0, 31)}…` : firstSentence;

  switch (item.riskType) {
    case 'tank_length': {
      const suffix =
        m?.current != null && m?.required != null
          ? `（${m.current}cm < 建议 ${m.required}cm）`
          : '';
      return {
        title: isEn ? item.title : `缸长偏短${suffix}`,
        fixLine: isEn
          ? `Move ${fishName || 'this species'} to a longer or separate tank.`
          : `建议给${fishName || '该物种'}换大缸或单独分缸`,
        actionKind: item.recommendedAction,
        actionLabel: isEn ? '⇄ Split' : '⇄ 分缸',
        dotColor: 'bg-[#D9483B]',
      };
    }
    case 'tank_volume': {
      const suffix =
        m?.current != null && m?.required != null
          ? `（${m.current}L < 建议 ${m.required}L）`
          : '';
      return {
        title: isEn ? item.title : `水体空间偏紧${suffix}`,
        fixLine: isEn
          ? `Move ${fishName || 'this species'} to a larger or separate tank.`
          : `建议给${fishName || '该物种'}换大缸或分缸减负`,
        actionKind: item.recommendedAction,
        actionLabel: isEn ? '⇄ Split' : '⇄ 分缸',
        dotColor: 'bg-[#D9483B]',
      };
    }
    case 'schooling_group': {
      const suffix =
        m?.current != null && m?.required != null
          ? `（${m.current}/${m.required} 尾）`
          : '';
      return {
        title: isEn
          ? item.title
          : `${fishName ? `${fishName}缺同伴` : '群体数量偏少'}${suffix}`,
        fixLine: isEn
          ? 'Schooling species feel safer in a small group.'
          : '喜群游，再补几条更不怕生',
        actionKind: item.recommendedAction,
        actionLabel: isEn ? '+ Buddies' : '＋ 补同伴',
        dotColor: 'bg-amber-500',
      };
    }
    case 'predation_aggression':
    case 'life_stage':
    case 'salinity_water_type':
      return {
        title: item.title,
        fixLine: isEn
          ? 'Separate incompatible tankmates into different tanks.'
          : '建议尽快分缸隔开，避免受伤或水体不适配',
        actionKind: item.recommendedAction,
        actionLabel: isEn ? '⇄ Split' : '⇄ 分缸',
        dotColor: 'bg-[#D9483B]',
      };
    case 'temperature':
      return {
        title: item.title,
        fixLine: conciseDetail,
        actionKind: item.recommendedAction,
        actionLabel: isEn ? 'Temp' : '调水温',
        dotColor: item.severity === 'danger' ? 'bg-[#D9483B]' : 'bg-amber-500',
      };
    case 'ph_water':
      return {
        title: isEn ? item.title : '水质 pH 区间略窄',
        fixLine:
          !isEn && m?.min != null && m?.max != null
            ? `同缸建议稳在 pH ${m.min}–${m.max}，少折腾水质`
            : conciseDetail,
        actionKind: item.recommendedAction,
        actionLabel: isEn ? 'Ask Aqua' : '问 Aqua',
        dotColor: 'bg-amber-500',
      };
    case 'gh_hardness':
      return {
        title: item.title,
        fixLine: conciseDetail,
        actionKind: item.recommendedAction,
        actionLabel: isEn ? 'Ask Aqua' : '问 Aqua',
        dotColor: item.severity === 'danger' ? 'bg-[#D9483B]' : 'bg-amber-500',
      };
    case 'missing_info':
      return {
        title: item.title,
        fixLine: conciseDetail,
        actionKind: item.recommendedAction,
        actionLabel:
          item.recommendedAction === 'edit_tank_size'
            ? (isEn ? 'Tank size' : '补缸尺寸')
            : item.recommendedAction === 'adjust_temp'
              ? (isEn ? 'Set temp' : '设水温')
              : (isEn ? 'Ask Aqua' : '问 Aqua'),
        dotColor: 'bg-amber-500',
      };
    default:
      return {
        title: item.title,
        fixLine: conciseDetail,
        actionKind: item.recommendedAction,
        actionLabel: isEn ? 'Ask Aqua' : '问 Aqua',
        dotColor: item.severity === 'danger' ? 'bg-[#D9483B]' : 'bg-amber-500',
      };
  }
}

export function InlineTankRiskCard({
  risks,
  isEn,
  onSplitSpecies,
  onAddBuddies,
  onOpenTempSettings,
  onOpenSizeSettings,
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
        const view = renderStructuredRiskView(item, isEn);

        const handleAction = () => {
          if (view.actionKind === 'split_tank') {
            onSplitSpecies(subject?.id ?? null);
          } else if (view.actionKind === 'add_buddies') {
            onAddBuddies(subject?.id ?? null);
          } else if (view.actionKind === 'adjust_temp') {
            onOpenTempSettings();
          } else if (view.actionKind === 'edit_tank_size') {
            (onOpenSizeSettings ?? onOpenTempSettings)();
          } else {
            onAskAqua(
              isEn
                ? `My tank shows "${item.title}": ${item.detail}. What is the simplest home-friendly way to handle this?`
                : `我的鱼缸提示「${item.title}」（${item.detail}），家庭养鱼最稳妥的处理办法是什么？`,
            );
          }
        };

        const buttonClass =
          view.actionKind === 'split_tank'
            ? 'bg-[#162A33] text-white hover:bg-[#1E3F4B]'
            : view.actionKind === 'add_buddies'
              ? 'bg-[#E9F3F5] text-[#0E7490] hover:bg-[#DCECEF]'
              : 'bg-white text-[#162A33] ring-1 ring-[#162A33]/[0.14] hover:bg-[#F5F8FA]';

        return (
          <div
            key={`${item.riskType}-${item.title}-${idx}`}
            data-risk-type={item.riskType}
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
