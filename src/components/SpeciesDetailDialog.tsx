import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, ArrowLeftRight, Box, Calculator, CheckCircle2, ChevronLeft, ChevronRight, Flame, Heart, HeartOff, Info, Scale, Share2, Skull, SlidersHorizontal, Thermometer, Waves, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import type { Aquarium, Fish, MemorialCauseCode } from '../types';
import { fishData } from '../data/fishData';
import { getCareTaxonomyPath, getLifeType, getSpeciesRoleLabel, getToolFunctions } from '../modules/species/species.service';
import { getSpeciesDisplayImage, getSpeciesImageClass, getSpeciesImageSurfaceClass } from '../lib/speciesVisual';
// Always evaluate the visible fit summary using the same scientific
// authority gate as planned additions; legacy raw results are not permission.
import { evaluateTankCompatibility, type TankCompatibilityResult } from '../services/compatibility/compatibility.service';
import { buildSpeciesKnowledgeProfile } from '../modules/knowledge/speciesKnowledge';
import { getSpeciesHousingAuthority } from '../modules/knowledge/speciesHousingAuthority';
import { resolveKnowledgeSources } from '../modules/knowledge/knowledgeSources';
import { evaluateCompatibilityDecision } from '../modules/knowledge/compatibilityKnowledge';
import { buildSpeciesCarePresentation } from '../modules/knowledge/speciesCarePresentation';
import { buildBeginnerSpeciesSummary } from '../modules/knowledge/speciesBeginnerSummary';
import type { PreviewImage } from './common/ImagePreviewModal';
import { AdaptiveDetailContent } from './common/AdaptiveDetailContent';
import { SurfaceHeader } from './common/SurfaceHeader';
import { ResilientImage } from './common/ResilientImage';
import { VisualResultCard } from './visual-results/VisualResultCard';
import { buildCompatibilityVisualResult, mapFitStatus } from './visual-results/visual-result.adapters';
import type { VisualResultViewModel } from './visual-results/visual-result.types';
import { markSpeciesViewed } from '../services/onboarding/onboarding.service';
import { normalizeSpeciesBatches } from '../services/aquarium/species-batches.service';
import { deriveSpeciesGroups, findGroupForSpecies, getVariantLabel } from '../lib/speciesGrouping';
import { QuickDatePicker } from './forms/QuickDatePicker';
import { MemorialCauseSelector } from './memorial/MemorialCauseSelector';

const ImagePreviewModal = lazy(() => import('./common/ImagePreviewModal').then(module => ({ default: module.ImagePreviewModal })));
const Interactive3DFishWrapper = lazy(() => import('./Interactive3DFishWrapper'));

type FitStatus = 'ok' | 'warning' | 'danger' | 'info';
type DetailSource = 'atlas' | 'aquarium';
type FitDimension = {
  type: string;
  label: string;
  current: string;
  requirement: string;
  status: FitStatus;
  advice: string;
};
type FitAssessmentStatus = 'suitable' | 'alreadyInTank' | 'needConfirmation' | 'setupNeeded' | 'unsuitable' | 'conflictRisk' | 'unknown' | 'caution';
type RuleFitStatus = 'match' | 'warning' | 'mismatch' | 'unknown';
type SpeciesFitAssessment = {
  status: FitAssessmentStatus;
  title: string;
  conclusion: string;
  isEmptyTank: boolean;
  alreadyInTank: boolean;
  existingLivestockCount: number;
  environmentFit: FitDimension[];
  spaceFit: FitDimension[];
  equipmentFit: FitDimension[];
  compatibilityFit: FitDimension[];
  items: FitDimension[];
  ruleResult: TankCompatibilityResult;
  compatibilityResult: TankCompatibilityResult;
  risks: FitDimension[];
  confirmations: FitDimension[];
};

type SpeciesDetailDialogProps = {
  fish: Fish | null;
  open: boolean;
  source: DetailSource;
  aquariumContext?: Aquarium | null;
  imageSrc: string;
  owned: boolean;
  inCalculator: boolean;
  inWishlist: boolean;
  detailFeedback?: string;
  finalFocusElement?: HTMLElement | null;
  onOpenChange: (open: boolean) => void;
  onSelectSpecies?: (fish: Fish) => void;
  onAddToTank?: (fish: Fish) => void;
  onAddToCalculator: (fish: Fish) => void;
  onToggleWishlist: (fishId: string) => void;
  onGoCalculator?: () => void;
  onViewInTank?: () => void;
  onOpenTankSettings?: (panel: 'size' | 'parameters' | 'equipment') => void;
  onRecordDeath?: (fish: Fish, input: { date: string; causeCodes: MemorialCauseCode[]; reason?: string; batchId?: string; operationId: string }) => void | Promise<void>;
};

const getLocalDateValue = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
};

const parseRange = (value: string) => {
  const match = value.match(/(\d+(?:\.\d+)?)\s*[-–]\s*(\d+(?:\.\d+)?)/);
  if (!match) return null;
  return { min: Number(match[1]), max: Number(match[2]) };
};

const getTankVolumeLiters = (aquarium?: Aquarium | null) => {
  if (!aquarium?.dimensions) return null;
  const length = Number(aquarium.dimensions.length);
  const width = Number(aquarium.dimensions.width);
  const height = Number(aquarium.dimensions.height);
  if (!length || !width || !height) return null;
  return Math.round((length * width * height * 0.85) / 1000);
};

const getReviewedSpaceKnowledge = (fish: Fish) => {
  const space = buildSpeciesKnowledgeProfile(fish).knowledge.spaceAndGrowth;
  return space?.evidence.reviewStatus === 'reviewed' ? space : undefined;
};

const getMinimumTankLiters = (fish: Fish) => {
  const reviewedSpace = getReviewedSpaceKnowledge(fish);
  if (reviewedSpace?.minVolumeLiters != null) return reviewedSpace.minVolumeLiters;
  const match = fish.tankSize.match(/(\d+)/);
  return match ? Number(match[1]) : null;
};

const getTankSizeRequirementLabel = (fish: Fish, isEn = false) => {
  const reviewedSpace = getReviewedSpaceKnowledge(fish);
  if (!reviewedSpace) return fish.tankSize;
  const parts = [
    reviewedSpace.minVolumeLiters != null ? `≥${reviewedSpace.minVolumeLiters}L` : null,
    reviewedSpace.minTankLengthCm != null
      ? (isEn ? `tank length ≥${reviewedSpace.minTankLengthCm}cm` : `缸长 ≥${reviewedSpace.minTankLengthCm}cm`)
      : null,
  ].filter(Boolean);
  return parts.join(' · ') || fish.tankSize;
};

const getSwimmingZoneLabel = (zone: string | undefined, isEn = false) => {
  if (!zone) return '';
  const labels: Record<string, [string, string]> = {
    surface: ['表层', 'Surface'],
    upper: ['上层', 'Upper'],
    middle: ['中层', 'Midwater'],
    bottom: ['底层', 'Bottom'],
    all: ['全水层', 'All levels'],
    unknown: ['未知', 'Unknown'],
  };
  return labels[zone]?.[isEn ? 1 : 0] || zone;
};

const getActivityLevelLabel = (level: string | undefined, isEn = false) => {
  if (!level) return '';
  const labels: Record<string, [string, string]> = {
    low: ['较低', 'Low'],
    medium: ['中等', 'Moderate'],
    high: ['较高', 'High'],
    unknown: ['未知', 'Unknown'],
  };
  return labels[level]?.[isEn ? 1 : 0] || level;
};

const getRecommendedGroupLabel = (range: { min?: number; max?: number } | undefined, isEn = false) => {
  if (!range?.min && !range?.max) return '';
  if (range.min && range.max) return isEn ? `${range.min}–${range.max} individuals` : `${range.min}–${range.max} 条/只`;
  if (range.min) return isEn ? `${range.min}+ individuals` : `≥${range.min} 条/只`;
  return isEn ? `up to ${range.max} individuals` : `≤${range.max} 条/只`;
};

const getExistingLivestock = (aquarium?: Aquarium | null) => (
  (aquarium?.fishes || [])
    .map(item => ({ aqFish: item, fish: fishData.find(fish => fish.id === item.fishId) }))
    .filter((item): item is { aqFish: Aquarium['fishes'][number]; fish: Fish } => {
      if (!item.fish) return false;
      const lifeType = getLifeType(item.fish);
      return lifeType !== 'plant' && lifeType !== 'hardscape';
    })
);

const getDifficultyBadgeClass = (difficulty: Fish['difficulty']) => {
  if (difficulty === 'Easy') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (difficulty === 'Medium') return 'bg-amber-50 text-amber-700 border-amber-200';
  return 'bg-red-50 text-red-600 border-red-200';
};

const getFishTemperatureTheme = (tempString: string) => {
  const match = tempString.match(/(\d+)-(\d+)/);
  if (!match) return { needsHeater: false };
  return { needsHeater: parseInt(match[1], 10) >= 20 };
};

const getFitStatusClass = (status: FitStatus) => {
  if (status === 'ok') return 'border-emerald-100 bg-emerald-50 text-emerald-700';
  if (status === 'warning') return 'border-amber-100 bg-amber-50 text-amber-700';
  if (status === 'danger') return 'border-red-100 bg-red-50 text-red-600';
  return 'border-sky-100 bg-sky-50 text-sky-700';
};

const getCareSourceClass = (status: ReturnType<typeof buildSpeciesCarePresentation>['sourceStatus']) => {
  if (status === 'verified') return 'border-emerald-100 bg-emerald-50 text-emerald-700';
  if (status === 'derived') return 'border-sky-100 bg-sky-50 text-sky-700';
  if (status === 'generic') return 'border-amber-100 bg-amber-50 text-amber-700';
  return 'border-orange-100 bg-orange-50 text-orange-700';
};

const getFitCurrentClass = (status: FitStatus) => {
  if (status === 'warning') return 'text-amber-700';
  if (status === 'danger') return 'text-red-600';
  if (status === 'info') return 'text-sky-700';
  return 'text-emerald-700';
};

const getFitStatusLabel = (status: FitStatus, isEn = false) => {
  if (status === 'ok') return isEn ? 'Fit' : '匹配';
  if (status === 'warning') return isEn ? 'Adjust' : '需调整';
  if (status === 'danger') return isEn ? 'Risk' : '风险';
  return isEn ? 'Confirmed factors' : '当前可确认';
};

const mapCompatibilityStatusToDetailStatus = (
  compatibility: TankCompatibilityResult,
  options: { aquarium?: Aquarium | null; alreadyInTank: boolean },
): FitAssessmentStatus => {
  if (!options.aquarium) return 'unknown';
  if (options.alreadyInTank && compatibility.status !== 'not_recommended') return 'alreadyInTank';
  if (compatibility.status === 'compatible') return 'suitable';
  if (compatibility.status === 'insufficient_data') return 'needConfirmation';
  if (compatibility.status === 'caution') {
    const hasOnlyAdvisoryMissingData = compatibility.warningRules.length === 0
      && compatibility.missingData.length > 0
      && compatibility.missingData.every(item => item.severity === 'low' || item.severity === 'info');
    return hasOnlyAdvisoryMissingData ? 'suitable' : 'caution';
  }
  const hasCompatibilityBlock = compatibility.blockingRules.some(rule => (
    /predation|territorial|single|compat|attack|housing/i.test(rule.code)
  ));
  return hasCompatibilityBlock ? 'conflictRisk' : 'unsuitable';
};

const getCompatibilityTitle = (
  status: FitAssessmentStatus,
  options: { isEmptyTank: boolean },
  t: any,
) => {
  if (status === 'alreadyInTank') return t('encyclopedia.fitStatusInTank');
  if (status === 'suitable') return options.isEmptyTank ? t('encyclopedia.fitStatusNewTank') : t('encyclopedia.fitStatusSuitable');
  if (status === 'needConfirmation') return t('encyclopedia.fitStatusMatchConfirm');
  if (status === 'caution') return t('encyclopedia.fitStatusTryCaution');
  if (status === 'conflictRisk') return t('encyclopedia.fitStatusCautionMix');
  if (status === 'unsuitable') return t('encyclopedia.fitStatusUnsuitable');
  return t('encyclopedia.fitStatusSetupNeeded');
};

const toRuleFitStatus = (status: FitStatus): RuleFitStatus => {
  if (status === 'ok') return 'match';
  if (status === 'danger') return 'mismatch';
  if (status === 'warning') return 'warning';
  return 'unknown';
};

const getSpeciesRole = (fish: Fish, isEn = false) => {
  return getSpeciesRoleLabel(fish, isEn);
};

const getSecondaryCareType = (fish: Fish) => {
  const text = `${fish.name} ${fish.scientificName} ${fish.category}`;
  if (/水母|Aurelia|Chrysaora|Phyllorhiza|Cassiopea|Cotylorhiza|Sanderia/i.test(text)) return '水母';
  if (/海葵|anemone|Entacmaea|Stichodactyla|Heteractis/i.test(text)) return '海葵';
  return '';
};

const getSpeciesFitAssessment = (fish: Fish, aquarium: Aquarium | null | undefined, t: any, isEn = false): SpeciesFitAssessment => {
  const tempRange = parseRange(fish.waterTemperature);
  const phRange = parseRange(fish.phLevel);
  const tankLiters = getTankVolumeLiters(aquarium);
  const minLiters = getMinimumTankLiters(fish);
  const currentTemperature = aquarium?.targetTemperature ? Number(aquarium.targetTemperature) : null;
  const currentPh = aquarium?.ph !== undefined && aquarium.ph !== '' && Number.isFinite(Number(aquarium.ph)) ? Number(aquarium.ph) : null;
  const currentHardnessDgh = aquarium?.hardnessDgh !== undefined && aquarium.hardnessDgh !== '' && Number.isFinite(Number(aquarium.hardnessDgh)) ? Number(aquarium.hardnessDgh) : null;
  const taxonomy = getCareTaxonomyPath(fish);
  const isSaltwaterSpecies = taxonomy.waterType.includes('海水');
  const waterTypeMismatch = !!aquarium && ((aquarium.waterType === 'Saltwater') !== isSaltwaterSpecies);
  const needsHeater = getFishTemperatureTheme(fish.waterTemperature).needsHeater;
  const heaterMissing = needsHeater && aquarium?.equipment?.heater === false;
  const existingLivestock = getExistingLivestock(aquarium);
  const isEmptyTank = existingLivestock.length === 0;
  const alreadyInTank = existingLivestock.some(item => item.fish.id === fish.id);
  const specialCareType = getSecondaryCareType(fish);
  const hasFilter = Boolean(aquarium?.equipment?.filter);

  const environmentFit: FitDimension[] = [
    {
      type: 'water_type',
      label: isEn ? "Water Type" : "水体类型",
      current: aquarium ? (aquarium.waterType === 'Saltwater' ? t('encyclopedia.saltwater_label') : t('encyclopedia.freshwater_label')) : t('encyclopedia.noTankSelected'),
      requirement: isSaltwaterSpecies ? t('encyclopedia.saltwater_label') : t('encyclopedia.freshwater_label'),
      status: !aquarium ? 'info' : waterTypeMismatch ? 'danger' : 'ok',
      advice: !aquarium
        ? t('encyclopedia.adviceWaterTypeNoTank')
        : waterTypeMismatch
          ? t('encyclopedia.adviceWaterTypeMismatch')
          : t('encyclopedia.waterTypeMatch'),
    },
    {
      type: 'temperature',
      label: isEn ? "Temperature" : "温度",
      current: currentTemperature ? `${currentTemperature}℃` : t('encyclopedia.noTankSelected'),
      requirement: fish.waterTemperature,
      status: !aquarium || !currentTemperature || !tempRange
        ? 'info'
        : currentTemperature >= tempRange.min && currentTemperature <= tempRange.max ? 'ok' : 'warning',
      advice: !aquarium || !currentTemperature
        ? t('encyclopedia.adviceTempNoTank')
        : currentTemperature >= (tempRange?.min || 0) && currentTemperature <= (tempRange?.max || 99)
          ? t('encyclopedia.tempMatch')
          : t('encyclopedia.tempWarning', { range: fish.waterTemperature, current: currentTemperature }),
    },
    {
      type: 'water_parameter',
      label: isEn ? "Water Parameters" : "水质参数",
      current: aquarium
        ? [
            currentPh != null ? `pH ${currentPh}` : (isEn ? 'pH not recorded' : 'pH 未记录'),
            currentHardnessDgh != null ? `GH ${currentHardnessDgh} dGH` : null,
          ].filter(Boolean).join(' · ')
        : t('encyclopedia.noTankSelected'),
      requirement: phRange ? `pH ${fish.phLevel}` : (isEn ? 'pH review pending' : 'pH 待审核'),
      status: !aquarium || !phRange || currentPh == null
        ? 'info'
        : currentPh >= phRange.min && currentPh <= phRange.max ? 'ok' : 'warning',
      advice: !aquarium
        ? (isEn ? 'Select a tank to compare measured water parameters.' : '选择鱼缸后可对照实测水质参数。')
        : !phRange
          ? (isEn ? 'The species pH range is still under review.' : '该物种的 pH 适宜范围仍待审核。')
          : currentPh == null
            ? (isEn ? `Record a stable pH to compare with ${fish.phLevel}.` : `记录稳定 pH 后可与 ${fish.phLevel} 对照。`)
            : currentPh >= phRange.min && currentPh <= phRange.max
              ? (isEn ? 'Recorded pH is within the reviewed range.' : '已记录 pH 位于适宜范围内。')
              : (isEn ? `Recorded pH is outside ${fish.phLevel}; re-test before making large adjustments.` : `已记录 pH 超出 ${fish.phLevel}；先复测确认稳定值，不要直接大幅调水。`),
    },
  ];

  const spaceFit: FitDimension[] = [
    {
      type: 'space',
      label: isEn ? "Tank Size" : "缸体大小",
      current: tankLiters ? `~${tankLiters}L` : t('encyclopedia.noTankSelected'),
      requirement: getTankSizeRequirementLabel(fish, isEn),
      status: !tankLiters || !minLiters ? 'info' : tankLiters >= minLiters ? 'ok' : tankLiters < minLiters * 0.65 ? 'danger' : 'warning',
      advice: !tankLiters || !minLiters
        ? t('encyclopedia.adviceSpaceNoTank')
        : tankLiters >= minLiters
          ? t('encyclopedia.adviceSpaceSuitable')
          : t('encyclopedia.adviceSpaceWarning', { min: minLiters, current: tankLiters }),
    },
  ];

  const equipmentFit: FitDimension[] = [
    {
      type: 'care_difficulty',
      label: isEn ? "Care Difficulty" : "养护难度",
      current: t('encyclopedia.difficultyCategory'),
      requirement: fish.difficulty === 'Easy' ? t('encyclopedia.difficultyEasyShort') : fish.difficulty === 'Medium' ? t('encyclopedia.difficultyMediumShort') : t('encyclopedia.difficultyHardShort'),
      status: fish.difficulty === 'Hard' ? 'warning' : 'ok',
      advice: fish.difficulty === 'Easy' ? t('encyclopedia.adviceEasy') : fish.difficulty === 'Medium' ? t('encyclopedia.adviceMedium') : t('encyclopedia.adviceHard'),
    },
    {
      type: 'filter',
      label: isEn ? "Filtration" : "过滤",
      current: aquarium?.equipment?.filter || t('encyclopedia.noTankSelected'),
      requirement: specialCareType === '水母' ? (t('encyclopedia.freshwater') === '淡水' ? '专用水母缸 / 柔和循环水流' : 'Specialized Jellyfish Tank') : (t('encyclopedia.freshwater') === '淡水' ? '稳定过滤' : 'Stable Filtration'),
      status: !aquarium ? 'info' : specialCareType === '水母' ? 'warning' : hasFilter ? 'ok' : 'info',
      advice: !aquarium
        ? t('encyclopedia.adviceFilterNoTank')
        : specialCareType === '水母'
          ? (t('encyclopedia.freshwater') === '淡水' ? '水母需要专用缸体，并避免普通过滤产生强吸力。' : 'Jellyfish require specialized tanks to avoid strong suction from standard filters.')
          : hasFilter
            ? (t('encyclopedia.freshwater') === '淡水' ? '已记录过滤设备。' : 'Filter recorded.')
            : (t('encyclopedia.freshwater') === '淡水' ? '当前未确认过滤设备，建议补充过滤配置。' : 'No filter confirmed yet. Adding filtration is recommended.'),
    },
    {
      type: 'heater',
      label: isEn ? "Heater" : "加热",
      current: aquarium ? (aquarium.equipment?.heater ? t('encyclopedia.heaterYes') : t('encyclopedia.heaterNo')) : t('encyclopedia.noTankSelected'),
      requirement: needsHeater ? t('encyclopedia.heaterYes') : t('encyclopedia.heaterNo'),
      status: !aquarium ? 'info' : heaterMissing ? 'warning' : 'ok',
      advice: !aquarium
        ? t('encyclopedia.adviceHeaterNoTank')
        : heaterMissing
          ? t('encyclopedia.adviceHeaterWarning')
          : needsHeater
            ? (t('encyclopedia.freshwater') === '淡水' ? '已配置加热棒，建议同时使用温度计观察波动。' : 'Heater configured. Thermometer is recommended to monitor temp fluctuations.')
            : (t('encyclopedia.freshwater') === '淡水' ? '当前物种通常不强制配置加热棒。' : 'Heater not strictly required for this species.'),
    },
  ];

  const housingPresentation = getSpeciesHousingAuthority(fish, isEn);
  const compatibilityFit: FitDimension[] = isEmptyTank ? [] : [{
    type: alreadyInTank ? 'livestock_status' : 'compatibility',
    label: isEn ? "Compatibility" : "混养",
    current: alreadyInTank ? t('encyclopedia.inTankAlready') : t('encyclopedia.livestockCount', { count: existingLivestock.length }),
    requirement: housingPresentation.label,
    status: alreadyInTank ? 'ok' : housingPresentation.status,
    advice: alreadyInTank ? t('encyclopedia.adviceLivestockInTank') : housingPresentation.advice,
  }];
  const items = [...environmentFit, ...spaceFit, ...equipmentFit, ...compatibilityFit];
  const compatibilityResult = evaluateTankCompatibility({
    tank: aquarium,
    existingSpecies: existingLivestock
      .filter(item => item.fish.id !== fish.id)
      .map(item => ({ species: item.fish, record: { quantity: item.aqFish.quantity } })),
    candidateSpecies: fish,
    candidateQuantity: 1,
  });

  const dangerCount = items.filter(item => item.status === 'danger').length;
  const warningCount = items.filter(item => item.status === 'warning').length;
  const infoCount = items.filter(item => item.status === 'info').length;
  const status = mapCompatibilityStatusToDetailStatus(compatibilityResult, { aquarium, alreadyInTank });
  const firstIssue = items.find(item => item.status === 'danger') || items.find(item => item.status === 'warning') || items.find(item => item.status === 'info');
  const title = getCompatibilityTitle(status, { isEmptyTank }, t);
  const conclusion = status === 'alreadyInTank'
    ? t('encyclopedia.adviceAlreadyInTankPage')
    : compatibilityResult.summary || firstIssue?.advice || t('encyclopedia.fitPending');
  const ruleResult = compatibilityResult;

  return {
    status,
    title,
    conclusion,
    isEmptyTank,
    alreadyInTank,
    existingLivestockCount: existingLivestock.length,
    environmentFit,
    spaceFit,
    equipmentFit,
    compatibilityFit,
    items,
    ruleResult,
    compatibilityResult,
    risks: items.filter(item => item.status === 'warning' || item.status === 'danger'),
    confirmations: items.filter(item => item.status === 'info'),
  };
};

const roleLabelKeys: Record<string, string> = {
  '观赏生物 / 特殊缸体': 'roleSpecialTank',
  '观赏生物 / 海水特殊养护': 'roleMarineCare',
  '礁岩珊瑚 / 海水生态': 'roleReefCoral',
  '水草造景 / 环境植物': 'rolePlantedEnvironment',
  '造景素材 / 环境配置': 'roleSceneryConfig',
  '工具虾螺 / 除藻生物': 'roleAlgaeCrew',
  '工具生物 / 除藻辅助': 'roleAlgaeHelper',
  '底层生物 / 清残饵': 'roleBottomCrew',
  '水陆生物 / 独立规划': 'roleAmphibianIndy',
  '观赏主角 / 建议单养': 'roleSingleMain',
  '小型观赏鱼 / 群游搭配': 'roleSmallSchooling',
  '工具生物 / 生态搭配': 'roleEcoInvertebrate',
  '观赏无脊椎 / 生态搭配': 'roleEcoInvertebrate2',
  '观赏生物 / 鱼缸搭配': 'roleGeneralLivestock',
};

const translateTag = (tag: string, t: any) => {
  if (tag === '适合混养') return t('encyclopedia.compatible');
  if (tag === '谨慎混养') return t('encyclopedia.cautionMix');
  if (tag === '建议单养' || tag === '单独饲养') return t('encyclopedia.singleSpecimen');
  if (tag === '主题生物' || tag === '观赏主角') return t('encyclopedia.roleSingleMain');
  return tag;
};

const getLocalizedSpeciesRole = (fish: Fish, t: any) => {
  const role = getSpeciesRole(fish);
  return roleLabelKeys[role] ? t('encyclopedia.' + roleLabelKeys[role]) : role;
};

export function SpeciesDetailDialog({
  fish,
  open,
  source,
  aquariumContext,
  imageSrc,
  owned,
  inCalculator,
  inWishlist,
  detailFeedback,
  finalFocusElement,
  onOpenChange,
  onSelectSpecies,
  onAddToTank,
  onAddToCalculator,
  onToggleWishlist,
  onGoCalculator,
  onViewInTank,
  onOpenTankSettings,
  onRecordDeath,
}: SpeciesDetailDialogProps) {
  const { t, i18n } = useTranslation();
  const isEn = Boolean(i18n.language?.startsWith('en'));
  const translateLabel = (label: string) => {
    if (label === '水体类型') return t('encyclopedia.waterType');
    if (label === '温度') return t('encyclopedia.tempLabelBasic');
    if (label === '水质参数') return t('encyclopedia.phRangeLabel');
    if (label === '空间' || label === '缸体大小') return t('encyclopedia.spaceLabel');
    if (label === '过滤') return t('encyclopedia.filterLabel');
    if (label === '加热') return t('encyclopedia.heaterLabel');
    if (label === '养护难度') return t('encyclopedia.difficultyLabel');
    if (label === '混养') return t('encyclopedia.temperamentMixing');
    return label;
  };
  const [previewImages, setPreviewImages] = useState<PreviewImage[]>([]);
  const [previewIndex, setPreviewIndex] = useState(0);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'params' | 'habitat' | 'compatibility'>('params');
  const [expandedSection, setExpandedSection] = useState<'fit' | 'compatibility' | null>(null);
  const [inlineFeedback, setInlineFeedback] = useState('');
  const [isDeathFormOpen, setIsDeathFormOpen] = useState(false);
  const [deathDate, setDeathDate] = useState(getLocalDateValue);
  const [deathCauseCodes, setDeathCauseCodes] = useState<MemorialCauseCode[]>([]);
  const [deathReason, setDeathReason] = useState('');
  const ownedRecord = useMemo(() => aquariumContext?.fishes.find(item => item.fishId === fish?.id), [aquariumContext, fish?.id]);
  const deathBatches = useMemo(() => ownedRecord ? normalizeSpeciesBatches(ownedRecord) : [], [ownedRecord]);
  const [deathBatchId, setDeathBatchId] = useState('');
  const [deathOperationId, setDeathOperationId] = useState('');
  const [deathError, setDeathError] = useState('');
  const [memorialSubmissionUncertain, setMemorialSubmissionUncertain] = useState(false);
  const [isRecordingDeath, setIsRecordingDeath] = useState(false);
  const deathReasonRef = useRef<HTMLTextAreaElement | null>(null);
  const careSectionButtonRef = useRef<HTMLElement | null>(null);
  const selectedFit = useMemo(() => fish ? getSpeciesFitAssessment(fish, aquariumContext, t, isEn) : null, [fish, aquariumContext, isEn, t]);
  const displayFit = selectedFit;
  const selectedTaxonomy = fish ? getCareTaxonomyPath(fish) : null;
  const resolvedImageSrc = fish ? (imageSrc || getSpeciesDisplayImage(fish)) : '';
  const speciesGroup = useMemo(() => {
    if (!fish) return null;
    return findGroupForSpecies(fish.id, deriveSpeciesGroups(fishData));
  }, [fish, isEn]);
  const speciesGroupVariants = useMemo(() => {
    if (!speciesGroup) return [];
    const unique = new Map<string, Fish>();
    speciesGroup.variants.forEach(variant => {
      const key = `${variant.name.trim().toLowerCase()}|${variant.scientificName.trim().toLowerCase()}`;
      if (!unique.has(key) || variant.id === fish?.id) unique.set(key, variant);
    });
    return Array.from(unique.values());
  }, [fish?.id, speciesGroup]);
  const speciesGroupIndex = fish
    ? speciesGroupVariants.findIndex(variant => variant.id === fish.id)
    : -1;

  useEffect(() => {
    if (open && fish) markSpeciesViewed();
  }, [fish, open]);

  useEffect(() => {
    if (!open) return;
    setExpandedSection(null);
    setInlineFeedback('');
    setIsDeathFormOpen(false);
    setDeathDate(getLocalDateValue());
    setDeathCauseCodes([]);
    setDeathReason('');
    setDeathBatchId('');
    setDeathOperationId('');
    setDeathError('');
    setIsRecordingDeath(false);
  }, [open, fish?.id]);

  const [speciesHistoryStack, setSpeciesHistoryStack] = useState<Fish[]>([]);

  useEffect(() => {
    if (!open) {
      setSpeciesHistoryStack([]);
    }
  }, [open]);

  const handleSelectVariant = (variant: Fish) => {
    if (!fish || variant.id === fish.id) return;
    // 单页就地平滑替换：同一物种群变种不压入历史栈，保持单页内联平滑展示
    onSelectSpecies?.(variant);
  };

  const handleSelectSpeciesWithHistory = (nextFish: Fish) => {
    if (fish && fish.id !== nextFish.id) {
      setSpeciesHistoryStack(prev => [...prev, fish]);
    }
    onSelectSpecies?.(nextFish);
  };

  const handleBackPreviousSpecies = () => {
    if (speciesHistoryStack.length === 0) return;
    const previousFish = speciesHistoryStack[speciesHistoryStack.length - 1];
    setSpeciesHistoryStack(prev => prev.slice(0, prev.length - 1));
    onSelectSpecies?.(previousFish);
  };

  const openPreview = () => {
    if (!fish) return;
    setPreviewImages([{ src: resolvedImageSrc, title: fish.name }]);
    setPreviewIndex(0);
    setIsPreviewOpen(true);
  };

  const selectAdjacentSpecies = (direction: -1 | 1) => {
    if (!speciesGroup || speciesGroupIndex < 0 || !onSelectSpecies) return;
    const nextIndex = (speciesGroupIndex + direction + speciesGroupVariants.length) % speciesGroupVariants.length;
    onSelectSpecies?.(speciesGroupVariants[nextIndex]);
  };

  const metricCards = useMemo(() => {
    if (!displayFit) return [];
    const findItem = (type: FitDimension['type']) => displayFit.items.find(item => item.type === type);
    const water = findItem('water_type');
    const temp = findItem('temperature');
    const space = findItem('space');
    const filter = findItem('filter');
    const heater = findItem('heater');
    return [
      water && { ...water, icon: Waves },
      temp && { ...temp, icon: Thermometer },
      space && { ...space, icon: Box },
      filter && { ...filter, icon: SlidersHorizontal },
      heater && { ...heater, icon: Flame },
    ].filter(Boolean) as Array<FitDimension & { icon: typeof Waves }>;
  }, [displayFit]);

  const speciesKnowledge = useMemo(() => fish ? buildSpeciesKnowledgeProfile(fish) : null, [fish]);
  const effectiveHousing = useMemo(() => fish ? getSpeciesHousingAuthority(fish, isEn) : null, [fish, isEn]);
  const sexIdentificationGuide = speciesKnowledge?.knowledge.sexIdentification || null;
  const reproductionKnowledge = speciesKnowledge?.knowledge.reproduction || null;
  const environmentKnowledge = speciesKnowledge?.knowledge.environment || null;
  const socialKnowledge = speciesKnowledge?.knowledge.socialBehavior || null;
  const spaceKnowledge = speciesKnowledge?.knowledge.spaceAndGrowth || null;
  const sexIdentificationSources = useMemo(() => resolveKnowledgeSources(
    sexIdentificationGuide?.evidence?.sourceIds || [],
  ), [sexIdentificationGuide]);
  const reproductionSources = useMemo(() => resolveKnowledgeSources(
    reproductionKnowledge?.evidence.sourceIds || [],
  ), [reproductionKnowledge]);
  const environmentSources = useMemo(() => resolveKnowledgeSources(
    environmentKnowledge?.evidence.sourceIds || [],
  ), [environmentKnowledge]);
  const socialSources = useMemo(() => resolveKnowledgeSources(
    socialKnowledge?.evidence.sourceIds || [],
  ), [socialKnowledge]);
  const spaceSources = useMemo(() => resolveKnowledgeSources(
    spaceKnowledge?.evidence.sourceIds || [],
  ), [spaceKnowledge]);
  const hasAnyReviewedKnowledgeSource = sexIdentificationSources.length > 0
    || reproductionSources.length > 0
    || environmentSources.length > 0
    || socialSources.length > 0
    || spaceSources.length > 0;
  const carePresentation = useMemo(() => fish ? buildSpeciesCarePresentation(fish) : null, [fish]);
  const beginnerSummary = useMemo(() => fish ? buildBeginnerSpeciesSummary(fish) : null, [fish]);
  const compatibilityDecision = useMemo(() => {
    if (!fish || !aquariumContext) return null;
    const selectedQuantity = aquariumContext.fishes.find(item => item.fishId === fish.id)?.quantity || 1;
    const fishAlreadyInTank = aquariumContext.fishes.some(record => record.fishId === fish.id);
    const existingItems = getExistingLivestock(aquariumContext)
      .filter(item => item.fish.id !== fish.id)
      .map(item => ({ species: item.fish, quantity: item.aqFish.quantity, origin: 'existing' as const }));
    return evaluateCompatibilityDecision({
      tank: aquariumContext,
      items: [
        { species: fish, quantity: selectedQuantity, origin: fishAlreadyInTank ? 'existing' : 'candidate' },
        ...existingItems,
      ],
    });
  }, [fish, aquariumContext]);
  const compatibilityPairs = compatibilityDecision?.pairResults || [];

  const mainActionLabel = useMemo(() => {
    if (!displayFit || !aquariumContext) return t('encyclopedia.btnGoSetTank');
    if (owned || displayFit.alreadyInTank || displayFit.status === 'alreadyInTank') {
      return source === 'aquarium' ? t('encyclopedia.viewCareEssentials') : t('aquarium.tankContentsTitle');
    }
    if (displayFit.status === 'suitable') return t('encyclopedia.btnJoinTank');
    if (displayFit.status === 'unsuitable' || displayFit.status === 'conflictRisk' || displayFit.status === 'caution') return t('encyclopedia.viewTankRisk');
    return t('encyclopedia.btnCompleteSetup');
  }, [aquariumContext, displayFit, owned, source, t]);
  const verdictReasons = useMemo(() => {
    if (!displayFit || !aquariumContext) return [];
    const actionableConfirmations = displayFit.confirmations.filter(item => item.type !== 'water_parameter');
    const priorityItems = [...displayFit.risks, ...actionableConfirmations];
    const fallbackItems = displayFit.items.filter(item => item.status === 'ok');
    return [...priorityItems, ...fallbackItems]
      .map(item => ({
        label: translateLabel(item.label),
        text: item.advice || `${item.current} · ${item.requirement}`,
        status: item.status,
      }))
      .filter((item, index, list) => list.findIndex(other => other.label === item.label && other.text === item.text) === index)
      .slice(0, 3);
  }, [aquariumContext, displayFit]);
  const compatibilityVisualModel = useMemo<VisualResultViewModel | null>(() => {
    if (!fish || !compatibilityDecision) return null;
    const relatedSpecies = getExistingLivestock(aquariumContext)
      .map(item => item.fish)
      .filter(item => item.id !== fish.id);
    return buildCompatibilityVisualResult({
      decision: compatibilityDecision,
      species: [fish, ...relatedSpecies],
      focusSpeciesId: fish.id,
      primaryActionLabel: t('encyclopedia.compatibilityCalc'),
      primaryActionType: 'route',
      isEnglish: isEn,
    });
  }, [aquariumContext, compatibilityDecision, fish, isEn, t]);

  const getMetricSettingsPanel = (metric: FitDimension) => {
    if (metric.type === 'space') return 'size' as const;
    if (metric.type === 'filter' || metric.type === 'heater') return 'equipment' as const;
    if (metric.type === 'temperature' || metric.type === 'water_type' || metric.type === 'water_parameter') return 'parameters' as const;
    return null;
  };

  const handleMainAction = () => {
    if (!fish || !displayFit) return;
    if (!aquariumContext) {
      onOpenTankSettings?.('size');
      return;
    }
    const hasExistingLivestock = aquariumContext.fishes.some(item => Number(item.quantity) > 0);
    if ((displayFit.status === 'suitable') && onAddToTank && !owned && !displayFit.alreadyInTank) {
      // A planned addition to a non-empty tank must pass through the same
      // compatibility checkout as caution and conflict paths. Recording an
      // already-empty tank remains a direct add flow.
      if (hasExistingLivestock && onGoCalculator) {
        if (!inCalculator) onAddToCalculator(fish);
        onGoCalculator();
        return;
      }
      onAddToTank(fish);
      return;
    }
    if (owned || displayFit.alreadyInTank || displayFit.status === 'alreadyInTank') {
      if (source === 'aquarium') {
        window.requestAnimationFrame(() => {
          careSectionButtonRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
          careSectionButtonRef.current?.focus({ preventScroll: true });
        });
      } else {
        onViewInTank?.();
      }
      return;
    }
    if (displayFit.status === 'unsuitable' || displayFit.status === 'conflictRisk' || displayFit.status === 'caution') {
      setExpandedSection('compatibility');
      return;
    }
    const firstIssue = metricCards.find(item => item.status !== 'ok' && getMetricSettingsPanel(item));
    if (firstIssue) {
      const panel = getMetricSettingsPanel(firstIssue);
      if (panel) onOpenTankSettings?.(panel);
    } else {
      onOpenTankSettings?.('parameters');
    }
  };

  const handleOpenCalculator = () => {
    if (!fish) return;
    if (!inCalculator) onAddToCalculator(fish);
    onGoCalculator?.();
  };

  const handleRecordDeath = async () => {
    if (!fish || isRecordingDeath || memorialSubmissionUncertain) return;
    if (!deathDate || (deathCauseCodes.length === 0 && !deathReason.trim())) {
      setDeathError(isEn ? 'Choose a possible cause or add your own.' : '请选择一个可能原因，或填写自定义原因。');
      return;
    }
    if (deathCauseCodes.includes('other') && !deathReason.trim()) {
      setDeathError(isEn ? 'Add a short note for “Other”.' : '选择“其他”后，请补充自定义原因。');
      deathReasonRef.current?.focus();
      return;
    }
    setIsRecordingDeath(true);
    setDeathError('');
    let mutationAttempted = false;
    try {
      const selectedBatchId = deathBatchId || deathBatches[0]?.id;
      if (deathBatches.length > 0 && !selectedBatchId) throw new Error(t('livestock.selectMemorialBatch'));
      const operationId = deathOperationId || crypto.randomUUID();
      setDeathOperationId(operationId);
      if (onRecordDeath) {
        mutationAttempted = true;
        await onRecordDeath(fish, { date: deathDate, causeCodes: deathCauseCodes, reason: deathReason.trim() || undefined, batchId: selectedBatchId, operationId });
      } else {
        // Use the same exact-batch, source-of-truth transaction as CollectionHub.
        const { getCurrentAquaGuideRepository } = await import('../services/repository/repository-provider');
        const { saveCollectionMemorialWithInventory } = await import('../services/collection/collection-memorial-command.service');
        const repository = await getCurrentAquaGuideRepository();
        mutationAttempted = true;
        const result = await saveCollectionMemorialWithInventory(repository, {
          speciesCatalogKey: fish.id,
          date: deathDate,
          causeCodes: deathCauseCodes,
          reason: deathReason.trim() || undefined,
          batchId: selectedBatchId,
          operationId,
        });
        if (!result.verified) {
          throw new Error(isEn
            ? 'Submission may have succeeded. Refresh before trying again.'
            : '可能已提交，请先刷新核对生命纪念及缸内数量，勿重复提交。');
        }
      }
      setIsDeathFormOpen(false);
      setDeathBatchId('');
      setDeathCauseCodes([]);
      setDeathOperationId('');
      setInlineFeedback(t('encyclopedia.freshwater') === '淡水' ? `已保存 ${fish.name} 的生命纪念。` : `Saved memorial for ${fish.name}.`);
    } catch (error) {
      if (mutationAttempted) setMemorialSubmissionUncertain(true);
      setDeathError(error instanceof Error ? error.message
        : (isEn ? 'Status unknown; refresh before retrying.' : '记录状态不明，请刷新核对后再操作。'));
    } finally {
      setIsRecordingDeath(false);
    }
  };

  const handleShare = async () => {
    if (!fish) return;
    try {
      if (navigator.share) {
        await navigator.share({ title: fish.name, text: `${fish.name}${t('encyclopedia.shareTextSuffix')}` });
      } else {
        await navigator.clipboard?.writeText(`${fish.name}${t('encyclopedia.shareTextSuffix')}`);
      }
      setInlineFeedback(t('encyclopedia.freshwater') === '淡水' ? '已复制分享信息' : 'Share info copied');
    } catch {
      setInlineFeedback(t('encyclopedia.freshwater') === '淡水' ? '暂时无法分享，可稍后再试' : 'Sharing unavailable now, try again later.');
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <AdaptiveDetailContent showCloseButton={false} finalFocus={finalFocusElement ? () => finalFocusElement : undefined}>
          {fish && displayFit && (
            <div className="flex min-h-0 flex-1 flex-col bg-[#F4F6F5] text-slate-900 font-sans">
              {/* 1. Header Bar with Modern iOS Bento Controls */}
              <div className="flex items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 sm:px-6 py-2.5 backdrop-blur-md">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (speciesHistoryStack.length > 0) {
                        handleBackPreviousSpecies();
                      } else {
                        onOpenChange(false);
                      }
                    }}
                    className="flex h-7.5 w-7.5 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-2xs hover:bg-slate-100 hover:text-slate-900 transition-all cursor-pointer"
                    title={
                      speciesHistoryStack.length > 0
                        ? (isEn ? `Back to ${speciesHistoryStack[speciesHistoryStack.length - 1].name}` : `返回上一级物种：${speciesHistoryStack[speciesHistoryStack.length - 1].name}`)
                        : (isEn ? 'Back' : '返回')
                    }
                    aria-label={isEn ? 'Back' : '返回'}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="font-sans text-[11px] font-bold tracking-wide text-emerald-950">
                    {isEn ? `SPECIES ARCHIVE · NO. ${fish.id.replace('sp_', '')}` : `水族物种档案 · 馆藏 ${fish.id.replace('sp_', '')}`}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleWishlist(fish.id)}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                      inWishlist ? 'text-rose-500 bg-rose-50 border border-rose-200/60' : 'text-neutral-500 hover:text-neutral-700 bg-neutral-100 hover:bg-neutral-200/80'
                    }`}
                    aria-label={inWishlist ? (isEn ? 'Unsave' : '取消种草') : (isEn ? 'Wishlist' : '种草')}
                  >
                    <Heart className={`h-3.5 w-3.5 ${inWishlist ? 'fill-current' : ''}`} />
                    <span className="text-[11px] hidden xs:inline">{inWishlist ? (isEn ? 'Saved' : '已种草') : (isEn ? 'Wishlist' : '种草')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenChange(false)}
                    className="flex h-8 w-8 min-h-[36px] min-w-[36px] items-center justify-center rounded-full bg-black/5 text-[#1F201D] hover:bg-black/10 transition-colors cursor-pointer"
                    aria-label={t('encyclopedia.dismiss')}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="modalBody species-detail-body app-scrollbar-hidden p-0 flex-1 overflow-y-auto">
                <div className="p-4 sm:p-6 space-y-4 max-w-3xl mx-auto" data-species-detail-layout="tabbed-scientific-folio">
                  {/* Hero Section: Centered Specimen Stage */}
                  <section className="relative overflow-hidden rounded-2xl border border-[#E5E1D5] bg-white p-5 sm:p-7 shadow-xs text-center">
                    <div className="font-mono text-[10px] sm:text-[11px] font-bold tracking-[2px] uppercase text-emerald-900/60">
                      NO. {fish.id.replace('sp_', '')} · {fish.category === 'fish' ? (isEn ? 'FISH SPECIMEN' : '鱼类标本') : fish.category === 'shrimp' ? (isEn ? 'SHRIMP SPECIMEN' : '虾蟹标本') : (isEn ? 'AQUATIC SPECIMEN' : '水族标本')}
                    </div>

                    {/* Specimen Visual Centerpiece */}
                    <div className="relative mx-auto my-3 flex h-[160px] sm:h-[220px] w-full max-w-md items-center justify-center">
                      {fish.id === 'sp_0260' ? (
                        <Suspense fallback={<div className="flex h-full w-full items-center justify-center text-xs text-[#8C8A80]">{isEn ? 'Loading 3D...' : '3D 加载中...'}</div>}>
                          <Interactive3DFishWrapper imageUrl={resolvedImageSrc} className="h-full w-full object-contain" />
                        </Suspense>
                      ) : (
                        <button
                          type="button"
                          onClick={openPreview}
                          data-species-detail-hero
                          className="group relative flex h-full w-full items-center justify-center cursor-zoom-in"
                          aria-label={isEn ? `Enlarge image of ${fish.name}` : `放大查看${fish.name}图片`}
                        >
                          <ResilientImage
                            src={resolvedImageSrc}
                            alt={fish.name}
                            className={`max-h-full max-w-[85%] object-contain drop-shadow-[0_12px_24px_rgba(20,20,15,0.12)] transition-transform duration-300 group-hover:scale-105 ${getSpeciesImageClass(fish)}`}
                          />
                          <span className="absolute bottom-1 right-2 sm:right-4 rounded-full border border-black/10 bg-white/90 px-2.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-[#5C5B52] shadow-xs backdrop-blur-xs transition-colors hover:bg-white">
                            {isEn ? 'Enlarge' : '查看大图'}
                          </span>
                        </button>
                      )}
                    </div>

                    {/* Visual Semantic Badges Cluster: 难度 · 加热 · 水域水层 · 食性 · 分类 */}
                    <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5 max-w-lg mx-auto">
                      {/* 1. 养殖难度 (Visual Difficulty Dot Meter) */}
                      <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold shadow-2xs ${
                        fish.difficulty === 'Easy'
                          ? 'border-emerald-200/90 bg-emerald-50/90 text-emerald-900'
                          : fish.difficulty === 'Medium'
                            ? 'border-amber-200/90 bg-amber-50/90 text-amber-900'
                            : 'border-rose-200/90 bg-rose-50/90 text-rose-900'
                      }`}>
                        <span className="font-mono text-[10px] tracking-tight">
                          {fish.difficulty === 'Easy' ? '●○○' : fish.difficulty === 'Medium' ? '●●○' : '●●●'}
                        </span>
                        <span>
                          {fish.difficulty === 'Easy' ? (isEn ? 'Difficulty: basic' : '难度参考：简单') : fish.difficulty === 'Medium' ? (isEn ? 'Difficulty: moderate' : '难度参考：中等') : (isEn ? 'Difficulty: advanced' : '难度参考：较高')}
                        </span>
                      </span>

                      {/* Only SOURCE-REVIEWED temperature; raw range cannot assert heater safety. */}
                      {environmentKnowledge?.evidence.reviewStatus === 'reviewed' && environmentKnowledge.temperatureRangeC && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-bold text-sky-900">
                          🌡️ {isEn ? 'Reviewed temp' : '已核水温'} {environmentKnowledge.temperatureRangeC.min}–{environmentKnowledge.temperatureRangeC.max}℃
                        </span>
                      )}

                      {/* 3. 水域与水层 (Water Type & Layer) */}
                      {(() => {
                        const waterLabel = fish.waterType === 'saltwater' ? '海水' : fish.waterType === 'brackish' ? '汽水' : '淡水';
                        const zoneRaw = socialKnowledge?.evidence.reviewStatus === 'reviewed' ? socialKnowledge.swimmingZone || '' : '';
                        const zoneLabel = getSwimmingZoneLabel(zoneRaw, isEn) || (isEn ? 'Not verified' : '水层待核验');
                        const zoneIcon = /top|上/i.test(zoneRaw) ? '⤒' : /bottom|底/i.test(zoneRaw) ? '⤓' : '⇥';
                        return (
                          <span className="inline-flex items-center gap-1 rounded-full border border-sky-200/90 bg-sky-50/90 px-2.5 py-0.5 text-[11px] font-bold text-sky-950 shadow-2xs">
                            <span>💧</span>
                            <span>{waterLabel}</span>
                            <span className="text-sky-300">·</span>
                            <span>{zoneIcon} {zoneLabel}</span>
                          </span>
                        );
                      })()}

                      {/* 4. 食物食性 (Diet & Feeding Pill) */}
                      {(() => {
                        const dietRaw = (fish.feedingProfile?.dietType || fish.feedingProfile?.feedingType || fish.diet || '').toLowerCase();
                        const isCarnivore = /肉|活饵|predat|carniv/i.test(dietRaw);
                        const isHerbivore = /草|藻|algae|herbiv/i.test(dietRaw);
                        const dietIcon = isCarnivore ? '🥩' : isHerbivore ? '🌿' : '🌾';
                        const dietLabel = carePresentation?.sourceStatus === 'verified'
                          ? (isCarnivore ? (isEn ? 'Carnivore' : '肉食') : isHerbivore ? (isEn ? 'Herbivore' : '草食') : (isEn ? 'Omnivore' : '杂食'))
                          : (isEn ? 'Diet unverified' : '食性待核验');
                        return (
                          <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold shadow-2xs ${
                            isCarnivore
                              ? 'border-rose-200/90 bg-rose-50/90 text-rose-950'
                              : isHerbivore
                                ? 'border-lime-200/90 bg-lime-50/90 text-lime-950'
                                : 'border-amber-200/90 bg-amber-50/90 text-amber-950'
                          }`}>
                            <span>{dietIcon}</span>
                            <span>{dietLabel}</span>
                          </span>
                        );
                      })()}

                      {/* 5. 分类科属 (Taxonomy Category) */}
                      <span className="inline-flex items-center gap-1 rounded-full border border-slate-200/80 bg-slate-50/90 px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
                        <span>🏷️</span>
                        <span>{selectedTaxonomy ? selectedTaxonomy.variety : (fish.category || '观赏生物')}</span>
                      </span>
                    </div>

                    {/* Species Titles (Unified Museum Serif) */}
                    <DialogTitle className="mt-2.5 font-serif text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                      {fish.name}
                    </DialogTitle>
                    <DialogDescription className="mt-1 font-serif italic text-xs sm:text-sm text-slate-500">
                      {fish.scientificName}
                    </DialogDescription>

                    {/* Variant Phenotype Selector Pills - 单页平滑无缝替换 */}
                    {speciesGroupVariants.length > 1 && (
                      <div className="mt-3.5 flex flex-col items-center gap-1.5 pt-3 border-t border-slate-200/70">
                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          <span>{isEn ? 'Variants / Color Morph' : '品系 / 变种选择'}</span>
                          <span className="text-[10px] font-mono text-slate-400">({speciesGroupVariants.length})</span>
                        </div>
                        <div className="flex items-center justify-center gap-1.5 w-full">
                          <button
                            type="button"
                            onClick={() => selectAdjacentSpecies(-1)}
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 hover:border-slate-400 hover:text-slate-900 shadow-2xs transition-all cursor-pointer"
                            aria-label={isEn ? 'Previous variant' : '上一个品系'}
                          >
                            <ChevronLeft className="h-3.5 w-3.5" />
                          </button>
                          <div className="flex flex-wrap items-center justify-center gap-1.5">
                            {speciesGroupVariants.map(variant => {
                              const isSelected = variant.id === fish.id;
                              const label = speciesGroup ? getVariantLabel(variant, speciesGroup) : variant.name;
                              return (
                                <button
                                  key={variant.id}
                                  type="button"
                                  onClick={() => handleSelectVariant(variant)}
                                  className={`rounded-full px-3 py-1 text-xs font-bold transition-all cursor-pointer ${
                                    isSelected
                                      ? 'bg-[#1E3F4B] text-white shadow-xs scale-[1.02]'
                                      : 'border border-slate-200/90 bg-white text-slate-700 hover:bg-slate-50 hover:text-[#1E3F4B]'
                                  }`}
                                >
                                  {label}
                                </button>
                              );
                            })}
                          </div>
                          <button
                            type="button"
                            onClick={() => selectAdjacentSpecies(1)}
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 hover:border-slate-400 hover:text-slate-900 shadow-2xs transition-all cursor-pointer"
                            aria-label={isEn ? 'Next variant' : '下一个品系'}
                          >
                            <ChevronRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </section>

                  {/* Tab Segmented Control */}
                  <div className="flex rounded-xl border border-[#E5E1D5] bg-[#F6F4ED] p-1 shadow-2xs">
                    <button
                      type="button"
                      onClick={() => setActiveTab('params')}
                      className={`flex-1 rounded-lg py-2 text-center text-xs sm:text-sm font-bold transition-all ${
                        activeTab === 'params'
                          ? 'bg-white text-[#141512] shadow-xs'
                          : 'text-[#7A786F] hover:text-[#141512]'
                      }`}
                    >
                      01 新手先看
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('habitat')}
                      className={`flex-1 rounded-lg py-2 text-center text-xs sm:text-sm font-bold transition-all ${
                        activeTab === 'habitat'
                          ? 'bg-white text-[#141512] shadow-xs'
                          : 'text-[#7A786F] hover:text-[#141512]'
                      }`}
                    >
                      02 习性与空间
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('compatibility')}
                      className={`flex-1 rounded-lg py-2 text-center text-xs sm:text-sm font-bold transition-all ${
                        activeTab === 'compatibility'
                          ? 'bg-white text-[#141512] shadow-xs'
                          : 'text-[#7A786F] hover:text-[#141512]'
                      }`}
                    >
                      03 混养判断
                    </button>
                  </div>

                  {/* TAB 1: 01 生态参数 (Continuous Visual Bars + Feeding) */}
                  {activeTab === 'params' && (
                    <div className="space-y-3">
                      {beginnerSummary && (
                        <section data-species-beginner-summary className="rounded-xl bg-white px-4 py-4 shadow-xs">
                          <h3 className="text-base font-bold text-slate-900">养之前，先看这 4 件事</h3>
                          <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3">
                            {beginnerSummary.facts.map(fact => (
                              <div key={fact.label} className="min-w-0">
                                <dt className="text-xs text-slate-500">{fact.label}</dt>
                                <dd className={`mt-1 text-sm font-semibold leading-snug ${fact.verified ? 'text-slate-900' : 'text-amber-800'}`}>
                                  {fact.value}
                                </dd>
                              </div>
                            ))}
                          </dl>
                          <p className="mt-3 text-xs leading-relaxed text-slate-600">{beginnerSummary.mixingLine}</p>
                          <p className="mt-1.5 text-xs text-slate-500">{beginnerSummary.footnote}</p>
                        </section>
                      )}
                      <details data-species-advanced-details className="rounded-xl bg-white/80 px-4 pb-3 pt-2">
                        <summary className="cursor-pointer py-2 text-sm font-semibold text-slate-800">查看专业水质参数、投喂细节与原始参考值</summary>
                        <p className="mb-3 text-xs leading-relaxed text-slate-500">以下含尚未逐项复核的图鉴基础字段，不代表已经确认的物种专属标准。请优先以已核验资料为准。</p>
                        <div className="space-y-3">
                      {/* 1. Temperature Bar */}
                      {(() => {
                        const parsed = parseRange(fish.waterTemperature);
                        const tMin = parsed?.min ?? 22;
                        const tMax = parsed?.max ?? 28;
                        const leftPct = Math.max(0, Math.min(100, ((tMin - 18) / (34 - 18)) * 100));
                        const widthPct = Math.max(8, Math.min(100 - leftPct, ((tMax - tMin) / (34 - 18)) * 100));
                        return (
                          <div className="rounded-xl border border-[#E5E1D5] bg-white p-4 shadow-xs">
                            <div className="flex items-baseline justify-between">
                              <span className="text-xs font-bold text-[#5C5B52] flex items-center gap-1.5">
                                <span>🌡️</span>
                                <span>适宜水温区间</span>
                              </span>
                              <span className="font-mono text-base sm:text-lg font-bold text-[#141512]">
                                {tMin} – {tMax} <span className="text-xs font-normal text-[#8C8A80]">℃</span>
                              </span>
                            </div>
                            {/* Visual Continuous Range Slider */}
                            <div className="mt-3 relative h-3 rounded-full bg-[#EAE7DC]/70 overflow-hidden">
                              <div
                                className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-sky-400 via-amber-400 to-rose-500 shadow-xs"
                                style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                              />
                            </div>
                            <div className="mt-1.5 flex justify-between font-mono text-[10px] text-[#8C8A80]">
                              <span>18℃ 低温</span>
                              <span className="text-[#5C5B52] font-sans font-medium">最佳生长温区</span>
                              <span>34℃ 高温</span>
                            </div>
                          </div>
                        );
                      })()}

                      {/* 2. pH Bar */}
                      {(() => {
                        const parsed = parseRange(fish.phLevel);
                        const pMin = parsed?.min ?? 6.5;
                        const pMax = parsed?.max ?? 7.5;
                        const leftPct = Math.max(0, Math.min(100, ((pMin - 4.0) / (9.0 - 4.0)) * 100));
                        const widthPct = Math.max(8, Math.min(100 - leftPct, ((pMax - pMin) / (9.0 - 4.0)) * 100));
                        return (
                          <div className="rounded-xl border border-[#E5E1D5] bg-white p-4 shadow-xs">
                            <div className="flex items-baseline justify-between">
                              <span className="text-xs font-bold text-[#5C5B52] flex items-center gap-1.5">
                                <span>💧</span>
                                <span>酸碱度平衡 (pH)</span>
                              </span>
                              <span className="font-mono text-base sm:text-lg font-bold text-[#141512]">
                                {pMin} – {pMax} <span className="text-xs font-normal text-[#8C8A80]">{pMax < 7 ? '弱酸' : pMin > 7 ? '弱碱' : '中性微酸'}</span>
                              </span>
                            </div>
                            {/* Visual Continuous Range Slider */}
                            <div className="mt-3 relative h-3 rounded-full bg-[#EAE7DC]/70 overflow-hidden">
                              <div
                                className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-amber-400 via-emerald-400 to-teal-500 shadow-xs"
                                style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                              />
                            </div>
                            <div className="mt-1.5 flex justify-between font-mono text-[10px] text-[#8C8A80]">
                              <span>pH 4.0</span>
                              <span className="text-[#5C5B52] font-sans font-medium">常规原生水系</span>
                              <span>pH 9.0</span>
                            </div>
                          </div>
                        );
                      })()}

                      {/* 3. Tank Size & Care Difficulty 2-Column Grid */}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="rounded-xl border border-slate-200/90 bg-white p-3.5 shadow-2xs">
                          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400 block">建议水体规格</span>
                          <div className="mt-1 font-sans text-lg font-bold text-slate-900">
                            {getTankSizeRequirementLabel(fish, isEn)}
                          </div>
                          <p className="mt-0.5 text-[10px] text-slate-500">
                            {getMinimumTankLiters(fish) ? `最小容积 ≥${getMinimumTankLiters(fish)}L` : '满足基础游动空间'}
                          </p>
                        </div>
                        <div className={`rounded-xl border p-3.5 shadow-2xs ${
                          fish.difficulty === 'Easy'
                            ? 'border-emerald-200/90 bg-emerald-50/40'
                            : fish.difficulty === 'Medium'
                              ? 'border-amber-200/90 bg-amber-50/40'
                              : 'border-rose-200/90 bg-rose-50/40'
                        }`}>
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400 block">饲养难度评级</span>
                            <span className={`text-[10px] font-mono font-bold px-1.5 py-0.2 rounded ${
                              fish.difficulty === 'Easy' ? 'bg-emerald-100 text-emerald-800' : fish.difficulty === 'Medium' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                            }`}>
                              {fish.difficulty === 'Easy' ? '●○○' : fish.difficulty === 'Medium' ? '●●○' : '●●●'}
                            </span>
                          </div>
                          <div className={`mt-1 font-sans text-base sm:text-lg font-bold ${
                            fish.difficulty === 'Easy' ? 'text-emerald-950' : fish.difficulty === 'Medium' ? 'text-amber-950' : 'text-rose-950'
                          }`}>
                            {fish.difficulty === 'Easy' ? '基础难度：简单' : fish.difficulty === 'Medium' ? '基础难度：中等' : '基础难度：较高'}
                          </div>
                          <p className="mt-0.5 text-[10px] text-slate-500">
                            图鉴难度标签仅供参考，不等于物种专属资料已经核验。
                          </p>
                        </div>
                      </div>

                      {/* 4. Feeding & Nutrition Bento Board (食物与投喂管理) */}
                      {(() => {
                        const dietRaw = (fish.feedingProfile?.dietType || fish.feedingProfile?.feedingType || fish.diet || '').toLowerCase();
                        const isCarnivore = /肉|活饵|predat|carniv/i.test(dietRaw);
                        const isHerbivore = /草|藻|algae|herbiv/i.test(dietRaw);
                        const dietBadgeLabel = carePresentation?.sourceStatus === 'verified'
                          ? (isCarnivore ? '🥩 肉食参考' : isHerbivore ? '🌿 草食参考' : '🌾 杂食参考')
                          : '物种食谱待核验';
                        const zoneRaw = socialKnowledge?.evidence.reviewStatus === 'reviewed' ? socialKnowledge.swimmingZone || '' : '';
                        const zoneLabel = getSwimmingZoneLabel(zoneRaw, isEn) || '中层水域';
                        const layerFeedingHabit = /bottom|底/i.test(zoneRaw)
                          ? '⤓ 沉底摄食 (沉降微粒/贴片底栖粮)'
                          : /top|上/i.test(zoneRaw)
                            ? '⤒ 水面吸食 (浮性薄片/水面活饵)'
                            : '⇥ 中层截食 (慢沉微粒/悬浮薄片)';

                        const foodDesc = carePresentation?.sourceStatus === 'verified'
                          ? (carePresentation.feedingItems.find(item => item.label === '推荐食物')?.value || '来源未核实具体食物')
                          : '物种专属食谱尚未核验，不能用通用食物推荐代替。';

                        return (
                          <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-xs" data-species-feeding-summary>
                            {/* Card Header with Category Pill */}
                            <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-slate-100 pb-2.5">
                              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                                <span>🍱</span>
                                <span>DIET & NUTRITION // 食物与投喂管理</span>
                              </span>
                              <span className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-bold border ${
                                isCarnivore
                                  ? 'bg-rose-50 text-rose-800 border-rose-200/80'
                                  : isHerbivore
                                    ? 'bg-lime-50 text-lime-800 border-lime-200/80'
                                    : 'bg-emerald-50 text-emerald-800 border-emerald-200/80'
                              }`}>
                                {dietBadgeLabel}
                              </span>
                            </div>

                            {/* Food Recommendation Main Text */}
                            <div className="mt-2.5 rounded-lg bg-slate-50/80 border border-slate-100 p-2.5">
                              <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wide block mb-1">推荐饵料谱系</span>
                              <p className="text-xs font-bold text-slate-800 leading-snug">
                                {foodDesc}
                              </p>
                              <p className="mt-2 text-[11px] text-slate-500">{carePresentation?.sourceStatus === 'verified' ? '食物信息来自已核验资料，仍需按体型与摄食表现判断。' : '此前通用主粮、加餐和天然辅食列表不代表本物种安全可吃。'}</p>
                            </div>

                            {/* 3-Dimension Feeding Dynamics Grid */}
                            <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                              <div className="rounded-lg border border-slate-200/80 bg-slate-50/50 p-2.5">
                                <span className="block font-mono text-[9px] font-bold uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1">
                                  <span>🕒</span> 投喂频率
                                </span>
                                <strong className="text-xs font-bold text-slate-800 block">
                                  {carePresentation?.sourceStatus === 'verified' ? (fish.feedingProfile?.feedingFrequency || '具体频率需核实') : '物种专属频率待核验'}
                                </strong>
                                <span className="text-[9px] text-slate-500 mt-0.5 block">参考已核验的投喂资料，不统一规定时间</span>
                              </div>

                              <div className="rounded-lg border border-slate-200/80 bg-slate-50/50 p-2.5">
                                <span className="block font-mono text-[9px] font-bold uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1">
                                  <span>⏱️</span> 黄金份量
                                </span>
                                <strong className="text-xs font-bold text-slate-800 block">
                                  {carePresentation?.sourceStatus === 'verified' ? (fish.feedingProfile?.portionRule || '具体份量需核实') : '物种专属份量待核验'}
                                </strong>
                                <span className="text-[9px] text-slate-500 mt-0.5 block">不以统一进食时长代替物种份量要求</span>
                              </div>

                              <div className="rounded-lg border border-slate-200/80 bg-slate-50/50 p-2.5 sm:col-span-1">
                                <span className="block font-mono text-[9px] font-bold uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1">
                                  <span>🌊</span> 水层就餐习惯
                                </span>
                                <strong className="text-xs font-bold text-slate-800 block truncate">
                                  {layerFeedingHabit}
                                </strong>
                                <span className="text-[9px] text-slate-500 mt-0.5 block">{zoneLabel}活动区域</span>
                              </div>
                            </div>

                            {/* Warning / Caution Red Line */}
                            <div className="mt-2.5 rounded-lg border border-rose-100 bg-rose-50/60 p-2.5 text-[11px] text-rose-900 flex items-start gap-2">
                              <span className="shrink-0 text-sm mt-0.5">⚠️</span>
                              <div className="leading-relaxed">
                                <strong className="font-bold">喂养避坑与水质红线：</strong>
                                <span>{carePresentation?.sourceStatus === 'verified' ? (fish.feedingProfile?.avoidFoods || '暂无已核验的特别禁忌') : '该物种的专属喂养禁忌仍待核验，不能套用通用绝对规则。'}</span>
                              </div>
                            </div>
                          </div>
                        );
                      })()}
                        </div>
                      </details>
                    </div>
                  )}

                  {/* TAB 2: 02 习性造景 */}
                  {activeTab === 'habitat' && (
                    <div className="space-y-3">
                      {/* Swimming & Space Dynamics */}
                      <div className="rounded-xl border border-[#E5E1D5] bg-white p-4 shadow-xs">
                        <h4 className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#7A786F] mb-3">
                          SPACE & SWIMMING // 成体与游动空间
                        </h4>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                          <div className="rounded-lg border border-[#EAE7DC] bg-[#FAF8F2] p-2.5">
                            <span className="block font-mono text-[9px] uppercase tracking-wider text-[#8C8A80]">成体体长</span>
                            <strong className="text-sm text-[#141512]">
                              {spaceKnowledge?.adultLengthCm?.max
                                ? `${spaceKnowledge.adultLengthCm.min ? `${spaceKnowledge.adultLengthCm.min} - ` : ''}${spaceKnowledge.adultLengthCm.max} cm`
                                : '体长待核验'}
                            </strong>
                          </div>
                          <div className="rounded-lg border border-[#EAE7DC] bg-[#FAF8F2] p-2.5">
                            <span className="block font-mono text-[9px] uppercase tracking-wider text-[#8C8A80]">活动水层</span>
                            <strong className="text-sm text-[#141512]">{getSwimmingZoneLabel(socialKnowledge?.swimmingZone, isEn) || '活动水层待核验'}</strong>
                          </div>
                          <div className="rounded-lg border border-[#EAE7DC] bg-[#FAF8F2] p-2.5 col-span-2 sm:col-span-1">
                            <span className="block font-mono text-[9px] uppercase tracking-wider text-[#8C8A80]">推荐群养</span>
                            <strong className="text-sm text-[#141512]">{getRecommendedGroupLabel(socialKnowledge?.recommendedGroupSize, isEn) || '群养数量待核验'}</strong>
                          </div>
                        </div>
                        {spaceKnowledge?.spaceNotes && spaceKnowledge.spaceNotes.length > 0 && (
                          <p className="mt-3 text-xs leading-relaxed text-[#5C5B52] bg-[#FAF8F2] rounded-lg p-2.5 border border-[#EAE7DC]">
                            {spaceKnowledge.spaceNotes.join('；')}
                          </p>
                        )}
                      </div>

                      {/* Aquascaping & Shelter */}
                      <div className="rounded-xl border border-[#E5E1D5] bg-white p-4 shadow-xs">
                        <h4 className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#7A786F] mb-2">
                          AQUASCAPING & SHELTER // 造景与遮蔽环境
                        </h4>
                        <p className="text-xs text-[#5C5B52] leading-relaxed">
                          {effectiveHousing?.label ? `推荐搭配：${effectiveHousing.label}。` : ''}
                          {effectiveHousing?.label ? '具体布置需结合已核验的空间与躲藏要求。' : '该物种的专属造景与躲藏需求尚无核验结论。'}
                        </p>
                      </div>

                      {/* Reproduction Guidance */}
                      {reproductionKnowledge && (
                        <div className="rounded-xl border border-[#E5E1D5] bg-white p-4 shadow-xs">
                          <h4 className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#7A786F] mb-2">
                            REPRODUCTION // 繁殖与幼鱼
                          </h4>
                          <p className="text-xs text-[#5C5B52] leading-relaxed">
                            <strong className="text-[#141512]">{reproductionKnowledge.plainLanguageLabel}</strong> · {reproductionKnowledge.summary}
                          </p>
                          {reproductionKnowledge.fryCare?.length ? (
                            <p className="mt-1.5 text-xs text-[#5C5B52]"><strong className="text-[#7A786F]">幼鱼照料：</strong>{reproductionKnowledge.fryCare.join('；')}</p>
                          ) : null}
                        </div>
                      )}

                      {/* Reviewed Sources */}
                      {hasAnyReviewedKnowledgeSource && (
                        <div className="rounded-xl border border-[#E5E1D5] bg-white p-4 shadow-xs">
                          <h4 className="font-mono text-[9px] font-bold uppercase tracking-wider text-[#8C8A80] mb-2">
                            REVIEWED SOURCES // 已审核知识来源
                          </h4>
                          <div className="flex flex-wrap gap-1.5">
                            {[...environmentSources, ...spaceSources, ...socialSources].slice(0, 4).map(src => (
                              <a
                                key={src.id}
                                href={src.url}
                                target="_blank"
                                rel="noreferrer"
                                className="rounded-full border border-[#DCD8CD] bg-[#FAF8F2] px-2.5 py-0.5 font-mono text-[10px] text-[#5C5B52] hover:border-[#1F201D] hover:text-[#1F201D] transition-colors"
                              >
                                {src.publisher}
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* TAB 3: 03 混养图谱 */}
                  {activeTab === 'compatibility' && (
                    <div className="space-y-3">
                      {/* Fit Assessment Card */}
                      <div
                        data-visual-result-status={mapFitStatus(displayFit.status)}
                        className={`rounded-xl border p-4 shadow-xs ${
                          displayFit.status === 'suitable' || displayFit.status === 'alreadyInTank'
                            ? 'border-emerald-300 bg-emerald-50/70'
                            : displayFit.status === 'unsuitable' || displayFit.status === 'conflictRisk'
                              ? 'border-rose-300 bg-rose-50/70'
                              : 'border-amber-300 bg-amber-50/70'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white shadow-2xs">
                            {displayFit.status === 'suitable' || displayFit.status === 'alreadyInTank' ? (
                              <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                            ) : displayFit.status === 'unsuitable' || displayFit.status === 'conflictRisk' ? (
                              <AlertTriangle className="h-4 w-4 text-rose-700" />
                            ) : (
                              <Info className="h-4 w-4 text-amber-700" />
                            )}
                          </span>
                          <div className="min-w-0 flex-1">
                            <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-slate-400 block">
                              {aquariumContext ? 'ECOLOGICAL FIT // 适合我的鱼缸吗？' : 'TANK NOT SELECTED // 尚未选择鱼缸'}
                            </span>
                            <h4 className="mt-0.5 font-sans text-base font-bold text-slate-900">
                              {displayFit.title}
                            </h4>
                            <p className="mt-1 text-xs leading-relaxed text-[#5C5B52]">
                              {aquariumContext ? displayFit.conclusion : t('encyclopedia.conclusionNoTank')}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Verdict Reasons */}
                      {verdictReasons.length > 0 && (
                        <div className="rounded-xl border border-[#E5E1D5] bg-white p-4 shadow-xs">
                          <h4 className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#7A786F] mb-2.5">
                            CRITICAL REASONS // 判定依据
                          </h4>
                          <div className="space-y-1.5">
                            {verdictReasons.map(reason => (
                              <div
                                key={`${reason.label}-${reason.text}`}
                                className="flex items-start gap-2 rounded-lg border border-[#F0ECE1] bg-[#FAF8F2] p-2.5 text-xs text-[#5C5B52]"
                              >
                                <span
                                  className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                                    reason.status === 'danger'
                                      ? 'bg-rose-600'
                                      : reason.status === 'warning'
                                        ? 'bg-amber-500'
                                        : reason.status === 'ok'
                                          ? 'bg-emerald-600'
                                          : 'bg-slate-400'
                                  }`}
                                />
                                <div>
                                  <strong className="text-[#141512]">{reason.label}</strong> · {reason.text}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Calculator Quick Jump */}
                      <div className="rounded-xl border border-[#E5E1D5] bg-white p-4 shadow-xs flex items-center justify-between gap-3">
                        <div>
                          <h4 className="font-bold text-xs text-[#141512]">想要验算更复杂的鱼缸混养？</h4>
                          <p className="text-[11px] text-[#8C8A80] mt-0.5">前往混养计算器，自由模拟双物种或多群落真实相克模型。</p>
                        </div>
                        <button
                          type="button"
                          onClick={handleOpenCalculator}
                          className="shrink-0 rounded-lg bg-[#FAF8F2] border border-[#DCD8CD] px-3 py-2 text-xs font-bold text-[#1F201D] hover:bg-black/5 transition-colors flex items-center gap-1.5"
                        >
                          <ArrowLeftRight className="h-3.5 w-3.5" />
                          <span>启动验算</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Feedback Message if any */}
                  {(detailFeedback || inlineFeedback) && (
                    <div className="rounded-lg border border-emerald-700/30 bg-emerald-50/80 px-3 py-2 font-mono text-[11px] font-bold text-emerald-950">
                      {detailFeedback || inlineFeedback}
                      {detailFeedback && onGoCalculator && (
                        <button
                          type="button"
                          className="ml-2 rounded-xs border border-[#1F201D] bg-white px-2 py-0.5 font-mono text-[10px] font-bold text-[#1F201D] hover:bg-black/5"
                          onClick={onGoCalculator}
                        >
                          {t('encyclopedia.goToCalcBtn')}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* 3. Distinct Bottom Action Bar (Modern iOS Bento Capsule Hierarchy) */}
              <div className="modalFooter shrink-0 border-t border-slate-200/80 bg-white/95 px-3.5 pb-[calc(12px+env(safe-area-inset-bottom))] pt-2.5 backdrop-blur-md">
                <div className="flex items-center gap-2 max-w-3xl mx-auto">
                  {/* Level 1: Wishlist Heart Icon Action */}
                  <button
                    type="button"
                    onClick={() => onToggleWishlist(fish.id)}
                    aria-pressed={inWishlist}
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition-colors ${
                      inWishlist
                        ? 'bg-rose-50 text-rose-600 ring-1 ring-rose-200'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
                    }`}
                    title={inWishlist ? t('encyclopedia.inWishlistBtn') : t('encyclopedia.addToWishlistBtn')}
                  >
                    <Heart className={`h-5 w-5 ${inWishlist ? 'fill-current' : ''}`} />
                  </button>

                  {/* Level 2: Secondary Action (+ 混养测算) */}
                  <button
                    type="button"
                    onClick={handleOpenCalculator}
                    className="flex h-11 items-center justify-center gap-1.5 rounded-2xl bg-slate-100 px-3.5 text-xs font-extrabold text-slate-800 hover:bg-slate-200/80 transition-colors shrink-0 cursor-pointer"
                  >
                    <ArrowLeftRight className="h-3.5 w-3.5 text-slate-700" />
                    <span>+ {isEn ? 'Compat Test' : '混养测算'}</span>
                  </button>

                  {/* Level 2.5: Memorial / Record Death Action (标记死亡/生命纪念) */}
                  <button
                    type="button"
                    onClick={() => {
                      setIsDeathFormOpen(true);
                      setDeathDate(getLocalDateValue());
                      setDeathCauseCodes([]);
                      setDeathReason('');
                      setDeathError('');
                    }}
                    className="flex h-11 items-center justify-center gap-1 rounded-2xl border border-stone-200/90 bg-stone-50 px-2.5 sm:px-3 text-xs font-bold text-stone-700 hover:bg-stone-100 hover:text-stone-900 transition-colors shrink-0 cursor-pointer"
                    title={isEn ? 'Record memorial / Mark deceased' : '登记离世 · 生命纪念'}
                  >
                    <span>🕯️</span>
                    <span className="hidden sm:inline">{isEn ? 'Memorial' : '离世登记'}</span>
                  </button>

                  {/* Level 3: Primary Strong Action Button */}
                  <Button
                    data-action-id={(displayFit.status === 'unsuitable' || displayFit.status === 'conflictRisk' || displayFit.status === 'caution') ? 'species.view-tank-risk' : 'species.primary-action'}
                    className="h-11 flex-1 rounded-2xl bg-[#1E3F4B] px-4 text-xs sm:text-sm font-extrabold tracking-wide text-white hover:bg-[#2A5B6C] transition-colors shadow-xs"
                    onClick={handleMainAction}
                  >
                    {mainActionLabel}
                  </Button>
                </div>
              </div>

              {isDeathFormOpen && (
                <div className="absolute inset-0 z-[180] flex flex-col overflow-y-auto bg-[#f7faf8]" aria-labelledby="death-record-title">
                  <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur min-[760px]:px-6">
                    <button type="button" disabled={isRecordingDeath} onClick={() => setIsDeathFormOpen(false)} className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-black text-emerald-800 hover:bg-emerald-50 disabled:opacity-50"><ChevronLeft className="h-4 w-4" />{isEn ? 'Back' : '返回详情'}</button>
                    <span className="text-xs font-black text-ink/40">{isEn ? 'Memorial record' : '生命纪念'}</span>
                  </div>
                  <div className="mx-auto w-full max-w-[640px] flex-1 p-4 min-[760px]:p-6">
                    <h3 id="death-record-title" className="text-[18px] font-black text-ink">{t('encyclopedia.recordMemorialTitle')}</h3>
                    <p className="mt-1 text-[12px] font-medium leading-relaxed text-ink/58">{t('encyclopedia.memorialSubtitle')}</p>
                    <div className="mt-5 grid gap-5 rounded-[22px] border border-slate-200 bg-white p-4 shadow-sm">
                      <QuickDatePicker value={deathDate} onChange={setDeathDate} disabled={isRecordingDeath} isEn={isEn} />
                      <MemorialCauseSelector value={deathCauseCodes} onChange={(value) => { setDeathCauseCodes(value); setDeathError(''); }} disabled={isRecordingDeath} isEn={isEn} />
                      {(deathCauseCodes.includes('other') || Boolean(deathReason)) && <label className="grid gap-2 text-[12px] font-black text-ink" htmlFor="death-reason">{isEn ? 'Custom note' : '补充自定义原因'}<textarea ref={deathReasonRef} id="death-reason" value={deathReason} onChange={event => setDeathReason(event.target.value)} disabled={isRecordingDeath} rows={3} placeholder={isEn ? 'Use your own words when none of the options fit' : '没有合适选项时，用自己的话补充'} className="w-full resize-y rounded-[14px] border border-border bg-white p-3 text-[14px] font-medium leading-relaxed text-ink outline-none focus:border-accent" /></label>}
                      {deathBatches.length > 1 && <fieldset className="grid gap-2"><legend className="text-[12px] font-black text-ink">{t('livestock.memorialBatch')}</legend><div className="grid gap-2 sm:grid-cols-2">{deathBatches.map((batch, index) => { const selected = (deathBatchId || deathBatches[0]?.id) === batch.id; return <button type="button" key={batch.id} aria-pressed={selected} disabled={isRecordingDeath} onClick={() => setDeathBatchId(batch.id)} className={`min-h-11 rounded-2xl border px-3 text-left text-xs font-black ${selected ? 'border-emerald-700 bg-emerald-50 text-emerald-800' : 'border-slate-200 bg-white text-ink/60'}`}>{t('livestock.groupOption', { index: index + 1, count: batch.quantity })}</button>; })}</div></fieldset>}
                    </div>
                    {deathError && <p className="mt-2 rounded-[12px] bg-red-50 px-3 py-2 text-[12px] font-bold text-red-700" role="alert">{deathError}</p>}
                    <div className="sticky bottom-3 mt-5 grid grid-cols-2 gap-2 rounded-[18px] border border-white/80 bg-white/95 p-2 shadow-[0_12px_32px_rgba(15,23,42,0.12)]">
                      <Button variant="outline" className="h-11 rounded-full border-border text-sm font-black" disabled={isRecordingDeath} onClick={() => setIsDeathFormOpen(false)}>{t('encyclopedia.btnCancel')}</Button>
                      <Button className="h-11 rounded-full bg-ink text-sm font-black text-white hover:bg-ink/90" disabled={isRecordingDeath || memorialSubmissionUncertain} onClick={handleRecordDeath}>{isRecordingDeath ? (isEn ? 'Saving…' : '保存中…') : (isEn ? 'Save memorial' : '保存生命纪念')}</Button>
                    </div>
                  </div>
                </div>
              )}

                    </div>
          )}
        </AdaptiveDetailContent>
      </Dialog>

      {isPreviewOpen && (
        <Suspense fallback={null}>
          <ImagePreviewModal images={previewImages} index={previewIndex} open onClose={() => setIsPreviewOpen(false)} onIndexChange={setPreviewIndex} />
        </Suspense>
      )}
    </>
  );
}
