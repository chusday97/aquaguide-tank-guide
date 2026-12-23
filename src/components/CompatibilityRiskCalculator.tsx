import { memo, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { AlertTriangle, ArrowLeft, CheckCircle2, ChevronDown, ChevronRight, Loader2, Search, X, Sparkles, Scale, ShieldCheck, Zap, Thermometer, Ruler, Swords, Droplets, Box, Layers } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { fishData } from '../data/fishData';
import { getCompatibilityMissingExplanation } from '../services/compatibility/compatibility-missing-explanation.service';
import { getCompatibilityScreenedAlternatives } from '../services/compatibility/compatibility-alternative-screening.service';
import { CompatibilityStageView } from './compatibility/CompatibilityStageView';
import { LifeStageIconPicker, formatLifeStageDisplay } from './common/LifeStageIconPicker';
import { selectCalculatorAquarium } from '../services/aquarium/aquarium-selection.service';
import i18n from '../i18n';
import { getLocalizedAquariumName, englishTranslations } from '../i18n/localizeData';
import { autoTranslations } from '../i18n/localizeDataAuto';
import { matchesFishSearchKeyword } from '../lib/speciesSearchAliases';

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
  if (!isEn) {
    const zhMap: Record<string, string> = {
      'Peaceful': '温和',
      'peaceful': '温和',
      'Territorial': '有领地性',
      'territorial': '有领地性',
      'Aggressive': '凶猛',
      'aggressive': '凶猛',
      'Semi-Aggressive': '略具攻击性',
      'Semi-aggressive': '略具攻击性',
      'Cautious': '谨慎',
    };
    return zhMap[val] || val;
  }
  const map: Record<string, string> = {
    '温和': 'Peaceful',
    '有领地意识': 'Territorial',
    '有领地性': 'Territorial',
    '具攻击性': 'Aggressive',
    '凶猛': 'Aggressive',
    '谨慎': 'Cautious',
  };
  return map[val] || val;
};

const getHousingModeLocalized = (val: string | undefined, isEn = false): string => {
  if (!val) return isEn ? 'Not enough information' : '信息还不够';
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
import { LAUNCH_COHORT_IDS } from '../data/compatibility-launch-cohort';
import { addSpeciesFavorite, getSpeciesFavoriteIds } from '../services/favorites/favorites.service';
import { saveCompatibilityDraft, getSavedCompatibilityDraft } from '../services/storage/local-app-state';
import { getCompatibilityPresentation } from '../services/compatibility/compatibility-presentation.service';
import { evaluateCompatibilityTwoStages } from '../services/compatibility/compatibility-two-stage.service';
import { selectVisibleCompatibilityCautions } from '../lib/compatibility/rule-semantics';
import { applyCompatibilityStabilityConfirmation, type CompatibilityStabilityConfirmation } from '../services/compatibility/compatibility-stability.service';
import { isCompatibilityCalculatorSelectableSpecies } from '../services/compatibility/compatibility-domain-scope.service';
import { trackCompatibilityBadcases } from '../services/compatibility/compatibility-observability.service';
import { getCompatibilityStatusLabelLocalized } from '../services/compatibility/compatibility-status-label.service';
import { submitFeedback } from '../services/feedback/feedback.service';
import { getSpeciesHousingAuthority } from '../modules/knowledge/speciesHousingAuthority';
import { getCompatibilitySpeciesOverview, getCompatibilitySharedWaterConditions } from '../services/compatibility/compatibility-species-overview.service';
import { buildBeginnerSpeciesSummary } from '../modules/knowledge/speciesBeginnerSummary';
import { getRuntimeCompatibilityEvidenceRevision, subscribeRuntimeCompatibilityEvidence } from '../data/runtimeCompatibilityEvidence';

const getDisplayImage = getSpeciesDisplayImage;

const isCompatibilityLivestock = isCompatibilityCalculatorSelectableSpecies;

const isReviewedSolitaryRequirement = (fish: Fish) => getSpeciesHousingAuthority(fish).solitaryRequired;

const getEffectiveHousingLabel = (fish: Fish, isEn = false) => getSpeciesHousingAuthority(fish, isEn).label;

/** The search, selection and common-fish surfaces use the SAME approved facts
 * as the result panel. Memoization avoids reparsing field reviews on every
 * keystroke or quantity change. Raw catalog defaults never imply approval. */
const ReviewedFishQuickFacts = memo(({
  fish, isEn, showBehavior = true, className = '',
}: { fish: Fish; isEn: boolean; showBehavior?: boolean; className?: string }) => {
  const reviewedAuthorityRevision = useSyncExternalStore(subscribeRuntimeCompatibilityEvidence, getRuntimeCompatibilityEvidenceRevision);
  const facts = useMemo(() => getCompatibilitySpeciesOverview(fish), [fish, reviewedAuthorityRevision]);
  const temperature = facts.temperature.reviewed
    ? facts.temperature.value : (isEn ? 'not enough reliable data' : '暂无可靠数据');
  const ph = facts.ph.reviewed
    ? facts.ph.value.replace(/^pH\s*/i, '') : (isEn ? 'not enough reliable data' : '暂无可靠数据');
  const behavior = facts.temperament.reviewed
    ? facts.temperament.value : (isEn ? 'behavior data missing' : '习性信息待补');
  return (
    <span
      data-ui-block="compatibility-reviewed-selection-facts"
      data-species-id={fish.id}
      data-temperature-reviewed={String(facts.temperature.reviewed)}
      data-ph-reviewed={String(facts.ph.reviewed)}
      className={className}
      title={isEn ? 'Only reliable home care facts are used for compatibility decisions; references alone do not authorize stocking.'
        : '这里只显示有可靠依据的养护条件；其他参考数据不能直接证明混养安全。'}
    >
      {isEn ? 'Temp ' : '水温 '}{temperature} · pH {ph}
      {showBehavior && <> · {behavior}</>}
    </span>
  );
});
ReviewedFishQuickFacts.displayName = 'ReviewedFishQuickFacts';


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

type CautionExplanationKind = 'specific_conditions' | 'pending_science' | 'catalog_temperament' | 'catalog_and_pending' | 'unexplained';

// UI-only classification of existing Domain warning codes. It never changes
// severity, PairRules or permission to add fish to an aquarium.
export const classifyCautionExplanation = (warningCodes: readonly string[]): CautionExplanationKind => {
  const codes = new Set(warningCodes);
  if (codes.size === 0) return 'unexplained';
  if ([...codes].some(code => code !== 'catalog_temperament_caution' && code !== 'screening_science_review_pending')) {
    return 'specific_conditions';
  }
  if (codes.has('catalog_temperament_caution') && codes.has('screening_science_review_pending')) return 'catalog_and_pending';
  if (codes.has('screening_science_review_pending')) return 'pending_science';
  return 'catalog_temperament';
};

const getRiskConclusion = (
  level: CompatibilityRiskLevel,
  species: Fish[],
  reasons: string[],
  scope?: string,
  cautionWarningCodes: readonly string[] = [],
) => {
  if (species.length < 2) return '';
  const isEn = Boolean(i18n.language?.startsWith('en'));
  if (level === 'not_recommended') return isEn ? 'Not recommended under current conditions; remove risks first.' : '当前条件下不建议加入，先移除阻断风险。';
  if (level === 'insufficient_data') return isEn ? 'Basic screening fields are missing; complete them before comparing.' : '缺少水温、pH、体型或性情等基础字段，补齐后才能判断。';
  if (level === 'caution') {
    switch (classifyCautionExplanation(cautionWarningCodes)) {
      case 'pending_science':
        return isEn
          ? 'Direct scientific evidence is still under review. This is not a confirmed conflict or stocking approval.'
          : '直接配对的科学证据仍待审核；不等同于已确认冲突，也不是入缸许可。';
      case 'catalog_temperament':
        return isEn
          ? 'Only a general catalog temperament caution is available; a direct pair conflict has not been verified. Review conditions before stocking.'
          : '目前仅有目录性情提醒，尚未验证本组合的具体冲突；请核对实际条件，勿直接入缸。';
      case 'catalog_and_pending':
        return isEn
          ? 'General temperament caution and pending scientific review; neither establishes a verified pair conflict or stocking approval.'
          : '存在通用性情提醒且配对证据待审核；不能据此认定具体冲突，也不能视为可入缸。';
      case 'specific_conditions':
        return isEn
          ? 'Specific conditional risks are listed below. Check each reviewed rule before deciding what to do next.'
          : '已有具体条件性风险提示；请逐条核对下方规则与依据，再决定后续操作。';
      default:
        return isEn
          ? 'Caution requires further verification; no verified reason is available to approve stocking.'
          : '当前为谨慎混养，但尚未形成可核验的具体解释；请勿据此直接入缸。';
    }
  }
  if (scope === 'species_only') return isEn
    ? 'No explicit conflict found in the preliminary species screen; this is not stocking approval.'
    : '基础属性初筛未发现明确冲突；这不代表当前鱼缸已适配或正式入缸许可。';
  return isEn ? 'Compatible under the reviewed tank conditions.' : '当前鱼缸条件下未发现明确冲突。';
};


const getPrimaryResultButtonLabel = (level: CompatibilityRiskLevel, scope?: string) => {
  const isEn = Boolean(i18n.language?.startsWith('en'));
  if (scope === 'species_only' && level === 'compatible') return isEn ? 'Screen complete' : '初筛完成';
  if (level === 'compatible') return isEn ? 'Already stocked? Record now' : '已经实际入缸，记录下来';
  if (level === 'not_recommended') return isEn ? 'Reselect Stocking Mix' : '重新选择组合';
  if (level === 'insufficient_data') return isEn ? 'Complete Basic Fields' : '补充基础资料';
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
  if (level === 'compatible' && result.ruleResult?.metadata.scope === 'species_only') {
    return [
      '物种层面基础属性初筛未发现明确冲突；这不等于已经批准入缸。',
      '基础初筛不要求测 GH（水的软硬程度）；只有硬度敏感或已审核硬度冲突时建议补测。实际入缸还需核对鱼缸水温、酸碱度（pH）、空间、群体数量和生命阶段。',
    ];
  }
  // Unknown evidence must take precedence over any generic adjustment hint.
  if (level === 'insufficient_data') {
    const gap = getCompatibilityMissingExplanation(result.ruleResult);
    return [
      ...(gap.userAction ? [`你需要：${gap.userAction}。`] : []),
       ...(gap.systemAction ? [`Aqua 还需确认：${gap.systemAction}。`] : []),
       '条件还不够明确，可先保存备选，不要直接入缸。',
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
  onBrowseSpecies?: (speciesId: string) => void;
  /** Review and persistence must target the calculator's selected aquarium. */
  onAddToAquarium?: (items: { fishId: string; quantity: number }[], aquariumId: string) => void | Promise<{ message?: string } | void>;
  onRequestTankInfo?: (missingRuleCodes: string[], aquariumId: string) => void;
  /** Explicit user navigation only: edit existing tank values, return to this same selection. */
  onEditTankSettings?: (panel: 'size' | 'parameters', aquariumId: string) => void;
  onCreateTank?: () => void;
  onSaveToWishlist?: (speciesIds: string[]) => void | Promise<void>;
  onViewAquarium?: () => void;
  /** Existing tank observation ONLY. Never records planned species or grants stocking approval. */
  onRecordExistingObservation?: (aquariumId: string) => void;
  preferredSpeciesIds?: string[];
  aquariums?: Aquarium[];
  activeAquariumId?: string;
  onAquariumChange?: (aquariumId: string) => void;
  onEvaluationRecorded?: () => void;
};

const commonPreviewNames = ['红绿灯', '宝莲灯', '白云金丝', '孔雀鱼', '迷你鹦鹉鱼', '咖啡鼠', '月光鱼', '樱桃灯'];

const getCommonPreviewSpecies = (): Fish[] => Array.from(new Map(
  [
    ...commonPreviewNames.map(name => fishData.find(fish => fish.name === name) || fishData.find(fish => fish.name.includes(name))),
    ...LAUNCH_COHORT_IDS.map(id => fishData.find(fish => fish.id === id)),
  ].filter((fish): fish is Fish => Boolean(fish))
    .map(fish => [fish.id, fish] as const),
).values());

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
  onBrowseSpecies,
  onAddToAquarium,
  onRequestTankInfo,
  onSaveToWishlist,
  onEditTankSettings,
  onCreateTank,
  onViewAquarium,
  preferredSpeciesIds = [],
  onRecordExistingObservation,
  aquariums = [],
  activeAquariumId = '',
  onAquariumChange,
  onEvaluationRecorded,
}: CompatibilityRiskCalculatorProps = {}) {
  const isEn = Boolean(i18n.language?.startsWith('en'));
  const reviewedAuthorityRevision = useSyncExternalStore(subscribeRuntimeCompatibilityEvidence, getRuntimeCompatibilityEvidenceRevision);
  const [mobileStudioTab, setMobileStudioTab] = useState<'diagnosis' | 'selection'>(() => {
    return (speciesIds && speciesIds.length >= 2) ? 'diagnosis' : 'selection';
  });
  const [searchTerm, setSearchTerm] = useState('');
  const selectionPaneRef = useRef<HTMLDivElement>(null);
  const speciesSearchRef = useRef<HTMLInputElement>(null);
  const [showAlternativeActions, setShowAlternativeActions] = useState(false);
  const [internalSpeciesIds, setInternalSpeciesIds] = useState<string[]>([]);
  const [resultFeedback, setResultFeedback] = useState('');
  const [experienceOutcome, setExperienceOutcome] = useState<'stable' | 'conflict' | ''>('');
  const [experienceDuration, setExperienceDuration] = useState('');
  const [experienceNotes, setExperienceNotes] = useState('');
  const [experienceConfirmed, setExperienceConfirmed] = useState(false);
  const [experienceSubmitState, setExperienceSubmitState] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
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
  const [draftVersion, setDraftVersion] = useState(0);
  const savedDraft = useMemo(() => (
    typeof window === 'undefined' ? null : getSavedCompatibilityDraft(selectedAquarium?.id ?? null)
  ), [selectedAquarium?.id, draftVersion]);
  // Restoration is an explicit user action. Never silently replace a new
  // plan or transfer lifecycle assumptions when a tank is switched.
  const restoreSavedDraft = () => {
    const draft = getSavedCompatibilityDraft(selectedAquarium?.id ?? null);
    if (!draft) {
      setResultFeedback('当前鱼缸没有保存的备选方案。');
      return;
    }
    if (draft.items.some(item => !fishData.some(fish => fish.id === item.fishId && isCompatibilityLivestock(fish)))) {
      setResultFeedback('保存的方案包含当前无法评估的物种，未自动替换或放行。');
      return;
    }
    updateSpeciesIds(draft.items.map(item => item.fishId));
    setSelectedQuantitiesById(Object.fromEntries(draft.items.map(item => [item.fishId, item.quantity])));
    setPlannedLifeStageById(Object.fromEntries(draft.items.map(item => [item.fishId, item.lifeStage])));
    setResultFeedback('已恢复该鱼缸最近保存的方案；系统将按当前条件重新判断，不会自动入缸。');
    setRecordError('');
  };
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

  type PopularCategoryKey = 'all' | 'tetra' | 'livebearer' | 'labyrinth' | 'bottom' | 'shrimp' | 'coldwater';
  const [candidateSourceTab, setCandidateSourceTab] = useState<'recommend' | 'tank' | 'wishlist'>('recommend');
  const [popularCategory, setPopularCategory] = useState<PopularCategoryKey>('all');

  const POPULAR_CATEGORY_OPTIONS: Array<{ key: PopularCategoryKey; zh: string; en: string }> = [
    { key: 'all', zh: '全部', en: 'All' },
    { key: 'tetra', zh: '灯鱼', en: 'Tetras' },
    { key: 'livebearer', zh: '孔雀/玛丽', en: 'Livebearers' },
    { key: 'labyrinth', zh: '斗鱼', en: 'Bettas' },
    { key: 'bottom', zh: '鼠鱼/底栖', en: 'Bottom' },
    { key: 'shrimp', zh: '虾螺', en: 'Shrimp' },
    { key: 'coldwater', zh: '冷水', en: 'Coldwater' },
  ];

  const browsePopularSpecies = useMemo(() => {
    const pool = fishData.filter(isCompatibilityLivestock);
    if (popularCategory === 'all') {
      const seeded = getCommonPreviewSpecies().filter(isCompatibilityLivestock);
      if (seeded.length >= 18) return seeded.slice(0, 24);
      const seen = new Set(seeded.map(item => item.id));
      const merged = [...seeded];
      for (const fish of pool) {
        if (!seen.has(fish.id)) {
          seen.add(fish.id);
          merged.push(fish);
        }
        if (merged.length >= 24) break;
      }
      return merged;
    }
    const regexByCategory: Record<Exclude<PopularCategoryKey, 'all'>, RegExp> = {
      tetra: /灯|脂鲤|霓虹|宝莲|红绿|斑马|鲃|鿕|tetra|danio|rasbora/i,
      livebearer: /孔雀|玛丽|月光|剑尾|米奇|球鱼|guppy|molly|platy|swordtail/i,
      labyrinth: /斗鱼|曼龙|丽丽|珍珠马甲|天堂鱼|betta|gourami/i,
      bottom: /鼠鱼|异形|胡子|清道夫|鳅|吸盘|小精灵|corydoras|pleco|loach|otocinclus/i,
      shrimp: /虾|螺|蟹|螯虾|shrimp|snail|nerite|caridina|neocaridina/i,
      coldwater: /金鱼|白云金丝|锦鲤|鳑鲏|观背青鳉|麦穗|goldfish|minnow|medaka|koi/i,
    };
    const pattern = regexByCategory[popularCategory];
    return pool
      .filter(fish => pattern.test(`${fish.name} ${fish.category || ''} ${fish.scientificName || ''}`))
      .slice(0, 24);
  }, [popularCategory]);

  const wishlistSpecies = useMemo(() => {
    const favoriteIds = new Set(getSpeciesFavoriteIds());
    return fishData.filter(fish => favoriteIds.has(fish.id) && isCompatibilityLivestock(fish));
  }, [resultFeedback]);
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
  const selectedSpeciesOverview = useMemo(
    () => selectedSpecies.map(fish => ({ fish, facts: getCompatibilitySpeciesOverview(fish) })),
    [selectedSpecies, reviewedAuthorityRevision],
  );
  const sharedWaterConditions = useMemo(
    () => getCompatibilitySharedWaterConditions(selectedSpeciesOverview.map(item => item.facts)),
    [selectedSpeciesOverview],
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
  const result = useMemo(() => calculateRisk(selectedItems, evaluationAquarium), [evaluationAquarium, selectedItems, reviewedAuthorityRevision]);
  // Read-only two-stage projection. Existing add/record handlers stay authoritative.
  const twoStageResult = useMemo(() => selectedItems.length >= 2
    ? evaluateCompatibilityTwoStages({
        items: selectedItems.map(item => ({
          species: item.species, quantity: item.quantity,
          origin: 'candidate' as const,
          existingBatches: item.existingBatches,
          candidateLifeStage: item.candidateLifeStage,
        })),
        tank: evaluationAquarium,
      })
    : null, [selectedItems, evaluationAquarium, reviewedAuthorityRevision]);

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
    const tankContext = evaluationAquarium ? {
      waterType: evaluationAquarium.waterType ?? null,
      targetTemperature: evaluationAquarium.targetTemperature ?? null,
      ph: evaluationAquarium.ph ?? null,
      hardnessDgh: evaluationAquarium.hardnessDgh ?? null,
      dimensions: evaluationAquarium.dimensions ?? null,
      equipment: evaluationAquarium.equipment ?? null,
      stabilityContext: evaluationAquarium.stabilityContext ?? null,
      residents: evaluationAquarium.fishes.map(fish => `${fish.fishId}:${fish.quantity}:${(fish.batches || [])
        .map(batch => `${batch.quantity}:${batch.lifeStage}:${batch.reproductiveState}`).sort().join(',')}`).sort(),
    } : null;
    // Persist the same semantic evaluation identity across remounts. Quantities,
    // life stages, actual tank conditions and decision rules are material inputs;
    // an unchanged page reload must not become a new historical decision.
    const key = JSON.stringify({
      aquariumId: selectedAquarium.id,
      selected: selectedItems.map(item => `${item.species.id}:${item.quantity}:${item.candidateLifeStage}:${(item.existingBatches || [])
        .map(batch => `${batch.quantity}:${batch.lifeStage}:${batch.reproductiveState}`).sort().join(',')}`).sort(),
      tankContext,
      catalogVersion: result.ruleResult.metadata.catalogVersion,
      status: result.level,
      pairSignature,
    });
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
    recordTankCompatibility({ aquariumId: selectedAquarium.id, speciesIds: selectedItems.map(item => item.species.id), status: result.level, evaluationSignature: key });
    onEvaluationRecorded?.();
  }, [onEvaluationRecorded, result.level, result.ruleResult, selectedAquarium, selectedItems, evaluationAquarium]);
  const meta = getRiskMeta(result.level);
  const riskConclusion = getRiskConclusion(
    result.level,
    selectedSpecies,
    result.reasons,
    result.ruleResult?.metadata.scope,
    result.ruleResult?.warningRules.map(rule => rule.code) ?? [],
  );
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
      primaryActionLabel: getPrimaryResultButtonLabel(result.level, result.ruleResult?.metadata.scope),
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
  // A species-only compatible screen is never an add authorization.
  const resultAddPolicy = result.level === 'empty' ? null
    : result.ruleResult?.metadata.scope === 'species_only'
      ? 'complete_information'
      : getTankCompatibilityAddPolicy(result.level);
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
    // The M2 60-ID set is a science-review priority, NOT the user's search
    // or preview ceiling. All 308 existing fish retain the original engine.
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
  const [activeComparePairKey, setActiveComparePairKey] = useState<string>('');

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

  // Present the full n-species aggregate separately from an explicitly
  // selected pair. The existing decision engine owns all n*(n-1)/2 pairs.
  const pairDecisions = result.decision?.pairResults || [];
  const focusedPair = pairDecisions.find(pair =>
    [pair.speciesA.id,pair.speciesB.id].sort().join('__') === activeComparePairKey
  ) || pairDecisions[0] || null;
  const currentResident = useMemo(() => {
    return selectedSpecies.find(f => f.id === focusedPair?.speciesA.id)
      || existingResidentSpecies.find(s => s.id === activeCompareResidentId)
      || existingResidentSpecies[0] || selectedSpecies[0];
  }, [focusedPair, activeCompareResidentId, existingResidentSpecies, selectedSpecies]);
  const currentCandidate = useMemo(() => {
    return selectedSpecies.find(f => f.id === focusedPair?.speciesB.id)
      || candidateSpecies.find(s => s.id !== currentResident?.id)
      || candidateSpecies[0] || selectedSpecies[1] || selectedSpecies[0];
  }, [focusedPair, candidateSpecies, currentResident, selectedSpecies]);
  const currentPairResult = focusedPair;  // An unmeasured aquarium has NO observed capacity. Do not display the old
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
  const singleApprovedFacts = useMemo(
    () => singleCandidateSpecies ? getCompatibilitySpeciesOverview(singleCandidateSpecies) : null,
    [singleCandidateSpecies, reviewedAuthorityRevision],
  );
  const singleTempRange = useMemo(() => {
    const bounds = singleApprovedFacts?.reviewedRanges.temperature;
    return bounds ? [bounds.min, bounds.max] as [number, number] : null;
  }, [singleApprovedFacts]);
  const singlePhRange = useMemo(() => {
    const bounds = singleApprovedFacts?.reviewedRanges.ph;
    return bounds ? [bounds.min, bounds.max] as [number, number] : null;
  }, [singleApprovedFacts]);
  const singleApprovedTank = useMemo(() => {
    if (!singleCandidateSpecies || singleApprovedFacts?.identityHeld) return null;
    const fact = buildBeginnerSpeciesSummary(singleCandidateSpecies).facts.find(item => item.label === '至少多大鱼缸');
    const match = fact?.verified ? /(?:≥\s*)?(\d+(?:\.\d+)?)\s*L/u.exec(fact.value) : null;
    return match ? Number(match[1]) : null;
  }, [singleCandidateSpecies, singleApprovedFacts]);
  const recordedTemp = Number.parseFloat(selectedAquarium?.targetTemperature || '');
  const recordedPh = Number.parseFloat(String(selectedAquarium?.ph ?? ''));
  const targetTankTemp = Number.isFinite(recordedTemp) && recordedTemp > 0 ? recordedTemp : null;
  const targetTankPh = Number.isFinite(recordedPh) && recordedPh > 0 ? recordedPh : null;
  const singleMinTankVolume = singleApprovedTank;
  const isSingleTempMatch = Boolean(singleTempRange && targetTankTemp !== null && targetTankTemp >= singleTempRange[0] && targetTankTemp <= singleTempRange[1]);
  const isSinglePhMatch = Boolean(singlePhRange && targetTankPh !== null && targetTankPh >= singlePhRange[0] && targetTankPh <= singlePhRange[1]);
  const isSingleVolumeMatch = Boolean(singleMinTankVolume !== null && tankVolumeLiters !== null && tankVolumeLiters >= singleMinTankVolume);
  const isSingleFitOverall = Boolean(!singleApprovedFacts?.identityHeld && isSingleTempMatch && isSinglePhMatch && isSingleVolumeMatch);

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
    // The overall risk deck must explain the most severe GROUP rule;
    // switching a pair is only a detail lens, never the group verdict.
    const issue = selectedSpecies.length >= 3
      ? (result.ruleResult?.blockingRules?.[0] || result.ruleResult?.warningRules?.[0])
      : currentPairResult?.primaryReason;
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
      solutionStatus: '🟠 信息还不够 · 暂不入缸',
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
  }, [currentPairResult, selectedSpecies.length, result.level, result.ruleResult, result.decision?.summary, result.reasons]);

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
        '还不能确认适合一起养，可先保存备选，不要直接入缸。',
      ].filter((text): text is string => Boolean(text))
      : (result.level === 'caution'
        ? selectVisibleCompatibilityCautions(rules)
        : rules.slice(0, 3)).map(rule => rule.evidence || rule.title).filter(Boolean);
    if (!descriptions.length) descriptions.push('请对照已审核规则核对鱼缸条件；无法保证绝对安全。');
    return descriptions.map((desc, index) => ({
      badge: result.level === 'insufficient_data' ? '还不能确定'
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
      .filter(fish => matchesFishSearchKeyword(fish, keyword))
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
    // The 60 species are a review *priority*, not a hidden search gate.
    // Unreviewed identity/fields remain constrained by existing engine rules.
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
    if (pairIds.some(id => !fishData.some(fish => fish.id === id && isCompatibilityLivestock(fish)))) {
      setResultFeedback('快捷组合包含尚不支持混养评估的生物，请改选鱼类。');
      return;
    }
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

  // Presentation only; keep all authoritative decisions in the original engine.
  // Hard blocks outrank incidental warnings from another pair.
  const clearlyBlockedPairs = pairDecisions.filter(pair => pair.status === 'not_recommended');
  const relevantPair = clearlyBlockedPairs[0]
    || pairDecisions.find(pair => pair.status === 'caution')
    || pairDecisions.find(pair => pair.status === 'insufficient_data')
    || pairDecisions[0] || null;
  const firstApplicableRule = result.level === 'not_recommended'
    ? result.ruleResult?.blockingRules[0]
    : result.level === 'caution'
      ? result.ruleResult?.warningRules[0]
      : result.ruleResult?.missingData[0];
  const plainPrimaryCause = (relevantPair?.primaryReason?.evidence && (
    result.level !== 'not_recommended' || relevantPair.status === 'not_recommended'
  ) ? relevantPair.primaryReason.evidence : null)
    || firstApplicableRule?.evidence
    || (result.level === 'insufficient_data'
      ? getCompatibilityMissingExplanation(result.ruleResult).headline
      : result.reasons[0])
    || '目前缺少能确定此组合是否合适的专业依据。';
  const plainReaderCause = /\bGH\b/i.test(plainPrimaryCause) && plainPrimaryCause.includes('没有交集')
    ? '这两种鱼适合的水质硬度范围不重合。'
    : plainPrimaryCause;
  const suggestedRemoval = !hasRealResidents && result.level === 'not_recommended'
    && clearlyBlockedPairs.length > 0
    ? selectedSpecies.map((species, index) => ({
        species, index,
        hardConflicts: clearlyBlockedPairs.filter(pair =>
          pair.speciesA.id === species.id || pair.speciesB.id === species.id
        ).length,
      })).sort((a,b) => b.hardConflicts - a.hardConflicts || b.index - a.index)[0]?.species
    : null;
  const alternativeTarget = suggestedRemoval || (hasRealResidents ? candidateSpecies[candidateSpecies.length - 1] : selectedSpecies[selectedSpecies.length - 1]) || null;
  const screenedAlternatives = useMemo(() => (
    alternativeTarget && selectedSpecies.length >= 2
      && (result.level === 'not_recommended' || result.level === 'caution')
      ? getCompatibilityScreenedAlternatives([
          ...selectedSpecies.filter(fish => fish.id !== alternativeTarget.id), alternativeTarget,
        ], selectedAquarium, 3)
      : []
  ), [selectedSpecies, selectedAquarium, result.level, alternativeTarget?.id]);
  const blockingCodes = result.ruleResult?.blockingRules.map(rule => rule.code).join('|') || '';
  const cautionCodes = new Set(result.ruleResult?.warningRules.map(rule => rule.code) || []);
  const sharedTemperature = sharedWaterConditions.find(condition => condition.key === 'temperature');
  const sharedPh = sharedWaterConditions.find(condition => condition.key === 'ph');
  const sharedGh = sharedWaterConditions.find(condition => condition.key === 'gh');
  // A tank-setting blocker is different from two fish having no common
  // temperature range. This changes advice only, never the engine verdict.
  const tankTemperatureOnlyBlock = Boolean(result.ruleResult?.blockingRules.length
    && result.ruleResult.blockingRules.every(rule => rule.code === 'tank_temperature_conflict'));
  // A missing tank measurement is a user input gap; an unreviewed species or
  // pair is an Aqua evidence gap. Both retain the original fail-closed status.
  const missingPlan = getCompatibilityMissingExplanation(result.ruleResult);
  const missingHasTank = missingPlan.missingTank.length > 0;
  const missingHasEvidence = missingPlan.missingScience.length > 0 || missingPlan.missingIdentity.length > 0;
  // The authoritative engine can legitimately return insufficient_data even
  // when all reviewed fish/tank risk checks passed: the only remaining HOLD
  // may be the independent, source-reviewed *direct pair* endorsement.
  // Explain the limited preliminary finding without granting any stocking
  // right, calling unreviewed behaviour 'safe', or hiding known caution.
  const onlyDirectPairProofHeld = result.level === 'insufficient_data'
    && selectedSpecies.length >= 2
    && missingPlan.missingIdentity.length === 0
    && missingPlan.missingTank.length === 0
    && missingPlan.missingScience.length === 1
    && missingPlan.missingScience[0] === 'positive_pair_direct_evidence_missing'
    && (result.ruleResult?.missingData.length || 0) > 0
    && result.ruleResult?.missingData.every(rule => rule.code === 'positive_pair_direct_evidence_missing')
    && result.ruleResult?.warningRules.length === 0
    && result.ruleResult?.blockingRules.length === 0;
  // Species-only green is a screening result, NOT a verified pair permission.
  // An unreviewed behaviour gap can coexist with Domain's compatible status;
  // expose this limitation visibly rather than implying all evidence passed.
  const preliminaryBehaviorGap = result.level === 'compatible'
    && Boolean(result.ruleResult?.missingData.some(rule => rule.code === 'behavior_evidence_unreviewed'));
  const identityHeldSpecies = selectedSpeciesOverview
    .filter(item => item.facts.identityHeld).map(item => item.fish.name);
  const unresolvedIdentityNames = identityHeldSpecies.length > 0
    ? identityHeldSpecies.join('、') : '部分物种';
  const hasReviewedTerritorialWarning = Boolean(result.ruleResult?.warningRules.some(rule =>
    rule.reviewStatus === 'reviewed' && /territor|territory|fin_nip|领地|追鳍/u.test(rule.code + ' ' + rule.title)));
  const identityHoldExplanation = missingPlan.missingIdentity.length > 0
    ? unresolvedIdentityNames + '的物种／商业品系身份尚未完成审核，不能直接借用原种的温度、pH 等参数计算混养安全。'
    : null;
  // Result-card recommendation is separate from the authoritative scientific
  // status. A known caution plus identity HOLD can justify "don't combine
  // yet", never a definitive incompatibility or a stocking authorization.
  const identityHoldResult = result.level === 'insufficient_data' && Boolean(identityHoldExplanation);
  const reviewedTerritorialRule = result.ruleResult?.warningRules.find(rule =>
    rule.reviewStatus === 'reviewed' &&
    /territor|territory|fin_nip|领地|追鳍/u.test(rule.code + ' ' + rule.title));
  const identityHoldRisk = reviewedTerritorialRule?.evidence ||
    '目前没有足够的已审核配对事实证明这一组合能够安全相处。';
  const identityHoldNextStep = hasReviewedTerritorialWarning
    ? '暂不将这两种鱼直接合缸。计划混养时，建议先更换为身份已核验的鱼重新比较；如果已经同缸，留意持续追逐、咬鳍或明显躲避，出现持续攻击时应安全分隔。身份核验由 Aqua 负责。'
    : '暂不将这两种鱼直接合缸。建议改选身份已核验的鱼重新比较，或保存备选等待 Aqua 核验品系身份；不能凭未审图鉴数值认定安全。';


  const insufficientAction = [
    missingPlan.userAction ? '你可以补充：' + missingPlan.userAction : null,
    missingPlan.missingIdentity.length > 0
      ? 'Aqua 需要核实' + unresolvedIdentityNames + '的品系身份；未完成前暂不直接入缸。可以先保存备选，或改选身份明确的鱼种。'
       : missingPlan.systemAction ? '还需要确认的鱼类信息：' + missingPlan.systemAction : null,
  ].filter(Boolean).join('；') || '目前无法确认安全混养；请保存待测方案，不要直接入缸。';
  const plainVerdict = result.level === 'not_recommended' ? '不建议一起养'
    : result.level === 'caution' ? '需要谨慎，暂不直接混养'
    : result.level === 'insufficient_data'
      ? (identityHoldResult ? '暂不建议直接混养'
        : onlyDirectPairProofHeld ? '基础条件暂未发现冲突 · 配对依据还不够'
        : '目前还不能确认能否混养')
    : preliminaryBehaviorGap ? '初筛未见冲突 · 行为信息还不够'
    : '初筛未发现明确冲突';
  const plainVerdictIntro = result.level === 'not_recommended'
    ? (clearlyBlockedPairs.length || result.ruleResult?.blockingRules.length || 1) + ' 组明确冲突，不建议按当前方案共同入缸。'
    : result.level === 'caution' ? (identityHeldSpecies.length > 0
       ? `已经发现需要管理的混养风险，而且${unresolvedIdentityNames}的具体品系尚不确定；当前不能直接合缸。`
      : '存在尚需核对的条件，先别急着把鱼放在一起。')
    : result.level === 'insufficient_data'
      ? (identityHoldExplanation
        ? (hasReviewedTerritorialWarning
          ? '已发现需要管理的领地行为风险，但品系身份与共同水质尚未核实，因此当前不能直接入缸。'
          : '品系身份与共同水质尚未核实，当前不能直接入缸；这不代表所有物种资料都缺失。')
        : onlyDirectPairProofHeld
           ? '已有可靠依据的基础条件暂未发现明确冲突，但这组鱼还缺少直接配对依据。可以先保存备选，不能因此直接入缸。'
        : missingHasTank && missingHasEvidence
          ? '鱼缸条件与专业资料各有缺口；请分别核对，不等于物种完全没有资料。'
        : missingHasTank
           ? '还没记录实际鱼缸条件；这不代表这几种鱼没有养护资料。'
          : '部分物种身份或专业风险证据尚未确认，不能直接批准入缸。')
    : preliminaryBehaviorGap
      ? '当前水质与已审规则未发现明确阻断，但这组鱼缺少双方均已审核的行为资料；绿色初筛不代表行为安全，也不是实际入缸许可。'
       : '这只是已有可靠条件下的初步比较，不代表已经允许实际入缸。';
  // Presentation-only: give a specific household next step from reviewed
  // conditions, without inventing minimum group counts or granting stocking.
  const reviewedGroupShortfalls = selectedItems.flatMap(item => {
    const quantityFact = buildBeginnerSpeciesSummary(item.species).facts
      .find(fact => fact.label === '同类养几条');
    const countMatch = quantityFact?.verified
      ? /^至少\s*(\d+)\s*条\/只/u.exec(quantityFact.value) : null;
    const minimum = countMatch ? Number(countMatch[1]) : null;
    return minimum !== null && Number.isFinite(minimum) && item.quantity < minimum
      ? [item.species.name + '当前选定' + item.quantity + '条、已审最低要求' + minimum + '条']
      : [];
  });
  const cautionAdjustment = (() => {
    // Multiple independently reviewed constraints must all remain visible.
    // A short shoal must not hide a real boundary-only pH/GH risk.
    const actions: string[] = [];
    if (identityHeldSpecies.length > 0) {
      actions.push(`${unresolvedIdentityNames}的物种／品系身份还没有完成审核；不能套用近似物种的水质与行为结论。先改选身份已核验的鱼或保存候选，由 Aqua 继续核验；现在不要直接合缸。`);
    }
    if (cautionCodes.has('ph_range_edge_overlap') || (/pH/i.test(plainReaderCause) && /边界|交集|调整余量|没有交集/u.test(plainReaderCause))) {
      const boundary = sharedPh?.status === 'boundary_only'
        ? `（共同 pH：${sharedPh.display.replace(/^仅\s*/, '').replace(/\s*相接$/, '')}）` : '';
      actions.push(`已审核 pH 仅在边界相接${boundary}，没有长期调整余量；先核对稳定 pH 与家庭养护来源，无法长期满足则换鱼或分缸，不要骤然调水。`);
    }
    if (cautionCodes.has('gh_range_edge_overlap') || (/\bGH\b/i.test(plainReaderCause) && /边界|交集|调整余量|没有交集/u.test(plainReaderCause))) {
      const boundary = sharedGh?.status === 'boundary_only'
        ? `（共同 GH：${sharedGh.display.replace(/^仅\s*/, '').replace(/\s*相接$/, '')} dGH）` : '';
      actions.push(`已审核 GH 仅在边界相接${boundary}，缺少长期硬度余量；先核对实测稳定 GH 与来源，无法长期满足则换鱼或分缸，不要骤然调硬度。`);
    }
    if (!actions.length && /追鳍|咬鳍|领地|攻击|持续追逐/u.test(plainReaderCause)) {
      actions.push('先确认缸体容量、躲避空间以及持续追逐或咬鳍风险；若无法隔离冲突或存在明显攻击，不要直接混养。');
    }
    if (reviewedGroupShortfalls.length > 0) {
      actions.push(`另外，${reviewedGroupShortfalls.join('；')}。要先核对整体鱼缸容量，再调整待测数量；不可为凑群游数量直接加鱼。`);
    }
    return actions.join(' ') ||
      '先核对已审核的水质交集、实际鱼缸容量、群体数量与行为风险；无法满足时换鱼或分缸。';
  })();
  const plainAdjustment = result.level === 'not_recommended'
    ? /water_type/i.test(blockingCodes)
      ? '淡水和海水不可混养；为不同水体的鱼分别规划适宜鱼缸，不要折中设置水质。'
      : /predat|prey|swallow|mouth/i.test(blockingCodes)
        ? '存在捕食风险，建议捕食鱼与可能成为猎物的鱼分缸；仅增设躲避物不能保证安全。'
        : tankTemperatureOnlyBlock && sharedTemperature?.status === 'shared_range'
          ? `当前目标水温${targetTankTemp === null ? '尚未核实' : ` ${targetTankTemp}°C`}触发了已审核的温度阻断；两种鱼各自的长期适温存在交集（${sharedTemperature.display}），但这不表示整个区间都适合当前组合。${selectedAquarium ? '可通过下方「编辑水质与水温」核对稳定水温' : '先建立鱼缸档案并记录稳定水温'}，在不骤然调温的前提下重新计算；即使温度阻断消失，仍须核对正向配对证据、GH/pH 和行为风险，不能直接入缸。`
          : /gh|hardness|temperature|ph_|water_parameter/i.test(blockingCodes)
          ? '双方所需水质条件存在已审核冲突，应分缸维持各自合适的水温、pH 或硬度，不能折中强行混养。' + (suggestedRemoval ? ' 可先移除' + suggestedRemoval.name + '重新判断其余组合。' : '')
          : /territor|aggress|fin_nip|housing|solitary/i.test(blockingCodes)
            ? '领地、攻击或独居要求可能造成持续冲突，优先按已审核单养条件分缸；改变造景不等于解除禁养。'
            : suggestedRemoval
              ? '先将' + suggestedRemoval.name + '从待测方案移除并重新核对其余鱼，或按阻断原因规划分缸。'
              : '暂缓加入冲突组合，参照已审核阻断原因规划分缸或改选物种。'
    : result.level === 'caution'
      ? cautionAdjustment
      : result.level === 'insufficient_data'
        ? (identityHoldResult ? identityHoldNextStep
          : onlyDirectPairProofHeld
            ? '当前已审水温与水质、空间和生命阶段未显示明确冲突；你可以先保存备选，保持稳定鱼缸条件。Aqua 将继续核对这组鱼的直接配对依据，审核通过前不要据此加鱼。'
            : insufficientAction)
        : preliminaryBehaviorGap
          ? 'Aqua 需要补核两种鱼的行为与具体配对依据；你可以先保存备选，并核对真实鱼缸容量、水温、pH、GH、群游数量和生命阶段。现阶段不要将初筛结果当作允许直接合缸。'
          : '再核对实际鱼缸容量、水温、pH、数量和生命阶段。';
  return (
    <>
    <section data-surface="compatibility-checkout-drawer" className="compatibility-calculator-root w-full">
      <span className="sr-only">当前鱼缸</span>
      <span className="sr-only">混养结果</span>

      {/* ─── Slim Centered Tank Context Strip ─── */}
      <div className="mx-auto mb-3 flex w-full max-w-[940px] flex-wrap items-center justify-between gap-2 px-0.5">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          {selectedAquarium ? (
            <div className="relative inline-flex items-center gap-2 rounded-full border border-black/8 bg-white px-3 py-1.5 shadow-2xs">
              <span className="h-1.5 w-1.5 rounded-full bg-[#1E3F4B] shrink-0" />
              <span className="text-[12px] font-bold text-[#18272D] truncate max-w-[140px]">
                {selectedAquarium.name || '我的鱼缸 1'}
              </span>
              {tankVolumeLiters !== null && (
                <span className="text-[11px] font-medium text-slate-400">
                  {tankVolumeLiters}L
                </span>
              )}
              {aquariums.length > 1 && (
                <>
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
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
                      <option key={a.id} value={a.id}>{a.name} ({getAquariumVolumeLiters(a) != null ? `${getAquariumVolumeLiters(a)}L` : '容量未填'})</option>
                    ))}
                  </select>
                </>
              )}
            </div>
          ) : (
            <div data-ui-block="compatibility-no-tank-context" className="inline-flex items-center gap-1.5 rounded-full border border-black/8 bg-white px-3 py-1 text-[11.5px] font-semibold text-slate-500">
              <span>{isEn ? 'General species check' : '通用物种测算'}</span>
            </div>
          )}
        </div>
        {hasRealResidents && (
          <span className="text-[11.5px] font-semibold text-slate-500">
            {isEn ? `${existingResidentSpecies.length} species in tank` : `缸内已有 ${existingResidentSpecies.length} 种（${totalResidentTails} 尾）`}
          </span>
        )}
      </div>

      {/* Centered Top-Stage Vertical Studio (Zero dead right whitespace!) */}
      <div className="mx-auto flex w-full max-w-[940px] flex-col gap-4">

        {/* ─── Bottom Full-Width 4-Column Species Library (order-2) ─── */}
        <div
          ref={selectionPaneRef}
          data-ui-block="compatibility-selection-panel"
          className="order-2 flex w-full flex-col rounded-[24px] border border-black/6 bg-white shadow-[0_6px_24px_rgba(24,39,45,0.04)]"
        >
          {/* Compact Library Header: Source Tabs + Slim Search + Micro Category Chips */}
          <div className="px-4 sm:px-5 pt-4 pb-2.5 border-b border-slate-100 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-5">
                <button
                  type="button"
                  onClick={() => setCandidateSourceTab('recommend')}
                  className={`pb-1.5 text-[13px] font-bold border-b-2 transition-colors cursor-pointer ${
                    candidateSourceTab === 'recommend'
                      ? 'border-[#1E3F4B] text-[#1E3F4B]'
                      : 'border-transparent text-slate-400 hover:text-slate-600'
                  }`}
                >
                  {isEn ? 'Popular' : '热门'}
                </button>
                <button
                  type="button"
                  onClick={() => setCandidateSourceTab('tank')}
                  className={`pb-1.5 text-[13px] font-bold border-b-2 transition-colors cursor-pointer ${
                    candidateSourceTab === 'tank'
                      ? 'border-[#1E3F4B] text-[#1E3F4B]'
                      : 'border-transparent text-slate-400 hover:text-slate-600'
                  }`}
                >
                  {isEn ? `In Tank (${tankResidentSpecies.length})` : `缸里的鱼 (${tankResidentSpecies.length})`}
                </button>
                <button
                  type="button"
                  onClick={() => setCandidateSourceTab('wishlist')}
                  className={`pb-1.5 text-[13px] font-bold border-b-2 transition-colors cursor-pointer ${
                    candidateSourceTab === 'wishlist'
                      ? 'border-[#1E3F4B] text-[#1E3F4B]'
                      : 'border-transparent text-slate-400 hover:text-slate-600'
                  }`}
                >
                  {isEn ? `Saved (${wishlistSpecies.length})` : `收藏 (${wishlistSpecies.length})`}
                </button>
              </div>

              <div className="relative w-full sm:w-[240px]">
                <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <Input
                  value={searchTerm}
                  ref={speciesSearchRef}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder={isEn ? 'Search fish, e.g. Guppy' : '搜鱼名，如 孔雀鱼、红绿灯'}
                  className="h-9 rounded-full border-0 bg-[#F4F5F3] pl-8 pr-8 text-[12.5px] font-normal text-[#18272D] placeholder:text-slate-400 focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#1E3F4B]/20"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {!searchTerm.trim() && candidateSourceTab === 'recommend' && (
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
                {POPULAR_CATEGORY_OPTIONS.map(opt => {
                  const active = popularCategory === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setPopularCategory(opt.key)}
                      className={`h-6 shrink-0 rounded-full px-2.5 text-[11px] transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#1E3F4B] text-white font-semibold'
                          : 'bg-[#ECEFF1] text-[#475569] font-medium hover:bg-[#E1E6E9] hover:text-[#1E3F4B]'
                      }`}
                    >
                      {isEn ? opt.en : opt.zh}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 2. Quick Import Strip (Tank / Wishlist only, when not searching) */}
          {!searchTerm.trim() && candidateSourceTab === 'tank' && tankResidentSpecies.length > 0 && (
            <div className="mx-4 sm:mx-5 mt-3 flex items-center justify-between rounded-xl bg-[#F5F7F8] px-3.5 py-2.5">
              <span className="text-[12.5px] font-semibold text-slate-600">
                {isEn ? `${tankResidentSpecies.length} species in your tank` : `当前鱼缸已有 ${tankResidentSpecies.length} 种生物`}
              </span>
              <button
                type="button"
                onClick={importAquariumLivestock}
                className="rounded-full bg-[#1E3F4B] px-3 py-1 text-[12px] font-bold text-white hover:bg-[#2A5B6C] cursor-pointer"
              >
                {isEn ? 'Import All' : '一键导入'}
              </button>
            </div>
          )}

          {!searchTerm.trim() && candidateSourceTab === 'wishlist' && wishlistSpecies.length > 0 && (
            <div className="mx-4 sm:mx-5 mt-3 flex items-center justify-between rounded-xl bg-rose-50/70 px-3.5 py-2.5">
              <span className="text-[12.5px] font-semibold text-rose-900">
                {isEn ? `${wishlistSpecies.length} saved species` : `种草清单共收藏 ${wishlistSpecies.length} 种`}
              </span>
              <button
                type="button"
                onClick={importAllWishlist}
                className="rounded-full bg-rose-600 px-3 py-1 text-[12px] font-bold text-white hover:bg-rose-700 cursor-pointer"
              >
                {isEn ? 'Import All' : '一键导入'}
              </button>
            </div>
          )}

          {/* 3. Full-Width 4-Column Species Cards (Desktop 4 cols, Mobile 2 cols) */}
          <div
            data-ui-block="compatibility-candidate-gallery"
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 px-4 sm:px-5 pt-3 pb-5"
          >
            {(searchTerm.trim()
              ? searchResults
              : candidateSourceTab === 'recommend'
                ? browsePopularSpecies
                : candidateSourceTab === 'tank'
                  ? tankResidentSpecies
                  : wishlistSpecies
            ).map(fish => {
              const isSelected = activeSpeciesIds.includes(fish.id);
              const qty = Math.max(1, selectedQuantitiesById[fish.id] || 1);
              return (
                <div
                  key={fish.id}
                  className={`flex flex-col gap-1 rounded-2xl border p-2.5 transition-colors ${
                    isSelected
                      ? 'border-[#1E3F4B]/30 bg-[#EBF2F4]'
                      : 'border-transparent bg-[#F7F5F0] hover:bg-[#EEF3F4]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-1.5 mb-0.5">
                    <img
                      src={getDisplayImage(fish)}
                      alt={fish.name}
                      className="h-8 w-11 shrink-0 object-contain"
                      referrerPolicy="no-referrer"
                    />
                    {isSelected ? (
                      <div className="inline-flex items-center gap-0.5 shrink-0 rounded-full bg-white px-1 py-0.5 shadow-2xs">
                        <button
                          type="button"
                          aria-label={`减少${fish.name}数量`}
                          onClick={() => {
                            if (qty <= 1) {
                              updateSpeciesIds(prev => prev.filter(id => id !== fish.id));
                              setSelectedQuantitiesById(prev => {
                                const next = { ...prev };
                                delete next[fish.id];
                                return next;
                              });
                            } else {
                              setSelectedQuantitiesById(prev => ({ ...prev, [fish.id]: qty - 1 }));
                            }
                          }}
                          className="flex h-5 w-5 items-center justify-center rounded-full text-[13px] font-bold text-[#1E3F4B] hover:bg-slate-100 cursor-pointer"
                        >
                          −
                        </button>
                        <span className="min-w-3.5 text-center text-[11px] font-extrabold text-[#1E3F4B]">
                          {qty}
                        </span>
                        <button
                          type="button"
                          aria-label={`增加${fish.name}数量`}
                          onClick={() => setSelectedQuantitiesById(prev => ({ ...prev, [fish.id]: qty + 1 }))}
                          className="flex h-5 w-5 items-center justify-center rounded-full text-[13px] font-bold text-[#1E3F4B] hover:bg-slate-100 cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        aria-label={`加入${fish.name}`}
                        onClick={() => {
                          addSpecies(fish);
                          if (searchTerm.trim()) setSearchTerm('');
                        }}
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-[15px] font-bold leading-none text-[#1E3F4B] shadow-2xs transition-colors hover:bg-[#1E3F4B] hover:text-white cursor-pointer"
                      >
                        +
                      </button>
                    )}
                  </div>
                  <div className="text-[13.5px] font-extrabold text-[#18272D] leading-snug truncate">
                    {getSpeciesNameLocalized(fish, isEn)}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">
                    {fish.waterTemperature || (isEn ? 'Temp TBD' : '水温待补')} · {getTemperamentLocalized(fish.temperament, isEn)}
                  </div>
                </div>
              );
            })}

            {searchTerm.trim() && searchResults.length === 0 && (
              <div className="col-span-2 py-10 text-center text-[13.5px] text-slate-400">
                {isEn ? `No species found for "${searchTerm}"` : `没有找到包含「${searchTerm}」的鱼种`}
              </div>
            )}
          </div>

          {/* Empty State Hints */}
          {candidateSourceTab === 'tank' && tankResidentSpecies.length === 0 && (
            <div className="mx-5 my-6 rounded-2xl bg-slate-50 py-6 text-center text-[13px] text-slate-400">
              {isEn ? 'No fish in your tank yet.' : '当前鱼缸暂无生物，可在「热门物种」中挑选'}
            </div>
          )}
          {candidateSourceTab === 'wishlist' && wishlistSpecies.length === 0 && (
            <div className="mx-5 my-6 rounded-2xl bg-slate-50 py-6 text-center text-[13px] text-slate-400">
              {isEn ? 'Your wishlist is empty.' : '种草清单暂无生物，在图鉴点爱心即可收藏'}
            </div>
          )}

          {/* 4. Collapsed Optional Life-Stage Settings (Out of the way by default) */}
          {selectedSpecies.length > 0 && (
            <details data-ui-block="compatibility-life-stage" className="mx-5 my-3 rounded-2xl bg-[#F8F8F6] px-4 py-2.5">
              <summary className="flex cursor-pointer list-none items-center justify-between text-[12.5px] font-semibold text-slate-500 hover:text-[#1E3F4B] marker:hidden">
                <span>{isEn ? 'Fish size / age (optional)' : '补充鱼的大小（可选）'}</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </summary>
              <div className="mt-3 space-y-3.5 border-t border-slate-200/70 pt-3">
                {selectedSpecies.map(fish => {
                  const stored = currentLivestock.filter(item => item.species.id === fish.id)
                    .flatMap(item => item.record.batches || []);
                  const recordedStages = stored.filter(batch => batch.quantity > 0 && batch.lifeStage !== 'unknown');
                  const activeStage = plannedLifeStageById[fish.id] || 'unknown';
                  return (
                    <div key={fish.id} className="space-y-2 text-[12.5px]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-700">{fish.name}</span>
                        <span className="text-[11px] font-bold text-[#0F766E]">
                          {formatLifeStageDisplay(activeStage, isEn)}
                        </span>
                      </div>
                      <LifeStageIconPicker
                        ariaLabel={`拟加入${fish.name}的大小阶段`}
                        value={activeStage}
                        onChange={(nextStage) => setPlannedLifeStageById(prev => ({
                          ...prev, [fish.id]: nextStage,
                        }))}
                        isEn={isEn}
                      />
                      {currentLivestock.some(item => item.species.id === fish.id) && (
                        <span className="block text-[11px] text-slate-400">
                          鱼缸实际记录：{recordedStages.length
                            ? recordedStages.map(batch => `${batch.lifeStage === 'adult' ? '成年鱼' : batch.lifeStage === 'subadult' ? '半大鱼' : batch.lifeStage === 'juvenile' ? '小鱼' : batch.lifeStage === 'fry' ? '鱼苗' : batch.lifeStage} ×${batch.quantity}`).join('；')
                            : '阶段未记录'}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </details>
          )}

          {/* Top Stage: Always Visible 4-Slot Mix Stage + Verdict (order-1) */}
        </div>

        {/* ─── Top Stage & Live Verdict (order-1, full centered width) ─── */}
        <div className="order-1 flex w-full min-w-0 flex-col gap-3">
          {/* 4-Slot Selected Fish Stage */}
          <div className="rounded-[24px] border border-black/6 bg-white p-4 sm:p-5 shadow-[0_6px_24px_rgba(24,39,45,0.04)]">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[0, 1, 2, 3].map(slotIdx => {
                const slotFish = selectedSpecies[slotIdx];
                if (!slotFish) {
                  return (
                    <button
                      key={`empty-${slotIdx}`}
                      type="button"
                      onClick={() => selectionPaneRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                      className="flex h-[62px] items-center justify-center rounded-2xl border border-dashed border-slate-300/80 bg-[#FAF9F6] text-[12px] font-semibold text-slate-400 hover:border-[#1E3F4B]/35 hover:text-[#1E3F4B] transition-colors cursor-pointer"
                    >
                      {isEn ? `+ Slot ${slotIdx + 1}` : `+ 位置 ${slotIdx + 1}`}
                    </button>
                  );
                }
                return (
                  <div
                    key={slotFish.id}
                    className="relative flex h-[62px] items-center gap-2 rounded-2xl border border-[#1E3F4B]/20 bg-[#EDF3F5] px-2.5"
                  >
                    <img
                      src={getDisplayImage(slotFish)}
                      alt={slotFish.name}
                      className="h-8 w-10 shrink-0 object-contain"
                      referrerPolicy="no-referrer"
                    />
                    <div className="min-w-0 pr-4">
                      <div className="truncate text-[13px] font-extrabold text-[#1E3F4B]">
                        {getSpeciesNameLocalized(slotFish, isEn)}
                      </div>
                      <div className="truncate text-[10.5px] font-medium text-slate-500">
                        {slotFish.waterTemperature || (isEn ? 'Temp TBD' : '水温待补')}
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label={`移除${slotFish.name}`}
                      onClick={() => {
                        updateSpeciesIds(prev => prev.filter(id => id !== slotFish.id));
                        setSelectedQuantitiesById(prev => {
                          const next = { ...prev };
                          delete next[slotFish.id];
                          return next;
                        });
                      }}
                      className="absolute right-1.5 top-1.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-white/90 text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <X className="h-2.5 w-2.5" />
                    </button>
                  </div>
                );
              })}
            </div>

            {selectedSpecies.length > 0 && (
              <div className="mt-2.5 flex items-center justify-between gap-2 text-[11.5px]">
                <span className="text-slate-400">
                  {isEn ? `${selectedSpecies.length} / 4 selected` : `已选 ${selectedSpecies.length} / 4 种`}
                </span>
                <div className="flex items-center gap-3">
                  {savedDraft && (
                    <button
                      type="button"
                      data-action-id="compatibility.restore-saved-draft"
                      onClick={restoreSavedDraft}
                      className="font-bold text-[#1E3F4B] hover:underline cursor-pointer"
                    >
                      {isEn ? 'Restore' : '恢复上次'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      updateSpeciesIds([]);
                      setSelectedQuantitiesById({});
                      setPlannedLifeStageById({});
                    }}
                    className="font-semibold text-slate-400 hover:text-rose-600 cursor-pointer"
                  >
                    {isEn ? 'Clear' : '清空'}
                  </button>
                </div>
              </div>
            )}
          </div>
          {selectedSpeciesOverview.length === 1 && (
            <section data-ui-block="compatibility-species-basics"
              aria-label="已选物种的基础信息"
              className="rounded-[22px] border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
              <div className="mb-3 flex flex-wrap items-end justify-between gap-1.5">
                <h2 className="text-[15px] font-extrabold text-slate-900">已选物种 · 基础信息</h2>
                <span className="text-[11px] text-slate-500">
                  {selectedSpeciesOverview.length} 种鱼 · 先看各自条件，再看下方混养结论
                </span>
              </div>
              <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-3">
                {selectedSpeciesOverview.map(({ fish, facts }) => {
                  const baseBinomial = fish.scientificName?.includes(' var.')
                    ? fish.scientificName.split(' var.')[0].trim().toLowerCase()
                    : null;
                  const parentFish = baseBinomial
                    ? fishData.find(candidate => candidate.id !== fish.id && candidate.scientificName?.trim().toLowerCase() === baseBinomial)
                    : undefined;
                  const parentFacts = parentFish ? getCompatibilitySpeciesOverview(parentFish) : null;
                  const resolveField = <T extends { value: string; reviewed: boolean }>(field: T, parentField?: T) => {
                    if (field.value !== '待核验') return { ...field, fromParent: false };
                    if (parentField && parentField.value !== '待核验') {
                      return { value: parentField.value, reviewed: false, fromParent: true };
                    }
                    return { ...field, fromParent: false };
                  };
                  const displayFields = ([
                    ['水温', 'temperature', resolveField(facts.temperature, parentFacts?.temperature)],
                    ['pH', 'ph', resolveField(facts.ph, parentFacts?.ph)],
                    ['GH', 'gh', resolveField(facts.gh, parentFacts?.gh)],
                    ['生活环境', 'environment', resolveField(facts.environment, parentFacts?.environment)],
                    ['性格习性', 'temperament', resolveField(facts.temperament, parentFacts?.temperament)],
                    ['饲养空间', 'space', resolveField(facts.space, parentFacts?.space)],
                  ] as const);
                  const hasParentFallback = displayFields.some(([, , f]) => f.fromParent);
                  return (
                  <article key={fish.id} data-ui-block="compatibility-species-basic-card"
                    data-species-id={fish.id}
                    className="min-w-0 rounded-[16px] border border-slate-200 bg-slate-50/60 p-3.5">
                    <div className="mb-3 flex min-w-0 items-center gap-2.5">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white">
                        <img src={getDisplayImage(fish)} alt={fish.name}
                          className="h-9 w-9 object-contain" referrerPolicy="no-referrer" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-[13px] font-extrabold text-slate-900">
                          {getSpeciesNameLocalized(fish, isEn)}
                        </h3>
                        <p className="truncate text-[10px] italic text-slate-500">{fish.scientificName}</p>
                      </div>
                      {facts.identityHeld && (
                        <span className="shrink-0 rounded-md bg-[#F4F7F8] px-2 py-1 text-[10px] font-semibold text-[#1E3F4B]">
                          {hasParentFallback && parentFish ? `参考${parentFish.name}` : '请确认品系'}
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-2">
                      {displayFields.map(([label, key, field]) => (
                        <div key={key} data-species-field={key} className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1 text-[10px] text-slate-500">
                            <span>{label}</span>
                            {!field.reviewed && (
                              <span className={`text-[9px] ${field.fromParent ? 'text-[#526D74]' : 'text-amber-700'}`}>
                                {field.fromParent ? '原种参考' : field.value === '待核验' ? '待补' : '参考'}
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 break-words text-[12px] font-bold leading-5 text-slate-800">
                            {field.value}
                          </p>
                          {key === 'environment' && facts.environmentNote && (
                            <p data-species-environment-note
                              className="mt-1 break-words text-[10px] font-medium leading-4 text-slate-500">
                              {facts.environmentNote}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </article>
                  );
                })}
              </div>
              {sharedWaterConditions.length > 0 && (
                <div data-ui-block="compatibility-reviewed-water-compare"
                  className="mt-4 border-t border-slate-100 pt-3">
                  <div className="mb-2 flex flex-wrap items-baseline justify-between gap-1">
                    <h3 className="text-[12px] font-bold text-slate-900">共同水质条件</h3>
                    <span className="text-[10px] text-slate-500">对照可靠的养护范围</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2.5">
                    {sharedWaterConditions.map(condition => (
                      <div key={condition.key} data-condition-field={condition.key}
                        data-condition-status={condition.status}
                        className="min-w-0 border-l-2 border-slate-200 pl-2">
                        <p className="text-[10px] font-medium text-slate-500">{condition.label}</p>
                        <p className={
                          condition.status === 'no_overlap'
                            ? 'mt-0.5 break-words text-[12px] font-extrabold leading-5 text-rose-700'
                            : condition.status === 'boundary_only'
                              ? 'mt-0.5 break-words text-[12px] font-bold leading-5 text-amber-800'
                              : condition.status === 'not_reviewed'
                                ? 'mt-0.5 break-words text-[12px] font-medium leading-5 text-slate-500'
                                : 'mt-0.5 break-words text-[12px] font-bold leading-5 text-slate-800'
                        }>{condition.display}</p>
                        <p className="mt-0.5 text-[10px] leading-4 text-slate-500">
                          {condition.status === 'no_overlap' ? '条件冲突'
                            : condition.status === 'boundary_only' ? '仅边界重合'
                              : condition.status === 'not_reviewed' ? '缺少可靠数据' : '存在交集'}
                        </p>
                      </div>
                    ))}
                  </div>
                  {selectedSpeciesOverview.some(item => item.facts.identityHeld)
                    && sharedWaterConditions.some(condition => condition.status === 'not_reviewed') && (
                    <div data-ui-block="compatibility-reviewed-water-why-pending"
                      className="mt-3 rounded-lg border border-amber-100 bg-amber-50/70 p-2.5 text-[11px] leading-5 text-amber-900">
                      <p>暂时无法确认共同水质：{selectedSpeciesOverview.filter(item => item.facts.identityHeld)
                        .map(item => item.fish.name).join('、')}的品种可能有不同类型，请先确认具体品系；不能直接把其他品系的参考值当成混养条件。</p>
                      {selectedSpeciesOverview.filter(item => !item.facts.identityHeld
                        && (item.facts.temperature.reviewed || item.facts.ph.reviewed)).map(item => (
                        <p key={item.fish.id} data-reviewed-fish={item.fish.id} className="mt-1">
                          {item.fish.name}的参考条件：
                          {[
                            item.facts.temperature.reviewed ? '水温 ' + item.facts.temperature.value : null,
                            item.facts.ph.reviewed ? 'pH ' + item.facts.ph.value : null,
                          ].filter(Boolean).join(' · ')}。这些是该鱼自己的适宜范围，不代表两种鱼已有共同适宜范围。
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              )}
              {selectedAquarium && existingResidentSpecies.length >= 2 && (onRecordExistingObservation || onViewAquarium) && (
                <div data-ui-block="compatibility-existing-observation-entry"
                  className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <p className="max-w-[35rem] text-[11px] leading-5 text-slate-600">
                    当前已登记组合的初步判断：<strong>{result.level === 'not_recommended' ? '不建议' : result.level === 'caution' ? '需要谨慎' : result.level === 'insufficient_data' ? '还不能确定' : result.level === 'compatible' ? '初筛未见冲突' : '尚待确认'}</strong>。可以记录实际观察，但暂未发现异常不代表一定安全，待测的鱼也不会自动加入鱼缸。                  </p>
                  <button type="button"
                    data-action-id="compatibility.observe-existing-cohabitation"
                    onClick={() => {
                      if (onRecordExistingObservation) onRecordExistingObservation(selectedAquarium.id);
                      else if (onViewAquarium) onViewAquarium();
                      else setResultFeedback('本次结果仅作待测；请从“我的鱼缸”进入观察记录。');
                    }}
                    className="min-h-10 shrink-0 rounded-full border border-slate-300 bg-white px-4 text-xs font-bold text-slate-800 hover:bg-slate-50">
                    已经这样养了 · 记录观察
                  </button>
                </div>
              )}
              <p className="mt-3 text-[10.5px] leading-4 text-slate-500">
                有可靠依据的养护条件可用于判断；仅供参考的数值不能证明两种鱼适合一起养。              </p>
            </section>
          )}
          {isStandby ? (
            /* Friendly Novice Standby State */
            <div className="rounded-[22px] border border-black/6 bg-white p-6 text-left shadow-xs">
              <h3 className="text-[18px] font-extrabold tracking-tight text-[#1E3F4B]">
                {hasRealResidents
                  ? (isEn
                      ? `${totalResidentTails} fish in tank — pick new mates`
                      : `缸里已有 ${totalResidentTails} 条鱼，点左侧加新鱼测算`)
                  : (isEn
                      ? 'Pick 2 fish to check if they can share a tank'
                      : '选 2 种鱼，立刻看能不能一起养')}
              </h3>
              <p className="mt-2 text-[13px] leading-relaxed text-slate-500">
                {isEn
                  ? 'We compare temperature, pH, temperament, and tank space for you. Or tap a popular combo below:'
                  : '自动帮你对照水温、pH、性格和游水空间，不用自己查表。也可以直接点下面的热门组合试试：'}
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {[
                  { label: isEn ? 'Guppy + Neon Tetra' : '孔雀鱼 + 红绿灯', names: [['孔雀鱼'], ['红绿灯']] },
                  { label: isEn ? 'Guppy + Corydoras' : '孔雀鱼 + 鼠鱼', names: [['孔雀鱼'], ['青铜鼠', '熊猫鼠', '咖啡鼠', '鼠鱼']] },
                  { label: isEn ? 'Betta + Neon Tetra' : '泰国斗鱼 + 红绿灯', names: [['泰国斗鱼', '斗鱼'], ['红绿灯']] },
                ].map(combo => (
                  <button
                    key={combo.label}
                    type="button"
                    onClick={() => {
                      const ids = combo.names
                        .map(candidates => {
                          for (const name of candidates) {
                            const match = fishData.find(f => isCompatibilityLivestock(f) && (f.name === name || f.name.includes(name)));
                            if (match) return match.id;
                          }
                          return null;
                        })
                        .filter((id): id is string => Boolean(id));
                      if (ids.length >= 2) {
                        updateSpeciesIds(Array.from(new Set(ids)));
                        setMobileStudioTab('diagnosis');
                      }
                    }}
                    className="rounded-2xl border border-slate-200/80 bg-[#F7F5F0] px-3.5 py-2 text-[12.5px] font-bold text-[#1E3F4B] transition-colors hover:border-[#1E3F4B]/30 hover:bg-[#EBF2F4] cursor-pointer"
                  >
                    {combo.label}
                  </button>
                ))}
              </div>

              <div className="mt-5 lg:hidden">
                <button
                  type="button"
                  onClick={() => setMobileStudioTab('selection')}
                  className="rounded-full bg-[#1E3F4B] hover:bg-[#2A5B6C] px-4 py-2 text-[12.5px] font-bold text-white shadow-2xs cursor-pointer"
                >
                  {isEn ? 'Choose Fish →' : '去选鱼 →'}
                </button>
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
                  {isSingleFitOverall ? '🟢 已记录的基础条件符合推荐范围（并非入缸许可）' : (!singleTempRange || !singlePhRange || singleMinTankVolume === null) ? '🟡 缺少可靠养护数据，暂不能入缸' : (targetTankTemp === null || targetTankPh === null || tankVolumeLiters === null) ? '🟡 请补充鱼缸实际数据' : '🟡 当前条件需要核对'}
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
                    {singleApprovedFacts?.space.reviewed ? `建议空间：${singleApprovedFacts.space.value}` : '成体与空间信息待补'}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-neutral-200 text-neutral-700 font-medium">
                    性情：{singleApprovedFacts?.temperament.reviewed ? singleApprovedFacts.temperament.value : '暂无可靠信息'}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-neutral-200 text-neutral-700 font-medium">
                    水层：暂无可靠信息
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
                    {targetTankTemp !== null ? `${targetTankTemp}°C` : '水温未记录'} <span className="text-[10px] text-neutral-400 font-normal">/ {singleTempRange ? `推荐 ${singleTempRange[0]}～${singleTempRange[1]}°C` : '该物种水温信息待补'}</span>
                  </div>
                  <p className={`text-[10.5px] font-medium mt-1 ${isSingleTempMatch ? 'text-[#1E3F4B]' : 'text-amber-700'}`}>
                    {!singleTempRange ? '缺少可靠适温数据，暂不能判断入缸条件' : targetTankTemp === null ? '请记录实际水温，再检查是否合适' : isSingleTempMatch ? '✓ 实测水温在推荐范围内' : '当前水温偏离推荐范围，请核对实测值'}
                  </p>
                </div>

                {/* 2. pH */}
                <div className="rounded-[14px] border border-neutral-200/80 bg-white p-3.5 shadow-2xs">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10.5px] font-bold text-neutral-500">酸碱度 pH</span>
                    <Droplets className="h-4 w-4 text-[#1E3F4B]" />
                  </div>
                  <div className="text-[13px] font-black text-ink">
                    {targetTankPh !== null ? `pH ${targetTankPh}` : 'pH 未记录'} <span className="text-[10px] text-neutral-400 font-normal">/ {singlePhRange ? `推荐 ${singlePhRange[0]}～${singlePhRange[1]}` : '该物种 pH 信息待补'}</span>
                  </div>
                  <p className={`text-[10.5px] font-medium mt-1 ${isSinglePhMatch ? 'text-[#1E3F4B]' : 'text-amber-700'}`}>
                    {!singlePhRange ? '缺少可靠 pH 数据，暂不能判断入缸条件' : targetTankPh === null ? '请记录实际 pH，再检查是否合适' : isSinglePhMatch ? '✓ 实测 pH 在推荐范围内' : '当前 pH 偏离推荐范围，请核对实测值'}
                  </p>
                </div>

                {/* 3. Volume */}
                <div className="rounded-[14px] border border-neutral-200/80 bg-white p-3.5 shadow-2xs">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10.5px] font-bold text-neutral-500">水体容积与负荷</span>
                    <Box className="h-4 w-4 text-[#1E3F4B]" />
                  </div>
                  <div className="text-[13px] font-black text-ink">
                    {tankVolumeLiters !== null ? `${tankVolumeLiters}L（估算）` : '容量未记录'} <span className="text-[10px] text-neutral-400 font-normal">/ {singleMinTankVolume !== null ? `参考最低 ≥${singleMinTankVolume}L` : '该物种最低水体信息待补'}</span>
                  </div>
                  <p className={`text-[10.5px] font-medium mt-1 ${isSingleVolumeMatch ? 'text-[#1E3F4B]' : 'text-amber-700'}`}>
                    {singleMinTankVolume === null ? '缺少可靠缸容数据，不能凭默认容量判断' : tankVolumeLiters === null ? '请补充鱼缸长宽高，不能凭默认容量判断' : isSingleVolumeMatch ? '✓ 估算水体达到该鱼最低参考值，仍须核对缸长与总数量' : '当前水体低于该鱼最低参考值'}
                  </p>
                </div>

                {/* 4. Substrate & Layer */}
                <div className="rounded-[14px] border border-neutral-200/80 bg-white p-3.5 shadow-2xs">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10.5px] font-bold text-neutral-500">底质与造景相容</span>
                    <Layers className="h-4 w-4 text-[#1E3F4B]" />
                  </div>
                  <div className="text-[13px] font-black text-ink truncate">
                    {selectedAquarium?.substrate || '底质未记录'} <span className="text-[10px] text-neutral-400 font-normal">/ 活动水层信息待补</span>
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
                      再选 1 种鱼，就能比较水质、体型、空间和行为风险；条件不清楚时不会直接建议入缸。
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
                          ? (selectedAquarium && onRequestTankInfo && getCompatibilityMissingExplanation(result.ruleResult).missingTank.some(code => code !== 'recorded_life_stage_missing' && code !== 'tank_missing')
                              ? '先补充鱼缸信息' : '保存备选（暂不入缸）')
                          : resultAddPolicy === 'block' ? '调整选择' : '记录实际入缸'}</span>                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-xs">→</span>
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    type="button"
                    data-action-id="compatibility.single-create-tank"
                    disabled={!onCreateTank && !onViewAquarium}
                    onClick={() => {
                      // The existing caller supplies an actual create route; opening
                      // the aquarium index instead breaks this clearly labeled action.
                      if (onCreateTank) onCreateTank();
                      else if (onViewAquarium) onViewAquarium();
                    }}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#1E3F4B] text-white text-[12px] font-black hover:bg-[#2A5B6C] shadow-sm transition-all cursor-pointer"
                  >
                    <span>{onCreateTank ? '新建我的鱼缸' : onViewAquarium ? '打开我的鱼缸' : '鱼缸入口不可用'}</span>
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-xs">→</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            /* Active Studio Workspace */
            <>
              {/* One readable decision; detailed science is optional. */}
              {(() => {
                // If tank mode returned insufficient_data purely due to unset tank dimensions,
                // evaluate the species combination directly so the user gets a real verdict.
                const speciesFallback = (result.level === "insufficient_data" || result.level === "empty") && selectedSpecies.length >= 2
                  ? evaluateCompatibilityDecision({
                      items: selectedItems.map(item => ({
                        species: item.species,
                        quantity: item.quantity,
                        origin: 'candidate' as const,
                      })),
                    }).aggregateResult
                  : null;
                // For an actual aquarium, canonical planned-addition evidence
                // wins over a preliminary species-only attribute screen.
                const activeRuleResult = evaluationAquarium && result.ruleResult
                  ? result.ruleResult
                  : speciesFallback && speciesFallback.status !== "insufficient_data"
                    ? speciesFallback : result.ruleResult;
                const effectiveLevel = (activeRuleResult?.status || (result.level === "empty" ? "insufficient_data" : result.level)) as "compatible" | "caution" | "not_recommended" | "insufficient_data";

                // Shared temperature & pH can be visualized only from reviewed ranges.
                const tempRanges = selectedSpecies
                  .map(f => {
                    const range = getCompatibilitySpeciesOverview(f).reviewedRanges.temperature;
                    return range ? { fish: f, min: range.min, max: range.max } : null;
                  })
                  .filter((x): x is { fish: Fish; min: number; max: number } => Boolean(x));
                const phRanges = selectedSpecies
                  .map(f => {
                    const range = getCompatibilitySpeciesOverview(f).reviewedRanges.ph;
                    return range ? { fish: f, min: range.min, max: range.max } : null;
                  })
                  .filter((x): x is { fish: Fish; min: number; max: number } => Boolean(x));
                const allTempReviewed = tempRanges.length === selectedSpecies.length;
                const allPhReviewed = phRanges.length === selectedSpecies.length;
                const sharedTempMin = allTempReviewed && tempRanges.length >= 2 ? Math.max(...tempRanges.map(t => t.min)) : null;
                const sharedTempMax = allTempReviewed && tempRanges.length >= 2 ? Math.min(...tempRanges.map(t => t.max)) : null;
                const sharedPhMin = allPhReviewed && phRanges.length >= 2 ? Math.max(...phRanges.map(t => t.min)) : null;
                const sharedPhMax = allPhReviewed && phRanges.length >= 2 ? Math.min(...phRanges.map(t => t.max)) : null;
                const tempGap = allTempReviewed && sharedTempMin !== null && sharedTempMax !== null && sharedTempMin > sharedTempMax
                  ? Number((sharedTempMin - sharedTempMax).toFixed(2))
                  : 0;
                const phGap = allPhReviewed && sharedPhMin !== null && sharedPhMax !== null && sharedPhMin > sharedPhMax
                  ? Number((sharedPhMin - sharedPhMax).toFixed(2))
                  : 0;
                const isTempConflict = tempGap > 2;
                const isPhConflict = phGap > 0.8;
                const isNarrowTemp = allTempReviewed && sharedTempMin !== null && sharedTempMax !== null &&
                  ((tempGap > 0 && tempGap <= 2) || (tempGap === 0 && (sharedTempMax - sharedTempMin) < 2));
                const isNeutralPhTouch = allPhReviewed && sharedPhMin !== null && sharedPhMax !== null &&
                  sharedPhMin <= sharedPhMax && sharedPhMin >= 6.5 && sharedPhMax <= 7.5;
                const isNarrowPh = allPhReviewed && sharedPhMin !== null && sharedPhMax !== null &&
                  ((phGap > 0 && phGap <= 0.8) || (phGap === 0 && (sharedPhMax - sharedPhMin) <= 0.3 && !isNeutralPhTouch));
                const coolFish = isNarrowTemp
                  ? tempRanges
                      .filter(t => t.max <= 23 && (!hasRealResidents || candidateSpecies.some(candidate => candidate.id === t.fish.id)))
                      .sort((a, b) => a.max - b.max)[0]?.fish
                  : undefined;
                const warmFish = isNarrowTemp
                  ? [...tempRanges].sort((a, b) => b.min - a.min)[0]?.fish
                  : undefined;
                const acidicFish = isNarrowPh
                  ? [...phRanges].sort((a, b) => a.max - b.max)[0]?.fish
                  : undefined;
                const alkalineFish = isNarrowPh
                  ? [...phRanges].sort((a, b) => b.min - a.min)[0]?.fish
                  : undefined;
                const phOverlapText = sharedPhMin !== null && sharedPhMax !== null
                  ? (sharedPhMin === sharedPhMax ? `${sharedPhMin}` : `${sharedPhMin}–${sharedPhMax}`)
                  : "";

                // Clean rules: filter out raw English minimumGroupSize spam and merge into 1 friendly schooling tip
                const rawRules = [
                  ...(activeRuleResult?.blockingRules || []),
                  ...(activeRuleResult?.warningRules || []),
                ];
                const groupRules = rawRules.filter(r => r.code === "minimum_group_not_met" || /minimumGroupSize/i.test(r.evidence || ""));
                const cleanRules = rawRules.filter(r => r.code !== "minimum_group_not_met" && !/minimumGroupSize/i.test(r.evidence || ""));
                const mergedGroupTip = groupRules.length > 0
                  ? groupRules
                      .map(r => {
                        const fishName = selectedSpecies.find(f => r.affectedSpeciesIds?.includes(f.id))?.name;
                        const count = String(r.evidence || "").match(/(\d+)\s*。?$/)?.[1];
                        return fishName && count ? `${fishName} ${count} 条+` : null;
                      })
                      .filter(Boolean)
                      .join("、")
                  : "";

                // Layer 1 (Presentation-only): Relaxed realistic home-aquarium evaluation across all species.
                // Hard physical/behavioral blockers still warn clearly; neutral pH boundaries and academic
                // proof-gate gaps no longer block normal fishkeeping combinations.
                const tensionPoints: Array<{ title: string; detail: string }> = [];
                if (isTempConflict) {
                  tensionPoints.push({
                    title: isEn ? `Temperature gap (${tempGap}°C)` : `水温相差较大（约 ${tempGap}°C）`,
                    detail: isEn
                      ? "Reviewed temperature ranges differ by more than 2°C; keep these species in separate tanks."
                      : "各物种适宜水温差距超过 2°C，长期同缸难以折中，建议分缸饲养。",
                  });
                } else if (isNarrowTemp && sharedTempMin !== null && sharedTempMax !== null) {
                  tensionPoints.push({
                    title: tempGap > 0
                      ? (isEn ? `Slight temp gap (~${tempGap}°C)` : `适宜水温略差约 ${tempGap}°C`)
                      : (isEn ? `Narrow shared temperature (${sharedTempMin}–${sharedTempMax}°C)` : `共同水温较窄（${sharedTempMin}–${sharedTempMax}°C）`),
                    detail: coolFish && warmFish && coolFish.id !== warmFish.id
                      ? `「${coolFish.name}」偏喜凉，「${warmFish.name}」偏喜暖；日常用加热棒稳控水温通常可适应，或优先替换「${coolFish.name}」。`
                      : "重合水温窗口较窄，日常稳定控温即可。",
                  });
                }
                if (isPhConflict) {
                  tensionPoints.push({
                    title: isEn ? `pH gap (${phGap})` : `pH 相差较大（约 ${phGap}）`,
                    detail: isEn
                      ? "Reviewed pH ranges differ by more than 0.8; long-term co-housing risks water stress."
                      : "各物种适宜 pH 差距超过 0.8，长期混养容易造成水质应激。",
                  });
                } else if (isNarrowPh) {
                  tensionPoints.push({
                    title: phGap > 0
                      ? (isEn ? `Slight pH gap (~${phGap})` : `适宜 pH 略差约 ${phGap}`)
                      : (isEn ? `Narrow shared pH (${phOverlapText})` : `共同 pH 较窄（${phOverlapText}）`),
                    detail: acidicFish && alkalineFish && acidicFish.id !== alkalineFish.id
                      ? `「${acidicFish.name}」偏弱酸，「${alkalineFish.name}」偏弱碱；换水少量多次保持稳定通常可适应。`
                      : "共同 pH 区间较窄，换水少量多次避免波动即可。",
                  });
                }
                const meaningfulRules = cleanRules.filter(r => {
                  const code = r.code || "";
                  if (/^(positive_|insufficient_data|ph_boundary|ph_overlap|temperature_overlap_narrow|direct_pair|life_stage|catalog_.*_unverified|tank_.*_missing)/i.test(code)) {
                    return false;
                  }
                  if (isNeutralPhTouch && /单一边界|一个交点|边界值相交/u.test(r.evidence || "")) {
                    return false;
                  }
                  if (code === "temperature_range_conflict" && !isTempConflict) return false;
                  if (code === "ph_range_conflict" && !isPhConflict) return false;
                  return true;
                });
                for (const rule of meaningfulRules) {
                  if (tensionPoints.length >= 3) break;
                  const alreadyCovered =
                    (isNarrowTemp && /temp|水温/i.test(`${rule.code} ${rule.title}`)) ||
                    (isNarrowPh && /ph/i.test(`${rule.code} ${rule.title}`));
                  if (!alreadyCovered) {
                    tensionPoints.push({ title: rule.title, detail: rule.evidence });
                  }
                }

                const hasRealBlocker = (activeRuleResult?.blockingRules || []).some(r => {
                  const code = r.code || "";
                  if (/^(positive_|ph_boundary|ph_overlap|insufficient_data)/i.test(code)) return false;
                  if (code === "temperature_range_conflict" && tempGap <= 2) return false;
                  if (code === "ph_range_conflict" && phGap <= 0.8) return false;
                  return true;
                });

                const displayLevel: "compatible" | "caution" | "not_recommended" | "insufficient_data" =
                  isTempConflict || isPhConflict || hasRealBlocker
                    ? "not_recommended"
                    : tensionPoints.length > 0
                      ? "caution"
                      : (allTempReviewed || allPhReviewed)
                        ? "compatible"
                        : "insufficient_data";

                const missingParamSpecies = selectedSpecies
                  .filter(f => {
                    const ranges = getCompatibilitySpeciesOverview(f).reviewedRanges;
                    return !ranges.temperature || !ranges.ph;
                  })
                  .map(f => f.name);

                const headline = displayLevel === "not_recommended"
                  ? (isEn ? "Not recommended in one tank" : "不建议放在同一缸")
                  : displayLevel === "caution"
                    ? isNarrowTemp && isNarrowPh
                      ? (isEn ? "Caution: tight temp & pH" : "谨慎混养：留意水温与 pH 波动")
                      : isNarrowTemp && coolFish
                        ? (isEn ? `Caution: watch temp for ${coolFish.name}` : `谨慎混养：「${coolFish.name}」偏喜凉，留意控温`)
                        : isNarrowPh
                          ? (isEn ? "Caution: keep pH steady" : "谨慎混养：保持水质 pH 稳定")
                          : (isEn ? "Caution: review key points" : "谨慎混养：先留意以下要点")
                    : displayLevel === "compatible"
                      ? (isEn ? "No clear conflict in the initial screening" : "初步看可以考虑混养")                      : (isEn ? "Some species parameters still pending" : "部分物种参数待补充，先核对水温与 pH");

                const summary = displayLevel === "not_recommended"
                  ? (tensionPoints[0]?.detail || cleanRules[0]?.evidence || activeRuleResult?.summary || "存在明确冲突，建议分缸饲养或替换冲突鱼种。")
                  : displayLevel === "caution"
                    ? (() => {
                        const parts: string[] = [];
                        if (isNarrowTemp && sharedTempMin !== null && sharedTempMax !== null) {
                          parts.push(tempGap > 0 ? `水温差约 ${tempGap}°C` : `共同水温 ${sharedTempMin}–${sharedTempMax}°C`);
                        }
                        if (isNarrowPh && phOverlapText) {
                          parts.push(phGap > 0 ? `pH 差约 ${phGap}` : `共同 pH ${phOverlapText}`);
                        }
                        if (parts.length > 0) {
                          return coolFish
                            ? `${parts.join("，")}；日常稳控水温或优先替换「${coolFish.name}」会更省心。`
                            : `${parts.join("，")}；共同适宜区间较窄，先确认实际水质能否长期稳定，无法满足时应换鱼或分缸。`;
                        }
                        return (tensionPoints[0]?.detail || cleanRules[0]?.evidence || activeRuleResult?.summary || plainVerdictIntro || "")
                          .replace(/minimumGroupSize/gi, "建议群养数")
                          .trim();
                      })()
                    : displayLevel === "compatible"
                      ? (() => {
                          const tempText = sharedTempMin !== null && sharedTempMax !== null && tempGap === 0
                            ? `推荐水温 ${sharedTempMin}–${sharedTempMax}°C`
                            : "";
                          const phText = isNeutralPhTouch && phOverlapText
                             ? `共同 pH 仅接近 ${phOverlapText}，还需核对是否能长期稳定维持`
                            : (phOverlapText && phGap === 0 ? `pH ${phOverlapText}` : "");
                          const rangeText = [tempText, phText].filter(Boolean).join("，");
                          const groupText = mergedGroupTip ? `；建议群养（${mergedGroupTip}）` : "";
                           return rangeText
                             ? `${rangeText}；基础项目暂未发现明确冲突${groupText}，仍需核对鱼缸空间及实际数量。`
                             : `基础项目暂未发现明确冲突${groupText}；这不是直接入缸的许可。`;
                        })()
                      : missingParamSpecies.length > 0
                        ? `「${missingParamSpecies.join("、")}」的水温或 pH 缺少可靠参考，暂时无法判断是否有共同的适宜范围。`
                        : "还缺少关键养护信息，暂时不能确认是否适合一起养。";

                const highlights = [
                  ...tensionPoints,
                  ...(mergedGroupTip ? [{ title: "建议成群养更壮胆", detail: mergedGroupTip }] : []),
                ].slice(0, 3);

                const codes = new Set(cleanRules.map(r => r.code));
                const actionSteps: Array<{ title: string; detail: string }> = [];
                // Never derive a minimum tank volume from unreviewed catalog display text.
                const needsTankInfo = !selectedAquarium || !selectedAquarium.dimensions?.length || !selectedAquarium.targetTemperature || !selectedAquarium.ph;

                if (displayLevel === "not_recommended") {
                  if (codes.has("water_type_conflict") || codes.has("tank_catalog_water_type_mismatch")) {
                    actionSteps.push({ title: "必须分缸饲养", detail: "淡水和海水环境完全相反，无法用同一口缸折中。" });
                  }
                  if (isTempConflict || codes.has("temperature_range_conflict")) {
                    actionSteps.push({ title: "不要折中调温", detail: "适宜水温没有交集，强行同缸至少有一方会生病。" });
                  }
                  if (isPhConflict) {
                    actionSteps.push({ title: "酸碱需求冲突，建议分缸", detail: "适宜 pH 没有交集，长期同缸易引起水质应激。" });
                  }
                  if (codes.has("predation_risk") || codes.has("species_tank_required") || codes.has("single_housing_required")) {
                     actionSteps.push({ title: "分缸或按要求单养", detail: "出现有依据的捕食、攻击或单养限制时，不能仅靠躲避物解除风险。" });
                  }
                  if (actionSteps.length < 2) {
                    actionSteps.push({ title: "不要强行同缸试错", detail: "存在明确冲突，建议分缸或点击上方按钮移除冲突鱼重测。" });
                  }
                } else if (displayLevel === "caution") {
                  if (isNarrowTemp && coolFish) {
                    actionSteps.push({
                      title: `优先调整或替换「${coolFish.name}」`,
                      detail: "喜凉与喜暖鱼混养长期负担大，换成同温区鱼种会省心很多。",
                    });
                  }
                  if (isNarrowPh && phOverlapText) {
                    actionSteps.push({
                       title: `核对 pH ${phOverlapText} 是否能长期稳定维持`,
                       detail: "共同区间很窄时，不要为了凑数值骤然调节水质；无法长期满足则建议换鱼或分缸。",
                    });
                  }
                  if (codes.has("fin_nipping_target_vulnerability") || codes.has("reviewed_behavior_fin_nipping_context")) {
                    actionSteps.push({ title: "加遮挡并盯着鱼鳍", detail: "多放沉木和水草隔断视线，一旦看到尾鳍被啃立刻隔离。" });
                  }
                  if (codes.has("territorial_conflict") || codes.has("territorial_pressure_context") || codes.has("catalog_aggression_unverified")) {
                     actionSteps.push({ title: "先核对真实缸容并留足躲避空间", detail: "参考该鱼可靠的成年体型、最低缸长、实际鱼数，再规划领地分区；未经确认的图鉴容积不作为入缸依据。" });
                  }
                  if (mergedGroupTip) {
                     actionSteps.push({ title: "核对群养数量", detail: `${mergedGroupTip}；添加同类前仍需先检查鱼缸空间与总负荷。` });
                  }
                  if (actionSteps.length < 2) {
                    actionSteps.push({ title: "前 3 天重点观察", detail: "入缸头 72 小时留意是否持续追咬或躲角落拒食。" });
                  }
                } else {
                  actionSteps.push({ title: "先核对实际鱼缸空间", detail: "记录缸体长宽高、现有鱼数和成体尺寸，再核对可靠的最低空间条件；不要套用图鉴里的待确认数值。" });
                  if (mergedGroupTip) {
                    actionSteps.push({ title: "核对群养数量", detail: `${mergedGroupTip}；同类鱼数量和鱼缸总负荷要一起考虑。` });
                  }
                  actionSteps.push({ title: "确认入缸条件后再行动", detail: "初步比较未见冲突不等于允许入缸；应先记录真实鱼缸条件，再核对实际风险。" });
                }

                if (needsTankInfo && actionSteps.length < 3) {
                  actionSteps.push({
                    title: "补充鱼缸尺寸与实测水质",
                    detail: "补齐真实条件后再判断空间是否足够、是否适合实际入缸。",
                  });
                }

                return (
                  <CompatibilityStageView
                    isEn={isEn}
                    selectedSpecies={selectedSpecies}
                    level={displayLevel}
                    headline={headline}
                    summary={summary}
                    highlights={highlights}
                    actionSteps={actionSteps.slice(0, 3)}
                    alternatives={screenedAlternatives}
                    alternativeTarget={alternativeTarget}
                    suggestedRemoval={suggestedRemoval}
                    selectedAquarium={selectedAquarium}
                    canAddToTank={Boolean(selectedAquarium && onAddToAquarium && (resultAddPolicy === "allow" || resultAddPolicy === "confirm"))}
                    isAddingToAquarium={isAddingToAquarium}
                    pairDecisions={pairDecisions}
                    evidenceSources={resultEvidenceSources}
                    onAddSpeciesClick={() => {
                      setMobileStudioTab("selection");
                      window.setTimeout(() => {
                        selectionPaneRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                        selectionPaneRef.current?.querySelector<HTMLInputElement>("input")?.focus();
                      }, 80);
                    }}
                    onRemoveSpecies={(speciesId) => {
                      if (selectedAquarium?.fishes?.some(item => item.fishId === speciesId)) {
                        setResultFeedback("这条鱼是缸内原住鱼，请调整待添加的候选鱼。");
                        return;
                      }
                      const targetFish = selectedSpecies.find(f => f.id === speciesId);
                      updateSpeciesIds(prev => prev.filter(id => id !== speciesId));
                      if (targetFish) setResultFeedback(`已从备选方案移除「${targetFish.name}」，重新测算。`);
                    }}
                    onReplaceWithAlternative={(replacement) => {
                      const dropId = alternativeTarget?.id;
                      if (!dropId || selectedAquarium?.fishes?.some(item => item.fishId === dropId)) {
                        setResultFeedback("请先选择一条需要替换的候选鱼，原住鱼保持不变。");
                        return;
                      }
                      updateSpeciesIds(prev => {
                        const next = prev.filter(id => id !== dropId);
                        return next.includes(replacement.id) ? next : [...next, replacement.id];
                      });
                      setSelectedQuantitiesById(prev => ({ ...prev, [replacement.id]: prev[replacement.id] || 1 }));
                      setResultFeedback(`已换成「${replacement.name}」，混养结果已更新！`);
                    }}
                    onPrimaryAddToTank={handlePrimaryResultAction}
                    onSaveToWishlist={async () => {
                      try {
                        const savedSpecies = hasRealResidents ? candidateSpecies : selectedSpecies;
                        if (onSaveToWishlist) await onSaveToWishlist(savedSpecies.map(f => f.id));
                        else savedSpecies.forEach(fish => addSpeciesFavorite(fish.id));
                        setResultFeedback("已收藏当前组合到水族册。");
                      } catch {
                        setResultFeedback("收藏失败，请重试。");
                      }
                    }}
                    onEditTankSettings={onEditTankSettings}
                    onCreateTank={onCreateTank}
                    quantitiesById={selectedQuantitiesById}
                    onUpdateQuantity={(speciesId, nextQty) => {
                      setSelectedQuantitiesById(prev => ({ ...prev, [speciesId]: Math.max(1, nextQty) }));
                    }}
                  />
                );
              })()}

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
