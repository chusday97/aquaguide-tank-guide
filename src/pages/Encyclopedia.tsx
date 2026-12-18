import { lazy, Suspense, useState, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { captureLegacyAnalytics } from '../services/analytics/session-events.service';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { createPortal } from 'react-dom';
import { Popover } from '@base-ui/react/popover';
import { useGlobalSettings } from '../components/common/GlobalSettingsProvider';
import { Fish, Aquarium } from '../types';
import { runtimeFishData as fishData, runtimeCareTopicsData as careTopicsData } from '../data/runtimeContentCatalog';
import { fishData as seedFishData } from '../data/fishData';
import { getHouseholdSourceOnlyBatchReference } from '../data/catalogHouseholdSourceOnlyBatchReferences';

import { PriorityAquaticCareFields, isPriorityAtlasRecord, isPriorityAtlasReferenceOnly } from '../components/encyclopedia/PriorityAquaticCareFields';
const priorityAtlasNotice = (isEn: boolean) => isEn ? 'Care reference only · not supported by fish compatibility checks' : '仅供养护参考 · 暂不支持鱼类混养测算';
import { getSharedFamilyHouseholdWaterReference } from '../data/catalogOpenLicensedHouseholdCareBatch';
import { PublicIdentitySpeciesCard, PublicIdentitySpeciesDetail, normalizePublicIdentitySearch, usePublicIdentitySpecies, type PublicIdentitySpecies } from '../components/encyclopedia/PublicIdentityAtlas';
import { HouseholdSourceReferencePanel } from '../components/encyclopedia/HouseholdSourceReferencePanel';import { encyclopediaService } from '../modules/encyclopedia/encyclopedia.service';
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
import { lazyWithRecovery } from '../lib/lazyWithRecovery';
import { VisualCompatibilityModal } from '../components/compatibility/VisualCompatibilityModal';
import { VisualResultMini } from '../components/visual-results/VisualResultCard';
import type { VisualResultSubject } from '../components/visual-results/visual-result.types';
import type { PreviewImage } from '../components/common/ImagePreviewModal';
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
import { getCompatibilitySpeciesOverview } from '../services/compatibility/compatibility-species-overview.service';
import { buildBeginnerSpeciesSummary } from '../modules/knowledge/speciesBeginnerSummary';
import { buildSpeciesKnowledgeProfile } from '../modules/knowledge/speciesKnowledge';
import { resolveSpeciesFeedingPresentation } from '../modules/knowledge/speciesFeedingPresentation';

const CompatibilityRiskCalculator = lazyWithRecovery(() => import('../components/CompatibilityRiskCalculator').then(m => ({ default: m.CompatibilityRiskCalculator })), 'compatibility-calculator');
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

// A catalog temperature label is not a reviewed heater-equipment instruction.
const getFishTemperatureTheme = (fish: Fish) => {
  const tempRange = getCompatibilitySpeciesOverview(fish).reviewedRanges.temperature ?? null;
  const reviewed = Boolean(tempRange);
  return {
    reviewed,
    tempRange,
    bgTheme: reviewed ? 'bg-teal-50' : 'bg-slate-50',
    borderTheme: reviewed ? 'border-teal-100 hover:border-teal-300' : 'border-slate-100 hover:border-slate-300',
  };
};

const getSpeciesEquipmentTags = (fish: Fish, tempRange: { min: number; max: number } | null) => {
  const envTags = getSpeciesFilterTags(fish).environmentTags;
  const needsHeater = envTags.includes('需加热') || Boolean(tempRange && tempRange.min >= 22);
  const lowO2Ok = /斗鱼|曼龙|丽丽|天堂鱼|泰国斗鱼|国斗|betta|gourami/i.test(
    `${fish.name} ${fish.scientificName || ''} ${fish.category || ''}`
  );
  return {
    needsHeater,
    needsOxygen: !lowO2Ok,
  };
};

const renderSpeciesEditorialChips = (
  fish: Fish,
  theme: ReturnType<typeof getFishTemperatureTheme>,
  _compactTags: string[],
  isEn: boolean
) => {
  if (isPriorityAtlasRecord(fish)) return <div className="flex min-h-[26px] items-center text-[11px] leading-snug text-slate-600">{isEn?'Category-specific care':'分类养护资料'}</div>;
  const { needsHeater, needsOxygen } = getSpeciesEquipmentTags(fish, theme.tempRange);
  const tempRaw = String(fish.temperament || '');
  const temperamentChip = /aggressive|凶猛|好斗|攻击/i.test(tempRaw) && !/semi|半|领地/i.test(tempRaw)
    ? { label: isEn ? 'Aggressive' : '凶猛', cls: 'bg-rose-50 text-rose-700' }
    : /peaceful|温和|温顺/i.test(tempRaw)
      ? { label: isEn ? 'Peaceful' : '温和', cls: 'bg-emerald-50 text-emerald-700' }
      : { label: isEn ? 'Territorial' : '有领地性', cls: 'bg-amber-50 text-amber-700' };
  const difficultyLabel = fish.difficulty === 'Easy'
    ? (isEn ? 'Easy' : '易养')
    : fish.difficulty === 'Medium'
      ? (isEn ? 'Medium' : '中等')
      : (isEn ? 'Hard' : '较难');

  return (
    <div className="flex min-h-[26px] flex-wrap items-center gap-1.5">
      <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-[10.5px] font-semibold ${temperamentChip.cls}`}>
        {temperamentChip.label}
      </span>
      <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-[10.5px] font-semibold text-slate-600">
        {difficultyLabel}
      </span>
      {needsHeater && (
        <span
          title={isEn ? 'Heater required' : '需加热'}
          aria-label={isEn ? 'Heater required' : '需加热'}
          className="inline-flex items-center text-amber-600"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z" />
          </svg>
        </span>
      )}
      {needsOxygen && (
        <span
          title={isEn ? 'Aeration required' : '需打氧'}
          aria-label={isEn ? 'Aeration required' : '需打氧'}
          className="inline-flex items-center text-sky-600"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="8" cy="17" r="3" />
            <circle cx="16" cy="11" r="2.5" />
            <circle cx="11" cy="6" r="2" />
          </svg>
        </span>
      )}
    </div>
  );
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
  const fact = buildBeginnerSpeciesSummary(fish).facts.find(item => item.label === '至少多大鱼缸');
  const match = fact?.verified ? fact.value.match(/\d+(?:\.\d+)?/) : null;
  return match ? Number(match[0]) : null;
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
    // Without a reviewed equipment prescription, do not infer an unsuitable heater condition.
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
  const publicIdentitySpecies = usePublicIdentitySpecies();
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
  const { openSettings } = useGlobalSettings();
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // A state updater must remain pure. The old updater scheduled a delayed
  // focus+smooth-scroll; Strict Mode could invoke it twice. Users typing
  // immediately after opening search lost their first character, while two
  // competing scroll animations made the atlas jump.
  const handleToggleSearch = () => setIsSearchOpen(open => !open);
  const handleFocusSearch = () => setIsSearchOpen(true);

  // Focus the newly rendered search box during the same React commit, before
  // the next paint or keystroke. Do not scroll the whole page to center it.
  useLayoutEffect(() => {
    if (!isSearchOpen) return;
    const searchInput = viewMode === 'browse'
      ? document.querySelector<HTMLInputElement>('#atlas-toolbar input')
      : document.querySelector<HTMLInputElement>('#atlas-global-search-bar input');
    searchInput?.focus({ preventScroll: true });
  }, [isSearchOpen, viewMode]);
  const [selectedSearchSpecies, setSelectedSearchSpecies] = useState<SearchSuggestion | null>(null);
  const [focusedCoverSpeciesId, setFocusedCoverSpeciesId] = useState<string | null>(null);
  const [activeFilters, setActiveFilters] = useState<ActiveFilters>(emptyActiveFilters);
  const [selectedGroup, setSelectedGroup] = useState<SpeciesGroup | null>(null);
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);
  // Identity-only references belong to this visual atlas, not the Fish/Domain catalog.
  const [selectedIdentityReference, setSelectedIdentityReference] = useState<PublicIdentitySpecies | null>(null);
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
    setSelectedGroup(null);
    setSelectedIdentityReference(null);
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
    setSelectedIdentityReference(null);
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
    if (params.get('mode') === 'compatibility') return;
    const fish = fishData.find(item => item.id === speciesId);
    if (fish) {
      openSpeciesDetail(fish);
      return;
    }
    // Identity-only cards deep-link to the same atlas dialog, without
    // constructing a Fish or granting compatibility/stocking permission.
    const reference = publicIdentitySpecies.find(item => item.catalogKey === speciesId);
    if (reference) {
      setSelectedGroup(null);
      setSelectedIdentityReference(reference);
    }
  }, [location.search, publicIdentitySpecies]);
  // A search-focus deep link reveals the existing atlas card, unlike the
  // 'species' detail deep link. Preserve the exact cultivar/variant ID.
  useEffect(() => {
    const id = new URLSearchParams(location.search).get('focus');
    if (!id) return;
    const fish = allFishes.find(item => item.id === id);
    const reference = publicIdentitySpecies.find(item => item.catalogKey === id);
    if (!fish && !reference) return;
    const speciesName = fish?.name || reference?.name || '';
    setSearchTerm(speciesName);
    setShowWishlistOnly(false);
    setActiveFilters({ ...emptyActiveFilters, keyword: speciesName });
    setResultPage(0);
    setFocusedCoverSpeciesId(id);
    setIsSearchOpen(false);
  }, [location.search, publicIdentitySpecies]);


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
  // The tank settings editor returns with the exact selected species and tank.
  // Restore those identifiers first; session state is only a fallback for a
  // normal browsing session. Never substitute a different aquarium.
  const [targetAquariumId, setTargetAquariumId] = useState(() => {
    const params = new URLSearchParams(location.search);
    // The selected tank is URL state for both ordinary compatibility links and
    // returns from tank settings. The options list still validates that ID.
    return params.get('mode') === 'compatibility'
      ? params.get('tank') || '' : '';
  });
  const [pendingTankAddConfirmed, setPendingTankAddConfirmed] = useState(false);
  const [calculatorSpeciesIds, setCalculatorSpeciesIds] = useState<string[]>(() => {
    const params = new URLSearchParams(location.search);
    const restored = params.get('source') === 'tank-settings-return' && params.get('mode') === 'compatibility'
      ? (params.get('species') || '').split(',').filter(id => fishData.some(fish => fish.id === id && !isPriorityAtlasReferenceOnly(fish)))
      : [];
    return restored.length > 0 ? Array.from(new Set(restored))
      : getCompatibilitySelection().filter(id => fishData.some(fish => fish.id === id && !isPriorityAtlasReferenceOnly(fish)));  });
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
  useEffect(() => {
    if (!wishlistFeedback) return;
    const timer = window.setTimeout(() => setWishlistFeedback(null), 3000);
    return () => window.clearTimeout(timer);
  }, [wishlistFeedback]);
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
      captureLegacyAnalytics('species_favorited', { species_id: fish.id });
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
    captureLegacyAnalytics('compatibility_check_run', {
      species_count: calculatorSpeciesIds.length,
      result_status: miniCompatibilityResult.status,
    });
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
  // The 15 public-reviewed identity references join the SAME paginated card grid.
  // They remain read-only data, never part of allFishes / compatibility or tank fitting.
  const identityReferencesVisible = viewMode === 'browse' && !showWishlistOnly
    && !activeFilters.functionTag && !activeFilters.environment
    && !activeFilters.difficulty && !activeFilters.housing;
  const publicIdentityDisplayItems = useMemo(() => {
    if (!identityReferencesVisible) return [];
    const knownIds = new Set(allFishes.map(fish => fish.id));
    const knownTaxa = new Set(allFishes.map(fish =>
      normalizePublicIdentitySearch(fish.scientificName || '')));
    const keyword = normalizePublicIdentitySearch(activeFilters.keyword);
    return publicIdentitySpecies.filter(item =>
      !knownIds.has(item.catalogKey)
      && !knownTaxa.has(normalizePublicIdentitySearch(item.scientificName))
      && (!keyword || [item.name, item.scientificName, item.category]
        .some(value => normalizePublicIdentitySearch(value).includes(keyword))));
  }, [publicIdentitySpecies, allFishes, activeFilters.keyword, identityReferencesVisible]);
  const hasPublicIdentityReferenceMatch = publicIdentityDisplayItems.length > 0;
  const atlasDisplayItems = useMemo(
    () => [
      ...buildAtlasDisplayItems(filteredFishes),
      ...publicIdentityDisplayItems.map(reference => ({ kind: 'identity' as const, reference })),
    ],
    [filteredFishes, publicIdentityDisplayItems, i18n.language]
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
      : item.kind === 'species'
        ? item.fish.id === focusedCoverSpeciesId
        : item.reference.catalogKey === focusedCoverSpeciesId);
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
    const reviewedRanges = getCompatibilitySpeciesOverview(fish).reviewedRanges;
    const tempRange = reviewedRanges.temperature;
    const phRange = reviewedRanges.ph;
    const tankLiters = getTankVolumeLiters(aquarium);
    const minLiters = getMinimumTankLiters(fish);
    const currentTemperature = aquarium?.targetTemperature ? Number(aquarium.targetTemperature) : null;
    const currentPh = aquarium?.ph !== undefined && aquarium.ph !== '' && Number.isFinite(Number(aquarium.ph)) ? Number(aquarium.ph) : null;
    const isSaltwaterSpecies = fish.category.includes('海水') || getCareTaxonomyPath(fish).waterType.includes('海水');
    const waterTypeKnown = aquarium?.waterType === 'Freshwater' || aquarium?.waterType === 'Saltwater';
    const waterTypeMismatch = Boolean(waterTypeKnown && ((aquarium!.waterType === 'Saltwater') !== isSaltwaterSpecies));
    const housing = getSpeciesHousingAuthority(fish, isEn);

    const items = [
      {
        label: '温度',
        current: currentTemperature != null ? `${currentTemperature}℃` : '未记录',
        requirement: tempRange ? `${tempRange.min}–${tempRange.max}℃（推荐范围）` : '可靠水温资料待补',
        status: !aquarium || currentTemperature == null || !tempRange
          ? 'info'
          : currentTemperature >= tempRange.min && currentTemperature <= tempRange.max ? 'ok' : 'warning',
        advice: !aquarium || currentTemperature == null
          ? '先在鱼缸设置中记录稳定水温。'
          : !tempRange
            ? '还缺少该鱼的可靠适温数据，不能直接用图鉴参考值判断。'
            : currentTemperature >= tempRange.min && currentTemperature <= tempRange.max
              ? '实测水温符合推荐范围，仍需核对其他入缸条件。'
              : `实测水温超出推荐范围 ${tempRange.min}–${tempRange.max}℃，先复测并核对环境。`,
      },
      {
        label: 'pH',
        current: currentPh != null ? `pH ${currentPh}` : '未记录',
        requirement: phRange ? `pH ${phRange.min}–${phRange.max}（推荐范围）` : '可靠 pH 资料待补',
        status: !aquarium || currentPh == null || !phRange ? 'info'
          : currentPh >= phRange.min && currentPh <= phRange.max ? 'ok' : 'warning',
        advice: !phRange
          ? '还缺少该鱼的可靠 pH 资料，不能凭图鉴参考值判断。'
          : currentPh == null
            ? '请记录鱼缸实际 pH，再与该鱼推荐范围比较。'
            : currentPh >= phRange.min && currentPh <= phRange.max
              ? '实测 pH 位于推荐范围，仍需确认整体混养条件。'
              : '实测 pH 超出推荐范围，请先复测确认。',
      },
      {
        label: '缸体大小',
        current: tankLiters ? `约 ${tankLiters}L` : '未设置',
        requirement: minLiters ? `最低参考 ≥${minLiters}L` : '最低水体资料待补',
        status: !tankLiters || !minLiters ? 'info' : tankLiters >= minLiters ? 'ok' : 'warning',
        advice: !tankLiters ? '先完善鱼缸尺寸。'
          : !minLiters ? '还没有可靠的最低水体数值，不能用图鉴估值判断空间是否足够。'
            : tankLiters >= minLiters ? '达到该鱼最低参考水体，仍需核对实际数量、缸长和习性。'
              : '当前水体低于最低参考值，请先调整鱼缸条件。',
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
        current: aquarium?.equipment?.heater ? '已记录加热棒' : '加热设备未确认',
        requirement: '需结合已核验水温及鱼缸实测判断',
        status: 'info',
        advice: tempRange
          ? '仅凭物种水温范围不能认定加热设备必需或不必需，请结合实测水温核对。'
          : '可靠适温范围待补，暂不能判断是否需要加热。',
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
    const status = !aquarium || !waterTypeKnown || !tempRange || !phRange || !minLiters || infoCount >= 3
      ? 'unknown' : dangerCount > 0 ? 'risk' : warningCount > 0 ? 'warning' : 'suitable';
    const conclusion = status === 'suitable'
      ? '基础条件初筛未见明显问题，但不能直接入缸；请继续完成正式混养与群养核验。'
      : status === 'warning'
        ? '当前鱼缸有部分条件需要确认或调整，先核对已审核的风险依据。'
        : status === 'risk'
          ? '不建议直接加入当前鱼缸，可能存在水体、空间或混养风险。'
          : '尚缺少已核验的关键条件；不能依据图鉴参考值作入缸判断。';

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
    if (isPriorityAtlasReferenceOnly(fish)) { setDetailFeedback(priorityAtlasNotice(isEn)); return; }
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
    if (isPriorityAtlasReferenceOnly(fish)) { setCalculatorFeedback(priorityAtlasNotice(isEn)); setDetailFeedback(priorityAtlasNotice(isEn)); return; }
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
    if (viewMode !== 'browse') {
      changeViewMode('browse');
    }
    setIsSearchOpen(false);
    void navigateToSection('atlas-grid', { updateHash: false });
  };

  const openSpeciesGroup = (group: SpeciesGroup, variantId?: string, sourceId?: string) => {
    const keyword = (activeFilters.keyword || searchTerm).trim();
    const normalizedKeyword = keyword.toLocaleLowerCase();
    // Prefer the exact requested taxon or cultivar; a substring match such as
    // 红绿灯 must not select 长鳍红绿灯 merely because it appears first.
    // Explicit variantId and one-specimen favorite aliases retain priority below.
    const exactVariant = keyword
      ? group.variants.find(variant =>
          variant.id.toLocaleLowerCase() === normalizedKeyword
          || variant.name.trim().toLocaleLowerCase() === normalizedKeyword
          || variant.scientificName.trim().toLocaleLowerCase() === normalizedKeyword)
      : null;
    const matchedVariant = exactVariant || (keyword
      ? group.variants.find(variant => speciesMatchesKeyword(variant, keyword))
      : null);
    // A historical duplicate may still be saved as a favorite. Preserve the
    // actual stored ID when opening its one-visible-specimen group.
    const favoriteAlias = group.variantCount === 1
      ? getGroupSourceSpeciesIds(group).find(id => wishlistFishIds.has(id))
      : undefined;
    detailNavigationContextRef.current = captureContext(sourceId);
    setSelectedIdentityReference(null);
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
  const isOverlayOpen = !!selectedGroup || !!selectedIdentityReference || !!pendingTankFish || isCategoryDrawerOpen;
  const atlasModeItems = [
    { id: 'scene' as const, label: isEn ? 'Explore scene' : '互动探索', description: isEn ? 'Start with a species you notice.' : '先点一条你感兴趣的生物。' },
    { id: 'browse' as const, label: t('encyclopedia.browseAtlas'), description: t('encyclopedia.browseAtlasDesc') },
    { id: 'compatibility' as const, label: t('encyclopedia.compatibilityCalc'), description: t('encyclopedia.compatibilityCalcDesc') },
  ];

  // The canonical species dossier is a modal, not the removed split drawer.
  // Keep the legacy split-layout CSS inactive instead of opening a second detail layer.
  const isDetailDrawerOpen = false;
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
          "atlas-mobile-toolbar sticky top-0 z-50 mx-auto flex w-full max-w-xl items-center justify-between bg-[#F7F5F0]/95 backdrop-blur-md transition-all duration-200 md:hidden h-9 px-0",
          isToolbarScrolled && "border-b border-black/6"
        )}
      >
        <div className="flex items-baseline gap-1.5 shrink-0">
          <span className="text-[16px] font-bold tracking-tight text-[#18272D] whitespace-nowrap">
            {isEn ? 'Aquarium Atlas' : '水族图鉴'}
          </span>
          <span className="text-[11px] font-medium text-slate-400 tabular-nums">
            {allFishes.length + publicIdentitySpecies.length}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => changeViewMode(viewMode === 'scene' ? 'browse' : 'scene')}
            className="inline-flex h-6 items-center gap-1 rounded-full border border-black/8 bg-white px-2.5 text-[11px] font-semibold text-[#1E3F4B] shadow-2xs active:scale-95 transition-all cursor-pointer"
          >
            <Sparkles className="h-3 w-3 text-[#1E3F4B]" />
            <span>{viewMode === 'scene' ? (isEn ? 'Grid' : '列表') : (isEn ? '3D' : '3D')}</span>
          </button>
          <button
            type="button"
            onClick={() => setActive80Drawer('wishlist')}
            aria-label={isEn ? 'Saved' : '我的收藏'}
            title={isEn ? 'Saved' : '我的收藏'}
            className="relative flex h-7 w-7 items-center justify-center rounded-full border border-black/8 bg-white text-slate-700 shadow-2xs hover:bg-slate-50 active:scale-95 transition-all cursor-pointer"
          >
            <Heart className={cn("h-3.5 w-3.5", wishlistFishIds.size > 0 ? "fill-rose-500 text-rose-500" : "text-slate-700")} />
            {wishlistFishIds.size > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-rose-500 text-[8.5px] font-bold text-white tabular-nums">
                {wishlistFishIds.size}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={openSettings}
            aria-label={isEn ? 'Settings' : '设置'}
            title={isEn ? 'Settings' : '设置'}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-black/8 bg-white text-slate-700 shadow-2xs hover:bg-slate-50 active:scale-95 transition-all cursor-pointer"
          >
            <Settings className="h-3.5 w-3.5" />
          </button>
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
      {typeof document !== 'undefined' && wishlistFeedback && createPortal(
        <div
          className="pointer-events-none fixed inset-x-0 top-4 z-[9999] flex justify-center px-4 md:top-6"
          role="status"
          aria-live="polite"
        >
          <div
            className={cn(
              'pointer-events-auto flex max-w-[440px] items-center gap-2.5 rounded-full border px-4 py-2 text-[13px] font-bold text-white shadow-[0_14px_36px_rgba(15,23,42,0.22)] backdrop-blur-md',
              wishlistFeedback.error
                ? 'border-rose-400/30 bg-rose-600/95'
                : 'border-white/15 bg-[#1E3F4B]/95',
            )}
          >
            {wishlistFeedback.error ? (
              <AlertTriangle className="h-4 w-4 shrink-0 text-white" />
            ) : wishlistFeedback.added ? (
              <Heart className="h-4 w-4 shrink-0 fill-rose-400 text-rose-400" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
            )}
            <span className="truncate">{wishlistFeedback.message}</span>
            {wishlistFeedback.added && (
              <button
                type="button"
                onClick={() => {
                  setWishlistFeedback(null);
                  navigateToRoute('/collection/wishlist');
                }}
                className="shrink-0 cursor-pointer rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold text-white transition-colors hover:bg-white/25"
              >
                {t('encyclopedia.viewWishlist')}
              </button>
            )}
            <button
              type="button"
              onClick={() => setWishlistFeedback(null)}
              className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              aria-label={t('encyclopedia.closeWarning')}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>,
        document.body,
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

      {isSearchOpen && viewMode !== 'browse' && (
        <div
          id="atlas-global-search-bar"
          className="mx-auto mb-3 flex w-full max-w-[640px] items-center gap-2 rounded-2xl border border-[#1E3F4B]/15 bg-white/95 p-2 shadow-lg backdrop-blur-md"
        >
          <div className="min-w-0 flex-1">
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
              compact
              onValueChange={handleSearchTermChange}
              onSelectSuggestion={suggestion => {
                setSelectedSearchSpecies(null);
                if (suggestion.kind === 'species' && suggestion.targetId) {
                  const fish = allFishes.find(item => item.id === suggestion.targetId);
                  if (fish) {
                    setIsSearchOpen(false);
                    openSpeciesDetail(fish, `atlas-search-selected-${fish.id}`);
                    return;
                  }
                }
                setSearchTerm(suggestion.query);
                setActiveFilters(prev => ({ ...prev, keyword: suggestion.query }));
                setResultPage(0);
                setIsSearchOpen(false);
                changeViewMode('browse');
              }}
              onSubmit={submitSearch}
              onViewSelected={suggestion => {
                const fish = allFishes.find(item => item.id === suggestion.targetId);
                if (fish) {
                  setIsSearchOpen(false);
                  openSpeciesDetail(fish, `atlas-search-selected-${fish.id}`);
                }
              }}
              onReselect={() => setSelectedSearchSpecies(null)}
              onViewAllSpecies={submitSearch}
            />
          </div>
          <button
            type="button"
            onClick={() => setIsSearchOpen(false)}
            aria-label={isEn ? 'Close search' : '关闭搜索'}
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {viewMode === 'scene' ? (
        <SpeciesSceneAtlas
          species={discoverySpecies}
          catalogSpecies={allFishes}
          speciesGroups={allSpeciesGroups}
          isEn={isEn}
          getDisplayName={(fish) => getSpeciesNameLocalized(fish, isEn)}
          onSelect={(fish) => openSpeciesDetail(fish, `species-scene-${fish.id}`)}
          onBrowseList={() => changeViewMode('browse')}
          onRefreshDiscoveries={refreshDiscoveries}
          onRestartDiscoveries={restartDiscoveries}
          selectedFishId={selectedGroupVariant?.id}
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
          title={isEn ? 'Aquarium Atlas' : '水族图鉴'}
          subtitle={undefined}
          backFallbackPath="/aquarium"
          className={cn("hidden md:flex mb-1", isDetailDrawerOpen && "!p-4 sm:!p-5")}
          actions={
            !isDetailDrawerOpen ? (
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setActive80Drawer('compatibility')}
                  aria-label={isEn ? 'Compatibility' : '测混养'}
                  title={isEn ? 'Compatibility' : '测混养'}
                  className="relative inline-flex h-8 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 text-[12px] font-bold text-[#1E3F4B] shadow-2xs hover:bg-[#EFF6F8] active:scale-95 transition-all cursor-pointer"
                >
                  <ArrowLeftRight className="h-3.5 w-3.5" />
                  <span>{isEn ? 'Mix Check' : '测混养'}</span>
                  {calculatorSpeciesIds.length > 0 && (
                    <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-500 px-1 text-[9.5px] font-mono font-bold text-white">
                      {calculatorSpeciesIds.length}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setActive80Drawer('wishlist')}
                  aria-label={isEn ? 'Saved' : '我的收藏'}
                  title={isEn ? 'Saved' : '我的收藏'}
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
                  onClick={openSettings}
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
            "atlas-sticky-toolbar relative z-10 md:z-20 scroll-mt-[76px] flex flex-col gap-2 w-full transition-all duration-200",
            isToolbarScrolled ? "items-center py-1" : "py-1"
          )}
        >
          {isToolbarScrolled ? (
            /* Slim 36px floating scroll pill */
            <div className="inline-flex h-9 items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/95 px-2 shadow-[0_8px_22px_rgba(24,39,45,0.10)] backdrop-blur-md">
              <button
                type="button"
                data-scene-return
                onClick={() => changeViewMode('scene')}
                className="inline-flex h-7 items-center gap-1 rounded-full bg-[#EBF2F4] px-2.5 text-[12px] font-bold text-[#1E3F4B] hover:bg-[#DFECEF] transition-colors cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#1E3F4B]" />
                <span>{isEn ? '3D View' : '3D 视图'}</span>
              </button>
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
                className="inline-flex h-7 items-center gap-1 rounded-full px-2.5 text-[12px] font-bold text-slate-600 hover:bg-slate-100 hover:text-[#1E3F4B] transition-colors cursor-pointer"
                aria-label={t('encyclopedia.moreFilters')}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>{isEn ? 'Filter' : '筛选'}</span>
              </button>
              {resultItemCount > resultPageSize && (
                <>
                  <span className="h-3.5 w-px bg-slate-200" aria-hidden="true" />
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => goToResultPage(currentResultPage - 1)}
                      disabled={currentResultPage === 0}
                      className="flex h-6 w-6 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 disabled:pointer-events-none disabled:opacity-30 cursor-pointer"
                      aria-label={t('encyclopedia.prevGroup')}
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </button>
                    <span className="px-1 font-mono text-[11px] font-bold text-[#1E3F4B] tabular-nums">
                      {currentResultPage + 1} / {resultPageCount}
                    </span>
                    <button
                      type="button"
                      onClick={() => goToResultPage(currentResultPage + 1)}
                      disabled={currentResultPage >= resultPageCount - 1}
                      className="flex h-6 w-6 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 disabled:pointer-events-none disabled:opacity-30 cursor-pointer"
                      aria-label={t('encyclopedia.nextGroup')}
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            /* Clean borderless search + 2-row micro-chip filters */
            <>
              {/* Row 0: Always-visible Search + Real Count + Reset + Pager + Advanced Filter */}
              <div className="flex flex-wrap items-center gap-2 w-full">
                <div className="min-w-[200px] flex-1">
                  <SearchAutocomplete
                    value={searchTerm}
                    suggestions={atlasSuggestionResult.suggestions}
                    selectedSpecies={null}
                    placeholder={isEn ? 'Search fish, traits, or tank use (e.g. Guppy, algae, nano)' : '搜鱼名、特点或用途，如 孔雀鱼、除藻、小缸'}
                    inputLabel={isEn ? 'Search fish, traits, or tank use' : '搜鱼名、特点或用途'}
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
                    compact
                    hideSubmit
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

                <div id="atlas-results" className="hidden md:flex items-center gap-1.5 shrink-0 ml-auto">
                  <span className="text-[12px] font-bold text-slate-500 whitespace-nowrap">
                    {(filteredFishes.length + publicIdentityDisplayItems.length) > 0 ? (
                      <>
                        {isEn ? '' : '共 '}
                        <span className="font-mono font-extrabold text-[#1E3F4B]">
                          {filteredFishes.length + publicIdentityDisplayItems.length}
                        </span>
                        {isEn ? ' species' : ' 种'}
                      </>
                    ) : (
                      <>{resultTitle}</>
                    )}
                  </span>
                  {hasAnyActiveCriteria && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="text-[11.5px] font-bold text-slate-500 hover:text-rose-600 px-1.5 py-0.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {isEn ? 'Reset' : '重置'}
                    </button>
                  )}
                  {resultItemCount > resultPageSize && (
                    <div className="atlas-inline-pager flex items-center gap-0.5 shrink-0 rounded-full bg-white border border-slate-200/80 px-1 py-0.5 shadow-2xs">
                      <button
                        type="button"
                        onClick={() => goToResultPage(currentResultPage - 1)}
                        disabled={currentResultPage === 0}
                        className="flex h-6 w-6 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 disabled:opacity-25 disabled:pointer-events-none transition-colors cursor-pointer"
                        aria-label={t('encyclopedia.prevGroup')}
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                      </button>
                      <span className="px-1 font-mono text-[11px] font-bold text-[#1E3F4B] tabular-nums">
                        {currentResultPage + 1} / {resultPageCount}
                      </span>
                      <button
                        type="button"
                        onClick={() => goToResultPage(currentResultPage + 1)}
                        disabled={currentResultPage >= resultPageCount - 1}
                        className="flex h-6 w-6 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 disabled:opacity-25 disabled:pointer-events-none transition-colors cursor-pointer"
                        aria-label={t('encyclopedia.nextGroup')}
                      >
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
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
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200/80 bg-white text-slate-600 hover:bg-slate-50 hover:text-[#1E3F4B] shadow-2xs cursor-pointer"
                  aria-label={t('encyclopedia.moreFilters')}
                  title={t('encyclopedia.moreFilters')}
                  aria-expanded={isMoreFilterOpen}
                  aria-controls="atlas-inline-filter-panel"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Row 1: Purpose / Traits — Ultra-compact 24px/11px colored-dot micro-chips */}
              <div className="flex items-center gap-[5px] overflow-x-auto scrollbar-none py-0.5 w-full [mask-image:linear-gradient(to_right,black_92%,transparent)] md:[mask-image:none]">
                {[
                  { key: '全部', label: isEn ? 'All' : '全部', dot: null },
                  { key: '新手好养', label: isEn ? 'Easy' : '新手', dot: '#10B981' },
                  { key: '小缸适合', label: isEn ? 'Nano' : '小缸', dot: '#0EA5E9' },
                  { key: '适合草缸', label: isEn ? 'Planted' : '草缸', dot: '#22C55E' },
                  { key: '清洁工具', label: isEn ? 'Algae' : '除藻', dot: '#7C3AED' },
                  { key: '观赏鱼', label: isEn ? 'Peaceful' : '观赏', dot: '#F43F5E' },
                ].map(opt => {
                  const isActive = opt.key === '全部' ? !activeFilters.functionTag : activeFilters.functionTag === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      data-encyclopedia-quick-filter={opt.key}
                      onClick={() => applyFunctionFilter(opt.key)}
                      className={cn(
                        "inline-flex h-6 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-[11px] leading-none transition-all cursor-pointer",
                        isActive
                          ? "bg-white text-[#1E3F4B] font-semibold border border-black/8 shadow-[0_1px_6px_rgba(24,39,45,0.10)]"
                          : "bg-[#ECEFF1] text-[#475569] font-medium border border-transparent hover:bg-[#E1E6E9] hover:text-[#1E3F4B]"
                      )}
                    >
                      {opt.dot && (
                        <span className="h-[5px] w-[5px] rounded-full shrink-0" style={{ backgroundColor: opt.dot }} aria-hidden="true" />
                      )}
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Row 2: Environment / Equipment — Ultra-compact 24px/11px icon micro-chips */}
              <div className="flex items-center gap-[5px] overflow-x-auto scrollbar-none py-0.5 w-full [mask-image:linear-gradient(to_right,black_92%,transparent)] md:[mask-image:none]">
                {[
                  { key: '全部', label: isEn ? 'All Env' : '全部环境', icon: '' },
                  { key: '淡水', label: isEn ? 'Fresh' : '淡水', icon: '💧' },
                  { key: '海水', label: isEn ? 'Marine' : '海水', icon: '🌊' },
                  { key: '需加热', label: isEn ? 'Heater' : '加热', icon: '🌡️' },
                  { key: '不需加热', label: isEn ? 'No Heat' : '免加热', icon: '❄️' },
                  { key: '草缸', label: isEn ? 'Planted' : '草缸', icon: '🌿' },
                  { key: '小缸', label: isEn ? 'Small' : '小缸', icon: '📦' },
                ].map(opt => {
                  const isActive = opt.key === '全部' ? !activeFilters.environment : activeFilters.environment === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      data-encyclopedia-env-filter={opt.key}
                      onClick={() => applyEnvironmentFilter(opt.key)}
                      className={cn(
                        "inline-flex h-6 shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 text-[11px] leading-none transition-all cursor-pointer",
                        isActive
                          ? "bg-[#EDF3F5] text-[#1E3F4B] font-semibold border border-[#1E3F4B]"
                          : "bg-[#ECEFF1] text-[#475569] font-medium border border-transparent hover:bg-[#E1E6E9] hover:text-[#1E3F4B]"
                      )}
                    >
                      {opt.icon && <span className="text-[11px]" aria-hidden="true">{opt.icon}</span>}
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
                {hasAnyActiveCriteria && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="md:hidden shrink-0 text-[11.5px] font-bold text-slate-500 hover:text-rose-600 px-2 py-0.5 cursor-pointer whitespace-nowrap"
                  >
                    {isEn ? 'Reset' : '重置'}
                  </button>
                )}
              </div>
            </>
          )}

          <div ref={inlineFilterHostRef} className="w-full" />
        </div>

        <div id="atlas-grid" className="mt-4 grid scroll-mt-[178px] grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 w-full px-0">
          {pagedAtlasItems.map((item) => {
            if (item.kind === 'identity') {
              return <PublicIdentitySpeciesCard
                key={item.reference.catalogKey}
                item={item.reference}
                isEn={isEn}
                onOpen={() => {
                  detailNavigationContextRef.current = captureContext(`atlas-species-${item.reference.catalogKey}`);
                  setSelectedGroup(null);
                  setSelectedIdentityReference(item.reference);
                }}
              />;
            }
            if (item.kind === 'group') {
              const group = item.group;
              // The search highlight changes the existing card's specimen,
              // never creates an additional cover for a cultivar.
              const fish = group.variants.find(variant => variant.id === focusedCoverSpeciesId)
                || (focusedCoverSpeciesId && getGroupSourceSpeciesIds(group).includes(focusedCoverSpeciesId)
                  ? allFishes.find(species => species.id === focusedCoverSpeciesId) : null)
                || group.representativeSpecies;
              const isOwned = getGroupSourceSpeciesIds(group).some(id => ownedFishIds.has(id));
              const theme = getFishTemperatureTheme(fish);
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

                    {/* Plain-Language Equipment & Care Specs */}
                    {renderSpeciesEditorialChips(fish, theme, compactTags, isEn)}

                    {/* Bottom Action Dock: 主流行业标准按钮 (双向箭头混养 + 圆圈加号入缸) */}
                    <div className="mt-auto flex items-center justify-end gap-1.5 pt-1">
                      {isPriorityAtlasReferenceOnly(fish) ? <span data-atlas-reference-only={fish.id} className="text-[11px] text-slate-600 leading-snug">{isEn?'Care reference only':'仅养护参考'}</span> : <>
                      <button                        type="button"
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
                      </button></>}                    </div>
                  </div>
                </div>
              );
            }
            const fish = item.fish;
            const isOwned = ownedFishIds.has(fish.id);
            const imageClass = isOwned ? 'opacity-100' : 'opacity-90';
            const theme = getFishTemperatureTheme(fish);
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
                {renderSpeciesEditorialChips(fish, theme, compactTags, isEn)}
                {/* Bottom Pure Symbol Action Dock (Duotone Scale + Plus) */}
                <div className="mt-auto flex items-center justify-end gap-1.5 pt-1">
                  {isPriorityAtlasReferenceOnly(fish) ? <span data-atlas-reference-only={fish.id} className="text-[11px] text-slate-600 leading-snug">{isEn?'Care reference only':'仅养护参考'}</span> : <>
                  <button                    type="button"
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
                  </button></>}                </div>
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
            <div className="rounded-full border border-slate-200/80 bg-white px-2 py-1.5 text-center text-[12px] font-bold tabular-nums text-[#1E3F4B]">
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
          <div className="hidden max-w-full items-center gap-2 rounded-full border border-slate-200/70 bg-white/95 px-2.5 py-1.5 shadow-sm backdrop-blur-sm md:inline-flex">
            <button type="button" onClick={() => goToResultPage(currentResultPage - 1)} disabled={currentResultPage === 0} className="flex h-9 min-w-[96px] items-center justify-center gap-1 rounded-full border border-slate-200/80 bg-white px-3.5 text-[12.5px] font-bold text-[#1E3F4B] hover:bg-slate-50 disabled:bg-bg disabled:text-ink/28 cursor-pointer"><ChevronLeft className="h-4 w-4" />{t('encyclopedia.prevGroup')}</button>
            <div className="min-w-[88px] rounded-full border border-slate-200/80 bg-white px-3 py-1.5 text-center text-[12px] font-bold text-[#1E3F4B] tabular-nums">{t('encyclopedia.showingGroupCount', { current: currentResultPage + 1, total: resultPageCount })}</div>
            <button type="button" onClick={() => goToResultPage(currentResultPage + 1)} disabled={currentResultPage >= resultPageCount - 1} className="flex h-9 min-w-[96px] items-center justify-center gap-1 rounded-full border border-slate-200/80 bg-white px-3.5 text-[12.5px] font-bold text-[#1E3F4B] hover:bg-slate-50 disabled:bg-bg disabled:text-ink/28 cursor-pointer">{t('encyclopedia.nextGroup')}<ChevronRight className="h-4 w-4" /></button>
          </div>
        </div>
      )}

      {/* Public identity-only fish are in the same atlas grid, not a second reference list. */}

      {filteredFishes.length === 0 && !hasPublicIdentityReferenceMatch && (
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
        <div id="compatibility-calculator" className="scroll-mt-6 max-w-6xl mx-auto w-full flex flex-col gap-3">
          <div className="hidden md:flex items-center justify-between gap-3 py-1">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => changeViewMode('browse')}
                className="inline-flex h-8 items-center gap-1 rounded-full border border-slate-200/90 bg-white px-3 text-[12px] font-bold text-[#1E3F4B] shadow-2xs hover:bg-[#EFF6F8] transition-colors cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>{isEn ? 'Back' : '返回'}</span>
              </button>
              <h1 className="text-[20px] sm:text-[22px] font-extrabold tracking-tight text-[#1E3F4B]">
                {isEn ? 'Can They Live Together?' : '能不能一起养'}
              </h1>
            </div>
          </div>
        <Suspense fallback={<p role="status" className="p-6 text-center text-sm text-slate-500">{isEn ? 'Loading compatibility…' : '正在加载混养测算…'}</p>}>
        <CompatibilityRiskCalculator
          speciesIds={calculatorSpeciesIds}
          onSpeciesIdsChange={setCalculatorSpeciesIds}
          preferredSpeciesIds={Array.from(ownedFishIds)}
          aquariums={aquariumSnapshots}
          activeAquariumId={targetAquariumId || currentAquarium?.id}
          onAquariumChange={(aquariumId) => {
            // Persist the exact selected tank in the current workflow route.
            // This is navigation state, never an actual stocking operation.
            if (!aquariumSnapshots.some(item => item.id === aquariumId)) return;
            setTargetAquariumId(aquariumId);
            const params = new URLSearchParams(location.search);
            if (params.get('mode') === 'compatibility' && params.get('tank') !== aquariumId) {
              params.set('tank', aquariumId);
              navigate(location.pathname + '?' + params.toString() + location.hash, { replace: true });
            }
          }}
          onAddToAquarium={addCompatibilitySpeciesToAquarium}
          onRequestTankInfo={(missingRuleCodes, aquariumId) => {
            const panel = getCompatibilityTankSettingsPanel(missingRuleCodes);
            if (!panel) return;
            navigateToRoute(taskRoutes.aquarium.settingsForCompatibility(panel, aquariumId, calculatorSpeciesIds));
          }}
          onEditTankSettings={(panel, aquariumId) =>
            navigateToRoute(taskRoutes.aquarium.settingsForCompatibility(panel, aquariumId, calculatorSpeciesIds))}
          onCreateTank={() => navigateToRoute(taskRoutes.aquarium.create('compatibility'))}
          onViewAquarium={() => navigateToView('/aquarium')}
          onRecordExistingObservation={id => navigateToView('/aquarium?tank=' + encodeURIComponent(id) + '&action=observe-existing')}
          onBrowseSpecies={id => navigateToRoute(taskRoutes.encyclopedia.species(id, 'compatibility-alternative'))}
          onBrowseAtlas={() => {
            changeViewMode('browse');
            void navigateToSection('atlas-toolbar', { updateHash: false });
          }}
        />
        </Suspense>
        </div>
      )}
        </div>
      </div>

      <Dialog open={Boolean(selectedGroup || selectedIdentityReference) && !isCompatibilityClashOpen} onOpenChange={(open) => !open && !isCompatibilityClashOpen && closeAtlasDetail()}>
        <AdaptiveDetailContent showCloseButton={false}>
          {selectedGroup && selectedGroupVariant && (() => {
            const isFavorite = wishlistFishIds.has(selectedGroupVariant.id);
            const isInCalc = calculatorSpeciesIds.includes(selectedGroupVariant.id);
            const priorityProfile = isPriorityAtlasRecord(selectedGroupVariant);
            const referenceOnly = isPriorityAtlasReferenceOnly(selectedGroupVariant);
            // Display-only mitigation for a provably miscopied plant-care template
            // in older published species rows. Do not change API publication,
            // Reviewer/Field Authority decisions, or the compatibility engine.
            const seedHousing = seedFishData.find(item => item.id === selectedGroupVariant.id);
            const mistakenPlantTemplate = '属于造景或植物类，不会主动攻击鱼虾；主要注意光照、底床和是否会被草食性鱼啃食。';
            const repairAtlasCopy = selectedGroupVariant.housingReason?.trim() === mistakenPlantTemplate &&
              !!seedHousing && seedHousing.housingMode === '谨慎混养' &&
              /(?:不是|而非|并非)水草或造景/.test(seedHousing.housingReason || '') &&
              seedHousing.scientificName === selectedGroupVariant.scientificName;
            // Respect a stronger existing single-housing label while removing the
            // invalid plant copy. This affects atlas presentation only.
            const existingRole = getSpeciesRole(selectedGroupVariant, isEn);
            const standaloneAdvice = repairAtlasCopy && (
              getSpeciesHousingAuthority(selectedGroupVariant, isEn).solitaryRequired ||
              existingRole.includes('Single Species') || existingRole.includes('建议单养'));
            const atlasHousingMode = standaloneAdvice ? '建议单养' : repairAtlasCopy ? seedHousing!.housingMode : selectedGroupVariant.housingMode;
            const atlasHousingReason = repairAtlasCopy ? seedHousing!.housingReason : selectedGroupVariant.housingReason;
            // Exact display guard for old published descriptions from the local
            // 291-species catalog. This does not change taxonomic authority,
            // care approvals, compatibility or the published API snapshot.
            const staleMorphDescription =
              (selectedGroupVariant.id === 'sp_0372' &&
                selectedGroupVariant.description?.includes('适合在有大量石洞躲避的中型缸')) ||
              (selectedGroupVariant.id === 'sp_0416' &&
                selectedGroupVariant.description?.includes('非常认主，看到主人会主动游过来索食')) ||
              (selectedGroupVariant.id === 'sp_0374' &&
                selectedGroupVariant.description?.includes('更适合家庭中型鱼缸')) ||
              (selectedGroupVariant.id === 'sp_0270' &&
                selectedGroupVariant.description?.includes('食土鲷的白化品种。长鳍飘逸，红眼明显')) ||
              (selectedGroupVariant.id === 'sp_0110' &&
                selectedGroupVariant.description?.includes('背鳍带有梦幻的亮蓝色边缘')) ||
              (selectedGroupVariant.id === 'sp_0217' &&
                selectedGroupVariant.description?.includes('身体发出耀眼的白金光泽')) ||
              (selectedGroupVariant.id === 'sp_0414' &&
                selectedGroupVariant.description?.includes('银白色的长鳍在水中飘逸感无敌'));
            const correctedMorphDescription =
              (selectedGroupVariant.id === 'sp_0372' &&
                seedHousing?.description?.includes('尚未找到可核验的独立育种')) ||
              (selectedGroupVariant.id === 'sp_0416' &&
                seedHousing?.description?.includes('特级是未验证的贸易称谓')) ||
              (selectedGroupVariant.id === 'sp_0374' &&
                seedHousing?.description?.includes('短身体型不代表适合中小鱼缸')) ||
              (selectedGroupVariant.id === 'sp_0270' &&
                seedHousing?.description?.includes('不能直接改学名')) ||
              (selectedGroupVariant.id === 'sp_0110' &&
                seedHousing?.description?.includes('2018 年正式描述的 Channa bipuli')) ||
              (selectedGroupVariant.id === 'sp_0217' &&
                seedHousing?.description?.includes('没有该品系的独立证据')) ||
              (selectedGroupVariant.id === 'sp_0414' &&
                seedHousing?.description?.includes('可追溯的亲本物种'));
            const atlasDescription = staleMorphDescription && correctedMorphDescription &&
              seedHousing?.scientificName === selectedGroupVariant.scientificName
                ? seedHousing.description
                : selectedGroupVariant.description;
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
                                  ? 'border-2 border-[#1E3F4B] bg-white shadow-2xs ring-2 ring-[#1E3F4B]/20 scale-105'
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
                                <span className="absolute -bottom-0.5 h-1.5 w-1.5 rounded-full bg-[#1E3F4B] ring-1 ring-white" />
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
                          <span className="h-1.5 w-1.5 rounded-full bg-[#1E3F4B]" />
                          <span>{isEn ? 'Variants' : '品系 / 变种选择'}</span>
                          <span className="text-[9px] font-mono text-slate-400">({selectedGroup.variantCount})</span>
                        </span>
                        <span className="text-[10px] font-semibold text-[#1E3F4B] bg-[#EFF6F8] border border-[#1E3F4B]/20 rounded-full px-2 py-0.5">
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
                                  ? 'border-2 border-[#1E3F4B] bg-white ring-2 ring-[#1E3F4B]/20 shadow-2xs scale-105'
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
                                <span className="absolute -bottom-1 h-1.5 w-1.5 rounded-full bg-[#1E3F4B] ring-1 ring-white" />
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
                        {['sp_0110','sp_0217','sp_0270','sp_0414'].includes(selectedGroupVariant.id) && (
                          <span data-atlas-scientific-identity-held={selectedGroupVariant.id}
                            className="mt-0.5 block text-[10px] font-normal not-italic text-slate-400">
                            {isEn ? 'Similar trade names exist; confirm before buying' : '市面同名品种较多，买前建议确认'}
                          </span>
                        )}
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
                          {priorityProfile ? (isEn ? 'Category-specific care' : '分类养护资料') : <>{selectedGroupVariant.waterType === 'saltwater' ? '海水' : selectedGroupVariant.waterType === 'brackish' ? '汽水' : selectedGroupVariant.waterType === 'freshwater' ? '淡水' : `${getCareTaxonomyPath(selectedGroupVariant).waterType}（分类参考）`} · {selectedGroupVariant.temperament === 'Peaceful' ? '温和' : selectedGroupVariant.temperament === 'Aggressive' ? '好斗' : '有领地性'}</>}                        </span>
                        {(() => {
                          const temp = getCompatibilitySpeciesOverview(selectedGroupVariant).reviewedRanges.temperature;
                          if (!temp) return null;
                          return (
                            <span className="inline-flex items-center rounded-md bg-[#EEF6F9] px-2 py-0.5 text-[10px] font-semibold text-[#1E4E62]">
                              {temp.min}–{temp.max}°C
                            </span>
                          );
                        })()}
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[9.5px] font-medium text-slate-700">
                          {priorityProfile ? (referenceOnly ? (isEn?'Care reference only':'仅养护参考') : (isEn?'Compatibility requires separate checks':'混养需独立核验')) : (atlasHousingMode || '自然生息')}                        </span>
                      </div>
                    </div>

                    {/* One care summary: reviewed facts take priority; source facts fill only unreviewed gaps. */}
                    {(() => {
                      const reviewed = getCompatibilitySpeciesOverview(selectedGroupVariant);
                      const temp = reviewed.reviewedRanges.temperature;
                      const ph = reviewed.reviewedRanges.ph;
                      const minTank = getMinimumTankLiters(selectedGroupVariant);
                      const sizeProfile = buildSpeciesKnowledgeProfile(selectedGroupVariant).knowledge.spaceAndGrowth;
                      const adult = sizeProfile?.evidence.reviewStatus === 'reviewed' ? sizeProfile.adultLengthCm : null;
                      const source = getHouseholdSourceOnlyBatchReference(selectedGroupVariant.id);
                      // Identity-held genus/trade facts are context for readers, never
                      // species-specific husbandry limits or Compatibility evidence.
                      const genusContextOnly = !!source && reviewed.identityHeld &&
                        ['sp_0217', 'sp_0270', 'sp_0414'].includes(selectedGroupVariant.id) &&
                        source.speciesId === selectedGroupVariant.id &&
                        source.sourceScope === 'genus_context_only' && source.scientificName === 'Geophagus' &&
                        source.sourceReview !== 'insufficient' && !source.fieldAuthorityApproved &&
                        !source.compatibilityEligible && /^[a-f0-9]{64}$/.test(source.sourcePageSHA256);
                      const tradeIdentityOnly = !!source && reviewed.identityHeld &&
                        selectedGroupVariant.id === 'sp_0110' &&
                        source.speciesId === selectedGroupVariant.id &&
                        source.sourceScope === 'trade_identity_context_only' &&
                        source.publisherScientificName === 'Channa bipuli' &&
                        source.sourceReview !== 'insufficient' && !source.fieldAuthorityApproved &&
                        !source.compatibilityEligible && /^[a-f0-9]{64}$/.test(source.sourcePageSHA256);
                      // Exact archived Yo-Yo Loach household care is visible as source-only
                      // while its taxonomic/trade identity remains formally held.
                      const independentlyReferencedHeldLoach = !!source &&
                        selectedGroupVariant.id === 'sp_0127' &&
                        selectedGroupVariant.scientificName === 'Botia almorhae' &&
                        source.scientificName === 'Botia almorhae' &&
                        source.sourceScope === 'exact_species' &&
                        source.publisher === 'Fishkeeping' &&
                        source.sourceUrl === 'https://www.fishkeeping.co.uk/modules/caresheets/caresheet.php?caresheetID=200' &&
                        source.sourcePageSHA256 === '7bdedb214400c20b03e76e370587620a1aa570c456dea1343372ff2b895b1a70' &&
                        source.fieldAuthorityApproved === false && source.compatibilityEligible === false;
                      const exact = !!source && (!reviewed.identityHeld || independentlyReferencedHeldLoach) &&
                        source.sourceReview !== 'insufficient' &&
                        source.sourceScope === 'exact_species' &&
                        source.publisher !== 'FishBase' && // FishBase environment/maximum records are not household husbandry guidance.
                        source.scientificName.trim().toLowerCase() === (selectedGroupVariant.scientificName || '').trim().toLowerCase() &&
                        /^[a-f0-9]{64}$/.test(source.sourcePageSHA256);
                      const independentlyMatchedGuppy = !!source &&
                        (selectedGroupVariant.id === 'sp_0145' || selectedGroupVariant.id === 'sp_0170') &&
                        source.sourceScope === 'base_species_only' &&
                        source.scientificName === 'Poecilia reticulata' &&
                        source.priorityVarietyCareEvidence?.family === 'guppy' &&
                        source.priorityVarietyCareEvidence.strictMetricEligible === true &&
                        source.priorityVarietyCareEvidence.catalogScientificName === selectedGroupVariant.scientificName &&
                        source.priorityVarietyCareEvidence.variantCareApproved === false &&
                        source.priorityVarietyCareEvidence.compatibilityEligible === false &&
                        /^[a-f0-9]{64}$/.test(source.priorityVarietyCareEvidence.primarySource.originalPageSHA256);
                      // Identity-HOLD remains intact in Domain/T2. A separately archived,
                      // exact taxon-linked original-species care page may only fill the
                      // UI's source-reference layer, explicitly marked as identity pending.
                      const heldOriginalSourcePreview=!!source && reviewed.identityHeld &&
                        !!source.heldOriginalCareCandidate && source.sourceReview!=='insufficient' &&
                        source.heldOriginalCareCandidate.catalogScientificName===selectedGroupVariant.scientificName &&
                        (source.heldOriginalCareCandidate.evidenceScope==='identity_held_original_species_context' ||
                         source.heldOriginalCareCandidate.evidenceScope==='identity_held_domestic_trade_context') &&                        source.heldOriginalCareCandidate.fieldAuthorityApproved===false &&
                        source.heldOriginalCareCandidate.compatibilityEligible===false &&
                        source.fieldAuthorityApproved===false && source.compatibilityEligible===false;
                      const heldDomesticTradePreview=heldOriginalSourcePreview &&
                        source?.heldOriginalCareCandidate?.evidenceScope==='identity_held_domestic_trade_context';
                      type Field = 'temperature'|'ph'|'gh'|'adult_size'|'tank_size'|'group_size'|'temperament';
                      const findReference = (field: Field) => {
                        // Reviewed facts remain authoritative. Display the parent species'
                        // documented HOME recommended water conditions when no review exists,
                        // not a different biological tolerance range for each trade colour.
                        if (source?.sourceReview==='insufficient' ||
                            (reviewed.identityHeld && !independentlyMatchedGuppy && !independentlyReferencedHeldLoach && !heldOriginalSourcePreview)) return null;                        if(heldOriginalSourcePreview){
                          const heldField=source?.heldOriginalCareCandidate?.fields.find(f=>
                            f.field===field && f.sourceReview==='pending' &&
                            f.fieldAuthorityApproved===false && f.compatibilityEligible===false &&
                            f.sourceScope==='original_species_or_related_form_context' &&
                            f.sourceUrl.startsWith('https://') && /^[a-f0-9]{64}$/.test(f.sourcePageSHA256));
                          if (!heldField && field === 'adult_size' && selectedGroupVariant.id === 'sp_0374') {
                            // Exact-name trade reference, NOT an independently approved
                            // variant, HTML original, or eligibility for T2. Other six
                            // identity-held original-species fields remain unchanged.
                            const variant = source?.next25SourceOnlyCandidate;
                            const match = variant?.fields.find(item =>
                              item.field === 'adult_size' &&
                              item.sourceScope === 'named_variant_trade_web_extract_not_raw_html' &&
                              item.sourceReview === 'pending' &&
                              item.fieldAuthorityApproved === false &&
                              item.compatibilityEligible === false &&
                              item.sourceUrl === 'https://www.mariolabali.com/catalog/freshwater-fish/american-cichlids/short-body-oscar' &&
                              /^[a-f0-9]{64}$/.test(item.sourcePageSHA256));
                            if (variant?.catalogScientificName === selectedGroupVariant.scientificName && match &&
                                variant.fieldAuthorityApproved === false && variant.compatibilityEligible === false) {
                              return {
                                value:match.value,url:match.sourceUrl,publisher:match.publisher,
                                scope:'shared' as const,
                                sharedNote:'仅为 Short Body Oscar 商家品系参考；网页文本已归档并注明不是原始 HTML，不构成精确繁殖线身份批准、成体统一上限或混养许可。',
                                directValue:null,directUrl:null,directPublisher:null,
                              };
                            }
                          }
                          if(!heldField)return null;
                          return {
                            value:heldField.value,url:heldField.sourceUrl,publisher:heldField.publisher,
                            scope:'shared' as const,
                            sharedNote:heldDomesticTradePreview
                              ? '当前商品鱼的身份仍待核。本值只代表已注明范围的家养品系群或容易混称的贸易群体养护参考，不证明本品系或学名正确，也不进入混养判定。'                              : '当前品系身份尚未核实。本值只代表可追溯的原种／相应编号家庭养护参考，不是该品系专属阈值，也不参与入缸和混养判断。',                            directValue:null,directUrl:null,directPublisher:null,
                          };
                        }
                        const direct = source?.priorityVarietyCareEvidence?.varietyHouseholdFields?.[field];
                        const directValid = !!direct && direct.fieldAuthorityApproved===false &&
                          /^[a-f0-9]{64}$/.test(direct.originalPageSHA256);
                        const shared=(field==='temperature'||field==='ph'||field==='gh')
                          ? getSharedFamilyHouseholdWaterReference({
                              id:selectedGroupVariant.id,
                              scientificName:selectedGroupVariant.scientificName || '',
                              identityReadyForCareReference:!reviewed.identityHeld || independentlyMatchedGuppy,
                            },field)
                          :null;
                        if (shared && !shared.fieldAuthorityApproved && !shared.compatibilityEligible &&
                            !shared.strictMetricEligible && /^[a-f0-9]{64}$/.test(shared.originalPageSHA256))
                          return {
                            value:shared.value,url:shared.url,publisher:shared.publisher,
                            scope:'shared' as const,sharedNote:shared.note,
                            directValue:directValid ? direct.value : null,
                            directUrl:directValid ? direct.sourceUrl : null,
                            directPublisher:directValid ? direct.publisher : null,
                          };
                        if (directValid) return {
                          value:direct.value,url:direct.sourceUrl,publisher:direct.publisher,
                          scope:'direct' as const,sharedNote:null,
                          directValue:null,directUrl:null,directPublisher:null,
                        };
                        const candidate = source?.next25SourceOnlyCandidate;
                        const candidateMatched = !!candidate &&
                          candidate.catalogScientificName.trim().toLowerCase() === (selectedGroupVariant.scientificName || '').trim().toLowerCase() &&
                          candidate.fieldAuthorityApproved === false && candidate.compatibilityEligible === false;
                        const candidateField = candidateMatched ? candidate.fields.find(item =>
                          item.field === field && item.sourceReview === 'pending' &&
                          item.fieldAuthorityApproved === false && item.compatibilityEligible === false &&
                          item.sourceUrl.startsWith('https://') && /^[a-f0-9]{64}$/.test(item.sourcePageSHA256)) : null;
                        // Never replace an earlier direct source with the new batch candidate.
                        // All original-species and colour-cohort suggestions are contextual.
                        if (candidateField && !(exact && source?.values[field]?.trim())) {
                          const isNamed = candidateField.sourceScope === 'named_variant';
                          return {
                            value:candidateField.value,url:candidateField.sourceUrl,publisher:candidateField.publisher,
                            scope:isNamed ? 'direct' as const : 'shared' as const,
                            sharedNote:isNamed ? null : '本字段来自原种或相近品系的家庭养护来源，不是该品系独有的养护阈值。',
                            directValue:null,directUrl:null,directPublisher:null,
                          };
                        }
                        if (!exact || !source) return null;
                        const value=source.values[field];
                        if (!value?.trim()) return null;
                        const own=source.supplementalFieldSources?.[field];
                        if (own?.sourceArtifactKind==='parquet_table'||own?.publisher==='FishBase') return null;
                        return {
                          value,url:own?.sourceUrl||source.sourceUrl,publisher:own?.publisher||source.publisher,
                          scope:'direct' as const,sharedNote:null,
                          directValue:null,directUrl:null,directPublisher:null,
                        };
                      };
                      // Some audited "reviewed" size facts are published maximum
                      // records (TL/SL), not the typical adult size in a home tank.
                      // Preserve the reviewed number but disclose its measurement
                      // scope instead of calling it an ordinary adult-size estimate.
                      const sourceAdultContext = source?.values?.adult_size || '';
                      const recordedResearchAdultLength =
                        !!adult?.max &&
                        ['sp_0038', 'sp_0130', 'sp_0046', 'sp_0173', 'sp_0198'].includes(selectedGroupVariant.id) &&
                        /(?:最大记录|最大标准体长|研究最大值)/.test(sourceAdultContext) &&
                        /(?:典型|家养)/.test(sourceAdultContext);
                      const minReportedMaxLength =
                        recordedResearchAdultLength &&
                        selectedGroupVariant.id === 'sp_0198' &&
                        /至少\s*480\s*mm\s*SL/.test(sourceAdultContext) &&
                        adult?.max === 48;
                      const verified: Partial<Record<Field,string>> = {
                        temperature: temp ? `${temp.min}–${temp.max}℃` : undefined,
                        ph: ph ? `pH ${ph.min}–${ph.max}` : undefined,
                        // Only independently reviewed GH from the existing compatibility overview
                        // outranks source-only cultivar and parent-species care ranges.
                        gh: reviewed.reviewedRanges.gh ? `${reviewed.reviewedRanges.gh.min}–${reviewed.reviewedRanges.gh.max} dGH` : undefined,
                        tank_size: minTank ? `≥${minTank}L` : undefined,
                        adult_size: adult?.max ? (minReportedMaxLength ? `≥${adult.max} cm（SL，来源记录）` : `${adult.min ? `${adult.min}–` : ''}${adult.max} cm`) : undefined,
                      };
                      if (isPriorityAtlasRecord(selectedGroupVariant)) {
                        return <PriorityAquaticCareFields fish={selectedGroupVariant} isEn={isEn} reviewedValues={reviewed.identityHeld ? {} : verified} />;
                      }
                      const fields: Array<{key:Field,label:string,full?:boolean}> = [
                        {key:'temperature',label:isEn?'🌡️ Temperature':'🌡️ 适宜水温',full:true},
                        {key:'ph',label:isEn?'💧 pH':'💧 酸碱度 (pH)',full:true},
                        {key:'tank_size',label:isEn?'📦 Tank':'📦 最低水体'},
                        {key:'adult_size',label:recordedResearchAdultLength?(minReportedMaxLength?(isEn?'📏 Source-reported maximum':'📏 来源报告最大体长'):(isEn?'📏 Recorded maximum length':'📏 来源最大体长')):(isEn?'📏 Adult length':'📏 成体体长')},
                        {key:'gh',label:isEn?'💧 GH':'💧 总硬度 (GH)'},
                        {key:'group_size',label:isEn?'🐟 Group size':'🐟 群体数量'},
                        {key:'temperament',label:isEn?'🐠 Behaviour':'🐠 行为与性格',full:true},
                      ];
                      const compactCare = (key: Field, raw: string): string => {
                        const text = raw.replace(/（[^）]*(?:审核|批准|混养|阈值|来源参考)[^）]*）/g, '').trim();
                        const range = (unit: string) => {
                          const m = text.match(new RegExp('(\\d+(?:\\.\\d+)?)\\s*[–—-]\\s*(\\d+(?:\\.\\d+)?)\\s*'+unit, 'i'));
                          return m ? `${m[1]}–${m[2]}` : null;
                        };
                        if (key === 'temperature') { const r=range('(?:°\\s*C|℃)'); if(r)return r+'°C'; }
                        if (key === 'ph') {const m=text.match(/pH\s*(\d+(?:\.\d+)?)\s*[–—-]\s*(\d+(?:\.\d+)?)/i)||text.match(/(\d+(?:\.\d+)?)\s*[–—-]\s*(\d+(?:\.\d+)?)/);if(m)return `pH ${m[1]}–${m[2]}`; }
                        if (key === 'gh') {
                          const upper = text.match(/≤\s*(\d+(?:\.\d+)?)\s*dGH/i);
                          if (upper) return `≤${upper[1]} dGH`;
                          const r=range('dGH');if(r)return r+' dGH';
                        }
                        if (key === 'adult_size') {const m=text.match(/(\d+(?:\.\d+)?)(?:\s*[–—-]\s*(\d+(?:\.\d+)?))?\s*cm/i);if(m)return `${m[1]}${m[2]?'–'+m[2]:''} cm`;}
                        if (key === 'tank_size') {
                          // A minimum tank footprint is not a volume: never convert it to litres.
                          const footprint=text.match(/缸底[^；。]*?≥\s*(\d+)\s*[×x]\s*(\d+)\s*cm/i);
                          if(footprint)return `缸底≥${footprint[1]}×${footprint[2]}cm`;
                          const m=text.match(/(\d+(?:\.\d+)?)\s*L\b/i);
                          if(m)return `${/(?:≥|至少|不低于)\s*\d+\s*L/i.test(text)?'≥':'约'}${m[1]}L`;
                        }
                        if (key === 'group_size') {
                          if (/雄鱼.*单养/.test(text)) return '雄鱼单养';
                          if (/建议成对饲养/.test(text)) return '建议成对';
                          if (/可成对[，；,;]/.test(text)) return '可成对';
                          // When two publishers disagree, do not silently render only
                          // "can be kept alone" while hiding the primary shoal suggestion.
                          const disputedMin=text.match(/至少\s*(\d+)\s*尾/);
                          if (disputedMin && /可单养/.test(text)) return `建议≥${disputedMin[1]}尾（来源有分歧）`;
                          if (/可单养/.test(text)) return '可单养';
                          // Preserve a breeder's recommended sex ratio; "2–3 females per male"
                          // is NOT an independently verified schooling minimum of 2–3 fish.
                          const ratio=text.match(/(\d+)\s*尾雄鱼.{0,12}?(\d+)\s*[–—-]\s*(\d+)\s*尾雌鱼/);
                          if(ratio)return `${ratio[1]}雄＋${ratio[2]}–${ratio[3]}雌`;
                          const m=text.match(/\d+\s*[–—-]\s*\d+\s*尾|\d+\s*尾(?:及以上|以上)?/);
                          if(m)return '建议 '+m[0].replace(/\s+/g,' ').trim();
                        }
                        const first=text.split(key==='temperament' ? /[；;。，,]/ : /[；;。]/)[0].trim();
                        return first.length>30?first.slice(0,29)+'…':(first||raw);
                      };
                      const careExplanation: Record<Field,string> = {
                        temperature: isEn?'Keep the temperature stable; publishers may suggest different ranges.':'水温需尽量稳定，不同来源的建议区间可能不同。',
                        ph: isEn?'pH should be interpreted with actual water conditions.':'pH 是水的酸碱度，应结合实际水质和稳定性判断。',
                        tank_size: isEn?'Tank volume alone does not ensure enough swimming room.':'最低缸容并不代表所有情况都足够，还需考虑缸高、数量和活动空间。',
                        adult_size: recordedResearchAdultLength
                          ? (isEn ? 'A reported maximum TL/SL record is not the typical home-kept adult length. Check tank footprint and swimming needs separately.' : '此数值是来源报告的最大体长（TL 含尾、SL 不含尾），并非家庭养殖的典型成体长度；选缸还需看缸底与活动空间。')
                          : (isEn?'Body length and height including fins are different.':'体长与含鳍体高不是一回事，选缸时还应看鱼缸高度。'),
                        gh: isEn?'GH measures general hardness, not carbonate hardness (KH).':'GH 表示总硬度，与碳酸盐硬度 KH 不同。',
                        group_size: isEn?'Recommended group size is not necessarily a mandatory minimum.':'来源建议数量不一定是强制群游下限，应结合空间判断。',
                        temperament: isEn?'Behaviour can change with breeding, tankmates and space.':'行为受繁殖期、同缸鱼和空间影响，不能单凭性格决定混养。',
                      };
                      return (
                         <section data-atlas-unified-care={selectedGroupVariant.id} data-atlas-care-source-scope={source?.sourceScope || 'none'} data-atlas-care-source-matched={String(exact)} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {source && (genusContextOnly || tradeIdentityOnly) && (
                            <aside data-atlas-context-reference={selectedGroupVariant.id} data-atlas-context-grade={genusContextOnly ? 'genus_only' : 'trade_identity_only'} className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2 text-[11px] leading-relaxed text-slate-600">
                              <span>{isEn
                                ? 'Similar trade names exist; specs below follow closely related varieties. Confirm adult size before buying.'
                                : '市面上同名品种较多，以下参数按相近品种整理，买前建议向商家确认成体大小。'}</span>
                              <a data-atlas-context-source-link={selectedGroupVariant.id} href={source.sourceUrl} target="_blank" rel="noopener noreferrer" className="shrink-0 text-sky-700 underline underline-offset-2">{isEn ? 'View source' : '查看来源'}</a>
                            </aside>
                          )}
                          {fields.map(({key,label,full}) => {
                            const approved = !!verified[key], ref = findReference(key);
                            const status = approved?'reviewed':ref?'source_reference':'pending';
                            // Show verified genus background inline without falsely filling
                            // the 28 still-pending exact-identity care-field slots.
                            const genusBackground = genusContextOnly && !approved && !ref
                              ? source?.values[key]?.trim() || null : null;
                            const balloonAdultGap = key === 'adult_size' && !approved && !ref &&
                              ['sp_0372', 'sp_0416'].includes(selectedGroupVariant.id);
                            const range = key==='temperature' ? temp : key==='ph' ? ph : null;
                            const lower = key==='temperature'?16:4.5, upper=key==='temperature'?34:9;
                            const left = range?Math.max(0,Math.min(100,(range.min-lower)/(upper-lower)*100)):0;
                            const width = range?Math.max(8,Math.min(100-left,(range.max-range.min)/(upper-lower)*100)):0;
                            return (
                              <article key={key} data-atlas-care-field={key} data-atlas-care-status={status} data-atlas-care-reference-scope={ref?.scope || 'none'} data-atlas-care-identity-pending={heldOriginalSourcePreview?'true':undefined}                                data-atlas-reviewed-temperature={key==='temperature'?(approved?'reviewed':'pending'):undefined}
                                data-atlas-reviewed-ph={key==='ph'?(approved?'reviewed':'pending'):undefined}
                                data-atlas-reviewed-tank={key==='tank_size'?(approved?'reviewed':'pending'):undefined}
                                data-atlas-reviewed-adult={key==='adult_size'?(approved?'reviewed':'pending'):undefined}
                                className={`rounded-[14px] border border-slate-200/90 bg-white p-3 shadow-2xs ${full?'sm:col-span-2':''}`}>
                                <div className="flex items-start justify-between gap-2">
                                  <span className="text-[11px] font-bold text-slate-700">{label}</span>
                                  <div className="flex shrink-0 items-center gap-0.5">
                                    <Popover.Root>
                                      <Popover.Trigger type="button"
                                        data-atlas-care-help-trigger={key}
                                        aria-label={isEn?`${label} explanation`:`${label}说明`}
                                        title={isEn?'What does this mean?':'查看字段说明'}
                                        className="inline-flex h-6 w-6 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-sky-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                                      ><Info className="h-3.5 w-3.5"/></Popover.Trigger>
                                      <Popover.Portal>
                                        <Popover.Positioner side="bottom" align="end" sideOffset={6} className="z-[1200]">
                                          <Popover.Popup data-atlas-care-help-popup={key} className="w-[min(19rem,calc(100vw-2rem))] rounded-xl border border-slate-200 bg-white p-3 text-left text-[12px] leading-relaxed text-slate-700 shadow-xl outline-none">
                                            <Popover.Title className="mb-1 font-semibold text-slate-900">{label}</Popover.Title>
                                            <Popover.Description>
                                              {approved
                                                ? (isEn?'Common home-aquarium range; keep water stable.':'家庭常见推荐范围，日常保持稳定即可。')
                                                : ref
                                                  ? (isEn?'Home-care reference from public aquarium sources.':'来自公开水族资料的养护参考。')
                                                  : (isEn?'Not recorded yet; confirm with the seller if needed.':'该项参数暂未收录，买前可向商家确认。')}
                                            </Popover.Description>
                                            <p className="mt-1.5">{careExplanation[key]}</p>
                                          </Popover.Popup>
                                        </Popover.Positioner>
                                      </Popover.Portal>
                                    </Popover.Root>
                                    {ref && (
                                      <Popover.Root>
                                        <Popover.Trigger type="button"
                                          data-atlas-care-source-trigger={key}
                                          aria-label={isEn?`${label} sources`:`${label}来源`}
                                          title={isEn?'Source and differences':'查看来源和差异'}
                                          className="inline-flex h-6 w-6 items-center justify-center rounded-full text-slate-500 hover:bg-sky-50 hover:text-sky-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                                        ><BookOpen className="h-3.5 w-3.5"/></Popover.Trigger>
                                        <Popover.Portal>
                                          <Popover.Positioner side="bottom" align="end" sideOffset={6} className="z-[1200]">
                                            <Popover.Popup data-atlas-care-source-popup={key} className="w-[min(20rem,calc(100vw-2rem))] rounded-xl border border-slate-200 bg-white p-3 text-left text-[12px] leading-relaxed text-slate-700 shadow-xl outline-none">
                                              <Popover.Title className="mb-1 font-semibold text-slate-900">{isEn?'Care source':'养护来源'} · {label}</Popover.Title>
                                              {independentlyReferencedHeldLoach && (
                                                <p data-atlas-care-identity-hold-notice={key} className="mb-2 text-[11px] text-amber-800">
                                                  {isEn
                                                    ? 'Species identity is still under review; this sheet also names Botia lohachata. These are reference suggestions, not an approved compatibility identity.'
                                                    : '物种身份仍待核验；该来源同时列出 Botia lohachata。以下仅为该名义物种的养护参考，不能直接用于混养判断。'}
                                                </p>
                                              )}
                                              {approved && <p data-atlas-care-reviewed-value={key} className="mb-1.5"><strong>{isEn?'Reviewed':'已核验'}：</strong>{verified[key]}</p>}
                                              <p data-atlas-care-source-value={key}><strong>{selectedGroupVariant.id==='sp_0374' && key==='adult_size'?(isEn?'Short-body trade reference':'短体商家参考'):ref.scope==='shared'?(isEn?'Shared home-care reference':'同原种家庭养护参考'):(isEn?'Publisher advice':'来源参考')}：</strong>{ref.value}</p>
                                              {ref.scope==='shared' && (
                                                <p data-atlas-care-shared-explanation={key} className="mt-1.5 text-[11px] text-slate-600">
                                                  {isEn?'Not a cultivar-specific threshold or a compatibility approval.':'此值不是品系独有的水质阈值，也没有直接获得混养审批。'} {ref.sharedNote}
                                                </p>
                                              )}
                                              {ref.directValue && ref.directUrl && (
                                                <div className="mt-2 border-t border-slate-100 pt-2" data-atlas-care-variant-publisher={key}>
                                                  <p><strong>{isEn?'Named-strain publisher advice':'品系原来源另有建议'}：</strong>{ref.directValue}</p>
                                                  <a href={ref.directUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block break-all text-sky-800 underline underline-offset-2">{ref.directPublisher}</a>
                                                </div>
                                              )}
                                              <p className="mt-1.5 text-[11px] text-slate-600">
                                                {approved
                                                  ? (isEn?'Reviewed range stays primary; publisher recommendations do not override it.':'主卡片保留已核验事实，不因不同来源建议自动改动。')
                                                  : (isEn?'Home-care reference only; not approved for compatibility decisions.':'家庭养护参考，不代表适用于所有情境或可直接用于混养判断。')}
                                              </p>
                                              <a data-atlas-care-source-link={key} href={ref.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block break-all text-sky-800 underline underline-offset-2">
                                                {isEn?'Shared source':'来源'}：{ref.publisher}
                                              </a>
                                            </Popover.Popup>
                                          </Popover.Positioner>
                                        </Popover.Portal>
                                      </Popover.Root>
                                    )}
                                  </div>
                                </div>
                                <p data-atlas-care-primary={key} className={`mt-1 text-slate-800 ${approved?'text-[13px] font-bold':'text-[12px] font-semibold leading-relaxed'}`}>
                                  {verified[key] || (ref ? compactCare(key, ref.value) : (isEn?'Not recorded yet':'暂未收录'))}
                                </p>
                                {genusBackground && (
                                  <p data-atlas-care-genus-background={key} className="mt-1.5 text-[11px] leading-relaxed text-sky-800">
                                    <span className="font-semibold">{isEn ? 'Genus context (not this variety): ' : '属级资料参考（非本品系数值）：'}</span>{genusBackground}
                                  </p>
                                )}
                                {balloonAdultGap && (
                                  <p data-atlas-care-variant-size-gap={selectedGroupVariant.id} className="mt-1.5 text-[11px] leading-relaxed text-slate-600">
                                    {isEn ? 'The adult size of this exact balloon variety is not established. Other sourced care context remains available above.' : '仅该短体品系的准确成体尺寸仍缺直接来源；其他已有来源参考可继续查看，不套用普通原种体长。'}
                                  </p>
                                )}
                                {approved && range && (
                                  <div className="mt-2 relative h-2 overflow-hidden rounded-full bg-slate-100">
                                    <div className={`absolute inset-y-0 rounded-full ${key==='temperature'?'bg-gradient-to-r from-sky-400 via-amber-400 to-rose-500':'bg-gradient-to-r from-amber-400 via-emerald-400 to-teal-500'}`}
                                      style={{left:`${left}%`,width:`${width}%`}}/>
                                  </div>
                                )}
                                {approved && key==='tank_size' && minTank && (
                                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                                    <div className="h-full rounded-full bg-gradient-to-r from-teal-400 to-emerald-600" style={{width:`${Math.max(10,Math.min(100,minTank/160*100))}%`}}/>
                                  </div>
                                )}
                              </article>
                            );
                          })}
                        </section>
                      );
                    })()}

                    {/* Source attribution is optional detail, not a second equal-status care panel. */}
                    <details data-atlas-care-source-details={selectedGroupVariant.id} className="text-right">
                      <summary className="ml-auto inline-flex cursor-pointer items-center gap-1 text-[10.5px] font-medium text-slate-500 hover:text-sky-800"><BookOpen className="h-3.5 w-3.5"/>{isEn?'All source records':'完整来源档案'}</summary>
                      <div className="mt-2 space-y-2">
                    {(() => {
                      const reference = getHouseholdSourceOnlyBatchReference(selectedGroupVariant.id);
                      const atlasScientificName = (selectedGroupVariant.scientificName || '').trim().toLowerCase();
                      const publisherScientificName = reference?.scientificName.trim().toLowerCase() ?? '';
                      const isBaseSpeciesContext = reference?.sourceScope === 'base_species_only'
                        && (atlasScientificName === publisherScientificName
                          || atlasScientificName.startsWith(publisherScientificName + ' var.'));                      const isDomesticComplexContext = reference?.sourceScope === 'domestic_complex_context_only'
                        && publisherScientificName === 'ancistrus sp.'
                        && atlasScientificName.startsWith('ancistrus sp.');
                      // Trade/genus/bred-hybrid sources have NO verified variant identity.
                      // These only offer family-care or taxonomic-context reference, never T2 verdicts.
                      const isHybridContext = reference?.sourceScope === 'hybrid_group_context_only'
                        && atlasScientificName.startsWith('cichlasoma var.');
                      const isGenusContext = reference?.sourceScope === 'genus_context_only'
                        && publisherScientificName === 'geophagus'
                        && atlasScientificName.startsWith('geophagus ');
                      const isTradeIdentityContext = reference?.sourceScope === 'trade_identity_context_only'
                        && reference.speciesId === selectedGroupVariant.id;
                      const isNonDecisionContext = isHybridContext || isGenusContext || isTradeIdentityContext;
                      const identityReviewHeld = getCompatibilitySpeciesOverview(selectedGroupVariant).identityHeld;
                      // Non-decision display only for an exact, SHA-verified specialist L-number reference.
                      // This never clears the identity hold used by the compatibility engine.
                      const exactSpecialistLNumberReference = reference?.publisher === 'Welsfans'
                        && publisherScientificName === atlasScientificName
                        && /\bL\d{3}\b/i.test(reference.scientificName)
                        && /^[a-f0-9]{64}$/.test(reference.sourcePageSHA256);
                      // Per-field source display: missing sibling fields cannot hide a real field.
                      const presentSourceFieldCount = reference
                        ? Object.values(reference.values).filter(value => typeof value === 'string' && value.trim().length > 0).length
                        : 0;
                      const sourceMissingLabels = ([
                        ['temperature', isEn ? 'temperature' : '水温'],
                        ['ph', 'pH'],
                        ['gh', 'GH'],
                        ['adult_size', isEn ? 'adult size' : '成体体长'],
                        ['tank_size', isEn ? 'tank' : '缸容／缸底尺寸'],
                        ['group_size', isEn ? 'social group' : '群体要求'],
                        ['temperament', isEn ? 'behaviour' : '性格'],
                      ] as const).filter(([key]) => !reference?.values[key]?.trim()).map(([, label]) => label);
                      if (!reference) {
                        if (!['灯科鱼', '慈鲷/斗鱼', '鱼类', '鲶鱼/异型'].includes(selectedGroupVariant.category)) return null;
                        return (
                          <section
                            data-atlas-household-source-unavailable={selectedGroupVariant.id}
                            data-source-missing-reason={identityReviewHeld ? 'identity_held' : 'no_licensed_exact_reference'}
                            className="rounded-[14px] border border-amber-200 bg-amber-50/60 p-3 text-[11px] leading-relaxed text-slate-700"
                          >
                            <p className="font-semibold text-amber-900">
                              {isEn ? 'Household care references still incomplete' : '家庭养护来源尚不完整'}
                            </p>
                            <p className="mt-1">
                              {identityReviewHeld
                                ? (isEn ? 'This variety’s identity is still under review. Original-species values must not be used as confirmed variety limits.' : '该品系身份仍待确认，原种数值不可直接当成当前品系的养护阈值。')
                                : (isEn ? 'No verified exact-variety care source is available for this record yet.' : '当前记录尚无可核对的精确品系养护来源；原种背景不能代替专属资料。')}
                            </p>
                            <p className="mt-1" data-source-missing-fields="all">
                              {isEn ? 'Source gaps: ' : '待补来源：'}{sourceMissingLabels.join('、')}
                            </p>
                          </section>
                        );
                      }
                      const sourceMismatch = publisherScientificName !== atlasScientificName &&
                        !isBaseSpeciesContext && !isDomesticComplexContext && !isNonDecisionContext;
                      const identityWithheld = !isBaseSpeciesContext && !isDomesticComplexContext &&
                        !isNonDecisionContext && identityReviewHeld && !exactSpecialistLNumberReference;
                      const noDisplayableSource = presentSourceFieldCount === 0 &&
                        reference.sourceReview !== 'insufficient' && !isTradeIdentityContext;
                      if (sourceMismatch || identityWithheld || noDisplayableSource) {
                        const reason = identityWithheld ? 'identity_held' :
                          sourceMismatch ? 'source_taxonomy_mismatch' : 'source_fields_not_ready';
                        return (
                          <section
                            data-atlas-household-source-unavailable={selectedGroupVariant.id}
                            data-source-missing-reason={reason}
                            className="rounded-[14px] border border-amber-200 bg-amber-50/60 p-3 text-[11px] leading-relaxed text-slate-700"
                          >
                            <p className="font-semibold text-amber-900">
                              {isEn ? 'Household care source is not ready for this identity' : '当前身份的家庭养护来源尚不可用'}
                            </p>
                            <p className="mt-1">
                              {identityWithheld
                                ? (isEn ? 'Species or variety identity is under review; existing publisher values are withheld for this record.' : '品系或物种身份仍待核实，已发现的来源数值暂不用于当前记录。')
                                : (isEn ? 'Publisher identity or field source is not yet confirmed for this record.' : '来源学名与当前记录尚未准确对应，或暂无可展示的合格字段。')}
                            </p>
                            <p data-source-missing-fields="all" className="mt-1">
                              {isEn ? 'Source-supported care fields unavailable until identity verification.' : '水温、pH、GH、体长、缸容、群体要求和性格均须按当前身份重新核对。'}
                            </p>
                          </section>
                        );
                      }
                      return (
                        <section
                          data-atlas-household-source-reference={reference.speciesId}
                          data-source-review={reference.sourceReview}
                          data-source-reference-field-count={presentSourceFieldCount}
                          data-source-applicability={isTradeIdentityContext ? 'trade_identity_context_only' : isGenusContext ? 'genus_context_only' : isHybridContext ? 'hybrid_group_context_only' : isDomesticComplexContext ? 'domestic_complex_context_only' : isBaseSpeciesContext ? 'base_species_only' : reference.sourceScope === 'exact_species' ? 'exact_species' : 'source_scope_pending'}
                          data-field-authority-approved="false"
                          data-compatibility-eligible="false"
                          className="rounded-[14px] border border-sky-200 bg-sky-50/60 p-3 shadow-2xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h4 className="text-[12px] font-bold text-slate-900">
                              {reference.publisher === 'FishBase' && reference.values.adult_size && presentSourceFieldCount === 1
                                ? (isEn ? 'Species records · Publisher maximum length' : '物种资料 · 来源最大体长记录')
                                : (isEn ? 'Family aquarium · Publisher reference' : '家庭养护 · 来源参考值')}                            </h4>
                            <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-sky-800">
                              {isEn ? 'Not scientifically approved' : '未获独立科学批准'}
                            </span>
                          </div>
                          {!reference.sourceScope && (
                            <p data-source-scope-pending="true" className="mt-2 text-[10.5px] leading-relaxed text-amber-900">
                              {isEn ? 'Publisher taxon scope needs verification; these are unapproved background references, not exact-species care thresholds.' : '来源适用物种范围待核验：以下仅是来源背景参考，不作为该物种的已确认养护阈值。'}
                            </p>
                          )}
                          {reference.publisher === 'FishBase' && reference.sourceContextNote && (
                            <p data-source-context-field-note="true" className="mt-2 text-[11px] leading-relaxed text-slate-600">
                              {reference.sourceContextNote}
                            </p>
                          )}
                          {isBaseSpeciesContext && (
                            <p data-source-original-taxon-only="true" className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-2 text-[11px] leading-relaxed text-amber-900">
                              {isEn
                                ? ('Base species ' + reference.scientificName + ' only. Not verified for this variety; these are contextual source values, not its care limits.')
                                : ('仅为原种 ' + reference.scientificName + ' 的来源参考，尚未核实适用于当前改良品系，不能当作该品系的养护阈值。')}
                              {reference.publisherScientificName && (
                                <span data-source-taxonomy-alias="true" className="mt-1 block">
                                  {isEn
                                    ? ('Publisher taxon label: ' + reference.publisherScientificName + ' (catalog base: ' + reference.scientificName + ').')
                                    : ('来源所用学名：' + reference.publisherScientificName + '（图鉴记录：' + reference.scientificName + '），仅为来源身份对照。')}
                                </span>
                              )}
                            </p>
                          )}
                          {isBaseSpeciesContext && reference.cultivarVariantEvidence && (
                            <p
                              data-source-cultivar-identity-evidence={reference.speciesId}
                              data-source-cultivar-care-approved="false"
                              className="mt-2 text-[10.5px] leading-relaxed text-slate-700"
                            >
                              <span className="font-semibold">{isEn ? 'Documented cultivated form (reference only): ' : '品系身份参考（不作为养护批准）：'}</span>
                              {reference.cultivarVariantEvidence.homeCareNote}
                              {' '}
                              <a
                                href={reference.cultivarVariantEvidence.sourceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="underline underline-offset-2 text-sky-800"
                              >
                                Aquarium Logbuch
                              </a>
                              {' · '}
                              <a
                                href="https://creativecommons.org/licenses/by-nc-sa/4.0/"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="underline underline-offset-2 text-slate-600"
                              >
                                CC BY-NC-SA 4.0
                              </a>
                            </p>
                          )}
                          {isBaseSpeciesContext && reference.priorityVarietyCareEvidence && (
                            <section
                              data-variant-household-source={reference.speciesId}
                              data-variant-family={reference.priorityVarietyCareEvidence.family}
                              data-variant-care-approved="false"
                              className="mt-2 rounded-lg border border-sky-200 bg-sky-50/60 px-2.5 py-2 text-[10.5px] leading-relaxed text-slate-700"
                            >
                              <p className="font-semibold text-sky-900">
                                {isEn ? 'Variety-specific home-care notes · attributed reference' : '当前品系的家庭养护注意事项 · 来源参考'}
                              </p>
                              <p className="mt-1">{reference.priorityVarietyCareEvidence.careNote}</p>
                              <p className="mt-1.5 text-sky-800">
                                <a
                                  href={reference.priorityVarietyCareEvidence.primarySource.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="underline underline-offset-2"
                                >
                                  {reference.priorityVarietyCareEvidence.primarySource.publisher}
                                </a>
                                {reference.priorityVarietyCareEvidence.secondarySource && (
                                  <>
                                    {' · '}
                                    <a
                                      href={reference.priorityVarietyCareEvidence.secondarySource.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="underline underline-offset-2"
                                    >
                                      {reference.priorityVarietyCareEvidence.secondarySource.publisher}
                                    </a>
                                  </>
                                )}
                              </p>
                              {Object.entries(reference.priorityVarietyCareEvidence.varietyHouseholdFields ?? {}).map(([field, fact]) => (
                                <p
                                  key={field}
                                  data-variant-direct-care-field={field}
                                  className="mt-2 rounded-md border border-sky-100 bg-white/80 p-2"
                                >
                                  <span className="font-semibold">{({
                                    temperature: isEn ? 'Temperature · ' : '水温 · ',
                                    ph: isEn ? 'pH · ' : '酸碱度 · ',
                                    gh: isEn ? 'GH · ' : '总硬度 · ',
                                    adult_size: isEn ? 'Adult size · ' : '成体大小 · ',
                                    tank_size: isEn ? 'Aquarium space · ' : '缸容与活动空间 · ',
                                    group_size: isEn ? 'Schooling · ' : '群体要求 · ',
                                    temperament: isEn ? 'Behaviour · ' : '行为与性格 · ',
                                  } as Record<string,string>)[field] ?? (isEn ? 'Reference · ' : '来源参考 · ')}</span>
                                  {fact.value}
                                  {' '}
                                  <a href={fact.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-sky-800 underline underline-offset-2">
                                    {fact.publisher}
                                  </a>
                                </p>
                              ))}
                              <p className="mt-1.5 text-[10px] text-slate-500">
                                {isEn ? 'Not an approved minimum, water-chemistry target, or tankmate permission.' : '仅是家庭养护来源建议，不是已审核的最低阈值、水质定值或混养许可。'}
                              </p>
                            </section>
                          )}
                          {isDomesticComplexContext && (
                            <p data-source-domestic-complex-only="true" className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-2 text-[11px] leading-relaxed text-amber-900">
                              {isEn
                                ? 'Domestic Ancistrus stock-group context only. The source does not verify the lineage or care thresholds of this named colour/fin variety. GH and other ranges are not compatibility or stocking permissions.'
                                : '仅为家养胡子异型品系群参考；来源未核实当前颜色／长鳍品系的血统及专属养护阈值。包括 GH 在内的参考值不能作为混养或入缸许可。'}
                            </p>
                          )}
                          {isNonDecisionContext && (
                            <p data-source-context-warning="true" className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-2 text-[11px] leading-relaxed text-amber-900">
                              {isEn
                                ? 'Group-level care or trade identity reference only; this variant has not been identified and these are not approved husbandry limits.'
                                : reference.sourceContextNote}
                              {reference.publisherScientificName && isTradeIdentityContext && (
                                <span data-source-trade-taxon-candidate="true" className="mt-1 block">
                                  {isEn ? 'Publisher taxon candidate: ' : '来源涉及的候选学名：'}
                                  {reference.publisherScientificName}
                                  {isEn ? '. Not confirmed for this catalogue record.' : '；尚不能认定为当前记录的真实物种。'}
                                </span>
                              )}
                            </p>
                          )}
                          {reference.sourceScope === 'exact_species'
                            && reference.publisherScientificName
                            && reference.publisherScientificName.trim().toLowerCase() !== publisherScientificName && (
                              <p data-source-taxonomy-alias="true" className="mt-2 rounded-lg border border-sky-200 bg-white px-2.5 py-2 text-[11px] leading-relaxed text-slate-700">
                                {isEn
                                  ? ('Publisher uses the taxonomic combination ' + reference.publisherScientificName + '; do not confuse it with a similarly marketed species.')
                                  : (reference.sourceContextNote || ('来源采用学名 ' + reference.publisherScientificName + '，本站保留旧学名，不能混同类似商品名。'))}
                              </p>
                            )}
                          {identityReviewHeld && exactSpecialistLNumberReference && (
                            <p data-source-identity-hold="true" className="mt-2 rounded-lg bg-amber-50 p-2 text-[11px] leading-relaxed text-amber-900">
                              {isEn
                                ? 'The L-number matches this source; the catalog identity is still under review. This is not a compatibility decision.'
                                : 'L 编号与来源对应，但本站物种身份仍在审核；仅供查阅，不作为混养依据。'}
                            </p>
                          )}
                          {reference.sourceReview === 'insufficient' ? (
                            <p className="mt-2 text-[11px] leading-relaxed text-amber-800">
                              {isEn
                                ? 'Independent source review found insufficient support. Publisher values are withheld.'
                                : '独立来源审核判定证据不足，此来源的数值暂不展示。'}
                            </p>
                          ) : isTradeIdentityContext ? (
                            <p data-source-identity-only="true" className="mt-2.5 text-[11px] leading-relaxed text-slate-700">
                              {isEn
                                ? 'Identity evidence only; temperature, pH, adult size, and tank dimensions are not issued until the traded fish is identified.'
                                : '本来源仅用于核对商品名与学名冲突；水温、pH、体长和缸容在实鱼身份确认前均不签发。'}
                            </p>
                          ) : (
                            <dl className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                              {([
                                ['temperature', isEn ? 'Temperature' : '水温', reference.values.temperature],
                                ['ph', 'pH', reference.values.ph],
                                ...(reference.values.gh ? ([['gh', isEn ? 'GH (publisher context)' : 'GH（来源参考）', reference.values.gh]] as const) : []),
                                ...(reference.values.group_size ? ([['group_size', isEn ? 'Publisher social group' : '群体数量（来源参考）', reference.values.group_size]] as const) : []),
                                ...(reference.values.temperament ? ([['temperament', isEn ? 'Publisher behaviour' : '行为（来源参考）', reference.values.temperament]] as const) : []),
                                ['adult_size',
                                  reference.publisher === 'Seriously Fish'
                                    ? (isEn ? 'Publisher reported maximum size' : '来源报告最大体型（SL／DW）')
                                    : reference.publisher === 'FishBase'
                                      ? (isEn ? 'Publisher reported maximum length (TL/SL)' : '来源记录最大体长（TL／SL）')
                                      : reference.publisher === 'Welsfans'
                                        ? (isEn ? 'Publisher total length (TL)' : '来源全长（TL）')
                                        : reference.publisher === 'Blackwater Botanical Aquariums'                                        ? (isEn ? 'Domestic stock group size' : '家养群体参考成体体长')
                                        : (isEn ? 'Adult length' : '成体体长'),
                                  reference.values.adult_size],
                                ['tank_size',
                                  reference.publisher === 'Seriously Fish'
                                    ? (isEn ? 'Publisher tank footprint' : '来源缸底尺寸')
                                    : reference.publisher === 'Welsfans'
                                      ? (isEn ? 'Publisher suggested tank length' : '来源建议缸长')
                                      : reference.publisher === 'Stonehouse Aquatics'
                                        ? (isEn ? 'Publisher habitat: pond only' : '来源饲养环境（池塘）')
                                        : reference.publisher === 'Blackwater Botanical Aquariums'
                                          ? (isEn ? 'Domestic stock example tank footprint' : '家养群体参考缸底尺寸')
                                          : (isEn ? 'Publisher tank minimum' : '来源建议最小水体'),
                                  reference.values.tank_size],
                              ] as const)
                                .filter(([, , value]) => typeof value === 'string' && value.trim().length > 0)
                                .map(([field, label, value]) => (
                                <div key={field} data-source-reference-field={field} className="rounded-lg border border-sky-100 bg-white px-2.5 py-2">                                  <dt className="text-[10.5px] text-slate-600">{label}</dt>
                                  <dd className="mt-0.5 text-[12px] font-bold text-slate-900">{value}</dd>
                                  {(() => {
                                     const fieldSource = reference.supplementalFieldSources?.[field as 'gh'|'ph'|'temperature'|'tank_size'|'adult_size'|'group_size'|'temperament'];
                                     const sourceSHA = fieldSource?.sourcePageSHA256 ?? fieldSource?.sourceFileSHA256 ?? '';
                                     if (!fieldSource || !['exact_species','base_species_only'].includes(fieldSource.sourceScope) ||
                                         !/^[a-f0-9]{64}$/.test(sourceSHA)) return null;
                                     const fieldNames: Record<string,string> = {gh:'GH',ph:'pH',temperature:isEn?'Temperature':'水温',
                                       adult_size:isEn?'Size':'体长',tank_size:isEn?'Tank':'缸体',
                                       group_size:isEn?'Group':'群体',temperament:isEn?'Behaviour':'性格'};
                                     const fieldName = fieldNames[field] ?? field;
                                     const isBaseOnly = fieldSource.sourceScope === 'base_species_only';
                                      return (
                                        <>
                                          <a
                                            data-source-supplemental-field-link={field}
                                            data-source-supplemental-gh-link={field === 'gh' ? 'true' : undefined}
                                            data-source-original-species-context={isBaseOnly ? 'true' : undefined}
                                            data-source-reported-environment={fieldSource.sourceArtifactKind === 'parquet_table' ? 'true' : undefined}
                                            href={fieldSource.sourceUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="mt-1.5 block break-words text-[10.5px] text-sky-800 underline underline-offset-2"
                                          >
                                            {isEn
                                              ? `${fieldName} ${isBaseOnly ? 'original species reference' : 'source'}: ${fieldSource.publisher}`
                                              : `${fieldName}${isBaseOnly ? ' 原种参考来源' : ' 独立来源'}：${fieldSource.publisher}`}
                                          </a>
                                          {fieldSource.sourceLicense === 'CC BY-NC-SA 4.0' && (
                                            <a
                                              data-source-license-link={field}
                                              href="https://creativecommons.org/licenses/by-nc-sa/4.0/"
                                              target="_blank"
                                              rel="noopener noreferrer"
                                              className="mt-1 block text-[10px] text-slate-600 underline underline-offset-2"
                                            >
                                              {isEn ? 'CC BY-NC-SA 4.0 · adapted source fact' : 'CC BY-NC-SA 4.0 授权 · 已转述'}
                                            </a>
                                          )}
                                          {(() => {
                                            const originalContext = reference.preservedFieldContexts?.[field as 'gh'|'ph'|'temperature'|'adult_size'|'tank_size'|'group_size'|'temperament'];
                                            if (!originalContext || !/^[a-f0-9]{64}$/.test(originalContext.sourceSHA256)) return null;
                                            return (
                                              <details data-source-preserved-context={field} className="mt-1.5 text-[10px] leading-relaxed text-slate-600">
                                                <summary className="cursor-pointer">{isEn ? 'Earlier context (not a care recommendation)' : '原始记录（非家庭养护建议）'}</summary>
                                                <span className="mt-1 block break-words">{originalContext.value}</span>
                                                <a href={originalContext.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-1 block underline underline-offset-2">
                                                  {originalContext.publisher}
                                                </a>
                                              </details>
                                            );
                                          })()}
                                        </>
                                      );                                  })()}                                </div>                              ))}
                            </dl>
                          )}
                          {reference.sourceReview !== 'insufficient' && !isTradeIdentityContext && sourceMissingLabels.length > 0 && (
                            <p data-source-missing-fields={sourceMissingLabels.join(',')} className="mt-2 text-[10.5px] leading-relaxed text-amber-900">
                              {isEn ? 'Still missing verifiable source for: ' : '尚缺可核对来源：'}{sourceMissingLabels.join('、')}
                            </p>
                          )}
                          {reference.sourceReview !== 'insufficient' && !isTradeIdentityContext && presentSourceFieldCount < 4 && (
                            <p data-source-partial-fields-note="true" className="mt-2 text-[11px] leading-relaxed text-slate-600">
                              {isEn
                                ? 'Only ' + presentSourceFieldCount + ' source-backed field(s) are shown. Missing fields remain unknown, never zero or a stocking permission.'
                                : '仅展示该来源实际记录的 ' + presentSourceFieldCount + ' 项；其他养护字段待补，不代表数值为零，也不构成入缸或混养许可。'}
                            </p>
                          )}
                          <p className="mt-2 text-[10.5px] leading-relaxed text-slate-600">
                            {reference.sourceReview === 'partial'                              ? (isEn ? 'Original Reviewer: partial source support.' : '原 Reviewer：来源部分支持。')
                              : (isEn ? 'Source page checked; independent field review pending.' : '来源原页已核对，字段独立审核待完成。')}
                            {' '}
                            {isEn
                              ? 'Publisher advice only; not safe stocking limits or compatibility permission.'
                              : '仅反映来源方建议，不构成安全上下限、入缸或混养许可。'}
                          </p>
                          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px]">
                            <a href={reference.sourceUrl} target="_blank" rel="noopener noreferrer" className="font-medium text-teal-800 underline underline-offset-2">
                              {isEn ? 'Source: ' + reference.publisher : '来源：' + reference.publisher}
                            </a>
                            {reference.publisherLicense === 'CC BY 4.0' && reference.publisherLicenseUrl ? (
                              <a href={reference.publisherLicenseUrl} target="_blank" rel="noopener noreferrer" className="text-slate-600 underline underline-offset-2">
                                {isEn ? 'Publisher-declared CC BY 4.0' : '来源方声明 CC BY 4.0'}
                              </a>
                            ) : (
                              <span data-source-rights-unverified="true" className="text-amber-800">
                                {isEn ? 'Attributed facts only; reuse rights unverified' : '仅列示署名事实，转载许可未获确认'}
                              </span>
                            )}
                            <span className="text-slate-500">
                              {isEn ? 'Upstream rights not signed off' : '上游权利待最终核定'}
                            </span>
                          </div>
                        </section>
                      );
                    })()}

                    {/* Independently unapproved CC BY publisher reference: never influences mixing. */}
                    <HouseholdSourceReferencePanel speciesId={selectedGroupVariant.id} isEn={isEn} />
                      </div>
                    </details>
                    {/* 完整档案 2：养护指南与饲喂档案 */}
                    <div className="rounded-[14px] border border-slate-200/90 bg-white p-3 shadow-2xs">
                      <h4 className="text-[11px] font-bold text-slate-800 flex items-center gap-1 mb-2">
                        <span>🌿</span>
                        <span>生态习性与造景饲喂</span>
                      </h4>
                      <div className="space-y-1.5 text-[10.5px] text-slate-600 leading-relaxed">
                        <div className="rounded-[10px] bg-slate-50/80 p-2 border border-slate-100">
                          <span className="font-semibold text-slate-700">食物与投喂：</span>
                          {resolveSpeciesFeedingPresentation(selectedGroupVariant)?.recommendedFoods ||
                            (resolveSpeciesFeedingPresentation(selectedGroupVariant)?.feedingType
                              ? `${resolveSpeciesFeedingPresentation(selectedGroupVariant)?.feedingType}，日常可投喂适配口型的鱼粮。`
                              : '暂未收录专属食谱，可按体型选择常见鱼粮并少量多餐。')}
                        </div>
                        <div className="rounded-[10px] bg-slate-50/80 p-2 border border-slate-100">
                          <span className="font-semibold text-slate-700">环境造景：</span>
                          {atlasDescription || '日常保持过滤稳定，适当提供水草或躲避物。'}
                          {selectedGroupVariant.id === 'sp_0110' && (
                            <div data-atlas-trade-identity-evidence="sp_0110" className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[10px]">
                              <a href="https://fishbook.com.tw/%E5%85%A9%E7%A8%AE%E5%8D%B0%E5%BA%A6%E7%94%A2%E7%9A%84%E9%9B%B7%E9%BE%8D%E8%A2%AB%E6%8F%8F%E8%BF%B0%E7%82%BA%E6%96%B0%E7%A8%AE/"
                                target="_blank" rel="noopener noreferrer" className="text-sky-700 underline underline-offset-2">
                                FISHBOOK · 蓝月雷龙身份
                              </a>
                              <a href="https://www.aquarium-dietzenbach.de/stocklist"
                                target="_blank" rel="noopener noreferrer" className="text-sky-700 underline underline-offset-2">
                                Aquarium Dietzenbach · True Blue
                              </a>
                              <a href="https://www.fishbase.se/Nomenclature/ScientificNameSearchList.php?Genus=Channa"
                                target="_blank" rel="noopener noreferrer" className="text-sky-700 underline underline-offset-2">
                                FishBase · Channa 学名目录
                              </a>
                              <span className="w-full text-amber-700">仅为相近贸易名的身份候选；尚未证实对应本站实鱼，不作为该条记录的已审学名或家庭养护阈值。</span>
                            </div>
                          )}
                          {selectedGroupVariant.id === 'sp_0270' && (
                            <div data-atlas-trade-identity-evidence="sp_0270" className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[10px]">
                              <a href="https://www.mw-fish.com.tw/product_more.php?id=6367"
                                target="_blank" rel="noopener noreferrer" className="text-sky-700 underline underline-offset-2">
                                山水水族 · 白子關刀寶石
                              </a>
                              <a href="https://wodapet.com/%E8%83%AD%E8%84%82%E7%99%BD%E5%AD%90%E9%97%9C%E5%88%80/"
                                target="_blank" rel="noopener noreferrer" className="text-sky-700 underline underline-offset-2">
                                WODAPET · 胭脂白子關刀
                              </a>
                              <span className="w-full text-amber-700">以上仅是相近贸易名的身份线索，非本站记录的学名批准或混养依据。</span>
                            </div>
                          )}
                        </div>
                        {(resolveSpeciesFeedingPresentation(selectedGroupVariant)?.specialNotes || resolveSpeciesFeedingPresentation(selectedGroupVariant)?.portionRule) && (
                          <div className="rounded-[10px] bg-slate-50/80 p-2 border border-slate-100">
                            <span className="font-semibold text-slate-700">投喂注意：</span>
                            {resolveSpeciesFeedingPresentation(selectedGroupVariant)?.specialNotes || resolveSpeciesFeedingPresentation(selectedGroupVariant)?.portionRule}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Source-only profiles must not inherit generic fish cohabitation advice. */}
                    {priorityProfile ? <div data-atlas-priority-mix-boundary={selectedGroupVariant.id} className="rounded-[14px] border border-slate-200 bg-white p-3 text-sm leading-relaxed text-slate-700"><h4 className="font-semibold mb-1">{isEn?'Cohabitation boundary':'混养适用范围'}</h4><p>{referenceOnly ? priorityAtlasNotice(isEn) : (isEn?'Care references do not establish compatible tankmates. Use the separate fish risk check and verified evidence.':'养护参考不等于可以混养；请独立进行鱼类风险检查，并依据已核验条件判断。')}</p></div> : <div className="rounded-[14px] border border-slate-200/90 bg-white p-3 shadow-2xs">                      <h4 className="text-[11px] font-bold text-slate-800 flex items-center gap-1 mb-2">
                        <ArrowLeftRight className="h-3.5 w-3.5 text-[#1E3F4B]" />
                        <span>混养相容性与性格评估</span>
                      </h4>
                      <div className="rounded-[10px] bg-slate-50/80 p-2.5 border border-slate-100">
                        <div className="flex items-center gap-1.5 mb-1">
                          <span className={`rounded-full px-1.5 py-0.2 text-[9.5px] font-bold ${
                            atlasHousingMode === '建议单养'
                              ? 'bg-rose-100 text-rose-800'
                              : atlasHousingMode === '谨慎混养'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-emerald-100 text-emerald-800'
                          }`}>
                            {atlasHousingMode || '自然生息'}
                          </span>
                          <span className="text-[10.5px] font-semibold text-slate-800">
                            {getSpeciesRole(selectedGroupVariant)} · {selectedGroupVariant.temperament === 'Peaceful' ? '性格温顺' : selectedGroupVariant.temperament === 'Aggressive' ? '具攻击性' : '领地意识明显'}
                          </span>
                        </div>
                        <p className="text-[10.5px] text-slate-600 leading-relaxed">
                          {atlasHousingReason || (
                            atlasHousingMode === '建议单养'
                              ? '具有较强领地意识或特殊攻击性，建议单缸专属饲养，避免与其他温和物种争斗。'
                              : atlasHousingMode === '谨慎混养'
                                ? '繁殖期或空间狭小时有护卵驱逐行为，避免与体型过小（如小虾米）或极度凶猛鱼类混养。'
                                : '性情温顺，适应社区鱼缸，可与灯鱼、小型鼠鱼等水层互补的温和生物同缸混养。'
                          )}
                        </p>
                      </div>
                    </div>}                  </section>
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

                    {referenceOnly ? <p data-atlas-detail-reference-only={selectedGroupVariant.id} className="flex-1 text-xs leading-relaxed text-slate-700">{priorityAtlasNotice(isEn)}</p> : <button                      type="button"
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
                    </button>}

                    {referenceAquarium && !referenceOnly && (                      <button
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
          {selectedIdentityReference && (
            <PublicIdentitySpeciesDetail
              item={selectedIdentityReference}
              isEn={isEn}
              onClose={() => closeAtlasDetail()}
            />
          )}
        </AdaptiveDetailContent>
      </Dialog>

      {/* Only one detail layer is active. Closing the comparison restores the species detail. */}
      <VisualCompatibilityModal
        open={isCompatibilityClashOpen}
        onClose={() => setIsCompatibilityClashOpen(false)}
        onExit={() => closeAtlasDetail()}
        currentFish={compatibilityTargetFish || (selectedGroupVariant as Fish | null)}
        initialTargetFishId={calculatorSpeciesIds.find(id => id !== (compatibilityTargetFish || selectedGroupVariant)?.id)}
        referenceAquarium={currentAquarium}
        onViewFullAnalysis={(targetFish) => {
          const baseFish = compatibilityTargetFish || selectedGroupVariant;
          if (!baseFish || isPriorityAtlasReferenceOnly(baseFish) || isPriorityAtlasReferenceOnly(targetFish)) return;          const pairIds = [baseFish.id, targetFish.id];
          setCalculatorSpeciesIds(pairIds);
          setCompatibilitySelection(pairIds);
          closeAtlasDetail(false);
          const params = new URLSearchParams(location.search);
          params.delete('species');
          params.delete('group');
          params.set('mode', 'compatibility');
          navigate(`/encyclopedia?${params.toString()}`);
          setViewMode('compatibility');
        }}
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
                    { id: 'scene', label: isEn ? '3D View' : '3D 视图' },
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
                <div className="font-bold text-slate-800">{isEn ? 'Care Reference Note' : '图鉴参考说明'}</div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  {isEn
                    ? 'Parameters shown are common home-aquarium references. Adjust flexibly based on your tank volume and fish condition.'
                    : '图鉴参数为家庭常见养护参考，实际入缸请结合鱼缸水体与鱼体状态灵活调整。'}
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
          if (isPriorityAtlasReferenceOnly(fish)) { setCalculatorFeedback(priorityAtlasNotice(isEn)); return; }
          setCalculatorSpeciesIds(prev => prev.includes(fish.id) ? prev : [...prev, fish.id]);
          setActive80Drawer('compatibility');        }}
        calculatorSpeciesIds={calculatorSpeciesIds}
        onCalculatorSpeciesIdsChange={ids => setCalculatorSpeciesIds(ids.filter(id => fishData.some(fish => fish.id === id && !isPriorityAtlasReferenceOnly(fish))))}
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
