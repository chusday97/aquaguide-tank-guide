import { ArrowUpRight, ChevronRight } from 'lucide-react';
import { runtimeFishData as fishData } from '../../data/runtimeContentCatalog';
import { getCleanSpeciesProfile } from '../../services/aquarium/clean-profile.service';
import type { Fish } from '../../types';
import { getSpeciesDisplayImage } from '../../lib/speciesVisual';
import { evaluateCompatibilityDecision } from '../../modules/knowledge/compatibilityKnowledge';

const parseRange = (raw: unknown): [number, number] | null => {
  const m = String(raw ?? '').match(/\d+(?:\.\d+)?/gu)?.map(Number) ?? [];
  return m.length >= 2 && m[1] >= m[0] ? [m[0], m[1]] : null;
};

const mapTempZh = (t?: string) => {
  if (!t) return '温和';
  if (t === 'Peaceful') return '温和';
  if (t === 'Territorial') return '有领地性';
  if (t === 'Aggressive') return '凶猛';
  if (t === 'Semi-Aggressive' || t === 'Semi-aggressive') return '略具攻击性';
  return t;
};

const resolveMentionedFish = (
  question: string,
  mentionedSpeciesIds?: string[],
): Fish[] => {
  const found: Fish[] = [];
  const seen = new Set<string>();
  const push = (f?: Fish) => {
    if (f && !seen.has(f.id)) {
      seen.add(f.id);
      found.push(f);
    }
  };
  if (mentionedSpeciesIds?.length) {
    for (const id of mentionedSpeciesIds) {
      push(fishData.find(f => f.id === id));
    }
  }
  if (found.length === 0 && question) {
    const sorted = [...fishData].sort((a, b) => b.name.length - a.name.length);
    for (const f of sorted) {
      if (f.name.length >= 2 && question.includes(f.name)) {
        push(f);
        if (found.length >= 2) break;
      }
    }
  }
  return found.slice(0, 2);
};

type FolkAliasGroup = {
  /** Trigger when user uses the broad folk term without the exact species name */
  trigger: RegExp;
  exactExclude?: RegExp;
  label: string;
  /** Keywords matched against fishData.name in priority order */
  candidateKeywords: string[];
};

const AMBIGUOUS_FOLK_GROUPS: FolkAliasGroup[] = [
  {
    trigger: /天使鱼|另一种天使|神仙鱼/u,
    exactExclude: /彩色天使鱼|彩色裙鱼|埃及神仙|七彩神仙|蓝环神仙|血钻神仙|熊猫神仙/u,
    label: '天使鱼 / 神仙鱼',
    candidateKeywords: ['彩色天使鱼', '天使鱼（神仙鱼）', '埃及神仙', '七彩神仙鱼'],
  },
  {
    trigger: /鹦鹉鱼|另一种鹦鹉/u,
    exactExclude: /迷你鹦鹉|金刚鹦鹉|血鹦鹉/u,
    label: '鹦鹉鱼',
    candidateKeywords: ['迷你鹦鹉鱼', '血鹦鹉', '金刚鹦鹉鱼'],
  },
  {
    trigger: /(?:^|[^尾国泰])斗鱼|另一种斗鱼/u,
    exactExclude: /泰国斗鱼|圆尾斗鱼|黑叉尾斗鱼|中国斗鱼/u,
    label: '斗鱼',
    candidateKeywords: ['泰国斗鱼', '圆尾斗鱼', '黑叉尾斗鱼'],
  },
  {
    trigger: /(?:^|[^猫啡白珠])鼠鱼|另一种鼠鱼/u,
    exactExclude: /熊猫鼠|咖啡鼠|白鼠|珍珠鼠/u,
    label: '鼠鱼',
    candidateKeywords: ['熊猫鼠', '咖啡鼠', '珍珠鼠', '白鼠'],
  },
];

export function CareQaDisambiguationCard({
  question,
  isEn,
  onPickSpecies,
  onDescribeOwn,
}: {
  question: string;
  isEn: boolean;
  onPickSpecies?: (speciesName: string) => void;
  onDescribeOwn?: () => void;
}) {
  if (isEn || !onPickSpecies) return null;
  const isCorrection = /另一种|不是这种|不是这个|搞错了|不是它/u.test(question);
  const group = AMBIGUOUS_FOLK_GROUPS.find(g => {
    if (!g.trigger.test(question)) return false;
    if (!isCorrection && g.exactExclude?.test(question)) return false;
    return true;
  });
  if (!group) return null;

  const candidates: Fish[] = [];
  const seen = new Set<string>();
  for (const kw of group.candidateKeywords) {
    const match = fishData.find(f => f.name.includes(kw) && !seen.has(f.id));
    if (match) {
      seen.add(match.id);
      candidates.push(match);
    }
  }
  if (candidates.length < 2) return null;

  return (
    <div
      data-ui-block="care-qa-disambiguation-card"
      className="mb-3 rounded-[18px] bg-white p-3.5 shadow-[0_4px_16px_rgba(30,63,75,0.06)]"
    >
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <span className="text-[12.5px] font-extrabold text-[#1E3F4B]">
          🔍 民间叫「{group.label}」的有好几种，你养的是哪一种？
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {candidates.slice(0, 4).map(f => (
          <button
            key={f.id}
            type="button"
            onClick={() => onPickSpecies(f.name)}
            className="flex flex-col items-center rounded-[14px] bg-[#F7F9FA] p-2.5 text-center transition-all hover:bg-[#EAF3F6] active:scale-98 cursor-pointer"
          >
            <img
              src={getSpeciesDisplayImage(f)}
              alt={f.name}
              className="mb-1.5 h-10 w-16 object-contain"
              referrerPolicy="no-referrer"
            />
            <span className="text-[12.5px] font-extrabold text-[#1E3F4B] leading-tight line-clamp-1">
              {f.name}
            </span>
            <span className="mt-0.5 text-[11px] text-slate-500">
              {(() => {
                const clean = getCleanSpeciesProfile(f, false);
                return `${clean.hasTemp ? clean.tempText : '—'} · ${clean.temperamentLabel}`;
              })()}
            </span>
          </button>
        ))}
      </div>
      {onDescribeOwn && (
        <button
          type="button"
          onClick={onDescribeOwn}
          className="mt-2.5 w-full rounded-full bg-[#F4F5F3] py-2 text-[12px] font-bold text-slate-600 hover:bg-slate-200/70 transition-colors cursor-pointer"
        >
          都不是？点这里描述它的颜色和体型
        </button>
      )}
    </div>
  );
}

export function CareQaInlineSpeciesCard({
  question,
  mentionedSpeciesIds,
  isEn,
  onOpenSpecies,
  onOpenCompatibility,
}: {
  question: string;
  mentionedSpeciesIds?: string[];
  isEn: boolean;
  onOpenSpecies?: (speciesId: string) => void;
  onOpenCompatibility?: (speciesIds?: string[]) => void;
}) {
  const species = resolveMentionedFish(question, mentionedSpeciesIds);
  if (species.length === 0) return null;

  // Single species compact profile card
  if (species.length === 1) {
    const f = species[0];
    return (
      <button
        type="button"
        onClick={() => onOpenSpecies?.(f.id)}
        className="mb-3 flex w-full items-center justify-between gap-3 rounded-[18px] bg-white px-3.5 py-3 text-left shadow-[0_4px_16px_rgba(30,63,75,0.06)] transition-all hover:bg-[#F7FAFB] cursor-pointer"
      >
        <div className="flex items-center gap-3 min-w-0">
          <img
            src={getSpeciesDisplayImage(f)}
            alt={f.name}
            className="h-10 w-14 shrink-0 object-contain"
            referrerPolicy="no-referrer"
          />
          <div className="min-w-0">
            <div className="text-[14px] font-extrabold text-[#1E3F4B] truncate">{f.name}</div>
            <div className="text-[12px] text-slate-500 mt-0.5 truncate">
              {(() => {
                const clean = getCleanSpeciesProfile(f, isEn);
                return `🌡️ ${clean.hasTemp ? clean.tempText : '—'} · 💧 ${clean.phText || 'pH —'} · ${clean.temperamentLabel}`;
              })()}
            </div>
          </div>
        </div>
        <span className="inline-flex shrink-0 items-center gap-0.5 text-[12px] font-bold text-[#1E3F4B]">
          <span>{isEn ? 'Specs' : '图鉴'}</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </span>
      </button>
    );
  }

  // Two-species inline visual compatibility card
  const [a, b] = species;
  const cleanA = getCleanSpeciesProfile(a, isEn);
  const cleanB = getCleanSpeciesProfile(b, isEn);
  const tA: [number, number] | null = cleanA.tempRange ? [cleanA.tempRange.min, cleanA.tempRange.max] : null;
  const tB: [number, number] | null = cleanB.tempRange ? [cleanB.tempRange.min, cleanB.tempRange.max] : null;
  const pA: [number, number] | null = cleanA.phRange ? [cleanA.phRange.min, cleanA.phRange.max] : null;
  const pB: [number, number] | null = cleanB.phRange ? [cleanB.phRange.min, cleanB.phRange.max] : null;

  const sharedT: [number, number] | null =
    tA && tB && Math.max(tA[0], tB[0]) <= Math.min(tA[1], tB[1])
      ? [Math.max(tA[0], tB[0]), Math.min(tA[1], tB[1])]
      : null;
  const sharedP: [number, number] | null =
    pA && pB && Math.max(pA[0], pB[0]) <= Math.min(pA[1], pB[1])
      ? [Math.max(pA[0], pB[0]), Math.min(pA[1], pB[1])]
      : null;

  // All verdicts come from the same canonical Domain rules as the main lab.
  // Raw catalog ranges below are illustrative, not independent authorization.
  const decision = evaluateCompatibilityDecision({
    items: [
      { species: a, quantity: 1, origin: 'candidate' },
      { species: b, quantity: 1, origin: 'candidate' },
    ],
  });
  const phEdge = Boolean(sharedP && sharedP[0] === sharedP[1]);
  const tone: 'good' | 'warn' | 'bad' | 'unknown' =
    decision.status === 'compatible' ? 'good' :
    decision.status === 'caution' ? 'warn' :
    decision.status === 'not_recommended' ? 'bad' : 'unknown';
  const topBadge = {
    compatible: isEn ? '🟢 Compatible · screening only' : '🟢 可混养 · 仅初筛',
    caution: isEn ? '🟡 Use caution' : '🟡 谨慎混养 · 核对条件',
    not_recommended: isEn ? '🔴 Not recommended' : '🔴 不推荐混养',
    insufficient_data: isEn ? '⚪ More evidence needed' : '⚪ 资料不足 · 待核验',
  }[decision.status];
  const midPill = {
    compatible: isEn ? 'Screening' : '初筛',
    caution: isEn ? 'Caution' : '谨慎',
    not_recommended: isEn ? 'Conflict' : '冲突',
    insufficient_data: isEn ? 'Unknown' : '待核验',
  }[decision.status];

  const badgeClass =
    tone === 'bad'
      ? 'bg-rose-100 text-rose-800'
      : tone === 'warn'
        ? 'bg-amber-100 text-amber-900'
        : tone === 'unknown' ? 'bg-slate-100 text-slate-700' : 'bg-[#F4F7F8] text-[#1E3F4B]';
  const lineClass =
    tone === 'bad'
      ? 'border-rose-500 border-dashed'
      : tone === 'warn'
        ? 'border-amber-500 border-dashed'
        : tone === 'unknown' ? 'border-slate-300 border-dashed' : 'border-[#1E3F4B]/50 border-solid';

  return (
    <div
      data-ui-block="care-qa-inline-species-card"
      className="mb-3 rounded-[18px] bg-white p-3.5 shadow-[0_4px_16px_rgba(30,63,75,0.06)]"
    >
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11.5px] font-extrabold ${badgeClass}`}>
          {topBadge}
        </span>
        <button
          type="button"
          onClick={() => onOpenCompatibility?.([a.id, b.id])}
          className="inline-flex items-center gap-0.5 text-[11.5px] font-bold text-[#1E3F4B] hover:underline cursor-pointer"
        >
          <span>{isEn ? 'Open Lab' : '去实验室详测'}</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-[14px] bg-[#F7F9FA] px-2 py-2.5">
        <div className="text-center min-w-0">
          <img
            src={getSpeciesDisplayImage(a)}
            alt={a.name}
            className="mx-auto mb-1 h-9 w-14 object-contain"
            referrerPolicy="no-referrer"
          />
          <div className="text-[13px] font-extrabold text-[#1E3F4B] truncate">{a.name}</div>
          <div className="text-[10.5px] text-slate-500 truncate mt-0.5">
            {cleanA.hasTemp ? cleanA.tempText : '—'} · {cleanA.phText || 'pH —'}
          </div>
        </div>

        <div className="flex flex-col items-center gap-1 px-0.5">
          <span className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold whitespace-nowrap ${badgeClass}`}>
            {midPill}
          </span>
          <div className={`w-10 border-t-2 ${lineClass}`} />
        </div>

        <div className="text-center min-w-0">
          <img
            src={getSpeciesDisplayImage(b)}
            alt={b.name}
            className="mx-auto mb-1 h-9 w-14 object-contain"
            referrerPolicy="no-referrer"
          />
          <div className="text-[13px] font-extrabold text-[#1E3F4B] truncate">{b.name}</div>
          <div className="text-[10.5px] text-slate-500 truncate mt-0.5">
            {cleanB.hasTemp ? cleanB.tempText : '—'} · {cleanB.phText || 'pH —'}
          </div>
        </div>
      </div>

      {(sharedT || sharedP) && (
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2 text-[11.5px] font-semibold text-slate-500">
          <span>
            🌡️ {isEn ? 'Shared temp ' : '共同水温 '}
            <strong className="text-[#1E3F4B]">
              {sharedT ? `${sharedT[0]}–${sharedT[1]}°C` : (isEn ? 'No overlap' : '无交集')}
            </strong>
          </span>
          <span>
            💧 {isEn ? 'Catalog pH overlap (verify) ' : '目录 pH 交集（待核验） '}
            <strong className="text-[#1E3F4B]">
              {sharedP
                ? (sharedP[0] === sharedP[1] ? `pH ${sharedP[0]}` : `pH ${sharedP[0]}–${sharedP[1]}`)
                : (isEn ? 'Gap' : '有偏差')}
            </strong>
          </span>
        </div>
      )}
      {phEdge && (
        <p data-ui-block="care-qa-inline-ph-margin-warning" className="mt-2 text-xs text-amber-800">
          {isEn ? 'Only one pH boundary point overlaps; there is no stable adjustment margin.' : '共同 pH 仅在一个边界点相交，没有稳定的调整余量。'}
        </p>
      )}
      <p data-ui-block="care-qa-inline-not-stocking-permission" className="mt-2 text-[11px] text-slate-500">
        {isEn ? 'Species-level screening only; verify reviewed evidence and actual tank conditions before stocking.' : '仅作物种初筛；是否能入缸需核对已审核依据与实际鱼缸条件。'}
      </p>
    </div>
  );
}

type InlineGuideItem = {
  guideId: string;
  test: RegExp;
  icon: string;
  tag: string;
  title: string;
  sub: string;
};

const INLINE_CARE_GUIDES: InlineGuideItem[] = [
  {
    guideId: 'care_17',
    test: /鱼苗|小鱼|育苗|开口/u,
    icon: '🍼',
    tag: '站内图文指南',
    title: '刚出生的小鱼苗开口喂食（育苗保活）',
    sub: '弱水流防吸过滤与开口投喂要点 · 1 分钟看完',
  },
  {
    guideId: 'care_06',
    test: /油膜|泡沫/u,
    icon: '🫧',
    tag: '站内图文指南',
    title: '水面产生大量难消泡沫与油膜',
    sub: '区分泡巢与油膜，轻柔吸除表面浮沫',
  },
  {
    guideId: 'care_21',
    test: /困水|换水|余氯|除氯|自来水/u,
    icon: '💧',
    tag: '站内图文指南',
    title: '新手安全换水与困水 3 步法',
    sub: '避免温差休克与余氯中毒 · 1 分钟看完',
  },
  {
    guideId: 'care_09',
    test: /氨|亚硝酸盐|浮头|缺氧|躲在角落|不爱游|喘/u,
    icon: '🫧',
    tag: '急救排查指南',
    title: '鱼群浮头与缺氧应急排查',
    sub: '先增氧停食，再核查过滤与水质指标',
  },
  {
    guideId: 'care_10',
    test: /白点|烂尾|蒙眼|水霉|充血|生病|隔离/u,
    icon: '🩺',
    tag: '常见病症指南',
    title: '常见鱼病识别与温和隔离处理',
    sub: '先稳水质再对症处理，少走弯路',
  },
  {
    guideId: 'care_03',
    test: /开缸|养水|硝化细菌|滤材|过滤棉/u,
    icon: '🔄',
    tag: '开缸必修指南',
    title: '新手开缸养水与过滤系统维护',
    sub: '建立稳定硝化系统，让鱼缸清澈不翻车',
  },
  {
    guideId: 'care_08',
    test: /水草|融叶|爆藻|光照|开灯/u,
    icon: '🌿',
    tag: '水草养护指南',
    title: '缸壁与水草爆藻温和清理',
    sub: '轻柔清藻并复查光照与营养盐',
  },
];

export function CareQaInlineGuideCard({
  question,
  answer,
  mentionedSpeciesIds,
  isEn,
  onOpenGuide,
}: {
  question: string;
  answer: string;
  mentionedSpeciesIds?: string[];
  isEn: boolean;
  onOpenGuide?: (guideId: string) => void;
}) {
  if (isEn) return null;
  // Don't stack a care guide card when a 2-species compatibility card is already shown
  const species = resolveMentionedFish(question, mentionedSpeciesIds);
  if (species.length >= 2) return null;

  // Match strictly against the user's actual question so casual mentions in the AI reply
  // (e.g. "密度与换水风险") never inject an unrelated care guide card.
  const matched = INLINE_CARE_GUIDES.find(g => g.test.test(question));
  if (!matched) return null;

  return (
    <button
      type="button"
      onClick={() => onOpenGuide?.(matched.guideId)}
      data-ui-block="care-qa-inline-guide-card"
      className="mt-3 flex w-full items-center gap-3 rounded-[16px] bg-white px-3.5 py-3 text-left shadow-[0_3px_14px_rgba(30,63,75,0.06)] transition-all hover:bg-[#F7FAFB] cursor-pointer"
    >
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#E6F4F7] to-[#CBE6EC] text-xl">
        {matched.icon}
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-[11px] font-bold text-teal-700">{matched.tag}</div>
        <div className="text-[13.5px] font-extrabold text-[#1E3F4B] truncate mt-0.5">{matched.title}</div>
        <div className="text-[11.5px] text-slate-500 truncate mt-0.5">{matched.sub}</div>
      </div>
      <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
    </button>
  );
}
