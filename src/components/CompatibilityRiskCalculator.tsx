import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, ArrowLeft, CheckCircle2, ChevronDown, ChevronRight, Loader2, Search, X, Sparkles, Scale, ShieldCheck, Zap, Thermometer, Ruler, Swords, Droplets, Box, Layers } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { fishData } from '../data/fishData';
import { getCompatibilityMissingExplanation } from '../services/compatibility/compatibility-missing-explanation.service';
import { getCompatibilityScreenedAlternatives } from '../services/compatibility/compatibility-alternative-screening.service';
import { selectCalculatorAquarium } from '../services/aquarium/aquarium-selection.service';
import i18n from '../i18n';
import { getLocalizedAquariumName, englishTranslations } from '../i18n/localizeData';
import { autoTranslations } from '../i18n/localizeDataAuto';

const getSpeciesNameLocalized = (species: any, isEn = false): string => {
  if (!species) return '';
  if (!isEn) return species.name || '';
  if (species.scientificName) return species.scientificName;
  const id = species.id || '';
  if (autoTranslations[id]?.name) return autoTranslations[id].name;
  if (englishTranslations[id]?.name) return englishTranslations[id].name;
  return species.name || '';
};

const getSubstrateLocalized = (val: string | undefined, isEn = false): string => {
  if (!val) return isEn ? 'None' : '无';
  if (!isEn) return val;
  const map: Record<string, string> = {
    '河沙': 'River Sand',
    '溪流砂': 'Stream Sand',
    '化妆砂': 'Cosmetic Sand',
    '水草泥': 'Aqua Soil',
    '黑金沙': 'Black Quartz Sand',
    '陶粒': 'Ceramsite Substrate',
    '碎石': 'Gravel Pebbles',
    '鹅卵石': 'Smooth Cobblestone',
    '珊瑚砂': 'Coral Sand',
    '无': 'None',
  };
  return map[val] || val;
};

const getFilterLocalized = (val: string | undefined, isEn = false): string => {
  if (!val) return isEn ? 'None' : '无';
  if (!isEn) return val;
  const map: Record<string, string> = {
    '瀑布过滤': 'Hang-on-Back Filter',
    '桶滤': 'Canister Filter',
    '上滤': 'Top Filter',
    '海绵过滤': 'Sponge Filter',
    '无': 'None',
  };
  return map[val] || val;
};

const getLightLocalized = (val: string | undefined, isEn = false): string => {
  if (!val) return isEn ? 'None' : '无';
  if (!isEn) return val;
  const map: Record<string, string> = {
    '普通灯': 'Standard LED Light',
    '水草灯': 'Planted Spectrum Light',
    '海水灯': 'Reef Coral Light',
    '无': 'None',
  };
  return map[val] || val;
};

const getTemperamentLocalized = (val: string | undefined, isEn = false): string => {
  if (!val) return isEn ? 'Peaceful' : '温和';
  if (!isEn) return val;
  const map: Record<string, string> = {
    '温和': 'Peaceful',
    '有领地意识': 'Territorial',
    '具攻击性': 'Aggressive',
    '谨慎': 'Cautious',
  };
  return map[val] || val;
};

const getHousingModeLocalized = (val: string | undefined, isEn = false): string => {
  if (!val) return isEn ? 'Not verified' : '待核验';
  if (!isEn) return val;
  const map: Record<string, string> = {
    '适合混养': 'Compatible',
    '谨慎混养': 'Caution Mix',
    '建议单养': 'Single Specimen',
  };
  return map[val] || val;
};

const getCareLevelLocalized = (val: string | undefined, isEn = false): string => {
  if (!val) return isEn ? 'Easy' : '简单';
  if (!isEn) return val;
  const map: Record<string, string> = {
    '简单': 'Easy',
    '中等': 'Moderate',
    '困难': 'Advanced',
  };
  return map[val] || val;
};

import type { Aquarium, Fish, CompatibilityLifeStage } from '../types';
import { getCareTaxonomyPath, getLifeType } from '../modules/species/species.service';
import { getSpeciesDisplayImage, getSpeciesImageClass, getSpeciesImageSurfaceClass } from '../lib/speciesVisual';
import { getAquariumVolumeLiters, getCurrentLivestockForAquarium } from '../lib/speciesFitEngine';
import { getTankCompatibilityAddPolicy, type TankCompatibilityResult, type TankCompatibilityStatus } from '../lib/tankCompatibilityEngine';
import { evaluateCompatibilityDecision, type CompatibilityItem } from '../modules/knowledge/compatibilityKnowledge';
import type { CompatibilityDecision } from '../modules/knowledge/knowledge.types';
import { VisualResultCard } from './visual-results/VisualResultCard';
import { buildCompatibilityVisualResult } from './visual-results/visual-result.adapters';
import { recordTankCompatibility } from '../services/compatibility/compatibility-records.service';
import { trackSessionEvent } from '../services/analytics/session-events.service';
import { getCompatibilityPreviewSpecies } from '../services/compatibility/compatibility-preview.service';
import { addSpeciesFavorite, getSpeciesFavoriteIds } from '../services/favorites/favorites.service';
import { getCompatibilityPresentation } from '../services/compatibility/compatibility-presentation.service';
import { selectVisibleCompatibilityCautions } from '../lib/compatibility/rule-semantics';
import { applyCompatibilityStabilityConfirmation, type CompatibilityStabilityConfirmation } from '../services/compatibility/compatibility-stability.service';
import { isCompatibilityCalculatorSelectableSpecies } from '../services/compatibility/compatibility-domain-scope.service';
import { trackCompatibilityBadcases } from '../services/compatibility/compatibility-observability.service';
import { getCompatibilityStatusLabelLocalized } from '../services/compatibility/compatibility-status-label.service';
import { getSpeciesHousingAuthority } from '../modules/knowledge/speciesHousingAuthority';

const getDisplayImage = getSpeciesDisplayImage;

const isCompatibilityLivestock = isCompatibilityCalculatorSelectableSpecies;

const isReviewedSolitaryRequirement = (fish: Fish) => getSpeciesHousingAuthority(fish).solitaryRequired;

const getEffectiveHousingLabel = (fish: Fish, isEn = false) => getSpeciesHousingAuthority(fish, isEn).label;

type CompatibilityRiskLevel = 'empty' | TankCompatibilityStatus;
type ResultModal = null | 'adjustment';
type SelectedCompatibilityItem = CompatibilityItem & { quantity: number };
type MainConflict = {
  key: string;
  pair: string;
  reason: string;
  reasons: string[];
};
type SpeciesActionGroup = {
  keep: Fish[];
  remove: Fish[];
  existing: Fish[];
};

const parseNumericRange = (value: string) => {
  const normalized = value.replace(/－/g, '-').replace(/~|～|至|到/g, '-');
  const matches = normalized.match(/\d+(?:\.\d+)?/g);
  if (!matches || matches.length === 0) return null;
  const numbers = matches.map(Number);
  if (numbers.length === 1) return { min: numbers[0], max: numbers[0] };
  return { min: Math.min(numbers[0], numbers[1]), max: Math.max(numbers[0], numbers[1]) };
};

const rangesOverlap = (a: ReturnType<typeof parseNumericRange>, b: ReturnType<typeof parseNumericRange>) => {
  if (!a || !b) return true;
  return Math.max(a.min, b.min) <= Math.min(a.max, b.max);
};

const getCompatibilityWaterType = (fish: Fish) => {
  const taxonomy = getCareTaxonomyPath(fish);
  const text = `${fish.category} ${taxonomy.waterType} ${taxonomy.variety}`;
  if (text.includes('海水') || text.includes('珊瑚') || text.includes('海葵')) return 'Saltwater';
  return 'Freshwater';
};

const getRiskMeta = (level: CompatibilityRiskLevel) => {
  switch (level) {
    case 'not_recommended':
      return { label: getCompatibilityStatusLabelLocalized(level, Boolean(i18n.language?.startsWith('en'))), tone: 'border-red-200 bg-red-50 text-red-600', iconTone: 'bg-red-500 text-white' };
    case 'caution':
      return { label: getCompatibilityStatusLabelLocalized(level, Boolean(i18n.language?.startsWith('en'))), tone: 'border-amber-200 bg-amber-50 text-amber-700', iconTone: 'bg-amber-500 text-white' };
    case 'insufficient_data':
      return { label: getCompatibilityStatusLabelLocalized(level, Boolean(i18n.language?.startsWith('en'))), tone: 'border-sky-200 bg-sky-50 text-sky-700', iconTone: 'bg-sky-500 text-white' };
    case 'compatible':
      return { label: getCompatibilityStatusLabelLocalized(level, Boolean(i18n.language?.startsWith('en'))), tone: 'border-[#1E3F4B]/20 bg-[#EFF6F8] text-[#1E3F4B]', iconTone: 'bg-[#1E3F4B] text-white' };
    default:
      return { label: Boolean(i18n.language?.startsWith('en')) ? 'Pending' : '待添加', tone: 'border-border bg-white text-ink/55', iconTone: 'bg-bg text-ink/45' };
  }
};

const mapRulesToText = (rules: TankCompatibilityResult['blockingRules']) => rules.map(rule => rule.evidence || rule.title);

const getQuantity = (value?: number) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : 1;
};

const parseRangeValues = (str: string | undefined, defaultMin: number, defaultMax: number): [number, number] => {
  if (!str) return [defaultMin, defaultMax];
  const nums = str.match(/\d+(\.\d+)?/g);
  if (!nums || nums.length === 0) return [defaultMin, defaultMax];
  if (nums.length === 1) {
    const val = parseFloat(nums[0]);
    return [Math.max(0, val - 1), val + 1];
  }
  const n1 = parseFloat(nums[0]);
  const n2 = parseFloat(nums[1]);
  return [Math.min(n1, n2), Math.max(n1, n2)];
};

const getRangeOverlap = (r1: [number, number], r2: [number, number]): [number, number] | null => {
  const min = Math.max(r1[0], r2[0]);
  const max = Math.min(r1[1], r2[1]);
  return min <= max ? [min, max] : null;
};

const getRangeSliderStyle = (min: number, max: number, scaleMin: number, scaleMax: number) => {
  const span = Math.max(1, scaleMax - scaleMin);
  const left = Math.max(0, Math.min(100, Math.round(((min - scaleMin) / span) * 100)));
  const width = Math.max(8, Math.min(100 - left, Math.round(((max - min) / span) * 100)));
  return { left: `${left}%`, width: `${width}%` };
};

const calculateRisk = (items: SelectedCompatibilityItem[], tank?: Aquarium | null) => {
  if (items.length === 0) {
    return {
      level: 'empty' as CompatibilityRiskLevel,
      reasons: [],
      nextSteps: [],
      ruleResult: null as TankCompatibilityResult | null,
      decision: null as CompatibilityDecision | null,
    };
  }

  if (items.length === 1 && !(
    items[0].candidateLifeStage && items[0].candidateLifeStage !== 'unknown'
    && items[0].existingBatches !== undefined
  )) {
    return {
      level: 'empty' as CompatibilityRiskLevel,
      reasons: [],
      nextSteps: [],
      ruleResult: null as TankCompatibilityResult | null,
      decision: null as CompatibilityDecision | null,
    };
  }

  const decision = evaluateCompatibilityDecision({
    tank,
    items: items.map<CompatibilityItem>(item => ({
      species: item.species,
      quantity: item.quantity,
      origin: 'candidate',
      existingBatches: item.existingBatches,
      candidateLifeStage: item.candidateLifeStage,
    })),
  });
  const ruleResult = decision.aggregateResult;
  const level: CompatibilityRiskLevel = ruleResult.status;
  // Only canonical missing-data codes determine whether the user must fill a
  // tank measurement or Aqua owes an identity / evidence review. The absence
  // of a compiled profile alone is not a missing scientific fact.
  const missingExplanation = getCompatibilityMissingExplanation(ruleResult);
  const reasons = [
    ...(level === 'insufficient_data' && missingExplanation.headline ? [missingExplanation.headline] : []),
    ...mapRulesToText(ruleResult.blockingRules),
    ...(level === 'insufficient_data'
      ? [...mapRulesToText(ruleResult.missingData), ...mapRulesToText(ruleResult.warningRules)]
      : [...mapRulesToText(ruleResult.warningRules), ...mapRulesToText(ruleResult.missingData)]),
  ];

  return {
    level,
    reasons: level === 'compatible' ? [(Boolean(i18n.language?.startsWith('en')) ? 'No water quality, size or temperament conflicts found.' : '当前组合未发现明显水质、体型或性情冲突。')] : reasons.slice(0, 5),
    nextSteps: ruleResult.suggestions,
    ruleResult,
    decision,
  };
};

const getRiskConclusion = (level: CompatibilityRiskLevel, species: Fish[], reasons: string[]) => {
  if (species.length < 2) return '';
  const isEn = Boolean(i18n.language?.startsWith('en'));
    if (level === 'not_recommended') return isEn ? 'Not recommended under current conditions; remove risks first.' : '当前条件下不建议加入，先移除阻断风险。';
  if (level === 'insufficient_data') return isEn ? 'Known risks are listed; positive pairing has not been verified.' : '下方列出已知风险；缺直接配对依据，不建议按已确认兼容直接入缸。';
  if (level === 'caution') return isEn ? 'Can attempt, but environment adjustments and close observation needed.' : '可以尝试，但需要调整环境并观察。';
  return isEn ? 'Compatible for co-habitation; keep observing after stocking.' : '可以尝试混养，入缸后继续观察。';
};


const getPrimaryResultButtonLabel = (level: CompatibilityRiskLevel) => {
  const isEn = Boolean(i18n.language?.startsWith('en'));
    if (level === 'compatible') return isEn ? 'Already stocked? Record now' : '已经实际入缸，记录下来';
  if (level === 'not_recommended') return isEn ? 'Reselect Stocking Mix' : '重新选择组合';
  if (level === 'insufficient_data') return isEn ? 'Save to Wishlist' : '加入种草清单';
  if (level === 'caution') return isEn ? 'Review risks before recording' : '确认风险后再记录';
  return isEn ? 'Continue Selecting' : '继续选择';
};

const getConflictTags = (species: Fish[], reasons: string[]) => {
  if (species.length < 2) return [];
  const tags = new Set<string>();
  const isEn = Boolean(i18n.language?.startsWith('en'));
  if (species.some(isReviewedSolitaryRequirement)) tags.add(isEn ? 'Single Species Recommended' : '建议单养');
  if (new Set(species.map(getCompatibilityWaterType)).size > 1) tags.add(isEn ? 'Incompatible Water Type' : '水体不兼容');
  reasons.forEach(reason => {
    if (reason.includes('水温')) tags.add(isEn ? 'Water Temp' : '水温');
    if (reason.includes('pH')) tags.add('pH');
    if (reason.includes('体型') || reason.includes('大型') || reason.includes('小型')) tags.add(isEn ? 'Size' : '体型');
    if (reason.includes('性情') || reason.includes('攻击') || reason.includes('领地')) tags.add(isEn ? 'Temperament' : '性情');
    if (reason.includes('吞食') || reason.includes('捕食')) tags.add(isEn ? 'Predation Risk' : '捕食风险');
    if (reason.includes('空间') || reason.includes('躲避')) tags.add(isEn ? 'Space Demand' : '空间需求');
  });
  return Array.from(tags).slice(0, 6);
};

const getMainConflicts = (result: ReturnType<typeof calculateRisk>, species: Fish[]): MainConflict[] => {
  if (species.length < 2 || !result.ruleResult) return [];
  if (result.decision?.pairResults.length) {
    const grouped = new Map<string, MainConflict>();
    const aggregateRules = [
      ...result.ruleResult.blockingRules,
      ...result.ruleResult.warningRules,
      ...result.ruleResult.missingData,
    ];
    const aggregatePair = species.map(item => item.name).join(' × ');
    aggregateRules.forEach((rule, index) => {
      const reason = rule.evidence || rule.title;
      const item = grouped.get(aggregatePair) || {
        key: `aggregate-${index}`,
        pair: aggregatePair,
        reason,
        reasons: [],
      };
      if (!item.reasons.includes(reason)) item.reasons.push(reason);
      item.reason = item.reasons[0] || reason;
      grouped.set(aggregatePair, item);
    });
    result.decision.pairResults
      .filter(pair => pair.primaryReason || pair.secondaryReasons.length > 0)
      .forEach((pair, index) => {
        const pairName = `${pair.speciesA.name} × ${pair.speciesB.name}`;
        const reasons = [
          pair.primaryReason?.evidence,
          ...pair.secondaryReasons.map(reason => reason.evidence),
        ].filter((item): item is string => Boolean(item));
        const item = grouped.get(pairName) || {
          key: pair.pairId || `pair-${index}`,
          pair: pairName,
          reason: reasons[0] || '该组合需要进一步观察。',
          reasons: [],
        };
        reasons.forEach(reason => {
          if (!item.reasons.includes(reason)) item.reasons.push(reason);
        });
        item.reason = item.reasons[0] || item.reason;
        grouped.set(pairName, item);
      });

    return Array.from(grouped.values())
      .map(item => ({ ...item, reasons: item.reasons.slice(0, 3) }))
      .slice(0, 3);
  }
  const ruleItems = [
    ...result.ruleResult.blockingRules,
    ...result.ruleResult.warningRules,
    ...result.ruleResult.missingData,
  ];
  const pair = species.map(item => item.name).join(' × ');
  const grouped = new Map<string, { key: string; pair: string; reason: string; reasons: string[] }>();

  ruleItems.forEach((rule, index) => {
    const reason = rule.evidence || rule.title;
    const item = grouped.get(pair) || {
      key: `conflict-${index}`,
      pair,
      reason,
      reasons: [],
    };
    if (!item.reasons.includes(reason)) item.reasons.push(reason);
    item.reason = item.reasons[0] || reason;
    grouped.set(pair, item);
  });

  return Array.from(grouped.values()).slice(0, 3);
};

const getActionHints = (result: ReturnType<typeof calculateRisk>, species: Fish[]) => {
  const level = result.level;
  // Unknown evidence must take precedence over any generic adjustment hint.
  if (level === 'insufficient_data') {
    const gap = getCompatibilityMissingExplanation(result.ruleResult);
    return [
      ...(gap.userAction ? [`你需要：${gap.userAction}。`] : []),
      ...(gap.systemAction ? [`Aqua 需核验：${gap.systemAction}。`] : []),
      '资料不足时仅保存候选，不执行入缸。',
    ];
  }
  if (result.ruleResult?.suggestions.length) return result.ruleResult.suggestions.slice(0, 3);
  if (level === 'not_recommended') {
    const single = species.find(isReviewedSolitaryRequirement);
    const aggressive = species.find(item => item.temperament === 'Aggressive');
    const removeName = single?.name || aggressive?.name || species[species.length - 1]?.name;
    return [
      removeName ? `优先移除 ${removeName}，重新计算组合。` : '先移除高风险对象，重新计算组合。',
      '建议把单养或攻击性强的生物单独开缸。',
      '新生物入缸前隔离观察 7 天。',
    ];
  }
  if (level === 'caution') {
    return [
      '增加水草、沉木或石缝，降低追逐压力。',
      '确认水温和 pH 有交集后再入缸。',
      '前 48 小时观察追咬、拒食和抢食。',
    ];
  }
  return [
    '先少量加入，观察 3-7 天。',
    '保持稳定换水和过滤，不要一次加入过多生物。',
  ];
};

const getSpeciesActionGroups = (
  result: ReturnType<typeof calculateRisk>,
  species: Fish[],
  currentQuantityBySpeciesId: Record<string, number>
): SpeciesActionGroup => {
  const existing = species.filter(item => currentQuantityBySpeciesId[item.id]);
  const candidateSpecies = species.filter(item => !currentQuantityBySpeciesId[item.id]);

  if (result.level === 'insufficient_data') {
    return {
      keep: [],
      remove: [],
      existing,
    };
  }

  if (result.level !== 'not_recommended') {
    return {
      keep: candidateSpecies,
      remove: [],
      existing,
    };
  }

  const candidateIds = new Set(candidateSpecies.map(item => item.id));
  const removeIdsFromBlockedPairs = new Set<string>();
  result.decision?.pairResults
    .filter(pair => pair.status === 'not_recommended')
    .forEach(pair => {
      const pairCandidates = [pair.speciesA, pair.speciesB].filter(item => candidateIds.has(item.id));
      if (pairCandidates.length === 1) {
        removeIdsFromBlockedPairs.add(pairCandidates[0].id);
        return;
      }
      if (pairCandidates.length === 2) {
        removeIdsFromBlockedPairs.add(pair.speciesB.id);
      }
    });
  const remove = candidateSpecies.filter(item => removeIdsFromBlockedPairs.has(item.id));

  return {
    keep: [],
    remove,
    existing,
  };
};

const getRiskExplanation = (tags: string[], reasons: string[]) => {
  if (reasons.length === 0) return '当前组合未发现明显冲突，但仍建议先少量加入并观察。';
  const tagText = tags.length > 0 ? tags.slice(0, 4).join('、') : '水质、空间或性情';
  return `当前组合主要涉及${tagText}等因素。系统会综合水温、pH、体型、性情、入缸顺序和躲避空间判断风险。`;
};

function CompatibilityBottomSheet({
  activeModal,
  onClose,
  result,
  meta,
  riskConclusion,
  conflictTags,
  actionHints,
  acceptLabel,
  isEn,
  onAccept,
  onEdit,
}: {
  activeModal: ResultModal;
  onClose: () => void;
  result: ReturnType<typeof calculateRisk>;
  meta: ReturnType<typeof getRiskMeta>;
  riskConclusion: string;
  conflictTags: string[];
  actionHints: string[];
  acceptLabel?: string;
  isEn: boolean;
  onAccept: () => void;
  onEdit: () => void;
}) {
  if (!activeModal) return null;
  const resolvedAcceptLabel = acceptLabel ?? (isEn ? 'Got it' : '我知道了');

  const sheetTitle = isEn ? 'Adjustment Recommendations' : '调整建议';

  return (
    <Dialog open={Boolean(activeModal)} onOpenChange={open => !open && onClose()}>
      <DialogContent data-surface="task-flow" showCloseButton={false} className="overflow-hidden border-border bg-bg p-0">
        <div className="shrink-0 border-b border-white bg-white px-4 pb-3 pt-2">
          <div className="mx-auto mb-2 h-1.5 w-10 rounded-full bg-ink/12" />
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 id="compatibility-sheet-title" className="text-[18px] font-black text-ink">{sheetTitle}</h3>
              <p className="mt-0.5 text-[11px] font-bold text-ink/45">{isEn ? 'Focus on the next safe actions.' : '只看现在能做什么。'}</p>
            </div>
            <button type="button" onClick={onClose} className="flex h-11 w-11 items-center justify-center rounded-full bg-bg text-ink/55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3F4B]" aria-label={isEn ? 'Close' : '关闭'}>
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="app-scrollbar-hidden min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-4 py-3 pb-6">
            <div className="grid gap-3">
              <section className={`rounded-[18px] border p-3 ${meta.tone}`}>
                <div className="text-[10px] font-black opacity-65">{isEn ? 'Current Assessment' : '当前结论'}</div>
                <div className="mt-1 text-[15px] font-black">{meta.label}：{riskConclusion}</div>
                <p className="mt-2 text-[12px] font-medium leading-relaxed opacity-70">{getRiskExplanation(conflictTags, result.reasons)}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {conflictTags.length > 0 ? conflictTags.map(tag => (
                    <span key={tag} className="rounded-full bg-amber-50 px-2 py-1 text-[10px] font-black text-amber-700">{tag}</span>
                  )) : <span className="rounded-full bg-[#EFF6F8] px-2 py-1 text-[10px] font-black text-[#1E3F4B]">{isEn ? 'Basic Compatibility' : '基础匹配'}</span>}
                </div>
              </section>
              <section className="rounded-[18px] bg-white p-3 shadow-sm">
                <div className="text-[13px] font-black text-ink">{isEn ? 'Action Plan' : '现在怎么做'}</div>
                <div className="mt-2 grid gap-2">
                  {actionHints.slice(0, 3).map((step, stepIndex) => (
                    <div key={step} className="flex gap-2 rounded-[14px] bg-[#EFF6F8] px-3 py-2 text-[12px] font-bold leading-relaxed text-[#1E3F4B]">
                      <span className="shrink-0">{stepIndex + 1}.</span>
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
              </section>
            </div>

        </div>

        <div className="modalFooter grid shrink-0 grid-cols-2 gap-2 border-t border-white bg-white/95 backdrop-blur">
          <button type="button" onClick={onAccept} className="min-h-11 rounded-full bg-[#1E3F4B] hover:bg-[#2A5B6C] px-3 text-[13px] font-black text-white">
            {resolvedAcceptLabel}
          </button>
          <button type="button" onClick={onEdit} className="min-h-11 rounded-full border border-border bg-white px-3 text-[13px] font-black text-ink/62">
            返回修改组合
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

type CompatibilityRiskCalculatorProps = {
  speciesIds?: string[];
  onSpeciesIdsChange?: (ids: string[]) => void;
  onBrowseAtlas?: () => void;
  /** Review and persistence must target the calculator's selected aquarium. */
  onAddToAquarium?: (items: { fishId: string; quantity: number }[], aquariumId: string) => void | Promise<{ message?: string } | void>;
  onRequestTankInfo?: (missingRuleCodes: string[], aquariumId: string) => void;
  onSaveToWishlist?: (speciesIds: string[]) => void | Promise<void>;
  onViewAquarium?: () => void;
  preferredSpeciesIds?: string[];
  aquariums?: Aquarium[];
  activeAquariumId?: string;
  onAquariumChange?: (aquariumId: string) => void;
  onEvaluationRecorded?: () => void;
};

const commonPreviewNames = ['红绿灯', '宝莲灯', '黑壳虾', '极火虾', '斑马螺', '咖啡鼠', '白云金丝', '孔雀鱼'];

const getCommonPreviewSpecies = () => (
  commonPreviewNames
    .map(name => fishData.find(fish => fish.name === name) || fishData.find(fish => fish.name.includes(name)))
    .filter((fish): fish is Fish => Boolean(fish))
);

const getAquariumLabel = (aquarium?: Aquarium | null, isEn = false) => {
  if (!aquarium) return isEn ? 'No Tank Selected' : '未选择鱼缸';
  const volume = getAquariumVolumeLiters(aquarium);
  const name = getLocalizedAquariumName(aquarium.name, isEn);
  const typeLabel = aquarium.waterType === 'Saltwater'
    ? (isEn ? 'Marine' : '海水')
    : aquarium.waterType === 'Freshwater'
      ? (isEn ? 'Freshwater' : '淡水')
      : (isEn ? 'Water type pending' : '水体待补充');
  const capLabel = volume ? `${volume}L` : (isEn ? 'Pending Capacity' : '容量待补充');
  return `${name} · ${capLabel} · ${typeLabel}`;
};

const QUICK_PAIR_PRESETS = [
  {
    title: '温和小型草缸',
    names: '孔雀鱼 + 红绿灯',
    badge: '组合初筛',
    badgeTone: 'bg-[#EFF6F8] text-[#1E3F4B] border-[#1E3F4B]/20',
    speciesIds: ['sp_0436', 'sp_0431'],
  },
  {
    title: '分层立体混养',
    names: '斑马鱼 + 咖啡鼠',
    badge: '组合初筛',
    badgeTone: 'bg-[#EFF6F8] text-[#1E3F4B] border-[#1E3F4B]/20',
    speciesIds: ['sp_0435', 'sp_0014'],
  },
  {
    title: '追尾啄鳍测试',
    names: '孔雀鱼 + 虎皮鱼',
    badge: '黄色提醒',
    badgeTone: 'bg-amber-50 text-amber-800 border-amber-200',
    speciesIds: ['sp_0436', 'sp_0439'],
  },
  {
    title: '成体口裂吞食',
    names: '天使鱼 + 红绿灯',
    badge: '红色高危',
    badgeTone: 'bg-rose-50 text-rose-700 border-rose-200',
    speciesIds: ['sp_0446', 'sp_0431'],
  },
];

export function CompatibilityRiskCalculator({
  speciesIds,
  onSpeciesIdsChange,
  onBrowseAtlas,
  onAddToAquarium,
  onRequestTankInfo,
  onSaveToWishlist,
  onViewAquarium,
  preferredSpeciesIds = [],
  aquariums = [],
  activeAquariumId = '',
  onAquariumChange,
  onEvaluationRecorded,
}: CompatibilityRiskCalculatorProps = {}) {
  const isEn = Boolean(i18n.language?.startsWith('en'));
  const [mobileStudioTab, setMobileStudioTab] = useState<'diagnosis' | 'selection'>(() => {
    return (speciesIds && speciesIds.length >= 2) ? 'diagnosis' : 'selection';
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [internalSpeciesIds, setInternalSpeciesIds] = useState<string[]>([]);
  const [resultFeedback, setResultFeedback] = useState('');
  const [recordError, setRecordError] = useState('');
  const [activeModal, setActiveModal] = useState<ResultModal>(null);
  const [selectedAquariumId, setSelectedAquariumId] = useState(activeAquariumId || aquariums[0]?.id || '');
  const activeSpeciesIds = speciesIds ?? internalSpeciesIds;
  const [selectedQuantitiesById, setSelectedQuantitiesById] = useState<Record<string, number>>({});
  // A planned new batch must carry an explicit stage; no inference from species
  // name, elapsed time, or the existing tank population. Never persisted here.
  const [plannedLifeStageById, setPlannedLifeStageById] = useState<Record<string, CompatibilityLifeStage>>({});
  const [selectedAddableSpeciesIds, setSelectedAddableSpeciesIds] = useState<string[]>([]);
  const [addedSpeciesIds, setAddedSpeciesIds] = useState<string[]>([]);
  const [isAddingToAquarium, setIsAddingToAquarium] = useState(false);
  const [confirmingCautionAdd, setConfirmingCautionAdd] = useState(false);
  const [isClearConfirmOpen, setIsClearConfirmOpen] = useState(false);
  const [stabilityConfirmationByAquariumId, setStabilityConfirmationByAquariumId] = useState<Record<string, CompatibilityStabilityConfirmation>>({});
  const selectedAquarium = useMemo(() => selectCalculatorAquarium(
    aquariums, activeAquariumId, selectedAquariumId, Boolean(onAquariumChange),
  ), [activeAquariumId, aquariums, onAquariumChange, selectedAquariumId]);
  // Stage choices describe a new, unsaved batch in this tank only. Clearing
  // the species selection or switching tanks must not carry old assumptions.
  const activeStageSpeciesKey = [...activeSpeciesIds].sort().join('|');
  useEffect(() => {
    setPlannedLifeStageById(prev => {
      const remaining = Object.entries(prev).filter(([id]) => activeSpeciesIds.includes(id));
      return remaining.length === Object.keys(prev).length ? prev : Object.fromEntries(remaining);
    });
  }, [activeStageSpeciesKey]);
  useEffect(() => {
    setPlannedLifeStageById({});
  }, [selectedAquarium?.id]);

  const currentLivestock = useMemo(() => (
    getCurrentLivestockForAquarium(selectedAquarium, fishData)
      .filter(item => isCompatibilityLivestock(item.species))
  ), [selectedAquarium]);

  const [candidateSourceTab, setCandidateSourceTab] = useState<'recommend' | 'tank' | 'wishlist'>('recommend');

  const wishlistSpecies = useMemo(() => {
    const favoriteIds = new Set(getSpeciesFavoriteIds());
    return fishData.filter(fish => favoriteIds.has(fish.id) && isCompatibilityLivestock(fish));
  }, []);

  const tankResidentSpecies = useMemo(() => {
    return currentLivestock.map(item => item.species).filter(isCompatibilityLivestock);
  }, [currentLivestock]);

  const importAllWishlist = () => {
    const ids = wishlistSpecies.map(s => s.id);
    if (ids.length === 0) {
      setResultFeedback(isEn ? 'No species in wishlist yet.' : '种草清单暂无收藏物种，可前往图鉴挑选加入。');
      return;
    }
    updateSpeciesIds(prev => Array.from(new Set([...prev, ...ids])));
    setSelectedQuantitiesById(prev => {
      const next = { ...prev };
      ids.forEach(id => { if (!next[id]) next[id] = 1; });
      return next;
    });
    setResultFeedback(isEn ? `Imported ${ids.length} species from wishlist.` : `已导入种草清单的 ${ids.length} 种生物。`);
  };
  const isRecording = isAddingToAquarium || currentLivestock.length === 0;
  const currentQuantityBySpeciesId = useMemo(() => currentLivestock.reduce<Record<string, number>>((next, item) => {
    if (item.species?.id) next[item.species.id] = getQuantity(item.record?.quantity);
    return next;
  }, {}), [currentLivestock]);
  const missingLivestockCount = useMemo(() => {
    if (!selectedAquarium?.fishes?.length) return 0;
    return selectedAquarium.fishes.filter(item => !fishData.some(fish => fish.id === item.fishId)).length;
  }, [selectedAquarium]);
  const updateSpeciesIds = (updater: string[] | ((prev: string[]) => string[])) => {
    const next = typeof updater === 'function' ? updater(activeSpeciesIds) : updater;
    if (onSpeciesIdsChange) onSpeciesIdsChange(next);
    else setInternalSpeciesIds(next);
  };

  // Keep the real tank baseline in checkout whenever a planning candidate has
  // been selected. This prevents a candidate-only calculation from silently
  // dropping existing livestock, while leaving empty tanks as an explicit
  // planning flow with no generated species.
  useEffect(() => {
    if (!selectedAquarium || currentLivestock.length === 0) return;
    const existingIds = currentLivestock
      .map(item => item.species?.id)
      .filter(Boolean) as string[];
    const missingIds = existingIds.filter(id => !activeSpeciesIds.includes(id));
    if (missingIds.length === 0) return;
    updateSpeciesIds(prev => Array.from(new Set([...prev, ...missingIds])));
    setSelectedQuantitiesById(prev => {
      const next = { ...prev };
      currentLivestock.forEach(item => {
        if (item.species?.id && !next[item.species.id]) next[item.species.id] = getQuantity(item.record?.quantity);
      });
      return next;
    });
  }, [activeSpeciesIds, currentLivestock, selectedAquarium]);

  const selectedSpecies = useMemo(
    () => activeSpeciesIds
      .map(id => fishData.find(fish => fish.id === id))
      .filter((fish): fish is Fish => Boolean(fish) && isCompatibilityLivestock(fish)),
    [activeSpeciesIds]
  );
  const selectedItems = useMemo<SelectedCompatibilityItem[]>(() => selectedSpecies.map(species => ({
    species,
    quantity: selectedQuantitiesById[species.id] || currentQuantityBySpeciesId[species.id] || 1,
    candidateLifeStage: plannedLifeStageById[species.id] || 'unknown',
    existingBatches: currentLivestock.some(item => item.species.id === species.id)
      ? currentLivestock.filter(item => item.species.id === species.id)
          .flatMap(item => item.record.batches || [])
      : undefined,
  })), [currentLivestock, currentQuantityBySpeciesId, plannedLifeStageById, selectedQuantitiesById, selectedSpecies]);
  const stabilityConfirmation = selectedAquarium
    ? (stabilityConfirmationByAquariumId[selectedAquarium.id] || 'unknown')
    : 'unknown';
  const evaluationAquarium = useMemo(() => applyCompatibilityStabilityConfirmation(
    selectedAquarium,
    stabilityConfirmation,
  ), [selectedAquarium, stabilityConfirmation]);
  const result = useMemo(() => calculateRisk(selectedItems, evaluationAquarium), [evaluationAquarium, selectedItems]);
  const screenedAlternatives = useMemo(() => (
    selectedSpecies.length >= 2 && result.level !== 'compatible'
      ? getCompatibilityScreenedAlternatives(selectedSpecies, selectedAquarium, 3)
      : []
  ), [selectedSpecies, selectedAquarium, result.level]);
  const hasRecordedStageComparison = selectedItems.length === 1 && result.level !== 'empty'
    && selectedItems[0]?.existingBatches !== undefined
    && selectedItems[0]?.candidateLifeStage !== 'unknown';
  const recordedEvaluationKeyRef = useRef('');
  useEffect(() => {
    if (!selectedAquarium || selectedItems.length < 2 || !result.ruleResult || result.level === 'empty') return;
    const pairSignature = (result.decision?.pairResults || [])
      .map(pair => {
        const canonicalPairId = [pair.speciesA.id, pair.speciesB.id].sort().join('__');
        const ruleCodes = [
          pair.primaryReason?.sourceRule.code,
          ...pair.secondaryReasons.map(reason => reason.sourceRule.code),
          ...pair.rawResult.passedRules.map(rule => rule.code),
          ...pair.rawResult.blockingRules.map(rule => rule.code),
          ...pair.rawResult.warningRules.map(rule => rule.code),
          ...pair.rawResult.missingData.map(rule => rule.code),
        ].filter(Boolean).sort().join(',');
        return `${canonicalPairId}:${pair.status}:${pair.quantityA}:${pair.quantityB}:${ruleCodes}`;
      })
      .sort()
      .join('|');
    const key = `${selectedAquarium.id}:${selectedItems.map(item => `${item.species.id}:${item.quantity}`).sort().join('|')}:${result.level}:${pairSignature}`;
    if (recordedEvaluationKeyRef.current === key) return;
    recordedEvaluationKeyRef.current = key;
    trackSessionEvent('compatibility_started', {
      action: 'calculate',
      status: result.level,
      entry: 'full_compatibility',
      source: 'rules',
      candidateCount: selectedItems.length,
    });
    if (result.decision) trackCompatibilityBadcases(result.decision);
    recordTankCompatibility({ aquariumId: selectedAquarium.id, speciesIds: selectedItems.map(item => item.species.id), status: result.level });
    onEvaluationRecorded?.();
  }, [onEvaluationRecorded, result.level, result.ruleResult, selectedAquarium, selectedItems]);
  const meta = getRiskMeta(result.level);
  const riskConclusion = getRiskConclusion(result.level, selectedSpecies, result.reasons);
  const conflictTags = getConflictTags(selectedSpecies, result.reasons);
  const mainConflicts = useMemo(() => getMainConflicts(result, selectedSpecies), [result, selectedSpecies]);
  const actionHints = useMemo(() => getActionHints(result, selectedSpecies), [result, selectedSpecies]);
  const resultEvidenceSources = useMemo(() => {
    const rules = result.ruleResult
      ? [
          ...result.ruleResult.blockingRules,
          ...result.ruleResult.warningRules,
          ...result.ruleResult.missingData,
          ...result.ruleResult.passedRules,
        ]
      : [];
    return Array.from(new Map(
      rules.flatMap(rule => rule.citations).map(source => [source.id, source]),
    ).values());
  }, [result.ruleResult]);
  const visualResultModel = useMemo(() => {
    if (!result.decision) return null;
    return buildCompatibilityVisualResult({
      decision: result.decision,
      species: selectedSpecies,
      primaryActionLabel: getPrimaryResultButtonLabel(result.level),
      isEnglish: isEn,
    });
  }, [isEn, result.decision, result.level, selectedSpecies]);
  const compatibilityPresentation = useMemo(
    () => result.decision ? getCompatibilityPresentation(result.decision) : null,
    [result.decision],
  );
  const speciesActionGroups = useMemo(
    () => getSpeciesActionGroups(result, selectedSpecies, currentQuantityBySpeciesId),
    [currentQuantityBySpeciesId, result, selectedSpecies]
  );
  const resultAddPolicy = result.level === 'empty' ? null : getTankCompatibilityAddPolicy(result.level);
  const addableSpecies = useMemo(() => (
    resultAddPolicy === 'block' || resultAddPolicy === 'complete_information'
      ? []
      : speciesActionGroups.keep
  ), [resultAddPolicy, speciesActionGroups.keep]);
  const addableSpeciesIds = useMemo(() => addableSpecies.map(fish => fish.id), [addableSpecies]);
  const addableSpeciesKey = addableSpeciesIds.join('|');
  const addedSpeciesKey = addedSpeciesIds.join('|');
  const pendingAddableSpecies = useMemo(() => addableSpecies.filter(fish => (
    selectedAddableSpeciesIds.includes(fish.id) && !addedSpeciesIds.includes(fish.id)
  )), [addableSpecies, addedSpeciesIds, selectedAddableSpeciesIds]);
  const selectedAddableCount = pendingAddableSpecies.length;
  const showAddSelection = addableSpecies.length > 1;
  const showRemovalSuggestions = speciesActionGroups.remove.length > 0;
  const showDecisionWorkspace = showAddSelection || showRemovalSuggestions;
  useEffect(() => {
    setSelectedAddableSpeciesIds(prev => {
      const stillValid = prev.filter(id => addableSpeciesIds.includes(id) && !addedSpeciesIds.includes(id));
      const defaultSelected = addableSpeciesIds.filter(id => !addedSpeciesIds.includes(id));
      return Array.from(new Set([...stillValid, ...defaultSelected]));
    });
  }, [addableSpeciesKey, addedSpeciesKey]);
  useEffect(() => {
    setAddedSpeciesIds(prev => prev.filter(id => activeSpeciesIds.includes(id)));
  }, [activeSpeciesIds]);
  const commonPreviewSpecies = useMemo(() => {
    const fallbackSpecies = getCommonPreviewSpecies().filter(isCompatibilityLivestock);
    return getCompatibilityPreviewSpecies({
      selectedAquarium,
      currentLivestock: currentLivestock.map(item => ({ species: item.species, record: { quantity: item.record.quantity } })),
      activeSpeciesIds,
      preferredSpeciesIds: preferredSpeciesIds.filter(id => fishData.some(fish => fish.id === id && isCompatibilityLivestock(fish))),
      candidateSpecies: fishData.filter(isCompatibilityLivestock),
      fallbackSpecies,
    });
  }, [activeSpeciesIds, currentLivestock, preferredSpeciesIds, selectedAquarium]);
  const selectedCount = selectedSpecies.length;
  const [activeCompareResidentId, setActiveCompareResidentId] = useState<string>('');

  const hasRealResidents = currentLivestock.length > 0;

  const existingResidentSpecies = useMemo(() => {
    if (hasRealResidents) {
      const fromTank = selectedSpecies.filter(fish => currentQuantityBySpeciesId[fish.id]);
      if (fromTank.length > 0) return fromTank;
      return currentLivestock.map(i => i.species);
    }
    // If no real residents in tank: first selected species acts as Species A (baseline)
    return selectedSpecies.slice(0, 1);
  }, [currentLivestock, currentQuantityBySpeciesId, hasRealResidents, selectedSpecies]);

  const candidateSpecies = useMemo(() => {
    if (hasRealResidents) {
      const residentIds = new Set(existingResidentSpecies.map(f => f.id));
      return selectedSpecies.filter(fish => !residentIds.has(fish.id));
    }
    // If no real residents: subsequent species act as candidate comparison species
    return selectedSpecies.slice(1);
  }, [existingResidentSpecies, hasRealResidents, selectedSpecies]);

  const totalResidentTails = useMemo(() => {
    if (existingResidentSpecies.length === 0) return 0;
    if (hasRealResidents) {
      return existingResidentSpecies.reduce((acc, fish) => {
        return acc + (currentQuantityBySpeciesId[fish.id] || selectedQuantitiesById[fish.id] || 1);
      }, 0);
    }
    return existingResidentSpecies.reduce((acc, fish) => acc + (selectedQuantitiesById[fish.id] || 1), 0);
  }, [currentQuantityBySpeciesId, existingResidentSpecies, hasRealResidents, selectedQuantitiesById]);

  const effectiveTestCount = useMemo(() => {
    if (hasRealResidents) {
      return candidateSpecies.length > 0 ? (existingResidentSpecies.length + candidateSpecies.length)
        : hasRecordedStageComparison ? 2 : 0;
    }
    return selectedSpecies.length;
  }, [candidateSpecies.length, existingResidentSpecies.length, hasRealResidents, hasRecordedStageComparison, selectedSpecies.length]);

  const isTestingSingleSpecies = !hasRealResidents && selectedSpecies.length === 1;
  const isStandby = hasRealResidents ? candidateSpecies.length === 0 && !hasRecordedStageComparison : selectedSpecies.length === 0;

  const loadDemoLivestock = () => {
    const guppy = fishData.find(f => f.name === '孔雀鱼');
    const shrimp = fishData.find(f => f.name === '极火虾');
    const demoIds: string[] = [];
    if (guppy) {
      demoIds.push(guppy.id);
      setSelectedQuantitiesById(prev => ({ ...prev, [guppy.id]: 6 }));
    }
    if (shrimp) {
      demoIds.push(shrimp.id);
      setSelectedQuantitiesById(prev => ({ ...prev, [shrimp.id]: 10 }));
    }
    updateSpeciesIds(prev => Array.from(new Set([...prev, ...demoIds])));
    setResultFeedback('已载入示范鱼群（孔雀鱼 ×6 + 极火虾 ×10），您可以继续在下方挑选心仪物种进行对撞测试。');
  };

  const currentResident = useMemo(() => {
    return existingResidentSpecies.find(s => s.id === activeCompareResidentId) || existingResidentSpecies[0] || selectedSpecies[0];
  }, [activeCompareResidentId, existingResidentSpecies, selectedSpecies]);

  const currentCandidate = useMemo(() => {
    return candidateSpecies.find(s => s.id !== currentResident?.id) || candidateSpecies[0] || selectedSpecies[1] || selectedSpecies[0];
  }, [candidateSpecies, currentResident, selectedSpecies]);

  const currentPairResult = useMemo(() => {
    if (!result.decision?.pairResults || !currentResident || !currentCandidate) return null;
    return result.decision.pairResults.find(p => 
      (p.speciesA.id === currentResident.id && p.speciesB.id === currentCandidate.id) ||
      (p.speciesA.id === currentCandidate.id && p.speciesB.id === currentResident.id)
    ) || null;
  }, [currentCandidate, currentResident, result.decision]);

  // An unmeasured aquarium has NO observed capacity. Do not display the old
  // 60L fallback as a measurement or a fabricated 20% "safe" load score.
  // Even with dimensions, no professionally accepted carrying-capacity model
  // supports a one-number stocking-safety percentage here.
  const tankVolumeLiters = useMemo(() => getAquariumVolumeLiters(selectedAquarium), [selectedAquarium]);

  const residentTempRange = useMemo(() => parseRangeValues(currentResident?.waterTemperature, 20, 28), [currentResident]);
  const candidateTempRange = useMemo(() => parseRangeValues(currentCandidate?.waterTemperature, 22, 28), [currentCandidate]);
  const tempOverlap = useMemo(() => getRangeOverlap(residentTempRange, candidateTempRange), [candidateTempRange, residentTempRange]);

  const residentPhRange = useMemo(() => parseRangeValues(currentResident?.phLevel, 6.5, 7.5), [currentResident]);
  const candidatePhRange = useMemo(() => parseRangeValues(currentCandidate?.phLevel, 6.5, 7.5), [currentCandidate]);
  const phOverlap = useMemo(() => getRangeOverlap(residentPhRange, candidatePhRange), [candidatePhRange, residentPhRange]);

  const residentSizeRange = useMemo(() => parseRangeValues(currentResident?.size, 3, 5), [currentResident]);
  const candidateSizeRange = useMemo(() => parseRangeValues(currentCandidate?.size, 6, 8), [currentCandidate]);

  const singleCandidateSpecies = selectedSpecies[0] || null;
  const singleTempRange = useMemo(() => parseRangeValues(singleCandidateSpecies?.waterTemperature, 22, 28), [singleCandidateSpecies]);
  const singlePhRange = useMemo(() => parseRangeValues(singleCandidateSpecies?.phLevel, 6.5, 7.5), [singleCandidateSpecies]);
  const singleSizeRange = useMemo(() => parseRangeValues(singleCandidateSpecies?.size, 4, 6), [singleCandidateSpecies]);
  const recordedTemp = Number.parseFloat(selectedAquarium?.targetTemperature || '');
  const recordedPh = Number.parseFloat(String(selectedAquarium?.ph ?? ''));
  const targetTankTemp = Number.isFinite(recordedTemp) && recordedTemp > 0 ? recordedTemp : null;
  const targetTankPh = Number.isFinite(recordedPh) && recordedPh > 0 ? recordedPh : null;
  const singleMinTankVolume = parseRangeValues(singleCandidateSpecies?.tankSize, 30, 60)[0] || 30;
  const isSingleTempMatch = targetTankTemp !== null && targetTankTemp >= singleTempRange[0] && targetTankTemp <= singleTempRange[1];
  const isSinglePhMatch = targetTankPh !== null && targetTankPh >= singlePhRange[0] && targetTankPh <= singlePhRange[1];
  const isSingleVolumeMatch = tankVolumeLiters !== null && tankVolumeLiters >= singleMinTankVolume;
  const isSingleFitOverall = isSingleTempMatch && isSinglePhMatch && isSingleVolumeMatch;

  const pairClashStatus = useMemo<'green' | 'yellow' | 'red'>(() => {
    if (currentPairResult) {
      if (currentPairResult.status === 'not_recommended') return 'red';
      if (currentPairResult.status === 'caution' || currentPairResult.status === 'insufficient_data') return 'yellow';
      if (currentPairResult.status === 'compatible') return 'green';
    }
    if (result.level === 'not_recommended') return 'red';
    if (result.level === 'caution' || result.level === 'insufficient_data') return 'yellow';
    return 'green';
  }, [currentPairResult, result.level]);

  // Explanations are projections of reviewed rule outcomes, never generated
  // "physiology" or guaranteed remedies based only on a severity color.
  const conflictAnatomy = useMemo(() => {
    const issue = currentPairResult?.primaryReason;
    const verifiedSummary = issue?.evidence || result.decision?.summary || result.reasons[0]
      || '仅能根据当前已审核规则判断，无法保证个体之间一定安全。';
    if (result.level === 'insufficient_data') return {
      state: 'yellow' as const,
      trigger: getCompatibilityMissingExplanation(result.ruleResult).cause === 'tank_input'
        ? '鱼缸必要条件尚未记录'
        : getCompatibilityMissingExplanation(result.ruleResult).cause === 'identity'
          ? '物种身份尚未核实' : '专业风险证据尚未核实',
      mechanism: getCompatibilityMissingExplanation(result.ruleResult).headline || '尚无法依据当前已审核资料完成判断。',
      severity: '暂不作为入缸许可',
      solutionStatus: '🟠 资料不足 · 暂不入缸',
      solutionTone: 'bg-amber-50 text-amber-800 border-amber-200',
    };
    if (result.level === 'not_recommended') return {
      state: 'red' as const,
      trigger: issue?.title || '当前组合触发阻断规则',
      mechanism: verifiedSummary,
      severity: '已审核条件存在不推荐混养的阻断项',
      solutionStatus: '🔴 不推荐混养',
      solutionTone: 'bg-rose-50 text-rose-700 border-rose-200',
    };
    if (result.level === 'caution') return {
      state: 'yellow' as const,
      trigger: issue?.title || '存在条件性风险',
      mechanism: verifiedSummary,
      severity: '应核对具体规则，不能假定造景即可解决',
      solutionStatus: '🟡 谨慎混养',
      solutionTone: 'bg-amber-50 text-amber-800 border-amber-200',
    };
    return {
      state: 'green' as const,
      trigger: '已审范围内未检出明确阻断',
      mechanism: result.decision?.summary || '当前组合未发现明确的阻断规则。',
      severity: '不是对长期安全或所有生命周期的保证',
      solutionStatus: '🟢 当前未见明确冲突',
      solutionTone: 'bg-[#EFF6F8] text-[#1E3F4B] border-[#1E3F4B]/20',
    };
  }, [currentPairResult, result.level, result.decision?.summary, result.reasons]);

  // The three visual slots are kept for Gemini-approved layout parity, but
  // each line now comes from the actual rules/evidence, not canned actions.
  const prescriptionList = useMemo(() => {
    const rules = result.level === 'not_recommended'
      ? result.ruleResult?.blockingRules || []
      : result.level === 'caution'
        ? result.ruleResult?.warningRules || []
        : result.level === 'compatible'
          ? result.ruleResult?.passedRules || []
          : [];
    const descriptions = result.level === 'insufficient_data'
      ? [
        getCompatibilityMissingExplanation(result.ruleResult).userAction,
        getCompatibilityMissingExplanation(result.ruleResult).systemAction,
        '资料不足时仅保存候选，不执行入缸。',
      ].filter((text): text is string => Boolean(text))
      : (result.level === 'caution'
        ? selectVisibleCompatibilityCautions(rules)
        : rules.slice(0, 3)).map(rule => rule.evidence || rule.title).filter(Boolean);
    if (!descriptions.length) descriptions.push('请对照已审核规则核对鱼缸条件；无法保证绝对安全。');
    return descriptions.map((desc, index) => ({
      badge: result.level === 'insufficient_data' ? '待核验'
        : result.level === 'not_recommended' ? '阻断依据'
        : result.level === 'caution' ? '条件依据' : '已通过规则',
      badgeClass: result.level === 'not_recommended'
        ? 'bg-rose-100 text-rose-800 border border-rose-200'
        : result.level === 'compatible'
          ? 'bg-[#EFF6F8] text-[#1E3F4B] border border-[#1E3F4B]/15'
          : 'bg-amber-100 text-amber-800 border border-amber-200',
      hint: '已审规则',
      hintColor: 'text-neutral-600',
      title: '依据 ' + (index + 1),
      desc,
    }));
  }, [result.level, result.ruleResult, result.reasons]);
  const statusLabel = selectedCount === 0
    ? (isEn ? 'Not Started' : '未开始')
    : selectedCount === 1 && !hasRecordedStageComparison
      ? (isEn ? 'Pending Addition' : '待添加')
      : getCompatibilityStatusLabelLocalized(result.level as TankCompatibilityStatus, isEn);
  const selectedTitle = hasRecordedStageComparison
    ? (isEn ? 'Recorded stage comparison' : '已记录阶段 × 拟加入阶段')
    : selectedCount < 2
      ? (isEn ? `Selected ${selectedCount}/2` : `已选生物 ${selectedCount}/2`)
      : (isEn ? `Selected ${selectedCount} species` : `已选生物 ${selectedCount} 种`);
  const selectedHint = selectedCount === 0
    ? (isEn ? 'No species added yet.' : '还没有添加生物。')
    : hasRecordedStageComparison
      ? (isEn ? 'Compare the recorded tank stage with the selected new batch.' : '已按实际记录与明确选择的生命阶段进行比较。')
      : selectedCount === 1
        ? (isEn ? '1 more species required.' : '还需 1 种生物，或选择同种拟加入的阶段。')
        : (isEn ? 'Ready for calculation.' : '已满足计算条件。');
  const searchResults = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();
    if (!keyword) return [];
    return fishData
      .filter(isCompatibilityLivestock)
      .filter(fish => !activeSpeciesIds.includes(fish.id))
      .filter(fish => (
        fish.name.toLowerCase().includes(keyword)
        || fish.scientificName.toLowerCase().includes(keyword)
        || fish.category.toLowerCase().includes(keyword)
      ))
      // A literal-name query must not be crowded out by many trade
      // variants appearing earlier in the catalog (e.g. the base species
      // only occurs after its ornamental variants). This is generic
      // relevance ranking, not a species-specific alias or answer table.
      .sort((left, right) => {
        const rank = (fish: Fish) => {
          const name = fish.name.toLowerCase();
          const scientific = fish.scientificName.toLowerCase();
          return name === keyword ? 0
            : name.startsWith(keyword) ? 1
            : scientific === keyword ? 2
            : scientific.startsWith(keyword) ? 3 : 4;
        };
        return rank(left) - rank(right)
          || left.name.localeCompare(right.name, 'zh-CN')
          || left.id.localeCompare(right.id);
      })
      .slice(0, 6);
  }, [searchTerm, activeSpeciesIds]);

  const addSpecies = (fish: Fish) => {
    if (!isCompatibilityLivestock(fish)) {
      setResultFeedback(isEn
        ? 'The current Compatibility model supports fish only. Invertebrates, reptiles and reef organisms stay in the catalog until dedicated compatibility domains are available.'
        : '当前混养模型仅支持鱼类；虾螺蟹、爬宠和珊瑚等仍保留在图鉴中，待对应兼容性模型完成后再开放计算。');
      return;
    }
    updateSpeciesIds(prev => prev.includes(fish.id) ? prev : [...prev, fish.id]);
    setSelectedQuantitiesById(prev => prev[fish.id] ? prev : { ...prev, [fish.id]: 1 });
    setSearchTerm('');
  };
  const applyQuickPair = (pairIds: string[]) => {
    updateSpeciesIds(pairIds);
    setSelectedQuantitiesById({
      [pairIds[0]]: 1,
      [pairIds[1]]: 1,
    });
    setResultFeedback(isEn ? 'Loaded quick pair preset' : '已载入快速测试组合');
  };
  const importAquariumLivestock = () => {
    const livestockIds = currentLivestock.map(item => item.species?.id).filter(Boolean) as string[];
    updateSpeciesIds(prev => Array.from(new Set([...prev, ...livestockIds])));
    setSelectedQuantitiesById(prev => {
      const next = { ...prev };
      currentLivestock.forEach(item => {
        if (item.species?.id) next[item.species.id] = getQuantity(item.record?.quantity);
      });
      return next;
    });
    setResultFeedback(livestockIds.length > 0
      ? (isEn ? `Imported ${livestockIds.length} species from ${getAquariumLabel(selectedAquarium, isEn)}.` : `已导入 ${getAquariumLabel(selectedAquarium)} 的 ${livestockIds.length} 种活体。`)
      : (isEn ? 'No species available to import from active tank.' : '当前鱼缸暂无可导入的活体生物。'));
  };
  const performAddToAquarium = async () => {
    if (isAddingToAquarium) return;
    if (!selectedAquarium) {
      setResultFeedback('请先选择一个鱼缸，再添加生物。');
      return;
    }
    if (!onAddToAquarium) {
      setResultFeedback('当前页面还没有接入鱼缸添加功能。');
      return;
    }
    if (pendingAddableSpecies.length === 0) {
      setResultFeedback('没有可加入的新增生物，或已全部加入。');
      return;
    }

    // This callback currently persists species ID + quantity only, NOT stage.
    // Never pretend an explicit fry/subadult plan was saved as a tank batch.
    if (pendingAddableSpecies.some(fish => {
      const stage = plannedLifeStageById[fish.id];
      return Boolean(stage && stage !== 'unknown');
    })) {
      setResultFeedback('本次已选择生命阶段，但鱼缸添加接口尚无法保存该阶段；未执行入缸写入。请先在鱼缸详情记录准确阶段后再操作。');
      return;
    }

    const items = pendingAddableSpecies.map(fish => ({
      fishId: fish.id,
      quantity: Math.max(1, selectedQuantitiesById[fish.id] || 1),
    }));

    setIsAddingToAquarium(true);
    setRecordError('');
    try {
      const response = await onAddToAquarium(items, selectedAquarium.id);
      const addedIds = pendingAddableSpecies.map(fish => fish.id);
      const names = pendingAddableSpecies.map(fish => fish.name).join('、');
      setAddedSpeciesIds(prev => Array.from(new Set([...prev, ...addedIds])));
      setSelectedAddableSpeciesIds(prev => prev.filter(id => !addedIds.includes(id)));
      setResultFeedback((response && 'message' in response && response.message) || `已记录 ${pendingAddableSpecies.length} 种实际入缸生物：${names}。`);
    } catch {
      setRecordError(isEn ? 'Could not save the livestock record. Try again.' : '入缸记录没有保存成功，请重试。');
      setResultFeedback(isEn ? 'Could not save the livestock record. Try again.' : '入缸记录没有保存成功，请重试。');
    } finally {
      setIsAddingToAquarium(false);
      setConfirmingCautionAdd(false);
      setActiveModal(null);
    }
  };
  const handlePrimaryResultAction = () => {
    if (resultAddPolicy === 'block') {
      setIsClearConfirmOpen(true);
      return;
    }
    if (resultAddPolicy === 'complete_information') {
      const userMissing = getCompatibilityMissingExplanation(result.ruleResult).missingTank
        .filter(code => code !== 'recorded_life_stage_missing' && code !== 'tank_missing');
      if (selectedAquarium && userMissing.length > 0 && onRequestTankInfo) {
        onRequestTankInfo(userMissing, selectedAquarium.id);
        return;
      }
      const save = async () => {
        try {
          if (onSaveToWishlist) await onSaveToWishlist(selectedSpecies.map(species => species.id));
          else selectedSpecies.forEach(species => addSpeciesFavorite(species.id));
          setResultFeedback(isEn ? 'Saved to your wishlist. Revisit this mix after more review.' : '已加入种草清单，资料完善后可以再回来判断。');
          setRecordError('');
        } catch {
          setRecordError(isEn ? 'Could not save to wishlist. Try again.' : '种草清单保存失败，请重试。');
        }
      };
      void save();
      return;
    }
    if (resultAddPolicy === 'confirm') {
      setConfirmingCautionAdd(true);
      setActiveModal('adjustment');
      return;
    }
    if (resultAddPolicy === 'allow') void performAddToAquarium();
  };
  const clearSelectedSpecies = () => {
    updateSpeciesIds([]);
    setSelectedQuantitiesById({});
    setSelectedAddableSpeciesIds([]);
    setAddedSpeciesIds([]);
    setIsClearConfirmOpen(false);
    setResultFeedback(`已清空 ${selectedCount} 种生物，可以重新选择组合。`);
  };

  return (
    <>
    <section data-surface="compatibility-checkout-drawer" className="compatibility-calculator-root w-full overflow-hidden">
      <span className="sr-only">当前鱼缸</span>
      <span className="sr-only">混养结果</span>

      {/* ─── Workbench Hardware Bar (Compact Single Bento Row on Mobile) ─── */}
      <div className="mb-3 sm:mb-4 flex flex-wrap items-center justify-between gap-2 px-0.5 border-b border-border/50 pb-2.5 sm:pb-3">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5 min-w-0">
          {/* Tank Switcher Pill (or Standard Lab Badge) */}
          {selectedAquarium ? (
            <div className="relative inline-flex items-center gap-1.5 sm:gap-2 rounded-full border border-slate-200/90 bg-white px-2.5 sm:px-3.5 py-1 sm:py-1.5 shadow-2xs">
              <span className="h-2 w-2 rounded-full bg-[#EFF6F8]0 animate-pulse shrink-0" />
              <div className="text-left min-w-0 flex items-center gap-1.5 sm:block">
                <div className="text-[11px] font-bold text-ink leading-tight truncate max-w-[110px] sm:max-w-[140px]">
                  {selectedAquarium.name || '我的鱼缸 1'}
                </div>
                <div className="text-[10px] font-medium text-ink/45">
                  {tankVolumeLiters !== null ? `${tankVolumeLiters}L（估算）` : '容量待记录'}<span className="hidden sm:inline"> · {targetTankTemp !== null ? `${targetTankTemp}°C` : '水温待记录'} · {selectedAquarium.substrate || '底床待记录'}</span>
                </div>
              </div>
              {aquariums.length > 1 && (
                <>
                  <ChevronDown className="h-3 w-3 text-ink/40 ml-0.5" />
                  <select
                    value={selectedAquarium.id}
                    onChange={(e) => {
                      if (onAquariumChange) onAquariumChange(e.target.value);
                      else setSelectedAquariumId(e.target.value);
                    }}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    aria-label="选择鱼缸"
                  >
                    {aquariums.map(a => (
                      <option key={a.id} value={a.id}>{a.name} ({getAquariumVolumeLiters(a) != null ? `${getAquariumVolumeLiters(a)}L（估算）` : '容量待记录'})</option>
                    ))}
                  </select>
                </>
              )}
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full border border-slate-200/90 bg-white px-2.5 sm:px-3.5 py-1 sm:py-1.5 shadow-2xs">
              <span className="h-2 w-2 rounded-full bg-[#EFF6F8]0 shrink-0" />
              <div className="text-left">
                <div className="text-[11px] font-bold text-ink leading-tight">标准淡水环境</div>
                <div className="hidden sm:block text-[10px] font-medium text-ink/45">60L · 25°C · 中性水草缸</div>
              </div>
            </div>
          )}

          {/* Resident Community Indicator */}
          <div className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full bg-slate-100/90 border border-slate-200/80 text-[10.5px] sm:text-[11px] font-bold text-slate-700">
            <ShieldCheck className="h-3.5 w-3.5 text-[#1E3F4B] shrink-0" />
            <span>
              {hasRealResidents
                ? (
                  <>
                    <span className="sm:hidden">原住 {existingResidentSpecies.length}种/{totalResidentTails}尾</span>
                    <span className="hidden sm:inline">原住群落：{existingResidentSpecies.length} 种 ({totalResidentTails} 尾)</span>
                  </>
                )
                : (
                  <>
                    <span className="sm:hidden">尚无已记录原住鱼</span>
                    <span className="hidden sm:inline">当前鱼缸尚无已记录的原住生物</span>
                  </>
                )}
            </span>
          </div>
        </div>

        {/* Right Status Badge */}
        <div className="flex items-center gap-2">
          <span className={`text-[10.5px] sm:text-[11.5px] px-2.5 sm:px-3 py-1 rounded-full font-bold border flex items-center gap-1.5 shadow-2xs ${
            isStandby
              ? 'bg-neutral-100 text-neutral-600 border-neutral-200'
              : isTestingSingleSpecies
                ? 'bg-[#EFF6F8] text-[#1E3F4B] border-[#1E3F4B]/15'
                : result.level === 'compatible'
                  ? 'bg-[#EFF6F8] text-[#1E3F4B] border-[#1E3F4B]/15'
                  : (result.level === 'caution' || result.level === 'insufficient_data')
                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                    : 'bg-rose-50 text-rose-800 border-rose-200'
          }`}>
            <span className={`h-2 w-2 rounded-full ${
              isStandby
                ? 'bg-neutral-400'
                : isTestingSingleSpecies
                  ? 'bg-[#EFF6F8]0 animate-pulse'
                  : result.level === 'compatible'
                    ? 'bg-[#EFF6F8]0'
                    : (result.level === 'caution' || result.level === 'insufficient_data')
                      ? 'bg-amber-500'
                      : 'bg-rose-500'
            }`} />
            <span>
              {isStandby
                ? (isEn ? 'Standby' : '等待选鱼')
                : isTestingSingleSpecies
                  ? (isEn ? 'Single Fit' : '单物种就绪')
                  : result.level === 'compatible'
                    ? '已审条件下无明确冲突'
                    : result.level === 'insufficient_data'
                      ? '🟠 资料不足 · 暂缓入缸'
                      : result.level === 'caution'
                        ? '🟡 条件谨慎'
                        : '🔴 存在阻断风险'}
            </span>
          </span>
        </div>
      </div>

      {/* ─── 移动端专属双视图切换分段条 (选鱼列表 / 诊断结论) ─── */}
      <div className="flex lg:hidden w-full items-center p-1 rounded-2xl bg-slate-200/75 border border-slate-300/60 mb-3">
        <button
          type="button"
          onClick={() => setMobileStudioTab('selection')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-[12px] font-extrabold transition-all ${
            mobileStudioTab === 'selection'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <span>1. 挑选待测物种</span>
          <span className={`rounded-full px-1.5 py-0.2 text-[10px] font-black ${
            mobileStudioTab === 'selection' ? 'bg-[#1E3F4B] text-white' : 'bg-slate-200/80 text-slate-700'
          }`}>
            {activeSpeciesIds.length}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setMobileStudioTab('diagnosis')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-[12px] font-extrabold transition-all ${
            mobileStudioTab === 'diagnosis'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <span>2. 混养诊断报告</span>
          {!isStandby && (
            <span className="h-2 w-2 rounded-full bg-[#EFF6F8]0" />
          )}
        </button>
      </div>

      {/* Main Studio Grid */}
      <div className="grid gap-4 lg:grid-cols-[380px_minmax(0,1fr)] lg:gap-5 items-start">
        
        {/* ─── Left Column: Species Selection Studio ─── */}
        <div className={`rounded-[22px] border border-border/80 bg-white p-4 shadow-xs flex-col gap-3.5 ${
          mobileStudioTab !== 'selection' ? 'hidden lg:flex' : 'flex'
        }`}>
          
          {/* 1. 顶部即时搜索框 (Instant Live Search) */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink/40" />
            <Input
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder={isEn ? 'Search species to test...' : '搜索物种名称加入对撞测试...'}
              className="h-10 rounded-[14px] border-neutral-200 bg-neutral-50/70 pl-8.5 text-[12px] font-medium text-ink placeholder:text-ink/40 focus-visible:bg-white focus-visible:ring-1 focus-visible:ring-[#1E3F4B]"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/35 hover:text-ink/70"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}

            {/* Instant Search Dropdown Results */}
            {searchResults.length > 0 && (
              <div className="absolute left-0 right-0 top-[calc(100%+4px)] z-30 max-h-[220px] overflow-y-auto rounded-[14px] border border-neutral-200 bg-white p-1.5 shadow-lg">
                {searchResults.map(fish => {
                  const isAlreadySelected = activeSpeciesIds.includes(fish.id);
                  return (
                    <button
                      key={fish.id}
                      type="button"
                      onClick={() => {
                        addSpecies(fish);
                        setSearchTerm('');
                      }}
                      className="flex w-full items-center justify-between p-2 rounded-xl hover:bg-neutral-50 text-left transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img src={getDisplayImage(fish)} alt={fish.name} className="h-7 w-8 object-contain shrink-0" referrerPolicy="no-referrer" />
                        <div className="min-w-0">
                          <div className="text-[12px] font-black text-ink truncate">{getSpeciesNameLocalized(fish, isEn)}</div>
                          <div className="text-[10px] text-ink/45 truncate">{fish.waterTemperature || '24°C'} · {fish.phLevel || 'pH 7.0'} · {fish.temperament === 'Peaceful' ? '温和' : '微领地性'}</div>
                        </div>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                        isAlreadySelected ? 'bg-neutral-100 text-neutral-500' : 'bg-[#EFF6F8] text-[#1E3F4B]'
                      }`}>
                        {isAlreadySelected ? '已选入' : '+ 选入对撞'}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 2. 当前待测物种托盘 (Active Selected Tray) */}
          <div className="rounded-[16px] border border-[#1E3F4B]/15 bg-[#EFF6F8]/60 p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11.5px] font-black text-[#1E3F4B] flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#EFF6F8]0 animate-pulse" />
                <span>当前待测物种</span>
                <span className="text-[10px] text-[#1E3F4B]/70 font-semibold">({selectedSpecies.length} 种)</span>
              </span>
              {selectedSpecies.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    updateSpeciesIds([]);
                    setSelectedQuantitiesById({});
                  }}
                  className="text-[10px] text-neutral-500 hover:text-rose-600 font-bold transition-colors cursor-pointer"
                >
                  清空重选
                </button>
              )}
            </div>

            {selectedSpecies.length === 0 ? (
              <div className="py-4 text-center text-[11px] text-[#1E3F4B]/50 font-medium bg-white/60 rounded-xl border border-dashed border-[#1E3F4B]/15">
                请在下方点选推荐物种，或从鱼缸/种草一键导入
              </div>
            ) : (
              <div className="flex flex-col gap-1.5">
                {selectedSpecies.map((fish, idx) => {
                  const qty = Math.max(1, selectedQuantitiesById[fish.id] || 1);
                  const isCurrentClashA = currentResident?.id === fish.id;
                  const isCurrentClashB = currentCandidate?.id === fish.id;
                  return (
                    <div
                      key={fish.id}
                      className={`flex items-center justify-between p-2 rounded-xl border bg-white shadow-2xs transition-all ${
                        isCurrentClashA || isCurrentClashB ? 'border-[#1E3F4B]/25 ring-1 ring-[#1E3F4B]/20' : 'border-neutral-200'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-neutral-50 border border-neutral-100 overflow-hidden">
                          <img src={getDisplayImage(fish)} alt={fish.name} className="max-h-6 max-w-7 object-contain" referrerPolicy="no-referrer" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-[11.5px] font-black text-ink truncate flex items-center gap-1.5">
                            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-neutral-100 text-neutral-600">
                              {idx === 0 ? '物种A' : idx === 1 ? '物种B' : `物种${idx + 1}`}
                            </span>
                            <span>{getSpeciesNameLocalized(fish, isEn)}</span>
                          </div>
                          <div className="text-[10px] text-ink/45 truncate">
                            {fish.waterTemperature || '24°C'} · {fish.phLevel || 'pH 7.0'}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0 ml-2">
                        {/* 数量调节 */}
                        <div className="flex items-center border border-neutral-200 rounded-md overflow-hidden bg-neutral-50">
                          <button
                            type="button"
                            onClick={() => setSelectedQuantitiesById(prev => ({ ...prev, [fish.id]: Math.max(1, qty - 1) }))}
                            className="px-1.5 text-[10px] font-bold text-neutral-600 hover:bg-neutral-200"
                          >-</button>
                          <span className="px-1.5 text-[10px] font-bold text-neutral-900">{qty}</span>
                          <button
                            type="button"
                            onClick={() => setSelectedQuantitiesById(prev => ({ ...prev, [fish.id]: qty + 1 }))}
                            className="px-1.5 text-[10px] font-bold text-neutral-600 hover:bg-neutral-200"
                          >+</button>
                        </div>
                        <button
                          type="button"
                          aria-label={`移除${fish.name}`}
                          onClick={() => {
                            updateSpeciesIds(prev => prev.filter(id => id !== fish.id));
                            setSelectedQuantitiesById(prev => {
                              const next = { ...prev };
                              delete next[fish.id];
                              return next;
                            });
                          }}
                          className="flex h-6 w-6 items-center justify-center rounded-full text-ink/30 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Life-stage selection is for the current proposed batch only. The
              persisted aquarium stages are read, never generated or overwritten. */}
          {selectedSpecies.length > 0 && (
            <div data-ui-block="compatibility-life-stage" className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
              <p className="text-[11px] font-bold text-slate-800">本次拟加入的生命阶段（可选）</p>
              {selectedSpecies.map(fish => {
                const stored = currentLivestock.filter(item => item.species.id === fish.id)
                  .flatMap(item => item.record.batches || []);
                const recordedStages = stored.filter(batch => batch.quantity > 0 && batch.lifeStage !== 'unknown');
                return (
                  <div key={fish.id} className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="font-medium text-slate-700">{fish.name}</span>
                    <select
                      aria-label={`拟加入${fish.name}的生命阶段`}
                      value={plannedLifeStageById[fish.id] || 'unknown'}
                      onChange={event => setPlannedLifeStageById(prev => ({
                        ...prev, [fish.id]: event.target.value as CompatibilityLifeStage,
                      }))}
                      className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-slate-800"
                    >
                      <option value="unknown">未明确（不推断）</option>
                      <option value="fry">鱼苗</option>
                      <option value="juvenile">幼体</option>
                      <option value="subadult">亚成体</option>
                      <option value="adult">成体</option>
                    </select>
                    {currentLivestock.some(item => item.species.id === fish.id) && (
                      <span className="w-full text-[10px] text-slate-500">
                        鱼缸实际记录：{recordedStages.length
                          ? recordedStages.map(batch => `${batch.lifeStage === 'adult' ? '成体' : batch.lifeStage === 'juvenile' ? '幼体' : batch.lifeStage} ×${batch.quantity}`).join('；')
                          : '阶段未记录，不能推断已有成体或鱼苗'}
                      </span>
                    )}
                  </div>
                );
              })}
              <p className="text-[10px] text-slate-500">只用于这次风险评估，不修改鱼缸里已保存的生命阶段。未选择阶段不会自动假设成体或鱼苗。</p>
            </div>
          )}

          {/* 3. 来源切换 Tab (热门推荐 / 我的鱼缸 / 种草清单) */}
          <div>
            <div className="flex items-center gap-1 p-1 bg-neutral-100 rounded-xl mb-2.5">
              <button
                type="button"
                onClick={() => setCandidateSourceTab('recommend')}
                className={`flex-1 py-1.5 rounded-lg text-[11px] font-black transition-all ${
                  candidateSourceTab === 'recommend' ? 'bg-white text-ink shadow-2xs' : 'text-ink/50 hover:text-ink'
                }`}
              >
                推荐物种
              </button>
              <button
                type="button"
                onClick={() => setCandidateSourceTab('tank')}
                className={`flex-1 py-1.5 rounded-lg text-[11px] font-black transition-all ${
                  candidateSourceTab === 'tank' ? 'bg-white text-ink shadow-2xs' : 'text-ink/50 hover:text-ink'
                }`}
              >
                我的鱼缸 ({tankResidentSpecies.length})
              </button>
              <button
                type="button"
                onClick={() => setCandidateSourceTab('wishlist')}
                className={`flex-1 py-1.5 rounded-lg text-[11px] font-black transition-all ${
                  candidateSourceTab === 'wishlist' ? 'bg-white text-ink shadow-2xs' : 'text-ink/50 hover:text-ink'
                }`}
              >
                种草清单 ({wishlistSpecies.length})
              </button>
            </div>

            {/* 一键全选导入横幅 (鱼缸 / 种草) */}
            {candidateSourceTab === 'tank' && tankResidentSpecies.length > 0 && (
              <div className="flex items-center justify-between p-2 rounded-xl bg-neutral-50 border border-neutral-200 mb-2.5">
                <span className="text-[10px] text-ink/60 font-semibold">
                  当前鱼缸已建档 {tankResidentSpecies.length} 种生物
                </span>
                <button
                  type="button"
                  onClick={importAquariumLivestock}
                  className="px-2.5 py-1 rounded-lg bg-[#1E3F4B] text-white text-[10px] font-black hover:bg-[#2A5B6C] transition-colors"
                >
                  📥 一键导入鱼缸生物
                </button>
              </div>
            )}

            {candidateSourceTab === 'wishlist' && wishlistSpecies.length > 0 && (
              <div className="flex items-center justify-between p-2 rounded-xl bg-rose-50/60 border border-rose-200/80 mb-2.5">
                <span className="text-[10px] text-rose-900 font-semibold">
                  种草清单共收藏 {wishlistSpecies.length} 种生物
                </span>
                <button
                  type="button"
                  onClick={importAllWishlist}
                  className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[10px] font-black hover:bg-rose-700 transition-colors"
                >
                  📥 一键导入全部种草
                </button>
              </div>
            )}

            {/* 4. 推荐物种图展示架 (Species Showcase Shelf) */}
            <div className="grid grid-cols-2 gap-2 max-h-[380px] overflow-y-auto pr-0.5 app-scrollbar-hidden">
              {(candidateSourceTab === 'recommend'
                ? commonPreviewSpecies
                : candidateSourceTab === 'tank'
                  ? tankResidentSpecies
                  : wishlistSpecies
              ).map(fish => {
                const isSelected = activeSpeciesIds.includes(fish.id);
                return (
                  <button
                    key={fish.id}
                    type="button"
                    onClick={() => {
                      if (isSelected) {
                        updateSpeciesIds(prev => prev.filter(id => id !== fish.id));
                      } else {
                        addSpecies(fish);
                      }
                    }}
                    className={`flex flex-col items-start p-2 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'border-[#1E3F4B] bg-[#EFF6F8]/60 ring-1 ring-[#1E3F4B]/40'
                        : 'border-neutral-200/80 bg-neutral-50/60 hover:bg-white hover:border-neutral-300'
                    }`}
                  >
                    <div className="w-full h-16 rounded-lg bg-white border border-neutral-100 flex items-center justify-center p-1 mb-1.5 overflow-hidden">
                      <img src={getDisplayImage(fish)} alt={fish.name} className="h-full w-full object-contain" referrerPolicy="no-referrer" />
                    </div>
                    <div className="w-full flex items-center justify-between">
                      <span className="text-[11.5px] font-black text-ink truncate">{getSpeciesNameLocalized(fish, isEn)}</span>
                      <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
                        isSelected ? 'bg-[#1E3F4B] text-white' : 'bg-neutral-200 text-neutral-700'
                      }`}>
                        {isSelected ? '✓ 已选' : '+ 选入'}
                      </span>
                    </div>
                    <div className="text-[9.5px] text-ink/45 truncate mt-0.5 w-full">
                      {fish.waterTemperature || '24°C'} · {fish.phLevel || 'pH 7'} · {fish.temperament === 'Peaceful' ? '温和' : '争斗'}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* 空状态提示 */}
            {candidateSourceTab === 'tank' && tankResidentSpecies.length === 0 && (
              <div className="py-6 text-center text-[11px] text-ink/40 font-medium bg-neutral-50 rounded-xl border border-dashed border-neutral-200">
                当前鱼缸暂无生物，可在“我的鱼缸”中添加或在推荐中挑选
              </div>
            )}
            {candidateSourceTab === 'wishlist' && wishlistSpecies.length === 0 && (
              <div className="py-6 text-center text-[11px] text-ink/40 font-medium bg-neutral-50 rounded-xl border border-dashed border-neutral-200">
                种草清单暂无生物，在图鉴浏览时点爱心即可收藏到这里
              </div>
            )}
          </div>

          {/* 移动端专属：选满 ≥2 种物种时显示直达诊断按钮 */}
          {(activeSpeciesIds.length >= 2 || hasRecordedStageComparison) && (
            <button
              type="button"
              onClick={() => setMobileStudioTab('diagnosis')}
              className="lg:hidden mt-2 flex w-full items-center justify-center gap-1.5 rounded-full bg-[#1E3F4B] hover:bg-[#2A5B6C] text-white py-2.5 text-xs font-bold shadow-sm"
            >
              <span>{isEn ? 'View Diagnosis Result →' : '完成选鱼，查看完整诊断结论 →'}</span>
            </button>
          )}

          {/* 移动端底部悬浮条：已选 ≥2 种物种时在屏幕底部悬浮展示，用户无需划到底部即可一键直达诊断 */}
          {mobileStudioTab === 'selection' && (activeSpeciesIds.length >= 2 || hasRecordedStageComparison) && (
            <div className="fixed bottom-20 inset-x-3 z-40 lg:hidden flex items-center justify-between p-2.5 rounded-2xl bg-[#1E3F4B]/95 text-white backdrop-blur-md shadow-2xl border border-white/10">
              <div className="flex items-center gap-2 pl-2 min-w-0">
                <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${
                  result.level === 'compatible'
                    ? 'bg-teal-300'
                    : (result.level === 'caution' || result.level === 'insufficient_data')
                      ? 'bg-amber-400'
                      : 'bg-rose-400'
                }`} />
                <div className="flex flex-col min-w-0">
                  <span className="text-[12px] font-bold truncate">已测 {activeSpeciesIds.length} 种生物</span>
                  <span className="text-[10px] text-white/70 truncate">
                    {result.level === 'compatible'
                      ? '🟢 未见明确冲突'
                      : result.level === 'insufficient_data'
                        ? '🟠 资料不足'
                        : result.level === 'caution'
                          ? '🟡 谨慎混养'
                          : '🔴 不推荐混养'}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileStudioTab('diagnosis')}
                className="flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-[#1E3F4B] hover:bg-[#2A5B6C] text-white text-[12px] font-bold shadow-sm shrink-0 cursor-pointer"
              >
                <span>{isEn ? 'View Result →' : '查看诊断 →'}</span>
              </button>
            </div>
          )}
        </div>

        {/* ─── Right Column: Interactive Mix Laboratory ─── */}
        <div className={`flex-col gap-4 ${
          mobileStudioTab !== 'diagnosis' ? 'hidden lg:flex' : 'flex'
        }`}>
          {isStandby ? (
            /* Standby State */
            <div className="rounded-[20px] border border-border/80 bg-white p-5 sm:p-6 text-left shadow-xs">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 shrink-0 rounded-xl bg-[#1E3F4B] text-white flex items-center justify-center font-bold text-xs shadow-xs">
                  AI
                </div>
                <div>
                  <h3 className="font-serif text-[16px] font-bold text-slate-900 tracking-tight">AquaGuide 科学混养校验引擎</h3>
                  <p className="text-[12px] text-ink/60 font-normal mt-0.5">
                    {hasRealResidents
                      ? (
                        <>
                          <span className="lg:hidden">当前鱼缸已就绪（原住 {totalResidentTails} 尾），请切换到「1. 挑选待测物种」添加拟入缸的新物种进行三维验算：</span>
                          <span className="hidden lg:inline">当前鱼缸已就绪（原住 {totalResidentTails} 尾），请在左侧挑选拟入缸的新物种，系统将结合原住鱼群与水体环境进行三维验算：</span>
                        </>
                      )
                      : (
                        <>
                          <span className="lg:hidden">请切换到「1. 挑选待测物种」点选生物，系统将结合水体环境进行三维验算：</span>
                          <span className="hidden lg:inline">请在左侧挑选生物或点选经典组合，系统将结合水体环境进行三维验算：</span>
                        </>
                      )}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
                <div className="rounded-[14px] border border-border/70 bg-bg/50 p-3.5">
                  <div className="mb-2 inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#EFF6F8] text-[#1E3F4B]"><Thermometer className="h-4 w-4" /></div>
                  <div className="text-[13px] font-bold text-ink">水温与 pH 交集</div>
                  <p className="text-[11.5px] text-ink/60 font-normal mt-1 leading-relaxed">
                    核对两者的最适水温与 pH 耐受重叠区间，阻断原生水质冲突。
                  </p>
                </div>
                <div className="rounded-[14px] border border-border/70 bg-bg/50 p-3.5">
                  <div className="mb-2 inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#EFF6F8] text-[#1E3F4B]"><Ruler className="h-4 w-4" /></div>
                  <div className="text-[13px] font-bold text-ink">成体体型与吞食</div>
                  <p className="text-[11.5px] text-ink/60 font-normal mt-1 leading-relaxed">
                    比对捕食口裂与最小生物身长，精准拦截大鱼吃小鱼的惨剧。
                  </p>
                </div>
                <div className="rounded-[14px] border border-border/70 bg-bg/50 p-3.5">
                  <div className="mb-2 inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#EFF6F8] text-[#1E3F4B]"><Swords className="h-4 w-4" /></div>
                  <div className="text-[13px] font-bold text-ink">性情与水层竞争</div>
                  <p className="text-[11.5px] text-ink/60 font-normal mt-1 leading-relaxed">
                    排查领地争夺、啃咬长鳍及同层抢食冲撞，保障各水层和平共栖。
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-neutral-100/80 border border-neutral-200/60 p-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="flex h-2 w-2 rounded-full bg-[#EFF6F8]0 animate-pulse" />
                  <span className="text-[11px] font-bold text-neutral-700">引擎就绪，等待加入生物</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileStudioTab('selection')}
                  className="lg:hidden rounded-lg bg-[#1E3F4B] hover:bg-[#2A5B6C] px-3 py-1 text-[11px] font-bold text-white shadow-2xs"
                >
                  去选鱼 →
                </button>
                <span className="hidden lg:inline text-[10px] text-neutral-500 font-medium">
                  {hasRealResidents ? '在左侧搜索或添加拟入缸心仪鱼虾' : '在左侧点选生物或搜索物种'}
                </span>
              </div>
            </div>
          ) : isTestingSingleSpecies && singleCandidateSpecies ? (
            /* Single Species Tank Admission Card */
            <div className="rounded-[20px] border border-neutral-200 bg-white p-5 shadow-xs text-left">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4 pb-3 border-b border-neutral-100">
                <div className="inline-flex items-center gap-2 rounded-full bg-[#EFF6F8] border border-[#1E3F4B]/15 px-3 py-1 text-[11px] font-bold text-[#1E3F4B]">
                  <Sparkles className="h-3.5 w-3.5 text-[#1E3F4B]" />
                  <span>单物种鱼缸准入与环境契合度诊断</span>
                </div>
                <span className={`text-[11px] font-bold px-3 py-0.5 rounded-full border shadow-2xs ${
                  isSingleFitOverall
                    ? 'bg-[#EFF6F8] text-[#1E3F4B] border-[#1E3F4B]/25'
                    : 'bg-amber-100 text-amber-900 border-amber-300'
                }`}>
                  {isSingleFitOverall ? '🟢 已记录基础指标落在物种参考范围' : (targetTankTemp === null || targetTankPh === null || tankVolumeLiters === null) ? '🟡 鱼缸实际数据待补充' : '🟡 当前指标需要复核'}
                </span>
              </div>

              {/* Species Hero Card */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-[16px] bg-neutral-50/80 border border-neutral-200/70 mb-4">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-xl bg-white border border-neutral-200 flex items-center justify-center text-2xl shadow-2xs">
                    🐟
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-serif text-[17px] font-bold text-slate-900">{getSpeciesNameLocalized(singleCandidateSpecies, isEn)}</h3>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-neutral-200/80 text-neutral-700">
                        {singleCandidateSpecies.category || '淡水观赏'}
                      </span>
                    </div>
                    <p className="text-[11px] text-ink/50 italic">{singleCandidateSpecies.scientificName || 'Scientific Species'}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 text-[11px]">
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-neutral-200 text-neutral-700 font-medium">
                    成体约 {singleCandidateSpecies.size || `${singleSizeRange[0]}~${singleSizeRange[1]}`} cm
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-neutral-200 text-neutral-700 font-medium">
                    性情：{singleCandidateSpecies.temperament || '温顺'}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-neutral-200 text-neutral-700 font-medium">
                    水层：{singleCandidateSpecies.feedingProfile?.feedingLayer || '底层'}
                  </span>
                </div>
              </div>

              {/* 4 Metric Dimension Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
                {/* 1. Temp */}
                <div className="rounded-[14px] border border-neutral-200/80 bg-white p-3.5 shadow-2xs">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10.5px] font-bold text-neutral-500">水温适配</span>
                    <Thermometer className="h-4 w-4 text-[#1E3F4B]" />
                  </div>
                  <div className="text-[13px] font-black text-ink">
                    {targetTankTemp !== null ? `${targetTankTemp}°C` : '水温未记录'} <span className="text-[10px] text-neutral-400 font-normal">/ 参考 {singleTempRange[0]}~{singleTempRange[1]}°C</span>
                  </div>
                  <p className={`text-[10.5px] font-medium mt-1 ${isSingleTempMatch ? 'text-[#1E3F4B]' : 'text-amber-700'}`}>
                    {targetTankTemp === null ? '尚未记录，不能判断实际水温适配' : isSingleTempMatch ? '✓ 已记录数值位于参考范围' : '已记录数值偏离参考范围，建议先核对实测值'}
                  </p>
                </div>

                {/* 2. pH */}
                <div className="rounded-[14px] border border-neutral-200/80 bg-white p-3.5 shadow-2xs">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10.5px] font-bold text-neutral-500">酸碱度 pH</span>
                    <Droplets className="h-4 w-4 text-[#1E3F4B]" />
                  </div>
                  <div className="text-[13px] font-black text-ink">
                    {targetTankPh !== null ? `pH ${targetTankPh}` : 'pH 未记录'} <span className="text-[10px] text-neutral-400 font-normal">/ 参考 {singlePhRange[0]}~{singlePhRange[1]}</span>
                  </div>
                  <p className={`text-[10.5px] font-medium mt-1 ${isSinglePhMatch ? 'text-[#1E3F4B]' : 'text-amber-700'}`}>
                    {targetTankPh === null ? '尚无实测数值，不能判断水质适配' : isSinglePhMatch ? '✓ 已记录数值位于参考范围' : '已记录数值偏离参考范围，先核对实测值'}
                  </p>
                </div>

                {/* 3. Volume */}
                <div className="rounded-[14px] border border-neutral-200/80 bg-white p-3.5 shadow-2xs">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10.5px] font-bold text-neutral-500">水体容积与负荷</span>
                    <Box className="h-4 w-4 text-[#1E3F4B]" />
                  </div>
                  <div className="text-[13px] font-black text-ink">
                    {tankVolumeLiters !== null ? `${tankVolumeLiters}L（估算）` : '容量未记录'} <span className="text-[10px] text-neutral-400 font-normal">/ 参考最低 ≥{singleMinTankVolume}L</span>
                  </div>
                  <p className={`text-[10.5px] font-medium mt-1 ${isSingleVolumeMatch ? 'text-[#1E3F4B]' : 'text-amber-700'}`}>
                    {tankVolumeLiters === null ? '先补全长宽高，不能凭默认容量判定' : isSingleVolumeMatch ? '✓ 估算水体达到最低参考量，仍需核对缸长' : '估算水体低于最低参考量'}
                  </p>
                </div>

                {/* 4. Substrate & Layer */}
                <div className="rounded-[14px] border border-neutral-200/80 bg-white p-3.5 shadow-2xs">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10.5px] font-bold text-neutral-500">底质与造景相容</span>
                    <Layers className="h-4 w-4 text-[#1E3F4B]" />
                  </div>
                  <div className="text-[13px] font-black text-ink truncate">
                    {selectedAquarium?.substrate || '水草泥'} <span className="text-[10px] text-neutral-400 font-normal">/ {singleCandidateSpecies.feedingProfile?.feedingLayer || '底层'}栖息</span>
                  </div>
                  <p className="text-[10.5px] text-[#1E3F4B] font-medium mt-1">
                    底质、活动层与真实习性仍需按该物种来源核对
                  </p>
                </div>
              </div>

              {/* Multi-species Clash Hint Prompt */}
              <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-2 w-2 rounded-full bg-[#EFF6F8]0 animate-pulse" />
                  <div>
                    <span className="text-[12px] font-bold text-slate-800 mr-2">
                      💡 准备混养其他鱼虾？
                    </span>
                    <span className="text-[11.5px] text-slate-600">
                      再选择 1 种拟混养物种后，可依据已有审核规则比较水质、空间和行为风险；资料不足时不出安全许可。
                    </span>
                  </div>
                </div>
                <span className="text-[11px] text-[#1E3F4B] font-bold bg-[#EFF6F8] px-2.5 py-1 rounded-md shrink-0 self-start sm:self-auto">
                  当前已选：1 种
                </span>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap items-center justify-end gap-3 pt-3 border-t border-neutral-100">
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      if (onSaveToWishlist) await onSaveToWishlist([singleCandidateSpecies.id]);
                      else addSpeciesFavorite(singleCandidateSpecies.id);
                      setResultFeedback(`已将【${singleCandidateSpecies.name}】加入心仪种草单！`);
                    } catch {
                      setResultFeedback('加入心仪清单失败，请重试。');
                    }
                  }}
                  className="px-4 py-2 rounded-full border border-neutral-300 bg-white text-[12px] font-bold text-neutral-700 hover:bg-neutral-50 shadow-2xs transition-all cursor-pointer"
                >
                  加入心仪种草单 (暂不入缸)
                </button>

                {selectedAquarium ? (
                  <button
                    type="button"
                    disabled={isAddingToAquarium}
                    onClick={async () => {
                      // Single-species checkout obeys the same policy as full comparison.
                      if (resultAddPolicy !== 'allow') {
                        handlePrimaryResultAction();
                        return;
                      }
                      if (onAddToAquarium) {
                        setIsAddingToAquarium(true);
                        try {
                          await onAddToAquarium([{
                            fishId: singleCandidateSpecies.id,
                            quantity: selectedQuantitiesById[singleCandidateSpecies.id] || 1,
                          }], selectedAquarium.id);
                          setAddedSpeciesIds(prev => [...prev, singleCandidateSpecies.id]);
                          setResultFeedback(`已将【${singleCandidateSpecies.name}】成功写入鱼缸「${selectedAquarium.name}」！`);
                        } catch {
                          setResultFeedback('写入鱼缸失败，请重试。');
                        } finally {
                          setIsAddingToAquarium(false);
                        }
                      }
                    }}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#1E3F4B] text-white text-[12px] font-black hover:bg-[#2A5B6C] shadow-sm transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {isAddingToAquarium ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>正在写入鱼缸...</span>
                      </>
                    ) : (
                      <>
                        <span>{resultAddPolicy === 'complete_information'
                          ? (getCompatibilityMissingExplanation(result.ruleResult).missingTank.length > 0 ? '先完善鱼缸条件' : '资料不足 · 保存候选')
                          : resultAddPolicy === 'block' ? '已阻断 · 调整选择' : '记录实际入缸'}</span>
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-xs">→</span>
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setResultFeedback('您可以先在“我的鱼缸”中创建草缸档案。');
                      if (onViewAquarium) onViewAquarium();
                    }}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#1E3F4B] text-white text-[12px] font-black hover:bg-[#2A5B6C] shadow-sm transition-all cursor-pointer"
                  >
                    <span>新建我的鱼缸</span>
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-xs">→</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            /* Active Studio Workspace */
            <>
              {/* First-screen decision projects the existing deterministic verdict. */}
              <section data-ui-block="compatibility-first-verdict"
                className={`rounded-[18px] border-l-4 bg-white px-4 py-3.5 shadow-xs ${result.level === 'not_recommended' ? 'border-rose-600' : result.level === 'insufficient_data' || result.level === 'caution' ? 'border-amber-500' : 'border-[#1E3F4B]'}`}>
                <p className="text-[10px] font-bold tracking-wide text-slate-500">
                  {selectedAquarium?.name || '未选择鱼缸'} · 当前混养判断
                </p>
                <h2 className="mt-1 text-[17px] font-extrabold text-slate-900">
                  {result.level === 'compatible' ? '已审条件下未发现明确冲突'
                    : result.level === 'caution' ? '谨慎混养 · 需核对风险'
                    : result.level === 'not_recommended' ? '不推荐 · 存在阻断条件'
                    : '资料不足 · 暂不入缸'}
                </h2>
                <p className="mt-1 text-xs leading-5 text-slate-600">
                  {result.level === 'insufficient_data'
                    ? getCompatibilityMissingExplanation(result.ruleResult).headline
                    : result.reasons[0] || '本次判断基于现有已审核的适用规则。'}
                </p>
                {result.level === 'insufficient_data' && result.ruleResult
                 && getCompatibilityMissingExplanation(result.ruleResult).userAction && (
                  <p className="mt-1.5 text-xs font-semibold text-amber-900">
                    还缺：{getCompatibilityMissingExplanation(result.ruleResult).userAction}
                  </p>
                )}
              </section>
              {/* 1. Kinetic Clash Arena (1v1 对撞舱) */}
              <div className="rounded-[20px] border border-neutral-200 bg-white p-5 shadow-xs">
                
                {/* Arena Header Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4 pb-3 border-b border-neutral-100">
                  <div className="inline-flex items-center gap-2 rounded-full bg-neutral-100 px-3 py-1 text-[11px] font-bold text-neutral-800">
                    <span className="text-neutral-500">本次比较：</span>
                    <b className="text-ink">
                      {hasRealResidents
                        ? `${currentCandidate?.name || '心仪生物'} (拟入新客) VS ${currentResident?.name || '原住鱼'} (缸内原住民)`
                        : `${currentResident?.name || '物种A'} (物种A) VS ${currentCandidate?.name || '物种B'} (物种B)`}
                    </b>
                  </div>

                  {/* Semantic dot legend */}
                  <div className="flex items-center gap-3 text-[10px] font-bold text-ink/50">
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-[#EFF6F8]0" />未见明确冲突
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-amber-500" />需核对条件／资料
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-rose-500" />存在阻断风险
                    </span>
                  </div>
                </div>

                {/* 3-Column Clash Stage Grid */}
                <div className="grid grid-cols-1 md:grid-cols-[1fr_130px_1fr] gap-3 items-stretch">
                  
                  {/* Specimen A Plate */}
                  <div className="rounded-[16px] border border-neutral-200/90 bg-neutral-50/70 p-3.5 flex flex-col justify-between">
                    <div>
                      <div className="inline-block px-2 py-0.5 rounded-md bg-neutral-200/80 text-neutral-700 text-[9px] font-black uppercase mb-1.5">
                        {hasRealResidents 
                          ? `缸内原住民 · ×${currentQuantityBySpeciesId[currentResident?.id || ''] || selectedQuantitiesById[currentResident?.id || ''] || 1}`
                          : `待测物种 A · 基础参照`}
                      </div>
                      <div className="font-serif text-[15.5px] font-bold text-slate-900">{getSpeciesNameLocalized(currentResident, isEn)}</div>
                      <div className="text-[10px] font-serif italic text-slate-500 mb-3">{currentResident?.scientificName || 'Scientific Species'}</div>

                      {/* Sliders */}
                      <div className="space-y-2 text-[10px] font-semibold text-ink/65">
                        <div>
                          <div className="flex justify-between">
                            <span>适温区间</span>
                            <b>{residentTempRange[0]} ~ {residentTempRange[1]}°C</b>
                          </div>
                          <div className="h-1 bg-neutral-200 rounded-full mt-1 relative overflow-hidden">
                            <div className="absolute top-0 bottom-0 bg-[#2A5B6C] rounded-full" style={getRangeSliderStyle(residentTempRange[0], residentTempRange[1], 15, 32)} />
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between">
                            <span>酸碱 pH</span>
                            <b>{residentPhRange[0]} ~ {residentPhRange[1]}</b>
                          </div>
                          <div className="h-1 bg-neutral-200 rounded-full mt-1 relative overflow-hidden">
                            <div className="absolute top-0 bottom-0 bg-[#2A5B6C] rounded-full" style={getRangeSliderStyle(residentPhRange[0], residentPhRange[1], 5.5, 8.5)} />
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between">
                            <span>成体身长</span>
                            <b>{residentSizeRange[0]} ~ {residentSizeRange[1]} cm</b>
                          </div>
                          <div className="h-1 bg-neutral-200 rounded-full mt-1 relative overflow-hidden">
                            <div className="absolute top-0 bottom-0 bg-[#2A5B6C] rounded-full" style={getRangeSliderStyle(residentSizeRange[0], residentSizeRange[1], 1, 15)} />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 pt-2 border-t border-dashed border-neutral-200 text-[10px] text-ink/55 leading-tight">
                      <b>特征属性：</b>{currentResident?.feedingProfile?.feedingLayer ? `${currentResident.feedingProfile.feedingLayer}水层游弋` : '游动缓慢'}，需关注体型差与空间压迫。
                    </div>
                  </div>

                  {/* Center Collision Axis */}
                  <div className="flex flex-col items-center justify-center relative py-2">
                    <div className="absolute top-2 bottom-2 w-px bg-neutral-200" />
                    <div className="flex flex-col gap-2.5 z-10 w-full px-1">
                      {/* Temp Badge */}
                      <div className={`p-1.5 rounded-xl border text-center shadow-2xs bg-white ${
                        tempOverlap ? 'text-[#1E3F4B] border-[#1E3F4B]/15' : 'text-rose-700 border-rose-200'
                      }`}>
                        <div className="text-[10px] font-black">水温交集</div>
                        <div className="text-[9px] font-medium">
                          {tempOverlap ? `${tempOverlap[0]}~${tempOverlap[1]}°C 兼容` : '无温度交集'}
                        </div>
                      </div>

                      {/* pH Badge */}
                      <div className={`p-1.5 rounded-xl border text-center shadow-2xs bg-white ${
                        phOverlap ? 'text-[#1E3F4B] border-[#1E3F4B]/15' : 'text-rose-700 border-rose-200'
                      }`}>
                        <div className="text-[10px] font-black">pH 重合</div>
                        <div className="text-[9px] font-medium">
                          {phOverlap ? `${phOverlap[0]}~${phOverlap[1]} 适宜` : '水质酸碱冲突'}
                        </div>
                      </div>

                      {/* Conflict Badge */}
                      <div className={`p-1.5 rounded-xl border text-center shadow-2xs ${
                        pairClashStatus === 'red'
                          ? 'text-rose-700 border-rose-300 bg-rose-50/90 font-bold'
                          : pairClashStatus === 'yellow'
                            ? 'text-amber-900 border-amber-300 bg-amber-50/90 font-bold'
                            : 'text-[#1E3F4B] border-[#1E3F4B]/25 bg-[#EFF6F8] font-bold'
                      }`}>
                        <div className="text-[10px] font-black">
                          {pairClashStatus === 'red' ? '🔴 捕食高危' : pairClashStatus === 'yellow' ? '🟡 行为冲突' : '🟢 习性和平'}
                        </div>
                        <div className="text-[9px] font-medium truncate">
                          {pairClashStatus === 'red' ? '口裂体型悬殊' : pairClashStatus === 'yellow' ? '存在追尾争斗' : '空间互不打扰'}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Specimen B Plate */}
                  <div className={`rounded-[16px] border p-3.5 flex flex-col justify-between transition-colors ${
                    pairClashStatus === 'red'
                      ? 'border-rose-200/90 bg-rose-50/30'
                      : pairClashStatus === 'yellow'
                        ? 'border-amber-200/90 bg-amber-50/30'
                        : 'border-[#1E3F4B]/15 bg-[#EFF6F8]/40'
                  }`}>
                    <div>
                      <div className={`inline-block px-2 py-0.5 rounded-md text-[9px] font-black uppercase mb-1.5 border ${
                        pairClashStatus === 'red'
                          ? 'bg-rose-100 text-rose-800 border-rose-200'
                          : pairClashStatus === 'yellow'
                            ? 'bg-amber-100 text-amber-800 border-amber-200'
                            : 'bg-[#EFF6F8] text-[#1E3F4B] border-[#1E3F4B]/15'
                      }`}>
                        {hasRealResidents
                          ? `拟入新客 · 拟入 ×${selectedQuantitiesById[currentCandidate?.id || ''] || 1}`
                          : `待测物种 B · 对比测试`}
                      </div>
                      <div className="font-serif text-[15.5px] font-bold text-slate-900">{getSpeciesNameLocalized(currentCandidate, isEn)}</div>
                      <div className="text-[10px] font-serif italic text-slate-500 mb-3">{currentCandidate?.scientificName || 'Candidate Species'}</div>

                      {/* Sliders */}
                      <div className="space-y-2 text-[10px] font-semibold text-[#1E3F4B]/70">
                        <div>
                          <div className="flex justify-between">
                            <span>适温区间</span>
                            <b>{candidateTempRange[0]} ~ {candidateTempRange[1]}°C</b>
                          </div>
                          <div className="h-1 bg-[#EFF6F8] rounded-full mt-1 relative overflow-hidden">
                            <div className="absolute top-0 bottom-0 bg-[#1E3F4B] rounded-full" style={getRangeSliderStyle(candidateTempRange[0], candidateTempRange[1], 15, 32)} />
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between">
                            <span>酸碱 pH</span>
                            <b>{candidatePhRange[0]} ~ {candidatePhRange[1]}</b>
                          </div>
                          <div className="h-1 bg-[#EFF6F8] rounded-full mt-1 relative overflow-hidden">
                            <div className="absolute top-0 bottom-0 bg-[#1E3F4B] rounded-full" style={getRangeSliderStyle(candidatePhRange[0], candidatePhRange[1], 5.5, 8.5)} />
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between">
                            <span>成体身长</span>
                            <b>{candidateSizeRange[0]} ~ {candidateSizeRange[1]} cm</b>
                          </div>
                          <div className="h-1 bg-[#EFF6F8] rounded-full mt-1 relative overflow-hidden">
                            <div className="absolute top-0 bottom-0 bg-[#1E3F4B] rounded-full" style={getRangeSliderStyle(candidateSizeRange[0], candidateSizeRange[1], 1, 15)} />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 pt-2 border-t border-dashed border-[#1E3F4B]/15 text-[10px] text-[#1E3F4B]/65 leading-tight">
                      <b>行为习性：</b>{currentCandidate?.feedingProfile?.feedingLayer ? `${currentCandidate.feedingProfile.feedingLayer}水层` : '温和游弋'}，体型优势下易激发生理好奇或护食冲动。
                    </div>
                  </div>

                </div>
              </div>

              {/* 2. 诊断结果与诊断原因核心看板 (Diagnostic Verdict & Reasons Deck) */}
              <div className="space-y-4">
                
                {/* 2.1 诊断结论核心大卡片 */}
                <div className={`rounded-[20px] border p-5 shadow-xs transition-all ${
                  pairClashStatus === 'red'
                    ? 'border-rose-200 bg-linear-to-b from-rose-50/60 to-white'
                    : pairClashStatus === 'yellow'
                      ? 'border-amber-200 bg-linear-to-b from-amber-50/60 to-white'
                      : 'border-[#1E3F4B]/15 bg-linear-to-b from-[#EFF6F8]/80 to-white'
                }`}>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-black uppercase tracking-wider text-neutral-500">
                        {hasRealResidents ? '鱼缸准入诊断结论' : '双物种混养诊断结论'}
                      </span>
                      <span className="text-neutral-300">/</span>
                      <span className="text-[11px] font-bold text-neutral-700">
                        {getSpeciesNameLocalized(currentResident, isEn)} × {getSpeciesNameLocalized(currentCandidate, isEn)}
                      </span>
                    </div>

                    <span className={`text-[11px] font-black px-3 py-1 rounded-full border shadow-2xs ${
                      resultAddPolicy === 'allow'
                        ? 'bg-[#EFF6F8] text-[#1E3F4B] border-[#1E3F4B]/25'
                        : (resultAddPolicy === 'confirm' || resultAddPolicy === 'complete_information' || result.level === 'caution' || result.level === 'insufficient_data')
                          ? 'bg-amber-100 text-amber-900 border-amber-300'
                          : 'bg-rose-100 text-rose-900 border-rose-300'
                    }`}>
                      {result.level === 'insufficient_data'
                        ? '🟠 资料不足 · 暂不入缸'
                        : result.level === 'compatible'
                          ? '🟢 已审条件下未见明确冲突'
                          : result.level === 'caution'
                            ? '🟡 谨慎混养 · 需核对条件'
                            : '🔴 不推荐 · 存在阻断风险'}
                    </span>
                  </div>

                  {/* 核心结论标题与一句话综述 */}
                  <div className="mb-4">
                    <div className="text-[22px] font-black tracking-tight text-neutral-900 flex items-center gap-2">
                      <span>
                        {result.level === 'compatible'
                          ? '已审条件下未发现明确冲突'
                          : result.level === 'insufficient_data'
                            ? (result.ruleResult?.warningRules?.length
                              ? '已发现需要谨慎的风险；兼容依据尚未齐全'
                              : '现有审核未显示明确硬冲突；仍不能确认可以混养')
                            : result.level === 'caution'
                              ? '存在条件性风险，需进一步核对'
                              : '当前组合存在明确阻断风险'}
                      </span>
                    </div>
                    <p className={`text-[13px] font-medium mt-1 leading-relaxed ${
                      result.level === 'compatible'
                        ? 'text-[#1E3F4B]'
                        : (result.level === 'caution' || result.level === 'insufficient_data')
                          ? 'text-amber-800'
                          : 'text-rose-800'
                    }`}>
                      {result.level === 'insufficient_data'
                        ? (result.ruleResult?.blockingRules?.[0]
                          ? `${result.ruleResult.blockingRules[0].title}：${result.ruleResult.blockingRules[0].evidence}`
                          : result.ruleResult?.warningRules?.[0]
                            ? `${result.ruleResult.warningRules[0].title}：${result.ruleResult.warningRules[0].evidence}`
                            : result.reasons[0] || '仍缺直接配对依据，不能证明这一组合适合混养。')
                        : result.decision?.summary || '请按下方已审核规则和鱼缸实际条件评估，不保证绝对安全。'}
                    </p>
                    {result.level === 'insufficient_data' && result.ruleResult && (
                      <div className="mt-2 space-y-1 text-[12px] text-neutral-700">
                        {getCompatibilityMissingExplanation(result.ruleResult).userAction && (
                          <p><strong>你需要补充：</strong>{getCompatibilityMissingExplanation(result.ruleResult).userAction}</p>
                        )}
                        {getCompatibilityMissingExplanation(result.ruleResult).systemAction && (
                          <p><strong>Aqua 负责核验：</strong>{getCompatibilityMissingExplanation(result.ruleResult).systemAction}</p>
                        )}
                        {selectedAquarium && onRequestTankInfo && getCompatibilityMissingExplanation(result.ruleResult).missingTank
                          .some(code => code !== 'recorded_life_stage_missing' && code !== 'tank_missing') && (
                          <button type="button" data-action-id="compatibility.complete-tank-details"
                            onClick={() => onRequestTankInfo(
                              getCompatibilityMissingExplanation(result.ruleResult).missingTank
                                .filter(code => code !== 'recorded_life_stage_missing' && code !== 'tank_missing'),
                              selectedAquarium.id)}
                            className="mt-2 inline-flex min-h-10 items-center rounded-full bg-[#1E3F4B] px-4 text-xs font-bold text-white">
                            {isEn ? 'Complete missing tank details' : '去补充鱼缸实测资料'}
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Evidence-based risk findings, never unconditional green. */}
                  {selectedSpecies.length >= 2 && (
                    <section data-ui-block="compatibility-evidence-guided-alternatives"
                      className="mb-4 space-y-3 rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4">
                      <div>
                        <h3 className="text-sm font-black text-[#1E3F4B]">本次判断：风险、原因与下一种选择</h3>
                        <p className="mt-1 text-xs leading-5 text-slate-700">
                          {result.ruleResult?.blockingRules?.length
                            ? '已审资料提示当前组合存在明确阻断，建议不要共同入缸。'
                            : result.ruleResult?.warningRules?.length
                              ? '已审资料提示行为或环境风险，需要审慎处理；没有充分的直接配对证据，不能批准入缸。'
                              : '现有已审规则未发现明确硬冲突，但这不是安全证明：本组合缺少直接审核过的正向配对结论。'}
                        </p>
                      </div>
                      {(result.ruleResult?.blockingRules?.length || result.ruleResult?.warningRules?.length) ? (
                        <ul className="space-y-1 text-xs leading-5 text-slate-700">
                          {[...(result.ruleResult?.blockingRules || []),
                            ...(result.ruleResult?.warningRules || [])].slice(0,3).map(rule => (
                            <li key={rule.code + rule.evidence}>
                              <strong>{rule.title}：</strong>{rule.evidence}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-xs leading-5 text-slate-600">
                          关键缺口：{result.ruleResult?.missingData?.find(rule => rule.code === 'positive_pair_direct_evidence_missing')?.evidence
                            || '仍缺当前组合的直接专业依据或实际鱼缸条件。'}
                        </p>
                      )}
                      <div className="border-t border-slate-100 pt-3">
                        <h4 className="text-xs font-bold text-slate-900">
                          {isEn ? 'Other candidates to investigate' : '自动筛出的替代候选 · 尚待专业核验'}
                        </h4>
                        <p className="mt-1 text-[11px] leading-5 text-slate-600">
                          保留前面的物种、替换最后选择的物种；比较温度、pH、GH 与已审行为风险。
                          群游鱼按已审最低群体数、其他允许探索的行为类型按演示数量试算；不代表实际记录或入缸许可。
                        </p>
                        {selectedAquarium && (!selectedAquarium.ph?.trim() || !selectedAquarium.hardnessDgh?.trim()) && (
                          <p className="mt-1 text-[11px] leading-5 text-amber-800">
                            当前鱼缸未记录{[!selectedAquarium.ph?.trim() ? 'pH' : null,
                              !selectedAquarium.hardnessDgh?.trim() ? 'GH' : null].filter(Boolean).join('、')}实测值；下列仅为物种要求区间交集，仍需核实当前鱼缸是否满足。
                          </p>
                        )}
                        {screenedAlternatives.length > 0 ? (
                          <div className="mt-2 grid gap-2">
                            {screenedAlternatives.map(item => (
                              <button key={item.species.id} type="button"
                                data-action-id="compatibility.try-screened-alternative"
                                onClick={() => {
                                  updateSpeciesIds([...selectedSpecies.slice(0,-1).map(f => f.id),item.species.id]);
                                  // Keep the displayed exploration quantity in the next local preview.
                                  // This is not a saved tank entry or stocking authorization.
                                  setSelectedQuantitiesById(prev => ({...prev,
                                    [item.species.id]: item.assumedCandidateGroupSize}));
                                  setMobileStudioTab('diagnosis');
                                }}
                                className="flex min-h-12 w-full items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left hover:border-[#1E3F4B]/40 hover:bg-[#EFF6F8]">
                                <span className="min-w-0">
                                  <span className="block truncate text-[12px] font-bold text-slate-900">{getSpeciesNameLocalized(item.species,isEn)} · 假设 ×{item.assumedCandidateGroupSize}</span>
                                  <span className="block text-[10px] text-slate-600">
                                    已审环境交集：{item.temperatureOverlap.join('–')}°C · pH {item.phOverlap.join('–')} · GH {item.hardnessOverlap.join('–')} dGH
                                  </span>
                                </span>
                                <span className="shrink-0 text-[10px] font-bold text-amber-800">
                                  待核验 · 换选 <ChevronRight className="inline h-3 w-3" />
                                </span>
                              </button>
                            ))}
                          </div>
                        ) : (
                          <p data-ui-block="compatibility-no-verified-alternative"
                            className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-900">
                            目前没有足够来源支持可推荐的混养同伴。优先保留单养或分缸方案，
                            Aqua 需要继续核验直接配对依据，而不是让你反复试错。
                          </p>
                        )}
                      </div>
                    </section>
                  )}

                  {/* 三大校验规则状态排看板 */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-3 border-t border-neutral-200/60">
                    <div className="rounded-xl bg-white/80 border border-neutral-200/80 p-2.5 text-left">
                      <div className="text-[10px] font-bold text-neutral-500 mb-0.5">理化水质规则</div>
                      <div className={`text-[13px] font-black flex items-center gap-1 ${result.level === 'insufficient_data' ? 'text-amber-800' : 'text-[#1E3F4B]'}`}>
                        <span>{result.level === 'insufficient_data' ? '·' : '✓'}</span>
                        <span>{result.level === 'insufficient_data'
                          ? '部分依据待核验'
                          : `${result.ruleResult?.passedRules?.length ?? 0} 项已通过检查`}</span>
                      </div>
                      <div className="text-[10px] text-neutral-400 mt-0.5">
                        候选物种参考：{candidateTempRange[0]}~{candidateTempRange[1]}°C / pH {candidatePhRange[0]}~{candidatePhRange[1]}（非鱼缸实测）
                      </div>
                    </div>

                    <div className="rounded-xl bg-white/80 border border-neutral-200/80 p-2.5 text-left">
                      <div className="text-[10px] font-bold text-neutral-500 mb-0.5">习性与空间竞争</div>
                      <div className={`text-[13px] font-black flex items-center gap-1 ${
                        result.ruleResult?.warningRules?.length ? 'text-amber-800' : 'text-neutral-600'
                      }`}>
                        <span>{result.ruleResult?.warningRules?.length ? '!' : '✓'}</span>
                        <span>{result.ruleResult?.warningRules?.length
                          ? `${result.ruleResult.warningRules.length} 项需要进一步确认`
                          : result.level === 'insufficient_data' ? '尚无法判定' : '未发现明确习性冲突'}</span>
                      </div>
                      <div className="text-[10px] text-neutral-400 mt-0.5">
                        {currentResident?.feedingProfile?.feedingLayer || '中'}水层 · 游弋空间分布
                      </div>
                    </div>

                    <div className="rounded-xl bg-white/80 border border-neutral-200/80 p-2.5 text-left">
                      <div className="text-[10px] font-bold text-neutral-500 mb-0.5">口裂与捕食拦截</div>
                      <div className={`text-[13px] font-black flex items-center gap-1 ${
                        result.ruleResult?.blockingRules?.length ? 'text-rose-700' : 'text-[#1E3F4B]'
                      }`}>
                        <span>{result.ruleResult?.blockingRules?.length ? '✕' : result.level === 'insufficient_data' ? '·' : '✓'}</span>
                        <span>{result.ruleResult?.blockingRules?.length
                          ? `${result.ruleResult.blockingRules.length} 项阻断规则`
                          : result.level === 'insufficient_data' ? '风险资料不完整' : '未检出明确阻断'}</span>
                      </div>
                      <div className="text-[10px] text-neutral-400 mt-0.5">
                        实际原因以已审核的阻断规则为准
                      </div>
                    </div>
                  </div>

                  {/* Publish only actual cited-source identities. A reviewed
                      rule may be conditional and is never an authorization. */}
                  <details data-ui-block="compatibility-evidence" className="mt-3 rounded-xl border border-neutral-200 bg-white/80 px-3 py-2 text-left">
                    <summary className="cursor-pointer text-[12px] font-bold text-neutral-800">
                      查看判断依据（{resultEvidenceSources.length} 条来源）
                    </summary>
                    {result.level === 'insufficient_data' && (
                      <p className="mt-2 text-[12px] font-medium text-amber-800">
                        {result.reasons[0] || '缺少可适用于此物种的完整审核资料。'} 暂不允许将此组合当成已证实安全。
                      </p>
                    )}
                    {resultEvidenceSources.length === 0 ? (
                      <p className="mt-2 text-[12px] text-neutral-600">当前没有可显示的来源，结论保持保守。</p>
                    ) : (
                      <ul className="mt-2 space-y-2">
                        {resultEvidenceSources.map((source, index) => (
                          <li key={source.id || index} className="text-[11px] leading-relaxed text-neutral-700">
                            {source.publisher} · {typeof source.url === 'string' && source.url.startsWith('https://')
                              ? <a href={source.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-[#1E3F4B]">{source.title || '出版方原文'}</a>
                              : (source.title || '来源待核对')}
                          </li>
                        ))}
                      </ul>
                    )}
                    <p className="mt-2 text-[10px] text-neutral-500">引用只用于追溯当前规则依据；未经确认的品系身份、未审条件和长期安全性不能据此推定。</p>
                  </details>

                  {/* Bioload / 空间负荷状态条 */}
                  <div className="mt-3 pt-3 border-t border-neutral-200/60 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-neutral-600">
                        {selectedAquarium ? '鱼缸生物承载负荷：' : '混养生态契合指数：'}
                      </span>
                      <span className="font-black text-amber-800">
                        {selectedAquarium
                          ? '负荷尚未完成可靠核验'
                          : (tempOverlap && phOverlap ? '物种参数有交集，仍须核对实际环境' : '物种参考范围需进一步核对')}
                      </span>
                    </div>
                    <span className="text-[10px] text-neutral-400">
                      {selectedAquarium 
                        ? (tankVolumeLiters !== null ? `约 ${tankVolumeLiters}L 估算水体 · 非承载安全结论` : '缺少实际长宽高 · 无法核验水体容量')
                        : '基于标准热带淡水生物物理模型演算'}
                    </span>
                  </div>
                </div>

                {/* 2.2 诊断原因与冲突机制深度剖析 (完全无截断、舒展呈现) */}
                <div className="rounded-[20px] border border-neutral-200 bg-white p-5 shadow-xs text-left">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-[13px] font-black text-neutral-900 flex items-center gap-1.5">
                        <span>🔎 混养判断依据</span>
                        <span className="text-[11px] font-normal text-neutral-500">
                          (针对【{getSpeciesNameLocalized(currentResident, isEn)}】与【{getSpeciesNameLocalized(currentCandidate, isEn)}】)
                        </span>
                      </span>
                    </div>
                    <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full border ${conflictAnatomy.solutionTone}`}>
                      {conflictAnatomy.solutionStatus}
                    </span>
                  </div>

                  {/* 3个核心维度剖析卡片 (全文字自然呈现，绝不截断) */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className={`p-3.5 rounded-xl border flex flex-col justify-between ${
                      conflictAnatomy.state === 'red' ? 'bg-rose-50/70 border-rose-200' : conflictAnatomy.state === 'yellow' ? 'bg-amber-50/70 border-amber-200' : 'bg-[#EFF6F8]/70 border-[#1E3F4B]/15'
                    }`}>
                      <div>
                        <div className="text-[10px] font-bold text-neutral-500 mb-1 flex items-center gap-1">
                          <span>🔍 主要判断因素</span>
                        </div>
                        <div className="text-[13px] font-black text-neutral-900 leading-snug break-words">
                          {conflictAnatomy.trigger}
                        </div>
                      </div>
                      <div className="text-[11px] text-neutral-600 mt-2 leading-relaxed">
                        {result.decision?.summary || result.reasons[0] || '当前仅可依据已审核的规则范围判断。'}
                      </div>
                    </div>

                    <div className={`p-3.5 rounded-xl border flex flex-col justify-between ${
                      conflictAnatomy.state === 'red' ? 'bg-rose-50/70 border-rose-200' : conflictAnatomy.state === 'yellow' ? 'bg-amber-50/70 border-amber-200' : 'bg-[#EFF6F8]/70 border-[#1E3F4B]/15'
                    }`}>
                      <div>
                        <div className="text-[10px] font-bold text-neutral-500 mb-1 flex items-center gap-1">
                          <span>📖 具体规则说明</span>
                        </div>
                        <div className="text-[13px] font-black text-neutral-900 leading-snug break-words">
                          {conflictAnatomy.mechanism}
                        </div>
                      </div>
                      <div className="text-[11px] text-neutral-600 mt-2 leading-relaxed">
                        {resultEvidenceSources.length > 0
                          ? `当前有 ${resultEvidenceSources.length} 条来源记录可进一步核对。来源与规则不代表对个体安全的保证。`
                          : '当前没有足够的可核对来源，不能推断具体生理损害或安全性。'}
                      </div>
                    </div>

                    <div className={`p-3.5 rounded-xl border flex flex-col justify-between ${
                      conflictAnatomy.state === 'red' ? 'bg-rose-50/70 border-rose-200' : conflictAnatomy.state === 'yellow' ? 'bg-amber-50/70 border-amber-200' : 'bg-[#EFF6F8]/70 border-[#1E3F4B]/15'
                    }`}>
                      <div>
                        <div className="text-[10px] font-bold text-neutral-500 mb-1 flex items-center gap-1">
                          <span>⚠️ 风险后果与严重度</span>
                        </div>
                        <div className="text-[13px] font-black text-neutral-900 leading-snug break-words">
                          {conflictAnatomy.severity}
                        </div>
                      </div>
                      <div className="text-[11px] text-neutral-600 mt-2 leading-relaxed">
                        {result.level === 'insufficient_data'
                          ? '身份或必要资料不足时暂不入缸；改善造景并不能证明该组合安全。'
                          : result.level === 'not_recommended'
                            ? '已触发不推荐混养的阻断规则，不能用没有证据的造景保证消除风险。'
                            : result.level === 'caution'
                              ? '只表示存在条件性风险，需逐条核实，不承诺一定可以化解。'
                              : '仅限现有已审条件，实际行为和长期养护仍需观察。'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2.3 科学化解处方方案 (清晰结构化平铺，杜绝碎片化堆砌) */}
                <div className="rounded-[20px] border border-neutral-200 bg-white p-5 shadow-xs text-left">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[13px] font-black text-neutral-900 flex items-center gap-1.5">
                      <span>📋 已审核条件与后续核对</span>
                      <span className="text-[11px] font-normal text-neutral-500">
                        (仅基于所列来源和规则，不保证绝对安全)
                      </span>
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {prescriptionList.map((item, idx) => (
                      <div key={idx} className="rounded-xl border border-neutral-200 bg-neutral-50/80 p-3.5 flex flex-col justify-between text-left">
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded ${item.badgeClass}`}>{item.badge}</span>
                            <span className={`text-[10px] font-bold ${item.hintColor}`}>{item.hint}</span>
                          </div>
                          <div className="text-[12px] font-black text-neutral-900 leading-snug mb-1">{item.title}</div>
                          <div className="text-[11px] text-neutral-600 leading-relaxed break-words">{item.desc}</div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* 底部行动操作栏 */}
                  <div className="mt-4 pt-4 border-t border-neutral-100 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          if (onSaveToWishlist) {
                            await onSaveToWishlist(candidateSpecies.map(s => s.id));
                            setResultFeedback('已加入心仪种草单。');
                          } else {
                            setResultFeedback('已加入心仪草稿。');
                          }
                        } catch {
                          setResultFeedback('加入心仪清单失败，请重试。');
                        }
                      }}
                      className="px-4 py-2 rounded-full border border-neutral-300 bg-white text-[12px] font-bold text-neutral-700 hover:bg-neutral-50 shadow-2xs transition-all"
                    >
                      加入心仪种草单 (暂不入缸)
                    </button>

                    {selectedAquarium ? (
                      <button
                        type="button"
                        disabled={isAddingToAquarium}
                        onClick={handlePrimaryResultAction}
                        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#1E3F4B] text-white text-[12px] font-black hover:bg-[#2A5B6C] shadow-sm transition-all disabled:opacity-50"
                      >
                        {isAddingToAquarium ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>正在写入...</span>
                          </>
                        ) : (
                          <>
                            <span>{resultAddPolicy === 'allow' ? '确认后记录到我的鱼缸' : resultAddPolicy === 'confirm' ? '查看条件并确认入缸' : resultAddPolicy === 'complete_information' ? (getCompatibilityMissingExplanation(result.ruleResult).missingTank.some(code => code !== 'recorded_life_stage_missing' && code !== 'tank_missing') ? '补充鱼缸资料 · 返回判断' : '专业资料不足 · 保存候选') : '已阻断 · 重新选择组合'}</span>
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-xs">→</span>
                          </>
                        )}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setResultFeedback('该组合已保存，您可以在“我的鱼缸”中以此为基础新建草缸！');
                          if (onViewAquarium) onViewAquarium();
                        }}
                        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#1E3F4B] text-white text-[12px] font-black hover:bg-[#2A5B6C] shadow-sm transition-all"
                      >
                        <span>基于该组合新建鱼缸</span>
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-xs">→</span>
                      </button>
                    )}
                  </div>
                </div>

              </div>

              {/* Feedback and Record Error Alerts */}
              {resultFeedback && (
                <div className="flex items-center justify-between p-3 rounded-xl bg-[#EFF6F8] border border-[#1E3F4B]/15 text-[#1E3F4B] text-[11px] font-bold">
                  <span>{resultFeedback}</span>
                  {addedSpeciesIds.length > 0 && onViewAquarium && (
                    <button
                      type="button"
                      onClick={onViewAquarium}
                      className="px-3 py-1 rounded-full bg-white text-[#1E3F4B] font-black shadow-2xs hover:bg-[#EFF6F8] transition-colors"
                    >
                      查看我的鱼缸 →
                    </button>
                  )}
                </div>
              )}
              {recordError && (
                <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-bold">
                  {recordError}
                </div>
              )}
            </>
          )}

        </div>

      </div>
    </section>
    <CompatibilityBottomSheet
      isEn={isEn}
      activeModal={activeModal}
      onClose={() => {
        setConfirmingCautionAdd(false);
        setActiveModal(null);
      }}
      result={result}
      meta={meta}
      riskConclusion={riskConclusion}
      conflictTags={conflictTags}
      actionHints={actionHints}
      acceptLabel={confirmingCautionAdd ? (isEn ? 'Actually stocked, record now' : '已经实际入缸，记录下来') : (isEn ? 'Got it' : '我知道了')}
      onAccept={() => {
        if (confirmingCautionAdd) {
          void performAddToAquarium();
          return;
        }
        setActiveModal(null);
        setResultFeedback('已确认混养提醒，可以继续调整组合。');
      }}
      onEdit={() => {
        setActiveModal(null);
        setResultFeedback('已返回组合编辑，可以继续移除或添加生物。');
      }}
    />
    <Dialog open={isClearConfirmOpen} onOpenChange={setIsClearConfirmOpen}>
      <DialogContent showCloseButton={false} className="w-[min(420px,calc(100vw-32px))] overflow-hidden rounded-[24px] border-border bg-white p-0">
        <DialogHeader className="border-b border-border/70 px-6 py-5 text-left">
          <DialogTitle className="text-[18px] font-black text-ink">{isEn ? 'Clear current species selection?' : '清空当前混养组合？'}</DialogTitle>
          <DialogDescription className="mt-1 text-[12px] font-bold leading-relaxed text-ink/55">
            将移除当前已选的 {selectedCount} 种生物和数量设置，此操作不会删除鱼缸里的真实生物。
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="grid grid-cols-2 gap-2 border-t border-border/70 bg-white px-6 pb-[calc(22px+env(safe-area-inset-bottom))] pt-4">
          <button
            type="button"
            onClick={() => setIsClearConfirmOpen(false)}
            className="h-11 rounded-full border border-border bg-white text-[13px] font-black text-ink/60 hover:border-ink/20 hover:text-ink"
          >
            {isEn ? 'Keep Selection' : '保留组合'}
          </button>
          <button
            type="button"
            onClick={clearSelectedSpecies}
            className="h-11 rounded-full bg-red-600 text-[13px] font-black text-white hover:bg-red-700"
          >
            {isEn ? 'Confirm Clear' : '确认清空'}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    </>
  );
}
