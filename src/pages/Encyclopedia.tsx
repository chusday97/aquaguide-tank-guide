import { lazy, Suspense, useState, useEffect, useMemo, useRef } from 'react';
import posthog from 'posthog-js';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { createPortal } from 'react-dom';
import { Fish, Aquarium } from '../types';
import { runtimeFishData as fishData, runtimeCareTopicsData as careTopicsData } from '../data/runtimeContentCatalog';
import { encyclopediaService } from '../modules/encyclopedia/encyclopedia.service';
import {
  getCareTaxonomyPath,
  getLifeType,
  getSecondaryCategory,
  getSpeciesFilterTags,
  getSpeciesFunctionTags,
  getSpeciesRoleLabel as getSpeciesRole,
  getToolFunctions,
  isSaltwaterSpecies,
} from '../modules/species/species.service';
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogTrigger, DialogHeader, DialogFooter } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, X, Heart, HeartOff, Skull, CheckCircle2, Plus, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, SlidersHorizontal, AlertTriangle, Info, MoreHorizontal, BookOpen, Sparkles, ArrowUpDown, Scale, Check, ArrowLeftRight, Settings, ArrowLeft } from 'lucide-react';
import { CompatibilityRiskCalculator } from '../components/CompatibilityRiskCalculator';
import { VisualCompatibilityModal } from '../components/compatibility/VisualCompatibilityModal';
import { VisualResultMini } from '../components/visual-results/VisualResultCard';
import type { VisualResultSubject } from '../components/visual-results/visual-result.types';
import type { PreviewImage } from '../components/common/ImagePreviewModal';
import { SpeciesDetailDialog } from '../components/SpeciesDetailDialog';
import { AdaptiveDetailContent } from '../components/common/AdaptiveDetailContent';
import { ResilientImage } from '../components/common/ResilientImage';
import { StandardSubpageHeader } from '../components/common/StandardSubpageHeader';
import { getSpeciesDisplayImage, getSpeciesImageClass, getSpeciesImageSurfaceClass, getSpeciesVisualSources } from '../lib/speciesVisual';
import {
  evaluateSpeciesForAquarium,
  getCurrentLivestockForAquarium,
  type SpeciesFitEvaluation,
} from '../lib/speciesFitEngine';
import {
  evaluateTankCompatibility,
  evaluateSpeciesCombination,
  getTankCompatibilityAddPolicy,
  getTankCompatibilityStatusLabel,
  type TankCompatibilityResult,
} from '../services/compatibility/compatibility.service';

import {
  reviewSpeciesAdditions,
} from '../services/aquarium/species-addition.service';
import { recordExistingLivestock } from '../services/aquarium/livestock-recording.service';
import { getCurrentAquaGuideRepository } from '../services/repository/repository-provider';
import { subscribeToFavorites } from '../services/favorites/favorites.service';
import { loadCurrentFavorites } from '../services/collection/collection.service';
import {
  buildAtlasDisplayItems,
  deriveSpeciesGroups,
  distinctDisplaySpecies,
  findGroupForSpecies,
  getGroupSourceSpeciesIds,
  getVariantLabel,
  speciesMatchesKeyword,
  type SpeciesGroup,
} from '../lib/speciesGrouping';
import { useWorkspaceNavigation } from '../components/layout/WorkspaceNavigationProvider';
import { getCompatibilitySelection, setCompatibilitySelection } from '../services/compatibility/compatibility-selection.service';
import { trackSessionEvent } from '../services/analytics/session-events.service';
import { recordSpeciesMemorial } from '../services/collection/memorial.service';
import type { WorkspaceNavigationContext } from '../types/navigation';
import { Encyclopedia80Drawers } from '../components/encyclopedia/Encyclopedia80Drawers';
import { englishTranslations } from '../i18n/localizeData';
import { autoTranslations } from '../i18n/localizeDataAuto';
import { SearchAutocomplete } from '../components/search/SearchAutocomplete';
import {
  getSearchSuggestions,
  type SearchSuggestion,
} from '../services/search/search-suggestions.service';
import { taskRoutes } from '../services/navigation/task-routes';
import { requireCompatibilityTargetTank } from '../services/compatibility/compatibility-target-tank.service';
import { getCompatibilityTankSettingsPanel } from '../services/compatibility/compatibility-missing-explanation.service';
import { getAquariumNavigationSnapshot } from '../services/aquarium/aquarium-navigation.service';
import { selectAquariumSnapshot } from '../services/aquarium/aquarium-selection.service';
import { SpeciesSceneAtlas } from '../components/interactive/SpeciesSceneAtlas';
import {
  INTERACTIVE_DISCOVERY_BATCH_SIZE,
  DISCOVERY_STORAGE_KEY,
  normalizeDiscoveryState,
  recommendationService,
} from '../modules/recommendation/recommendation.service';
import type { DiscoveryDeckState } from '../modules/recommendation/recommendation.schema';
import { getSpeciesHousingAuthority } from '../modules/knowledge/speciesHousingAuthority';

const ImagePreviewModal = lazy(() => import('../components/common/ImagePreviewModal').then(module => ({ default: module.ImagePreviewModal })));

const loadDiscoveryState = (): DiscoveryDeckState => {
  try {
    return normalizeDiscoveryState(JSON.parse(localStorage.getItem(DISCOVERY_STORAGE_KEY) || 'null'));
  } catch {
    return normalizeDiscoveryState();
  }
};

const saveDiscoveryState = (state: DiscoveryDeckState) => {
  localStorage.setItem(DISCOVERY_STORAGE_KEY, JSON.stringify(state));
};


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
  if (!val) return isEn ? 'Compatible' : '适合混养';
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


const getDifficultyLabelLocalized = (id: string, isEn = false): string => {
  if (!isEn) {
    const map: Record<string, string> = { Easy: '新手适宜', Medium: '进阶挑战', Hard: '骨灰级玩家' };
    return map[id] || id;
  }
  const map: Record<string, string> = { Easy: 'Beginner Friendly', Medium: 'Intermediate Challenge', Hard: 'Expert Level' };
  return map[id] || id;
};

const getTemperatureBandLocalized = (id: string, isEn = false): string => {
  if (!isEn) {
    const map: Record<string, string> = { Coldwater: '冷水', Tropical: '热带', BroadRange: '广温' };
    return map[id] || id;
  }
  const map: Record<string, string> = { Coldwater: 'Coldwater', Tropical: 'Tropical', BroadRange: 'Broad Tolerance' };
  return map[id] || id;
};

const getSizeFilterLocalized = (id: string, isEn = false): string => {
  if (!isEn) {
    const map: Record<string, string> = { Small: '小型', Medium: '中型', Large: '大型' };
    return map[id] || id;
  }
  const map: Record<string, string> = { Small: 'Small Size', Medium: 'Medium Size', Large: 'Large Size' };
  return map[id] || id;
};

const getTemperamentFilterLocalized = (id: string, isEn = false): string => {
  if (!isEn) {
    const map: Record<string, string> = { Peaceful: '温和', Territorial: '领地', Aggressive: '凶猛' };
    return map[id] || id;
  }
  const map: Record<string, string> = { Peaceful: 'Peaceful', Territorial: 'Territorial', Aggressive: 'Aggressive' };
  return map[id] || id;
};

const difficulties = [
  { id: 'Easy', label: '新手适宜' },
  { id: 'Medium', label: '进阶挑战' },
  { id: 'Hard', label: '骨灰级玩家' }
];

const temperatureBands = [
  { id: 'Coldwater', label: '冷水', hint: '低温/不用加热' },
  { id: 'Tropical', label: '热带', hint: '多数需加热' },
  { id: 'BroadRange', label: '广温', hint: '适应范围较宽' },
];

const sizeFilters = [
  { id: 'Small', label: '小型', hint: '小缸/群游' },
  { id: 'Medium', label: '中型', hint: '中等缸位' },
  { id: 'Large', label: '大型', hint: '大缸/慎混' },
];

const temperamentFilters = [
  { id: 'Peaceful', label: '温和', hint: '性格稳定' },
  { id: 'Territorial', label: '领地', hint: '注意躲避' },
  { id: 'Aggressive', label: '凶猛', hint: '高风险' },
];

const housingModes: Array<NonNullable<Fish['housingMode']>> = ['适合混养', '谨慎混养', '建议单养'];

const lifeTypes = [
  { id: 'freshwaterFish', label: '淡水鱼', hint: '草缸/冷水/热带鱼' },
  { id: 'saltwaterFish', label: '海水鱼', hint: '海缸观赏鱼' },
  { id: 'invertebrate', label: '虾螺蟹', hint: '工具生物' },
  { id: 'reptile', label: '龟 / 两栖', hint: '单养优先' },
  { id: 'coral', label: '珊瑚 / 海葵', hint: '海水无脊椎' },
  { id: 'plant', label: '水草', hint: '前景/中景/浮草' },
];

const getEncyclopediaImage = getSpeciesDisplayImage;

const getFishTemperatureTheme = (tempString: string) => {
  const match = tempString.match(/(\d+)-(\d+)/);
  if (!match) return { type: 'general', needsHeater: false, bgTheme: 'bg-orange-50', borderTheme: 'border-orange-100 hover:border-orange-300' };

  const min = parseInt(match[1]);
  const max = parseInt(match[2]);

  if (min >= 20) {
     return { type: 'tropical', needsHeater: true, bgTheme: 'bg-red-50', borderTheme: 'border-red-100 hover:border-red-300' };
  } else if (min < 20 && max > 25) {
     return { type: 'general', needsHeater: false, bgTheme: 'bg-orange-50', borderTheme: 'border-orange-100 hover:border-orange-300' };
  } else {
     return { type: 'cold', needsHeater: false, bgTheme: 'bg-blue-50', borderTheme: 'border-blue-100 hover:border-blue-300' };
  }
};

const getDifficultyBadgeClass = (difficulty: string) => {
  switch (difficulty) {
    case 'Easy':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'Medium':
      return 'bg-amber-50 text-amber-700 border-amber-200';
    case 'Hard':
      return 'bg-red-50 text-red-600 border-red-200';
    default:
      return 'bg-white text-ink border-border';
  }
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

const getMinimumTankLiters = (fish: Fish) => {
  const match = fish.tankSize.match(/(\d+)/);
  return match ? Number(match[1]) : null;
};

const getTemperamentLabel = (temperament: Fish['temperament'], isEn?: boolean) => (
  isEn
    ? (temperament === 'Peaceful' ? 'Peaceful' : temperament === 'Aggressive' ? 'Aggressive' : 'Territorial')
    : (temperament === 'Peaceful' ? '温和' : temperament === 'Aggressive' ? '凶猛' : '领地意识强')
);

const getSizeLabel = (size: Fish['size']) => (
  size === 'Small' ? '小型' : size === 'Medium' ? '中型' : '大型'
);

const getFitStatusClass = (status: 'ok' | 'warning' | 'danger' | 'info') => {
  switch (status) {
    case 'ok':
      return 'border-emerald-100 bg-emerald-50 text-emerald-700';
    case 'warning':
      return 'border-amber-100 bg-amber-50 text-amber-700';
    case 'danger':
      return 'border-red-100 bg-red-50 text-red-600';
    default:
      return 'border-sky-100 bg-sky-50 text-sky-700';
  }
};

const getFitCurrentClass = (status: 'ok' | 'warning' | 'danger' | 'info') => {
  switch (status) {
    case 'warning':
      return 'text-amber-700';
    case 'danger':
      return 'text-red-600';
    case 'info':
      return 'text-sky-700';
    default:
      return 'text-emerald-700';
  }
};

const getFitStatusLabel = (status: 'ok' | 'warning' | 'danger' | 'info') => {
  switch (status) {
    case 'ok':
      return '匹配';
    case 'warning':
      return '需调整';
    case 'danger':
      return '风险';
    default:
      return '当前可确认';
  }
};

const getSpeciesReminder = (fish: Fish) => {
  const tools = getToolFunctions(fish);
  const housing = getSpeciesHousingAuthority(fish);
  if (housing.source === 'reviewed' && housing.solitaryRequired) return '已审核行为资料建议单独规划缸位。';
  if (housing.source === 'reviewed' && housing.minimumGroupSize) return `建议按至少 ${housing.minimumGroupSize} 条/只规划群体，少量个体不等于更保守。`;
  if (housing.status === 'warning') return '加入前建议先做混养计算。';
  if (fish.name.includes('红莲灯') || fish.name.includes('灯')) return '建议成群饲养，状态更稳定。';
  if (housing.solitaryRequired) return '更适合作为单独规划的主题生物。';
  if (tools.includes('除藻') && getLifeType(fish) === 'invertebrate') return '避免含铜药剂，保持水质稳定。';
  if (fish.difficulty === 'Hard') return '对水质和环境稳定性要求较高。';
  return '';
};

const matchesFunctionFilter = (
  fish: Fish,
  functionTag: string | null,
  fitEvaluation?: SpeciesFitEvaluation,
  compatibilityEvaluation?: TankCompatibilityResult,
) => {
  if (!functionTag || functionTag === '全部') return true;
  if (functionTag === '适合当前鱼缸') {
    // A caution result can require adjustments or additional evidence.
    // Do not present it under a label that promises suitability. The
    // deterministic compatibility engine itself remains unchanged.
    return compatibilityEvaluation?.status === 'compatible';
  }
  const tags = getSpeciesFilterTags(fish);
  if (functionTag === '清洁工具') {
    return tags.functionTags.includes('清洁工具') || tags.functionTags.includes('工具生物') || tags.functionTags.includes('除藻') || tags.functionTags.includes('清残饵');
  }
  return tags.functionTags.includes(functionTag) || tags.difficultyTags.includes(functionTag) || tags.housingTags.includes(functionTag);
};

const matchesKeyword = (fish: Fish, keyword: string) => {
  const normalized = keyword.trim().toLowerCase();
  if (!normalized) return true;

  const aliases = getSpeciesAliases(fish);
  const name = fish.name.toLowerCase();
  const scientificName = fish.scientificName.toLowerCase();
  const category = fish.category.toLowerCase();
  
  const originalName = (fish as any)._originalName?.toLowerCase() || '';
  const originalCategory = (fish as any)._originalCategory?.toLowerCase() || '';

  if (normalized === '草') {
    return getLifeType(fish) === 'plant'
      || category.includes('水草')
      || category === 'plant'
      || name.includes('草')
      || originalName.includes('草')
      || aliases.some(alias => alias.includes('草'));
  }

  const tags = getSpeciesFilterTags(fish);
  return name.includes(normalized)
    || originalName.includes(normalized)
    || aliases.some(alias => alias.includes(normalized))
    || scientificName.includes(normalized)
    || category.includes(normalized)
    || originalCategory.includes(normalized)
    || tags.searchKeywords.some(keyword => keyword.includes(normalized));
};

const getSpeciesAliases = (fish: Fish) => {
  const maybeAliases = (fish as Fish & { aliases?: unknown; alias?: unknown; commonNames?: unknown }).aliases
    || (fish as Fish & { alias?: unknown }).alias
    || (fish as Fish & { commonNames?: unknown }).commonNames;
  if (Array.isArray(maybeAliases)) return maybeAliases.map(alias => String(alias).toLowerCase()).filter(Boolean);
  if (typeof maybeAliases === 'string') return maybeAliases.split(/[、,，/]/).map(alias => alias.trim().toLowerCase()).filter(Boolean);
  return [];
};

const getSearchRank = (fish: Fish, keyword: string) => {
  const normalized = keyword.trim().toLowerCase();
  if (!normalized) return 0;
  const aliases = getSpeciesAliases(fish);
  const name = fish.name.toLowerCase();
  const originalName = (fish as any)._originalName?.toLowerCase() || '';
  const scientificName = fish.scientificName.toLowerCase();
  const category = fish.category.toLowerCase();
  const isPlant = getLifeType(fish) === 'plant' || category.includes('水草') || category === 'plant';

  if (normalized === '草') {
    if (isPlant && (name.includes('草') || originalName.includes('草'))) return 0;
    if (isPlant) return 1;
    if (name.includes('草') || originalName.includes('草')) return 2;
    if (aliases.some(alias => alias.includes('草'))) return 3;
    return 99;
  }

  if (name === normalized || originalName === normalized) return 0;
  if (name.includes(normalized) || originalName.includes(normalized)) return 1;
  if (aliases.some(alias => alias.includes(normalized))) return 2;
  if (scientificName.includes(normalized)) return 3;
  if (category.includes(normalized)) return 4;
  return 99;
};

const matchesEnvironmentFilter = (fish: Fish, environment: string | null) => (
  !environment || environment === '全部' || getSpeciesFilterTags(fish).environmentTags.includes(environment)
);

const getFilteredSpecies = (
  allSpecies: Fish[],
  filters: ActiveFilters,
  fitEvaluations: Map<string, SpeciesFitEvaluation> = new Map(),
  compatibilityEvaluations: Map<string, TankCompatibilityResult> = new Map(),
) => {
  const keyword = filters.keyword.trim();
  return allSpecies
    .filter(fish =>
      matchesKeyword(fish, keyword)
      && matchesFunctionFilter(fish, filters.functionTag, fitEvaluations.get(fish.id), compatibilityEvaluations.get(fish.id))
      && matchesEnvironmentFilter(fish, filters.environment)
      && matchesFunctionFilter(fish, filters.difficulty, fitEvaluations.get(fish.id), compatibilityEvaluations.get(fish.id))
      && matchesFunctionFilter(fish, filters.housing, fitEvaluations.get(fish.id), compatibilityEvaluations.get(fish.id))
    )
    .sort((a, b) => {
      if (filters.functionTag === '适合当前鱼缸') {
        const compatibilityRank = { compatible: 3, caution: 2, insufficient_data: 1, not_recommended: 0 };
        const compatibilityDiff = (compatibilityRank[compatibilityEvaluations.get(b.id)?.status || 'not_recommended'] || 0)
          - (compatibilityRank[compatibilityEvaluations.get(a.id)?.status || 'not_recommended'] || 0);
        if (compatibilityDiff !== 0) return compatibilityDiff;
        const scoreDiff = (fitEvaluations.get(b.id)?.score || 0) - (fitEvaluations.get(a.id)?.score || 0);
        if (scoreDiff !== 0) return scoreDiff;
      }
      const rankDiff = getSearchRank(a, keyword) - getSearchRank(b, keyword);
      if (rankDiff !== 0) return rankDiff;
      return a.name.localeCompare(b.name, 'zh-Hans-CN');
    });
};

const getSpeciesFitText = (fish: Fish) => {
  const housing = getSpeciesHousingAuthority(fish);
  const suitable = [
    fish.difficulty === 'Easy' ? '新手' : '有一定经验的玩家',
    fish.size === 'Small' ? '小型缸或草缸' : fish.size === 'Medium' ? '中型鱼缸' : '大缸',
    ...(getToolFunctions(fish).slice(0, 1)),
  ].filter(Boolean);
  const unsuitable = [
    housing.solitaryRequired ? '混养缸' : null,
    fish.temperament !== 'Peaceful' ? '长鳍慢游鱼' : null,
    getFishTemperatureTheme(fish.waterTemperature).needsHeater ? '无加热设备的低温缸' : null,
  ].filter(Boolean);
  return {
    suitable: suitable.join(' / '),
    unsuitable: unsuitable.length > 0 ? unsuitable.join(' / ') : '大型攻击性混养',
  };
};

const propertyExplanations = [
  { label: '谨慎混养', text: '可以尝试混养，但需要确认同缸生物的性情、体型和躲避空间。' },
  { label: '需加热', text: '长期维持稳定水温更合适，建议使用加热棒和温度计。' },
  { label: '新手友好', text: '饲养难度较低、容错较高，但仍需要稳定换水和少量投喂。' },
];

type ActiveFilters = {
  keyword: string;
  functionTag: string | null;
  environment: string | null;
  difficulty: string | null;
  housing: string | null;
};

const emptyActiveFilters: ActiveFilters = {
  keyword: '',
  functionTag: null,
  environment: null,
  difficulty: null,
  housing: null,
};

const functionFilterOptions = ['全部', '新手好养', '清洁工具', '除藻', '清残饵', '观赏鱼', '工具生物', '适合草缸', '小缸适合'];
const environmentFilterOptions = ['全部', '淡水', '海水', '草缸', '小缸', '需加热', '不需加热'];
const difficultyFilterOptions = ['全部', '简单', '中等', '困难'];
const housingFilterOptions = ['全部', '适合混养', '谨慎混养', '建议单养'];
// Quick filters are candidate priorities, not hardcoded visible buttons.
// Only show options that match the actual atlas. Tank-fit needs a tank.
const primaryFunctionFilterCandidateOrder = [
  '新手好养', '清洁工具', '适合当前鱼缸', '适合草缸',
  '小缸适合', '除藻', '观赏鱼', '淡水',
] as const;
const defaultRecentFilterOptions = ['适合草缸', '小缸适合', '淡水'];
const FILTER_USAGE_STORAGE_KEY = 'aquarium_filter_usage';

type FilterUsageState = Record<string, { count: number; lastUsedAt: string }>;

const loadFilterUsage = (): FilterUsageState => {
  try {
    const parsed = JSON.parse(localStorage.getItem(FILTER_USAGE_STORAGE_KEY) || '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
};

const saveFilterUsage = (usage: FilterUsageState) => {
  try {
    localStorage.setItem(FILTER_USAGE_STORAGE_KEY, JSON.stringify(usage));
  } catch {
    // Ignore local persistence failures so filtering stays usable.
  }
};

function AnimatedFishBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20 mix-blend-multiply">
      {/* CSS animations for fish swimming */}
      <style>{`
        @keyframes swim-right {
          0% { transform: translateX(-100%) translateY(0) scaleX(-1); }
          50% { transform: translateX(50vw) translateY(-20px) scaleX(-1); }
          100% { transform: translateX(100vw) translateY(10px) scaleX(-1); }
        }
        @keyframes swim-left {
          0% { transform: translateX(100vw) translateY(0); }
          50% { transform: translateX(50vw) translateY(20px); }
          100% { transform: translateX(-100%) translateY(-10px); }
        }
        .fish-1 { animation: swim-right 15s linear infinite; top: 20%; }
        .fish-2 { animation: swim-left 20s linear infinite; top: 50%; animation-delay: -5s; }
        .fish-3 { animation: swim-right 25s linear infinite; top: 70%; animation-delay: -10s; }
        .fish-4 { animation: swim-left 18s linear infinite; top: 30%; animation-delay: -2s; }
      `}</style>
      <div className="absolute fish-1 text-4xl">🐟</div>
      <div className="absolute fish-2 text-5xl">🐠</div>
      <div className="absolute fish-3 text-3xl">🐡</div>
      <div className="absolute fish-4 text-4xl">🐟</div>
    </div>
  );
}

export default function Encyclopedia() {
  const { t, i18n } = useTranslation();
  const isEn = Boolean(i18n.language?.startsWith('en'));
  const filterLabelKeys: Record<string, string> = {
    '全部': 'all',
    '淡水': 'freshwater',
    '海水': 'saltwater',
    '草缸': 'plantedTank',
    '小缸': 'nanoTank',
    '需加热': 'needHeater',
    '不需加热': 'noHeater',
    '简单': 'easy',
    '中等': 'medium',
    '困难': 'hard',
    '适合混养': 'compatible',
    '谨慎混养': 'cautionMix',
    '建议单养': 'singleSpecimen',
    '新手好养': 'beginnerFriendly',
    '清洁工具': 'cleaningCrew',
    '适合当前鱼缸': 'suitableForCurrentTank',
    '除藻': 'algaeEating',
    '清残饵': 'leftoverEating',
    '观赏鱼': 'ornamentalFish',
    '工具生物': 'utilityCreature',
    '适合草缸': 'suitableForPlanted',
    '小缸适合': 'suitableForNano',
  };
  const { captureContext, navigateToRoute, navigateToSection, navigateToView, restoreContext } = useWorkspaceNavigation();
  const location = useLocation();
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<'scene' | 'browse' | 'compatibility'>(() => {
    if (typeof window !== 'undefined') {
      const mode = new URLSearchParams(window.location.search).get('mode');
      if (mode === 'scene' || mode === 'compatibility') return mode;
    }
    return 'browse';
  });
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const handleToggleSearch = () => {
    setIsSearchOpen(prev => {
      const next = !prev;
      if (next) {
        window.setTimeout(() => {
          const searchInput = document.querySelector<HTMLInputElement>('#atlas-toolbar input') || document.querySelector<HTMLInputElement>('input[placeholder*="搜索"]');
          if (searchInput) {
            searchInput.focus();
            searchInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }, 100);
      }
      return next;
    });
  };

  const handleFocusSearch = () => {
    setIsSearchOpen(true);
    window.setTimeout(() => {
      const searchInput = document.querySelector<HTMLInputElement>('#atlas-toolbar input') || document.querySelector<HTMLInputElement>('input[placeholder*="搜索"]');
      if (searchInput) {
        searchInput.focus();
        searchInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 100);
  };
  const [selectedSearchSpecies, setSelectedSearchSpecies] = useState<SearchSuggestion | null>(null);
  const [focusedCoverSpeciesId, setFocusedCoverSpeciesId] = useState<string | null>(null);
  const [activeFilters, setActiveFilters] = useState<ActiveFilters>(emptyActiveFilters);
  const [selectedFish, setSelectedFish] = useState<Fish | null>(null);
  const [selectedGroup, setSelectedGroup] = useState<SpeciesGroup | null>(null);
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);
  const [compatibilityTargetFish, setCompatibilityTargetFish] = useState<Fish | null>(null);
  const [isCompatibilityClashOpen, setIsCompatibilityClashOpen] = useState(false);
  const [isSpecsExpanded, setIsSpecsExpanded] = useState(false);
  const [active80Drawer, setActive80Drawer] = useState<'search' | 'compatibility' | 'ai' | 'pagination' | 'wishlist' | 'settings' | null>(null);
  const detailNavigationContextRef = useRef<WorkspaceNavigationContext | null>(null);
  const closingDetailRef = useRef(false);
  const inlineFilterHostRef = useRef<HTMLDivElement | null>(null);

  const closeAtlasDetail = (restoreReturnContext = true) => {
    setIsModalScrolled(false);
    closingDetailRef.current = true;
    setSelectedFish(null);
    setSelectedGroup(null);
    setCompatibilityTargetFish(null);
    setIsCompatibilityClashOpen(false);

    const params = new URLSearchParams(location.search);
    if (params.has('species') || params.has('group')) {
      params.delete('species');
      params.delete('group');
      const newQuery = params.toString() ? `?${params.toString()}` : '';
      navigate(`${location.pathname}${newQuery}`, { replace: true });
    }

    const context = detailNavigationContextRef.current;
    detailNavigationContextRef.current = null;
    if (restoreReturnContext && context) void restoreContext(context);

    window.setTimeout(() => {
      closingDetailRef.current = false;
    }, 200);
  };

  const openSpeciesDetail = (fish: Fish, sourceId?: string) => {
    detailNavigationContextRef.current = captureContext(sourceId);
    const targetGroup = findGroupForSpecies(fish.id, allSpeciesGroups) || {
      groupId: 'single_' + fish.id,
      groupName: fish.name,
      baseScientificName: fish.scientificName,
      representativeSpecies: fish,
      variants: [fish],
      variantCount: 1,
      tags: [fish.category, fish.housingMode].filter(Boolean),
    };
    setSelectedGroup(targetGroup);
    setSelectedVariantId(fish.id);
  };

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const speciesId = params.get('species');
    if (!speciesId) {
      closingDetailRef.current = false;
      return;
    }
    if (closingDetailRef.current) return;
    const fish = fishData.find(item => item.id === speciesId);
    if (!fish) return;

    if (params.get('mode') === 'compatibility') {
      setSelectedFish(null);
      return;
    }

    if (selectedFish?.id !== speciesId) openSpeciesDetail(fish);
  }, [location.search, selectedFish?.id]);
  // A search-focus deep link reveals the existing atlas card, unlike the
  // 'species' detail deep link. Preserve the exact cultivar/variant ID.
  useEffect(() => {
    const id = new URLSearchParams(location.search).get('focus');
    if (!id) return;
    const fish = allFishes.find(item => item.id === id);
    if (!fish) return;
    setSearchTerm(fish.name);
    setShowWishlistOnly(false);
    setActiveFilters({ ...emptyActiveFilters, keyword: fish.name });
    setResultPage(0);
    setFocusedCoverSpeciesId(fish.id);
    setIsSearchOpen(false);
  }, [location.search]);


  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('difficulty') === 'Easy') {
      setActiveFilters(current => ({ ...current, functionTag: '简单' }));
      setResultPage(0);
    }
    if (params.get('mode') === 'compatibility') setViewMode('compatibility');
    else if (params.get('mode') === 'scene') setViewMode('scene');
    else setViewMode('browse');
  }, [location.search]);

  const changeViewMode = (mode: 'scene' | 'browse' | 'compatibility') => {
    setViewMode(mode);
    const params = new URLSearchParams(location.search);
    if (mode === 'browse') {
      params.delete('mode');
    } else {
      params.set('mode', mode);
    }
    const nextSearch = params.toString();
    navigate(nextSearch ? `/encyclopedia?${nextSearch}` : '/encyclopedia', { replace: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const mode = new URLSearchParams(location.search).get('mode');
    if (mode === 'scene' || mode === 'compatibility') {
      setViewMode(mode);
    } else {
      setViewMode('browse');
    }
  }, [location.search]);

  const [ownedFishIds, setOwnedFishIds] = useState<Set<string>>(new Set());
  const [wishlistFishIds, setWishlistFishIds] = useState<Set<string>>(new Set());
  const [discoveryState, setDiscoveryState] = useState<DiscoveryDeckState>(() => loadDiscoveryState());
  const [isWishlistExpanded, setIsWishlistExpanded] = useState(false);
  const [isFilterExpanded, setIsFilterExpanded] = useState(false);
  const [isMoreFilterOpen, setIsMoreFilterOpen] = useState(false);
  const [draftFunctionTag, setDraftFunctionTag] = useState<string | null>(null);
  const [draftEnvironment, setDraftEnvironment] = useState<string | null>(null);
  const [draftDifficulty, setDraftDifficulty] = useState<string | null>(null);
  const [draftHousing, setDraftHousing] = useState<string | null>(null);
  const [filterSheetMessage, setFilterSheetMessage] = useState('');
  const [filterUsage, setFilterUsage] = useState<FilterUsageState>(() => loadFilterUsage());
  const [activeFilterGroup, setActiveFilterGroup] = useState<'life' | 'size' | 'housing' | 'water' | 'difficulty' | 'temperament'>('life');
  const [currentAquarium, setCurrentAquarium] = useState<Aquarium | null>(null);
  const [availableAquariums, setAvailableAquariums] = useState<Aquarium[]>([]);
  const [pendingTankFish, setPendingTankFish] = useState<Fish | null>(null);
  const [targetAquariumId, setTargetAquariumId] = useState('');
  const [pendingTankAddConfirmed, setPendingTankAddConfirmed] = useState(false);
  const [calculatorSpeciesIds, setCalculatorSpeciesIds] = useState<string[]>(() => (
    getCompatibilitySelection().filter(id => fishData.some(fish => fish.id === id))
  ));
  const [calculatorFeedback, setCalculatorFeedback] = useState('');
  const calculatorRecordOperationRef = useRef<{ key: string; id: string }>({ key: '', id: '' });
  const [calculatorPulse, setCalculatorPulse] = useState(false);
  const [flyingThumbnail, setFlyingThumbnail] = useState<{
    id: string;
    src: string;
    name: string;
    from: { x: number; y: number };
    to: { x: number; y: number };
    active: boolean;
  } | null>(null);
  const [detailFeedback, setDetailFeedback] = useState('');
  const [lastAddedToTankMessage, setLastAddedToTankMessage] = useState('');
  const [wishlistFeedback, setWishlistFeedback] = useState<{
    message: string;
    added: boolean;
    error?: boolean;
  } | null>(null);
  const focusGroupWishlistOnOpenRef = useRef(false);
  const [previewImages, setPreviewImages] = useState<PreviewImage[]>([]);
  const [previewIndex, setPreviewIndex] = useState(0);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isCategoryDrawerOpen, setIsCategoryDrawerOpen] = useState(false);
  const [resultPage, setResultPage] = useState(0);
  const [showWishlistOnly, setShowWishlistOnly] = useState(false);
  const [isToolbarScrolled, setIsToolbarScrolled] = useState(false);
  const [isModalScrolled, setIsModalScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const desktopScroller = document.querySelector<HTMLElement>('.desktop-workspace-scroll');
      const drawerWorkspaceScroller = document.querySelector<HTMLElement>('.encyclopedia-workspace[data-drawer-open="true"]');
      const top = Math.max(
        window.scrollY || 0,
        desktopScroller?.scrollTop || 0,
        drawerWorkspaceScroller?.scrollTop || 0
      );
      setIsToolbarScrolled(top > 30);
    };

    window.addEventListener('scroll', onScroll, { passive: true, capture: true });
    return () => {
      window.removeEventListener('scroll', onScroll, { capture: true });
    };
  }, []);

  useEffect(() => {
    setCompatibilitySelection(calculatorSpeciesIds);
  }, [calculatorSpeciesIds]);

  useEffect(() => {
    let cancelled = false;
    const loadAquariumContext = async () => {
      try {
        const repository = await getCurrentAquaGuideRepository();
        const aquariums = await repository.getAquariums();
        if (cancelled) return;
        const ids = new Set<string>();
        aquariums.forEach(aquarium => aquarium.fishes.forEach(item => ids.add(item.fishId)));
        const navigation = getAquariumNavigationSnapshot();
        const current = selectAquariumSnapshot(aquariums, [navigation.currentAquariumId]);
        setOwnedFishIds(ids);
        setAvailableAquariums(aquariums);
        setCurrentAquarium(current || null);
      } catch {
        if (!cancelled) {
          setOwnedFishIds(new Set());
          setAvailableAquariums([]);
          setCurrentAquarium(null);
        }
      }
    };
    void loadAquariumContext();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const refreshWishlist = async () => {
      try {
        const current = await loadCurrentFavorites();
        if (!cancelled) setWishlistFishIds(new Set(current.wishlistIds));
      } catch {
        if (!cancelled) setWishlistFishIds(new Set());
      }
    };
    const onFocus = () => void refreshWishlist();
    void refreshWishlist();
    window.addEventListener('focus', onFocus);
    const unsubscribe = subscribeToFavorites(onFocus);
    return () => {
      cancelled = true;
      window.removeEventListener('focus', onFocus);
      unsubscribe();
    };
  }, []);

  const updateWishlistFavorite = async (id: string, favorite: boolean) => {
    const previous = new Set(wishlistFishIds);
    const next = new Set(previous);
    if (favorite) next.add(id);
    else next.delete(id);
    setWishlistFishIds(next);
    try {
      const repository = await getCurrentAquaGuideRepository();
      await repository.updateFavorite({ type: 'species', catalogKey: id, favorite });
      return true;
    } catch {
      setWishlistFishIds(previous);
      return false;
    }
  };

  const toggleWishlist = (id: string) => {
    void updateWishlistFavorite(id, !wishlistFishIds.has(id));
  };

  const handleWishlistToggle = async (fish: Fish) => {
    const wasFavorite = wishlistFishIds.has(fish.id);
    const saved = await updateWishlistFavorite(fish.id, !wasFavorite);
    if (!saved) {
      setWishlistFeedback({ message: t('encyclopedia.wishlistSaveError'), added: false, error: true });
      return;
    }
    setWishlistFeedback({
      message: wasFavorite ? t('encyclopedia.wishlistRemoved', { name: fish.name }) : t('encyclopedia.wishlistAdded', { name: fish.name }),
      added: !wasFavorite,
    });
    if (!wasFavorite) {
      try { posthog.capture('species_favorited', { species_id: fish.id }); } catch (e) {}
    }
  };

  const encyclopediaCatalog = useMemo(
    () => encyclopediaService.search({ limit: 500 }, fishData),
    []
  );
  const allFishes = encyclopediaCatalog.allItems;
  const discoveryPool = useMemo(() => allFishes.filter(fish => {
    const lifeType = getLifeType(fish);
    return lifeType !== 'plant' && lifeType !== 'hardscape';
  }), [allFishes]);
  useEffect(() => {
    setDiscoveryState(previous => {
      const output = recommendationService.createInteractiveDiscoveryBatch({
        speciesPool: discoveryPool,
        wishlistIds: Array.from(wishlistFishIds),
        state: previous,
        batchSize: INTERACTIVE_DISCOVERY_BATCH_SIZE,
      });
      saveDiscoveryState(output.state);
      return output.state;
    });
  }, [discoveryPool, wishlistFishIds]);
  const discoverySpecies = useMemo(() => discoveryState.sceneBatchIds
    .map(id => discoveryPool.find(fish => fish.id === id))
    .filter((fish): fish is Fish => Boolean(fish)), [discoveryPool, discoveryState.sceneBatchIds]);
  const refreshDiscoveries = () => {
    const output = recommendationService.replaceInteractiveDiscoveryBatch({
      speciesPool: discoveryPool,
      wishlistIds: Array.from(wishlistFishIds),
      state: discoveryState,
      batchSize: INTERACTIVE_DISCOVERY_BATCH_SIZE,
    });
    saveDiscoveryState(output.state);
    setDiscoveryState(output.state);
  };
  const restartDiscoveries = () => {
    const output = recommendationService.restartInteractiveDiscoveryBatches({
      speciesPool: discoveryPool,
      wishlistIds: Array.from(wishlistFishIds),
      state: discoveryState,
      batchSize: INTERACTIVE_DISCOVERY_BATCH_SIZE,
    });
    saveDiscoveryState(output.state);
    setDiscoveryState(output.state);
  };
  const ownedQuantityBySpeciesId = useMemo(() => new Map(
    (currentAquarium?.fishes || []).map(item => [item.fishId, item.quantity]),
  ), [currentAquarium]);
  // Search should not offer the 28 indistinguishable historical catalog IDs
  // as separate species. If an ID is stocked/saved, retain that target ID.
  const autocompleteSpecies = useMemo(() => distinctDisplaySpecies(
    allFishes,
    new Set([...ownedQuantityBySpeciesId.keys(), ...wishlistFishIds]),
  ), [allFishes, ownedQuantityBySpeciesId, wishlistFishIds]);
  const atlasSuggestionResult = useMemo(() => getSearchSuggestions({
    query: searchTerm,
    locale: isEn ? 'en' : 'zh-CN',
    scope: 'encyclopedia',
    species: autocompleteSpecies,
    careTopics: careTopicsData,
    ownedQuantityBySpeciesId,
  }), [autocompleteSpecies, isEn, ownedQuantityBySpeciesId, searchTerm]);
  const wishlistFishes = useMemo(
    () => Array.from(wishlistFishIds)
      .map(id => fishData.find(fish => fish.id === id))
      .filter(Boolean) as Fish[],
    [wishlistFishIds]
  );
  const calculatorSpecies = useMemo(() => (
    calculatorSpeciesIds
      .map(id => fishData.find(fish => fish.id === id))
      .filter((fish): fish is Fish => Boolean(fish))
  ), [calculatorSpeciesIds]);
  const miniCompatibilityResult = useMemo(() => (
    calculatorSpecies.length >= 2 ? evaluateSpeciesCombination(calculatorSpecies) : null
  ), [calculatorSpecies]);
  const miniVisualSubjects = useMemo<VisualResultSubject[]>(() => calculatorSpecies.map((fish, index) => ({
    id: fish.id,
    name: fish.name,
    image: getEncyclopediaImage(fish),
    role: index === calculatorSpecies.length - 1 ? 'focus' : 'related',
    status: miniCompatibilityResult?.status || 'insufficient_data',
    shortReason: miniCompatibilityResult?.summary || '继续选择生物后生成判断。',
  })), [calculatorSpecies, miniCompatibilityResult]);
  const lastMiniEventRef = useRef('');
  useEffect(() => {
    if (!miniCompatibilityResult) return;
    const eventKey = `${calculatorSpeciesIds.join(',')}::${miniCompatibilityResult.status}`;
    if (lastMiniEventRef.current === eventKey) return;
    lastMiniEventRef.current = eventKey;
    trackSessionEvent('mini_result_generated', {
      action: 'generate',
      status: miniCompatibilityResult.status,
      entry: 'encyclopedia',
    });
    try {
      posthog.capture('compatibility_check_run', {
        species_count: calculatorSpeciesIds.length,
        result_status: miniCompatibilityResult.status,
      });
    } catch (e) {}
  }, [calculatorSpeciesIds, miniCompatibilityResult]);
  const resetFilterState = () => {
    setShowWishlistOnly(false);
    setSearchTerm('');
    setActiveFilters(emptyActiveFilters);
    setResultPage(0);
  };

  const clearFilters = () => {
    resetFilterState();
  };

  const recordFilterUsage = (label: string) => {
    if (!label || label === '全部') return;
    setFilterUsage(prev => {
      const next = {
        ...prev,
        [label]: {
          count: (prev[label]?.count || 0) + 1,
          lastUsedAt: new Date().toISOString(),
        },
      };
      saveFilterUsage(next);
      return next;
    });
  };

  const applyFilterLabel = (label: string) => {
    // Tank-fit is a context-sensitive quick filter, intentionally absent
    // from the generic function-filter sheet. It must still dispatch into
    // the real function filter rather than becoming an inert pill.
    if (label === '适合当前鱼缸' || functionFilterOptions.includes(label)) {
      applyFunctionFilter(label);
      return;
    }
    if (environmentFilterOptions.includes(label)) {
      applyEnvironmentFilter(label);
    }
  };

  const recentFilterOptions = Object.entries(filterUsage)
    .sort((a, b) => {
      if (b[1].count !== a[1].count) return b[1].count - a[1].count;
      return new Date(b[1].lastUsedAt).getTime() - new Date(a[1].lastUsedAt).getTime();
    })
    .map(([label]) => label)
    .filter(label => label !== '全部' && (functionFilterOptions.includes(label) || environmentFilterOptions.includes(label)))
    .slice(0, 3);
  const secondaryFilterOptions = recentFilterOptions.length > 0 ? recentFilterOptions : defaultRecentFilterOptions;

  const resultFilterLabels = [
    activeFilters.keyword.trim() && `搜索：“${activeFilters.keyword.trim()}”`,
    activeFilters.functionTag,
    activeFilters.environment,
    activeFilters.difficulty,
    activeFilters.housing,
  ].filter(Boolean) as string[];
  const isSuitableCurrentTankFilter = activeFilters.functionTag === '适合当前鱼缸';
  const hasAnyActiveCriteria = resultFilterLabels.length > 0;
  const currentLivestock = useMemo(
    () => getCurrentLivestockForAquarium(currentAquarium, allFishes),
    [currentAquarium, allFishes]
  );
  const fitEvaluations = useMemo(() => {
    const map = new Map<string, SpeciesFitEvaluation>();
    allFishes.forEach(fish => {
      map.set(fish.id, evaluateSpeciesForAquarium(fish, currentAquarium, currentLivestock));
    });
    return map;
  }, [allFishes, currentAquarium, currentLivestock]);
  const compatibilityEvaluations = useMemo(() => {
    const existingSpecies = currentLivestock.map(item => ({
      species: item.species,
      record: { quantity: item.record.quantity },
    }));
    const map = new Map<string, TankCompatibilityResult>();
    allFishes.forEach(fish => {
      map.set(fish.id, evaluateTankCompatibility({
        tank: currentAquarium,
        existingSpecies,
        candidateSpecies: fish,
        candidateQuantity: 1,
      }));
    });
    return map;
  }, [allFishes, currentAquarium, currentLivestock]);
  const primaryFunctionFilterOptions = useMemo(() => (
    primaryFunctionFilterCandidateOrder
      .filter(label => label !== '适合当前鱼缸' || Boolean(currentAquarium))
      .map(label => {
        const nextFilters: ActiveFilters = {
          ...emptyActiveFilters,
          ...(environmentFilterOptions.includes(label)
            ? { environment: label }
            : { functionTag: label }),
        };
        return {
          label,
          count: getFilteredSpecies(
            allFishes, nextFilters, fitEvaluations, compatibilityEvaluations,
          ).length,
        };
      })
      .filter(option => option.count > 0)
      .slice(0, 3)
  ), [allFishes, currentAquarium, fitEvaluations, compatibilityEvaluations]);

  const getDraftFilterCount = (nextFilters: Partial<ActiveFilters>) => (
    getFilteredSpecies(
      allFishes,
      {
        keyword: '',
        functionTag: draftFunctionTag,
        environment: draftEnvironment,
        difficulty: draftDifficulty,
        housing: draftHousing,
        ...nextFilters,
      },
      fitEvaluations,
      compatibilityEvaluations
    ).length
  );
  const allSpeciesGroups = useMemo(() => deriveSpeciesGroups(allFishes), [allFishes, i18n.language]);
  const filteredFishes = useMemo(() => {
    if (showWishlistOnly) return wishlistFishes;

    const baseFiltered = getFilteredSpecies(allFishes, activeFilters, fitEvaluations, compatibilityEvaluations);
    const keyword = activeFilters.keyword.trim();
    if (!keyword) return baseFiltered;

    const matchedIds = new Set(baseFiltered.map(fish => fish.id));
    allSpeciesGroups.forEach(group => {
      const matchedInGroup = getGroupSourceSpeciesIds(group).some(id => matchedIds.has(id));
      if (!matchedInGroup) return;
      getGroupSourceSpeciesIds(group).forEach(id => matchedIds.add(id));
    });

    return allFishes.filter(fish => matchedIds.has(fish.id));
  }, [activeFilters, allFishes, allSpeciesGroups, compatibilityEvaluations, fitEvaluations, showWishlistOnly, wishlistFishes, i18n.language]);
  const atlasDisplayItems = useMemo(
    () => buildAtlasDisplayItems(filteredFishes),
    [filteredFishes, i18n.language]
  );
  const formatFilterLabel = (label: string) => {
    if (label.startsWith('搜索：“')) {
      const kw = label.slice(4, -2);
      return t('encyclopedia.searchResultPrefix', { keyword: kw });
    }
    return filterLabelKeys[label] ? t('encyclopedia.' + filterLabelKeys[label]) : label;
  };

  const resultTitle = isSuitableCurrentTankFilter
    ? `${t('encyclopedia.suitableForCurrentTank')} · ${filteredFishes.length} ${t('encyclopedia.speciesUnit')}`
    : showWishlistOnly
      ? `${t('encyclopedia.wishlistTitle')} · ${filteredFishes.length} ${t('encyclopedia.speciesUnit')}`
      : resultFilterLabels.length > 0
        ? resultFilterLabels.map(formatFilterLabel).join(' · ')
        : t('encyclopedia.allResults');
  const resultPageSize = 24;
  const resultItemCount = atlasDisplayItems.length;
  const resultPageCount = Math.max(1, Math.ceil(resultItemCount / resultPageSize));
  const currentResultPage = Math.min(resultPage, resultPageCount - 1);
  const pagedAtlasItems = atlasDisplayItems.slice(currentResultPage * resultPageSize, (currentResultPage + 1) * resultPageSize);
  useEffect(() => {
    if (!focusedCoverSpeciesId || viewMode !== 'browse') return;
    const index = atlasDisplayItems.findIndex(item => item.kind === 'group'
      ? getGroupSourceSpeciesIds(item.group).includes(focusedCoverSpeciesId)
      : item.fish.id === focusedCoverSpeciesId);
    if (index < 0) return;
    const desiredPage = Math.floor(index / resultPageSize);
    if (desiredPage !== currentResultPage) {
      setResultPage(desiredPage);
      return;
    }
    const frame = window.requestAnimationFrame(() => {
      const group = findGroupForSpecies(focusedCoverSpeciesId, allSpeciesGroups);
      const target = (group && document.getElementById(`atlas-group-${group.groupId}`))
        || document.getElementById(`atlas-species-${focusedCoverSpeciesId}`);
      target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      target?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [focusedCoverSpeciesId, atlasDisplayItems, allSpeciesGroups, currentResultPage, viewMode]);
  const selectedGroupVariant = selectedGroup
    ? selectedGroup.variants.find(variant => variant.id === selectedVariantId)
      || (getGroupSourceSpeciesIds(selectedGroup).includes(selectedVariantId || '')
        ? allFishes.find(fish => fish.id === selectedVariantId) : null)
      || selectedGroup.representativeSpecies
    : null;
  const selectedTaxonomy = selectedFish ? getCareTaxonomyPath(selectedFish) : null;

  // 同分类物种链表与索引 (支持在弹窗内快速切换同类别物种)
  const categorySpeciesList = useMemo(() => {
    if (!selectedGroup) return [];
    const cat = selectedGroup.representativeSpecies.category;
    return allSpeciesGroups.filter(g => g.representativeSpecies.category === cat);
  }, [selectedGroup, allSpeciesGroups]);

  const categorySpeciesIndex = useMemo(() => {
    if (!selectedGroup || categorySpeciesList.length === 0) return 0;
    return Math.max(0, categorySpeciesList.findIndex(g => g.groupId === selectedGroup.groupId));
  }, [selectedGroup, categorySpeciesList]);

  const handlePrevCategorySpecies = () => {
    if (categorySpeciesList.length <= 1) return;
    const prevIdx = (categorySpeciesIndex - 1 + categorySpeciesList.length) % categorySpeciesList.length;
    const prevGroup = categorySpeciesList[prevIdx];
    setSelectedGroup(prevGroup);
    setSelectedVariantId(prevGroup.representativeSpecies.id);
  };

  const handleNextCategorySpecies = () => {
    if (categorySpeciesList.length <= 1) return;
    const nextIdx = (categorySpeciesIndex + 1) % categorySpeciesList.length;
    const nextGroup = categorySpeciesList[nextIdx];
    setSelectedGroup(nextGroup);
    setSelectedVariantId(nextGroup.representativeSpecies.id);
  };

  // 严格使用水族数据库真实物种与变种品系名称，杜绝虚假生造词
  const getSpecimenVariantDisplayName = (variant: Fish, group?: SpeciesGroup | null, index?: number) => {
    if (group) {
      const label = getVariantLabel(variant, group);
      if (label && label !== '标准款' && label !== 'Standard') {
        return label;
      }
    }
    if (variant.name) {
      return variant.name;
    }
    return isEn ? `Variant ${(index ?? 0) + 1}` : `品系 ${(index ?? 0) + 1}`;
  };

  useEffect(() => {
    setResultPage(0);
  }, [activeFilters, showWishlistOnly, resultItemCount]);

  const goToResultPage = (page: number, options: { scrollToGrid?: boolean } = {}) => {
    const nextPage = Math.max(0, Math.min(resultPageCount - 1, page));
    setResultPage(nextPage);
    if (options.scrollToGrid === false) return;
    void navigateToSection('atlas-grid', { updateHash: false });
  };

  const getDifficultyLabel = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return t('encyclopedia.difficultyEasyShort');
      case 'Medium': return t('encyclopedia.difficultyMediumShort');
      case 'Hard': return t('encyclopedia.difficultyHardShort');
      default: return difficulty;
    }
  };

  const getSpeciesFitAssessment = (fish: Fish, aquarium?: Aquarium | null) => {
    const tempRange = parseRange(fish.waterTemperature);
    const phRange = parseRange(fish.phLevel);
    const tankLiters = getTankVolumeLiters(aquarium);
    const minLiters = getMinimumTankLiters(fish);
    const currentTemperature = aquarium?.targetTemperature ? Number(aquarium.targetTemperature) : null;
    const isSaltwaterSpecies = fish.category.includes('海水') || getCareTaxonomyPath(fish).waterType.includes('海水');
    const waterTypeKnown = aquarium?.waterType === 'Freshwater' || aquarium?.waterType === 'Saltwater';
    const waterTypeMismatch = Boolean(waterTypeKnown && ((aquarium!.waterType === 'Saltwater') !== isSaltwaterSpecies));
    const needsHeater = getFishTemperatureTheme(fish.waterTemperature).needsHeater;
    const heaterMissing = needsHeater && aquarium?.equipment?.heater === false;
    const housing = getSpeciesHousingAuthority(fish, isEn);

    const items = [
      {
        label: '温度',
        current: currentTemperature ? `${currentTemperature}℃` : '未设置',
        requirement: fish.waterTemperature,
        status: !aquarium || !currentTemperature || !tempRange
          ? 'info'
          : currentTemperature >= tempRange.min && currentTemperature <= tempRange.max
            ? 'ok'
            : 'warning',
        advice: !aquarium || !currentTemperature
          ? '先在鱼缸设置中补充目标温度。'
          : currentTemperature >= (tempRange?.min || 0) && currentTemperature <= (tempRange?.max || 99)
            ? '当前温度在需求范围内。'
            : `建议调整到 ${fish.waterTemperature} 并保持稳定。`,
      },
      {
        label: 'pH',
        current: '未记录',
        requirement: phRange ? fish.phLevel : '待审核',
        status: 'info',
        advice: phRange ? '当前鱼缸暂无 pH 数据，建议测试后再判断。' : '该物种缺少明确 pH 范围，可先按稳定水质管理。',
      },
      {
        label: '缸体大小',
        current: tankLiters ? `约 ${tankLiters}L` : '未设置',
        requirement: fish.tankSize,
        status: !tankLiters || !minLiters ? 'info' : tankLiters >= minLiters ? 'ok' : 'warning',
        advice: !tankLiters || !minLiters ? '先完善鱼缸尺寸，才能判断空间是否足够。' : tankLiters >= minLiters ? '空间基本满足最低建议。' : '当前水体偏小，建议先升级缸体或减少饲养密度。',
      },
      {
        label: '性情 / 混养',
        current: aquarium?.fishes.length ? `已有 ${aquarium.fishes.length} 种生物` : '暂无生物',
        requirement: housing.label,
        status: housing.status,
        advice: housing.advice,
      },
      {
        label: '养护难度',
        current: '新手参考',
        requirement: getDifficultyLabel(fish.difficulty),
        status: fish.difficulty === 'Hard' ? 'danger' : fish.difficulty === 'Medium' ? 'warning' : 'ok',
        advice: fish.difficulty === 'Easy' ? '适合作为入门选择。' : fish.difficulty === 'Medium' ? '需要稳定水质和观察。' : '不建议新手直接尝试。',
      },
      {
        label: '设备需求',
        current: aquarium?.equipment?.heater ? '已配置加热棒' : '加热棒未确认',
        requirement: needsHeater ? '建议加热棒' : '无特殊加热需求',
        status: !needsHeater ? 'ok' : heaterMissing ? 'warning' : aquarium?.equipment?.heater ? 'ok' : 'info',
        advice: needsHeater ? '建议使用加热棒和温度计维持稳定水温。' : '按常规过滤、换水和观察即可。',
      },
    ] as Array<{ label: string; current: string; requirement: string; status: 'ok' | 'warning' | 'danger' | 'info'; advice: string }>;

    if (waterTypeMismatch) {
      items.unshift({
        label: '水体类型',
        current: aquarium?.waterType === 'Saltwater' ? '海水' : '淡水',
        requirement: isSaltwaterSpecies ? '海水' : '淡水',
        status: 'danger',
        advice: '当前鱼缸水体类型与该物种需求不一致，不建议直接加入。',
      });
    } else if (aquarium && !waterTypeKnown) {
      items.unshift({
        label: '水体类型',
        current: '未设置',
        requirement: isSaltwaterSpecies ? '海水' : '淡水',
        status: 'info',
        advice: '先在鱼缸设置中确认淡水或海水，再判断该物种是否适配。',
      });
    }

    const dangerCount = items.filter(item => item.status === 'danger').length;
    const warningCount = items.filter(item => item.status === 'warning').length;
    const infoCount = items.filter(item => item.status === 'info').length;
    const status = !aquarium || !waterTypeKnown || infoCount >= 3 ? 'unknown' : dangerCount > 0 ? 'risk' : warningCount > 0 ? 'warning' : 'suitable';
    const conclusion = status === 'suitable'
      ? '适合当前鱼缸，可以少量加入并观察 3-7 天。'
      : status === 'warning'
        ? '当前鱼缸有部分条件需要确认或调整，建议先看风险原因。'
        : status === 'risk'
          ? '不建议直接加入当前鱼缸，可能存在水体、空间或混养风险。'
          : '需要先完善鱼缸设置，才能判断适配度。';

    return {
      status,
      conclusion,
      items,
      risks: items.filter(item => item.status === 'warning' || item.status === 'danger'),
      infoCount,
    };
  };

  const addFishToAquarium = (fish: Fish, aquariumId: string) => {
    if (!availableAquariums.some(item => item.id === aquariumId)) {
      setLastAddedToTankMessage(t('encyclopedia.noTankError'));
      return;
    }
    closeAtlasDetail();
    setPendingTankFish(null);
    setTargetAquariumId('');
    setPendingTankAddConfirmed(false);
    navigateToRoute(`/aquarium?action=plan-species&species=${encodeURIComponent(fish.id)}&tank=${encodeURIComponent(aquariumId)}`);
  };

  const addCompatibilitySpeciesToAquarium = async (items: { fishId: string; quantity: number }[], aquariumId: string) => {
    const repository = await getCurrentAquaGuideRepository();
    const aquariums = await repository.getAquariums();
    if (aquariums.length === 0) {
      throw new Error(t('encyclopedia.noTankError'));
    }

    // The user-selected tank is the only allowed review/write target.
    const activeAquarium = requireCompatibilityTargetTank(aquariums, aquariumId);
    const normalizedItems = items
      .filter(item => fishData.some(fish => fish.id === item.fishId))
      .map(item => ({
        fishId: item.fishId,
        quantity: Math.max(1, Number(item.quantity) || 1),
      }));

    if (normalizedItems.length === 0) {
      throw new Error(t('encyclopedia.noAddableSpecies'));
    }

    const review = reviewSpeciesAdditions({ aquarium: activeAquarium, items: normalizedItems, speciesCatalog: fishData });
    const policy = review ? getTankCompatibilityAddPolicy(review.status) : null;
    if (!review || policy === 'block' || policy === 'complete_information') {
      throw new Error(policy === 'complete_information'
        ? t('encyclopedia.addInfoIncomplete')
        : t('encyclopedia.addCombinationBlocked'));
    }
    const operationKey = `${activeAquarium.id}:${normalizedItems
      .map(item => `${item.fishId}:${item.quantity}`)
      .sort()
      .join('|')}`;
    if (calculatorRecordOperationRef.current.key !== operationKey) {
      calculatorRecordOperationRef.current = {
        key: operationKey,
        id: `encyclopedia-calculator:${crypto.randomUUID()}`,
      };
    }
    const recorded = await recordExistingLivestock({
      repository,
      aquarium: activeAquarium,
      items: normalizedItems,
      speciesCatalog: fishData,
      operationId: calculatorRecordOperationRef.current.id,
    });
    const updatedActiveAquarium = recorded.aquarium;
    setAvailableAquariums(current => current.map(aquarium => aquarium.id === updatedActiveAquarium.id ? updatedActiveAquarium : aquarium));
    setCurrentAquarium(updatedActiveAquarium);
    setTargetAquariumId(activeAquarium.id);
    setOwnedFishIds(prev => {
      const next = new Set(prev);
      recorded.savedItems.forEach(item => next.add(item.fishId));
      return next;
    });
    if (recorded.failedItems.length > 0) {
      const failedNames = recorded.failedItems
        .map(item => fishData.find(fish => fish.id === item.fishId)?.name || item.fishId)
        .join('、');
      throw new Error(i18n.language?.startsWith('en')
        ? `${recorded.savedItems.length} species were recorded; ${recorded.failedItems.length} still need retrying.`
        : `已记录 ${recorded.savedItems.length} 种；${failedNames || `${recorded.failedItems.length} 种生物`}尚未记录，请重试。`);
    }
    calculatorRecordOperationRef.current = { key: '', id: '' };

    const addedNames = normalizedItems
      .map(item => fishData.find(fish => fish.id === item.fishId)?.name)
      .filter(Boolean)
      .join('、');
    const namesSuffix = addedNames ? `：${addedNames}` : '';
    const message = t('encyclopedia.addedManyToTank', { count: normalizedItems.length, tankName: activeAquarium.name, names: namesSuffix });
    setLastAddedToTankMessage(message);
    setCalculatorFeedback(message);
    return { message };
  };

  const handleAddToTank = (fish: Fish) => {
    if (availableAquariums.length === 0) {
      setDetailFeedback(t('encyclopedia.noTankError'));
      return;
    }

    setPendingTankFish(fish);
    setTargetAquariumId(currentAquarium?.id || availableAquariums[0].id);
    setPendingTankAddConfirmed(false);
  };

  const openSpeciesPreview = (fish: Fish) => {
    setPreviewImages([{ src: getEncyclopediaImage(fish), title: fish.name }]);
    setPreviewIndex(0);
    setIsPreviewOpen(true);
  };

  const runCalculatorAddAnimation = (fish: Fish, origin?: HTMLElement | null) => {
    if (!origin || typeof window === 'undefined') return;
    const card = origin.closest('[data-species-card]');
    const image = card?.querySelector('[data-species-image]') as HTMLElement | null;
    const sourceRect = (image || origin).getBoundingClientRect();
    const targetRect = (
      document.getElementById('calculator-tab-target')
      || document.getElementById('calculator-sticky-target')
    )?.getBoundingClientRect();
    const target = targetRect
      ? { x: targetRect.left + targetRect.width - 44, y: targetRect.top + targetRect.height / 2 - 22 }
      : { x: window.innerWidth - 96, y: 22 };

    const animationId = `${fish.id}-${Date.now()}`;
    setFlyingThumbnail({
      id: animationId,
      src: getEncyclopediaImage(fish),
      name: fish.name,
      from: { x: sourceRect.left + sourceRect.width / 2 - 28, y: sourceRect.top + sourceRect.height / 2 - 28 },
      to: target,
      active: false,
    });
    window.setTimeout(() => {
      setFlyingThumbnail(prev => prev?.id === animationId ? { ...prev, active: true } : prev);
    }, 24);
    window.setTimeout(() => setFlyingThumbnail(prev => prev?.id === animationId ? null : prev), 920);
  };

  const triggerCalculatorPulse = () => {
    setCalculatorPulse(true);
    window.setTimeout(() => setCalculatorPulse(false), 900);
  };

  const handleAddToCalculator = (fish: Fish, origin?: HTMLElement | null, openClashModal: boolean = false) => {
    if (calculatorSpeciesIds.includes(fish.id)) {
      setCalculatorSpeciesIds(prev => prev.filter(id => id !== fish.id));
      setCalculatorFeedback(t('encyclopedia.removedFromCalc', { name: fish.name }));
      setDetailFeedback(t('encyclopedia.removedFromCalc', { name: fish.name }));
      triggerCalculatorPulse();
      return;
    }

    const nextCount = calculatorSpeciesIds.length + 1;
    runCalculatorAddAnimation(fish, origin);
    triggerCalculatorPulse();
    setCalculatorFeedback(nextCount >= 2 ? t('encyclopedia.addedToCalcMany', { count: nextCount }) : t('encyclopedia.addedToCalcSingle', { name: fish.name }));
    setDetailFeedback(nextCount >= 2 ? t('encyclopedia.addedToCalcMany', { count: nextCount }) : t('encyclopedia.addedToCalcSingle', { name: fish.name }));
    setCalculatorSpeciesIds(prev => prev.includes(fish.id) ? prev : [...prev, fish.id]);
    
    // 仅在详情弹窗内主动点击混养测算时拉起推演弹窗；列表快速多选时保持顺畅无打扰
    if (openClashModal) {
      setCompatibilityTargetFish(fish);
      setIsCompatibilityClashOpen(true);
    }
  };

  const applyFunctionFilter = (label: string) => {
    recordFilterUsage(label);
    setShowWishlistOnly(false);
    setSearchTerm('');
    setResultPage(0);
    // One-tap quick filters must not inherit stale, incompatible facets.
    setActiveFilters(prev => (
      (label === '全部' || prev.functionTag === label)
        ? emptyActiveFilters
        : { ...emptyActiveFilters, functionTag: label }
    ));
    void navigateToSection('atlas-grid', { updateHash: false });
  };

  const applyEnvironmentFilter = (label: string) => {
    recordFilterUsage(label);
    setShowWishlistOnly(false);
    setResultPage(0);
    setActiveFilters(prev => (
      (label === '全部' || prev.environment === label)
        ? emptyActiveFilters
        : { ...emptyActiveFilters, environment: label }
    ));
    void navigateToSection('atlas-grid', { updateHash: false });
  };

  useEffect(() => {
    if (!location.hash) return;
    if (location.hash === '#compatibility') {
      setShowWishlistOnly(false);
      setViewMode('compatibility');
      return;
    }
    if (location.hash === '#browse') {
      setShowWishlistOnly(false);
      setViewMode('browse');
      return;
    }
    if (location.hash === '#wishlist') {
      setViewMode('browse');
      setSearchTerm('');
      setActiveFilters(emptyActiveFilters);
      setShowWishlistOnly(true);
      setResultPage(0);
      return;
    }
    if (location.hash === '#suitable-current-tank') {
      setShowWishlistOnly(false);
      setViewMode('browse');
      setSearchTerm('');
      setActiveFilters(prev => ({ ...prev, keyword: '', functionTag: '适合当前鱼缸' }));
      setResultPage(0);
      return;
    }
    if (location.hash === '#more-filters') {
      setShowWishlistOnly(false);
      setViewMode('browse');
      setDraftFunctionTag(activeFilters.functionTag);
      setDraftEnvironment(activeFilters.environment);
      setDraftDifficulty(activeFilters.difficulty);
      setDraftHousing(activeFilters.housing);
      setFilterSheetMessage('');
      setIsMoreFilterOpen(true);
    }
  }, [location.hash]);

  const submitSearch = () => {
    setShowWishlistOnly(false);
    setActiveFilters(prev => ({ ...prev, keyword: searchTerm.trim() }));
    setResultPage(0);
    void navigateToSection('atlas-grid', { updateHash: false });
  };

  const openSpeciesGroup = (group: SpeciesGroup, variantId?: string, sourceId?: string) => {
    const keyword = (activeFilters.keyword || searchTerm).trim();
    const matchedVariant = keyword
      ? group.variants.find(variant => speciesMatchesKeyword(variant, keyword))
      : null;
    // A historical duplicate may still be saved as a favorite. Preserve the
    // actual stored ID when opening its one-visible-specimen group.
    const favoriteAlias = group.variantCount === 1
      ? getGroupSourceSpeciesIds(group).find(id => wishlistFishIds.has(id))
      : undefined;
    detailNavigationContextRef.current = captureContext(sourceId);
    setSelectedVariantId(variantId || favoriteAlias || (matchedVariant || group.representativeSpecies).id);
    setSelectedGroup(group);
  };

  useEffect(() => {
    if (!selectedGroup || !selectedGroupVariant || !focusGroupWishlistOnOpenRef.current) return;
    let secondFrame = 0;
    const firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => {
        const target = document.getElementById(`group-variant-wishlist-${selectedGroupVariant.id}`);
        if (!target) return;
        focusGroupWishlistOnOpenRef.current = false;
        target.focus();
      });
    });
    return () => {
      window.cancelAnimationFrame(firstFrame);
      if (secondFrame) window.cancelAnimationFrame(secondFrame);
    };
  }, [selectedGroup, selectedGroupVariant]);


  const handleSearchTermChange = (value: string) => {
    setSearchTerm(value);
    setSelectedSearchSpecies(null);
    setResultPage(0);
    if (!value.trim() && activeFilters.keyword) {
      setActiveFilters(prev => ({ ...prev, keyword: '' }));
    }
  };

  const aquariumSnapshots = availableAquariums;
  const referenceAquarium = aquariumSnapshots[0] || null;
  const selectedFit = selectedFish ? getSpeciesFitAssessment(selectedFish, referenceAquarium) : null;
  const selectedGroupFit = selectedGroupVariant ? fitEvaluations.get(selectedGroupVariant.id) : null;
  const selectedGroupCompatibility = selectedGroupVariant ? compatibilityEvaluations.get(selectedGroupVariant.id) : null;
  const pendingAquarium = aquariumSnapshots.find(item => item.id === targetAquariumId) || referenceAquarium;
  const pendingFit = pendingTankFish && pendingAquarium
    ? reviewSpeciesAdditions({
        aquarium: pendingAquarium,
        items: [{ fishId: pendingTankFish.id, quantity: 1 }],
        speciesCatalog: fishData,
      })
    : null;
  const pendingAddPolicy = pendingFit ? getTankCompatibilityAddPolicy(pendingFit.status) : null;
  const isOverlayOpen = !!selectedFish || !!pendingTankFish || isCategoryDrawerOpen;

  const openSelectedVariantDetails = (fish: Fish) => {
    setSelectedGroup(null);
    setSelectedFish(fish);
  };
  const atlasModeItems = [
    { id: 'scene' as const, label: isEn ? 'Explore scene' : '互动探索', description: isEn ? 'Start with a species you notice.' : '先点一条你感兴趣的生物。' },
    { id: 'browse' as const, label: t('encyclopedia.browseAtlas'), description: t('encyclopedia.browseAtlasDesc') },
    { id: 'compatibility' as const, label: t('encyclopedia.compatibilityCalc'), description: t('encyclopedia.compatibilityCalcDesc') },
  ];

  const isDetailDrawerOpen = !!selectedFish;

  useEffect(() => {
    if (isDetailDrawerOpen) {
      document.body.setAttribute('data-detail-drawer-open', 'true');
    } else {
      document.body.removeAttribute('data-detail-drawer-open');
    }
    return () => {
      document.body.removeAttribute('data-detail-drawer-open');
    };
  }, [isDetailDrawerOpen]);

  return (
    <div
      data-workspace-layout={viewMode === 'scene' ? 'immersive' : 'content'}
      data-drawer-open={isDetailDrawerOpen}
      className={cn(
        "encyclopedia-workspace page-frame-wide flex min-w-0 flex-col gap-2 md:gap-6 pt-0 md:overflow-visible transition-all duration-300",
        isDetailDrawerOpen && "encyclopedia-workspace--split"
      )}
    >
      {!isOverlayOpen && (
      <div
        data-scrolled={isToolbarScrolled}
        className={cn(
          "atlas-mobile-toolbar sticky top-0 z-50 mx-auto flex w-full max-w-xl flex-col gap-1.5 bg-white transition-all duration-300 md:hidden",
          isToolbarScrolled
            ? "py-1.5 px-0 shadow-sm border-b border-slate-200"
            : "py-2 px-0 shadow-2xs border-b border-slate-100"
        )}
      >
        {/* L1: 顶栏主标与心愿单（固定常驻，下滑时收缩为极紧凑状态） */}
        <div
          className={cn(
            "flex items-center justify-between w-full transition-all duration-300",
            isToolbarScrolled ? "py-0.5" : "py-1"
          )}
        >
          <div className="flex items-center gap-1.5 shrink-0">
            <span className={cn(
              "flex shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-800 transition-all",
              isToolbarScrolled ? "h-5 w-5" : "h-6 w-6"
            )}>
              <BookOpen className={isToolbarScrolled ? "h-3 w-3" : "h-3.5 w-3.5"} />
            </span>
            <span className={cn(
              "font-serif font-bold text-slate-900 tracking-tight whitespace-nowrap transition-all",
              isToolbarScrolled ? "text-[15px]" : "text-[18px]"
            )}>
              {isEn ? 'Species Atlas' : '物种图鉴'}
            </span>
            <span className="font-mono rounded-full bg-slate-100 px-1.5 py-0.2 text-[10px] font-medium text-slate-500 border border-slate-200/60">
              {isEn ? '500+' : '500+ 收录'}
            </span>
          </div>
          {/* L1 右侧：搜索 + 混养 + 收藏 + 设置 (全局规范：每页右上角严格最多4个图标，设置搜索固定) */}
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={handleToggleSearch}
              aria-label={isEn ? 'Search' : '搜索'}
              title={isEn ? 'Search' : '搜索'}
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full border shadow-2xs active:scale-95 transition-all cursor-pointer",
                isSearchOpen ? "border-[#1E3F4B] bg-[#EFF6F8] text-[#1E3F4B]" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              )}
            >
              <Search className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setActive80Drawer('compatibility')}
              aria-label={isEn ? 'Compatibility' : '混养测算'}
              title={isEn ? 'Compatibility' : '混养测算'}
              className="relative flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-2xs hover:bg-slate-50 active:scale-95 transition-all cursor-pointer"
            >
              <ArrowLeftRight className="h-4 w-4" />
              {calculatorSpeciesIds.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-amber-500 text-[8.5px] font-mono font-bold text-white">
                  {calculatorSpeciesIds.length}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setActive80Drawer('wishlist')}
              aria-label={isEn ? 'Wishlist' : '种草清单'}
              title={isEn ? 'Wishlist' : '种草清单'}
              className="relative flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-2xs hover:bg-slate-50 active:scale-95 transition-all cursor-pointer"
            >
              <Heart className={cn("h-4 w-4", wishlistFishIds.size > 0 ? "fill-rose-500 text-rose-500" : "text-slate-700")} />
              {wishlistFishIds.size > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-rose-500 text-[8.5px] font-mono font-bold text-white">
                  {wishlistFishIds.size}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setActive80Drawer('settings')}
              aria-label={isEn ? 'Settings' : '设置'}
              title={isEn ? 'Settings' : '设置'}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-2xs hover:bg-slate-50 active:scale-95 transition-all cursor-pointer"
            >
              <Settings className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* L2: 统一模式切换器（下滑时收缩为极窄高度，始终常驻可见，随时切换模式） */}
        <div
          className={cn(
            "grid min-w-0 grid-cols-3 gap-1 rounded-full p-0.5 border w-full transition-all duration-300",
            isToolbarScrolled
              ? "bg-slate-200/95 border-slate-300/80 shadow-2xs"
              : "bg-slate-200/80 border-slate-300/40"
          )}
        >
        {atlasModeItems.map(item => (
          <button
            key={item.id}
            id={item.id === 'compatibility' ? 'calculator-tab-target' : undefined}
            type="button"
            onClick={() => changeViewMode(item.id as typeof viewMode)}
            className={cn(
              "rounded-full px-1 font-bold transition-all whitespace-nowrap truncate cursor-pointer",
              isToolbarScrolled ? "h-6.5 text-[11px]" : "h-7.5 text-[12px]",
              viewMode === item.id ? "bg-[#1E3F4B] text-white font-semibold shadow-xs" : "text-slate-600 font-medium hover:text-[#1E3F4B]"
            )}
          >
            {isEn ? getDifficultyLabelLocalized(item.id, true) : item.label}
            {item.id === 'compatibility' && calculatorSpeciesIds.length > 0 && (
              <span className={`ml-1 inline-flex min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-black transition-all ${
                calculatorPulse
                  ? 'scale-125 bg-emerald-300 text-emerald-950 shadow-sm'
                  : viewMode === item.id
                    ? 'bg-white/25 text-white'
                    : 'bg-emerald-100 text-emerald-700'
              }`}>
                {calculatorSpeciesIds.length}
              </span>
            )}
          </button>
        ))}
        </div>
      </div>
      )}
      {lastAddedToTankMessage && (
        <div className="flex items-center justify-between gap-3 rounded-[16px] border border-emerald-100 bg-emerald-50 px-3 py-2 text-[12px] font-bold text-emerald-800">
          <span>{lastAddedToTankMessage}</span>
          <button type="button" onClick={() => setLastAddedToTankMessage('')} className="shrink-0 rounded-full bg-white/70 px-2 py-1 text-[10px] font-black text-emerald-700">
            {t('encyclopedia.dismiss')}
          </button>
        </div>
      )}
      {wishlistFeedback && (
        <div
          className={`wishlist-feedback-toast fixed bottom-[calc(84px+env(safe-area-inset-bottom))] left-1/2 z-[90] flex w-[min(calc(100vw-24px),520px)] -translate-x-1/2 items-center justify-between gap-3 rounded-[16px] border px-3 py-2 text-[12px] font-bold shadow-[0_18px_48px_rgba(15,23,42,0.18)] md:bottom-6 ${
            wishlistFeedback.error
              ? 'border-red-100 bg-red-50 text-red-700'
              : 'border-rose-100 bg-rose-50 text-rose-700'
          }`}
          role="status"
          aria-live="polite"
        >
          <span>{wishlistFeedback.message}</span>
          <div className="flex shrink-0 items-center gap-1.5">
            {wishlistFeedback.added && (
              <button
                type="button"
                onClick={() => navigateToRoute('/collection/wishlist')}
                className="h-8 rounded-full bg-white px-3 text-[10px] font-black text-rose-600 shadow-sm"
              >
                {t('encyclopedia.viewWishlist')}
              </button>
            )}
            <button
              type="button"
              onClick={() => setWishlistFeedback(null)}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              aria-label={t('encyclopedia.closeWarning')}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      <div className="min-w-0">
        <aside className="hidden">
          <div className="p-0">
            <div className="grid gap-2">
              {atlasModeItems.map(item => {
                const isActive = viewMode === item.id;
                return (
                  <button
                    key={item.id}
                    id={item.id === 'compatibility' ? 'calculator-tab-target' : undefined}
                    type="button"
                    onClick={() => setViewMode(item.id)}
                    className={`rounded-[20px] px-3 py-3 text-left transition-colors ${
                      isActive
                        ? 'bg-accent text-white shadow-[0_12px_26px_rgba(27,77,62,0.18)]'
                        : 'bg-bg/60 text-ink/56 hover:bg-emerald-50 hover:text-accent'
                    }`}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-[14px] font-black">{isEn ? getDifficultyLabelLocalized(item.id, true) : item.label}</span>
                      {item.id === 'compatibility' && calculatorSpeciesIds.length > 0 && (
                        <span className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-black ${
                          isActive ? 'bg-white/22 text-white' : 'bg-emerald-100 text-emerald-700'
                        }`}>
                          {calculatorSpeciesIds.length}
                        </span>
                      )}
                    </span>
                    <span className={`mt-1 block text-[10px] font-bold leading-relaxed ${isActive ? 'text-white/64' : 'text-ink/38'}`}>
                      {item.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
        <div className="min-w-0">

      {viewMode === 'scene' ? (
        <SpeciesSceneAtlas
          species={discoverySpecies}
          isEn={isEn}
          getDisplayName={(fish) => getSpeciesNameLocalized(fish, isEn)}
          onSelect={(fish) => openSpeciesDetail(fish, `species-scene-${fish.id}`)}
          onBrowseList={() => changeViewMode('browse')}
          onRefreshDiscoveries={refreshDiscoveries}
          onRestartDiscoveries={restartDiscoveries}
          selectedFishId={selectedFish?.id}
          isDetailOpen={isDetailDrawerOpen}
          discoveryBatch={{
            size: discoverySpecies.length,
            seenCount: discoveryState.sceneSeenIds.length + discoverySpecies.length,
            complete: discoveryState.sceneComplete,
            index: discoveryState.sceneBatchIndex,
          }}
        />
      ) : viewMode === 'browse' ? (
      <div className="flex flex-col gap-2 md:gap-4 max-w-[1440px] mx-auto w-full pt-1 md:pt-0 pb-[calc(100px+env(safe-area-inset-bottom))] md:pb-12">
      {/* ─── Standard Subpage Header (全站统一 1440px 容器与规范动作坞) ─── */}
      <div className="hidden md:block w-full">
        <StandardSubpageHeader
          variant="external"
          hideBackButton={!new URLSearchParams(location.search).has('source')}
          eyebrow={null}
          title={isEn ? 'Explore Species Atlas & Ecosystem.' : '沉浸探索水族生息全景图谱'}
          subtitle={
            isDetailDrawerOpen
              ? undefined
              : isEn
                ? 'Complete scientific profiles, swimming behavior, compatibility matrix, and water requirements for 500+ aquatic species.'
                : '收录 500+ 水族生物的科学参数、游水习性、混养禁忌与真实水景档案。'
          }
          backFallbackPath="/aquarium"
          className={cn("hidden md:flex mb-2", isDetailDrawerOpen && "!p-4 sm:!p-5")}
          actions={
            !isDetailDrawerOpen ? (
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleToggleSearch}
                  aria-label={isEn ? 'Search' : '搜索'}
                  title={isEn ? 'Search' : '搜索'}
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full border shadow-2xs active:scale-95 transition-all cursor-pointer",
                    isSearchOpen ? "border-[#1E3F4B] bg-[#EFF6F8] text-[#1E3F4B]" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  )}
                >
                  <Search className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setActive80Drawer('compatibility')}
                  aria-label={isEn ? 'Compatibility' : '混养测算'}
                  title={isEn ? 'Compatibility' : '混养测算'}
                  className="relative flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-2xs hover:bg-slate-50 active:scale-95 transition-all cursor-pointer"
                >
                  <ArrowLeftRight className="h-4 w-4" />
                  {calculatorSpeciesIds.length > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-amber-500 text-[8.5px] font-mono font-bold text-white">
                      {calculatorSpeciesIds.length}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setActive80Drawer('wishlist')}
                  aria-label={isEn ? 'Wishlist' : '种草清单'}
                  title={isEn ? 'Wishlist' : '种草清单'}
                  className="relative flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-2xs hover:bg-slate-50 active:scale-95 transition-all cursor-pointer"
                >
                  <Heart className={cn("h-4 w-4", wishlistFishIds.size > 0 ? "fill-rose-500 text-rose-500" : "text-slate-700")} />
                  {wishlistFishIds.size > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-rose-500 text-[8.5px] font-mono font-bold text-white">
                      {wishlistFishIds.size}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setActive80Drawer('settings')}
                  aria-label={isEn ? 'Settings' : '设置'}
                  title={isEn ? 'Settings' : '设置'}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-2xs hover:bg-slate-50 active:scale-95 transition-all cursor-pointer"
                >
                  <Settings className="h-4 w-4" />
                </button>
              </div>
            ) : undefined
          }
        />
      </div>

        <div
          id="atlas-toolbar"
          data-workspace-sticky="true"
          data-scrolled={isToolbarScrolled}
          className={cn(
            "atlas-sticky-toolbar relative z-10 md:z-20 scroll-mt-[76px] flex flex-wrap gap-2 md:gap-4 transition-all duration-200 md:items-center md:rounded-[22px] md:border md:border-white/80 md:bg-white/88 md:shadow-sm md:backdrop-blur-md px-0 md:px-3",
            isToolbarScrolled
              ? "py-1.5 md:gap-2.5 md:shadow-md md:border-[#1E3F4B]/15"
              : "py-2 md:py-1.5 sm:p-3 md:gap-3"
          )}
        >
          {isToolbarScrolled && (
            <button
              type="button"
              data-scene-return
              onClick={() => changeViewMode('scene')}
              className="hidden shrink-0 items-center justify-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 font-black text-emerald-800 shadow-sm transition hover:bg-emerald-100 md:inline-flex h-9 px-3 text-[11px]"
            >
              <Sparkles className="h-4 w-4 text-emerald-700" />{isEn ? '3D Scene' : '3D 场景'}
            </button>
          )}
        <div style={{ flex: isToolbarScrolled ? '1 1 240px' : '1 1 420px' }} className={cn("min-w-0 md:mx-auto md:max-w-[620px] min-[1200px]:mx-0 min-[1200px]:max-w-[520px] transition-all", !isSearchOpen ? "hidden" : "w-full block")}>
          <SearchAutocomplete
            value={searchTerm}
            suggestions={atlasSuggestionResult.suggestions}
            selectedSpecies={null}
            placeholder={t('encyclopedia.searchPlaceholder')}
            inputLabel={t('encyclopedia.searchPlaceholder')}
            submitLabel={t('encyclopedia.search')}
            viewDetailsLabel={t('searchPage.viewDetails')}
            reselectLabel={t('searchPage.chooseAgain')}
            speciesGroupLabel={t('searchPage.speciesCandidates')}
            careGroupLabel={t('searchPage.careCandidates')}
            relatedGroupLabel={t('searchPage.relatedSearches')}
            filterGroupLabel={t('searchPage.filterSuggestions')}
            ownedLabel={quantity => t('searchPage.ownedQuantity', { count: quantity })}
            totalSpeciesMatches={atlasSuggestionResult.totalSpeciesMatches}
            viewAllSpeciesLabel={count => t('searchPage.viewAllSpecies', { count })}
            compact={isToolbarScrolled}
            onValueChange={handleSearchTermChange}
            onSelectSuggestion={suggestion => {
              setSelectedSearchSpecies(null);
              if (suggestion.kind === 'species' && suggestion.targetId) {
                const fish = allFishes.find(item => item.id === suggestion.targetId);
                if (fish) {
                  setSearchTerm(fish.name);
                  setShowWishlistOnly(false);
                  setActiveFilters({ ...emptyActiveFilters, keyword: fish.name });
                  setResultPage(0);
                  setFocusedCoverSpeciesId(fish.id);
                  setIsSearchOpen(false);
                  return;
                }
              }
              setSearchTerm(suggestion.query);
              if (suggestion.kind === 'filter') {
                applyFilterLabel(suggestion.query);
                return;
              }
              setActiveFilters(prev => ({ ...prev, keyword: suggestion.query }));
              setResultPage(0);
              window.setTimeout(() => {
                const grid = document.getElementById('atlas-grid') || document.querySelector('[data-species-card]');
                grid?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }, 100);
            }}
            onSubmit={() => {
              submitSearch();
              window.setTimeout(() => {
                const grid = document.getElementById('atlas-grid') || document.querySelector('[data-species-card]');
                grid?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }, 100);
            }}
            onViewSelected={suggestion => {
              const fish = allFishes.find(item => item.id === suggestion.targetId);
              if (fish) openSpeciesDetail(fish, `atlas-search-selected-${fish.id}`);
            }}
            onReselect={() => setSelectedSearchSpecies(null)}
            onViewAllSpecies={() => {
              submitSearch();
              window.setTimeout(() => {
                const grid = document.getElementById('atlas-grid') || document.querySelector('[data-species-card]');
                grid?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }, 100);
            }}
          />
        </div>

        <section style={{ flex: isToolbarScrolled ? '0 1 auto' : '1 1 420px' }} className="mx-auto flex w-full min-w-0 max-w-[720px] flex-col gap-1.5 md:mx-0 md:max-w-none md:w-auto">
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-0.5 w-full md:w-auto md:flex-wrap md:justify-end">
            <button
              type="button"
              onClick={() => {
                setDraftFunctionTag(activeFilters.functionTag);
                setDraftEnvironment(activeFilters.environment);
                setDraftDifficulty(activeFilters.difficulty);
                setDraftHousing(activeFilters.housing);
                setFilterSheetMessage('');
                setIsMoreFilterOpen(true);
              }}
              className={cn(
                "inline-flex shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300 shadow-2xs cursor-pointer",
                isToolbarScrolled ? "h-8 w-8" : "h-9 w-9 md:h-10 md:w-10"
              )}
              aria-label={t('encyclopedia.moreFilters')}
              title={t('encyclopedia.moreFilters')}
              aria-expanded={isMoreFilterOpen}
              aria-controls="atlas-inline-filter-panel"
            >
              <SlidersHorizontal className={isToolbarScrolled ? "h-3.5 w-3.5" : "h-4 w-4"} />
            </button>
            {primaryFunctionFilterOptions.map(({ label, count }) => {
              const isActive = activeFilters.functionTag === label || activeFilters.environment === label;
              return (
                <button
                  key={label}
                  type="button"
                  data-encyclopedia-quick-filter={label}
                  data-result-count={count}
                  title={isEn ? String(count) + ' matching species' : '可筛选 ' + count + ' 种生物'}
                  onClick={() => applyFilterLabel(label)}
                  className={cn(
                    "inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-full border px-3 text-[11.5px] font-medium leading-none transition-colors cursor-pointer",
                    isToolbarScrolled ? "h-8 px-2.5 text-[10px]" : "h-9 px-3 text-[11px] md:h-10 md:px-4 md:text-[12px]",
                    isActive
                      ? 'border-[#1E3F4B] bg-[#1E3F4B] text-white font-bold shadow-xs'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-[#1E3F4B]/30 hover:text-[#1E3F4B]'
                  )}
                >
                  {filterLabelKeys[label] ? t('encyclopedia.' + filterLabelKeys[label]) : label}
                </button>
              );
            })}
          </div>
        </section>

        {isToolbarScrolled && resultItemCount > resultPageSize && (
          <div className="flex shrink-0 items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 ring-1 ring-slate-200">
            <button
              type="button"
              onClick={() => goToResultPage(currentResultPage - 1)}
              disabled={currentResultPage === 0}
              className="flex h-6 w-6 items-center justify-center rounded-full text-slate-700 transition hover:bg-white disabled:pointer-events-none disabled:opacity-30 cursor-pointer"
              aria-label={t('encyclopedia.prevGroup')}
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <span className="px-1 text-[11px] font-black text-slate-900">
              {currentResultPage + 1} / {resultPageCount}
            </span>
            <button
              type="button"
              onClick={() => goToResultPage(currentResultPage + 1)}
              disabled={currentResultPage >= resultPageCount - 1}
              className="flex h-6 w-6 items-center justify-center rounded-full text-slate-700 transition hover:bg-white disabled:pointer-events-none disabled:opacity-30 cursor-pointer"
              aria-label={t('encyclopedia.nextGroup')}
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <div ref={inlineFilterHostRef} style={{ flex: '1 0 100%' }} className="w-full" />

        <div
          id="atlas-results"
          style={{ flex: '1 0 100%' }}
          className={cn(
            "atlas-result-summary mx-0 md:mx-auto flex w-full items-center justify-between gap-2.5 rounded-[14px] bg-slate-50/80 border border-emerald-900/[0.06] px-3.5 py-1.5 transition-all duration-200",
            isToolbarScrolled && "hidden !h-0 !p-0 !m-0 !border-0 overflow-hidden"
          )}
        >
          {/* 左侧：精炼结果计数与轻量清空 */}
          <div className="flex items-center gap-2 min-w-0">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
            <span className="text-[12px] font-bold text-slate-700 truncate">
              {filteredFishes.length > 0 ? (
                <>共 <span className="font-mono text-emerald-800 font-extrabold">{filteredFishes.length}</span> 种匹配物种</>
              ) : (
                <>{resultTitle}</>
              )}
            </span>
            {hasAnyActiveCriteria && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-[11px] font-bold text-emerald-700 hover:text-emerald-900 hover:underline px-1.5 py-0.5 transition-colors cursor-pointer"
              >
                {t('encyclopedia.clear')}
              </button>
            )}
          </div>

          {/* 右侧：紧凑微型翻页胶囊 */}
          {resultItemCount > resultPageSize && (
            <div className="atlas-inline-pager flex items-center gap-1 shrink-0 rounded-full bg-white/95 border border-slate-200/80 px-1 py-0.5 shadow-2xs">
              <button
                type="button"
                onClick={() => goToResultPage(currentResultPage - 1)}
                disabled={currentResultPage === 0}
                className="flex h-5.5 w-5.5 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 disabled:opacity-25 disabled:pointer-events-none transition-colors cursor-pointer"
                aria-label={t('encyclopedia.prevGroup')}
              >
                <ChevronLeft className="h-3 w-3" />
              </button>
              <span className="px-1 font-mono text-[10.5px] font-bold text-slate-700 tabular-nums">
                {currentResultPage + 1} / {resultPageCount}
              </span>
              <button
                type="button"
                onClick={() => goToResultPage(currentResultPage + 1)}
                disabled={currentResultPage >= resultPageCount - 1}
                className="flex h-5.5 w-5.5 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 disabled:opacity-25 disabled:pointer-events-none transition-colors cursor-pointer"
                aria-label={t('encyclopedia.nextGroup')}
              >
                <ChevronRight className="h-3 w-3" />
              </button>
            </div>
          )}
        </div>
      </div>

        <div id="atlas-grid" className="mt-4 grid scroll-mt-[178px] grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 w-full px-0">
          {pagedAtlasItems.map((item) => {
            if (item.kind === 'group') {
              const group = item.group;
              // The search highlight changes the existing card's specimen,
              // never creates an additional cover for a cultivar.
              const fish = group.variants.find(variant => variant.id === focusedCoverSpeciesId)
                || (focusedCoverSpeciesId && getGroupSourceSpeciesIds(group).includes(focusedCoverSpeciesId)
                  ? allFishes.find(species => species.id === focusedCoverSpeciesId) : null)
                || group.representativeSpecies;
              const isOwned = getGroupSourceSpeciesIds(group).some(id => ownedFishIds.has(id));
              const theme = getFishTemperatureTheme(fish.waterTemperature);
              const isInCalculator = calculatorSpeciesIds.includes(fish.id);
              const isMarine = isSaltwaterSpecies(fish);
              const previewVariants = group.variants.slice(0, 3);
              const hiddenVariantCount = Math.max(0, group.variantCount - previewVariants.length);
              const isSelected = selectedGroup?.groupId === group.groupId
                || Boolean(focusedCoverSpeciesId && getGroupSourceSpeciesIds(group).includes(focusedCoverSpeciesId));
              const compactTags = getSpeciesFunctionTags(fish);

              return (
                <div
                  key={group.groupId}
                  data-species-group-card
                  data-focused-cover-species={isSelected && focusedCoverSpeciesId ? focusedCoverSpeciesId : undefined}
                  className={`relative isolate flex min-h-[350px] h-full flex-col gap-2 rounded-[20px] bg-white p-2.5 transition-all duration-300 md:w-full ${
                    isSelected
                      ? 'border border-emerald-500/80 ring-2 ring-emerald-500/20 shadow-[0_12px_28px_-6px_rgba(16,84,65,0.18)] bg-emerald-50/15'
                      : isInCalculator
                        ? 'border border-emerald-500/60 ring-2 ring-emerald-100 shadow-[0_8px_24px_-4px_rgba(16,84,65,0.12)]'
                        : isMarine
                          ? 'border border-sky-200/70 shadow-[0_8px_24px_-4px_rgba(14,116,144,0.08)] hover:border-sky-300'
                          : isOwned
                            ? 'border border-emerald-300/60 shadow-[0_8px_24px_-4px_rgba(16,84,65,0.08)]'
                            : 'border border-emerald-950/[0.06] shadow-[0_6px_20px_-2px_rgba(20,50,40,0.05),0_2px_6px_-1px_rgba(20,50,40,0.03)] hover:shadow-[0_14px_30px_-4px_rgba(16,84,65,0.12)] hover:border-emerald-300/50'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      focusGroupWishlistOnOpenRef.current = true;
                      openSpeciesGroup(group, undefined, `atlas-group-${group.groupId}`);
                    }}
                    className={`absolute left-4 top-4 z-20 flex h-11 w-11 items-center justify-center rounded-full border bg-white/94 shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 ${
                      getGroupSourceSpeciesIds(group).some(id => wishlistFishIds.has(id))
                        ? 'border-rose-200 text-rose-500'
                        : 'border-white text-ink/45 hover:border-rose-100 hover:text-rose-500'
                    }`}
                    aria-label={`选择${group.groupName}的具体变种收藏`}
                    title={isEn ? "Select Variant to Save" : "选择具体变种收藏"}
                  >
                    <Heart className={`h-[18px] w-[18px] ${getGroupSourceSpeciesIds(group).some(id => wishlistFishIds.has(id)) ? 'fill-current' : ''}`} />
                  </button>
                  <button
                    id={`atlas-group-${group.groupId}`}
                    type="button"
                    onClick={() => openSpeciesGroup(group, undefined, `atlas-group-${group.groupId}`)}
                    aria-label={focusedCoverSpeciesId === fish.id ? `查看${fish.name}档案` : `查看${group.groupName}品类`}
                    data-species-card-image-area
                    className={`w-full aspect-square min-h-[150px] flex items-center justify-center overflow-visible relative rounded-[16px] border md:min-h-[170px] ${
                      isInCalculator
                        ? `border-emerald-100 bg-emerald-50/18 ${getSpeciesImageSurfaceClass(fish)}`
                        : isMarine
                          ? 'border-sky-100 bg-sky-50/20'
                          : `border-transparent bg-transparent ${getSpeciesImageSurfaceClass(fish)}`
                    }`}
                  >
                    {group.variantCount > 1 && (
                      <div className="absolute right-2 top-2 z-10 flex items-center gap-1 rounded-full border border-white/90 bg-white/95 py-0.5 pl-1 pr-1.5 shadow-2xs backdrop-blur-xs">
                        <div className="flex items-center -space-x-1.5 shrink-0">
                          {group.variants.slice(0, 2).map((variant) => (
                            <span
                              key={variant.id}
                              className="flex h-5 w-5 items-center justify-center overflow-hidden rounded-full border border-white bg-slate-50"
                            >
                              <ResilientImage
                                src={getSpeciesVisualSources(variant).thumbnail}
                                alt=""
                                className="h-full w-full object-contain p-0.5"
                              />
                            </span>
                          ))}
                        </div>
                        <span className="font-mono text-[10px] font-extrabold text-slate-800 tracking-tight">
                          {group.variantCount}+
                        </span>
                      </div>
                    )}
                    <ResilientImage
                      src={getSpeciesVisualSources(fish).thumbnail}
                      srcSet={`${getSpeciesVisualSources(fish).thumbnail} 256w, ${getSpeciesVisualSources(fish).detail} 768w`}
                      sizes="(max-width: 430px) 46vw, 220px"
                      alt={group.groupName}
                      data-species-image
                      loading="lazy"
                      decoding="async"
                      className={`h-full w-full object-contain p-[6%] transition-opacity duration-300 ${getSpeciesImageClass(fish)}`}
                      referrerPolicy="no-referrer"
                    />
                  </button>
                  <div className="flex min-h-0 flex-1 flex-col gap-1.5">
                    <div className="min-w-0">
                      <button type="button" onClick={() => openSpeciesGroup(group, undefined, `atlas-group-${group.groupId}`)} className="block w-full text-left cursor-pointer">
                        <h2 className="font-serif text-[13.5px] leading-tight text-slate-800 font-semibold whitespace-normal break-words [overflow-wrap:anywhere] hover:text-emerald-800 transition-colors">
                          {focusedCoverSpeciesId === fish.id ? fish.name : group.groupName}
                        </h2>
                      </button>
                      <p className="mt-0.5 line-clamp-1 text-[10px] font-serif italic text-slate-400 leading-snug">
                        {fish.scientificName || getSpeciesRole(fish)}
                      </p>
                    </div>

                    {/* Standardized Scientific Badges (No Text Duplication) */}
                    <div className="flex min-h-[40px] max-h-[40px] flex-wrap content-start gap-1 overflow-hidden">
                      <span className={`inline-flex items-center gap-1 px-1.5 py-0.2 text-[9.5px] font-medium border rounded-full ${
                        fish.difficulty === 'Easy'
                          ? 'bg-slate-100 text-slate-700 border-slate-200/80'
                          : fish.difficulty === 'Medium'
                            ? 'bg-amber-50 text-amber-800 border-amber-200/80'
                            : 'bg-rose-50 text-rose-800 border-rose-200/80'
                      }`}>
                        <span className="font-mono text-[8.5px]">{fish.difficulty === 'Easy' ? '●○○' : fish.difficulty === 'Medium' ? '●●○' : '●●●'}</span>
                        <span>{fish.difficulty === 'Easy' ? (isEn ? 'Easy' : '易养') : fish.difficulty === 'Medium' ? (isEn ? 'Med' : '进阶') : (isEn ? 'Hard' : '特护')}</span>
                      </span>

                      <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.2 text-[9.5px] font-medium border rounded-full ${
                        theme.needsHeater
                          ? 'bg-orange-50 text-orange-950 border-orange-200/80'
                          : 'bg-teal-50 text-teal-950 border-teal-200/80'
                      }`}>
                        <span>{theme.needsHeater ? '🔥' : '❄️'}</span>
                        <span>{theme.needsHeater ? (isEn ? 'Heater' : '需加热') : (isEn ? 'Room Temp' : '耐常温')}</span>
                      </span>

                      {(() => {
                        const dietRaw = (fish.feedingProfile?.dietType || fish.feedingProfile?.feedingType || fish.diet || '').toLowerCase();
                        const isCarnivore = /肉|活饵|predat|carniv/i.test(dietRaw);
                        const isHerbivore = /草|藻|algae|herbiv/i.test(dietRaw);
                        return (
                          <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.2 text-[9.5px] font-medium border rounded-full ${
                            isCarnivore ? 'bg-rose-50 text-rose-950 border-rose-200/80' : isHerbivore ? 'bg-lime-50 text-lime-950 border-lime-200/80' : 'bg-slate-100 text-slate-700 border-slate-200/80'
                          }`}>
                            <span>{isCarnivore ? '🥩' : isHerbivore ? '🌿' : '🌾'}</span>
                            <span>{isCarnivore ? (isEn ? 'Carnivore' : '肉食') : isHerbivore ? (isEn ? 'Herbivore' : '草食') : (isEn ? 'Omnivore' : '杂食')}</span>
                          </span>
                        );
                      })()}

                      {compactTags.filter(t => !/加热/i.test(t)).slice(0, 1).map(tag => (
                        <span key={tag} className={`px-1.5 py-0.2 text-[9.5px] font-medium border rounded-full ${
                          tag === '建议单养'
                            ? 'bg-red-50 text-red-600 border-red-100'
                            : tag === '谨慎混养'
                              ? 'bg-amber-50 text-amber-700 border-amber-100'
                              : 'bg-slate-100 text-slate-700 border-slate-200/80'
                        }`}>
                          {filterLabelKeys[tag] ? t('encyclopedia.' + filterLabelKeys[tag]) : tag}
                        </span>
                      ))}
                    </div>

                    {/* Bottom Action Dock: 主流行业标准按钮 (双向箭头混养 + 圆圈加号入缸) */}
                    <div className="mt-auto flex items-center justify-end gap-1.5 pt-1">
                      {/* 1. 混养测算 (主流双向对比胶囊) */}
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          handleAddToCalculator(fish, event.currentTarget);
                        }}
                        className={`flex h-7.5 items-center gap-1 px-2 shrink-0 rounded-full text-[11px] font-bold transition-all duration-200 active:scale-95 cursor-pointer ${
                          isInCalculator
                            ? 'bg-[#1E3F4B] text-white shadow-xs ring-2 ring-[#1E3F4B]/20'
                            : 'bg-white text-slate-700 hover:bg-[#EFF6F8] hover:text-[#1E3F4B] border border-slate-200 shadow-2xs'
                        }`}
                        title={isInCalculator ? (isEn ? "Added to Mix" : "已加入混养测算") : (isEn ? "Add to Mix" : "混养测算")}
                        aria-label={isInCalculator ? (isEn ? "Added to Mix" : "已加入混养测算") : (isEn ? "Add to Mix" : "混养测算")}
                      >
                        {isInCalculator ? (
                          <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                        ) : (
                          <ArrowLeftRight className="h-3.5 w-3.5 stroke-[2]" />
                        )}
                        <span>{isInCalculator ? (isEn ? "Added" : "已加") : (isEn ? "Mix" : "混养")}</span>
                      </button>

                      {/* 2. 入缸符号 (主流标准圆圈加号) */}
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          handleAddToTank(fish);
                        }}
                        className="flex h-7.5 w-7.5 shrink-0 items-center justify-center rounded-full bg-white text-slate-700 hover:bg-[#1E3F4B] hover:text-white border border-slate-200 shadow-2xs transition-all duration-200 active:scale-90 cursor-pointer"
                        title={isEn ? "Add to Tank" : "选鱼入缸"}
                        aria-label={isEn ? "Add to Tank" : "选鱼入缸"}
                      >
                        <Plus className="h-3.5 w-3.5 stroke-[2.2]" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            }
            const fish = item.fish;
            const isOwned = ownedFishIds.has(fish.id);
            const imageClass = isOwned ? 'opacity-100' : 'opacity-90';
            const theme = getFishTemperatureTheme(fish.waterTemperature);
            const isInCalculator = calculatorSpeciesIds.includes(fish.id);
            const isMarine = isSaltwaterSpecies(fish);
            const compactTags = getSpeciesFunctionTags(fish);

            return (
              <div 
                key={fish.id} 
                data-species-card
                data-focused-cover-species={focusedCoverSpeciesId === fish.id ? fish.id : undefined}
                className={`relative isolate flex min-h-[350px] h-full flex-col gap-2 rounded-[20px] bg-white p-2.5 transition-all duration-300 md:w-full ${
                  isInCalculator
                    ? 'border border-emerald-500/60 ring-2 ring-emerald-100 shadow-[0_8px_24px_-4px_rgba(16,84,65,0.12)]'
                    : isMarine
                      ? 'border border-sky-200/70 shadow-[0_8px_24px_-4px_rgba(14,116,144,0.08)] hover:border-sky-300'
                      : isOwned
                        ? 'border border-emerald-300/60 shadow-[0_8px_24px_-4px_rgba(16,84,65,0.08)]'
                        : 'border border-emerald-950/[0.06] shadow-[0_6px_20px_-2px_rgba(20,50,40,0.05),0_2px_6px_-1px_rgba(20,50,40,0.03)] hover:shadow-[0_14px_30px_-4px_rgba(16,84,65,0.12)] hover:border-emerald-300/50'
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleWishlistToggle(fish)}
                  aria-pressed={wishlistFishIds.has(fish.id)}
                  aria-label={wishlistFishIds.has(fish.id) ? t('encyclopedia.wishlistRemoved', { name: fish.name }) : t('encyclopedia.wishlistAdded', { name: fish.name })}
                  title={wishlistFishIds.has(fish.id) ? t('encyclopedia.wishlistRemoved', { name: fish.name }) : t('encyclopedia.wishlistAdded', { name: fish.name })}
                  className={`absolute left-4 top-4 z-20 flex h-11 w-11 items-center justify-center rounded-full border bg-white/94 shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 ${
                    wishlistFishIds.has(fish.id)
                      ? 'border-rose-200 text-rose-500'
                      : 'border-white text-ink/45 hover:border-rose-100 hover:text-rose-500'
                  }`}
                >
                  <Heart className={`h-[18px] w-[18px] ${wishlistFishIds.has(fish.id) ? 'fill-current' : ''}`} />
                </button>
                <button
                  type="button"
                  id={`atlas-species-${fish.id}`}
                  onClick={() => openSpeciesDetail(fish, `atlas-species-${fish.id}`)}
                  aria-label={`查看${fish.name}档案`}
                  data-species-card-image-area
                  className={`w-full aspect-square min-h-[150px] flex items-center justify-center overflow-visible relative rounded-[16px] border md:min-h-[170px] cursor-pointer ${
                  isInCalculator
                    ? `border-emerald-100 bg-emerald-50/18 ${getSpeciesImageSurfaceClass(fish)}`
                    : isMarine
                      ? 'border-sky-100 bg-sky-50/20'
                      : `border-transparent bg-transparent ${getSpeciesImageSurfaceClass(fish)}`
                }`}
                >
                  {isInCalculator && (
                    <span className="absolute right-1.5 top-1.5 z-10 rounded-full bg-emerald-600 px-1.5 py-0.5 text-[9px] font-black text-white shadow-sm">
                      {t('encyclopedia.selectedInCalc')}
                    </span>
                  )}
                  {isMarine && !isInCalculator && (
                    <span className="absolute right-1.5 top-1.5 z-10 rounded-full border border-sky-100 bg-white/92 px-1.5 py-0.5 text-[9px] font-black text-sky-700 shadow-sm">
                      {t('encyclopedia.marineTag')}
                    </span>
                  )}
                  <ResilientImage
                    src={getSpeciesVisualSources(fish).thumbnail}
                    srcSet={`${getSpeciesVisualSources(fish).thumbnail} 256w, ${getSpeciesVisualSources(fish).detail} 768w`}
                    sizes="(max-width: 430px) 46vw, 220px"
                    alt={getSpeciesNameLocalized(fish, isEn)} 
                    data-species-image
                    loading="lazy"
                    decoding="async"
                    className={`h-full w-full object-contain p-[6%] transition-opacity duration-300 ${imageClass} ${getSpeciesImageClass(fish)}`}
                    referrerPolicy="no-referrer"
                  />
                </button>
              <div className="flex min-h-0 flex-1 flex-col gap-1.5">
                <div className="min-w-0">
                  <button type="button" onClick={() => openSpeciesDetail(fish, `atlas-species-${fish.id}`)} className="block w-full text-left cursor-pointer">
                    <h2 className="font-serif text-[13.5px] leading-tight text-slate-800 font-semibold whitespace-normal break-words [overflow-wrap:anywhere] hover:text-emerald-800 transition-colors">
                      {getSpeciesNameLocalized(fish, isEn)}
                    </h2>
                  </button>
                  <p className="mt-0.5 line-clamp-1 text-[10px] font-serif italic text-slate-400 leading-snug">{fish.scientificName || getSpeciesRole(fish)}</p>
                </div>
                <div className="flex min-h-[40px] max-h-[40px] flex-wrap content-start gap-1 overflow-hidden">
                  {/* Difficulty Meter Pill */}
                  <span className={`inline-flex items-center gap-1 px-1.5 py-0.2 text-[9.5px] font-medium border rounded-full ${
                    fish.difficulty === 'Easy'
                      ? 'bg-slate-100 text-slate-700 border-slate-200/80'
                      : fish.difficulty === 'Medium'
                        ? 'bg-amber-50 text-amber-800 border-amber-200/80'
                        : 'bg-rose-50 text-rose-800 border-rose-200/80'
                  }`}>
                    <span className="font-mono text-[8.5px]">{fish.difficulty === 'Easy' ? '●○○' : fish.difficulty === 'Medium' ? '●●○' : '●●●'}</span>
                    <span>{fish.difficulty === 'Easy' ? (isEn ? 'Easy' : '易养') : fish.difficulty === 'Medium' ? (isEn ? 'Med' : '进阶') : (isEn ? 'Hard' : '特护')}</span>
                  </span>

                  {/* Thermal Heating Pill */}
                  <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.2 text-[9.5px] font-medium border rounded-full ${
                    theme.needsHeater
                      ? 'bg-orange-50 text-orange-950 border-orange-200/80'
                      : 'bg-teal-50 text-teal-950 border-teal-200/80'
                  }`}>
                    <span>{theme.needsHeater ? '🔥' : '❄️'}</span>
                    <span>{theme.needsHeater ? (isEn ? 'Heater' : '需加热') : (isEn ? 'Room Temp' : '耐常温')}</span>
                  </span>

                  {/* Diet & Feeding Pill */}
                  {(() => {
                    const dietRaw = (fish.feedingProfile?.dietType || fish.feedingProfile?.feedingType || fish.diet || '').toLowerCase();
                    const isCarnivore = /肉|活饵|predat|carniv/i.test(dietRaw);
                    const isHerbivore = /草|藻|algae|herbiv/i.test(dietRaw);
                    return (
                      <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.2 text-[9.5px] font-medium border rounded-full ${
                        isCarnivore ? 'bg-rose-50 text-rose-950 border-rose-200/80' : isHerbivore ? 'bg-lime-50 text-lime-950 border-lime-200/80' : 'bg-slate-100 text-slate-700 border-slate-200/80'
                      }`}>
                        <span>{isCarnivore ? '🥩' : isHerbivore ? '🌿' : '🌾'}</span>
                        <span>{isCarnivore ? (isEn ? 'Carnivore' : '肉食') : isHerbivore ? (isEn ? 'Herbivore' : '草食') : (isEn ? 'Omnivore' : '杂食')}</span>
                      </span>
                    );
                  })()}

                  {/* Functional Tags */}
                  {compactTags.filter(t => !/加热/i.test(t)).slice(0, 1).map(tag => (
                    <span key={tag} className={`px-1.5 py-0.2 text-[9.5px] font-medium border rounded-full ${
                      tag === '建议单养'
                        ? 'bg-red-50 text-red-600 border-red-100'
                        : tag === '谨慎混养'
                          ? 'bg-amber-50 text-amber-700 border-amber-100'
                          : 'bg-slate-100 text-slate-700 border-slate-200/80'
                    }`}>
                      {filterLabelKeys[tag] ? t('encyclopedia.' + filterLabelKeys[tag]) : tag}
                    </span>
                  ))}
                </div>
                {/* Bottom Pure Symbol Action Dock (Duotone Scale + Plus) */}
                <div className="mt-auto flex items-center justify-end gap-1.5 pt-1">
                  {/* 1. 混养测算 (主流双向对比胶囊) */}
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      handleAddToCalculator(fish, event.currentTarget);
                    }}
                    className={`flex h-7.5 items-center gap-1 px-2 shrink-0 rounded-full text-[11px] font-bold transition-all duration-200 active:scale-95 cursor-pointer ${
                      isInCalculator
                        ? 'bg-[#1E3F4B] text-white shadow-xs ring-2 ring-[#1E3F4B]/20'
                        : 'bg-white text-slate-700 hover:bg-[#EFF6F8] hover:text-[#1E3F4B] border border-slate-200 shadow-2xs'
                    }`}
                    title={isInCalculator ? (isEn ? "Added to Mix" : "已加入混养测算") : (isEn ? "Add to Mix" : "混养测算")}
                    aria-label={isInCalculator ? (isEn ? "Added to Mix" : "已加入混养测算") : (isEn ? "Add to Mix" : "混养测算")}
                  >
                    {isInCalculator ? (
                      <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                    ) : (
                      <ArrowLeftRight className="h-3.5 w-3.5 stroke-[2]" />
                    )}
                    <span>{isInCalculator ? (isEn ? "Added" : "已加") : (isEn ? "Mix" : "混养")}</span>
                  </button>

                  {/* 2. 入缸符号 (主流标准圆圈加号) */}
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      handleAddToTank(fish);
                    }}
                    className="flex h-7.5 w-7.5 shrink-0 items-center justify-center rounded-full bg-white text-slate-700 hover:bg-[#1E3F4B] hover:text-white border border-slate-200 shadow-2xs transition-all duration-200 active:scale-90 cursor-pointer"
                    title={isEn ? "Add to Tank" : "选鱼入缸"}
                    aria-label={isEn ? "Add to Tank" : "选鱼入缸"}
                  >
                    <Plus className="h-3.5 w-3.5 stroke-[2.2]" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {resultItemCount > resultPageSize && (
        <div id="atlas-pagination-bottom" className="mt-5 flex w-full justify-center">
          <div className="grid w-full max-w-[390px] grid-cols-[36px_36px_minmax(48px,1fr)_36px_36px] items-center gap-1 rounded-full border border-white/80 bg-white/88 px-1.5 py-1.5 shadow-sm backdrop-blur-sm sm:grid-cols-[44px_44px_minmax(64px,1fr)_44px_44px] sm:gap-1.5 sm:px-2 sm:py-2 md:hidden">
            <button
              type="button"
              onClick={() => goToResultPage(0)}
              disabled={currentResultPage === 0}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-white text-ink/70 disabled:bg-bg disabled:text-ink/25 sm:h-11 sm:w-11"
              aria-label={t('encyclopedia.firstPage')}
              title={t('encyclopedia.firstPageLabel')}
            >
              <ChevronsLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => goToResultPage(currentResultPage - 1)}
              disabled={currentResultPage === 0}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-white text-ink/70 disabled:bg-bg disabled:text-ink/25 sm:h-11 sm:w-11"
              aria-label={t('encyclopedia.prevPageLabel')}
              title={t('encyclopedia.prevPageLabel')}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="rounded-full bg-emerald-50 px-2 py-2 text-center text-[12px] font-black tabular-nums text-emerald-800 ring-1 ring-emerald-100">
              {currentResultPage + 1} / {resultPageCount}
            </div>
            <button
              type="button"
              onClick={() => goToResultPage(currentResultPage + 1)}
              disabled={currentResultPage >= resultPageCount - 1}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-white text-ink/70 disabled:bg-bg disabled:text-ink/25 sm:h-11 sm:w-11"
              aria-label={t('encyclopedia.nextPageLabel')}
              title={t('encyclopedia.nextPageLabel')}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => goToResultPage(resultPageCount - 1)}
              disabled={currentResultPage >= resultPageCount - 1}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-white text-ink/70 disabled:bg-bg disabled:text-ink/25 sm:h-11 sm:w-11"
              aria-label={t('encyclopedia.lastPage')}
              title={t('encyclopedia.lastPageLabel')}
            >
              <ChevronsRight className="h-4 w-4" />
            </button>
          </div>
          <div className="hidden max-w-full items-center gap-2 rounded-full border border-white/80 bg-white/88 px-4 py-3 shadow-sm backdrop-blur-sm md:inline-flex">
            <button type="button" onClick={() => goToResultPage(currentResultPage - 1)} disabled={currentResultPage === 0} className="flex h-11 min-w-[112px] items-center justify-center gap-1.5 rounded-full border border-border bg-white px-4 text-[13px] font-black text-ink/70 disabled:bg-bg disabled:text-ink/28"><ChevronLeft className="h-4 w-4" />{t('encyclopedia.prevGroup')}</button>
            <div className="min-w-[104px] rounded-full bg-emerald-50 px-4 py-2 text-center text-[12px] font-black text-emerald-800 ring-1 ring-emerald-100">{t('encyclopedia.showingGroupCount', { current: currentResultPage + 1, total: resultPageCount })}</div>
            <button type="button" onClick={() => goToResultPage(currentResultPage + 1)} disabled={currentResultPage >= resultPageCount - 1} className="flex h-11 min-w-[112px] items-center justify-center gap-1.5 rounded-full border border-border bg-white px-4 text-[13px] font-black text-ink/70 disabled:bg-bg disabled:text-ink/28">{t('encyclopedia.nextGroup')}<ChevronRight className="h-4 w-4" /></button>
          </div>
        </div>
      )}

      {filteredFishes.length === 0 && (
        <div className="rounded-[18px] border border-dashed border-border bg-bg px-5 py-12 text-center">
          <div className="text-[15px] font-black text-ink">{showWishlistOnly ? t('encyclopedia.emptyWishlist') : t('encyclopedia.noResultsFound')}</div>
          <div className="mx-auto mt-2 max-w-[260px] text-[12px] font-medium leading-relaxed text-ink/55">
            {showWishlistOnly ? t('encyclopedia.emptyWishlistDesc') : t('encyclopedia.noResultsFoundDesc')}
          </div>
          {!showWishlistOnly && resultFilterLabels.length > 0 && (
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {resultFilterLabels.map(label => (
                <span key={label} className="rounded-full bg-white px-3 py-1 text-[11px] font-black text-ink/50 ring-1 ring-border">
                  {formatFilterLabel(label)}
                </span>
              ))}
            </div>
          )}
          {!showWishlistOnly && (hasAnyActiveCriteria || resultFilterLabels.length > 0) && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 inline-flex h-10 items-center justify-center rounded-full bg-[#1E3F4B] px-5 text-[12px] font-bold text-white hover:bg-[#2A5B6C] transition-colors shadow-xs cursor-pointer"
            >
              {t('encyclopedia.clearFiltersBtn')}
            </button>
          )}
        </div>
      )}

      {calculatorSpeciesIds.length > 0 && (viewMode as string) === 'compatibility' && (
        <div
          id="calculator-sticky-target"
          className={`order-[2] sticky bottom-[calc(76px+env(safe-area-inset-bottom))] md:bottom-4 z-40 mx-4 md:mx-0 rounded-[18px] border p-3 shadow-[0_12px_32px_rgba(15,23,42,0.14)] backdrop-blur-md transition-all ${
            calculatorPulse
              ? 'border-[#1E3F4B] bg-[#EFF6F8]/98 ring-2 ring-[#1E3F4B]/20'
              : 'border-slate-200 bg-white/98'
          }`}
        >
          <div className="mb-1.5 flex items-center justify-between text-[11.5px] font-bold text-slate-800">
            <div className="flex items-center gap-1.5">
              <span>{t('encyclopedia.miniCalcTitle')}</span>
              <span className={`inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-full px-1.5 text-[9.5px] font-bold transition-all ${calculatorPulse ? 'scale-110 bg-[#1E3F4B] text-white' : 'bg-[#EFF6F8] text-[#1E3F4B]'}`}>{calculatorSpeciesIds.length}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setCalculatorSpeciesIds([]);
                setCompatibilitySelection([]);
              }}
              className="text-[10px] font-medium text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
            >
              清空
            </button>
          </div>
          {miniCompatibilityResult ? (
            <VisualResultMini
              status={miniCompatibilityResult.status}
              subjects={miniVisualSubjects}
              summary={miniCompatibilityResult.summary}
              onOpen={() => {
                setCompatibilitySelection(calculatorSpeciesIds);
                trackSessionEvent('mini_open_full', { action: 'open', status: miniCompatibilityResult.status, entry: 'encyclopedia' });
                const firstFish = fishData.find(f => f.id === calculatorSpeciesIds[0]);
                if (firstFish) {
                  openSpeciesDetail(firstFish);
                  setIsCompatibilityClashOpen(true);
                } else {
                  setViewMode('compatibility');
                }
              }}
            />
          ) : (
            <div className="flex items-center justify-between gap-3">
              <p className="text-[10.5px] font-normal leading-relaxed text-slate-500">{calculatorFeedback || t('encyclopedia.miniCalcHint')}</p>
              <span className="shrink-0 text-[10.5px] font-semibold text-[#1E3F4B]">{t('encyclopedia.continueSelecting')}</span>
            </div>
          )}
        </div>
      )}
      {flyingThumbnail && (
        <div
          className="pointer-events-none fixed z-[90] flex h-16 w-16 items-center justify-center rounded-full border-2 border-emerald-300 bg-white p-1.5 shadow-2xl transition-all duration-700 ease-out"
          style={{
            left: 0,
            top: 0,
            transform: `translate3d(${flyingThumbnail.active ? flyingThumbnail.to.x : flyingThumbnail.from.x}px, ${flyingThumbnail.active ? flyingThumbnail.to.y : flyingThumbnail.from.y}px, 0) scale(${flyingThumbnail.active ? 0.42 : 1})`,
            opacity: flyingThumbnail.active ? 0.25 : 1,
          }}
          aria-hidden="true"
        >
          <img src={flyingThumbnail.src} alt={flyingThumbnail.name} className="h-full w-full object-contain" referrerPolicy="no-referrer" />
        </div>
      )}
      </div>
      ) : null}
      {viewMode === 'compatibility' && (
        <div id="compatibility-calculator" className="scroll-mt-6 max-w-6xl mx-auto w-full flex flex-col gap-2 md:gap-6">
          <StandardSubpageHeader
            className="hidden md:flex"
            variant="card"
            eyebrow={isEn ? 'COMPATIBILITY ENGINE · 混养预测' : '智能混养计算器 · 科学裁决'}
            title={isEn ? 'Cross-Species Compatibility & Risk Diagnosis' : '水族混养冲突与生态兼容诊断'}
            subtitle={
              isEn
                ? 'Simulate predation risks, territorial boundaries, water parameters overlap, and temperature conflict before buying livestock.'
                : '入缸前推演领地争端、体型吞食、水质酸碱温差与生态位冲突，防患于未然。'
            }
            backFallbackPath="/encyclopedia?mode=browse"
            actions={
              <button
                type="button"
                onClick={() => setViewMode('browse')}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-[11px] font-bold text-slate-700 shadow-2xs hover:border-[#1E3F4B]/40 hover:bg-[#EFF6F8] hover:text-[#1E3F4B] transition-all cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-[#1E3F4B]" />
                <span>{isEn ? 'Back to Atlas' : '返回浏览图鉴'}</span>
              </button>
            }
          />
        <CompatibilityRiskCalculator
          speciesIds={calculatorSpeciesIds}
          onSpeciesIdsChange={setCalculatorSpeciesIds}
          preferredSpeciesIds={Array.from(ownedFishIds)}
          aquariums={aquariumSnapshots}
          activeAquariumId={targetAquariumId || currentAquarium?.id}
          onAquariumChange={setTargetAquariumId}
          onAddToAquarium={addCompatibilitySpeciesToAquarium}
          onRequestTankInfo={(missingRuleCodes, aquariumId) => {
            const panel = getCompatibilityTankSettingsPanel(missingRuleCodes);
            if (!panel) return;
            navigateToRoute(taskRoutes.aquarium.settingsForCompatibility(panel, aquariumId, calculatorSpeciesIds));
          }}
          onViewAquarium={() => navigateToView('/aquarium')}
          onBrowseAtlas={() => {
            setViewMode('browse');
            void navigateToSection('atlas-toolbar', { updateHash: false });
          }}
        />
        </div>
      )}
        </div>
      </div>

      <Dialog open={!!selectedGroup} onOpenChange={(open) => !open && closeAtlasDetail()}>
        <AdaptiveDetailContent showCloseButton={false}>
          {selectedGroup && selectedGroupVariant && (() => {
            const isFavorite = wishlistFishIds.has(selectedGroupVariant.id);
            const isInCalc = calculatorSpeciesIds.includes(selectedGroupVariant.id);
            return (
              <div className="flex min-h-0 flex-1 flex-col">
                {/* 1. 弹窗顶栏：统一精致圆形返回图标 + 物种组名与编号 + 关闭图标 */}
                <DialogHeader className="sticky top-0 z-20 flex flex-row items-center justify-between gap-2 border-b border-border/70 bg-white/95 px-3.5 sm:px-5 py-2 backdrop-blur-md">
                  <div className="flex items-center gap-2 min-w-0 shrink-0">
                    <button
                      type="button"
                      onClick={() => closeAtlasDetail()}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-2xs hover:border-[#1E3F4B]/40 hover:bg-[#EFF6F8] hover:text-[#1E3F4B] active:scale-95 transition-all cursor-pointer"
                      aria-label="返回"
                      title="返回"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <div className="min-w-0">
                      <DialogTitle className="text-[13.5px] sm:text-[14.5px] font-bold text-slate-800 leading-tight truncate">
                        {selectedGroupVariant.name}
                      </DialogTitle>
                      <DialogDescription className="font-mono text-[9px] font-medium text-slate-400 truncate">
                        No.{selectedGroupVariant.id.replace('sp_', '')}{selectedGroup.variantCount > 1
                          ? ` · ${selectedGroup.groupName !== selectedGroupVariant.name ? `${selectedGroup.groupName} · ` : ''}${selectedGroup.variantCount} ${isEn ? 'variants' : '个品系'}`
                          : ` · ${isEn ? 'Species profile' : '物种档案'}`}
                      </DialogDescription>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 min-w-0 justify-end flex-1">
                    {/* 下滑时直接固定到右上角空白区域的变种品系图标轨 */}
                    {selectedGroup.variants.length > 1 && (
                      <div className={`flex items-center gap-1 overflow-x-auto scrollbar-none py-0.5 px-0.5 max-w-[190px] sm:max-w-[340px] transition-all duration-300 ${
                        isModalScrolled
                          ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
                          : 'opacity-0 -translate-y-1 scale-95 pointer-events-none sm:opacity-100 sm:translate-y-0 sm:scale-100 sm:pointer-events-auto'
                      }`}>
                        {selectedGroup.variants.map((variant, idx) => {
                          const active = variant.id === selectedGroupVariant.id;
                          const displayName = getSpecimenVariantDisplayName(variant, selectedGroup, idx);
                          return (
                            <button
                              key={variant.id}
                              type="button"
                              title={displayName}
                              aria-label={displayName}
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setSelectedVariantId(variant.id);
                              }}
                              className={`relative flex h-7 w-7 sm:h-7.5 sm:w-7.5 shrink-0 items-center justify-center rounded-full border transition-all cursor-pointer ${
                                active
                                  ? 'border-2 border-emerald-600 bg-white shadow-2xs ring-2 ring-emerald-500/25 scale-105'
                                  : 'border-slate-200/80 bg-slate-50 hover:bg-white hover:border-slate-300'
                              }`}
                            >
                              <span className="h-full w-full flex items-center justify-center overflow-hidden rounded-full p-0.5 pointer-events-none">
                                <ResilientImage
                                  src={getSpeciesVisualSources(variant).thumbnail}
                                  alt={displayName}
                                  className="h-full w-full object-contain"
                                />
                              </span>
                              {active && (
                                <span className="absolute -bottom-0.5 h-1.5 w-1.5 rounded-full bg-emerald-600 ring-1 ring-white" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => closeAtlasDetail()}
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 transition-colors cursor-pointer"
                      aria-label="关闭"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </DialogHeader>

                {/* 2. 弹窗滚动主体：选择变种后，下方直接展示该变种的完整档案 */}
                <div 
                  onScroll={(e) => {
                    const scrolled = e.currentTarget.scrollTop > 60;
                    if (scrolled !== isModalScrolled) setIsModalScrolled(scrolled);
                  }}
                  className="modalBody app-scrollbar-hidden flex-1 overflow-y-auto px-3.5 sm:px-5 py-3 space-y-3 max-w-3xl mx-auto w-full"
                >
                  {/* 品系/变种小图标切换轨（纯图标头像，点开后下方展示对应信息） */}
                  {selectedGroup.variants.length > 1 && (
                    <div className="rounded-[14px] border border-slate-200/80 bg-slate-50/80 p-2.5 shadow-2xs">
                      <div className="flex items-center justify-between mb-1.5 px-0.5">
                        <span className="text-[10.5px] font-bold text-slate-700 flex items-center gap-1.5">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          <span>{isEn ? 'Variants' : '品系 / 变种选择'}</span>
                          <span className="text-[9px] font-mono text-slate-400">({selectedGroup.variantCount})</span>
                        </span>
                        <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-50/80 border border-emerald-200/60 rounded-full px-2 py-0.5">
                          {selectedGroupVariant.name}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-0.5 px-0.5">
                        {selectedGroup.variants.map((variant, idx) => {
                          const active = variant.id === selectedGroupVariant.id;
                          const displayName = getSpecimenVariantDisplayName(variant, selectedGroup, idx);
                          return (
                            <button
                              key={variant.id}
                              type="button"
                              title={displayName}
                              aria-label={displayName}
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setSelectedVariantId(variant.id);
                              }}
                              className={`group relative flex h-9.5 w-9.5 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-[10px] border transition-all cursor-pointer ${
                                active
                                  ? 'border-2 border-emerald-600 bg-white ring-2 ring-emerald-500/25 shadow-2xs scale-105'
                                  : 'border-slate-200 bg-white/70 hover:bg-white hover:border-slate-300'
                              }`}
                            >
                              <span className="h-full w-full flex items-center justify-center overflow-hidden rounded-[8px] p-0.5 pointer-events-none">
                                <ResilientImage
                                  src={getSpeciesVisualSources(variant).thumbnail}
                                  alt={displayName}
                                  className="h-full w-full object-contain"
                                />
                              </span>
                              {active && (
                                <span className="absolute -bottom-1 h-1.5 w-1.5 rounded-full bg-emerald-600 ring-1 ring-white" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* ─── 核心：所选变种的完整档案 ─── */}
                  <section className="space-y-2.5">
                    {/* 标本大图与视觉特征区 */}
                    <div className="relative overflow-hidden rounded-[16px] border border-slate-200/90 bg-white p-3.5 sm:p-4 shadow-2xs text-center">
                      <div className="relative mx-auto my-1 flex h-[150px] sm:h-[180px] w-full max-w-md items-center justify-center">
                        <button
                          type="button"
                          onClick={() => openSpeciesPreview(selectedGroupVariant)}
                          className="group relative flex h-full w-full items-center justify-center cursor-zoom-in"
                          aria-label={`放大查看${selectedGroupVariant.name}`}
                        >
                          <ResilientImage
                            key={selectedGroupVariant.id}
                            src={getSpeciesVisualSources(selectedGroupVariant).detail}
                            alt={selectedGroupVariant.name}
                            className="max-h-full max-w-[85%] object-contain drop-shadow-[0_8px_16px_rgba(20,20,15,0.08)] transition-transform duration-300 group-hover:scale-105"
                          />
                          <span className="absolute bottom-1 right-2 rounded-full border border-black/10 bg-white/90 px-1.5 py-0.2 font-mono text-[8.5px] font-medium text-slate-600 shadow-2xs backdrop-blur-xs">
                            {isEn ? 'Enlarge' : '查看大图'}
                          </span>
                        </button>
                      </div>

                      <h3 className="text-[16px] sm:text-[18px] font-bold text-slate-900 tracking-tight leading-tight">
                        {selectedGroupVariant.name}
                      </h3>
                      <p className="mt-0.5 text-[10.5px] font-normal italic text-slate-400">
                        {selectedGroupVariant.scientificName}
                      </p>

                      <div className="mt-2 flex flex-wrap items-center justify-center gap-1">
                        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9.5px] font-medium ${
                          selectedGroupVariant.difficulty === 'Easy'
                            ? 'bg-emerald-100 text-emerald-800'
                            : selectedGroupVariant.difficulty === 'Medium'
                              ? 'bg-sky-100 text-sky-800'
                              : 'bg-amber-100 text-amber-800'
                        }`}>
                          {getDifficultyLabel(selectedGroupVariant.difficulty)}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[9.5px] font-medium text-slate-700">
                          {selectedGroupVariant.waterType === 'saltwater' ? '海水' : selectedGroupVariant.waterType === 'brackish' ? '汽水' : '淡水'} · {selectedGroupVariant.temperament === 'Peaceful' ? '温和' : selectedGroupVariant.temperament === 'Aggressive' ? '好斗' : '有领地性'}
                        </span>
                        {getFishTemperatureTheme(selectedGroupVariant.waterTemperature).needsHeater && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 border border-rose-200/80 px-2 py-0.5 text-[9.5px] font-semibold text-rose-700">
                            <span>🔥</span>
                            <span>需加热</span>
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[9.5px] font-medium text-slate-700">
                          {selectedGroupVariant.housingMode || '自然生息'}
                        </span>
                      </div>
                    </div>

                    {/* 完整档案 1：专业水质与空间环境标尺 */}
                    {(() => {
                      const parsedTemp = parseRange(selectedGroupVariant.waterTemperature);
                      const tMin = parsedTemp?.min ?? 22;
                      const tMax = parsedTemp?.max ?? 28;
                      const tempLeftPct = Math.max(0, Math.min(100, ((tMin - 16) / (34 - 16)) * 100));
                      const tempWidthPct = Math.max(8, Math.min(100 - tempLeftPct, ((tMax - tMin) / (34 - 16)) * 100));
                      const isHeaterRequired = getFishTemperatureTheme(selectedGroupVariant.waterTemperature).needsHeater || tMin >= 20;

                      const parsedPh = parseRange(selectedGroupVariant.phLevel);
                      const pMin = parsedPh?.min ?? 6.5;
                      const pMax = parsedPh?.max ?? 7.5;
                      const phLeftPct = Math.max(0, Math.min(100, ((pMin - 4.5) / (9.0 - 4.5)) * 100));
                      const phWidthPct = Math.max(8, Math.min(100 - phLeftPct, ((pMax - pMin) / (9.0 - 4.5)) * 100));
                      const phTypeDesc = pMax < 6.8 ? '弱酸性' : pMin > 7.2 ? '弱碱性' : '中性微酸';

                      const tankMatch = selectedGroupVariant.tankSize.match(/(\d+)/);
                      const minLiters = tankMatch ? parseInt(tankMatch[1]) : 30;
                      const tankWidthPct = Math.max(10, Math.min(100, (minLiters / 160) * 100));

                      const isSmall = selectedGroupVariant.size === 'Small';
                      const isLarge = selectedGroupVariant.size === 'Large';
                      const sizeLabel = isSmall ? '小型水族 (约 3–5 cm)' : isLarge ? '大型水族 (≥ 15 cm)' : '中型水族 (约 6–10 cm)';
                      const sizeWidthPct = isSmall ? 28 : isLarge ? 88 : 55;

                      return (
                        <div className="space-y-2.5">
                          {/* 适温区间标尺 */}
                          <div className="rounded-[14px] border border-slate-200/90 bg-white p-3 shadow-2xs">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1.5">
                                <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                                  <span>🌡️</span>
                                  <span>适温区间</span>
                                </span>
                                {isHeaterRequired && (
                                  <span className="inline-flex items-center gap-0.5 rounded-full bg-rose-50 border border-rose-200/80 px-1.5 py-0.2 text-[9.5px] font-medium text-rose-700">
                                    <span>🔥</span>
                                    <span>需配置加热棒</span>
                                  </span>
                                )}
                              </div>
                              <span className="font-mono text-[13px] sm:text-[14px] font-bold text-slate-800">
                                {tMin} – {tMax} <span className="text-[9.5px] font-normal text-slate-400">℃</span>
                              </span>
                            </div>
                            <div className="mt-2 relative h-2 rounded-full bg-slate-100 overflow-hidden">
                              <div
                                className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-sky-400 via-amber-400 to-rose-500 shadow-2xs transition-all duration-300"
                                style={{ left: `${tempLeftPct}%`, width: `${tempWidthPct}%` }}
                              />
                            </div>
                            <div className="mt-1 flex justify-between font-mono text-[9px] text-slate-400">
                              <span>16℃ 凉水</span>
                              <span className="text-slate-500 font-sans font-medium">最适温区 ({tMin}–{tMax}℃)</span>
                              <span>34℃ 高温</span>
                            </div>
                          </div>

                          {/* 酸碱度 pH 标尺 */}
                          <div className="rounded-[14px] border border-slate-200/90 bg-white p-3 shadow-2xs">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1.5">
                                <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                                  <span>💧</span>
                                  <span>酸碱度平衡 (pH)</span>
                                </span>
                                <span className="font-mono text-[9px] font-medium bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded-full">
                                  {phTypeDesc}
                                </span>
                              </div>
                              <span className="font-mono text-[13px] sm:text-[14px] font-bold text-slate-800">
                                pH {pMin} – {pMax}
                              </span>
                            </div>
                            <div className="mt-2 relative h-2 rounded-full bg-slate-100 overflow-hidden">
                              <div
                                className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-amber-400 via-emerald-400 to-teal-500 shadow-2xs transition-all duration-300"
                                style={{ left: `${phLeftPct}%`, width: `${phWidthPct}%` }}
                              />
                            </div>
                            <div className="mt-1 flex justify-between font-mono text-[9px] text-slate-400">
                              <span>pH 4.5 酸性</span>
                              <span className="text-slate-500 font-sans font-medium">原生水系适宜区间</span>
                              <span>pH 9.0 碱性</span>
                            </div>
                          </div>

                          {/* 最小水体与体型规格双标尺 */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <div className="rounded-[14px] border border-slate-200/90 bg-white p-3 shadow-2xs">
                              <div className="flex items-center justify-between">
                                <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                                  <span>📦</span>
                                  <span>起步水体容量</span>
                                </span>
                                <span className="font-mono text-[13px] font-bold text-slate-800">
                                  ≥ {minLiters} <span className="text-[9.5px] font-normal text-slate-400">升</span>
                                </span>
                              </div>
                              <div className="mt-2 relative h-2 rounded-full bg-slate-100 overflow-hidden">
                                <div
                                  className="absolute top-0 bottom-0 left-0 rounded-full bg-gradient-to-r from-teal-400 to-emerald-600 shadow-2xs transition-all duration-300"
                                  style={{ width: `${tankWidthPct}%` }}
                                />
                              </div>
                              <div className="mt-1 flex justify-between font-mono text-[9px] text-slate-400">
                                <span>10L 桌面微缸</span>
                                <span>60L 社区</span>
                                <span>160L+ 大型</span>
                              </div>
                            </div>

                            <div className="rounded-[14px] border border-slate-200/90 bg-white p-3 shadow-2xs">
                              <div className="flex items-center justify-between">
                                <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                                  <span>📏</span>
                                  <span>成体体长规格</span>
                                </span>
                                <span className="text-[10.5px] font-medium text-slate-700">
                                  {sizeLabel}
                                </span>
                              </div>
                              <div className="mt-2 relative h-2 rounded-full bg-slate-100 overflow-hidden">
                                <div
                                  className="absolute top-0 bottom-0 left-0 rounded-full bg-gradient-to-r from-indigo-400 to-violet-500 shadow-2xs transition-all duration-300"
                                  style={{ width: `${sizeWidthPct}%` }}
                                />
                              </div>
                              <div className="mt-1 flex justify-between font-mono text-[9px] text-slate-400">
                                <span>2cm 微型</span>
                                <span>8cm 中型</span>
                                <span>15cm+ 大型</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })()}

                    {/* 完整档案 2：养护指南与饲喂档案 */}
                    <div className="rounded-[14px] border border-slate-200/90 bg-white p-3 shadow-2xs">
                      <h4 className="text-[11px] font-bold text-slate-800 flex items-center gap-1 mb-2">
                        <span>🌿</span>
                        <span>生态习性与造景饲喂</span>
                      </h4>
                      <div className="space-y-1.5 text-[10.5px] text-slate-600 leading-relaxed">
                        <div className="rounded-[10px] bg-slate-50/80 p-2 border border-slate-100">
                          <span className="font-semibold text-slate-700">食物与投喂：</span>
                          {selectedGroupVariant.feedingProfile?.recommendedFoods || selectedGroupVariant.diet || '建议搭配优质人工缓沉性颗粒饲料与适量冻干/活饵（丰年虾、红虫），少量多次投喂。'}
                        </div>
                        <div className="rounded-[10px] bg-slate-50/80 p-2 border border-slate-100">
                          <span className="font-semibold text-slate-700">环境造景：</span>
                          {selectedGroupVariant.description || '喜欢弱酸性软水环境，适宜沉木、水草、细沙底质造景，提供充足的躲避藏身场所与缓流水流。'}
                        </div>
                        {(selectedGroupVariant.feedingProfile?.specialNotes || selectedGroupVariant.feedingProfile?.portionRule) && (
                          <div className="rounded-[10px] bg-slate-50/80 p-2 border border-slate-100">
                            <span className="font-semibold text-slate-700">注意事项：</span>
                            {selectedGroupVariant.feedingProfile?.specialNotes || selectedGroupVariant.feedingProfile?.portionRule}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* 完整档案 3：混养相容性建议 */}
                    <div className="rounded-[14px] border border-slate-200/90 bg-white p-3 shadow-2xs">
                      <h4 className="text-[11px] font-bold text-slate-800 flex items-center gap-1 mb-2">
                        <ArrowLeftRight className="h-3.5 w-3.5 text-[#1E3F4B]" />
                        <span>混养相容性与性格评估</span>
                      </h4>
                      <div className="rounded-[10px] bg-slate-50/80 p-2.5 border border-slate-100">
                        <div className="flex items-center gap-1.5 mb-1">
                          <span className={`rounded-full px-1.5 py-0.2 text-[9.5px] font-bold ${
                            selectedGroupVariant.housingMode === '建议单养'
                              ? 'bg-rose-100 text-rose-800'
                              : selectedGroupVariant.housingMode === '谨慎混养'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-emerald-100 text-emerald-800'
                          }`}>
                            {selectedGroupVariant.housingMode || '自然生息'}
                          </span>
                          <span className="text-[10.5px] font-semibold text-slate-800">
                            {getSpeciesRole(selectedGroupVariant)} · {selectedGroupVariant.temperament === 'Peaceful' ? '性格温顺' : selectedGroupVariant.temperament === 'Aggressive' ? '具攻击性' : '领地意识明显'}
                          </span>
                        </div>
                        <p className="text-[10.5px] text-slate-600 leading-relaxed">
                          {selectedGroupVariant.housingReason || (
                            selectedGroupVariant.housingMode === '建议单养'
                              ? '具有较强领地意识或特殊攻击性，建议单缸专属饲养，避免与其他温和物种争斗。'
                              : selectedGroupVariant.housingMode === '谨慎混养'
                                ? '繁殖期或空间狭小时有护卵驱逐行为，避免与体型过小（如小虾米）或极度凶猛鱼类混养。'
                                : '性情温顺，适应社区鱼缸，可与灯鱼、小型鼠鱼等水层互补的温和生物同缸混养。'
                          )}
                        </p>
                      </div>
                    </div>
                  </section>
                </div>

                {/* 3. 底部固定操作栏 */}
                <DialogFooter className="sticky bottom-0 z-20 border-t border-border/70 bg-white/95 px-3.5 sm:px-5 py-2.5 pb-[calc(10px+env(safe-area-inset-bottom))] shadow-md backdrop-blur-md">
                  <div className="flex items-center gap-2 max-w-3xl mx-auto w-full">
                    <button
                      type="button"
                      onClick={() => handleWishlistToggle(selectedGroupVariant)}
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border transition-all cursor-pointer ${
                        isFavorite
                           ? 'border-rose-200 bg-rose-50 text-rose-500 ring-1 ring-rose-200'
                           : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                      aria-label="收藏"
                      title="收藏"
                    >
                      <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
                    </button>

                    <button
                      type="button"
                      onClick={(e) => handleAddToCalculator(selectedGroupVariant, e.currentTarget, true)}
                      className={`flex flex-1 h-9 items-center justify-center gap-1.5 rounded-[10px] px-3 text-[11.5px] font-semibold tracking-wide transition-all shadow-xs cursor-pointer ${
                        isInCalc
                          ? 'bg-[#1E3F4B] text-white hover:bg-[#2A5B6C]'
                          : 'bg-[#1E3F4B] text-white hover:bg-[#2A5B6C]'
                      }`}
                    >
                      {isInCalc ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5 text-teal-200" />
                          <span>已在混养测算</span>
                        </>
                      ) : (
                        <>
                          <ArrowLeftRight className="h-3.5 w-3.5 text-teal-100" />
                          <span>+ 加入混养测算</span>
                        </>
                      )}
                    </button>

                    {referenceAquarium && (
                      <button
                        type="button"
                        onClick={() => handleAddToTank(selectedGroupVariant)}
                        className="flex h-9 items-center justify-center gap-1 rounded-[10px] border border-[#1E3F4B] bg-white px-3 text-[11.5px] font-semibold text-[#1E3F4B] hover:bg-[#EFF6F8] transition-all cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>入缸</span>
                      </button>
                    )}
                  </div>
                </DialogFooter>
              </div>
            );
          })()}
        </AdaptiveDetailContent>
      </Dialog>

      {/* 4. 即时混养对撞推演可视化弹窗（以拉起的弹窗标准展开，绝不跳去新页面） */}
      <VisualCompatibilityModal
        open={isCompatibilityClashOpen}
        onClose={() => setIsCompatibilityClashOpen(false)}
        currentFish={compatibilityTargetFish || (selectedGroupVariant as Fish | null)}
        referenceAquarium={currentAquarium}
        onAddToTank={(fish) => handleAddToTank(fish)}
        isEn={isEn}
      />

      {isPreviewOpen && (
        <Suspense fallback={null}>
          <ImagePreviewModal
            images={previewImages}
            index={previewIndex}
            open
            onClose={() => setIsPreviewOpen(false)}
            onIndexChange={setPreviewIndex}
          />
        </Suspense>
      )}

      <Dialog open={!!pendingTankFish} onOpenChange={(open) => {
        if (!open) {
          setPendingTankFish(null);
          setPendingTankAddConfirmed(false);
        }
      }}>
        <DialogContent showCloseButton={false} className="w-[90vw] max-w-[440px] rounded-[18px] border-border p-0 overflow-hidden">
          <DialogHeader>
            <div className="border-b border-border bg-bg/60 px-5 py-4 text-left">
              <DialogTitle className="font-sans text-xl font-extrabold text-slate-900">{t('encyclopedia.confirmAddTitle')}</DialogTitle>
              <DialogDescription className="mt-1 text-xs text-ink/60">
                {t('encyclopedia.confirmAddDesc')}
              </DialogDescription>
            </div>
          </DialogHeader>
          <div className="max-h-[62vh] overflow-y-auto px-5 py-4">
            {pendingTankFish && (
              <div className="mb-3 rounded-[16px] border border-border bg-white p-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[14px] bg-bg p-1">
                    <img src={getEncyclopediaImage(pendingTankFish)} alt={pendingTankFish.name} className="h-full w-full object-contain" referrerPolicy="no-referrer" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-black text-ink">{t('encyclopedia.willAdd', { name: pendingTankFish.name })}</div>
                    <div className="mt-1 text-[11px] font-medium text-ink/45">{t('encyclopedia.entryDate')}</div>
                  </div>
                </div>
              </div>
            )}
            <div className="grid gap-2">
            {aquariumSnapshots.map(aquarium => {
              const isActive = targetAquariumId === aquarium.id;
              return (
                <button
                  key={aquarium.id}
                  type="button"
                  onClick={() => {
                    setTargetAquariumId(aquarium.id);
                    setPendingTankAddConfirmed(false);
                  }}
                  className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                    isActive ? 'border-[#1E3F4B] bg-[#EFF6F8] ring-1 ring-[#1E3F4B]/30' : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-bold text-slate-800">{aquarium.name}</div>
                    {isActive && <CheckCircle2 className="h-4 w-4 text-[#1E3F4B]" />}
                  </div>
                  <div className={`mt-1 text-[11px] font-medium ${isActive ? 'text-[#1E3F4B]/80 font-semibold' : 'text-slate-400'}`}>
                    {aquarium.dimensions?.length || 60}x{aquarium.dimensions?.width || 40}x{aquarium.dimensions?.height || 40}cm · {t('encyclopedia.tankSpeciesCount', { count: aquarium.fishes.length })}
                  </div>
                </button>
              );
            })}
            </div>
            {pendingFit && (
              <div className={`mt-3 rounded-[16px] border p-3.5 space-y-2 ${
                pendingFit.status === 'not_recommended' ? 'border-red-100 bg-red-50 text-red-950' : pendingFit.status === 'caution' ? 'border-amber-100 bg-amber-50 text-amber-950' : pendingFit.status === 'insufficient_data' ? 'border-sky-100 bg-sky-50 text-sky-950' : 'border-teal-100 bg-teal-50 text-teal-950'
              }`}>
                <div className="flex items-center justify-between gap-2 text-[12px] font-bold">
                  <span>{t('encyclopedia.preCheckLabel')}</span>
                  <span className="font-semibold">{getTankCompatibilityStatusLabel(pendingFit.status)}</span>
                </div>
                <p className="text-[12px] font-normal leading-relaxed opacity-90">{pendingFit.evaluations[0]?.result.summary}</p>
                {pendingFit.keyRules.slice(0, 2).map(item => (
                  <p key={`${item.code}-${item.title}`} className="text-[11px] font-medium leading-relaxed opacity-80">
                    {item.title}：{item.evidence}
                  </p>
                ))}

                {pendingAddPolicy === 'complete_information' && (
                  <div className="mt-2.5 flex items-center justify-between rounded-xl bg-white/90 border border-sky-200 p-2.5 shadow-2xs">
                    <div className="flex items-center gap-1.5 text-[11px] text-sky-900 font-semibold">
                      <Info className="h-3.5 w-3.5 text-sky-700 shrink-0" />
                      <span>鱼缸当前缺少水温或水质参数</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setPendingTankFish(null);
                        // Use the current aquarium route contract: exact tank ID
                        // and the environmental-parameter editor anchor.
                        navigateToRoute('/aquarium?tank=' + encodeURIComponent(targetAquariumId) + '#settings-parameters');
                      }}
                      className="inline-flex items-center gap-1 rounded-full bg-[#1E3F4B] text-white px-3 py-1 text-[11px] font-bold hover:bg-[#2A5B6C] transition-all cursor-pointer shadow-2xs shrink-0"
                    >
                      <Settings className="h-3 w-3" />
                      <span>去完善鱼缸</span>
                    </button>
                  </div>
                )}

                {pendingTankAddConfirmed && pendingAddPolicy === 'confirm' && (
                  <p className="mt-2 text-[11px] font-bold text-amber-700">{t('encyclopedia.secondConfirmWarning')}</p>
                )}
                {pendingTankAddConfirmed && pendingAddPolicy === 'block' && (
                  <p className="mt-2 text-[11px] font-bold text-red-700">提示：该组合存在捕食或水温硬冲突，请确保具备隔离板或分缸条件后再行入缸。</p>
                )}
              </div>
            )}
          </div>
          <DialogFooter className="grid grid-cols-2 gap-3 border-t border-slate-200 bg-white px-6 pb-[calc(24px+env(safe-area-inset-bottom))] pt-4">
            <Button variant="outline" onClick={() => {
              setPendingTankFish(null);
              setPendingTankAddConfirmed(false);
            }} className="min-h-11 rounded-full text-sm font-bold border-slate-200 text-slate-700 hover:bg-slate-50">{t('encyclopedia.btnCancel')}</Button>
            <Button
              disabled={!pendingTankFish || !targetAquariumId || pendingAddPolicy === 'complete_information' || pendingAddPolicy === 'block'}
              onClick={() => {
                if (!pendingTankFish || pendingAddPolicy === 'complete_information' || pendingAddPolicy === 'block') return;
                if (pendingAddPolicy === 'confirm' && !pendingTankAddConfirmed) {
                  setPendingTankAddConfirmed(true);
                  return;
                }
                addFishToAquarium(pendingTankFish, targetAquariumId);
              }}
              className="min-h-11 rounded-full bg-[#1E3F4B] text-xs sm:text-sm font-bold text-white hover:bg-[#2A5B6C] shadow-xs cursor-pointer px-2"
            >
              {pendingAddPolicy === 'block'
                ? '存在硬冲突 · 不可入缸'
                : pendingAddPolicy === 'complete_information'
                  ? '请先完善鱼缸资料'
                  : pendingAddPolicy === 'confirm'
                    ? pendingTankAddConfirmed ? t('encyclopedia.btnConfirmCautious') : t('encyclopedia.btnConfirmRisks')
                    : t('encyclopedia.btnConfirmAdd')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {isMoreFilterOpen && (() => {
        const groups = [
          {
            id: 'purpose',
            title: t('encyclopedia.findCategory'),
            selected: draftFunctionTag,
            options: functionFilterOptions,
            update: (value: string | null) => setDraftFunctionTag(value),
            filterKey: 'functionTag' as const,
          },
          {
            id: 'environment',
            title: t('encyclopedia.tankEnvironment'),
            selected: draftEnvironment,
            options: environmentFilterOptions,
            update: (value: string | null) => setDraftEnvironment(value),
            filterKey: 'environment' as const,
          },
          {
            id: 'difficulty',
            title: t('encyclopedia.difficultyCategory'),
            selected: draftDifficulty,
            options: difficultyFilterOptions,
            update: (value: string | null) => setDraftDifficulty(value),
            filterKey: 'difficulty' as const,
          },
          {
            id: 'housing',
            title: t('encyclopedia.housingTendency'),
            selected: draftHousing,
            options: housingFilterOptions,
            update: (value: string | null) => setDraftHousing(value),
            filterKey: 'housing' as const,
          },
        ];
        const nextFilters: ActiveFilters = {
          keyword: '',
          functionTag: draftFunctionTag,
          environment: draftEnvironment,
          difficulty: draftDifficulty,
          housing: draftHousing,
        };
        const nextCount = getFilteredSpecies(allFishes, nextFilters, fitEvaluations, compatibilityEvaluations).length;
        return inlineFilterHostRef.current ? createPortal((
          <section
            id="atlas-inline-filter-panel"
            data-inline-filter-panel="true"
            aria-labelledby="atlas-inline-filter-title"
            className="order-none max-h-[52dvh] w-full overflow-y-auto overscroll-contain rounded-[20px] border border-emerald-100 bg-white shadow-[0_18px_46px_rgba(15,23,42,0.12)] md:max-h-[360px]"
          >
            <header className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-border/70 bg-white/96 px-4 py-3 backdrop-blur">
              <div>
                <h2 id="atlas-inline-filter-title" className="text-sm font-black text-ink">{t('encyclopedia.filterSheetTitle')}</h2>
                <p className={`mt-1 text-[11px] font-bold ${nextCount === 0 ? 'text-red-600' : 'text-ink/45'}`}>
                  {filterSheetMessage || (nextCount === 0 ? t('encyclopedia.noResultsCombination') : `${nextCount} ${t('encyclopedia.speciesUnit')}`)}
                </p>
              </div>
              <button type="button" onClick={() => setIsMoreFilterOpen(false)} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-bg text-ink/50 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400" aria-label={t('encyclopedia.closeWarning')}>
                <X className="h-4 w-4" />
              </button>
            </header>

            <div className="grid gap-4 p-4 md:grid-cols-2">
              {groups.map(group => (
                <fieldset key={group.id} className="min-w-0 rounded-[16px] border border-border/70 bg-bg/45 p-3">
                  <legend className="px-1 text-xs font-black text-ink">{group.title}</legend>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {group.options.map(label => {
                      const value = label === '全部' ? null : label;
                      const selected = group.selected === value;
                      const count = getDraftFilterCount({ [group.filterKey]: value });
                      return (
                        <button
                          key={label}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => {
                            setFilterSheetMessage('');
                            group.update(value);
                          }}
                          className={`min-h-10 min-w-0 rounded-full border px-3 py-2 text-left text-[11px] font-bold transition-colors ${
                            selected
                              ? 'border-[#1E3F4B] bg-[#1E3F4B] text-white'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-[#1E3F4B]/40 hover:text-[#1E3F4B]'
                          }`}
                        >
                          <span className="break-words">{filterLabelKeys[label] ? t(`encyclopedia.${filterLabelKeys[label]}`) : label}</span>
                          <span className={`ml-1.5 text-[9px] ${selected ? 'text-white/70' : 'text-slate-400'}`}>{count}</span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              ))}
            </div>

            <footer className="sticky bottom-0 z-10 grid grid-cols-2 gap-2 border-t border-border/70 bg-white/96 p-3 backdrop-blur">
              <button
                type="button"
                onClick={() => {
                  setDraftFunctionTag(null);
                  setDraftEnvironment(null);
                  setDraftDifficulty(null);
                  setDraftHousing(null);
                  setFilterSheetMessage('');
                }}
                className="min-h-11 rounded-full border border-slate-200 bg-white px-4 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                {t('encyclopedia.filterSheetReset')}
              </button>
              <button
                type="button"
                disabled={nextCount === 0}
                onClick={() => {
                  [draftFunctionTag, draftEnvironment, draftDifficulty, draftHousing].filter(Boolean).forEach(label => recordFilterUsage(label!));
                  setActiveFilters(nextFilters);
                  setSearchTerm('');
                  setSelectedSearchSpecies(null);
                  setShowWishlistOnly(false);
                  setResultPage(0);
                  setIsMoreFilterOpen(false);
                  void navigateToSection('atlas-grid', { updateHash: false });
                }}
                className="min-h-11 rounded-full bg-[#1E3F4B] px-4 text-xs font-bold text-white hover:bg-[#2A5B6C] disabled:cursor-not-allowed disabled:bg-slate-300 transition-colors shadow-xs cursor-pointer"
              >
                {t('encyclopedia.filterSheetApply')} · {nextCount}
              </button>
            </footer>
          </section>
        ), inlineFilterHostRef.current) : null;
      })()}

      {/* 图鉴偏好与科学基准设置弹窗 */}
      {isSettingsModalOpen && (
        <div role="dialog" aria-modal="true" aria-label={isEn ? 'Atlas settings' : '图鉴与视图设置'} className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-md rounded-[24px] border border-slate-200/90 bg-white p-6 shadow-xl text-left">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EFF6F8] text-[#1E3F4B]">
                  <Settings className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-[16px] font-serif font-bold text-slate-900">
                    {isEn ? 'Atlas Settings' : '图鉴与视图设置'}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {isEn ? 'Preferences & scientific baseline' : '展示偏好与科学基准'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsSettingsModalOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs text-slate-600">
              <div className="rounded-xl border border-slate-100 bg-[#F8FAFB] p-3.5 space-y-2">
                <div className="font-bold text-slate-800 flex items-center justify-between">
                  <span>{isEn ? 'Default View Mode' : '首选视图模式'}</span>
                  <span className="text-[11px] font-normal text-[#1E3F4B] font-mono">
                    {viewMode === 'browse' ? (isEn ? 'Grid' : '卡片网格') : viewMode === 'scene' ? (isEn ? '3D Scene' : '3D 生态') : (isEn ? 'Compatibility' : '混养测算')}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5 pt-1">
                  {[
                    { id: 'scene', label: isEn ? '3D Scene' : '3D 场景' },
                    { id: 'browse', label: isEn ? 'Grid' : '浏览图鉴' },
                    { id: 'compatibility', label: isEn ? 'Compat' : '混养测算' }
                  ].map(mode => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => {
                        changeViewMode(mode.id as typeof viewMode);
                      }}
                      className={cn(
                        "rounded-lg py-1.5 text-center font-bold text-[11px] border transition-all cursor-pointer",
                        viewMode === mode.id
                          ? "border-[#1E3F4B] bg-[#1E3F4B] text-white shadow-2xs"
                          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                      )}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-100 bg-[#F8FAFB] p-3.5 space-y-1.5">
                <div className="font-bold text-slate-800">{isEn ? 'Scientific Baseline' : '科学数据与环境基准'}</div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  {isEn
                    ? 'Species and compatibility information is shown with its available source-review status. Missing or unreviewed data cannot authorize stocking decisions.'
                    : '物种资料和混养判断以实际来源及审核状态为准。缺失或尚未审核的条件会保留为资料不足，不能据此直接批准入缸。'}
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setIsSettingsModalOpen(false)}
                className="rounded-full bg-[#1E3F4B] px-5 py-2 text-[12px] font-bold text-white hover:bg-[#1E3F4B]/90 transition-all cursor-pointer"
              >
                {isEn ? 'Done' : '完成'}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* ─── 统一 80% 高度拉起弹窗抽屉（混养、种草清单、偏好与科学设置） ─── */}
      <Encyclopedia80Drawers
        activeDrawer={active80Drawer}
        onClose={() => setActive80Drawer(null)}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        filteredFishes={filteredFishes}
        onSelectFish={(fish) => openSpeciesDetail(fish)}
        onAddFishToTank={(fish) => handleAddToTank(fish)}
        onAddToCompatibility={(fish) => {
          setCalculatorSpeciesIds(prev => prev.includes(fish.id) ? prev : [...prev, fish.id]);
          setActive80Drawer('compatibility');
        }}
        calculatorSpeciesIds={calculatorSpeciesIds}
        onCalculatorSpeciesIdsChange={setCalculatorSpeciesIds}
        ownedFishIds={ownedFishIds}
        aquariumSnapshots={aquariumSnapshots}
        currentAquarium={currentAquarium}
        targetAquariumId={targetAquariumId}
        currentResultPage={currentResultPage}
        resultPageCount={resultPageCount}
        resultItemCount={resultItemCount}
        onGoToPage={(p) => goToResultPage(p)}
        selectedCategory={activeFilters.functionTag || '全部'}
        onSelectCategory={(cat) => {
          if (cat === '全部') {
            setActiveFilters(prev => ({ ...prev, functionTag: null }));
          } else {
            setActiveFilters(prev => ({ ...prev, functionTag: cat }));
          }
        }}
        categories={['全部', '加拉辛', '鲤科', '慈鲷', '鼠鱼异型', '胎生鳉', '攀鲈迷鳃', '观赏虾螺']}
        wishlistFishIds={wishlistFishIds}
        wishlistFishes={wishlistFishes}
        onToggleWishlist={(fish) => toggleWishlist(fish.id)}
        viewMode={viewMode}
        onViewModeChange={(m) => changeViewMode(m)}
        isEn={isEn}
      />
    </div>
  );
}
