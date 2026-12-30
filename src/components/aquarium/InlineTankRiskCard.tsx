import { useState } from 'react';
import { ChevronUp, HelpCircle } from 'lucide-react';
import { runtimeFishData as fishData } from '../../data/runtimeContentCatalog';
import { getSpeciesDisplayImage } from '../../lib/speciesVisual';
import { getCleanSpeciesProfile } from '../../services/aquarium/clean-profile.service';
import {
  getSpeciesSwimSpaceProfile,
  isWithinHomeSmallTankComfort,
} from '../../services/aquarium/tank-space-standard.service';
import type {
  AquariumCompatibilityRiskItem,
  StructuredRiskAction,
} from '../../services/aquarium/aquarium-compatibility-risk.service';

type Props = {
  risks: AquariumCompatibilityRiskItem[];
  isEn: boolean;
  tankVolumeLiters?: number;
  currentTemperature?: number;
  recommendedTempRange?: { min: number; max: number } | null;
  stockedSpeciesNames?: string[];
  onSplitSpecies: (speciesId?: string | null) => void;
  onAddBuddies: (speciesId?: string | null) => void;
  onOpenTempSettings: () => void;
  onOpenSizeSettings?: () => void;
  onAskAqua: (prompt: string) => void;
};

function resolveSmallTankComfort(
  speciesId: string | undefined,
  tankVolumeLiters?: number,
  tankLengthCm?: number,
): { isSoftAdvisory: boolean; isFastSwimmer: boolean } {
  if (!speciesId) return { isSoftAdvisory: false, isFastSwimmer: false };
  const sp = fishData.find((f) => f.id === speciesId);
  if (!sp) return { isSoftAdvisory: false, isFastSwimmer: false };
  const swim = getSpeciesSwimSpaceProfile(sp);
  if (swim.tier === 'fast_swimmer') {
    return { isSoftAdvisory: false, isFastSwimmer: true };
  }
  const clean = getCleanSpeciesProfile(sp, false);
  const isSoftAdvisory =
    clean.temperamentKey === 'peaceful'
    && isWithinHomeSmallTankComfort(sp, tankVolumeLiters, tankLengthCm);
  return { isSoftAdvisory, isFastSwimmer: false };
}

function renderStructuredRiskView(
  item: AquariumCompatibilityRiskItem,
  isEn: boolean,
  hasMergedSchoolingHint = false,
  tankVolumeLiters?: number,
  currentTemperature?: number,
  recommendedTempRange?: { min: number; max: number } | null,
): {
  title: string;
  fixLine: string;
  actionKind: StructuredRiskAction;
  actionLabel: string;
  dotColor: string;
  buttonStyle?: 'danger' | 'advisory' | 'teal' | 'outline';
} {
  const fishName = item.subjects?.[0]?.name || '';
  const primaryId = item.subjects?.[0]?.id;
  const m = item.metrics;
  const firstSentence = item.detail.split('。')[0]?.trim() || item.detail;
  const conciseDetail = firstSentence.length > 32 ? `${firstSentence.slice(0, 31)}…` : firstSentence;
  const tankLengthCm = m?.unit === 'cm' ? m.current : undefined;
  const effectiveVol = tankVolumeLiters ?? (m?.unit === 'L' ? m.current : undefined);
  const { isSoftAdvisory: isSoftSmallTankAdvisory, isFastSwimmer } = resolveSmallTankComfort(
    primaryId,
    effectiveVol,
    tankLengthCm,
  );

  switch (item.riskType) {
    case 'tank_length': {
      const suffix =
        m?.current != null && m?.required != null
          ? `（${m.current}cm < 文献建议 ${m.required}cm）`
          : '';
      return {
        title: isEn ? item.title : (isFastSwimmer ? `高速鱼游不开${suffix}` : `缸长偏紧凑${suffix}`),
        fixLine: isEn
          ? isFastSwimmer
            ? `Fast horizontal swimmer—needs at least 60cm length; consider a longer tank.`
            : isSoftSmallTankAdvisory
              ? `Home small tank is workable; literature prefers ${m?.required ?? 60}cm for wider swimming—keep stocking light.`
              : hasMergedSchoolingHint
                ? `Upgrade ${fishName || 'this species'}'s tank first before adding buddies.`
                : `Keep stocking light and consider a longer tank when convenient.`
          : isFastSwimmer
            ? `游速快、喜冲刺，建议 ≥60cm 长缸；当前缸长容易游不开`
            : isSoftSmallTankAdvisory
              ? `文献推荐 ${m?.required ?? 60}cm 更舒展；当前小缸可养，控好尾数与过滤即可`
              : hasMergedSchoolingHint
                ? '空间偏紧；建议优先扩缸或分缸，升级后再补同伴'
                : '建议控制尾数、留足游动区，有条件优先扩缸',
        actionKind: isSoftSmallTankAdvisory ? 'ask_aqua' : item.recommendedAction,
        actionLabel: isSoftSmallTankAdvisory
          ? (isEn ? 'Ask Aqua' : '问 Aqua')
          : (isEn ? '⇄ Split' : '⇄ 分缸'),
        dotColor: 'bg-amber-500',
        buttonStyle: isSoftSmallTankAdvisory ? 'outline' : 'advisory',
      };
    }
    case 'tank_volume': {
      const suffix =
        m?.current != null && m?.required != null
          ? `（${m.current}L < 文献建议 ${m.required}L）`
          : '';
      return {
        title: isEn ? item.title : `水体偏紧凑${suffix}`,
        fixLine: isEn
          ? isSoftSmallTankAdvisory
            ? `Home small tank is workable with steady filtration; literature prefers ${m?.required ?? 54}L for extra headroom.`
            : hasMergedSchoolingHint
              ? `Boost filtration and upgrade tank size before adding buddies.`
              : `Keep stocking light with steady filtration and water changes.`
          : isSoftSmallTankAdvisory
            ? `文献推荐 ${m?.required ?? 54}L 更宽松；当前小缸可养，稳住过滤和换水即可`
            : hasMergedSchoolingHint
              ? '空间偏紧；建议加强过滤并控制尾数，扩缸后再补同伴'
              : '建议加强过滤、勤换水并控制尾数',
        actionKind: isSoftSmallTankAdvisory ? 'ask_aqua' : item.recommendedAction,
        actionLabel: isSoftSmallTankAdvisory
          ? (isEn ? 'Ask Aqua' : '问 Aqua')
          : (isEn ? '⇄ Split' : '⇄ 分缸'),
        dotColor: 'bg-amber-500',
        buttonStyle: isSoftSmallTankAdvisory ? 'outline' : 'advisory',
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
    case 'temperature': {
      const cur = m?.current ?? currentTemperature;
      const minT = m?.min ?? recommendedTempRange?.min;
      const maxT = m?.max ?? recommendedTempRange?.max;
      const fmtTemp = (v: number) => Number(v.toFixed(1)).toString();
      const rangeText =
        cur != null && minT != null && maxT != null
          ? cur > maxT
            ? (isEn
                ? `${fmtTemp(cur)}°C is ${fmtTemp(cur - maxT)}°C high — lower toward ${fmtTemp(minT)}–${fmtTemp(maxT)}°C`
                : `当前 ${fmtTemp(cur)}°C 偏高 ${fmtTemp(cur - maxT)}°C，建议逐步调至 ${fmtTemp(minT)}–${fmtTemp(maxT)}°C`)
            : cur < minT
              ? (isEn
                  ? `${fmtTemp(cur)}°C is ${fmtTemp(minT - cur)}°C low — raise toward ${fmtTemp(minT)}–${fmtTemp(maxT)}°C`
                  : `当前 ${fmtTemp(cur)}°C 偏低 ${fmtTemp(minT - cur)}°C，建议逐步调至 ${fmtTemp(minT)}–${fmtTemp(maxT)}°C`)
              : (isEn
                  ? `Keep temp steady at ${fmtTemp(minT)}–${fmtTemp(maxT)}°C`
                  : `建议将水温稳在 ${fmtTemp(minT)}–${fmtTemp(maxT)}°C`)
          : minT != null && maxT != null
            ? (isEn
                ? `Target shared range: ${fmtTemp(minT)}–${fmtTemp(maxT)}°C`
                : `建议逐步调至共同适温 ${fmtTemp(minT)}–${fmtTemp(maxT)}°C`)
            : conciseDetail || (isEn
                ? 'Current temp is outside a species comfort range'
                : '部分鱼适温不同，建议调到共同范围');
      return {
        title: item.title,
        fixLine: rangeText,
        actionKind: item.recommendedAction,
        actionLabel: isEn ? 'Adjust temp' : '调水温',
        dotColor: item.severity === 'danger' ? 'bg-[#D9483B]' : 'bg-amber-500',
      };
    }
    case 'ph_water':
      return {
        title: isEn ? item.title : '水质 pH 区间略窄',
        fixLine:
          !isEn && m?.min != null && m?.max != null
            ? `同缸建议稳在 pH ${m.min}–${m.max}，少折腾水质`
            : !isEn && item.detail.includes('边界')
              ? '已审核 pH 仅在边界相接，长期稳水容错较低'
              : firstSentence,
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
  tankVolumeLiters,
  currentTemperature,
  recommendedTempRange,
  onSplitSpecies,
  onAddBuddies,
  onOpenTempSettings,
  onOpenSizeSettings,
  onAskAqua,
}: Props) {
  const [expandedKey, setExpandedKey] = useState<string | null>(null);
  const actionableRisks = risks.filter((r) => r.severity !== 'info');
  if (actionableRisks.length === 0) return null;

  // Space-before-schooling gating: if a species already needs a longer/larger tank,
  // merge its schooling hint into that space warning instead of offering a contradictory "+ 补同伴" action.
  const spaceBlockedSpeciesIds = new Set<string>();
  const schoolingSpeciesIds = new Set<string>();
  for (const r of actionableRisks) {
    const primaryId = r.subjects?.[0]?.id;
    if (!primaryId) continue;
    if (r.riskType === 'tank_length' || r.riskType === 'tank_volume') {
      spaceBlockedSpeciesIds.add(primaryId);
    } else if (r.riskType === 'schooling_group') {
      schoolingSpeciesIds.add(primaryId);
    }
  }
  const visibleRisks = actionableRisks.filter((r) => {
    if (r.riskType !== 'schooling_group') return true;
    const primaryId = r.subjects?.[0]?.id;
    return !primaryId || !spaceBlockedSpeciesIds.has(primaryId);
  });

  return (
    <section
      id="aquarium-inline-risks"
      aria-label={isEn ? 'Tank risks to address' : '待处理风险'}
      className="rounded-[16px] bg-white ring-1 ring-[#162A33]/[0.08] divide-y divide-[#162A33]/[0.07]"
    >
      {visibleRisks.map((item, idx) => {
        const subject = item.subjects?.[0];
        const fish = subject ? fishData.find((f) => f.id === subject.id) : null;
        const thumb = fish ? getSpeciesDisplayImage(fish) : null;
        const hasMergedSchoolingHint =
          (item.riskType === 'tank_length' || item.riskType === 'tank_volume')
          && Boolean(subject?.id && schoolingSpeciesIds.has(subject.id));
        const view = renderStructuredRiskView(
          item,
          isEn,
          hasMergedSchoolingHint,
          tankVolumeLiters,
          currentTemperature,
          recommendedTempRange,
        );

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
          view.buttonStyle === 'advisory'
            ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200 hover:bg-amber-100'
            : view.actionKind === 'split_tank'
              ? 'bg-[#162A33] text-white hover:bg-[#1E3F4B]'
              : view.actionKind === 'add_buddies'
                ? 'bg-[#E9F3F5] text-[#0E7490] hover:bg-[#DCECEF]'
                : 'bg-white text-[#162A33] ring-1 ring-[#162A33]/[0.14] hover:bg-[#F5F8FA]';

        const rowKey = `${item.riskType}-${item.title}-${idx}`;
        const isExpanded = expandedKey === rowKey;
        const subjectProfiles = (item.subjects ?? [])
          .map((s) => {
            const sp = fishData.find((f) => f.id === s.id);
            const clean = sp ? getCleanSpeciesProfile(sp, isEn) : null;
            return {
              id: s.id,
              name: s.name || sp?.name || '',
              tempText: clean?.hasTemp ? clean.tempText : '',
              phText: clean?.phText || '',
            };
          })
          .filter((s) => Boolean(s.name));
        const subjectNames = subjectProfiles.map((s) => s.name).join('、');
        const showPerSpeciesSpecs =
          (item.riskType === 'temperature' && subjectProfiles.some((s) => s.tempText))
          || (item.riskType === 'ph_water' && subjectProfiles.some((s) => s.phText));
        const detailAlreadyVisible =
          item.detail.replace(/。$/u, '').trim() === view.fixLine.replace(/…$/u, '').trim();

        return (
          <div
            key={rowKey}
            data-risk-type={item.riskType}
            className="px-3.5 py-3"
          >
            <div className="flex items-center justify-between gap-3">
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
                    <button
                      type="button"
                      onClick={() => setExpandedKey(isExpanded ? null : rowKey)}
                      aria-expanded={isExpanded}
                      className="inline-flex !h-5 !min-h-0 shrink-0 items-center gap-0.5 rounded-full px-1.5 text-[10.5px] font-medium text-[#6C828C] transition hover:bg-[#F1F5F7] hover:text-[#162A33] cursor-pointer"
                    >
                      {isExpanded ? (
                        <ChevronUp className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <HelpCircle className="h-3 w-3" aria-hidden="true" />
                      )}
                      <span>{isExpanded ? (isEn ? 'Hide' : '收起') : (isEn ? 'Why' : '原因')}</span>
                    </button>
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

            {isExpanded && (
              <div className="mt-2.5 space-y-1.5 rounded-xl bg-[#F5F8FA] px-3 py-2.5 text-[11.5px] leading-relaxed text-[#415963] ring-1 ring-[#162A33]/[0.06]">
                {showPerSpeciesSpecs ? (
                  <div className="space-y-1">
                    {subjectProfiles.map((s) => {
                      const spec = item.riskType === 'temperature' ? s.tempText : s.phText;
                      if (!spec) return null;
                      return (
                        <div key={s.id} className="flex items-center justify-between gap-2 tabular-nums">
                          <span className="font-medium text-[#142730]">{s.name}</span>
                          <span className="text-[#566F7A]">
                            {item.riskType === 'temperature'
                              ? (isEn ? `Ideal ${spec}` : `适温 ${spec}`)
                              : spec}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  !detailAlreadyVisible && <p>{item.whyDetail || item.detail}</p>
                )}
                {!showPerSpeciesSpecs && subjectNames && (
                  <p className="text-[11px] text-[#647B86]">
                    {isEn ? `Affected: ${subjectNames}` : `涉及生物：${subjectNames}`}
                  </p>
                )}
                {item.riskType === 'temperature' && (
                  <p className="text-[11px] text-[#647B86]">
                    {isEn
                      ? 'Adjust gradually toward the overlap range, or split tanks if needs diverge.'
                      : '建议把水温缓慢调到两者重合区，相差太大可考虑分缸。'}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() =>
                    onAskAqua(
                      isEn
                        ? `My tank shows "${item.title}": ${item.detail}. Why does this happen and what is the simplest home-friendly way to handle it?`
                        : `我的鱼缸提示「${item.title}」（${item.detail}），为什么会这样、家庭养鱼最稳妥的处理办法是什么？`,
                    )
                  }
                  className="inline-flex !h-auto !min-h-0 items-center text-[11px] font-semibold text-[#0E7490] hover:underline cursor-pointer"
                >
                  {isEn ? 'Ask Aqua for details ›' : '问 Aqua 详细了解 ›'}
                </button>
              </div>
            )}
          </div>
        );
      })}
    </section>
  );
}
