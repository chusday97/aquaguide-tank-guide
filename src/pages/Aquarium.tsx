import { lazy, Suspense, useCallback, useState, useEffect, useMemo, useRef } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Aquarium, AquariumFish, type AquariumFishCareStatus, Fish, type LifeStage, type MemorialCauseCode, type SpeciesAdditionIntent } from '../types';
import { runtimeFishData as fishData } from '../data/runtimeContentCatalog';
import i18n from '../i18n';
import { getLocalizedAquariumName, englishTranslations } from '../i18n/localizeData';
import { autoTranslations } from '../i18n/localizeDataAuto';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { format, differenceInDays, addDays, isPast, startOfMonth, endOfMonth, eachDayOfInterval, getDay, subMonths, addMonths, isSameDay } from 'date-fns';
import { Plus, Trash2, AlertTriangle, Edit2, Calendar, Droplets, Sparkles, Search, ChevronDown, ChevronUp, ChevronLeft, ChevronRight, Settings, SlidersHorizontal, BookOpen, Info, Crown, Activity, HelpCircle, Skull, Heart, HeartOff, RefreshCw, X, Layers3, Maximize2, CheckCircle2, MoreHorizontal, History, Loader2, FishSymbol, GripHorizontal, Utensils, Scale, ArrowLeftRight, Ruler, Thermometer } from 'lucide-react';
import { DeceasedRecord } from '../types';
import { useLayoutMode } from '../components/layout/LayoutModeProvider';
import { openGlobalAquaAssistant, openGlobalCompatibilityModal } from '../components/care/GlobalAquaAssistant';
import {
  generateTankBuildCopilot,
  generateTankDailyCheckInterpretation,
  type TankBuildCopilotData,
  type TankDailyCheckInterpretationData,
} from '../lib/aiClient';
import { isAquaticPlantSpecies, isHardscapeSpecies } from '../lib/speciesClassification';
import { getSpeciesDisplayImage, getSpeciesImageClass, getSpeciesImageSurfaceClass, getSpeciesVisualSources } from '../lib/speciesVisual';
import { getLifeType, getToolFunctions, isSpeciesCompatibleWithWaterType } from '../modules/species/species.service';
import { getSpeciesHousingAuthority } from '../modules/knowledge/speciesHousingAuthority';
import type { DiscoveryDeckState, RecommendationCandidate, RecommendationMode, SimulationResult, SmartRecommendationOutput } from '../modules/recommendation/recommendation.schema';
import { runtimeCareTopicsData as careTopicsData } from '../data/runtimeContentCatalog';
import { buildDiagnosisResult } from '../modules/diagnosis/diagnosis.rules';
import {
  diagnosisProblemTypes,
  getDiagnosisQuestions,
  getEstimatedQuestionCount,
  isDiagnosisProblemType,
} from '../modules/diagnosis/diagnosis.questionBank';
import { getDiagnosisCanonicalValuePresentation, getDiagnosisProblemPresentation, getDiagnosisQuestionPresentation, projectDiagnosisOutputForPresentation, projectDiagnosisRecordForPresentation } from '../modules/diagnosis/diagnosis.presentation';
import type { DiagnosisAnswerMap, DiagnosisOutput, DiagnosisProblemType, DiagnosisQuestion, DiagnosisRecord, TankDailyCheckContext } from '../modules/diagnosis/diagnosis.types';
import {
  DISCOVERY_DAILY_LIMIT,
  DISCOVERY_STORAGE_KEY,
  normalizeDiscoveryState,
  recommendationService,
} from '../modules/recommendation/recommendation.service';
import { buildTankCopilotContext, getTankCopilotMissingInfo } from '../modules/copilot/tankBuildCopilot';
import { weatherService } from '../services/weather/weather.service';
import type { LocalWeatherOutput } from '../services/weather/weather.schema';
import { isInteractivePreviewActive } from '../services/preview/preview-session.service';
import {
  clearLocalAppState,
  importLocalAppState,
  loadAppStateFromStorage,
  patchLocalAppState,
  saveAppStateToStorage,
  type LocalEventRecord,
} from '../services/storage/local-app-state';
import {
  StatusSummaryCard,
  type AquariumStatusLevel,
  type CarePlanSummaryViewModel,
  type DailyActionTask,
  type DailyActionViewModel,
} from '../components/product/StatusSummaryCard';
import type { TodayTaskStatus } from '../components/product/TodayTaskCard';
import { SectionHeader } from '../components/product/SectionHeader';
import { TagPill } from '../components/product/TagPill';
import { ConfigSection } from '../components/product/ConfigSection';
import { SelectableOptionCard } from '../components/product/SelectableOptionCard';
import { ConfigSummaryCard } from '../components/product/ConfigSummaryCard';
import { TemplatePlanCard } from '../components/product/TemplatePlanCard';
import { ActionCenterCard, type ActionCenterStatus } from '../components/product/ActionCenterCard';
import { QuickActionGrid } from '../components/product/QuickActionGrid';
import { ResilientImage } from '../components/common/ResilientImage';
import { AdaptiveTaskContent } from '../components/common/AdaptiveTaskContent';
import { Draggable80Sheet } from '../components/common/Draggable80Sheet';
import { SurfaceHeader } from '../components/common/SurfaceHeader';
import { UnifiedSpeciesDetailDialog as SpeciesDetailDialog } from '../components/encyclopedia/UnifiedSpeciesDetailDialog';
import { OnboardingTaskCard } from '../components/onboarding/OnboardingTaskCard';
import { getOnboardingState, getOnboardingTaskProgress, getOnboardingTasks, markAquariumConfigured } from '../services/onboarding/onboarding.service';
import { LivestockRosterDialog } from '../components/aquarium/LivestockRosterDialog';
import { AquariumTimeline } from '../components/aquarium/AquariumTimeline';
import { CompatibilityRiskCalculator } from '../components/CompatibilityRiskCalculator';
import { VisualResultCard } from '../components/visual-results/VisualResultCard';
import { buildDiagnosisVisualResult } from '../components/visual-results/visual-result.adapters';
import {
  getTankCompatibilityAddPolicy,
  getTankCompatibilityStatusLabel,
} from '../lib/tankCompatibilityEngine';
import {
  reviewSpeciesAdditions,
  type SpeciesAdditionItem,
  type SpeciesAdditionReview,
} from '../services/aquarium/species-addition.service';
import { recordExistingLivestock, type RecordExistingResult } from '../services/aquarium/livestock-recording.service';
import { addPlannedLivestock } from '../services/aquarium/planned-livestock.service';
import { getCompatibilityDecision } from '../services/compatibility/compatibility.service';
import { WaterQualityTrendDialog } from '../components/aquarium/WaterQualityTrendDialog';
import { OrganicAddFishDialog } from '../components/aquarium/modals/OrganicAddFishDialog';
import { SlidingNumber } from '../components/common/AquaMotionPrimitives';
import { createAquariumDraft, getAquariumSetupStatus, normalizeAquariumRecord } from '../services/aquarium/aquarium-setup.service';
import { deriveAquariumCanonicalCompatibilityRisks } from '../services/aquarium/aquarium-compatibility-risk.service';
import { derivePersonalizedCarePreview } from '../services/aquarium/personalized-care-preview.service';
import { PersonalizedCarePanel } from '../components/aquarium/PersonalizedCarePanel';
import { deriveTankSmartCareOverview } from '../services/aquarium/tank-smart-care.service';
import { classifyTankSpaceTier } from '../services/aquarium/tank-space-standard.service';
import { TankSmartCareSummaryCard } from '../components/aquarium/TankSmartCareSummaryCard';
import { CareJournalOverview } from '../components/aquarium/CareJournalOverview';
import { SpeciesSplitTankDialog } from '../components/aquarium/SpeciesSplitTankDialog';
import {
  CARE_STATUS_META,
  LivestockQuickActionSheet,
  type LivestockQuickSheetMode,
} from '../components/aquarium/LivestockQuickActionSheet';
import { InlineTankRiskCard } from '../components/aquarium/InlineTankRiskCard';
import { PERSONALIZED_FEEDBACK_SOURCE } from '../services/aquarium/personalized-care-feedback.service';
import { getCleanSpeciesProfile, getCleanTankMetrics } from '../services/aquarium/clean-profile.service';
import { subscribeAquariumStore } from '../services/store/aqua-global-store';
import { subscribeCompatibilitySelection } from '../services/compatibility/compatibility-selection.service';
import { getSpeciesFavoriteIds, setSpeciesFavoriteIds, subscribeToFavorites } from '../services/favorites/favorites.service';
import { getCompatibilityPresentationForStatus } from '../services/compatibility/compatibility-presentation.service';
import { getCompatibilityTankSettingsPanel } from '../services/compatibility/compatibility-missing-explanation.service';
import {
  buildLocalCompatibilityAssessment,
  loadCompatibilityAssessmentForPlan,
  type CompatibilityAssessmentUiModel,
} from '../services/compatibility/compatibility-assessment.service';
import { getCompatibilityRuleFamily } from '../services/compatibility/compatibility-action.service';
import { getCompatibilityRuleFamilyEnglishReason, getCompatibilityStatusLabelLocalized, projectCompatibilityAssessmentForLocale } from '../services/compatibility/compatibility-assessment-presentation.service';
import { useToast } from '../components/common/ToastProvider';
import { useWorkspaceNavigation } from '../components/layout/WorkspaceNavigationProvider';
import { useGlobalStickySubBar } from '../components/layout/GlobalStickySubBarProvider';
import type { WorkspaceNavigationContext } from '../types/navigation';
import { findDailyPatrolRecord, getLocalDayKey, upsertDiagnosisRecord } from '../services/diagnosis/diagnosis-records.service';
import { isAquariumTaskAction, taskRoutes } from '../services/navigation/task-routes';
import { getCompatibilityReturnAfterTankSettings } from '../services/navigation/task-routes';
import { trackSessionEvent } from '../services/analytics/session-events.service';
import { getCompatibilitySelection, setCompatibilitySelection } from '../services/compatibility/compatibility-selection.service';
import { recordRiskOverride } from '../services/compatibility/risk-override-records.service';
import { getAquaGuideRepository, getCurrentAquaGuideRepository, resolveRepositoryMode, subscribeToRepositoryMode } from '../services/repository/repository-provider';
import { persistAquariums } from '../services/aquarium/aquarium-state.service';
import { applyWaterChangeHistory, isFutureWaterChangeDate, toggleWaterChangeDate } from '../services/aquarium/water-change.service';
import { publishAquariumNavigation } from '../services/aquarium/aquarium-navigation.service';
import { projectCareEventsToDailyRecords } from '../services/aquarium/daily-care-state.service';
import { getObservationOptionLabel, normalizeObservationNote, observationOptions, type ObservationOptionValue } from '../services/aquarium/observation-presentation.service';
import { getRiskReminderStatusLabel, isRiskReminderDone, normalizeRiskReminderState, type RiskReminderStatusCode } from '../services/aquarium/risk-reminder-state.service';
import {
  getCareReminders,
  getCareReminderStatus,
  subscribeToCareActivity,
  type CareReminderRecord,
} from '../services/care/care-activity.service';
import { CareQaPanel } from '../components/care/CareQaPanel';
import { AquaMascotAvatar } from '../components/care/AquaMascotAvatar';
import { buildAquariumTimeline } from '../services/care/care-timeline.service';
import { completeCareReminderWithHistory } from '../services/care/care-reminder-completion.service';
import { getCareReminderTitlePresentation, presentCareTimelineItem } from '../services/care/care-timeline-presentation.service';
import type { CareTimelineMutation, CareTimelineRecord } from '../services/repository/aquaguide.repository';
import {
  appendSpeciesBatch,
  createSpeciesBatch,
  getAquariumBatchCareSignal,
  getSpeciesBatchContextLabel,
  normalizeSpeciesBatches,
  withNormalizedSpeciesBatches,
  type SpeciesBatchCareSignal,
} from '../services/aquarium/species-batches.service';
import {
  EcoReportDialog,
  ReminderModals,
  LocalDataDialog,
  TankPreviewDialog,
  DiagnosisWizardDialog,
  DailyCheckArticleDialog,
  ObservationRecordDialog,
  AddFishFlowDialog,
  TankCopilotDialog,
  SmartRecommendDialog,
  CareCalendarDialog,
  BuildPlanDialog,
  AquariumSettingsDialog,
  AquariumGuideDialog,
  TankRosterDialog,
} from '../components/aquarium/modals';


const ThreeAquarium = lazy(() => import('../components/ThreeAquarium').then(module => ({ default: module.ThreeAquarium })));

const HOUSEHOLD_ADD_FISH_PRIORITY = [
  '红绿灯', '宝莲灯', '孔雀鱼', '斑马鱼', '白云金丝', '月光鱼', '玛丽鱼', '米奇鱼',
  '咖啡鼠', '熊猫鼠', '小精灵', '黑裙鱼', '樱桃灯', '红鼻剪刀', '迷你鹦鹉', '神仙鱼',
  '一眉道人', '斗鱼', '金鱼', '黑壳虾', '极火虾', '苹果螺', '斑马螺',
];

const SORTED_ADD_FISH_CANDIDATE_POOL: Fish[] = (() => {
  const rankMap = new Map<string, number>();
  for (const fish of fishData) {
    const idx = HOUSEHOLD_ADD_FISH_PRIORITY.findIndex((kw) => fish.name.includes(kw));
    rankMap.set(fish.id, idx >= 0 ? idx : (fish.difficulty === 'Easy' ? 100 : 200));
  }
  return fishData
    .filter(f => !isAquaticPlantSpecies(f) && !isHardscapeSpecies(f))
    .sort((a, b) => (rankMap.get(a.id) ?? 200) - (rankMap.get(b.id) ?? 200));
})();


const getSpeciesNameLocalized = (species: any, isEn = false): string => {
  if (!species) return '';
  if (!isEn) return species.name || '';
  const id = species.id || '';
  if (autoTranslations[id]?.name) return autoTranslations[id].name;
  if (englishTranslations[id]?.name) return englishTranslations[id].name;
  if (species.scientificName) return species.scientificName;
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

const getAddFishCategory = (fish: Fish): 'fish' | 'shrimp' | 'snail' | 'crab' | 'plant' | 'coral' | 'other' => {
  const value = `${fish.category} ${fish.name} ${fish.scientificName}`.toLowerCase();
  if (/水草|plant|moss|fern|anubias|cryptocoryne/.test(value)) return 'plant';
  if (/珊瑚|coral|reef/.test(value)) return 'coral';
  if (/虾|shrimp|prawn|caridina|neocaridina/.test(value)) return 'shrimp';
  if (/螺|snail|nerite|mystery snail/.test(value)) return 'snail';
  if (/蟹|crab/.test(value)) return 'crab';
  if (/鱼|fish|tetra|rasbora|cichlid|gourami|betta|guppy|cory|loach/.test(value)) return 'fish';
  return 'other';
};

function AquariumZoneHeader({ index, title, subtitle, titleId }: { index: number; title: string; subtitle: string; titleId: string }) {
  return (
    <header className="aquarium-zone-header">
      <span className="aquarium-zone-index" aria-hidden="true">{index}</span>
      <span className="min-w-0">
        <h2 id={titleId} className="type-card-title block text-ink">{title}</h2>
        {subtitle && <span className="type-meta mt-1 block text-ink/48">{subtitle}</span>}
      </span>
    </header>
  );
}

function AquariumWorkspace({
  tank, status, tankChips, actions, overview, archive, care, records, headerTools, tankTools, stickySummary,
}: {
  tank: ReactNode;
  status: ReactNode;
  tankChips?: ReactNode;
  actions: ReactNode;
  overview: ReactNode;
  archive: ReactNode;
  care: ReactNode;
  records: ReactNode;
  headerTools?: ReactNode;
  tankTools?: ReactNode;
  stickySummary?: string;
}) {
  const location = useLocation();
  const { i18n } = useTranslation();
  const isEn = Boolean(i18n.language?.startsWith('en'));
  const [section, setSection] = useState<'overview' | 'livestock' | 'records'>('overview');
  const sections = [
    { id: 'overview', label: isEn ? 'Care' : '照护' },
    { id: 'livestock', label: isEn ? 'Livestock' : '生物' },
    { id: 'records', label: isEn ? 'Records' : '记录' },
  ] as const;

  useGlobalStickySubBar(null);
  useEffect(() => {
    const target = `${location.hash} ${location.search}`;
    if (/livestock/i.test(target)) setSection('livestock');
    if (/manage|add-species|settings/i.test(target)) {
      const frame = window.requestAnimationFrame(() => {
        const element = document.getElementById('aquarium-manage-zone');
        element?.scrollIntoView({ block: 'nearest' });
        element?.focus({ preventScroll: true });
      });
      return () => window.cancelAnimationFrame(frame);
    }
  }, [location.hash, location.search]);
  return (
    <div data-testid="aquarium-management-workspace" className="mx-auto w-full max-w-[1280px] min-w-0 pb-36 pt-0 sm:px-6 sm:pt-4 md:pb-16">
      {/* Desktop Split-View (Left fixed 3D tank + Right care/livestock/records) · Mobile stacked */}
      <div className="lg:grid lg:grid-cols-[minmax(0,1.25fr)_minmax(340px,1fr)] lg:items-start lg:gap-x-7">
        {/* Unified Single-Row Top Header: direct child of workspace so mobile sticky spans the full scroll height */}
        <header className="sticky top-[calc(53px+env(safe-area-inset-top))] z-30 -mx-4 mb-2 flex h-12 items-center justify-between gap-2 border-b border-[#162A33]/[0.06] bg-white/95 px-4 backdrop-blur-md sm:-mx-6 sm:px-6 lg:static lg:col-start-1 lg:row-start-1 lg:mx-0 lg:mb-3 lg:border-b-0 lg:bg-transparent lg:px-0 lg:backdrop-blur-none">
          <div className="min-w-0 max-w-[66%] sm:max-w-[72%]">{status}</div>
          <div className="flex shrink-0 items-center gap-2">
            {tankTools}
            {headerTools}
          </div>
        </header>

        {/* Left Column: Immersive 3D Stage */}
        <section aria-label={isEn ? '3D aquarium' : '3D鱼缸'} className="relative min-w-0 lg:sticky lg:top-4 lg:col-start-1 lg:row-start-2">
          <div
            data-testid="aquarium-management-3d-stage"
            className="aquarium-immersive-scene-container relative h-[clamp(280px,42dvh,400px)] w-full min-w-0 overflow-hidden bg-[#E5F0EE] sm:h-[clamp(340px,46dvh,460px)] sm:rounded-[28px] sm:shadow-[0_18px_48px_rgba(30,63,75,0.10)] lg:h-[clamp(440px,calc(100dvh-195px),620px)]"
          >
            <div className="aquarium-stage-3d-backdrop absolute inset-0">{tank}</div>
            {/* Soft mist bottom fade */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#FAF9F6]/70 via-[#EBF1F3]/15 to-transparent" />

            {/* Floating Bottom-Left Tank Vitals Strip */}
            {tankChips && (
              <div className="pointer-events-auto absolute bottom-3 left-3 right-3 z-20 flex flex-wrap items-center gap-1.5 sm:bottom-4 sm:left-5 sm:right-5">
                {tankChips}
              </div>
            )}
          </div>
        </section>

        {/* Right Column (Desktop) / Below Tank (Mobile): Quick Actions + Care / Livestock / Records */}
        <div className="min-w-0 px-0 pb-6 pt-4 sm:pt-5 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:border-l lg:border-[#162A33]/[0.07] lg:pl-7 lg:pt-1">
          {/* Clear Primary / Secondary Action Hierarchy */}
          <section
            id="aquarium-manage-zone"
            tabIndex={-1}
            aria-label={isEn ? 'Quick actions' : '快捷操作'}
            className="min-w-0"
          >
            {actions}
          </section>

          {/* Borderless Editorial Underline Navigation (Anti-Boxy) */}
          <section className="mt-4 min-w-0" aria-label={isEn ? 'Aquarium management' : '鱼缸管理'}>
            <nav
              aria-label={isEn ? 'Management sections' : '管理栏目'}
              className="sticky top-[calc(53px+env(safe-area-inset-top)+48px)] z-20 -mx-4 flex items-center gap-6 overflow-x-auto border-b border-[#162A33]/[0.08] bg-white/95 px-4 pt-1.5 backdrop-blur-md sm:-mx-6 sm:gap-8 sm:px-6 lg:top-0 lg:mx-0 lg:px-0"
            >
              {sections.map(item => {
                const active = section === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-testid={`aquarium-workspace-${item.id}`}
                    aria-pressed={active}
                    onClick={() => setSection(item.id)}
                    className={cn(
                      'relative min-h-10 shrink-0 px-0.5 pb-2.5 text-[14px] transition-colors cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#162A33]',
                      active
                        ? 'font-semibold text-[#162A33]'
                        : 'font-normal text-[#7B929C] hover:text-[#162A33]',
                    )}
                  >
                    {item.label}
                    {active && (
                      <span className="absolute inset-x-0 -bottom-px h-[2px] rounded-full bg-[#0EA5E9]" />
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="min-w-0 space-y-5 pt-4 sm:pt-5">
              {section === 'overview' && overview}
              {section === 'livestock' && archive}
              {section === 'records' && records}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}


interface DraggableDiscoveryPanelProps {
  dailyActionViewModel: DailyActionViewModel;
  handleDailyActionPrimary: () => void;
  carePlanSummary: CarePlanSummaryViewModel;
  featuredSpecies: Fish | undefined;
  isWishlisted: boolean;
  onToggleWishlist: () => void;
  onExploreSpecies: () => void;
  recommendationReason?: string;
  isEn?: boolean;
  patrolStreak?: number;
  onOpenWaterTrend?: () => void;
  t: (key: string, options?: Record<string, unknown>) => string;
}

function DraggableDiscoveryPanel({
  dailyActionViewModel,
  handleDailyActionPrimary,
  carePlanSummary,
  featuredSpecies,
  isWishlisted,
  onToggleWishlist,
  onExploreSpecies,
  recommendationReason,
  isEn = false,
  patrolStreak,
  onOpenWaterTrend,
  t,
}: DraggableDiscoveryPanelProps) {
  const isRoutine = dailyActionViewModel.task.actionType === 'routine';

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4.5 w-full">
      {/* 1. 今日日常 · 生态打卡卡片 (Daily Routine & Inspection) */}
      <div className="rounded-[22px] border border-slate-200/90 bg-white p-4 sm:p-5 shadow-2xs hover:shadow-xs transition-all text-left flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-slate-100">
            <div className="flex items-center gap-1.5 text-[11px] font-bold">
              {isRoutine ? (
                <>
                  <span className="h-2 w-2 rounded-full bg-[#1E3F4B]" />
                  <span className="text-[#1E3F4B] font-bold">{isEn ? 'Daily Check Done' : '今日巡检已完成'}</span>
                </>
              ) : (
                <>
                  <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
                  <span className="text-rose-900">{isEn ? 'Today Action' : '今日待巡检打卡'}</span>
                  <span className="text-slate-400 font-medium text-[10px] ml-1">约 1 分钟</span>
                </>
              )}
            </div>
            <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${
              isRoutine ? 'bg-[#F4F7F8] text-[#1E3F4B] border-[#1E3F4B]/18/70' : 'bg-slate-100 text-slate-700 border-slate-200/70'
            }`}>
              {isRoutine ? `🔥 连续守护 ${patrolStreak || 1} 天` : '待记录'}
            </span>
          </div>

          <h3 className="font-serif text-[16px] sm:text-[17px] font-bold text-slate-900 tracking-tight leading-snug">
            {isRoutine
              ? (isEn ? 'Ecology Balanced · Operating Normally' : '今日生态平稳 · 运转正常')
              : dailyActionViewModel.task.title}
          </h3>
          <p className="mt-1.5 text-[12px] font-medium leading-relaxed text-slate-600 line-clamp-2">
            {isRoutine
              ? (isEn ? 'Daily check verified fish behavior and water clarity. Stability remains optimal.' : '今日已登记鱼只观察，鱼群游姿与水面气味正常，微生态处于平稳安全区间。')
              : dailyActionViewModel.task.reason}
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
          <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
            <Droplets className="h-3.5 w-3.5 text-[#1E3F4B]" />
            <span>日常巡检与生态观察</span>
          </div>
          <Button
            type="button"
            onClick={handleDailyActionPrimary}
            className="flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 px-4 py-2 text-[11px] font-bold text-white shadow-xs transition-all cursor-pointer"
          >
            <span>{isRoutine ? (isEn ? 'View Report' : '查看报告') : (dailyActionViewModel.task.primaryLabel || '去打卡')}</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* 2. 今日发现 · 推荐混养卡片 (Featured Species Discovery) */}
      {featuredSpecies && (
        <div className="rounded-[22px] border border-slate-200/90 bg-white p-4 sm:p-5 shadow-2xs hover:shadow-xs transition-all text-left flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-slate-100">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-950">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                <span>{isEn ? 'Daily Discovery' : '今日发现 · 灵感推荐'}</span>
              </div>
              <button
                type="button"
                onClick={onToggleWishlist}
                className="flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white text-rose-500 hover:bg-rose-50 transition-colors cursor-pointer"
                aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              >
                <Heart className={`h-3.5 w-3.5 ${isWishlisted ? 'fill-rose-500 text-rose-500' : 'text-slate-400'}`} />
              </button>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative h-14 w-14 sm:h-16 sm:w-16 shrink-0 overflow-hidden rounded-xl bg-slate-50 border border-slate-100 p-1.5 flex items-center justify-center">
                <img
                  src={getSpeciesDisplayImage(featuredSpecies)}
                  alt={featuredSpecies.name}
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="font-serif text-[15px] sm:text-[16px] font-bold text-slate-900 leading-tight truncate">
                  {featuredSpecies.name}
                </h4>
                <p className="text-[10.5px] font-serif italic text-slate-500 truncate mt-0.5">
                  {featuredSpecies.scientificName}
                </p>
                <p className="mt-1 text-[11px] text-slate-600 line-clamp-1 leading-snug">
                  {recommendationReason || featuredSpecies.description || '活泼的群游生灵，先了解其适温与水质需求，再规划混养搭配。'}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
            <span className="text-[11px] text-slate-500 font-medium">
              生态相性推荐
            </span>
            <Button
              type="button"
              onClick={onExploreSpecies}
              className="flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 px-4 py-2 text-[11px] font-bold text-white shadow-xs transition-all cursor-pointer"
            >
              <span>{isEn ? 'Explore Species' : '进入物种场景'}</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}


const getSubstrateLabelLocalized = (value: string, isEn = false) => {
  if (!isEn) return value;
  const map: Record<string, string> = {
    '无': 'None (Bare Bottom)',
    '裸缸': 'Bare Bottom',
    '河沙': 'River Sand',
    '溪流砂': 'Creek Sand',
    '化妆砂': 'Cosmetic Sand',
    '水草泥': 'Aquarium Soil',
    '黑金沙': 'Black Quartz Sand',
    '陶粒': 'Ceramic Gravel',
    '碎石': 'Gravel',
    '鹅卵石': 'Stream Pebbles',
    '珊瑚砂': 'Coral Sand',
  };
  return map[value] || value;
};

const getSubstrateHintLocalized = (hint: string, isEn = false) => {
  if (!isEn) return hint;
  const map: Record<string, string> = {
    '方便清洁': 'Easy to clean',
    '自然浅色': 'Natural light color',
    '原生溪流': 'Natural river style',
    '明亮前景': 'Bright foreground',
    '草缸首选': 'Best for planted tanks',
    '显色强烈': 'Strong color contrast',
    '透气颗粒': 'Porous clay pebbles',
    '粗颗粒': 'Coarse texture',
    '溪流大石': 'Stream river stones',
    '海水/硬水': 'Marine / hard water',
  };
  return map[hint] || hint;
};

const getArchiveCategoryLocalized = (cat: string, isEn = false) => {
  if (!isEn) return cat;
  const map: Record<string, string> = {
    '全部': 'All',
    '鱼类': 'Fish',
    '虾螺': 'Shrimp & Snails',
    '水草': 'Plants',
    '底砂': 'Substrate',
    '造景': 'Hardscape',
    '设备': 'Equipment',
  };
  return map[cat] || cat;
};

const getEmptyArchiveMessageLocalized = (categoryKey: string, isEn = false) => {
  if (!isEn) {
    const map: Record<string, string> = {
      全部: '当前还没有配置鱼缸内容，可以先完善配置或套用搭建方案。',
      鱼类: '暂无鱼类。',
      虾螺: '暂无虾螺蟹。',
      水草: '暂无水草配置。',
      底砂: '暂无底砂配置。',
      造景: '暂无造景配置。',
    };
    return map[categoryKey] || '暂无内容。';
  }
  const mapEn: Record<string, string> = {
    全部: 'No tank content configured yet. Complete setup or apply a template plan.',
    鱼类: 'No fish added yet.',
    虾螺: 'No shrimp or snails added yet.',
    水草: 'No plants configured.',
    底砂: 'No substrate configured.',
    造景: 'No hardscape configured.',
  };
  return mapEn[categoryKey] || 'No items.';
};

const getRecommendationTagLocalized = (tag: string, isEn = false) => {
  if (!isEn) return tag;
  const map: Record<string, string> = {
    '新手友好': 'Beginner Friendly',
    '小型温和': 'Small & Peaceful',
    '后续好搭配': 'Easy Companion',
    '低维护绿意': 'Low Maintenance Greenery',
    '适合第一缸': 'Great First Tank',
    '维护压力低': 'Low Maintenance',
    '桌面缸友好': 'Desktop Friendly',
    '群游草景': 'Schooling Planted',
    '群游鱼效果好': 'Stunning Schooling',
    '观赏性强': 'High Visual Appeal',
    '草缸入门': 'Planted Tank Starter',
    '虾类观察': 'Shrimp Observation',
    '虾类友好': 'Shrimp Friendly',
    '适合观察': 'Great to Observe',
    '小缸稳定': 'Stable Small Tank',
    '暗色原生': 'Dark Biotope',
    '氛围感强': 'Immersive Atmosphere',
    '南美主题': 'South American Biotope',
    '状态展示': 'Prime Condition Display',
    '新手阴性草缸': 'Beginner Low-Tech Tank',
    '灯鱼草缸': 'Tetra Planted Tank',
    '虾缸': 'Dwarf Shrimp Tank',
    '南美黑水缸': 'South American Blackwater Tank',
  };
  return map[tag] || tag;
};

const substrateOptions = [
  { value: '无', label: '裸缸', labelEn: 'Bare Bottom', hint: '方便清洁', hintEn: 'Easy to clean' },
  { value: '河沙', label: '河沙', labelEn: 'River Sand', hint: '自然浅色', hintEn: 'Natural light color' },
  { value: '溪流砂', label: '溪流砂', labelEn: 'Creek Sand', hint: '原生溪流', hintEn: 'Natural river style' },
  { value: '化妆砂', label: '化妆砂', labelEn: 'Cosmetic Sand', hint: '明亮前景', hintEn: 'Bright foreground' },
  { value: '水草泥', label: '水草泥', labelEn: 'Aquarium Soil', hint: '草缸首选', hintEn: 'Best for planted tanks' },
  { value: '黑金沙', label: '黑金沙', labelEn: 'Black Quartz Sand', hint: '显色强烈', hintEn: 'Strong color contrast' },
  { value: '陶粒', label: '陶粒', labelEn: 'Ceramic Gravel', hint: '透气颗粒', hintEn: 'Porous clay pebbles' },
  { value: '碎石', label: '碎石', labelEn: 'Gravel', hint: '粗颗粒', hintEn: 'Coarse texture' },
  { value: '鹅卵石', label: '鹅卵石', labelEn: 'Pebbles', hint: '溪流大石', hintEn: 'Stream river stones' },
  { value: '珊瑚砂', label: '珊瑚砂', labelEn: 'Coral Sand', hint: '海水/硬水', hintEn: 'Marine / hard water' },
];

const plantOptions = fishData
  .filter(isAquaticPlantSpecies)
  .filter((plant, index, plants) => plants.findIndex(item => item.scientificName === plant.scientificName && item.name === plant.name) === index)
  .sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'));

const hardscapeOptions = fishData
  .filter(isHardscapeSpecies)
  .filter((item, index, items) => items.findIndex(next => next.scientificName === item.scientificName && next.name === item.name) === index)
  .sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'));

type AquariumSettingsPanel = 'size' | 'parameters' | 'substrate' | 'plants' | 'lighting' | 'equipment';

const dimensionFields: Array<{ key: keyof NonNullable<Aquarium['dimensions']>; label: string }> = [
  { key: 'length', label: '长' },
  { key: 'width', label: '宽' },
  { key: 'height', label: '高' },
];

const getSettingsPanelForMissingInfo = (missingInfo: string[]): AquariumSettingsPanel => {
  const text = missingInfo.join(' ');
  if (/尺寸|容量|水量|长|宽|高/.test(text)) return 'size';
  if (/过滤|设备|加热/.test(text)) return 'equipment';
  if (/灯/.test(text)) return 'lighting';
  if (/水草|植物/.test(text)) return 'plants';
  if (/底砂|底床|硬景/.test(text)) return 'substrate';
  return 'parameters';
};

type TankBuildTemplate = {
  id: string;
  name: string;
  tagline: string;
  bestFor: string;
  difficulty: '新手' | '进阶';
  minVolumeLiters: number;
  recommendedVolumeLiters: number;
  minLengthCm: number;
  waterType: NonNullable<Aquarium['waterType']>;
  temperatureRange: [number, number];
  baseEquipment: string[];
  baseSubstrate: string;
  basePlants: string[];
  baseHardscape: string[];
  speciesRecommendations: Array<{
    name: string;
    role: 'schooling' | 'bottom' | 'shrimp' | 'snail' | 'centerpiece';
    minQuantity: number;
    recommendedQuantity: number;
  }>;
  visualLabel: string;
  visualGradient: string;
  benefitTags: string[];
  tankSize: string;
  temperature: string;
  substrate: string;
  plants: string[];
  hardscape: string[];
  equipment: string[];
  equipmentSettings: Aquarium['equipment'];
  livestock: string[];
  capacityGuidance: {
    recommendedLiters: string;
    maxLivestock: string;
    suitableTypes: string[];
    avoidTypes: string[];
  };
  stockedSpecies: { name: string; quantity: number }[];
  maintenance: string[];
  caution: string;
};

type AdaptedBuildPlan = {
  template: TankBuildTemplate;
  status: 'suitable' | 'caution' | 'unsuitable';
  statusLabel: string;
  statusTone: string;
  currentVolumeLiters: number;
  currentLengthCm: number;
  volumeRatio: number;
  summary: string;
  coreConfigSummary: string;
  livestockSummary: string;
  appliedSpecies: { name: string; quantity: number; role: TankBuildTemplate['speciesRecommendations'][number]['role']; fish?: Fish }[];
  riskItems: string[];
  autoFixes: string[];
  canApply: boolean;
  ctaLabel: string;
};

const findSpeciesValueByName = (name: string, matcher: (fish: Fish) => boolean) => {
  const species = fishData.find(fish => matcher(fish) && (fish.name === name || fish.name.includes(name) || name.includes(fish.name)));
  return species?.id || name;
};

const findStockSpeciesByName = (name: string) => {
  return fishData.find(fish => (
    !isAquaticPlantSpecies(fish)
    && !isHardscapeSpecies(fish)
    && (fish.name === name || fish.name.includes(name) || name.includes(fish.name))
  ));
};

const tankBuildTemplates: TankBuildTemplate[] = ([
  {
    id: 'beginner-low-tech',
    name: '新手阴性草缸',
    tagline: '低光、低 CO2 依赖，先把稳定养成习惯。',
    bestFor: '30-60cm 新手缸、办公室桌面缸',
    difficulty: '新手',
    minVolumeLiters: 30,
    recommendedVolumeLiters: 60,
    minLengthCm: 30,
    waterType: 'Freshwater',
    temperatureRange: [23, 26],
    baseEquipment: ['瀑布过滤或小桶滤', '普通灯/入门水草灯', '可选加热棒'],
    baseSubstrate: '水草泥',
    basePlants: ['小水榕', '铁皇冠', '黑木蕨', '三角莫斯'],
    baseHardscape: ['沉木 (流木)', '杜鹃根'],
    speciesRecommendations: [
      { name: '红绿灯', role: 'schooling', minQuantity: 8, recommendedQuantity: 10 },
      { name: '咖啡鼠', role: 'bottom', minQuantity: 3, recommendedQuantity: 4 },
      { name: '斑马螺', role: 'snail', minQuantity: 1, recommendedQuantity: 1 },
    ],
    visualLabel: '低维护绿意',
    visualGradient: 'linear-gradient(135deg,#DCEFE4 0%,#F7F3DF 52%,#B9D8C2 100%)',
    benefitTags: ['适合第一缸', '维护压力低', '桌面缸友好'],
    tankSize: '30L 起步，60cm 缸更稳定',
    temperature: '24',
    substrate: '水草泥',
    plants: ['小水榕', '铁皇冠', '黑木蕨', '三角莫斯'],
    hardscape: ['沉木 (流木)', '杜鹃根'],
    equipment: ['瀑布过滤或小桶滤', '普通灯/入门水草灯', '可选加热棒'],
    equipmentSettings: { filter: '瀑布过滤', heater: true, oxygen: false, light: '水草灯' },
    livestock: ['红绿灯 8-12 条', '咖啡鼠 3-5 条', '斑马螺 1-2 只'],
    capacityGuidance: {
      recommendedLiters: '30-60L',
      maxLivestock: '小型群游鱼 8-12 条；底层鼠鱼 3-5 条；螺 1-2 只',
      suitableTypes: ['小型灯科鱼', '温和底栖鱼', '少量工具螺'],
      avoidTypes: ['大型鱼', '高排泄鱼', '强领地鱼'],
    },
    stockedSpecies: [{ name: '红绿灯', quantity: 10 }, { name: '咖啡鼠', quantity: 4 }, { name: '斑马螺', quantity: 1 }],
    maintenance: ['每周换水 20%-30%', '每周擦缸壁和修剪老叶', '每天开灯 6-7 小时，爆藻时先减光'],
    caution: '水榕、铁皇冠和黑木蕨不要把根茎埋进泥里，绑在沉木或石头上更稳。',
  },
  {
    id: 'tetra-planted',
    name: '灯鱼草缸',
    tagline: '用群游灯鱼做视觉中心，水草负责层次和安全感。',
    bestFor: '45-90cm 中小型观赏草缸',
    difficulty: '新手',
    minVolumeLiters: 45,
    recommendedVolumeLiters: 82,
    minLengthCm: 45,
    waterType: 'Freshwater',
    temperatureRange: [24, 26],
    baseEquipment: ['水草灯', '桶滤或强瀑布过滤', '可选 CO2', '加热棒'],
    baseSubstrate: '水草泥',
    basePlants: ['迷你矮珍珠', '牛毛毡', '宫廷草', '红宫廷'],
    baseHardscape: ['青龙石', 'ADA风格化妆砂'],
    speciesRecommendations: [
      { name: '宝莲灯', role: 'schooling', minQuantity: 10, recommendedQuantity: 16 },
      { name: '红鼻剪刀', role: 'schooling', minQuantity: 8, recommendedQuantity: 10 },
      { name: '咖啡鼠', role: 'bottom', minQuantity: 3, recommendedQuantity: 4 },
      { name: '黑壳虾', role: 'shrimp', minQuantity: 4, recommendedQuantity: 6 },
    ],
    visualLabel: '群游草景',
    visualGradient: 'linear-gradient(135deg,#CFE9F8 0%,#DFF4DB 48%,#A7D8C6 100%)',
    benefitTags: ['群游鱼效果好', '观赏性强', '草缸入门'],
    tankSize: '45L 起步，建议 60cm 以上',
    temperature: '25',
    substrate: '水草泥',
    plants: ['迷你矮珍珠', '牛毛毡', '宫廷草', '红宫廷'],
    hardscape: ['青龙石', 'ADA风格化妆砂'],
    equipment: ['水草灯', '桶滤或强瀑布过滤', '可选 CO2', '加热棒'],
    equipmentSettings: { filter: '桶滤', heater: true, oxygen: false, light: '水草灯' },
    livestock: ['宝莲灯 12-20 条', '红鼻剪刀/红绿灯 10-15 条', '咖啡鼠 4-6 条', '黑壳虾少量'],
    capacityGuidance: {
      recommendedLiters: '45-90L',
      maxLivestock: '小型群游鱼 18-28 条；底层鼠鱼 4-6 条；工具虾 5-10 只',
      suitableTypes: ['小型群游灯鱼', '温和鼠鱼', '少量工具虾'],
      avoidTypes: ['大型鱼', '强攻击鱼', '偏硬水鱼'],
    },
    stockedSpecies: [{ name: '宝莲灯', quantity: 16 }, { name: '红鼻剪刀', quantity: 10 }, { name: '咖啡鼠', quantity: 4 }, { name: '黑壳虾', quantity: 6 }],
    maintenance: ['每周换水 30%', '每 2 周修剪一次茎类草', '开灯 7 小时起步，CO2 不稳定时减少红草比例'],
    caution: '前景草和红草对灯光、肥力和 CO2 更敏感，新手可先减少迷你矮珍珠面积。',
  },
  {
    id: 'shrimp-tank',
    name: '虾缸',
    tagline: '给米虾留足躲避和啃食面，重点控制稳定水质。',
    bestFor: '30-45cm 小缸、繁殖观察缸',
    difficulty: '新手',
    minVolumeLiters: 20,
    recommendedVolumeLiters: 35,
    minLengthCm: 30,
    waterType: 'Freshwater',
    temperatureRange: [20, 24],
    baseEquipment: ['海绵过滤', '普通灯', '加热棒视室温决定'],
    baseSubstrate: '水草泥',
    basePlants: ['三角莫斯', '青丝绒莫斯', '小水榕', '辣椒榕'],
    baseHardscape: ['沉木 (流木)', '火山石板'],
    speciesRecommendations: [
      { name: '极火虾', role: 'shrimp', minQuantity: 10, recommendedQuantity: 15 },
      { name: '斑马螺', role: 'snail', minQuantity: 1, recommendedQuantity: 1 },
    ],
    visualLabel: '虾类观察',
    visualGradient: 'linear-gradient(135deg,#E6F4E8 0%,#F8E7D2 55%,#D2E6D1 100%)',
    benefitTags: ['虾类友好', '适合观察', '小缸稳定'],
    tankSize: '20L 起步，30L 以上更稳',
    temperature: '23',
    substrate: '水草泥',
    plants: ['三角莫斯', '青丝绒莫斯', '小水榕', '辣椒榕'],
    hardscape: ['沉木 (流木)', '火山石板'],
    equipment: ['海绵过滤', '普通灯', '加热棒视室温决定'],
    equipmentSettings: { filter: '海绵过滤', heater: false, oxygen: true, light: '普通灯' },
    livestock: ['极火虾 10-20 只', '黄金米虾/蓝丝绒米虾单色群', '斑马螺 1 只'],
    capacityGuidance: {
      recommendedLiters: '20-45L',
      maxLivestock: '米虾 10-20 只；螺 1 只；不建议加鱼',
      suitableTypes: ['米虾', '单只工具螺', '莫斯/阴性草'],
      avoidTypes: ['会捕食虾的鱼', '大型鱼', '需要频繁下药的组合'],
    },
    stockedSpecies: [{ name: '极火虾', quantity: 15 }, { name: '斑马螺', quantity: 1 }],
    maintenance: ['每周小换水 10%-20%', '补水和换水温差控制在 1-2°C 内', '避免铜药和强力除藻剂'],
    caution: '不同颜色米虾混养后代容易返祖，想保色建议单色单缸。',
  },
  {
    id: 'south-america-blackwater',
    name: '南美黑水缸',
    tagline: '弱酸软水、沉木落叶和暗色环境，突出南美鱼的状态。',
    bestFor: '60cm 以上观赏缸、短鲷/神仙主题缸',
    difficulty: '进阶',
    minVolumeLiters: 70,
    recommendedVolumeLiters: 120,
    minLengthCm: 60,
    waterType: 'Freshwater',
    temperatureRange: [26, 28],
    baseEquipment: ['桶滤', '弱光灯', '加热棒', '可加黑水素/榄仁叶'],
    baseSubstrate: '河沙',
    basePlants: ['大叶皇冠', '细叶皇冠', '黑木蕨'],
    baseHardscape: ['沉木 (流木)', '杜鹃根'],
    speciesRecommendations: [
      { name: '宝莲灯', role: 'schooling', minQuantity: 12, recommendedQuantity: 20 },
      { name: '阿卡西短鲷', role: 'centerpiece', minQuantity: 2, recommendedQuantity: 2 },
      { name: '神仙鱼', role: 'centerpiece', minQuantity: 0, recommendedQuantity: 2 },
      { name: '咖啡鼠', role: 'bottom', minQuantity: 4, recommendedQuantity: 4 },
    ],
    visualLabel: '暗色原生',
    visualGradient: 'linear-gradient(135deg,#8A6A45 0%,#D5B981 48%,#5B4636 100%)',
    benefitTags: ['氛围感强', '南美主题', '状态展示'],
    tankSize: '60L 起步，神仙鱼建议高缸',
    temperature: '27',
    substrate: '河沙',
    plants: ['大叶皇冠', '细叶皇冠', '黑木蕨'],
    hardscape: ['沉木 (流木)', '杜鹃根'],
    equipment: ['桶滤', '弱光灯', '加热棒', '可加黑水素/榄仁叶'],
    equipmentSettings: { filter: '桶滤', heater: true, oxygen: false, light: '普通灯' },
    livestock: ['宝莲灯 15-30 条', '阿卡西短鲷 1 对', '神仙鱼 2-4 条', '咖啡鼠 4-6 条'],
    capacityGuidance: {
      recommendedLiters: '60L 起步，神仙鱼建议更高水体',
      maxLivestock: '灯鱼 15-25 条；短鲷 1 对；神仙鱼 2 条；鼠鱼 4-6 条',
      suitableTypes: ['弱酸南美灯鱼', '短鲷', '少量神仙鱼', '温和底栖鱼'],
      avoidTypes: ['偏硬水卵胎生鱼', '大型捕食鱼', '高流速溪流鱼'],
    },
    stockedSpecies: [{ name: '宝莲灯', quantity: 20 }, { name: '阿卡西短鲷', quantity: 2 }, { name: '神仙鱼', quantity: 2 }, { name: '咖啡鼠', quantity: 4 }],
    maintenance: ['每周换水 20%', '定期补充落叶或黑水材料', '保持水流柔和，避免频繁大幅调 pH'],
    caution: '黑水缸追求稳定弱酸，不建议同时混入偏硬水或高流速需求的鱼。',
  },
  {
    id: 'seiryu-iwagumi',
    name: '青龙石岩组缸',
    tagline: '石组构图强，视觉干净，但更考验控藻和硬度管理。',
    bestFor: '45-90cm 岩组草缸、极简风格缸',
    difficulty: '进阶',
    minVolumeLiters: 45,
    recommendedVolumeLiters: 90,
    minLengthCm: 45,
    waterType: 'Freshwater',
    temperatureRange: [23, 26],
    baseEquipment: ['强水草灯', '桶滤', 'CO2 强烈建议', '加热棒'],
    baseSubstrate: '水草泥',
    basePlants: ['迷你矮珍珠', '牛毛毡', '南美叉柱花'],
    baseHardscape: ['青龙石', '青龙石景观组', 'ADA风格化妆砂'],
    speciesRecommendations: [
      { name: '红莲灯', role: 'schooling', minQuantity: 10, recommendedQuantity: 16 },
      { name: '红绿灯', role: 'schooling', minQuantity: 8, recommendedQuantity: 15 },
      { name: '黑壳虾', role: 'shrimp', minQuantity: 4, recommendedQuantity: 8 },
      { name: '斑马螺', role: 'snail', minQuantity: 1, recommendedQuantity: 1 },
    ],
    visualLabel: '极简石组',
    visualGradient: 'linear-gradient(135deg,#D9E4DF 0%,#F1F0E8 50%,#AEB9B3 100%)',
    benefitTags: ['视觉层次强', '极简风格', '进阶造景'],
    tankSize: '45L 起步，60cm 以上更容易做纵深',
    temperature: '24',
    substrate: '水草泥',
    plants: ['迷你矮珍珠', '牛毛毡', '南美叉柱花'],
    hardscape: ['青龙石', '青龙石景观组', 'ADA风格化妆砂'],
    equipment: ['强水草灯', '桶滤', 'CO2 强烈建议', '加热棒'],
    equipmentSettings: { filter: '桶滤', heater: true, oxygen: false, light: '水草灯' },
    livestock: ['红莲灯 12-20 条', '红绿灯 15-25 条', '黑壳虾少量', '斑马螺 1-2 只'],
    capacityGuidance: {
      recommendedLiters: '45-90L',
      maxLivestock: '小型灯鱼 20-30 条；工具虾 5-10 只；螺 1-2 只',
      suitableTypes: ['小型群游灯鱼', '少量工具虾', '工具螺'],
      avoidTypes: ['大型鱼', '强翻砂鱼', '偏软水敏感且不耐硬度波动的组合'],
    },
    stockedSpecies: [{ name: '红莲灯', quantity: 16 }, { name: '红绿灯', quantity: 15 }, { name: '黑壳虾', quantity: 8 }, { name: '斑马螺', quantity: 1 }],
    maintenance: ['每周换水 30%-40%', '前 4 周重点控光和勤换水', '前景草爬满后定期薄剪'],
    caution: '青龙石可能提高硬度，搭配偏软水灯鱼时要观察 GH/KH 和鱼只状态。',
  },
] satisfies TankBuildTemplate[]).map(template => ({
  ...template,
  plants: template.plants.map(name => findSpeciesValueByName(name, isAquaticPlantSpecies)),
  hardscape: template.hardscape.map(name => findSpeciesValueByName(name, isHardscapeSpecies)),
}));

const getLocalizedTemplates = (isEn: boolean): TankBuildTemplate[] => {
  if (!isEn) return tankBuildTemplates;
  
  const translations: Record<string, Partial<TankBuildTemplate>> = {
    'beginner-low-tech': {
      name: 'Beginner Low-Tech Planted Tank',
      tagline: 'Low light, low CO2 dependency. Form good stability habits first.',
      bestFor: '30-60cm starter tanks, office desktop setups',
      difficulty: '新手',
      baseEquipment: ['Hang-on-back or small canister filter', 'Standard/entry-level light', 'Optional heater'],
      baseSubstrate: 'Aquarium soil',
      basePlants: ['Anubias Nana', 'Java Fern', 'Bolbitis', 'Christmas Moss'],
      baseHardscape: ['Driftwood', 'Spider Wood'],
      visualLabel: 'Low Maintenance Greenery',
      benefitTags: ['Perfect for first tank', 'Low maintenance pressure', 'Desktop friendly'],
      tankSize: 'At least 30L, 60cm tank is more stable',
      substrate: 'Aquarium soil',
      plants: ['Anubias Nana', 'Java Fern', 'Bolbitis', 'Christmas Moss'],
      hardscape: ['Driftwood', 'Spider Wood'],
      equipment: ['Hang-on-back or small canister filter', 'Standard/entry-level light', 'Optional heater'],
      livestock: ['Cardinal Tetra 8-12 pcs', 'Bronze Corydoras 3-5 pcs', 'Zebra Snail 1-2 pcs'],
      capacityGuidance: {
        recommendedLiters: '30-60L',
        maxLivestock: 'Small schooling fish 8-12; bottom corydoras 3-5; snail 1-2',
        suitableTypes: ['Small tetras', 'Peaceful bottom dwellers', 'A few utility snails'],
        avoidTypes: ['Large fish', 'High-waste fish', 'Strong territorial fish'],
      },
      maintenance: ['Weekly water change of 20%-30%', 'Weekly glass cleaning & pruning old leaves', 'Light 6-7 hours daily; reduce light if algae blooms'],
      caution: 'Do not bury the rhizomes of Anubias and Java Fern in soil; tie them to driftwood or stones instead.',
    },
    'tetra-planted': {
      name: 'Tetra Planted Tank',
      tagline: 'Schooling tetras as the visual center, with plants providing depth and safety.',
      bestFor: '45-90cm small and medium planted tanks',
      difficulty: '新手',
      baseEquipment: ['Planted tank light', 'Canister or strong HOB filter', 'Optional CO2', 'Heater'],
      baseSubstrate: 'Aquarium soil',
      basePlants: ['Dwarf Hairgrass', 'Rotala Rotundifolia', 'Rotala Green', 'Anubias'],
      baseHardscape: ['Seiryu Stones', 'Cosmetic Sand'],
      visualLabel: 'Schooling Nature Scape',
      benefitTags: ['Great schooling effect', 'Highly ornamental', 'Planted tank starter'],
      tankSize: 'At least 45L, 60cm or larger recommended',
      substrate: 'Aquarium soil',
      plants: ['Dwarf Hairgrass', 'Rotala Rotundifolia', 'Rotala Green', 'Anubias'],
      hardscape: ['Seiryu Stones', 'Cosmetic Sand'],
      equipment: ['Planted tank light', 'Canister or strong HOB filter', 'Optional CO2', 'Heater'],
      livestock: ['Cardinal Tetra 12-20 pcs', 'Rummy-nose Tetra 10-15 pcs', 'Bronze Corydoras 4-6 pcs', 'Cherry Shrimp'],
      capacityGuidance: {
        recommendedLiters: '45-90L',
        maxLivestock: 'Small schooling tetras 18-28; bottom corydoras 4-6; utility shrimp 5-10',
        suitableTypes: ['Small schooling tetras', 'Peaceful corydoras', 'Utility shrimps'],
        avoidTypes: ['Large fish', 'Aggressive fish', 'Hard-water sensitive fish'],
      },
      maintenance: ['Weekly water change of 30%', 'Prune stem plants every 2 weeks', 'Light 7+ hours daily; reduce red plants if CO2 is unstable'],
      caution: 'Foreground and red plants are sensitive to light, nutrients, and CO2. Starters can reduce dwarf hairgrass area.',
    },
    'shrimp-tank': {
      name: 'Shrimp Breeding Tank',
      tagline: 'Provide plenty of hiding spots and biofilms. Focus on water parameter stability.',
      bestFor: '30-45cm nano tanks, breeding observation setups',
      difficulty: '新手',
      baseEquipment: ['Sponge filter', 'Standard light', 'Heater (depending on room temperature)'],
      baseSubstrate: 'Aquarium soil',
      basePlants: ['Christmas Moss', 'Flame Moss', 'Anubias Nana', 'Bucephalandra'],
      baseHardscape: ['Driftwood', 'Lava Rock Slabs'],
      visualLabel: 'Shrimp Observation',
      benefitTags: ['Shrimp friendly', 'Easy to observe', 'Stable nano setup'],
      tankSize: 'At least 20L, 30L+ is more stable',
      substrate: 'Aquarium soil',
      plants: ['Christmas Moss', 'Flame Moss', 'Anubias Nana', 'Bucephalandra'],
      hardscape: ['Driftwood', 'Lava Rock Slabs'],
      equipment: ['Sponge filter', 'Standard light', 'Heater (depending on room temp)'],
      livestock: ['Cherry Shrimp 10-20 pcs', 'Yellow/Blue Velvet Shrimp (single color group)', 'Zebra Snail 1 pc'],
      capacityGuidance: {
        recommendedLiters: '20-40L',
        maxLivestock: 'Neocaridina shrimp 10-20; snail 1; fish not recommended',
        suitableTypes: ['Neocaridina/Caridina shrimp', 'Single utility snail', 'Moss/low-light plants'],
        avoidTypes: ['Fish that prey on shrimp', 'Large fish', 'Combinations requiring frequent medications'],
      },
      maintenance: ['Weekly small water change of 10%-20%', 'Keep water temp difference within 1-2°C during changes', 'Avoid copper meds and strong algaecides'],
      caution: 'Mixing different color shrimp will result in wild-type (brownish) offspring. Keep single colors to preserve breed.',
    },
    'south-american-blackwater': {
      name: 'Amazon Blackwater Tank',
      tagline: 'Soft, acidic water with driftwood, leaf litter, and dim lighting to show fish colors.',
      bestFor: '60cm+ display tanks, Apistogramma/Angelfish theme setups',
      difficulty: '进阶',
      baseEquipment: ['Canister filter', 'Dim light', 'Heater', 'Blackwater extract / Almond leaves'],
      baseSubstrate: 'River sand',
      basePlants: ['Amazon Sword', 'Chain Sword', 'Bolbitis'],
      baseHardscape: ['Driftwood', 'Spider Wood'],
      visualLabel: 'Amazon Native',
      benefitTags: ['Strong atmospheric feel', 'Amazon theme', 'Excellent state display'],
      tankSize: 'At least 60L, Angelfish requires taller tank',
      substrate: 'River sand',
      plants: ['Amazon Sword', 'Chain Sword', 'Bolbitis'],
      hardscape: ['Driftwood', 'Spider Wood'],
      equipment: ['Canister filter', 'Dim light', 'Heater', 'Blackwater extract / Almond leaves'],
      livestock: ['Cardinal Tetra 15-30 pcs', 'Apistogramma 1 pair', 'Angelfish 2-4 pcs', 'Bronze Corydoras 4-6 pcs'],
      capacityGuidance: {
        recommendedLiters: '60-120L',
        maxLivestock: 'Tetras 15-25; Apistogramma 1 pair; Angelfish 2; corydoras 4-6',
        suitableTypes: ['Acidic Amazon tetras', 'Apistogramma pairs', 'Angelfish', 'Peaceful bottom dwellers'],
        avoidTypes: ['Hard-water livebearers', 'Large predatory fish', 'High-current stream fish'],
      },
      maintenance: ['Weekly water change of 20%', 'Periodically add leaf litter or blackwater extract', 'Keep flow gentle; avoid frequent large pH adjustments'],
      caution: 'Blackwater setups target stable soft acidic parameters. Do not mix hard-water or high-flow demanding species.',
    },
    'seiryu-stone-iwagumi': {
      name: 'Seiryu Stone Iwagumi Scape',
      tagline: 'Strong stone composition and clean aesthetics, but tests algae control and hardness management.',
      bestFor: '45-90cm stone Iwagumi layouts, minimalist planted tanks',
      difficulty: '进阶',
      baseEquipment: ['High-power planted light', 'Canister filter', 'CO2 system highly recommended', 'Heater'],
      baseSubstrate: 'Aquarium soil',
      basePlants: ['Dwarf Baby Tears', 'Hairgrass', 'Staurogyne Repens'],
      baseHardscape: ['Seiryu Stones', 'ADA style cosmetic sand'],
      visualLabel: 'Minimalist Iwagumi',
      benefitTags: ['Strong visual depth', 'Minimalist style', 'Advanced aquascaping'],
      tankSize: 'At least 45L, 60cm+ makes it easier to create depth',
      substrate: 'Aquarium soil',
      plants: ['Dwarf Baby Tears', 'Hairgrass', 'Staurogyne Repens'],
      hardscape: ['Seiryu Stones', 'ADA style cosmetic sand'],
      equipment: ['High-power planted light', 'Canister filter', 'CO2 system highly recommended', 'Heater'],
      livestock: ['Cardinal Tetra 12-20 pcs', 'Neon Tetra 15-25 pcs', 'Cherry Shrimp', 'Zebra Snail 1-2 pcs'],
      capacityGuidance: {
        recommendedLiters: '45-90L',
        maxLivestock: 'Small tetras 20-30; utility shrimp 5-10; snail 1-2',
        suitableTypes: ['Small schooling tetras', 'A few utility shrimps', 'Utility snails'],
        avoidTypes: ['Large fish', 'Bottom-digging fish', 'Sensitive species vulnerable to hardness fluctuations'],
      },
      maintenance: ['Weekly water change of 30%-40%', 'Focus on light control and water changes in the first 4 weeks', 'Prune foreground carpet once fully covered'],
      caution: 'Seiryu stones leach calcium and raise hardness. Monitor GH/KH when keeping soft-water tetras.',
    },
  };

  return tankBuildTemplates.map(template => {
    const tr = translations[template.id];
    if (!tr) return template;
    return {
      ...template,
      ...tr,
      capacityGuidance: {
        ...template.capacityGuidance,
        ...tr.capacityGuidance,
      },
    };
  });
};

const safeJsonParse = <T,>(value: string | null, fallback: T): T => {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch (error) {
    console.warn('Failed to parse localStorage value', error);
    return fallback;
  }
};

const normalizeAquariumPlants = (aquariums: Partial<Aquarium>[]) => aquariums.map((rawAquarium, index) => {
  const normalized = normalizeAquariumRecord(rawAquarium, index);
  const inferredCandidates = [
    normalized.lastWaterChangeDate,
    ...(normalized.waterChangeHistory || []),
    ...normalized.fishes.map(item => item.entryDate),
  ].filter(Boolean).map(value => new Date(value as string)).filter(value => !Number.isNaN(value.getTime()));
  const inferredStartedAt = inferredCandidates.length
    ? new Date(Math.min(...inferredCandidates.map(value => value.getTime()))).toISOString().slice(0, 10)
    : undefined;
  const aquarium: Aquarium = normalized.startedAt || !inferredStartedAt
    ? normalized
    : { ...normalized, startedAt: inferredStartedAt, startedAtSource: 'inferred', startedAtConfirmedAt: undefined };
  const plantIdsFromFishes = aquarium.fishes
    .map(item => fishData.find(fish => fish.id === item.fishId))
    .filter((fish): fish is Fish => Boolean(fish) && isAquaticPlantSpecies(fish))
    .map(fish => fish.id);
  const hardscapeIdsFromFishes = aquarium.fishes
    .map(item => fishData.find(fish => fish.id === item.fishId))
    .filter((fish): fish is Fish => Boolean(fish) && isHardscapeSpecies(fish))
    .map(fish => fish.id);

  if (plantIdsFromFishes.length === 0 && hardscapeIdsFromFishes.length === 0) return aquarium;

  return {
    ...aquarium,
    fishes: aquarium.fishes.filter(item => {
      const fish = fishData.find(species => species.id === item.fishId);
      return !fish || (!isAquaticPlantSpecies(fish) && !isHardscapeSpecies(fish));
    }),
    plants: Array.from(new Set([...(aquarium.plants || []), ...plantIdsFromFishes])),
    hardscape: Array.from(new Set([...(aquarium.hardscape || []), ...hardscapeIdsFromFishes])),
  };
});

const getTankGrossVolumeLiters = (dimensions?: Aquarium['dimensions']) => {
  if (!dimensions?.length || !dimensions.width || !dimensions.height) return 0;
  const length = parseFloat(dimensions.length);
  const width = parseFloat(dimensions.width);
  const height = parseFloat(dimensions.height);
  if ([length, width, height].some(value => Number.isNaN(value) || value <= 0)) return 0;
  return Math.round((length * width * height) / 1000);
};

const getEstimatedWaterVolumeLiters = (dimensions?: Aquarium['dimensions']) => {
  const grossVolume = getTankGrossVolumeLiters(dimensions);
  return grossVolume > 0 ? Math.round(grossVolume * 0.85) : 0;
};

const getTankVolumeLiters = (aquarium: Aquarium) => {
  return getCleanTankMetrics(aquarium).displayLiters;
};

const needsHeaterForSpecies = (fish: Fish) => {
  const range = getCleanSpeciesProfile(fish).tempRange;
  if (!range) return false;
  return range.min >= 20;
};

const loadDiscoveryState = () => {
  try {
    const state = normalizeDiscoveryState(JSON.parse(localStorage.getItem(DISCOVERY_STORAGE_KEY) || 'null'));
    return { ...state, queueIds: [] };
  } catch {
    return normalizeDiscoveryState();
  }
};

const saveDiscoveryState = (state: DiscoveryDeckState) => {
  localStorage.setItem(DISCOVERY_STORAGE_KEY, JSON.stringify(state));
  patchLocalAppState({ discoveryState: state }, { debounce: true });
};

const getDiscoveryPositioning = (fish: Fish, isEn = false) => {
  const primaryTool = getToolFunctions(fish)[0];
  const housing = getSpeciesHousingAuthority(fish, isEn);
  if (primaryTool) return isEn ? `Useful tank helper · ${housing.label}` : `${primaryTool} · ${housing.label}`;
  if (housing.source === 'reviewed') return housing.label;
  if (fish.difficulty === 'Easy') return isEn ? 'Great for beginners and daily observation' : '适合新手观察和入门搭配';
  return housing.label || (isEn ? 'Review its care needs and tank fit before deciding' : '可以先看详情，再决定是否加入鱼缸');
};

const getBioLoadLiters = (fish: Fish) => {
  const lifeType = getLifeType(fish);
  if (lifeType === 'plant' || lifeType === 'hardscape') return 0;
  if (lifeType === 'invertebrate') {
    if (/螺|snail|Neritina|Pomacea|Clithon|Anentome/i.test(`${fish.name} ${fish.scientificName}`)) return 1.5;
    return 0.5;
  }
  if (lifeType === 'coral') return 8;
  if (lifeType === 'reptile') return 60;

  return fish.size === 'Large' ? 35 : fish.size === 'Medium' ? 9 : 2.5;
};

const getArchiveCategory = (fish: Fish) => {
  const lifeType = getLifeType(fish);
  if (lifeType === 'plant') return '水草';
  if (lifeType === 'hardscape') {
    return /砂|泥|底床|substrate|soil|sand/i.test(`${fish.name} ${fish.scientificName}`) ? '底砂' : '造景';
  }
  if (lifeType === 'invertebrate') return '虾螺';
  return '鱼类';
};

const getSubstrateArchiveSpecies = (substrate?: string) => {
  if (!substrate || substrate === '无') return null;
  const hardscapeSpecies = fishData.filter(isHardscapeSpecies);
  return (
    hardscapeSpecies.find(item => item.name === substrate || item.name.includes(substrate) || substrate.includes(item.name))
    || (substrate.includes('化妆砂') ? hardscapeSpecies.find(item => item.name.includes('化妆砂')) : undefined)
    || (substrate.includes('水草泥') ? hardscapeSpecies.find(item => item.name.includes('水草泥')) : undefined)
    || (/砂|河沙|黑金沙|珊瑚砂/.test(substrate) ? hardscapeSpecies.find(item => item.name.includes('溪流砂') || item.name.includes('化妆砂')) : undefined)
    || null
  );
};

type DiagnosisMode = 'home' | 'quiz' | 'result' | 'history';

type DiagnosisQuizQuestion = DiagnosisQuestion;

type DiagnosisResult = {
  verdict: string;
  risk: string;
  riskLevel: 'low' | 'medium' | 'high' | 'unknown';
  currentAction: string;
  keyMetrics: Array<{ label: string; value: string }>;
  reasons: string[];
  actions: string[];
  avoid: string[];
  observe: string[];
  missing: string[];
  evidence: string[];
  nextCheckAt?: string;
  matchedRules: string[];
};

const toDiagnosisOutput = (result: DiagnosisResult): DiagnosisOutput => ({
  riskLevel: result.riskLevel,
  riskLabel: result.risk,
  summary: result.verdict,
  currentAction: result.currentAction,
  actions: result.actions,
  avoidActions: result.avoid,
  possibleCauses: result.reasons,
  observeItems: result.observe,
  missingInfo: result.missing,
  evidence: result.evidence,
  keyMetrics: result.keyMetrics,
  matchedRules: result.matchedRules,
  matchedArticles: [],
  nextCheckAt: result.nextCheckAt,
});

type CareDiagnosisContext = {
  source: 'care';
  topicId: string;
  title: string;
  category: string;
  diagnosisType: string;
  summary: string;
  selectedSymptoms: string[];
  completedSteps: string[];
  prepInfo: string[];
};

type SelectedAddFishItem = { fishId: string; quantity: number; entryDate: string; lifeStage?: LifeStage };

const loadWishlistFishIds = () => {
  return new Set(getSpeciesFavoriteIds());
};

export default function AquariumManager() {
  const { t, i18n } = useTranslation();
  const { isPhoneLayout } = useLayoutMode();
  const isEn = i18n.language?.startsWith('en');
  const localizedTemplates = useMemo(() => getLocalizedTemplates(isEn), [isEn]);
  const filterOptionKeys: Record<string, string> = {
    '无': 'none',
    '瀑布过滤': 'filterCascade',
    '桶滤': 'filterCanister',
    '上滤': 'filterTop',
    '海绵过滤': 'filterSponge',
  };
  const lightOptionKeys: Record<string, string> = {
    '无': 'none',
    '普通灯': 'lightNormal',
    '水草灯': 'lightPlanted',
    '海水灯': 'lightMarine',
  };
  const { captureContext, navigateToRoute, navigateToSection, navigateToView, restoreContext } = useWorkspaceNavigation();
  const routeLocation = useLocation();
  const routeNavigate = useNavigate();
  const { showToast } = useToast();
  const [mobileAquariumTab, setMobileAquariumTab] = useState<'tank' | 'daily'>('tank');
  const [aquariums, setAquariums] = useState<Aquarium[]>(() => {
    const initial = loadAppStateFromStorage();
    return initial.aquariums.length > 0 ? normalizeAquariumPlants(initial.aquariums) : [];
  });
  const [activeId, setActiveId] = useState<string>(() => {
    const initial = loadAppStateFromStorage();
    const list = initial.aquariums;
    if (initial.currentAquariumId && list.some(item => item.id === initial.currentAquariumId)) {
      return initial.currentAquariumId;
    }
    return list[0]?.id || '';
  });  // This is the actual repository used for the last successful read, NOT merely the login state.
  const [storageReadStatus, setStorageReadStatus] = useState<'checking' | 'local' | 'cloud' | 'error'>('checking');

  const [pendingDeleteAquariumId, setPendingDeleteAquariumId] = useState<string | null>(null);
  
  // UI States
  const [isAquariumMenuOpen, setIsAquariumMenuOpen] = useState(false);
  const [renamingTankId, setRenamingTankId] = useState<string | null>(null);
  const [renamingTankDraft, setRenamingTankDraft] = useState('');
  const [isRenamingTank, setIsRenamingTank] = useState(false);
  const [isMobileMoreOpen, setIsMobileMoreOpen] = useState(false);
  const [isAddFishOpen, setIsAddFishOpen] = useState(false);
  const [additionIntent, setAdditionIntent] = useState<SpeciesAdditionIntent>('record_existing');
  const [isAddFishSaving, setIsAddFishSaving] = useState(false);
  const addFishOperationIdRef = useRef('');
  const createAquariumOperationIdRef = useRef('');
  const compatibilityRecordOperationRef = useRef<{ key: string; id: string }>({ key: '', id: '' });
  const smartSimulationOperationRef = useRef<{ key: string; id: string }>({ key: '', id: '' });
  const [isSmartRecommendOpen, setIsSmartRecommendOpen] = useState(false);
  const [smartRecommendMode, setSmartRecommendMode] = useState<RecommendationMode>('existing_livestock');
  const [smartPreference, setSmartPreference] = useState('新手友好 低维护');
  const [smartSimulation, setSmartSimulation] = useState<SimulationResult | null>(null);
  const [smartAddQuantity, setSmartAddQuantity] = useState(1);
  const [isSmartSimulationSaving, setIsSmartSimulationSaving] = useState(false);
  const [smartCandidateScopeIds, setSmartCandidateScopeIds] = useState<string[] | null>(null);
  const [isTankCopilotOpen, setIsTankCopilotOpen] = useState(false);
  const [isQaDrawerOpen, setIsQaDrawerOpen] = useState(false);
  // In-place task drawer: never unmount or resize the live 3D camera.
  const [sceneTaskDrawer, setSceneTaskDrawer] = useState<'compatibility' | 'timeline' | 'care' | null>(null);
  const [sceneCompatibilityIds, setSceneCompatibilityIds] = useState<string[]>(() => getCompatibilitySelection());
  const [qaInitialPrompt, setQaInitialPrompt] = useState('');
  const [ragInputValue, setRagInputValue] = useState('');
  const [isTimelineExpanded, setIsTimelineExpanded] = useState(false);
  const [tankCopilotGoal, setTankCopilotGoal] = useState('');
  const [tankCopilotResult, setTankCopilotResult] = useState<TankBuildCopilotData | null>(null);
  const [isTankCopilotLoading, setIsTankCopilotLoading] = useState(false);
  const [tankCopilotError, setTankCopilotError] = useState('');
  const [tankCopilotAnswers, setTankCopilotAnswers] = useState<Record<string, string>>({});
  const [isEditingName, setIsEditingName] = useState(false);
  const [editNameValue, setEditNameValue] = useState('');
  const [isRenamingName, setIsRenamingName] = useState(false);
  const [selectedAqFish, setSelectedAqFish] = useState<{fish: Fish, aqFish: AquariumFish} | null>(null);
  const speciesDetailNavigationContextRef = useRef<WorkspaceNavigationContext | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [activeControlDot, setActiveControlDot] = useState<string | null>(null);
  const [isBuildPlanOpen, setIsBuildPlanOpen] = useState(false);
  const [isTankPreviewOpen, setIsTankPreviewOpen] = useState(false);
  const [shouldLoadThreeAquarium, setShouldLoadThreeAquarium] = useState(false);
  const [requiresManualThreeLoad, setRequiresManualThreeLoad] = useState(false);
  const [isDiagnosisOpen, setIsDiagnosisOpen] = useState(false);
  const [isMoreDiagnosisCategoriesOpen, setIsMoreDiagnosisCategoriesOpen] = useState(false);
  const [isDiagnosisExitConfirmOpen, setIsDiagnosisExitConfirmOpen] = useState(false);
  const [diagnosisText, setDiagnosisText] = useState('');
  const [diagnosisFullText, setDiagnosisFullText] = useState('');
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [diagnosisIssueType, setDiagnosisIssueType] = useState('巡检');
  const [diagnosisMode, setDiagnosisMode] = useState<DiagnosisMode>('home');
  const [diagnosisQuestionIndex, setDiagnosisQuestionIndex] = useState(0);
  const diagnosisAdvanceTimerRef = useRef<number | null>(null);
  const diagnosisQuestionRefs = useRef<Record<string, HTMLElement | null>>({});
  const diagnosisSubmitRef = useRef<HTMLButtonElement | null>(null);
  const [diagnosisQuizAnswers, setDiagnosisQuizAnswers] = useState<Record<string, string>>({});
  const [diagnosisResult, setDiagnosisResult] = useState<DiagnosisResult | null>(null);
  const [diagnosisAquariumId, setDiagnosisAquariumId] = useState('');
  const [diagnosisRecords, setDiagnosisRecords] = useState<DiagnosisRecord[]>([]);
  const [selectedDiagnosisRecord, setSelectedDiagnosisRecord] = useState<DiagnosisRecord | null>(null);
  const [diagnosisSaveMessage, setDiagnosisSaveMessage] = useState('');
  const [diagnosisSaveError, setDiagnosisSaveError] = useState('');
  const [isDiagnosisRecordSaving, setIsDiagnosisRecordSaving] = useState(false);
  const [isDiagnosisRecordSaved, setIsDiagnosisRecordSaved] = useState(false);
  const [diagnosisReturnRoute, setDiagnosisReturnRoute] = useState<string | null>(null);
  const [diagnosisReviewId, setDiagnosisReviewId] = useState<string | null>(null);
  const [diagnosisBatchCareFocus, setDiagnosisBatchCareFocus] = useState<SpeciesBatchCareSignal | null>(null);
  const [dailyCheckInterpretation, setDailyCheckInterpretation] = useState<TankDailyCheckInterpretationData | null>(null);
  const [dailyCheckArticles, setDailyCheckArticles] = useState<typeof careTopicsData>([]);
  const [selectedDailyCheckArticle, setSelectedDailyCheckArticle] = useState<(typeof careTopicsData)[number] | null>(null);
  const [careDiagnosisContext, setCareDiagnosisContext] = useState<CareDiagnosisContext | null>(null);
  const [selectedBuildTemplateId, setSelectedBuildTemplateId] = useState(localizedTemplates[0].id);
  const [isTankArchiveExpanded, setIsTankArchiveExpanded] = useState(false);
  const [isSavingStartedAt, setIsSavingStartedAt] = useState(false);
  const [settingsForm, setSettingsForm] = useState<Partial<Aquarium>>({});
  const [isSettingsSaving, setIsSettingsSaving] = useState(false);
  const [activeSettingsPanel, setActiveSettingsPanel] = useState<'size' | 'parameters' | 'substrate' | 'plants' | 'lighting' | 'equipment' | null>(null);
  const [isPlantListExpanded, setIsPlantListExpanded] = useState(false);
  const [isScapeListExpanded, setIsScapeListExpanded] = useState(false);
  const [scapeSearch, setScapeSearch] = useState('');
  const [scapeTypeFilter, setScapeTypeFilter] = useState<'all' | 'substrate' | 'hardscape'>('all');
  const [plantSearch, setPlantSearch] = useState('');
  const settingsBodyRef = useRef<HTMLDivElement | null>(null);
  const settingPanelRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const handledAddSpeciesRequestRef = useRef('');
  const handledExistingObservationRouteRef = useRef('');
  const handledOnboardingActionRef = useRef('');
  const handledSettingsRouteRef = useRef('');
  
  // 3D Highlight state
  const [active3DSpecies, setActive3DSpecies] = useState<string | null>(null);

  // 页面滚动监听：超过鱼缸区域后顶部操作坞固定并收缩
  const [isScrolledPastTank, setIsScrolledPastTank] = useState(false);
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolledPastTank(window.scrollY > 220);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // New fish form state
  const [fishSearchTerm, setFishSearchTerm] = useState('');
  const [addFishCategory, setAddFishCategory] = useState<'all' | 'fish' | 'shrimp' | 'snail' | 'crab' | 'plant' | 'coral' | 'other'>('all');
  const [isRiskOverrideConfirmOpen, setIsRiskOverrideConfirmOpen] = useState(false);
  const [selectedAddFishItems, setSelectedAddFishItems] = useState<SelectedAddFishItem[]>([]);
  const [addFishSuccess, setAddFishSuccess] = useState<{
    aquariumName: string;
    items: Array<{ fishId: string; name: string; quantity: number; entryDate: string; image: string; lifeStage?: LifeStage }>;
    result: RecordExistingResult;
  } | null>(null);
  const [addFishCompatibilityReview, setAddFishCompatibilityReview] = useState<SpeciesAdditionReview | null>(null);
  const [addFishProductAssessment, setAddFishProductAssessment] = useState<CompatibilityAssessmentUiModel | null>(null);
  const [isAddFishAssessmentLoading, setIsAddFishAssessmentLoading] = useState(false);
  const addFishAssessmentRequestRef = useRef(0);
  const resetAddFishAssessmentState = () => {
    addFishAssessmentRequestRef.current += 1;
    setIsAddFishAssessmentLoading(false);
    setAddFishProductAssessment(null);
    setAddFishCompatibilityReview(null);
  };
  const [addFishDatePicker, setAddFishDatePicker] = useState<{ fishId: string; month: Date } | null>(null);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [isWaterTrendOpen, setIsWaterTrendOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(new Date());
  const [selectedWaterChangeDate, setSelectedWaterChangeDate] = useState<string>(format(new Date(), 'yyyy-MM-dd'));
  const [waterChangeFeedback, setWaterChangeFeedback] = useState('');
  const [waterChangeError, setWaterChangeError] = useState('');
  const [isWaterChangeSaving, setIsWaterChangeSaving] = useState(false);

  const [wishlistFishIds, setWishlistFishIds] = useState<Set<string>>(() => loadWishlistFishIds());
  const [careReminders, setCareRemindersState] = useState<CareReminderRecord[]>(() => getCareReminders());

  // Live sync: when global modals (Compatibility / Species Detail) add fish or edit tanks, reflect immediately without F5
  useEffect(() => {
    let cancelled = false;
    const unsubStore = subscribeAquariumStore(() => {
      void (async () => {
        try {
          const repository = await getCurrentAquaGuideRepository();
          const fresh = await repository.getAquariums();
          if (!cancelled && fresh.length > 0) {
            const normalized = fresh.map(normalizeAquariumRecord);
            setAquariums((prev) =>
              JSON.stringify(prev) === JSON.stringify(normalized) ? prev : normalized
            );
          }
        } catch {
          // ignore transient read errors
        }
      })();
    });
    const unsubCompat = subscribeCompatibilitySelection(() => {
      setSceneCompatibilityIds(getCompatibilitySelection());
    });
    return () => {
      cancelled = true;
      unsubStore();
      unsubCompat();
    };
  }, []);
  const [careTimelineEvents, setCareTimelineEvents] = useState<CareTimelineRecord[]>(() => loadAppStateFromStorage().careEvents || []);
  const [careTimelineRevision, setCareTimelineRevision] = useState(0);
  const [pendingReminderDelete, setPendingReminderDelete] = useState<CareReminderRecord | null>(null);
  const [pendingReminderReschedule, setPendingReminderReschedule] = useState<CareReminderRecord | null>(null);
  const [discoveryState, setDiscoveryState] = useState<DiscoveryDeckState>(() => loadDiscoveryState());
  const [discoveryMessage, setDiscoveryMessage] = useState('');
  const [isDiscoveryFavoritePending, setIsDiscoveryFavoritePending] = useState(false);
  const [selectedWishlistFish, setSelectedWishlistFish] = useState<Fish | null>(null);

  const persistCareTimelineEvent = async (input: Omit<CareTimelineMutation, 'operationId'>) => {
    const repository = await getCurrentAquaGuideRepository();
    const saved = await repository.saveCareEvent({
      ...input,
      operationId: `care-event:${input.aquariumId || 'general'}:${input.eventType}:${input.sourceType || 'manual'}:${input.sourceId || input.occurredAt}`,
    });
    setCareTimelineEvents(current => [saved, ...current.filter(item => item.id !== saved.id)]);
    setCareTimelineRevision(value => value + 1);
    return saved;
  };

  const removeCareTimelineEventBySource = async (aquariumId: string, sourceType: string, sourceId: string) => {
    const repository = await getCurrentAquaGuideRepository();
    await repository.removeCareEventBySource({
      aquariumId,
      sourceType,
      sourceId,
      operationId: `care-event-delete:${aquariumId}:${sourceType}:${sourceId}`,
    });
    setCareTimelineEvents(current => current.filter(item => !(item.aquariumId === aquariumId && item.sourceType === sourceType && item.sourceId === sourceId)));
    setCareTimelineRevision(value => value + 1);
  };

  const openAquariumSpeciesDetail = (fish: Fish, aqFish: AquariumFish, sourceId?: string) => {
    speciesDetailNavigationContextRef.current = captureContext(sourceId);
    setSelectedWishlistFish(null);
    setSelectedAqFish({ fish, aqFish });
  };

  const openWishlistSpeciesDetail = (fish: Fish, sourceId?: string) => {
    speciesDetailNavigationContextRef.current = captureContext(sourceId);
    setSelectedAqFish(null);
    setSelectedWishlistFish(fish);
  };

  const closeAquariumSpeciesDetail = (restoreReturnContext = true) => {
    setSelectedAqFish(null);
    setSelectedWishlistFish(null);
    const context = speciesDetailNavigationContextRef.current;
    speciesDetailNavigationContextRef.current = null;
    if (restoreReturnContext && context) void restoreContext(context);
  };
  const [deceasedRecords, setDeceasedRecords] = useState<DeceasedRecord[]>([]);
  const [, setTankActionMessageRaw] = useState<string>('');
  const setTankActionMessage = useCallback((msg: string) => {
    setTankActionMessageRaw(msg);
    if (!msg) return;
    const isErr = /无法|不能|失败|不建议|请先|低于|cannot|not recommended|please select/i.test(msg);
    showToast(msg, isErr ? 'error' : 'success');
  }, [showToast]);
  const [fedToday, setFedToday] = useState(false);
  const [priorityTaskStatus, setPriorityTaskStatus] = useState<Record<string, RiskReminderStatusCode>>({});
  const [isCarePlanExpanded, setIsCarePlanExpanded] = useState(false);
  const [isRiskReminderOpen, setIsRiskReminderOpen] = useState(false);
  const [isObservationOpen, setIsObservationOpen] = useState(false);
  const [isCohabitationObservationContext, setIsCohabitationObservationContext] = useState(false);
  const [observationChecks, setObservationChecks] = useState<ObservationOptionValue[]>([]);
  const [feedingRecords, setFeedingRecords] = useState<LocalEventRecord[]>([]);
  const [observationRecords, setObservationRecords] = useState<LocalEventRecord[]>([]);
  const [isLocalDataOpen, setIsLocalDataOpen] = useState(false);
  const [localDataText, setLocalDataText] = useState('');
  const [localDataMessage, setLocalDataMessage] = useState('');
  const [localWeather, setLocalWeather] = useState<LocalWeatherOutput | null>(null);
  const [weatherStatus, setWeatherStatus] = useState<'loading' | 'ready' | 'unavailable'>('loading');
  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    const slowConnection = Boolean(connection?.saveData || ['slow-2g', '2g'].includes(connection?.effectiveType || ''));
    if (slowConnection) {
      setRequiresManualThreeLoad(true);
      return;
    }
    let idleId: number | undefined;
    const fallbackTimer = typeof window.requestIdleCallback === 'function'
      ? undefined
      : window.setTimeout(() => setShouldLoadThreeAquarium(true), 900);
    if (typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(() => setShouldLoadThreeAquarium(true), { timeout: 1400 });
    }
    return () => {
      if (idleId !== undefined && typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idleId);
      if (fallbackTimer !== undefined) window.clearTimeout(fallbackTimer);
    };
  }, []);

  useEffect(() => {
    let active = true;
    const loadRepositoryAquariums = async (mode?: 'local' | 'cloud') => {      let attemptedMode: 'local' | 'cloud' | null = mode ?? null;
      setStorageReadStatus('checking');
      try {
        const resolvedMode = mode ?? await resolveRepositoryMode();        attemptedMode = resolvedMode;
        const repository = getAquaGuideRepository(resolvedMode);
        const localState = loadAppStateFromStorage();
        const [repositoryAquariums, repositoryReminders, repositoryEvents] = resolvedMode === 'cloud'
          ? await Promise.all([repository.getAquariums(), repository.getCareReminders(), repository.getCareEvents()])
          : [localState.aquariums, await repository.getCareReminders(), await repository.getCareEvents()];
        const dailyRecords = resolvedMode === 'cloud'
          ? projectCareEventsToDailyRecords(repositoryEvents)
          : { feedingRecords: localState.feedingRecords, observationRecords: localState.observationRecords };
        const repositoryDiagnosisRecords = (await Promise.all(
          repositoryAquariums.map(aquarium => repository.getDiagnosisRecords(aquarium.id, 100)),
        )).flat().sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        if (!active) return;
        if (resolvedMode === 'cloud') patchLocalAppState({ cloudMigrationConfirmed: true });
        const normalized = normalizeAquariumPlants(repositoryAquariums);
        setAquariums(normalized);        setStorageReadStatus(resolvedMode);
        setCareRemindersState(repositoryReminders);
        setCareTimelineEvents(repositoryEvents);
        setDiagnosisRecords(repositoryDiagnosisRecords);
        setFeedingRecords(dailyRecords.feedingRecords);
        setObservationRecords(dailyRecords.observationRecords);
        const preferredId = localState.currentAquariumId || '';
        setActiveId(current => {
          if (current && normalized.some(item => item.id === current)) return current;
          if (preferredId && normalized.some(item => item.id === preferredId)) return preferredId;
          return normalized[0]?.id || '';
        });
      } catch {
        if (active) {
          setStorageReadStatus('error');
          showToast(attemptedMode === 'local'
            ? (isEn ? 'Local aquarium data could not be loaded.' : '本机鱼缸暂时无法读取。')
            : attemptedMode === 'cloud'
              ? (isEn ? 'Cloud aquarium data could not be loaded.' : '云端鱼缸暂时无法读取。')
              : (isEn ? 'Aquarium storage location could not be verified.' : '无法确认鱼缸存储位置。'), 'error');
        }
      }    };
    void loadRepositoryAquariums();
    const unsubscribe = subscribeToRepositoryMode(mode => void loadRepositoryAquariums(mode));
    return () => { active = false; unsubscribe(); };
  }, [isEn, showToast]);

  useEffect(() => {
    const appState = loadAppStateFromStorage();
    setWishlistFishIds(loadWishlistFishIds());
    setDeceasedRecords(Array.isArray(appState.deceasedRecords) ? appState.deceasedRecords as DeceasedRecord[] : []);
    setPriorityTaskStatus(normalizeRiskReminderState(appState.riskReminderState));
  }, []);

  useEffect(() => subscribeToCareActivity(() => {
    void resolveRepositoryMode()
      .then(mode => {
        if (mode === 'local') setCareRemindersState(getCareReminders());
      })
      .catch(error => showToast((isEn ? 'Care plans could not be refreshed.' : '养护计划暂时无法刷新。'), 'error'));
  }), [isEn, showToast]);

  useEffect(() => {
    let isMounted = true;
    if (isInteractivePreviewActive()) {
      setLocalWeather(null);
      setWeatherStatus('unavailable');
      return () => { isMounted = false; };
    }
    setWeatherStatus('loading');

    weatherService.getLocalWeather({ timeoutMs: 8000 }).then((weather) => {
      if (!isMounted) return;
      setLocalWeather(weather);
      setWeatherStatus(weather.ok ? 'ready' : 'unavailable');
    });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isSettingsOpen) {
      setActiveSettingsPanel(null);
    }
  }, [isSettingsOpen]);

  useEffect(() => {
    if (!diagnosisFullText) {
      setDiagnosisText('');
      return;
    }

    setDiagnosisText('');
    let index = 0;
    const timer = window.setInterval(() => {
      index += 2;
      setDiagnosisText(diagnosisFullText.slice(0, index));
      if (index >= diagnosisFullText.length) {
        window.clearInterval(timer);
        setIsDiagnosing(false);
      }
    }, 18);

    return () => window.clearInterval(timer);
  }, [diagnosisFullText]);

  const syncWishlistFishIds = (next: Set<string>) => {
    setWishlistFishIds(next);
    setSpeciesFavoriteIds(next);
  };

  useEffect(() => {
    const refreshWishlist = () => setWishlistFishIds(loadWishlistFishIds());
    window.addEventListener('focus', refreshWishlist);
    const unsubscribe = subscribeToFavorites(refreshWishlist);
    return () => {
      window.removeEventListener('focus', refreshWishlist);
      unsubscribe();
    };
  }, []);

  const toggleWishlist = (id: string) => {
    const next = new Set(wishlistFishIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    syncWishlistFishIds(next);
  };

  useEffect(() => {
    let active = true;
    const migrateLegacyAquarium = async () => {
      const mode = await resolveRepositoryMode();
      if (!active || mode === 'cloud') return;
      const appState = loadAppStateFromStorage();
      if (appState.aquariums.length > 0) return;
      const oldSaved = localStorage.getItem('myAquarium');
      const oldAquarium = safeJsonParse<Partial<Aquarium> | null>(oldSaved, null);
      if (!oldAquarium) return;
      const initialAquariums = normalizeAquariumPlants([oldAquarium]);
      setAquariums(initialAquariums);
      setActiveId(initialAquariums[0]?.id || '');
      saveAppStateToStorage({ ...appState, aquariums: initialAquariums, currentAquariumId: initialAquariums[0].id });
    };
    void migrateLegacyAquarium().catch(() => {});
    return () => { active = false; };
  }, []);

  const saveAquariums = (newAquariums: Aquarium[]) => {
    const saved = persistAquariums(newAquariums, activeId || newAquariums[0]?.id || '');
    setAquariums(saved.aquariums);
  };

  const saveLivestockBatches = async (recordId: string, nextRecord: AquariumFish | null) => {
    const active = aquariums.find(aquarium => aquarium.id === activeId);
    if (!active) throw new Error(isEn ? 'No active aquarium was found.' : '没有找到当前鱼缸。');
    const previousRecord = active.fishes.find(record => record.id === recordId);
    const nextAquarium = {
      ...active,
      fishes: nextRecord
        ? active.fishes.map(record => record.id === recordId ? nextRecord : record)
        : active.fishes.filter(record => record.id !== recordId),
    };
    const repository = await getCurrentAquaGuideRepository();
    const savedAquarium = await repository.saveAquarium(nextAquarium);
    setAquariums(current => current.map(aquarium => aquarium.id === activeId ? savedAquarium : aquarium));
    if (nextRecord) {
      const latestStateUpdate = nextRecord.batches?.map(batch => batch.stateUpdatedAt).sort().at(-1) || new Date().toISOString();
      await persistCareTimelineEvent({
        aquariumId: active.id,
        eventType: 'life_stage_updated',
        title: '调整缸内物种体态',
        label: '已保存数量与体态变化',
        payload: { speciesRecordId: recordId, speciesId: nextRecord.fishId },
        occurredAt: new Date().toISOString(),
        sourceType: 'livestock_state',
        sourceId: `${recordId}:${latestStateUpdate}`,
        isInferred: false,
      });
    } else if (previousRecord) {
      await persistCareTimelineEvent({
        aquariumId: active.id,
        eventType: 'species_removed',
        title: '移出缸内物种',
        label: `${previousRecord.quantity} 只/条`,
        payload: { aquariumFishId: recordId, speciesId: previousRecord.fishId, quantity: previousRecord.quantity },
        occurredAt: new Date().toISOString(),
        sourceType: 'livestock_removal',
        sourceId: `record:${recordId}:${previousRecord.entryDate}:removed`,
        isInferred: false,
      });
    }
    showToast(nextRecord
      ? (isEn ? 'Livestock group states updated' : '体态与数量已更新')
      : (isEn ? 'Species removed from this tank' : '该物种已移出鱼缸'));
  };

  const removeLivestockQuantity = async (input: { aquariumFishId: string; batchId: string; quantity: number; operationId: string }) => {
    const active = aquariums.find(aquarium => aquarium.id === activeId);
    if (!active) throw new Error('没有找到当前鱼缸。');
    const previousRecord = active.fishes.find(record => record.id === input.aquariumFishId);
    const repository = await getCurrentAquaGuideRepository();
    const savedAquarium = await repository.removeLivestock({
      aquariumId: active.id,
      aquariumFishId: input.aquariumFishId,
      batchId: input.batchId,
      quantity: input.quantity,
      operationId: input.operationId,
    });
    setAquariums(current => current.map(aquarium => aquarium.id === active.id ? savedAquarium : aquarium));
    await persistCareTimelineEvent({
      aquariumId: active.id,
      eventType: 'species_removed',
      title: '移出缸内生物',
      label: `${input.quantity} 只/条`,
      payload: {
        aquariumFishId: input.aquariumFishId,
        ...(previousRecord?.fishId ? { speciesId: previousRecord.fishId } : {}),
        quantity: input.quantity,
      },
      occurredAt: new Date().toISOString(),
      sourceType: 'livestock_removal',
      sourceId: input.operationId,
      isInferred: false,
    });
    showToast(isEn ? `Removed ${input.quantity} livestock from aquarium log` : `已从鱼缸记录中移出 ${input.quantity} 只/条`);
  };
  const [isCreatingAquarium, setIsCreatingAquarium] = useState(false);
  const handleAddAquarium = async () => {
    if (isCreatingAquarium) return null;
    setIsCreatingAquarium(true);
    const draft = createAquariumDraft(`我的鱼缸 ${aquariums.length + 1}`);
    if (!createAquariumOperationIdRef.current) {
      createAquariumOperationIdRef.current = `aquarium-create:${crypto.randomUUID()}`;
    }
    try {
      const repository = await getCurrentAquaGuideRepository();
      const created = await repository.createAquarium({
        name: draft.name,
        startedAt: draft.startedAt!,
        startedAtSource: 'created',
        operationId: createAquariumOperationIdRef.current,
      });
      createAquariumOperationIdRef.current = '';
      setAquariums(current => [...current.filter(item => item.id !== created.id), created]);
      setActiveId(created.id);
      showToast(Boolean(i18n.language?.startsWith('en')) ? `Created new aquarium "${created.name}"` : `已新建“${created.name}”`);
      return created;
    } catch (error) {
      showToast((isEn ? 'Could not create the aquarium.' : '鱼缸没有创建成功。'), 'error');
      return null;
    } finally {
      setIsCreatingAquarium(false);
    }
  };

  const handleRenameAquarium = async (aquariumId: string, rawName: string) => {
    const trimmed = rawName.trim();
    if (!trimmed || isRenamingTank) {
      setRenamingTankId(null);
      return;
    }
    const target = aquariums.find((aq) => aq.id === aquariumId);
    if (!target || target.name === trimmed) {
      setRenamingTankId(null);
      return;
    }
    setIsRenamingTank(true);
    try {
      const repository = await getCurrentAquaGuideRepository();
      const saved = await repository.saveAquarium({ ...target, name: trimmed });
      setAquariums((current) => current.map((aq) => (aq.id === saved.id ? saved : aq)));
      setRenamingTankId(null);
      showToast(isEn ? `Renamed to "${trimmed}"` : `已改名为「${trimmed}」`);
    } catch {
      showToast(isEn ? 'Failed to rename aquarium.' : '鱼缸改名失败，请重试。', 'error');
    } finally {
      setIsRenamingTank(false);
    }
  };

  const openTankArchive = () => {
    setIsTankArchiveExpanded(true);
  };

  const handleCompleteReminder = async (reminder: CareReminderRecord) => {
    try {
      const repository = await getCurrentAquaGuideRepository();
      const result = await completeCareReminderWithHistory({
        repository,
        reminder,
        fallbackAquariumId: activeId,
      });
      if (result.historyEvent) {
        setCareTimelineEvents(current => [result.historyEvent!, ...current.filter(item => item.id !== result.historyEvent!.id)]);
        setCareTimelineRevision(value => value + 1);
      }
      setCareRemindersState(await repository.getCareReminders());
      showToast(result.completed.repeatEnabled
        ? (Boolean(i18n.language?.startsWith('en')) ? `Completed. Next task is in ${result.completed.repeatIntervalDays} days.` : `已完成，下一次将在 ${result.completed.repeatIntervalDays} 天后提醒。`)
        : (Boolean(i18n.language?.startsWith('en')) ? 'Care plan task marked completed' : '养护计划已完成'));
    } catch (error) {
      showToast((Boolean(i18n.language?.startsWith('en')) ? 'Failed to update care plan.' : '养护计划没有更新成功。'), 'error');
    }
  };

  const handleCreateRecurrence = async (type: 'feeding' | 'water_change' | 'general', days: number) => {
    const labels = {
      feeding: '喂食计划',
      water_change: '换水计划',
      general: '通用养护计划',
    };
    const scheduled = new Date();
    scheduled.setDate(scheduled.getDate() + days);
    try {
      const repository = await getCurrentAquaGuideRepository();
      const reminder = await repository.updateCareReminder({ action: 'upsert', record: {
        sourceTopicId: `routine-${type}`,
        title: labels[type],
        type,
        scheduledFor: scheduled.toISOString(),
        aquariumId: activeId,
        label: `${days} 天循环`,
        seriesId: typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `series-${Date.now()}`,
        repeatEnabled: true,
        repeatIntervalDays: days,
      } });
      if (!reminder) throw new Error(isEn ? 'The recurring care plan was not saved.' : '循环养护没有保存成功。');
      setCareRemindersState(await repository.getCareReminders());
      showToast(isEn
        ? `${getCareReminderTitlePresentation(reminder, true)} repeats every ${days} days.`
        : `已设置“${reminder.title}”每 ${days} 天循环。`);
    } catch (error) {
      showToast((isEn ? 'Could not save recurring care.' : '循环养护没有保存成功。'), 'error');
    }
  };

  const handleChangeRecurrence = async (reminder: CareReminderRecord, enabled: boolean, days?: number) => {
    try {
      const repository = await getCurrentAquaGuideRepository();
      await repository.updateCareReminder({ action: 'recurrence', id: reminder.id, repeatEnabled: enabled, repeatIntervalDays: days });
      setCareRemindersState(await repository.getCareReminders());
      showToast(enabled ? (isEn ? 'Recurring care updated.' : '循环养护已更新。') : (isEn ? 'Recurring care turned off.' : '已关闭循环，历史记录仍会保留。'));
    } catch (error) {
      showToast((isEn ? 'Could not update recurring care.' : '循环养护没有更新成功。'), 'error');
    }
  };

  const handleRescheduleReminder = async (reminder: CareReminderRecord, days: number) => {
    const scheduled = new Date();
    scheduled.setDate(scheduled.getDate() + days);
    try {
      const repository = await getCurrentAquaGuideRepository();
      await repository.updateCareReminder({ action: 'reschedule', id: reminder.id, scheduledFor: scheduled.toISOString(), label: `${days} 天后提醒` });
      setCareRemindersState(await repository.getCareReminders());
      setPendingReminderReschedule(null);
      showToast(Boolean(i18n.language?.startsWith('en')) ? `Rescheduled to remind in ${days} days` : `已改为 ${days} 天后提醒`);
    } catch (error) {
      showToast((Boolean(i18n.language?.startsWith('en')) ? 'Failed to reschedule care plan.' : '养护计划没有改期成功。'), 'error');
    }
  };

  const handleDeleteReminder = async () => {
    if (!pendingReminderDelete) return;
    try {
      const repository = await getCurrentAquaGuideRepository();
      await repository.updateCareReminder({ action: 'delete', id: pendingReminderDelete.id });
      setCareRemindersState(await repository.getCareReminders());
      setPendingReminderDelete(null);
      showToast(Boolean(i18n.language?.startsWith('en')) ? 'Care plan task deleted' : '养护计划已删除');
    } catch (error) {
      showToast((Boolean(i18n.language?.startsWith('en')) ? 'Failed to delete care plan.' : '养护计划没有删除成功。'), 'error');
    }
  };

  const requestDeleteAquarium = (id: string) => {
    setPendingDeleteAquariumId(id);
  };

  const confirmDeleteAquarium = async () => {
    if (!pendingDeleteAquariumId || aquariums.length <= 1) return;
    const target = aquariums.find(aquarium => aquarium.id === pendingDeleteAquariumId);
    if (!target) return;
    try {
      const repository = await getCurrentAquaGuideRepository();
      await repository.deleteAquarium(target.id);
      const remaining = await repository.getAquariums();
      setAquariums(remaining);
      if (activeId === target.id) setActiveId(remaining[0]?.id || '');
      try {
        await repository.saveCareEvent({
          aquariumId: target.id,
          eventType: 'aquarium_deleted',
          title: '结束鱼缸记录',
          label: target.name,
          payload: { aquariumName: target.name },
          occurredAt: new Date().toISOString(),
          sourceType: 'aquarium_lifecycle',
          sourceId: `deleted:${target.id}`,
          isInferred: false,
          operationId: `aquarium-delete-history:${target.id}:${Date.now()}`,
        });
      } catch {
        showToast(isEn ? 'Aquarium deleted, but its history marker could not be saved.' : '鱼缸已删除，但结束时间没有写入履历。', 'error');
      }
      setPendingDeleteAquariumId(null);
      showToast(isEn ? 'Aquarium deleted' : '鱼缸已删除');
    } catch {
      showToast(isEn ? 'Aquarium could not be deleted.' : '鱼缸没有删除成功。', 'error');
    }
  };

  const openLocalDataManager = () => {
    setLocalDataText('');
    setLocalDataMessage('');
    setIsLocalDataOpen(true);
  };

  const openAquariumSettings = (panel: typeof activeSettingsPanel = null) => {
    if (!activeAquarium) {
      showToast(Boolean(i18n.language?.startsWith('en')) ? 'Cannot open settings, please select an aquarium first.' : '暂时无法打开设置，请先选择一个鱼缸。', 'error');
      return;
    }
    setSettingsForm(activeAquarium);
    setIsPlantListExpanded(panel === 'plants');
    setIsScapeListExpanded(panel === 'substrate');
    setActiveSettingsPanel(panel);
    setIsSettingsOpen(true);
  };

  const handleSaveAquariumSettings = async () => {
    if (!activeAquarium || isSettingsSaving) return;
    const phText = settingsForm.ph?.trim() || '';
    const hardnessText = settingsForm.hardnessDgh?.trim() || '';
    const phValue = phText === '' ? null : Number(phText);
    const hardnessValue = hardnessText === '' ? null : Number(hardnessText);
    if (phValue != null && (!Number.isFinite(phValue) || phValue < 0 || phValue > 14)) {
      showToast(isEn ? 'pH must be between 0 and 14.' : 'pH 需要填写 0–14 之间的数值。', 'error');
      return;
    }
    if (hardnessValue != null && (!Number.isFinite(hardnessValue) || hardnessValue < 0 || hardnessValue > 100)) {
      showToast(isEn ? 'Enter a measured water hardness value between 0–100 dGH, or leave it blank.' : '水的软硬程度（GH）仅填写实测值（0–100 dGH），不测可留空。', 'error');
      return;
    }

    const nextAquarium: Aquarium = {
      ...activeAquarium,
      ...settingsForm,
      ph: phText || undefined,
      hardnessDgh: hardnessText || undefined,
    };
    setIsSettingsSaving(true);
    try {
      const repository = await getCurrentAquaGuideRepository();
      const savedAquarium = await repository.saveAquarium(nextAquarium);
      setAquariums(current => current.map(aquarium => aquarium.id === activeId ? savedAquarium : aquarium));
      // Only the exact target tank save is on the critical path.
      // Timeline bookkeeping must not keep the editor stuck after a valid
      // save; it remains separately attempted and reports failures.
      void persistCareTimelineEvent({
        aquariumId: savedAquarium.id,
        eventType: 'settings_updated',
        title: '更新鱼缸设置',
        label: '已保存环境与设备配置',
        payload: {
          ph: phValue,
          hardnessDgh: hardnessValue,
        },
        occurredAt: new Date().toISOString(),
        sourceType: 'aquarium_settings',
        sourceId: `${savedAquarium.id}:${Date.now()}`,
        isInferred: false,
      }).catch(() => {
        showToast(isEn ? 'Settings saved, but the care timeline did not update.' : '鱼缸设置已保存，但养护时间线更新失败。', 'error');
      });
      markAquariumConfigured();
      setIsSettingsOpen(false);
      showToast(isEn ? 'Aquarium settings saved.' : '鱼缸设置已保存。');
      // Return only after the exact selected tank has been persisted.
      // Resuming a comparison never implies or triggers permission to add fish.
      const returnTo = getCompatibilityReturnAfterTankSettings(
        new URLSearchParams(routeLocation.search).get('returnTo'), savedAquarium.id);
      if (returnTo) routeNavigate(returnTo, { replace: true });
    } catch (error) {
      showToast(isEn ? 'Aquarium settings could not be saved. Try again.' : '鱼缸设置没有保存成功，请重试。', 'error');
    } finally {
      setIsSettingsSaving(false);
    }
  };

  const handleSaveParametersFromTrend = async (params: { targetTemperature?: string; ph?: string; hardnessDgh?: string }) => {
    if (!activeAquarium) return;
    const nextAquarium: Aquarium = {
      ...activeAquarium,
      ...params,
    };
    try {
      const repository = await getCurrentAquaGuideRepository();
      const saved = await repository.saveAquarium(nextAquarium);
      setAquariums(curr => curr.map(a => a.id === activeId ? saved : a));
      setSettingsForm(prev => ({
        ...prev,
        ...params,
      }));
      try {
        await persistCareTimelineEvent({
          aquariumId: activeAquarium.id,
          eventType: 'settings_updated',
          title: '更新实测水质指标',
          label: `已记录${params.targetTemperature ? ` 水温 ${params.targetTemperature}°C` : ''}${params.ph ? ` pH ${params.ph}` : ''}${params.hardnessDgh ? ` 水的软硬 ${params.hardnessDgh} dGH` : ''}`,
          payload: {
            ph: params.ph ? Number(params.ph) : null,
            hardnessDgh: params.hardnessDgh ? Number(params.hardnessDgh) : null,
          },
          occurredAt: new Date().toISOString(),
          sourceType: 'aquarium_settings',
          sourceId: `${activeAquarium.id}:${Date.now()}`,
          isInferred: false,
        });
      } catch {
        // non-blocking
      }
      showToast(isEn ? 'Water parameters updated' : '实测水质参数已更新并录入基线', 'success');
    } catch (e) {
      showToast(isEn ? 'Failed to update parameters' : '更新水质参数失败，请重试', 'error');
    }
  };

  const openSettingsPanel = (panel: NonNullable<typeof activeSettingsPanel>) => {
    const nextPanel = activeSettingsPanel === panel ? null : panel;
    setActiveSettingsPanel(nextPanel);
    if (panel === 'plants') setIsPlantListExpanded(true);
    if (panel === 'substrate') setIsScapeListExpanded(true);
    if (!nextPanel) return;
    window.setTimeout(() => {
      const body = settingsBodyRef.current;
      const target = settingPanelRefs.current[panel];
      if (!body || !target) return;
      // offsetTop may refer to a different offset parent. Use coordinates
      // relative to this scroll container so the target stays clickable.
      const relativeTop = target.getBoundingClientRect().top - body.getBoundingClientRect().top;
      body.scrollTo({ top: Math.max(0, body.scrollTop + relativeTop - 12), behavior: 'instant' });
    }, 80);
  };

  useEffect(() => {
    if (!isSettingsOpen || !activeSettingsPanel) return;
    window.setTimeout(() => {
      const body = settingsBodyRef.current;
      const target = settingPanelRefs.current[activeSettingsPanel];
      if (!body || !target) return;
      const relativeTop = target.getBoundingClientRect().top - body.getBoundingClientRect().top;
      body.scrollTo({ top: Math.max(0, body.scrollTop + relativeTop - 12), behavior: 'instant' });
    }, 140);
  }, [activeSettingsPanel, isSettingsOpen]);

  const handleImportLocalData = () => {
    try {
      importLocalAppState(localDataText);
      setLocalDataMessage(Boolean(i18n.language?.startsWith('en')) ? 'Import successful, reloading...' : '导入成功，正在重新加载。');
      window.setTimeout(() => window.location.reload(), 300);
    } catch (error) {
      setLocalDataMessage(Boolean(i18n.language?.startsWith('en')) ? 'Import failed. Check the data format and try again.' : '导入失败，请检查数据格式后重试。');
    }
  };

  const clearLocalConfirmRef = useRef<number>(0);
  const handleClearLocalData = () => {
    const now = Date.now();
    if (now - clearLocalConfirmRef.current > 4000) {
      clearLocalConfirmRef.current = now;
      setLocalDataMessage(
        Boolean(i18n.language?.startsWith('en'))
          ? 'Tap "Clear local data" once more within 4 seconds to permanently erase all tanks and logs.'
          : '请在 4 秒内再次点击「清除本地数据」确认清空（操作不可恢复）。',
      );
      return;
    }
    clearLocalConfirmRef.current = 0;
    clearLocalAppState();
    setLocalDataMessage(Boolean(i18n.language?.startsWith('en')) ? 'Local data cleared. Returning to the empty aquarium state...' : '已清除本地数据，正在返回空鱼缸状态。');
    window.setTimeout(() => window.location.reload(), 300);
  };

  const activeAquarium = aquariums.find(a => a.id === activeId);
  const personalizedCare = useMemo(() => {
    if (!activeAquarium || activeAquarium.fishes.length === 0 || !['local','cloud'].includes(storageReadStatus)) return null;
    return derivePersonalizedCarePreview({aquarium:activeAquarium,speciesCatalog:fishData,diagnosisRecords,careEvents:careTimelineEvents,now:new Date()});
  }, [activeAquarium, diagnosisRecords, careTimelineEvents, storageReadStatus]);
  const tankSmartCare = useMemo(() => {
    if (!activeAquarium || activeAquarium.fishes.length === 0) return null;
    return deriveTankSmartCareOverview(activeAquarium, fishData, new Date());
  }, [activeAquarium]);
  const renderPersonalizedCare = (speciesId?:string) => activeAquarium && personalizedCare && (
    <PersonalizedCarePanel key={activeAquarium.id+':'+(speciesId||'tank')} aquarium={activeAquarium} tasks={personalizedCare.tasks}
      events={careTimelineEvents} isEn={Boolean(isEn)} speciesId={speciesId}
      onSave={persistCareTimelineEvent} onUndo={removeCareTimelineEventBySource}
      onCheck={() => { setSceneTaskDrawer(null); setIsTankArchiveExpanded(false); setObservationChecks([]); setIsCohabitationObservationContext(false); setIsObservationOpen(true); }} />
  );
  const openExistingCohabitationObservation = (aquariumId: string) => {
    const tank = aquariums.find(item => item.id === aquariumId);
    const stockedSpeciesCount = new Set((tank?.fishes || []).map(item => item.fishId)).size;
    if (!tank || stockedSpeciesCount < 2) {
      showToast(isEn
        ? 'Record at least two actual stocked species in this tank before logging cohabitation.'
        : '请先在这个鱼缸登记至少两种实际饲养的生物，再记录混养观察。', 'error');
      return;
    }
    // Observation is a statement about existing residents, never candidates.
    setActiveId(tank.id);
    setSceneTaskDrawer(null);
    setObservationChecks([]);
    setIsCohabitationObservationContext(true);
    setIsObservationOpen(true);
  };


  const addFishAssessmentView = useMemo(() => (
    addFishProductAssessment
    || (addFishCompatibilityReview ? buildLocalCompatibilityAssessment(addFishCompatibilityReview.decision) : null)
  ), [addFishCompatibilityReview, addFishProductAssessment]);

  const addFishAssessmentPresentation = useMemo(() => projectCompatibilityAssessmentForLocale({
    model: addFishAssessmentView,
    decision: addFishCompatibilityReview?.decision,
    isEnglish: isEn,
  }), [addFishAssessmentView, addFishCompatibilityReview?.decision, isEn]);

  const addFishSuccessAssessmentPresentation = useMemo(() => {
    const assessment = addFishSuccess?.result.assessment;
    if (!assessment) return null;
    return projectCompatibilityAssessmentForLocale({
      model: buildLocalCompatibilityAssessment(assessment.decision),
      decision: assessment.decision,
      isEnglish: isEn,
    });
  }, [addFishSuccess, isEn]);

  const addFishEvaluationPresentations = useMemo(() => {
    if (!addFishCompatibilityReview) return new Map<string, ReturnType<typeof getCompatibilityPresentationForStatus>>();
    return new Map(addFishCompatibilityReview.evaluations.map(evaluation => {
      const hasConfirmedFacts = evaluation.result.passedRules.length > 0
        || evaluation.result.warningRules.length > 0
        || evaluation.result.blockingRules.length > 0;
      return [evaluation.fish.id, getCompatibilityPresentationForStatus({
        status: evaluation.result.status,
        hasConfirmedFacts,
        confirmedFindings: evaluation.result.passedRules.map(rule => rule.evidence || rule.title),
        cautions: evaluation.result.warningRules.map(rule => rule.evidence || rule.title),
      })] as const;
    }));
  }, [addFishCompatibilityReview]);

  useEffect(() => {
    const params = new URLSearchParams(routeLocation.search);
    const requestedTankId = params.get('tank');
    if (requestedTankId && aquariums.some(aquarium => aquarium.id === requestedTankId) && requestedTankId !== activeId) {
      setActiveId(requestedTankId);
    }
    const action = params.get('action');
    const additionAction = action === 'record-existing' || action === 'plan-species' || action === 'add-species';
    if (!additionAction) {
      handledAddSpeciesRequestRef.current = '';
      return;
    }
    if (!activeAquarium) return;
    const intent: SpeciesAdditionIntent = action === 'record-existing' ? 'record_existing' : 'planned_addition';
    const speciesId = params.get('species') || '';
    const requestKey = `${activeAquarium.id}:${intent}:${speciesId}`;
    if (handledAddSpeciesRequestRef.current === requestKey) return;
    handledAddSpeciesRequestRef.current = requestKey;
    if (!speciesId) {
      openSpeciesAddition(intent);
      routeNavigate('/aquarium', { replace: true });
      return;
    }
    const fish = fishData.find(item => item.id === speciesId);
    if (!fish) {
      showToast(Boolean(i18n.language?.startsWith('en')) ? 'No corresponding species found for this memorial' : '没有找到这条生命纪念对应的物种', 'error');
      routeNavigate('/aquarium', { replace: true });
      return;
    }
    openSpeciesAddition(intent, fish.id);
    showToast(intent === 'record_existing'
      ? (isEn ? `Selected "${fish.name}". Confirm quantity and entry date.` : `已选择“${fish.name}”，请确认数量和入缸日期。`)
      : (isEn ? `Selected "${fish.name}". Review the risk first.` : `已选择“${fish.name}”，请先查看风险。`));
    routeNavigate('/aquarium', { replace: true });
  }, [activeAquarium, activeId, aquariums, routeLocation.search, routeNavigate, showToast]);

  useEffect(() => {
    const params = new URLSearchParams(routeLocation.search);
    if (params.get('action') !== 'observe-existing') {
      handledExistingObservationRouteRef.current = '';
      return;
    }
    const requestedTankId = params.get('tank') || '';
    if (!activeAquarium || (requestedTankId && requestedTankId !== activeAquarium.id)) return;
    const key = activeAquarium.id + ':observe-existing';
    if (handledExistingObservationRouteRef.current === key) return;
    handledExistingObservationRouteRef.current = key;
    openExistingCohabitationObservation(activeAquarium.id);
    // Consume once to avoid re-opening on refresh.
    routeNavigate('/aquarium', { replace: true });
  }, [activeAquarium, routeLocation.search, routeNavigate]);


  useEffect(() => {
    if (!activeAquarium) return;
    const params = new URLSearchParams(routeLocation.search);
    // The asynchronous tank selection must resolve before opening an editor.
    // Never show a different tank's settings for the requested tank.
    const requestedTankId = params.get('tank');
    if (requestedTankId && activeAquarium.id !== requestedTankId) return;
    const routeKey = `${activeAquarium.id}:${routeLocation.search}:${routeLocation.hash}`;
    if (routeLocation.hash === '#local-data') {
      if (handledSettingsRouteRef.current !== routeKey) {
        handledSettingsRouteRef.current = routeKey;
        openLocalDataManager();
      }
      return;
    }
    const settingsPanel = routeLocation.hash.match(/^#settings-(size|parameters|equipment)$/)?.[1];
    if (!settingsPanel) {
      handledSettingsRouteRef.current = '';
      return;
    }
    if (handledSettingsRouteRef.current === routeKey) return;
    handledSettingsRouteRef.current = routeKey;
    openAquariumSettings(settingsPanel as 'size' | 'parameters' | 'equipment');
  }, [activeAquarium?.id, routeLocation.hash, routeLocation.search]);
  const diagnosisAquarium = aquariums.find(a => a.id === (diagnosisAquariumId || activeId)) || activeAquarium;
  const pendingDeleteAquarium = aquariums.find(a => a.id === pendingDeleteAquariumId);

  useEffect(() => {
    if (!activeId) return;
    patchLocalAppState({ currentAquariumId: activeId }, { debounce: false });
  }, [activeId]);

  useEffect(() => {
    if (aquariums.length === 0) return;
    publishAquariumNavigation({ aquariums, currentAquariumId: activeId });
  }, [activeId, aquariums]);

  useEffect(() => {
    if (!activeId) return;
    setDiagnosisAquariumId(prev => prev || activeId);
  }, [activeId]);

  useEffect(() => {
    if (!activeId) return;
    const todayKey = getLocalDayKey(new Date());
    setFedToday(feedingRecords.some(record => {
      if (record.aquariumId !== activeId) return false;
      const d = new Date(record.createdAt);
      return Number.isFinite(d.getTime()) && getLocalDayKey(d) === todayKey;
    }));
  }, [activeId, feedingRecords]);

  type TankRiskItem = {
    group: '容量风险' | '水质参数冲突' | '混养风险' | '信息不足';
    severity: 'info' | 'warning' | 'danger';
    title: string;
    detail: string;
    nextStep: string;
    subjects: Array<{ id: string; name: string; quantity: number }>;
    actionSteps: string[];
    avoidActions: string[];
    primaryAction: 'open_roster' | 'open_settings';
    primaryLabel: string;
  };

  // Historical heuristic risk builder retained temporarily for non-authoritative comparison only.
  // My Aquarium compatibility verdicts and Today Action consume canonical Compatibility below.
  const getLegacyTankRiskItems = (aquarium: Aquarium | undefined): TankRiskItem[] => {
    if (!aquarium || aquarium.fishes.length === 0) return [];
    const risks: TankRiskItem[] = [];
    
    const curFishes = aquarium.fishes.map(aqf => fishData.find(f => f.id === aqf.fishId)).filter(f => f !== undefined) as Fish[];
    const stockedItems = aquarium.fishes
      .map(aqFish => ({ aqFish, fish: fishData.find(f => f.id === aqFish.fishId) }))
      .filter(item => item.fish) as { aqFish: AquariumFish; fish: Fish }[];
    const animalItems = stockedItems.filter(({ fish }) => {
      const lifeType = getLifeType(fish);
      return lifeType !== 'plant' && lifeType !== 'hardscape';
    });

    // 1. Temperament
    const hasAggressive = curFishes.some(f => getCleanSpeciesProfile(f).temperamentKey === 'aggressive');
    const hasPeaceful = curFishes.some(f => getCleanSpeciesProfile(f).temperamentKey === 'peaceful');
    const hasSmall = curFishes.some(f => f.size === 'Small');
    const hasLarge = curFishes.some(f => f.size === 'Large');

    const isEn = i18n.language?.startsWith('en');
    if (hasAggressive && hasPeaceful) {
      const aggressiveItems = animalItems.filter(({ fish }) => getCleanSpeciesProfile(fish).temperamentKey === 'aggressive');
      const aggressiveNames = aggressiveItems.map(({ fish }) => fish.name).slice(0, 3).join(isEn ? ', ' : '、');
      risks.push({
        group: isEn ? '混养风险' : '混养风险', // Keep internal key matching if needed, or map display
        severity: 'danger',
        title: isEn ? 'Aggressive & Peaceful Species Mixed' : '攻击性和温和生物同缸',
        detail: isEn 
          ? `${aggressiveNames || 'Aggressive species'} housed with peaceful small species carries a high risk of nipping, chasing, or predation.`
          : `${aggressiveNames || '攻击性生物'} 与温和小型生物同缸，发生撕咬、追逐或吞食的风险较高。`,
        nextStep: isEn ? 'Prioritize removing aggressive species or setup a separate theme tank.' : '优先移除攻击性生物，或单独规划主题缸。',
        subjects: aggressiveItems.map(({ fish, aqFish }) => ({ id: fish.id, name: fish.name, quantity: aqFish.quantity })),
        actionSteps: ['先暂停继续加鱼，并观察是否正在追咬或堵住食物。', `为 ${aggressiveNames || '攻击性生物'} 准备已循环的独立缸、隔离区或可靠接收人。`, '现实中完成转移后，再在缸内物种中更新移出数量。'],
        avoidActions: ['不要直接放生', '不要为压制攻击行为盲目加药', '不要在未循环的小容器里长期隔离'],
        primaryAction: 'open_roster',
        primaryLabel: '选择需要移出的生物',
      });
    }
    if (hasLarge && hasSmall && !hasAggressive) { // if aggressive already marked, avoid spam
      const largeItems = animalItems.filter(({ fish }) => fish.size === 'Large');
      risks.push({
        group: isEn ? '混养风险' : '混养风险',
        severity: 'danger',
        title: isEn ? 'Extremely Large Size Difference' : '体型差异过大',
        detail: isEn
          ? 'Large and small species co-exist; small fish or shrimp may be chased, outcompeted, or eaten.'
          : '当前同时存在大型和小型生物，小型鱼虾可能被追逐、抢食或吞食。',
        nextStep: isEn ? 'Reduce large fish or build a separate tank for small species.' : '减少大型鱼，或为小型生物单独开缸。',
        subjects: largeItems.map(({ fish, aqFish }) => ({ id: fish.id, name: fish.name, quantity: aqFish.quantity })),
        actionSteps: ['先确认小型鱼虾有没有躲藏、拒食或被追赶。', '为大型鱼或小型生物准备尺寸合适且已循环的接收缸。', '完成转移后更新缸内数量，并连续观察 3 天。'],
        avoidActions: ['不要仅靠增加躲避物维持明显捕食组合', '不要把小型生物临时放进未循环容器', '不要放生'],
        primaryAction: 'open_roster',
        primaryLabel: '调整缸内数量',
      });
    }

    // 2. Water Type. pH is intentionally excluded here: without a measured
    // value, species reference ranges must not create a second blocking rule.
    const waterTypes = new Set(curFishes.map(f => f.category === '海水鱼' ? 'Saltwater' : 'Freshwater'));
    if (waterTypes.size > 1) {
      const waterConflictSubjects = animalItems.map(({ fish, aqFish }) => ({ id: fish.id, name: fish.name, quantity: aqFish.quantity }));
      risks.push({
        group: isEn ? '水质参数冲突' : '水质参数冲突',
        severity: 'danger',
        title: isEn ? 'Water Type Conflict' : '水体类型冲突',
        detail: isEn ? 'Both saltwater and freshwater species are present; water conditions cannot satisfy both.' : '当前同时存在海水与淡水生物，水体类型无法同时满足。',
        nextStep: isEn ? 'Separate saltwater and freshwater species into different tanks.' : '把海水生物和淡水生物分缸管理。',
        subjects: waterConflictSubjects,
        actionSteps: ['立即停止继续加入生物，不要尝试用同一水体折中。', '按淡水与海水需求准备两个稳定、已循环的环境。', '完成转移后更新缸内记录，再分别观察呼吸和活动状态。'],
        avoidActions: ['不要把盐度快速来回调整', '不要让淡水与海水生物长期共用同一水体', '不要放生'],
        primaryAction: 'open_roster',
        primaryLabel: '选择需要分缸的生物',
      });
    }

    // 4. Tank volume / stocking density
    const tankLiters = getTankVolumeLiters(aquarium);
    if (tankLiters > 0 && animalItems.length > 0) {
      const minRequiredLiters = Math.max(...animalItems.map(({ fish }) => getCleanSpeciesProfile(fish).minTankLiters ?? 30));
      const bioLoadLiters = animalItems.reduce((sum, { aqFish, fish }) => {
        return sum + getBioLoadLiters(fish) * Math.max(aqFish.quantity || 1, 1);
      }, 0);
      const totalQuantity = animalItems.reduce((sum, { aqFish }) => sum + Math.max(aqFish.quantity || 1, 1), 0);
      const loadSources = animalItems
        .map(({ aqFish, fish }) => ({
          id: fish.id,
          name: fish.name,
          load: getBioLoadLiters(fish) * Math.max(aqFish.quantity || 1, 1),
          unitLoad: getBioLoadLiters(fish),
          quantity: Math.max(aqFish.quantity || 1, 1),
        }))
        .sort((a, b) => b.load - a.load);
      const loadSourceLabel = loadSources.slice(0, 3).map(item => `${item.name}×${item.quantity}`).join('、');

      if (tankLiters < minRequiredLiters) {
        risks.push({
          group: '容量风险',
          severity: 'warning',
          title: '空间需求偏紧',
          detail: `鱼缸有效水体约 ${tankLiters}L，小于当前动物最低建议缸容 ${Math.round(minRequiredLiters)}L。`,
          nextStep: '优先减少空间需求最高的生物，或升级缸体。',
          subjects: loadSources.slice(0, 3).map(item => ({ id: item.id, name: item.name, quantity: item.quantity })),
          actionSteps: ['先暂停添加新生物，并确认是否已有追咬、拒食或活动受限。', `优先为 ${loadSources[0]?.name || '空间需求最高的生物'} 准备更大的已循环鱼缸或可靠接收人。`, '转移完成后更新数量，并重新运行混养判断。'],
          avoidActions: ['不要只靠增加过滤解决活动空间不足', '不要长期使用过小隔离盒代替鱼缸', '不要放生'],
          primaryAction: 'open_roster',
          primaryLabel: '查看空间需求最高的生物',
        });
      }
      if (bioLoadLiters > tankLiters) {
        const primarySource = loadSources[0];
        const excessLoad = bioLoadLiters - tankLiters;
        const suggestedRemoval = primarySource
          ? Math.min(primarySource.quantity, Math.max(1, Math.ceil(excessLoad / Math.max(primarySource.unitLoad, 1))))
          : 1;
        risks.push({
          group: '容量风险',
          severity: 'danger',
          title: '动物负载超过当前水体',
          detail: `当前约 ${totalQuantity} 只/条动物，估算动物负载需要约 ${Math.round(bioLoadLiters)}L，当前有效水体 ${tankLiters}L。主要负载来源：${loadSourceLabel || '当前动物记录'}。`,
          nextStep: '先减少数量最多或负载最高的动物，再加强过滤和换水。',
          subjects: loadSources.slice(0, 3).map(item => ({ id: item.id, name: item.name, quantity: item.quantity })),
          actionSteps: [`先停止加鱼和过量喂食，检查是否浮头、浑浊或异味。`, `建议优先为 ${primarySource?.name || '负载最高的生物'} 转移约 ${suggestedRemoval} 只/条，接收环境需已循环。`, '转移后分次换水并观察 3 天，再决定是否继续调整。'],
          avoidActions: ['不要一次性全换水', '不要只增加过滤后继续加鱼', '不要把生物放生'],
          primaryAction: 'open_roster',
          primaryLabel: `调整 ${primarySource?.name || '缸内生物'} 数量`,
        });
      } else if (bioLoadLiters > tankLiters * 0.75) {
        risks.push({
          group: '容量风险',
          severity: 'warning',
          title: '动物负载接近上限',
          detail: `当前约 ${totalQuantity} 只/条动物，估算动物负载需要约 ${Math.round(bioLoadLiters)}L，鱼缸有效水体约 ${tankLiters}L。`,
          nextStep: '暂缓继续加生物，观察氨氮、亚硝酸盐和溶氧。',
          subjects: loadSources.slice(0, 3).map(item => ({ id: item.id, name: item.name, quantity: item.quantity })),
          actionSteps: ['暂停继续添加生物和过量喂食。', '连续 3 天观察浮头、异味、浑浊和食欲。', '若出现异常，先执行增氧和分次换水，再考虑转移高负载生物。'],
          avoidActions: ['不要因暂时正常就继续加鱼', '不要一次性清洗全部滤材', '不要盲目加药'],
          primaryAction: 'open_roster',
          primaryLabel: '查看当前负载来源',
        });
      }
    }

    const severityRank = { danger: 0, warning: 1, info: 2 } as const;
    return risks.sort((a, b) => severityRank[a.severity] - severityRank[b.severity]);
  };

  const canonicalTankCompatibility = deriveAquariumCanonicalCompatibilityRisks({
    aquarium: activeAquarium,
    speciesCatalog: fishData,
    diagnosisRecords,
  });
  const tankRiskItems = canonicalTankCompatibility.risks;
  const conflicts = tankRiskItems.filter(item => item.severity !== 'info').map(item => `${item.title}：${item.detail}`);
  const focusInlineTankRisks = () => {
    window.requestAnimationFrame(() => {
      const el = document.getElementById('aquarium-inline-risks');
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  };
  const [splitTankTarget, setSplitTankTarget] = useState<{ open: boolean; speciesId: string | null }>({
    open: false,
    speciesId: null,
  });
  const [livestockQuickSheet, setLivestockQuickSheet] = useState<{
    open: boolean;
    speciesId: string | null;
    mode: LivestockQuickSheetMode;
  }>({
    open: false,
    speciesId: null,
    mode: 'change',
  });

  const resolveFishCareStatus = (
    rows: AquariumFish[],
    isNewResident: boolean,
  ): AquariumFishCareStatus => {
    const explicit = rows.find((r) => r.careStatus)?.careStatus;
    if (explicit) return explicit;
    if (rows.some((r) => r.acclimationWatch) && isNewResident) return 'acclimation';
    return 'healthy';
  };

  const handleQuickSetCareStatus = async (speciesId: string, status: AquariumFishCareStatus) => {
    if (!activeAquarium) return;
    const todayIso = format(new Date(), 'yyyy-MM-dd');
    const nextAquarium: Aquarium = {
      ...activeAquarium,
      fishes: activeAquarium.fishes.map((row) =>
        row.fishId === speciesId
          ? {
              ...row,
              careStatus: status,
              acclimationWatch: status === 'acclimation' ? true : (status === 'healthy' ? false : row.acclimationWatch),
              ...(status === 'acclimation' ? { entryDate: todayIso } : {}),
            }
          : row
      ),
    };
    saveAquariums(aquariums.map((aq) => (aq.id === activeAquarium.id ? nextAquarium : aq)));
    void getCurrentAquaGuideRepository()
      .then((repo) => repo.saveAquarium(nextAquarium))
      .catch(() => {});
    const meta = CARE_STATUS_META[status];
    const species = fishData.find((f) => f.id === speciesId);
    const labelName = species ? getSpeciesNameLocalized(species, isEn) : speciesId;
    void persistCareTimelineEvent({
      aquariumId: activeAquarium.id,
      eventType: 'observation',
      title: isEn ? `Status: ${labelName}` : `状态标记：${labelName}`,
      label: isEn ? meta.en : meta.zh,
      payload: {
        outcome: 'care_status_updated',
        speciesId,
        careStatus: status,
      },
      occurredAt: new Date().toISOString(),
      sourceType: PERSONALIZED_FEEDBACK_SOURCE,
      sourceId: crypto.randomUUID(),
      isInferred: false,
    }).catch(() => {});
    showToast(isEn ? `${labelName} marked ${meta.en}` : `已将「${labelName}」标记为${meta.zh}`);
  };

  const handleQuickAddOne = async (speciesId: string) => {
    if (!activeAquarium) return;
    const idx = activeAquarium.fishes.findIndex((r) => r.fishId === speciesId);
    if (idx < 0) return;
    const targetRow = activeAquarium.fishes[idx];
    const updatedRow: AquariumFish = {
      ...targetRow,
      quantity: (targetRow.quantity || 1) + 1,
      entryDate: targetRow.entryDate || format(new Date(), 'yyyy-MM-dd'),
    };
    const nextFishes = activeAquarium.fishes.map((row, i) => (i === idx ? updatedRow : row));
    const nextAquarium: Aquarium = { ...activeAquarium, fishes: nextFishes };
    saveAquariums(aquariums.map((aq) => (aq.id === activeAquarium.id ? nextAquarium : aq)));
    void getCurrentAquaGuideRepository()
      .then((repo) => repo.saveAquarium(nextAquarium))
      .catch(() => {});
    const species = fishData.find((f) => f.id === speciesId);
    const labelName = species ? getSpeciesNameLocalized(species, isEn) : speciesId;
    void persistCareTimelineEvent({
      aquariumId: activeAquarium.id,
      eventType: 'observation',
      title: isEn ? `Added 1 ${labelName}` : `补入生物：${labelName}`,
      label: '+1',
      payload: {
        outcome: 'quick_add_one',
        speciesId,
      },
      occurredAt: new Date().toISOString(),
      sourceType: PERSONALIZED_FEEDBACK_SOURCE,
      sourceId: crypto.randomUUID(),
      isInferred: false,
    }).catch(() => {});
    showToast(isEn ? `Added 1 ${labelName}` : `已补入 1 尾「${labelName}」`);
  };

  const handleQuickRecordDeath = async (
    speciesId: string,
    input: { count: number; causeCodes: MemorialCauseCode[]; reason?: string },
  ) => {
    if (!activeAquarium) return;
    const repo = await getCurrentAquaGuideRepository();
    const todayIso = format(new Date(), 'yyyy-MM-dd');
    let latestTank = activeAquarium;
    for (let i = 0; i < input.count; i += 1) {
      const targetRow = latestTank.fishes.find((r) => r.fishId === speciesId && (r.quantity || 0) > 0);
      if (!targetRow) {
        throw new Error(isEn ? 'Remaining quantity is insufficient.' : '当前在养数量不足，请刷新后重试。');
      }
      const batches = normalizeSpeciesBatches(targetRow).filter((b) => b.quantity > 0);
      const targetBatch = batches[0];
      if (!targetBatch) {
        throw new Error(isEn ? 'No active batch found for this species.' : '未找到可扣减的批次，请在管理名册中操作。');
      }
      const result = await repo.saveLivestockMemorial({
        aquariumId: activeAquarium.id,
        aquariumFishId: targetRow.id,
        batchId: targetBatch.id,
        speciesCatalogKey: speciesId,
        date: todayIso,
        causeCodes: input.causeCodes.length ? input.causeCodes : undefined,
        reason: input.reason,
        operationId: crypto.randomUUID(),
      });
      latestTank = result.aquarium;
    }
    saveAquariums(aquariums.map((aq) => (aq.id === latestTank.id ? latestTank : aq)));
    const species = fishData.find((f) => f.id === speciesId);
    const labelName = species ? getSpeciesNameLocalized(species, isEn) : speciesId;
    showToast(
      isEn
        ? `Logged ${input.count} ${labelName} to Memorial Book`
        : `已记录「${labelName}」死亡 ${input.count} 尾，并同步写入纪念册`
    );
  };

  const handleQuickAdjustQty = async (speciesId: string, nextQty: number) => {
    if (!activeAquarium) return;
    const safeQty = Math.max(0, Math.round(nextQty));
    let nextFishes: AquariumFish[];
    if (safeQty === 0) {
      nextFishes = activeAquarium.fishes.filter((r) => r.fishId !== speciesId);
    } else {
      const currentRows = activeAquarium.fishes.filter((r) => r.fishId === speciesId);
      const currentTotal = currentRows.reduce((n, r) => n + (r.quantity || 1), 0);
      if (safeQty < currentTotal) {
        let remaining = currentTotal - safeQty;
        nextFishes = [];
        for (const row of activeAquarium.fishes) {
          if (row.fishId !== speciesId || remaining <= 0) {
            nextFishes.push(row);
            continue;
          }
          const rq = row.quantity || 1;
          if (rq <= remaining) {
            remaining -= rq;
          } else {
            nextFishes.push({ ...row, quantity: rq - remaining, batches: undefined });
            remaining = 0;
          }
        }
      } else {
        const diff = safeQty - currentTotal;
        let added = false;
        nextFishes = activeAquarium.fishes.map((row) => {
          if (row.fishId === speciesId && !added) {
            added = true;
            return { ...row, quantity: (row.quantity || 1) + diff, batches: undefined };
          }
          return row;
        });
      }
    }
    const nextAquarium: Aquarium = { ...activeAquarium, fishes: nextFishes };
    saveAquariums(aquariums.map((aq) => (aq.id === activeAquarium.id ? nextAquarium : aq)));
    void getCurrentAquaGuideRepository()
      .then((repo) => repo.saveAquarium(nextAquarium))
      .catch(() => {});
    const species = fishData.find((f) => f.id === speciesId);
    const labelName = species ? getSpeciesNameLocalized(species, isEn) : speciesId;
    showToast(
      safeQty === 0
        ? (isEn ? `Removed ${labelName} (no memorial logged)` : `已移除「${labelName}」（未写入纪念册）`)
        : (isEn ? `Updated ${labelName} count to ×${safeQty}` : `已修正「${labelName}」数量为 ×${safeQty}`)
    );
  };

  const deductSpeciesFromAquarium = (tank: Aquarium, speciesId: string, qtyToMove: number) => {
    let remainingToDeduct = qtyToMove;
    const movedTemplate = tank.fishes.find((row) => row.fishId === speciesId);
    const nextFishes: typeof tank.fishes = [];
    for (const row of tank.fishes) {
      if (row.fishId !== speciesId || remainingToDeduct <= 0) {
        nextFishes.push(row);
        continue;
      }
      const rowQty = row.quantity || 1;
      if (rowQty <= remainingToDeduct) {
        remainingToDeduct -= rowQty;
      } else {
        nextFishes.push({ ...row, quantity: rowQty - remainingToDeduct });
        remainingToDeduct = 0;
      }
    }
    return { nextFishes, movedTemplate };
  };

  const handleTransferSpeciesToExistingTank = async ({
    speciesId,
    quantity,
    targetAquariumId,
  }: {
    speciesId: string;
    quantity: number;
    targetAquariumId: string;
  }) => {
    const sourceTank = aquariums.find((aq) => aq.id === activeId);
    const targetTank = aquariums.find((aq) => aq.id === targetAquariumId);
    if (!sourceTank || !targetTank || sourceTank.id === targetTank.id) return;
    try {
      const { nextFishes: sourceFishes, movedTemplate } = deductSpeciesFromAquarium(sourceTank, speciesId, quantity);
      const existingInTarget = targetTank.fishes.find((row) => row.fishId === speciesId);
      const nextTargetFishes = existingInTarget
        ? targetTank.fishes.map((row) =>
            row === existingInTarget ? { ...row, quantity: (row.quantity || 1) + quantity } : row
          )
        : [
            ...targetTank.fishes,
            {
              ...(movedTemplate ?? {}),
              id: crypto.randomUUID(),
              fishId: speciesId,
              quantity,
              entryDate: movedTemplate?.entryDate || format(new Date(), 'yyyy-MM-dd'),
              acclimationWatch: movedTemplate?.acclimationWatch,
            },
          ];

      const nextSource: Aquarium = { ...sourceTank, fishes: sourceFishes };
      const nextTarget: Aquarium = { ...targetTank, fishes: nextTargetFishes };
      const repository = await getCurrentAquaGuideRepository();
      const [savedSource, savedTarget] = await Promise.all([
        repository.saveAquarium(nextSource),
        repository.saveAquarium(nextTarget),
      ]);
      const updatedList = aquariums.map((aq) =>
        aq.id === savedSource.id ? savedSource : aq.id === savedTarget.id ? savedTarget : aq
      );
      saveAquariums(updatedList);
      const fishObj = fishData.find((f) => f.id === speciesId);
      const fishLabel = fishObj ? getSpeciesNameLocalized(fishObj, Boolean(isEn)) : speciesId;
      showToast(
        isEn
          ? `Moved ${quantity} ${fishLabel} to "${savedTarget.name}"`
          : `已将 ${quantity} 尾${fishLabel}分缸至「${savedTarget.name}」`
      );
    } catch {
      showToast(isEn ? 'Failed to move species. Please retry.' : '分缸失败，请稍后重试。', 'error');
    }
  };

  const handleTransferSpeciesToNewTank = async ({
    speciesId,
    quantity,
    newTankName,
  }: {
    speciesId: string;
    quantity: number;
    newTankName: string;
  }) => {
    const sourceTank = aquariums.find((aq) => aq.id === activeId);
    if (!sourceTank) return;
    try {
      const { nextFishes: sourceFishes, movedTemplate } = deductSpeciesFromAquarium(sourceTank, speciesId, quantity);
      const repository = await getCurrentAquaGuideRepository();
      const created = await repository.createAquarium({
        name: newTankName,
        startedAt: format(new Date(), 'yyyy-MM-dd'),
        startedAtSource: 'created',
        operationId: `aquarium-split:${crypto.randomUUID()}`,
      });
      const nextSource: Aquarium = { ...sourceTank, fishes: sourceFishes };
      const nextCreated: Aquarium = {
        ...created,
        targetTemperature: sourceTank.targetTemperature || created.targetTemperature,
        fishes: [
          {
            ...(movedTemplate ?? {}),
            id: crypto.randomUUID(),
            fishId: speciesId,
            quantity,
            entryDate: movedTemplate?.entryDate || format(new Date(), 'yyyy-MM-dd'),
            acclimationWatch: true,
          },
        ],
      };
      const [savedSource, savedCreated] = await Promise.all([
        repository.saveAquarium(nextSource),
        repository.saveAquarium(nextCreated),
      ]);
      const updatedList = [
        ...aquariums.map((aq) => (aq.id === savedSource.id ? savedSource : aq)).filter((aq) => aq.id !== savedCreated.id),
        savedCreated,
      ];
      saveAquariums(updatedList);
      const fishObj = fishData.find((f) => f.id === speciesId);
      const fishLabel = fishObj ? getSpeciesNameLocalized(fishObj, Boolean(isEn)) : speciesId;
      showToast(
        isEn
          ? `Created "${savedCreated.name}" and moved ${quantity} ${fishLabel}`
          : `已新建「${savedCreated.name}」并移入 ${quantity} 尾${fishLabel}`
      );
    } catch {
      showToast(isEn ? 'Could not create new tank for split.' : '新建分缸失败，请稍后重试。', 'error');
    }
  };
  const [isEcoDrawerOpen, setIsEcoDrawerOpen] = useState(false);

  const tankTimelineItems = useMemo(() => {
    if (!activeAquarium) return [];
    return buildAquariumTimeline({
      aquarium: activeAquarium,
      species: fishData,
      diagnosisRecords,
      feedingRecords,
      reminders: careReminders,
      persistedEvents: careTimelineEvents,
    });
  }, [activeAquarium, careReminders, careTimelineEvents, diagnosisRecords, feedingRecords]);
  const [activeTankRiskIndex, setActiveTankRiskIndex] = useState(0);
  const activeTankRisk = tankRiskItems[Math.min(activeTankRiskIndex, Math.max(tankRiskItems.length - 1, 0))];

  const handleRenameSubmit = async () => {
    if (!activeAquarium || !editNameValue.trim()) {
      setIsEditingName(false);
      return;
    }
    const nextName = editNameValue.trim();
    if (nextName === activeAquarium.name) {
      setIsEditingName(false);
      return;
    }
    setIsRenamingName(true);
    try {
      const repository = await getCurrentAquaGuideRepository();
      const savedAquarium = await repository.saveAquarium({ ...activeAquarium, name: nextName });
      setAquariums(current => current.map(aquarium => aquarium.id === activeId ? savedAquarium : aquarium));
      await persistCareTimelineEvent({
        aquariumId: savedAquarium.id,
        eventType: 'settings_updated',
        title: '重命名鱼缸',
        label: `已改为“${savedAquarium.name}”`,
        payload: { aquariumName: savedAquarium.name },
        occurredAt: new Date().toISOString(),
        sourceType: 'aquarium_rename',
        sourceId: `${savedAquarium.id}:${Date.now()}`,
        isInferred: false,
      });
      setIsEditingName(false);
      showToast(`鱼缸已重命名为“${savedAquarium.name}”`);
    } catch (error) {
      showToast('鱼缸名称没有保存成功，请重试。', 'error');
    } finally {
      setIsRenamingName(false);
    }
  };

  const normalizeSelectedAddFishItems = () => selectedAddFishItems
      .filter(item => fishData.some(fish => fish.id === item.fishId))
      .map(item => ({
        ...item,
        quantity: Math.max(1, item.quantity || 1),
        entryDate: item.entryDate || format(new Date(), 'yyyy-MM-dd'),
      }));

  const openSpeciesAddition = (intent: SpeciesAdditionIntent, speciesId?: string) => {
    const selectedFish = speciesId ? fishData.find(item => item.id === speciesId) : undefined;
    setAdditionIntent(intent);
    addFishOperationIdRef.current = `livestock-add:${crypto.randomUUID()}`;
    setAddFishSuccess(null);
    setAddFishDatePicker(null);
    resetAddFishAssessmentState();
    setFishSearchTerm('');
    setAddFishCategory('all');
    setSelectedAddFishItems(selectedFish
      ? [{ fishId: selectedFish.id, quantity: 1, entryDate: format(new Date(), 'yyyy-MM-dd') }]
      : []);
    setIsAddFishOpen(true);
  };

  const buildAddFishCompatibilityReview = (items: SelectedAddFishItem[]) => (
    activeAquarium
      ? reviewSpeciesAdditions({ aquarium: activeAquarium, items, speciesCatalog: fishData })
      : null
  );

  const recordAddedSpeciesBatches = async (before: Aquarium, after: Aquarium) => {
    const previousBatchIds = new Set(before.fishes.flatMap(record => record.batches?.map(batch => batch.id) || [record.id]));
    const operations: Array<Promise<CareTimelineRecord>> = [];
    after.fishes.forEach(record => {
      const speciesName = fishData.find(item => item.id === record.fishId)?.name || '缸内生物';
      (record.batches || []).filter(batch => !previousBatchIds.has(batch.id)).forEach(batch => {
        const todayKey = format(new Date(), 'yyyy-MM-dd');
        const isTodayBatch = !batch.entryDate || batch.entryDate.slice(0, 10) === todayKey;
        operations.push(persistCareTimelineEvent({
          aquariumId: after.id,
          eventType: 'species_added',
          title: `加入${speciesName}`,
          label: `${batch.quantity} 只/条`,
          payload: {
            speciesId: record.fishId,
            quantity: batch.quantity,
            ...(!isTodayBatch && /^\d{4}-\d{2}-\d{2}$/.test(batch.entryDate) ? { dateOnly: true } : {}),
          },
          occurredAt: isTodayBatch ? new Date().toISOString() : batch.entryDate,
          sourceType: 'livestock_batch',
          sourceId: batch.id,
          isInferred: false,
        }));
      });
    });
    await Promise.all(operations);
  };

  const recordSelectedFishItems = async (normalizedItems: SpeciesAdditionItem[], intent: 'record_existing' | 'planned_addition' = 'record_existing') => {
    if (!activeAquarium || normalizedItems.length === 0 || isAddFishSaving) return false;
    setIsAddFishSaving(true);
    if (!addFishOperationIdRef.current) addFishOperationIdRef.current = `livestock-add:${crypto.randomUUID()}`;
    const before = activeAquarium;
    try {
      const repository = await getCurrentAquaGuideRepository();
      // Only an explicit plan confirmation takes the separate planned_addition
      // transport; factual existing livestock always uses record_existing.
      const result: RecordExistingResult = intent === 'planned_addition'
        ? await addPlannedLivestock({
            repository,
            aquarium: before,
            items: normalizedItems,
            speciesCatalog: fishData,
            operationId: addFishOperationIdRef.current,
            confirmedCaution: true,
          }).then(planned => ({
            aquarium: planned.aquarium,
            assessment: {
              ...planned.review,
              warnings: planned.review.decision.warningRules,
              missingInformation: planned.review.decision.missingData,
            },
            policy: planned.review.policy,
            savedItems: planned.savedItems,
            failedItems: planned.failedItems,
          }))
        : await recordExistingLivestock({
            repository,
            aquarium: before,
            items: normalizedItems,
            speciesCatalog: fishData,
            operationId: addFishOperationIdRef.current,
          });
      setAquariums(current => current.map(aquarium => aquarium.id === result.aquarium.id ? result.aquarium : aquarium));
      try {
        await recordAddedSpeciesBatches(before, result.aquarium);
      } catch (error) {
        showToast('入缸时间线没有保存成功。', 'error');
      }
      const successItems = result.savedItems.map(item => {
        const fish = fishData.find(candidate => candidate.id === item.fishId);
        return {
          fishId: item.fishId,
          name: fish?.name || '生物',
          image: fish ? getSpeciesDisplayImage(fish) : '',
          quantity: item.quantity,
          entryDate: item.entryDate || format(new Date(), 'yyyy-MM-dd'),
          lifeStage: item.lifeStage ?? 'unknown',
        };
      });
      resetAddFishAssessmentState();
      setAddFishSuccess({ aquariumName: result.aquarium.name, items: successItems, result });
      if (result.failedItems.length === 0) addFishOperationIdRef.current = '';
      setSelectedAddFishItems(result.failedItems.map(item => ({
        fishId: item.fishId,
        quantity: item.quantity,
        entryDate: item.entryDate || format(new Date(), 'yyyy-MM-dd'),
        lifeStage: item.lifeStage ?? 'unknown',
      })));
      setFishSearchTerm('');
      setAddFishDatePicker(null);
      showToast(result.failedItems.length > 0
        ? (isEn
          ? `Recorded ${result.savedItems.length} item(s); ${result.failedItems.length} item(s) need retry.`
          : `已记录 ${result.savedItems.length} 项，${result.failedItems.length} 项需要重试`)
        : (isEn ? 'Livestock recorded. Risk guidance is ready.' : '已记录缸内生物，并生成风险提示'));
      return true;
    } catch (error) {
      const detail = error instanceof Error ? error.message : '';
      showToast(intent === 'planned_addition'
        ? (detail || (isEn ? 'Planned addition was not saved.' : '规划加入未保存，请先核对混养依据。'))
        : (isEn ? 'Livestock was not recorded.' : '缸内生物没有保存成功。'), 'error');
      return false;
    } finally {
      setIsAddFishSaving(false);
    }
  };

  const handleAddFish = async () => {
    if (!activeAquarium) {
      setTankActionMessage(Boolean(i18n.language?.startsWith('en')) ? 'Please select an aquarium first.' : '请先选择当前鱼缸。');
      return;
    }
    if (selectedAddFishItems.length === 0) return;

    const normalizedItems = normalizeSelectedAddFishItems();
    if (normalizedItems.length === 0) return;

    if (additionIntent === 'record_existing') {
      await recordSelectedFishItems(normalizedItems);
      return;
    }
    const review = buildAddFishCompatibilityReview(normalizedItems);
    if (!review) {
      showToast(isEn ? 'Could not assess this plan.' : '暂时无法判断这个规划，请检查选择后重试。', 'error');
      return;
    }
    setAddFishCompatibilityReview(review);
    setAddFishProductAssessment(buildLocalCompatibilityAssessment(review.decision));

    const assessmentRequestId = addFishAssessmentRequestRef.current + 1;
    addFishAssessmentRequestRef.current = assessmentRequestId;
    setIsAddFishAssessmentLoading(true);
    void loadCompatibilityAssessmentForPlan({
      aquariumId: activeAquarium.id,
      plannedItems: review.items,
      decision: review.decision,
    }).then(assessment => {
      if (addFishAssessmentRequestRef.current !== assessmentRequestId) return;
      setAddFishProductAssessment(assessment);
    }).finally(() => {
      if (addFishAssessmentRequestRef.current === assessmentRequestId) setIsAddFishAssessmentLoading(false);
    });
  };

  const [isCreatingSeparateTank, setIsCreatingSeparateTank] = useState(false);

  const handleSavePlannedToWishlist = () => {
    const items = addFishCompatibilityReview?.items || normalizeSelectedAddFishItems();
    if (items.length === 0) return;
    const next = new Set(wishlistFishIds);
    items.forEach((item: any) => next.add(item.fishId));
    syncWishlistFishIds(next);
    setIsAddFishOpen(false);
    setSelectedAddFishItems([]);
    resetAddFishAssessmentState();
    showToast(
      isEn
        ? 'Saved to Collection · Wishlist.'
        : '已保存到「我的水族册 · 种草图鉴」，可随时去查看。'
    );
  };

  const handleCreateSeparateTankForPlanned = async () => {
    if (isCreatingSeparateTank) return;
    const items = addFishCompatibilityReview?.items || normalizeSelectedAddFishItems();
    if (items.length === 0) return;
    setIsCreatingSeparateTank(true);
    try {
      const firstSpecies = fishData.find((f) => f.id === items[0].fishId);
      const firstSpeciesName = firstSpecies ? getSpeciesNameLocalized(firstSpecies, isEn) : '';
      const tankName = firstSpeciesName
        ? (isEn ? `${firstSpeciesName} Tank` : `${firstSpeciesName}专属缸`)
        : (isEn ? `My Tank ${aquariums.length + 1}` : `我的鱼缸 ${aquariums.length + 1}`);
      const draft = createAquariumDraft(tankName);
      const repository = await getCurrentAquaGuideRepository();
      const created = await repository.createAquarium({
        name: draft.name,
        startedAt: draft.startedAt!,
        startedAtSource: 'created',
        operationId: `aquarium-create-dedicated:${crypto.randomUUID()}`,
      });
      const stocked = await recordExistingLivestock({
        repository,
        aquarium: created,
        items,
        speciesCatalog: fishData,
        operationId: `livestock-add-dedicated:${crypto.randomUUID()}`,
      });
      const finalTank = stocked.aquarium;
      setAquariums((current) => [...current.filter((item) => item.id !== finalTank.id), finalTank]);
      setActiveId(finalTank.id);
      try {
        await recordAddedSpeciesBatches(created, finalTank);
      } catch {
        // Non-blocking timeline sync
      }
      setIsAddFishOpen(false);
      setFishSearchTerm('');
      setSelectedAddFishItems([]);
      resetAddFishAssessmentState();
      showToast(
        isEn
          ? `Created dedicated tank "${finalTank.name}" and added species.`
          : `已新建「${finalTank.name}」并放入所选生物，已自动切换。`
      );
    } catch {
      showToast(
        isEn ? 'Could not create a dedicated tank. Please try again.' : '新建专属鱼缸失败，请重试。',
        'error'
      );
    } finally {
      setIsCreatingSeparateTank(false);
    }
  };

  const handleConfirmAddFishAfterReview = async () => {
    if (!addFishCompatibilityReview) return;
    const addPolicy = addFishCompatibilityReview.policy;
    if (addPolicy === 'block') {
      setTankActionMessage(Boolean(i18n.language?.startsWith('en')) ? 'Current stocking mix is not recommended, please adjust.' : '当前组合不建议加入，请先返回调整。');
      return;
    }
    const missingDirectProof = addFishCompatibilityReview.evaluations.some(evaluation =>
      getCompatibilityDecision(evaluation.result, 'planned_addition').addPolicy === 'complete_information'
    );
    if (addPolicy === 'complete_information' || missingDirectProof) {
      const next = new Set(wishlistFishIds);
      addFishCompatibilityReview.items.forEach(item => next.add(item.fishId));
      syncWishlistFishIds(next);
      setIsAddFishOpen(false);
      resetAddFishAssessmentState();
      setTankActionMessage(Boolean(i18n.language?.startsWith('en')) ? 'Saved to Collection · Wishlist. Revisit anytime.' : '已保存到「我的水族册 · 种草图鉴」，可随时去查看。');
      return;
    }
    await recordSelectedFishItems(addFishCompatibilityReview.items, 'planned_addition');
  };

  const handleRecordExistingFromPlan = async () => {
    const items = addFishCompatibilityReview?.items || normalizeSelectedAddFishItems();
    setAdditionIntent('record_existing');
    await recordSelectedFishItems(items);
  };

  const handleRiskOverrideAdd = async () => {
    if (!addFishCompatibilityReview || !activeAquarium) return;
    const review = addFishCompatibilityReview;
    try {
      recordRiskOverride({
        aquariumId: activeAquarium.id,
        species: review.items.map(item => ({
          fishId: item.fishId,
          name: fishData.find(fish => fish.id === item.fishId)?.name || item.fishId,
          quantity: item.quantity,
        })),
        status: review.status,
        reasons: review.keyRules.map(rule => ({
          code: rule.code,
          title: rule.title,
          evidence: rule.evidence,
          severity: rule.severity,
        })),
        ruleVersion: review.evaluations[0]?.result.metadata.ruleVersion || 'unknown',
      });
    } catch (error) {
      console.warn('AquaGuide risk override audit could not be saved', error);
      setTankActionMessage(Boolean(i18n.language?.startsWith('en'))
        ? 'The high-risk confirmation could not be saved, so nothing was added.'
        : '高风险确认记录未保存成功，本次没有加入鱼缸。');
      return;
    }
    setAdditionIntent('record_existing');
    setIsRiskOverrideConfirmOpen(false);
    await recordSelectedFishItems(review.items);
    setTankActionMessage(Boolean(i18n.language?.startsWith('en'))
      ? 'High-risk stocking was recorded after your explicit confirmation. Keep monitoring the flagged risks.'
      : '已按你的明确确认记录高风险组合；后续请持续关注上方标记的风险。');
  };

  const handleAddCompatibilitySpeciesToTank = async (items: { fishId: string; quantity: number }[]) => {
    if (!activeAquarium) {
      throw new Error(Boolean(i18n.language?.startsWith('en')) ? 'Please select an aquarium first.' : '请先选择当前鱼缸。');
    }

    const entryDate = format(new Date(), 'yyyy-MM-dd');
    const normalizedItems = items
      .filter(item => fishData.some(fish => fish.id === item.fishId))
      .map(item => ({
        fishId: item.fishId,
        quantity: Math.max(1, item.quantity || 1),
        entryDate,
      }));

    if (normalizedItems.length === 0) {
      throw new Error(Boolean(i18n.language?.startsWith('en')) ? 'No species to add to the active aquarium.' : '没有可加入当前鱼缸的生物。');
    }

    const review = reviewSpeciesAdditions({ aquarium: activeAquarium, items: normalizedItems, speciesCatalog: fishData });
    const addPolicy = review?.policy ?? null;
    if (!review || addPolicy === 'block' || addPolicy === 'complete_information') {
      throw new Error(addPolicy === 'complete_information'
        ? (Boolean(i18n.language?.startsWith('en')) ? 'Aqua still needs reviewed pairing evidence; save as a candidate.' : 'Aqua 尚缺已审核配对依据，请先保存备选，不要直接入缸。')
        : addPolicy === 'block'
          ? (Boolean(i18n.language?.startsWith('en')) ? 'Stocking mix is not recommended for this aquarium.' : '当前组合不建议加入鱼缸。')
          : (Boolean(i18n.language?.startsWith('en')) ? 'Could not assess this addition.' : '暂时无法评估这次加入。'));
    }
    if (addPolicy === 'confirm') {
      throw new Error(Boolean(i18n.language?.startsWith('en'))
        ? 'This cautious combination needs explicit confirmation in Plan Fish before stocking.'
        : '谨慎混养须先在「规划想养」里明确确认风险，不能从计算器直接入缸。');
    }
    const operationKey = `${activeAquarium.id}:${normalizedItems
      .map(item => `${item.fishId}:${item.quantity}`)
      .sort()
      .join('|')}`;
    if (compatibilityRecordOperationRef.current.key !== operationKey) {
      compatibilityRecordOperationRef.current = {
        key: operationKey,
        id: `compatibility-add:${crypto.randomUUID()}`,
      };
    }
    const repository = await getCurrentAquaGuideRepository();
    // Calculator additions are proposals, never factual record_existing.
    const result = await addPlannedLivestock({
      repository,
      aquarium: activeAquarium,
      items: normalizedItems,
      speciesCatalog: fishData,
      operationId: compatibilityRecordOperationRef.current.id,
      confirmedCaution: false,
    });
    setAquariums(current => current.map(aquarium => aquarium.id === result.aquarium.id ? result.aquarium : aquarium));
    await recordAddedSpeciesBatches(activeAquarium, result.aquarium);
    if (result.failedItems.length > 0) {
      const failedNames = result.failedItems
        .map(item => fishData.find(fish => fish.id === item.fishId)?.name || item.fishId)
        .join('、');
      throw new Error(Boolean(i18n.language?.startsWith('en'))
        ? `${result.savedItems.length} species were recorded; ${result.failedItems.length} still need retrying.`
        : `已记录 ${result.savedItems.length} 种；${failedNames || `${result.failedItems.length} 种生物`}尚未记录，请重试。`);
    }
    compatibilityRecordOperationRef.current = { key: '', id: '' };
    const addedNames = normalizedItems
      .map(item => fishData.find(fish => fish.id === item.fishId)?.name)
      .filter(Boolean)
      .join('、');
    const message = Boolean(i18n.language?.startsWith('en')) ? `Added ${normalizedItems.length} species to active aquarium${addedNames ? `: ${addedNames}` : ''}.` : `已加入 ${normalizedItems.length} 种生物到当前鱼缸${addedNames ? `：${addedNames}` : ''}。`;
    setTankActionMessage(message);
    return { message };
  };

  const handlePostRecordPrimaryAction = () => {
    const status = addFishSuccess?.result.assessment?.status;
    setIsAddFishOpen(false);
    setAddFishSuccess(null);
    if (status === 'insufficient_data') {
      const hasDimensions = Boolean(activeAquarium?.dimensions?.length && activeAquarium.dimensions.width && activeAquarium.dimensions.height);
      openAquariumSettings(hasDimensions ? 'parameters' : 'size');
      return;
    }
    if (status === 'not_recommended') {
      focusInlineTankRisks();
      return;
    }
    openTankArchive();
  };

  const handleContinueAddFish = () => {
    addFishOperationIdRef.current = `livestock-add:${crypto.randomUUID()}`;
    setAddFishSuccess(null);
    setAddFishDatePicker(null);
    resetAddFishAssessmentState();
  };

  const handleTankWaterChange = async (): Promise<boolean> => {
    if (!activeAquarium || isWaterChangeSaving) return false;
    const now = new Date().toISOString();
    const todayStr = format(new Date(), 'yyyy-MM-dd');
    const history = activeAquarium.waterChangeHistory || [];
    const hasTodayRecord = history.includes(todayStr);
    const newHistory = toggleWaterChangeDate(history, todayStr);
    const nextAquarium = applyWaterChangeHistory(activeAquarium, newHistory);

    setIsWaterChangeSaving(true);
    setWaterChangeError('');
    setWaterChangeFeedback('');
    try {
      saveAquariums(aquariums.map(aquarium => aquarium.id === activeId ? nextAquarium : aquarium));
      try {
        if (hasTodayRecord) {
          await removeCareTimelineEventBySource(activeAquarium.id, 'water_change_day', todayStr);
          await persistCareTimelineEvent({
            aquariumId: activeAquarium.id,
            eventType: 'water_change',
            title: '撤回今日换水记录',
            payload: { reversed: true },
            occurredAt: now,
            sourceType: 'water_change_reversal',
            sourceId: todayStr,
            isInferred: false,
          });
        } else {
          await persistCareTimelineEvent({
            aquariumId: activeAquarium.id,
            eventType: 'water_change',
            title: '记录换水',
            payload: {},
            occurredAt: now,
            sourceType: 'water_change_day',
            sourceId: todayStr,
            isInferred: false,
          });
        }
      } catch {
        showToast(isEn ? 'Water change was saved, but the timeline could not be updated.' : '换水已保存，但养护时间线没有更新成功。', 'error');
      }
      const successMsg = hasTodayRecord
        ? (isEn ? "Recalled today's water change record" : '已撤回今日换水记录')
        : (isEn ? `Logged water change: ${format(new Date(), 'yyyy-MM-dd HH:mm')}` : `已记录今日换水！可在日历查看`);
      setTankActionMessage(successMsg);
      showToast(successMsg, 'success');
      return true;
    } catch {
      const message = isEn ? 'Could not save the water-change record. Try again.' : '换水记录没有保存成功，请重试。';
      setWaterChangeError(message);
      showToast(message, 'error');
      return false;
    } finally {
      setIsWaterChangeSaving(false);
    }
  };

  const handleDailyActionPrimary = () => {
    const task = dailyActionViewModel.task;
    if (task.actionType === 'urgent_recovery') {
      if (todayDailyCheckRecord) {
        setSelectedDiagnosisRecord(todayDailyCheckRecord);
        setDiagnosisMode('history');
        setIsDiagnosisOpen(true);
      } else {
        handleOpenDailyCheck();
      }
      return;
    }
    if (task.actionType === 'compatibility_review') {
      focusInlineTankRisks();
      return;
    }
    if (task.actionType === 'care_plan') {
      const reminder = activeCareReminders.find(item => item.id === task.targetId);
      if (reminder) navigateToRoute(`/care?topic=${encodeURIComponent(reminder.sourceTopicId)}`);
      else showToast(Boolean(i18n.language?.startsWith('en')) ? 'This care task has been updated, please view latest tasks.' : '这条养护计划已经更新，请查看最新任务。', 'error');
      return;
    }
    if (task.actionType === 'water_change') {
      void handleTankWaterChange().catch(error => showToast('换水记录没有保存成功。', 'error'));
      return;
    }
    if (task.actionType === 'daily_check') {
      handleOpenDiagnosis();
      return;
    }
    if (task.actionType === 'life_stage_observation') {
      setIsTankArchiveExpanded(true);
    }
  };

  const handleApplyBuildTemplate = (adaptedPlan: AdaptedBuildPlan) => {
    if (!activeAquarium) return;
    if (!adaptedPlan.canApply) {
      setTankActionMessage(Boolean(i18n.language?.startsWith('en')) ? 'Active aquarium size is smaller than the minimum setup requirement.' : '当前鱼缸低于该方案最低要求，无法直接应用。');
      return;
    }
    const template = adaptedPlan.template;
    const entryDate = format(new Date(), 'yyyy-MM-dd');
    const templateFish = adaptedPlan.appliedSpecies
      .map(item => ({ name: item.name, quantity: item.quantity, fish: item.fish || findStockSpeciesByName(item.name) }))
      .filter((item): item is { name: string; quantity: number; fish: Fish } => Boolean(item.fish));
    setIsBuildPlanOpen(false);
    if (templateFish.length === 0) {
      setTankActionMessage(isEn
        ? `"${template.name}" remains a reference plan. No livestock was recorded.`
        : `「${template.name}」仅作为参考方案，当前没有可进入混养判断的生物。`);
      return;
    }
    setAdditionIntent('planned_addition');
    addFishOperationIdRef.current = `livestock-add:${crypto.randomUUID()}`;
    setAddFishSuccess(null);
    setAddFishDatePicker(null);
    resetAddFishAssessmentState();
    setFishSearchTerm('');
    setAddFishCategory('all');
    setSelectedAddFishItems(templateFish.map(({ fish, quantity }) => ({ fishId: fish.id, quantity, entryDate })));
    setIsAddFishOpen(true);
    setTankActionMessage(isEn
      ? `Reviewing livestock planned in "${template.name}". The environment and livestock have not been written to the aquarium.`
      : `正在评估「${template.name}」里的规划生物；环境和生物都尚未写入真实鱼缸。`);
  };

  const handleToggleWaterChangeDate = (dateStr: string): boolean => {
    if (!activeAquarium || isFutureWaterChangeDate(dateStr)) return false;
    const newHistory = toggleWaterChangeDate(activeAquarium.waterChangeHistory || [], dateStr);
    const nextAquarium = applyWaterChangeHistory(activeAquarium, newHistory);
    saveAquariums(aquariums.map(aquarium => aquarium.id === activeId ? nextAquarium : aquarium));
    return true;
  };

  const getConflicts = (_fishes: AquariumFish[]): string[] => {
    return tankRiskItems.filter(item => item.severity !== 'info').map(item => `${item.title}：${item.detail}`);
  };

  const openSmartRecommendation = (
    mode: RecommendationMode = activeAquarium.fishes.length > 0 ? 'existing_livestock' : 'empty_tank',
    candidateIds: string[] | null = null,
  ) => {
    setSmartRecommendMode(mode);
    setSmartCandidateScopeIds(candidateIds);
    setSmartSimulation(null);
    setSmartAddQuantity(1);
    setIsSmartRecommendOpen(true);
  };

  const openTankBuildCopilot = () => {
    openGlobalAquaAssistant();
  };

  const handleTankCopilotGenerate = async (goalOverride?: string, answerOverride?: Record<string, string>) => {
    const nextGoal = (goalOverride ?? tankCopilotGoal).trim();
    if (!nextGoal) {
      setTankCopilotError('先写一句目标，例如“新手小型淡水缸”。');
      return;
    }

    const nextAnswers = answerOverride ?? (goalOverride ? {} : tankCopilotAnswers);

    setTankCopilotGoal(nextGoal);
    if (goalOverride) setTankCopilotAnswers({});
    setTankCopilotError('');
    setIsTankCopilotLoading(true);
    try {
      const context = buildTankCopilotContext({
        aquarium: activeAquarium,
        userGoal: nextGoal,
        answers: nextAnswers,
        smartRecommendation,
      });
      const result = await generateTankBuildCopilot(context);
      setTankCopilotResult(result);
      setTankCopilotError('');
    } catch {
      setTankCopilotError(isEn ? 'AI Tank Copilot is temporarily unavailable, please try again later.' : 'AI 建缸助手暂时不可用，请稍后重试。');
    } finally {
      setIsTankCopilotLoading(false);
    }
  };

  const handleTankCopilotNextAction = () => {
    if (!tankCopilotResult) {
      void handleTankCopilotGenerate();
      return;
    }

    const nextAction = tankCopilotResult.recommendedActions[0];

    if (nextAction?.type === 'complete_tank_info') {
      const missingInfo = getTankCopilotMissingInfo(activeAquarium);
      const targetPanel = getSettingsPanelForMissingInfo([
        ...missingInfo,
        ...tankCopilotMissingQuestions.map(question => question.prompt),
      ]);
      setIsTankCopilotOpen(false);
      openAquariumSettings(targetPanel);
      return;
    }

    if (nextAction?.type === 'view_safe_candidates') {
      if (tankCopilotAllowedCandidates.length === 0) {
        setTankCopilotResult(null);
        setTankCopilotAnswers({});
        setTankCopilotError('暂时没有合适的候选，请换一个目标或先完善鱼缸信息。');
        return;
      }
      setIsTankCopilotOpen(false);
      openSmartRecommendation(
        activeAquarium.fishes.length > 0 ? 'existing_livestock' : 'empty_tank',
        tankCopilotAllowedCandidates.map(candidate => candidate.speciesId),
      );
      return;
    }

    if (nextAction?.type === 'start_addition_simulation') {
      if (!tankCopilotPrimaryCandidate) {
        setTankCopilotResult(null);
        setTankCopilotAnswers({});
        setTankCopilotError('当前没有能进入模拟添加的安全候选，请重新描述目标。');
        return;
      }
      setIsTankCopilotOpen(false);
      openSmartRecommendation(
        activeAquarium.fishes.length > 0 ? 'existing_livestock' : 'empty_tank',
        tankCopilotAllowedCandidates.map(candidate => candidate.speciesId),
      );
      openSmartSimulation(tankCopilotPrimaryCandidate);
      return;
    }

    setTankCopilotResult(null);
    setTankCopilotAnswers({});
    setTankCopilotError('可以重新描述目标，生成更具体的建缸方案。');
  };

  const openSmartSimulation = (candidate: RecommendationCandidate) => {
    const simulation = recommendationService.simulateSmartAdd({
      candidate,
      quantity: candidate.recommendedQuantity,
      profile: smartRecommendation.profile,
      speciesPool: fishData,
    });
    setSmartSimulation(simulation);
    setSmartAddQuantity(candidate.recommendedQuantity);
    smartSimulationOperationRef.current = { key: '', id: '' };
  };

  const updateSmartSimulationQuantity = (quantity: number) => {
    if (!smartSimulation) return;
    const nextQuantity = Math.max(1, quantity);
    setSmartAddQuantity(nextQuantity);
    smartSimulationOperationRef.current = { key: '', id: '' };
    setSmartSimulation(recommendationService.simulateSmartAdd({
      candidate: smartSimulation.candidate,
      quantity: nextQuantity,
      profile: smartRecommendation.profile,
      speciesPool: fishData,
    }));
  };

  const confirmSmartSimulationAdd = async () => {
    if (isSmartSimulationSaving) return;
    if (!activeAquarium || !smartSimulation) {
      showToast('当前没有可确认的模拟方案。', 'error');
      return;
    }
    const species = fishData.find(item => item.id === smartSimulation.candidate.speciesId);
    if (!species) {
      showToast('候选物种资料不存在，无法加入鱼缸。', 'error');
      return;
    }
    const items = [{ fishId: species.id, quantity: smartAddQuantity, entryDate: format(new Date(), 'yyyy-MM-dd') }];
    const review = reviewSpeciesAdditions({ aquarium: activeAquarium, items, speciesCatalog: fishData });
    const policy = review ? getTankCompatibilityAddPolicy(review.status) : null;
    if (!review || policy === 'block' || policy === 'complete_information') {
      const message = policy === 'complete_information'
        ? '请先补充鱼缸信息，再确认模拟添加。'
        : policy === 'block'
          ? '规则复核后仍不建议加入该物种。'
          : '当前模拟无法写入鱼缸，请重新评估。';
      showToast(message, 'error');
      return;
    }
    // A real simulation is a plan, not a claim that fish are already stocked.
    if (review.evaluations.some(evaluation =>
      getCompatibilityDecision(evaluation.result, 'planned_addition').addPolicy === 'complete_information'
    )) {
      const next = new Set(wishlistFishIds);
      next.add(species.id);
      syncWishlistFishIds(next);
      showToast('仍缺已审核的直接配对证据；已保存到种草清单，未写入缸内活体。', 'success');
      return;
    }
    setIsSmartSimulationSaving(true);
    try {
      const operationKey = `${activeAquarium.id}:${species.id}:${smartAddQuantity}`;
      if (smartSimulationOperationRef.current.key !== operationKey) {
        smartSimulationOperationRef.current = {
          key: operationKey,
          id: `smart-simulation:${crypto.randomUUID()}`,
        };
      }
      const repository = await getCurrentAquaGuideRepository();
      const result = await addPlannedLivestock({
        repository,
        aquarium: activeAquarium,
        items,
        speciesCatalog: fishData,
        operationId: smartSimulationOperationRef.current.id,
        confirmedCaution: true,
      });
      smartSimulationOperationRef.current = { key: '', id: '' };
      setAquariums(current => current.map(aquarium => aquarium.id === result.aquarium.id ? result.aquarium : aquarium));
      try {
        await recordAddedSpeciesBatches(activeAquarium, result.aquarium);
      } catch {
        showToast(Boolean(i18n.language?.startsWith('en'))
          ? 'Livestock was recorded, but the timeline will refresh later.'
          : '生物已经记录；时间线暂未更新，稍后可再查看。', 'error');
      }
    } catch (error) {
      showToast('当前模拟没有记录成功。', 'error');
      return;
    } finally {
      setIsSmartSimulationSaving(false);
    }
    setTankActionMessage(Boolean(i18n.language?.startsWith('en')) ? `Added ${species.name} x${smartAddQuantity}, recommend to observe for 3-7 days.` : `已加入 ${species.name} x${smartAddQuantity}，建议观察 3-7 天。`);
    showToast(Boolean(i18n.language?.startsWith('en')) ? `Added ${species.name} x${smartAddQuantity}` : `已加入 ${species.name} x${smartAddQuantity}`, 'success');
    setSmartSimulation(null);
    setSmartCandidateScopeIds(null);
    setIsSmartRecommendOpen(false);
  };

  const diagnosisIconMap = {
    巡检: <Activity className="h-4 w-4" />,
    换水: <Droplets className="h-4 w-4" />,
    水质异常: <Droplets className="h-4 w-4" />,
    鱼只异常: <AlertTriangle className="h-4 w-4" />,
    新鱼入缸: <Plus className="h-4 w-4" />,
    喂食问题: <Heart className="h-4 w-4" />,
    '怀孕/鱼苗': <Sparkles className="h-4 w-4" />,
    死亡处理: <Skull className="h-4 w-4" />,
    设备异常: <Settings className="h-4 w-4" />,
  };

  const diagnosisIssueTypes = diagnosisProblemTypes.map(type => ({
    ...type,
    ...(isEn ? getDiagnosisProblemPresentation(type.id, true) : {}),
    icon: diagnosisIconMap[type.id] || <Activity className="h-4 w-4" />,
  }));

  const getDiagnosisLivestock = (aquarium: Aquarium | undefined) => (
    (aquarium?.fishes || [])
      .map(aqFish => ({ aqFish, fish: fishData.find(item => item.id === aqFish.fishId) }))
      .filter((item): item is { aqFish: AquariumFish; fish: Fish } => {
        if (!item.fish) return false;
        const lifeType = getLifeType(item.fish);
        return lifeType !== 'plant' && lifeType !== 'hardscape';
      })
  );

  const getDiagnosisTankSummary = () => {
    const targetAquarium = diagnosisAquarium;
    const stockedFishes = targetAquarium?.fishes || [];
    const currentLivestock = getDiagnosisLivestock(targetAquarium);
    const stocked = currentLivestock
      .map(({ aqFish, fish }) => `${fish.name} x${aqFish.quantity || 1} (${getSpeciesBatchContextLabel(aqFish, isEn)})`)
      .join(i18n.language === 'zh-CN' ? '、' : ', ') || t('aquarium.noLivestock');
    const latestAdded = [...stockedFishes]
      .sort((a, b) => new Date(b.entryDate).getTime() - new Date(a.entryDate).getTime())[0];
    const latestAddedFish = latestAdded ? fishData.find(item => item.id === latestAdded.fishId) : null;
    const latestFeeding = feedingRecords
      .filter(record => record.aquariumId === targetAquarium?.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];

    return {
      aquariumId: targetAquarium?.id || '',
      name: targetAquarium?.name || t('aquarium.switchTank'),
      water: targetAquarium?.waterType
        ? (targetAquarium.waterType === 'Saltwater' ? t('aquarium.saltwater') : t('aquarium.freshwater'))
        : (isEn ? 'Unknown' : '未记录'),
      temperature: targetAquarium?.targetTemperature ? `${isEn ? 'Target ' : '目标 '}${targetAquarium.targetTemperature}°C` : (isEn ? 'Unknown' : '未记录'),
      volume: targetAquarium && getTankVolumeLiters(targetAquarium) > 0 ? `约 ${getTankVolumeLiters(targetAquarium)}L` : (isEn ? 'Unknown' : '未记录'),
      dimensions: targetAquarium?.dimensions
        ? `${targetAquarium.dimensions.length}×${targetAquarium.dimensions.width}×${targetAquarium.dimensions.height}cm`
        : (isEn ? 'Unknown' : '未记录'),
      stocked,
      livestockCount: currentLivestock.reduce((sum, item) => sum + (item.aqFish.quantity || 1), 0),
      waterChange: targetAquarium?.lastWaterChangeDate && !isNaN(new Date(targetAquarium.lastWaterChangeDate).getTime()) ? format(new Date(targetAquarium.lastWaterChangeDate), 'MM/dd') : t('aquarium.none'),
      recentFeeding: latestFeeding?.createdAt && !isNaN(new Date(latestFeeding.createdAt).getTime()) ? format(new Date(latestFeeding.createdAt), 'MM/dd HH:mm') : t('aquarium.none'),
      recentAddedSpecies: latestAddedFish && latestAdded?.entryDate && !isNaN(new Date(latestAdded.entryDate).getTime()) ? `${latestAddedFish.name} · ${format(new Date(latestAdded.entryDate), 'MM/dd')}` : (latestAddedFish ? latestAddedFish.name : t('aquarium.none')),
      equipment: targetAquarium?.equipment ? [
        targetAquarium.equipment?.filter ? `${t('aquarium.filterSystem')}：${t(`aquarium.${filterOptionKeys[targetAquarium.equipment.filter] || 'none'}`)}` : '',
        typeof targetAquarium.equipment?.heater === 'boolean' ? `${t('aquarium.heater')}：${targetAquarium.equipment.heater ? t('aquarium.yes') : t('aquarium.no')}` : '',
        typeof targetAquarium.equipment?.oxygen === 'boolean' ? `${t('aquarium.oxygen')}：${targetAquarium.equipment.oxygen ? t('aquarium.yes') : t('aquarium.no')}` : '',
      ].filter(Boolean).join(' / ') : t('aquarium.none'),
      missing: [t('aquarium.missingInfoDesc')],
    };
  };

  const buildStructuredDiagnosis = (): DiagnosisResult => {
    const targetAquarium = diagnosisAquarium;
    if (!targetAquarium) {
      return {
        verdict: '请先选择一个鱼缸，再进行诊断。',
        risk: '信息不足',
        riskLevel: 'unknown',
        currentAction: '先选择鱼缸',
        keyMetrics: [],
        reasons: [],
        actions: ['先选择或创建一个鱼缸'],
        avoid: ['不要在没有鱼缸数据时判断'],
        observe: [],
        missing: ['鱼缸数据'],
        evidence: [],
        matchedRules: ['static-no-aquarium'],
      };
    }

    const currentLivestock = getDiagnosisLivestock(targetAquarium);
    const livestockNames = currentLivestock.map(({ aqFish, fish }) => `${fish.name} x${aqFish.quantity || 1}`);
    const hasShrimp = currentLivestock.some(({ fish }) => /虾|shrimp|neocaridina|caridina/i.test(`${fish.name} ${fish.scientificName}`));
    const hasPlants = (targetAquarium.plants || []).length > 0;
    const problemType: DiagnosisProblemType = isDiagnosisProblemType(diagnosisIssueType) ? diagnosisIssueType : '巡检';
    const makeStaticResult = (
      matchedRule: string,
      verdict: string,
      currentAction: string,
      actions: string[],
      avoid: string[],
      observe: string[],
      missing: string[] = ['活体生物记录', '水质数据'],
    ): DiagnosisResult => ({
      verdict,
      risk: '信息不足',
      riskLevel: 'unknown',
      currentAction,
      keyMetrics: [
        { label: '问题类型', value: problemType },
        { label: '当前鱼缸', value: targetAquarium.name },
        { label: '活体数量', value: `${currentLivestock.reduce((sum, item) => sum + (item.aqFish.quantity || 1), 0)} 只/条` },
      ],
      reasons: ['当前数据不足，不能生成鱼只状态判断'],
      actions,
      avoid,
      observe,
      missing,
      evidence: [
        `当前鱼缸：${targetAquarium.name}`,
        `当前活体：${livestockNames.join('、') || '暂无活体生物'}`,
        `水体：${diagnosisTankSummary.water} · ${diagnosisTankSummary.volume} · ${diagnosisTankSummary.temperature}`,
      ],
      matchedRules: [matchedRule],
    });

    const livestockProblemTypes: DiagnosisProblemType[] = [
      '鱼浮头 / 呼吸急促',
      '拒食',
      '躲藏不动',
      '追咬打架',
      '死亡 / 异常死亡',
      '鱼只异常',
      '新鱼入缸',
      '喂食问题',
      '怀孕/鱼苗',
      '死亡处理',
    ];
    if (currentLivestock.length === 0 && (problemType === '巡检' || livestockProblemTypes.includes(problemType))) {
      return makeStaticResult(
        'static-no-livestock',
        '当前鱼缸暂无活体生物，无法诊断鱼只状态。',
        '先添加生物，或仅查看水质/设备排查建议',
        ['先确认鱼缸过滤、温度和水体是否稳定', '如果只是水浑或设备异常，请选择对应问题类型', '添加活体后再进行鱼只状态诊断'],
        ['不要在没有活体记录时判断鱼病', '不要套用其他鱼种的固定建议'],
        ['过滤是否正常出水', '水体是否浑浊或有异味', '温度是否稳定'],
        ['活体生物记录'],
      );
    }
    if (problemType === '虾类死亡' && !hasShrimp) {
      return makeStaticResult(
        'static-no-shrimp',
        '当前鱼缸没有虾类记录，无法生成虾类死亡诊断。',
        '先确认是否已把虾类添加到当前鱼缸',
        ['检查当前鱼缸活体列表是否选对', '如果实际有虾，请先添加到鱼缸记录', '如果只是水质异常，请切换到水质诊断'],
        ['不要套用虾类蜕壳或铜药风险判断到没有虾的鱼缸'],
        ['当前真实活体是否完整记录', '水体是否有异味或浑浊'],
      );
    }
    if (problemType === '水草黄叶 / 烂叶' && !hasPlants) {
      return makeStaticResult(
        'static-no-plants',
        '当前鱼缸没有水草配置记录，无法判断水草黄叶或烂叶。',
        '先补充水草配置，或切换到水质/设备排查',
        ['确认当前鱼缸是否已经记录水草', '检查灯光时长和过滤是否稳定', '如果实际有水草，请先添加到设备配置'],
        ['不要把水草黄叶原因套用到无水草鱼缸'],
        ['灯光是否正常', '水体是否浑浊', '底床是否近期翻动'],
        ['水草配置记录'],
      );
    }

    const snapshot = {
      aquariumId: targetAquarium.id,
      waterType: diagnosisTankSummary.water,
      temperature: diagnosisTankSummary.temperature,
      volume: diagnosisTankSummary.volume,
      stocked: diagnosisTankSummary.stocked,
      recentWaterChange: diagnosisTankSummary.waterChange,
      recentFeeding: diagnosisTankSummary.recentFeeding,
      recentAddedSpecies: diagnosisTankSummary.recentAddedSpecies,
      healthScore,
      riskCount: riskReminderCount,
    };
    const output: DiagnosisOutput = buildDiagnosisResult({
      aquarium: targetAquarium,
      snapshot,
      problemType,
      answers: diagnosisQuizAnswers as DiagnosisAnswerMap,
      careTopics: careTopicsData,
      previousDiagnosisRecords: recentDiagnosisRecords,
      sourceContext: careDiagnosisContext
        ? { source: 'care_article', title: careDiagnosisContext.title, category: careDiagnosisContext.category }
        : { source: 'home' },
    });

    return {
      verdict: output.summary,
      risk: output.riskLabel,
      riskLevel: output.riskLevel,
      currentAction: output.currentAction,
      keyMetrics: output.keyMetrics,
      reasons: output.possibleCauses,
      actions: output.actions,
      avoid: output.avoidActions,
      observe: output.observeItems,
      missing: output.missingInfo,
      evidence: Array.from(new Set([
        `当前鱼缸：${targetAquarium.name}`,
        `当前真实活体：${livestockNames.join('、') || '暂无活体生物'}`,
        ...(diagnosisBatchCareFocus ? [`体态观察重点：${diagnosisBatchCareFocus.reason}`] : []),
        ...output.evidence,
      ].filter(Boolean))).slice(0, 6),
      nextCheckAt: output.nextCheckAt,
      matchedRules: output.matchedRules,
    };
  };

  const handleOpenDiagnosis = () => {
    if (!activeAquarium) return;
    setDiagnosisAquariumId(activeAquarium.id);
    setIsDiagnosisOpen(true);
    setDiagnosisMode('home');
    setSelectedDiagnosisRecord(null);
    setCareDiagnosisContext(null);
    setDiagnosisResult(null);
    setIsDiagnosing(false);
    setDiagnosisFullText('');
    setDiagnosisText('');
    setDiagnosisSaveMessage('');
    setDiagnosisSaveError('');
    setIsDiagnosisRecordSaving(false);
    setIsDiagnosisRecordSaved(false);
    setDiagnosisBatchCareFocus(null);
    setDailyCheckInterpretation(null);
    setDailyCheckArticles([]);
  };

  const handleOpenDailyCheck = (focus: SpeciesBatchCareSignal | null = null) => {
    if (!activeAquarium) return;
    setDiagnosisAquariumId(activeAquarium.id);
    setIsDiagnosisOpen(true);
    setDiagnosisIssueType('巡检');
    setDiagnosisMode('quiz');
    setDiagnosisQuestionIndex(0);
    setDiagnosisQuizAnswers({});
    setDiagnosisResult(null);
    setDiagnosisSaveMessage('');
    setDiagnosisSaveError('');
    setIsDiagnosisRecordSaving(false);
    setIsDiagnosisRecordSaved(false);
    setDiagnosisBatchCareFocus(focus);
    setSelectedDiagnosisRecord(null);
    setCareDiagnosisContext(null);
    setIsDiagnosing(false);
    setDailyCheckInterpretation(null);
    setDailyCheckArticles([]);
    trackSessionEvent('daily_check_started', { action: 'start', status: 'started', entry: 'aquarium' });
  };

  const handleOpenDiagnosisWithType = (typeId: string) => {
    if (!activeAquarium) return;
    setDiagnosisReturnRoute(null);
    setDiagnosisReviewId(null);
    const safeType: DiagnosisProblemType = isDiagnosisProblemType(typeId) ? typeId : '巡检';
    setDiagnosisAquariumId(activeAquarium.id);
    setIsDiagnosisOpen(true);
    setDiagnosisIssueType(safeType);
    setDiagnosisMode('quiz');
    setDiagnosisQuestionIndex(0);
    setDiagnosisQuizAnswers({});
    setDiagnosisResult(null);
    setDiagnosisSaveMessage('');
    setDiagnosisSaveError('');
    setIsDiagnosisRecordSaving(false);
    setIsDiagnosisRecordSaved(false);
    setDiagnosisBatchCareFocus(null);
    setSelectedDiagnosisRecord(null);
    setCareDiagnosisContext(null);
    setIsDiagnosing(false);
    setDiagnosisFullText('');
    setDiagnosisText('');
    setDailyCheckInterpretation(null);
    setDailyCheckArticles([]);
  };

  const handleStartDiagnosisQuiz = (typeId: string) => {
    const safeType: DiagnosisProblemType = isDiagnosisProblemType(typeId) ? typeId : '巡检';
    setDiagnosisReturnRoute(null);
    setDiagnosisReviewId(null);
    setDiagnosisIssueType(safeType);
    setDiagnosisMode('quiz');
    setDiagnosisQuestionIndex(0);
    setDiagnosisQuizAnswers({});
    setDiagnosisResult(null);
    setDiagnosisSaveMessage('');
    setDiagnosisSaveError('');
    setIsDiagnosisRecordSaving(false);
    setIsDiagnosisRecordSaved(false);
    setDiagnosisBatchCareFocus(null);
    setSelectedDiagnosisRecord(null);
    setCareDiagnosisContext(null);
    setDailyCheckInterpretation(null);
    setDailyCheckArticles([]);
  };

  useEffect(() => {
    const params = new URLSearchParams(routeLocation.search);
    const action = params.get('action');
    if (!isAquariumTaskAction(action) || ['add-species', 'record-existing', 'plan-species'].includes(action)) {
      if (!['add-species', 'record-existing', 'plan-species'].includes(action || '')) handledOnboardingActionRef.current = '';
      return;
    }
    const requestKey = action === 'create'
      ? `create:${params.get('source') ?? ''}`
      : `${activeAquarium?.id ?? 'none'}:${action}:${params.get('source') ?? ''}:${params.get('review') ?? ''}:${params.get('problem') ?? ''}`;
    if (handledOnboardingActionRef.current === requestKey) return;
    handledOnboardingActionRef.current = requestKey;

    if (action === 'create') {
      void handleAddAquarium().then(created => {
        if (created) routeNavigate('/aquarium', { replace: true });
      });
      return;
    }
    if (!activeAquarium) return;
    if (action === 'daily-check') {
      const requestedProblem = params.get('problem');
      const problemType: DiagnosisProblemType = isDiagnosisProblemType(requestedProblem) ? requestedProblem : '巡检';
      setIsDiagnosisOpen(true);
      handleStartDiagnosisQuiz(problemType);
      setDiagnosisReturnRoute(params.get('source') === 'collection-home' ? '/collection' : null);
      setDiagnosisReviewId(params.get('review'));
      routeNavigate('/aquarium', { replace: true });
      return;
    }
    if (action === 'livestock') {
      setIsTankArchiveExpanded(true);
      routeNavigate('/aquarium', { replace: true });
      return;
    }
    if (action === 'water-change') {
      setSelectedWaterChangeDate(format(new Date(), 'yyyy-MM-dd'));
      setWaterChangeFeedback('');
      setIsCalendarOpen(true);
      routeNavigate('/aquarium', { replace: true });
      return;
    }
    openAquariumSettings('size');
    routeNavigate('/aquarium', { replace: true });
  }, [activeAquarium?.id, routeLocation.search]);

  const handleDiagnosisAnswer = (questionId: string, answer: string) => {
    setDiagnosisQuizAnswers(prev => ({ ...prev, [questionId]: answer }));
    setDiagnosisResult(null);
    setDiagnosisSaveMessage('');
    setDiagnosisSaveError('');
    setIsDiagnosisRecordSaving(false);
    setIsDiagnosisRecordSaved(false);
  };

  const handleDiagnosisChoice = (questionId: string, answer: string) => {
    handleDiagnosisAnswer(questionId, answer);
    if (diagnosisAdvanceTimerRef.current !== null) window.clearTimeout(diagnosisAdvanceTimerRef.current);
    diagnosisAdvanceTimerRef.current = window.setTimeout(() => {
      diagnosisAdvanceTimerRef.current = null;
      const problemType: DiagnosisProblemType = isDiagnosisProblemType(diagnosisIssueType) ? diagnosisIssueType : '巡检';
      const nextAnswers = { ...diagnosisQuizAnswers, [questionId]: answer };
      const questions = getDiagnosisQuestions(problemType, nextAnswers);

      if (problemType === '巡检') {
        const currentIndex = questions.findIndex(question => question.id === questionId);
        const requiredQuestions = questions.filter(question => !question.optionalText);
        const nextQuestion = questions
          .slice(Math.max(0, currentIndex + 1))
          .find(question => !question.optionalText && !nextAnswers[question.id])
          || requiredQuestions.find(question => !nextAnswers[question.id]);
        if (nextQuestion) {
          const target = diagnosisQuestionRefs.current[nextQuestion.id];
          const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          target?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
          target?.focus({ preventScroll: true });
          return;
        }
        diagnosisSubmitRef.current?.focus();
        return;
      }

      if (diagnosisQuestionIndex < questions.length - 1) {
        const nextQuestion = questions[diagnosisQuestionIndex + 1];
        setDiagnosisQuestionIndex(index => Math.min(index + 1, questions.length - 1));
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => diagnosisQuestionRefs.current[nextQuestion.id]?.focus());
        });
        return;
      }
      diagnosisSubmitRef.current?.focus();
    }, 200);
  };

  useEffect(() => () => {
    if (diagnosisAdvanceTimerRef.current !== null) window.clearTimeout(diagnosisAdvanceTimerRef.current);
  }, []);

  const handleRunDiagnosis = async () => {
    const result = buildStructuredDiagnosis();
    setDiagnosisResult(result);
    setDiagnosisMode('result');
    setDiagnosisSaveMessage('');
    setDiagnosisSaveError('');
    setIsDiagnosisRecordSaving(false);
    setIsDiagnosisRecordSaved(false);
    setDailyCheckInterpretation(null);
    setDailyCheckArticles([]);

    if (diagnosisIssueType !== '巡检' || !diagnosisAquarium) return;
    const summary = getDiagnosisTankSummary();
    const snapshot = {
      aquariumId: diagnosisAquarium.id,
      waterType: summary.water,
      temperature: summary.temperature,
      volume: summary.volume,
      stocked: summary.stocked,
      recentWaterChange: summary.waterChange,
      recentFeeding: summary.recentFeeding,
      recentAddedSpecies: summary.recentAddedSpecies,
      dimensions: summary.dimensions,
      equipment: summary.equipment,
      livestockCount: summary.livestockCount,
      healthScore,
      riskCount: riskReminderCount,
    };
    const localOutput = buildDiagnosisResult({
      aquarium: diagnosisAquarium,
      snapshot,
      problemType: '巡检',
      answers: diagnosisQuizAnswers,
      careTopics: careTopicsData,
      previousDiagnosisRecords: recentDiagnosisRecords,
      sourceContext: { source: 'home', title: '每日鱼缸检查' },
    });
    const deterministicResult: DiagnosisOutput = {
      ...localOutput,
      riskLevel: result.riskLevel,
      riskLabel: result.risk,
      summary: result.verdict,
      currentAction: result.currentAction,
      actions: result.actions,
      avoidActions: result.avoid,
      possibleCauses: result.reasons,
      observeItems: result.observe,
      missingInfo: result.missing,
      evidence: result.evidence,
      keyMetrics: result.keyMetrics,
    };
    const candidateArticles = deterministicResult.matchedArticles.map(article => ({
      id: article.id,
      title: article.title,
      summary: article.summary,
    }));
    setDailyCheckArticles(candidateArticles
      .map(article => careTopicsData.find(topic => topic.id === article.id))
      .filter((topic): topic is (typeof careTopicsData)[number] => Boolean(topic)));

    const userDescription = diagnosisQuizAnswers.userDescription?.trim();
    const observedKeys = ['breathing', 'waterLook', 'surfaceLook', 'odor', 'behavior'];
    const normalAnswers = new Set(['正常', '清澈', '没有泡沫或油膜', '没有异味', '正常游动和进食']);
    const hasAbnormalAnswer = observedKeys.some(key => {
      const answer = diagnosisQuizAnswers[key];
      return Boolean(answer && !normalAnswers.has(answer));
    });
    if (!hasAbnormalAnswer && (!userDescription || userDescription === '跳过')) return;

    const context: TankDailyCheckContext = {
      locale: isEn ? 'en' : 'zh-CN',
      aquariumSnapshot: snapshot,
      answers: isEn
        ? Object.fromEntries(Object.entries(diagnosisQuizAnswers).map(([key, value]) => [key, getDiagnosisCanonicalValuePresentation(value, true)]))
        : diagnosisQuizAnswers,
      userDescription: userDescription && userDescription !== '跳过' ? userDescription : undefined,
      deterministicResult: isEn ? projectDiagnosisOutputForPresentation(deterministicResult, true) : deterministicResult,
      candidateArticles,
    };
    setIsDiagnosing(true);
    try {
      const interpretation = await generateTankDailyCheckInterpretation(context);
      setDailyCheckInterpretation(interpretation);
      if (interpretation.recommendedArticleIds.length > 0) {
        const recommended = interpretation.recommendedArticleIds
          .map(id => careTopicsData.find(topic => topic.id === id))
          .filter((topic): topic is (typeof careTopicsData)[number] => Boolean(topic));
        if (recommended.length > 0) setDailyCheckArticles(recommended);
      }
    } finally {
      setIsDiagnosing(false);
    }
  };

  const handleDiagnosisNext = () => {
    const problemType: DiagnosisProblemType = isDiagnosisProblemType(diagnosisIssueType) ? diagnosisIssueType : '巡检';
    const questions = getDiagnosisQuestions(problemType, diagnosisQuizAnswers);
    if (diagnosisQuestionIndex < questions.length - 1) {
      setDiagnosisQuestionIndex(prev => prev + 1);
      return;
    }
    void handleRunDiagnosis();
  };

  const handleDiagnosisPrevious = () => {
    if (diagnosisQuestionIndex > 0) {
      setDiagnosisQuestionIndex(prev => prev - 1);
      return;
    }
    setDiagnosisMode('home');
  };

  const handleSaveDiagnosisRecord = async (): Promise<boolean> => {
    if (isDiagnosisRecordSaving) return false;
    const targetAquarium = diagnosisAquarium;
    if (!targetAquarium) return false;
    setIsDiagnosisRecordSaving(true);
    setDiagnosisSaveError('');
    setDiagnosisSaveMessage('');
    const result = diagnosisResult || buildStructuredDiagnosis();
    const problemType: DiagnosisProblemType = isDiagnosisProblemType(diagnosisIssueType) ? diagnosisIssueType : '巡检';
    const activeQuestions = getDiagnosisQuestions(problemType, diagnosisQuizAnswers);
    const structuredAnswers = activeQuestions
      .filter(question => diagnosisQuizAnswers[question.id])
      .map(question => ({
        questionId: question.id,
        question: question.question,
        answer: diagnosisQuizAnswers[question.id],
      }));
    const existingDailyRecord = problemType === '巡检'
      ? findDailyPatrolRecord(diagnosisRecords, targetAquarium.id)
      : undefined;
    const id = existingDailyRecord?.diagnosisId || Math.random().toString(36).substring(2, 10);
    const record: DiagnosisRecord = {
      diagnosisId: id,
      id,
      createdAt: new Date().toISOString(),
      aquariumId: targetAquarium.id,
      source: careDiagnosisContext
        ? { type: 'care_article', title: careDiagnosisContext.title }
        : diagnosisReviewId
          ? { type: 'home', title: `collection-review:${diagnosisReviewId}` }
          : { type: 'home' },
      problemType,
      answers: diagnosisQuizAnswers,
      structuredAnswers,
      resultSummary: result.verdict,
      riskLevel: result.risk,
      riskCode: result.riskLevel,
      conclusion: result.verdict,
      keyMetrics: result.keyMetrics,
      suggestedActions: result.actions,
      avoidActions: result.avoid,
      observeItems: result.observe,
      missingInfo: result.missing,
      optionalMissingInfo: result.missing,
      nextCheckAt: result.nextCheckAt,
      followUpNotes: careDiagnosisContext ? [`来自百科：${careDiagnosisContext.title}`] : [],
    };
    try {
      const persistedRecord = await (await getCurrentAquaGuideRepository()).saveDiagnosis(record);
      const persistedRecords = upsertDiagnosisRecord(diagnosisRecords, persistedRecord);
      setDiagnosisRecords(persistedRecords);
      setDiagnosisSaveMessage(problemType === '巡检'
        ? existingDailyRecord ? '已更新今天的检查记录。' : '已保存今天的检查记录。'
        : '已保存本次诊断记录。');
      setIsDiagnosisRecordSaved(true);
      showToast(problemType === '巡检'
        ? existingDailyRecord ? '已更新今天的检查记录' : '已保存今天的检查记录'
        : '已保存本次诊断');
      if (problemType === '巡检') {
        trackSessionEvent('daily_check_completed', { action: existingDailyRecord ? 'update' : 'complete', status: result.riskLevel, entry: 'aquarium' });
      }
      void persistCareTimelineEvent({
        aquariumId: targetAquarium.id,
        eventType: 'daily_check',
        title: problemType === '巡检' ? '完成每日检查' : `完成${problemType}`,
        label: result.verdict,
        payload: { riskLevel: result.riskLevel, problemType },
        occurredAt: record.createdAt,
        sourceType: 'diagnosis_record',
        sourceId: id,
        isInferred: false,
      }).catch(() => showToast(isEn ? 'The check was saved, but the timeline could not be updated.' : '检查结果已保存，但巡检时间线没有更新成功。', 'error'));
      return true;
    } catch {
      const message = isEn ? 'Could not save the check result. Try again.' : '检查结果没有保存成功，请重试。';
      setDiagnosisSaveError(message);
      setIsDiagnosisRecordSaved(false);
      showToast(message, 'error');
      return false;
    } finally {
      setIsDiagnosisRecordSaving(false);
    }
  };

  useEffect(() => {
    if (!activeAquarium) return;
    const rawContext = sessionStorage.getItem('aquaguide_pending_diagnosis');
    if (!rawContext) return;

    const context = safeJsonParse<CareDiagnosisContext | null>(rawContext, null);
    sessionStorage.removeItem('aquaguide_pending_diagnosis');
    if (!context?.title) return;

    const issueType = isDiagnosisProblemType(context.diagnosisType)
      ? context.diagnosisType
      : /换水|安全换水/.test(`${context.title}${context.summary}${context.category}`)
        ? '换水'
        : /鱼苗|怀孕|繁殖/.test(`${context.title}${context.summary}${context.category}`)
          ? '怀孕/鱼苗'
          : '巡检';
    setCareDiagnosisContext(context);
    setDiagnosisAquariumId(activeAquarium.id);
    setDiagnosisIssueType(issueType);
    setDiagnosisMode('quiz');
    setDiagnosisQuestionIndex(0);
    setDiagnosisQuizAnswers({});
    setDiagnosisResult(null);
    setDiagnosisSaveMessage('');
    setDiagnosisSaveError('');
    setIsDiagnosisRecordSaving(false);
    setIsDiagnosisRecordSaved(false);
    setSelectedDiagnosisRecord(null);
    setIsDiagnosisOpen(true);
  }, [activeAquarium?.id]);

  const discoveryPool = useMemo(() => (
    fishData
      .filter(fish => !isAquaticPlantSpecies(fish) && !isHardscapeSpecies(fish))
      .map(fish => ({
        ...fish,
        housingMode: ((fish as Fish & { _originalHousingMode?: Fish['housingMode'] })._originalHousingMode || fish.housingMode),
      }))
  ), []);

  useEffect(() => {
    setDiscoveryState(previous => {
      const output = recommendationService.createDiscoveryDeck({
        speciesPool: discoveryPool,
        wishlistIds: Array.from(wishlistFishIds),
        state: previous,
      });
      saveDiscoveryState(output.state);
      return output.state;
    });
  }, [discoveryPool, wishlistFishIds]);

  const discoveryFish = useMemo(
    () => discoveryPool.find(fish => fish.id === discoveryState.queueIds[0]) || null,
    [discoveryPool, discoveryState.queueIds],
  );
  const discoveryImageSrc = discoveryFish ? getSpeciesVisualSources(discoveryFish).thumbnail : '';
  const discoveryUsedToday = discoveryState.consumedIds.length;
  const discoveryRemainingToday = Math.max(0, DISCOVERY_DAILY_LIMIT - discoveryUsedToday);
  const isDiscoveryDailyLimitReached = discoveryRemainingToday === 0;
  const discoveryPositionToday = discoveryFish
    ? Math.min(DISCOVERY_DAILY_LIMIT, discoveryUsedToday + 1)
    : Math.min(DISCOVERY_DAILY_LIMIT, discoveryUsedToday);

  useEffect(() => {
    if (discoveryImageSrc) {
      const currentImage = new Image();
      currentImage.decoding = 'async';
      currentImage.src = discoveryImageSrc;
    }
    discoveryState.queueIds.slice(1, 5).forEach(id => {
      const fish = discoveryPool.find(item => item.id === id);
      if (!fish) return;
      const preload = new Image();
      preload.decoding = 'async';
      preload.src = getSpeciesVisualSources(fish).thumbnail;
    });
  }, [discoveryImageSrc, discoveryPool, discoveryState.queueIds]);

  const advanceDiscoveryCard = () => {
    if (!discoveryFish) return;
    const output = recommendationService.advanceDiscoveryDeck({
      speciesId: discoveryFish.id,
      action: 'skip',
      speciesPool: discoveryPool,
      wishlistIds: Array.from(wishlistFishIds),
      state: discoveryState,
    });
    setDiscoveryMessage(output.message);
    saveDiscoveryState(output.state);
    setDiscoveryState(output.state);
  };

  const handleDiscoveryFavorite = async () => {
    if (!discoveryFish || isDiscoveryFavoritePending) return;
    const targetFishId = discoveryFish.id;
    const previous = new Set(wishlistFishIds);
    const next = new Set(previous);
    const willSave = !next.has(targetFishId);
    if (willSave) next.add(targetFishId);
    else next.delete(targetFishId);

    setWishlistFishIds(next);
    setIsDiscoveryFavoritePending(true);
    try {
      const repository = await getCurrentAquaGuideRepository();
      await repository.updateFavorite({ type: 'species', catalogKey: targetFishId, favorite: willSave });
      setDiscoveryMessage(
        willSave
          ? (isEn ? 'Saved to My Collection' : '已收录到水族册')
          : (isEn ? 'Removed from My Collection' : '已从水族册移除'),
      );
    } catch (error) {
      setWishlistFishIds(previous);
      setDiscoveryMessage(isEn ? 'Could not update the collection. Try again.' : '收藏没有保存成功，请重试。');
    } finally {
      setIsDiscoveryFavoritePending(false);
    }
  };

  const handleAquariumSpeciesSelect = (fishId: string | null) => {
    setActive3DSpecies(fishId);
    if (!fishId) return;

    const aqFish = activeAquarium.fishes.find(item => item.fishId === fishId);
    const fish = fishData.find(item => item.id === fishId);
    if (!aqFish || !fish) return;

    openAquariumSpeciesDetail(
      fish,
      aqFish,
      isTankPreviewOpen ? 'aquarium-tank-preview' : 'aquarium-tank',
    );
  };

  const handleTankCopilotPrimaryAction = () => {
    if (tankCopilotResult?.missingQuestions.length) {
      void handleTankCopilotGenerate(undefined, tankCopilotAnswers);
      return;
    }
    handleTankCopilotNextAction();
  };

  const tankCopilotMissingQuestions = tankCopilotResult?.missingQuestions.slice(0, 3) ?? [];
  const tankCopilotNeedsAnswers = tankCopilotMissingQuestions.length > 0;
  const tankCopilotHasAnswer = tankCopilotMissingQuestions.some(question => (tankCopilotAnswers[question.id] || '').trim().length > 0);
  const tankCopilotStep = !tankCopilotResult ? 1 : tankCopilotNeedsAnswers ? 2 : 3;

  const getDifficultyLabel = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return isEn ? 'Beginner' : '极易';
      case 'Medium': return isEn ? 'Intermediate' : '中等';
      case 'Hard': return isEn ? 'Advanced' : '困难';
      default: return difficulty;
    }
  };

  if (!activeAquarium) {
    return (
      <div className="page-frame-wide flex min-h-[70dvh] min-w-0 items-center justify-center px-3 py-8">
        <section className="grid w-full max-w-[720px] gap-6 rounded-[32px] border border-slate-200/80 bg-white p-7 text-center shadow-[0_12px_40px_-8px_rgba(15,23,42,0.06)] sm:p-12">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-[24px] bg-slate-100/90 text-slate-800 border border-slate-200/70 shadow-xs">
            <Droplets className="h-7 w-7 stroke-[1.75]" />
          </span>
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">{isEn ? 'Start with what is true today' : '从今天真实的鱼缸开始'}</h1>
            <p className="mx-auto mt-2.5 max-w-[500px] text-[13.5px] font-medium leading-relaxed text-slate-500">
              {isEn
                ? 'Creating a tank only saves its name and start date. Size, water type, temperature and equipment stay unknown until you record them.'
                : '新建鱼缸只保存名称和建缸日期；尺寸、水体、目标温度和设备在你实际记录前都会保持“未知”。'}
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 max-w-[480px] mx-auto w-full pt-2">
            <Button
              type="button"
              onClick={() => void handleAddAquarium()}
              disabled={isCreatingAquarium}
              className="min-h-12 rounded-full bg-slate-900 px-6 font-bold text-[14px] text-white hover:bg-slate-800 shadow-xs cursor-pointer active:scale-95 transition-all"
            >
              {isCreatingAquarium ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
              {isEn ? 'Create my first aquarium' : '创建第一个鱼缸'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => navigateToRoute('/encyclopedia?mode=browse')}
              className="min-h-12 rounded-full border border-slate-200 bg-white px-6 font-bold text-[14px] text-slate-700 hover:bg-slate-50 shadow-xs cursor-pointer active:scale-95 transition-all"
            >
              <BookOpen className="mr-2 h-4 w-4" />
              {isEn ? 'Browse species first' : '先浏览物种'}
            </Button>
          </div>
        </section>
      </div>
    );
  }

  const aquariumSetupStatus = getAquariumSetupStatus(activeAquarium);

  const currentFishesDetails = activeAquarium.fishes.map(af => fishData.find(f => f.id === af.fishId)).filter(Boolean) as Fish[];
  const activeCareReminders = careReminders
    .filter(reminder => !reminder.completedAt && (!reminder.aquariumId || reminder.aquariumId === activeAquarium.id))
    .sort((a, b) => new Date(a.scheduledFor).getTime() - new Date(b.scheduledFor).getTime());
  const dueCareReminders = activeCareReminders.filter(reminder => ['overdue', 'today'].includes(getCareReminderStatus(reminder)));
  const carePlanSummary: CarePlanSummaryViewModel = {
    activeCount: activeCareReminders.length,
    dueCount: dueCareReminders.length,
    overdueCount: activeCareReminders.filter(reminder => getCareReminderStatus(reminder) === 'overdue').length,
    visibleItems: activeCareReminders.slice(0, 3).map(reminder => {
      const status = getCareReminderStatus(reminder);
      return {
        id: reminder.id,
        title: reminder.title,
        dateLabel: format(new Date(reminder.scheduledFor), 'MM月dd日'),
        detail: reminder.label || '复查养护状态',
        status: status === 'completed' ? 'upcoming' : status,
      };
    }),
  };
  const heaterStockedItems = activeAquarium.fishes
    .map(aqFish => ({ aqFish, fish: fishData.find(f => f.id === aqFish.fishId) }))
    .filter((item): item is { aqFish: AquariumFish; fish: Fish } => Boolean(item.fish) && needsHeaterForSpecies(item.fish));
  const heaterSpeciesCount = new Set(heaterStockedItems.map(item => item.fish.id)).size;
  const needsBasicRecommendations = isAddFishOpen || isSmartRecommendOpen || isTankCopilotOpen;
  const recommendationItems = needsBasicRecommendations
    ? recommendationService.recommendForAquarium(activeAquarium, fishData, 10).items
    : [];
  const recommendationReasonById = new Map(recommendationItems.map(item => [item.speciesId, item.reason]));
  const recommendations = recommendationItems
    .map(item => fishData.find(fish => fish.id === item.speciesId))
    .filter(Boolean) as Fish[];
  const needsSmartRecommendations = isSmartRecommendOpen || isTankCopilotOpen;
  const smartRecommendation: SmartRecommendationOutput = needsSmartRecommendations
    ? recommendationService.recommendSmartForAquarium({
        aquarium: activeAquarium,
        speciesPool: fishData,
        mode: smartRecommendMode,
        preference: {
          experience: smartPreference.includes('新手') ? 'beginner' : 'intermediate',
          maintenance: smartPreference.includes('低维护') ? 'low' : 'balanced',
          naturalLanguage: smartPreference,
        },
      })
    : {
        mode: smartRecommendMode,
        profile: {
          waterType: activeAquarium.waterType || 'Freshwater',
          volumeLiters: null,
          hasDimensions: Boolean(activeAquarium.dimensions?.length && activeAquarium.dimensions?.width && activeAquarium.dimensions?.height),
          hasFilter: Boolean(activeAquarium.equipment?.filter && activeAquarium.equipment.filter !== '无'),
          hasHeater: Boolean(activeAquarium.equipment?.heater),
          hasOxygen: Boolean(activeAquarium.equipment?.oxygen),
          hasLight: Boolean(activeAquarium.equipment?.light && activeAquarium.equipment.light !== '无'),
          hasSubstrate: Boolean(activeAquarium.substrate && activeAquarium.substrate !== '无'),
          hasPlants: Boolean(activeAquarium.plants && activeAquarium.plants.length > 0),
          currentTemperature: activeAquarium.targetTemperature ? Number(activeAquarium.targetTemperature) : null,
          currentSpeciesCount: activeAquarium.fishes.length,
          totalLivestockCount: activeAquarium.fishes.reduce((sum, fish) => sum + Math.max(1, fish.quantity || 1), 0),
        } as unknown as SmartRecommendationOutput['profile'],
        direct: [],
        adjustable: [],
        blocked: [],
        emptyPlans: [],
        blockedSummary: [],
        needsMoreInfo: false,
        infoRequests: [],
        localSummary: '',
      };
  const smartCandidateScope = smartCandidateScopeIds ? new Set(smartCandidateScopeIds) : null;
  const visibleSmartDirect = smartCandidateScope
    ? smartRecommendation.direct.filter(candidate => smartCandidateScope.has(candidate.speciesId))
    : smartRecommendation.direct;
  const visibleSmartAdjustable = smartCandidateScope
    ? smartRecommendation.adjustable.filter(candidate => smartCandidateScope.has(candidate.speciesId))
    : smartRecommendation.adjustable;
  const visibleSmartBlocked = smartCandidateScope ? [] : smartRecommendation.blocked;
  const tankCopilotLocalCandidatePool = [
    ...smartRecommendation.direct,
    ...smartRecommendation.adjustable,
  ].filter(candidate => candidate.status !== 'blocked');
  const tankCopilotAllowedCandidates = (() => {
    if (!tankCopilotResult || tankCopilotNeedsAnswers) return [];
    const localById = new Map(tankCopilotLocalCandidatePool.map(candidate => [candidate.speciesId, candidate]));
    const matched = new Map<string, RecommendationCandidate>();

    tankCopilotResult.selectedCandidateIds.forEach(speciesId => {
      const localCandidate = localById.get(speciesId);
      if (localCandidate) matched.set(localCandidate.speciesId, localCandidate);
    });

    return Array.from(matched.values());
  })();
  const tankCopilotHiddenCandidateCount = tankCopilotResult && !tankCopilotNeedsAnswers
    ? Math.max(0, tankCopilotResult.selectedCandidateIds.length - tankCopilotAllowedCandidates.length)
    : 0;
  const tankCopilotPrimaryCandidate = tankCopilotAllowedCandidates[0] || null;
  const tankCopilotActionView = (() => {
    const actionType = tankCopilotResult?.recommendedActions[0]?.type;
    if (actionType === 'complete_tank_info') {
      return {
        label: '完善鱼缸信息',
        description: '打开鱼缸设置，并定位到最可能缺失的尺寸、水质或设备区域。',
      };
    }
    if (actionType === 'view_safe_candidates') {
      if (tankCopilotAllowedCandidates.length === 0) {
        return {
          label: '重新描述目标',
          description: '暂时没有合适的候选。换一个更具体的目标，或先完善鱼缸信息。',
        };
      }
      return {
        label: '查看候选生物',
        description: isEn ? `View ${tankCopilotAllowedCandidates.length} candidates suitable for the current aquarium.` : `查看 ${tankCopilotAllowedCandidates.length} 个适合当前鱼缸的候选。`,
      };
    }
    if (actionType === 'start_addition_simulation') {
      if (!tankCopilotPrimaryCandidate) {
        return {
          label: '重新描述目标',
          description: '当前没有可以模拟添加的安全候选。请换一个目标，或先完善鱼缸信息。',
        };
      }
      return {
        label: '进入模拟添加',
        description: `先模拟 ${tankCopilotPrimaryCandidate.name} 的负载和兼容变化，确认后再进入真实添加。`,
      };
    }
    return {
      label: '重新描述目标',
      description: '当前没有明确可执行动作，重新描述目标会生成新的方案。',
    };
  })();
  const tankCopilotPrimaryLabel = !tankCopilotResult
    ? (isTankCopilotLoading ? '生成中...' : '生成建缸方案')
    : tankCopilotNeedsAnswers
      ? (isTankCopilotLoading ? '重新生成中...' : '带着补充信息重新生成')
      : tankCopilotActionView.label;
  const isTankCopilotPrimaryDisabled = isTankCopilotLoading || (tankCopilotNeedsAnswers && !tankCopilotHasAnswer);
  const smartCandidateIds = new Set([
    ...smartRecommendation.direct,
    ...smartRecommendation.adjustable,
  ].map(candidate => candidate.speciesId));
  const wishlistFishes = Array.from(wishlistFishIds)
    .map(id => fishData.find(fish => fish.id === id))
    .filter(Boolean) as Fish[];
  const selectedBuildTemplate = localizedTemplates.find(template => template.id === selectedBuildTemplateId) || localizedTemplates[0];
  const currentTankVolumeLiters = getTankVolumeLiters(activeAquarium);
  const currentTankLengthCm = parseFloat(activeAquarium.dimensions?.length || '0') || 0;
  const getSpeciesDisplayName = (value: string) => fishData.find(fish => fish.id === value)?.name || value;
  const getRoleLoadBudgetRatio = (role: TankBuildTemplate['speciesRecommendations'][number]['role']) => {
    if (role === 'schooling') return 0.55;
    if (role === 'bottom') return 0.18;
    if (role === 'shrimp') return 0.06;
    if (role === 'snail') return 0.04;
    return 0.22;
  };
  const adaptBuildTemplate = (template: TankBuildTemplate, aquarium: Aquarium): AdaptedBuildPlan => {
    const volumeLiters = getTankVolumeLiters(aquarium);
    const tankLengthCm = parseFloat(aquarium.dimensions?.length || '0') || 0;
    const volumeRatio = template.recommendedVolumeLiters > 0
      ? Math.max(0, Math.min(1, volumeLiters / template.recommendedVolumeLiters))
      : 1;
    const belowMinimum = volumeLiters < template.minVolumeLiters || tankLengthCm < template.minLengthCm || aquarium.waterType !== template.waterType;
    const atRecommended = volumeLiters >= template.recommendedVolumeLiters && tankLengthCm >= template.minLengthCm;
    const status: AdaptedBuildPlan['status'] = belowMinimum ? 'unsuitable' : atRecommended ? 'suitable' : 'caution';
    const safeLoadBudget = Math.max(0, volumeLiters * (status === 'suitable' ? 0.78 : 0.58));
    const existingAnimalLoad = aquarium.fishes.reduce((sum, aqFish) => {
      const fish = fishData.find(item => item.id === aqFish.fishId);
      if (!fish) return sum;
      const lifeType = getLifeType(fish);
      if (lifeType === 'plant' || lifeType === 'hardscape') return sum;
      return sum + getBioLoadLiters(fish) * Math.max(1, aqFish.quantity || 1);
    }, 0);
    let remainingBudget = Math.max(0, safeLoadBudget - existingAnimalLoad);
    let usedPrimarySchool = false;

    const appliedSpecies = template.speciesRecommendations
      .map(rec => {
        const fish = findStockSpeciesByName(rec.name);
        if (!fish || status === 'unsuitable') return null;
        if (rec.role === 'schooling' && usedPrimarySchool && status === 'caution') return null;
        const perAnimalLoad = Math.max(0.5, getBioLoadLiters(fish));
        const roleBudget = Math.max(0, safeLoadBudget * getRoleLoadBudgetRatio(rec.role));
        const scaledTarget = status === 'suitable'
          ? rec.recommendedQuantity
          : Math.max(rec.minQuantity, Math.floor(rec.recommendedQuantity * Math.max(0.45, volumeRatio)));
        const budgetCap = Math.floor(Math.min(roleBudget, remainingBudget) / perAnimalLoad);
        let quantity = Math.min(rec.recommendedQuantity, scaledTarget, budgetCap);
        if (rec.role === 'schooling') {
          if (quantity < rec.minQuantity) return null;
          usedPrimarySchool = true;
        } else if (quantity < Math.max(1, rec.minQuantity)) {
          return null;
        }
        if (rec.role === 'snail') quantity = Math.min(quantity, volumeLiters >= 60 ? 2 : 1);
        remainingBudget -= quantity * perAnimalLoad;
        return { name: rec.name, quantity, role: rec.role, fish };
      })
      .filter((item): item is NonNullable<typeof item> => Boolean(item && item.quantity > 0));

    const riskItems: string[] = [];
    if (belowMinimum) {
      riskItems.push(isEn 
        ? `Current water: ~${volumeLiters}L / ${tankLengthCm || 'Not Set'}cm, below minimum requirement ${template.minVolumeLiters}L / ${template.minLengthCm}cm.`
        : `当前约 ${volumeLiters}L / ${tankLengthCm || '未设置'}cm，低于 ${template.name} 的最低要求 ${template.minVolumeLiters}L / ${template.minLengthCm}cm。`);
    }
    if (existingAnimalLoad > safeLoadBudget * 0.8) {
      riskItems.push(isEn ? 'Current livestock bioload is high; not recommended to add full stocking list.' : '当前已有动物负载偏高，应用方案时不建议继续加入完整生物组合。');
    }
    if (status !== 'unsuitable' && appliedSpecies.length === 0 && template.speciesRecommendations.length > 0) {
      riskItems.push(isEn ? 'Insufficient remaining space; only environment settings recommended, no new species added.' : '当前鱼缸剩余承载空间不足，方案只建议应用环境配置，暂不新增生物。');
    }

    const school = appliedSpecies.find(item => item.role === 'schooling');
    const omittedSecondSchool = template.speciesRecommendations.filter(item => item.role === 'schooling').length > 1 && status === 'caution';
    const autoFixes = [
      status === 'caution' && school ? (isEn ? `Adjusted for your ${volumeLiters}L tank: recommend ${school.name} ${school.quantity} pcs.` : `已根据你的 ${volumeLiters}L 鱼缸调整：建议 ${school.name} ${school.quantity} 条。`) : '',
      omittedSecondSchool ? (isEn ? 'Do not add a second schooling fish group to avoid overstocking multiple schools.' : '不建议同时加入第二种群游鱼，避免满配多个鱼群。') : '',
      existingAnimalLoad > 0 ? (isEn ? 'Reserved space for existing livestock in the tank.' : '已预留当前已有生物的承载空间。') : '',
    ].filter(Boolean);
    const statusLabel = status === 'suitable' 
      ? (isEn ? 'Suitable for active tank' : '适合当前鱼缸') 
      : status === 'caution' 
        ? (isEn ? 'Available, scaled list' : '可用，已缩减生物') 
        : (isEn ? 'Unsuitable for active tank' : '不适合当前鱼缸');
    const ctaLabel = status === 'suitable'
      ? (isEn ? 'Review planned livestock' : '评估方案内生物')
      : status === 'caution'
        ? (isEn ? 'Review adjusted livestock' : '评估调整后的生物')
        : (isEn ? 'Tank size too small' : '当前鱼缸偏小');

    return {
      template,
      status,
      statusLabel,
      statusTone: status === 'suitable' ? 'bg-[#1E3F4B]/10 text-[#1E3F4B]' : status === 'caution' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-600',
      currentVolumeLiters: volumeLiters,
      currentLengthCm: tankLengthCm,
      volumeRatio,
      summary: status === 'unsuitable'
        ? (isEn ? 'Current tank size is below requirements. Larger tank or smaller plan recommended.' : '当前鱼缸低于最低要求，建议更换更大鱼缸或选择更小方案。')
        : autoFixes.join(' ') || (isEn ? `Tank suitable, safe stocking combination generated for ${volumeLiters}L.` : `当前鱼缸可承接该方案，按 ${volumeLiters}L 水体生成安全组合。`),
      coreConfigSummary: `${template.baseSubstrate} · ${template.baseEquipment.slice(0, 2).join(' · ')}`,
      livestockSummary: appliedSpecies.length > 0 
        ? appliedSpecies.map(item => `${item.name} ${item.quantity}`).join(' · ') 
        : (isEn ? 'Environment setup only, no new species added' : '仅应用环境配置，暂不新增生物'),
      appliedSpecies,
      riskItems,
      autoFixes,
      canApply: status !== 'unsuitable',
      ctaLabel,
    };
  };
  const adaptedBuildPlans = localizedTemplates.map(template => adaptBuildTemplate(template, activeAquarium));
  const selectedAdaptedBuildPlan = adaptedBuildPlans.find(plan => plan.template.id === selectedBuildTemplate.id) || adaptedBuildPlans[0];
  const getTemplateEnvironmentSummary = (template: TankBuildTemplate) => {
    const heatText = template.equipmentSettings.heater ? (isEn ? 'Stable Heated' : '稳定加热') : (isEn ? 'Room Temp' : '室温可养');
    return `${template.waterType === 'Saltwater' ? (isEn ? 'Marine' : '海水') : (isEn ? 'Freshwater' : '淡水')} · ${template.temperatureRange[0]}-${template.temperatureRange[1]}°C · ${heatText}`;
  };
  const getTemplateLayoutSummary = (template: TankBuildTemplate) => {
    const plantNames = template.plants.map(getSpeciesDisplayName).slice(0, 2).join(isEn ? ', ' : '、') || (isEn ? 'Few plants' : '少量水草');
    const hardscapeNames = template.hardscape.map(getSpeciesDisplayName).slice(0, 2).join(isEn ? ', ' : '、') || (isEn ? 'Natural scape' : '自然造景');
    return `${template.substrate} · ${hardscapeNames} · ${plantNames}`;
  };
  const getTemplateLivestockSummary = (template: TankBuildTemplate) => (
    template.livestock.slice(0, 3).join(' · ') || (isEn ? 'Select species by plan' : '按方案选择生物')
  );
  const getTemplateEquipmentSummary = (template: TankBuildTemplate) => {
    const translateEquip = (name: string) => {
      if (!isEn) return name;
      if (name === '瀑布过滤') return 'HOB Filter';
      if (name === '桶滤') return 'Canister Filter';
      if (name === '上滤') return 'Top Filter';
      if (name === '海绵过滤') return 'Sponge Filter';
      if (name === '普通灯') return 'Standard Light';
      if (name === '水草灯') return 'Planted Light';
      if (name === '海水灯') return 'Marine Light';
      return name;
    };
    const equipment = [
      template.equipmentSettings.filter ? translateEquip(template.equipmentSettings.filter) : null,
      template.equipmentSettings.light ? translateEquip(template.equipmentSettings.light) : null,
      template.equipmentSettings.heater ? (isEn ? 'Heater' : '加热棒') : null,
      template.equipmentSettings.oxygen ? (isEn ? 'Aeration' : '氧气/气泡石') : null,
    ].filter(Boolean);
    return equipment.join(' · ') || template.equipment.slice(0, 2).map(translateEquip).join(' · ');
  };
  const getTemplateVisualImages = (template: TankBuildTemplate) => [
    ...template.hardscape,
    ...template.plants,
    ...(template.stockedSpecies.map(item => findStockSpeciesByName(item.name)?.id).filter(Boolean) as string[]),
  ]
    .map(value => fishData.find(fish => fish.id === value || fish.name === value)?.image)
    .filter(Boolean) as string[];

  // Search logic for Add Fish
  const searchQuery = fishSearchTerm.trim().toLowerCase();
  const searchResults = searchQuery
    ? fishData
      .filter(f => !isAquaticPlantSpecies(f) && !isHardscapeSpecies(f))
      .filter(f => f.name.toLowerCase().includes(searchQuery) || f.scientificName.toLowerCase().includes(searchQuery))
      .sort((a, b) => {
        const rank = (f: Fish) => f.name.toLowerCase() === searchQuery ? 0
          : f.scientificName.toLowerCase() === searchQuery ? 1
            : f.name.toLowerCase().startsWith(searchQuery) ? 2 : 3;
        return rank(a) - rank(b);
      })
      .slice(0, 24)
    : [];

  const recommendedFishes = recommendations.slice(0, 6);
  const addFishCandidatePool = SORTED_ADD_FISH_CANDIDATE_POOL;
  const categoryFishes = addFishCategory === 'all'
    ? (recommendedFishes.length > 0 ? recommendedFishes : addFishCandidatePool.slice(0, 48))
    : addFishCandidatePool.filter(fish => getAddFishCategory(fish) === addFishCategory).slice(0, 48);
  const addFishList = fishSearchTerm.trim() ? searchResults : categoryFishes;
  const selectedAddFishDetails = selectedAddFishItems
    .map(item => {
      const fish = fishData.find(candidate => candidate.id === item.fishId);
      return fish ? { ...item, fish } : null;
    })
    .filter((item): item is { fishId: string; quantity: number; entryDate: string; lifeStage?: LifeStage; fish: Fish } => Boolean(item));
  const selectedAddSpeciesCount = selectedAddFishDetails.length;
  const selectedAddTotalQuantity = selectedAddFishItems.reduce((sum, item) => sum + Math.max(1, item.quantity || 1), 0);
  const todayAddFishDate = format(new Date(), 'yyyy-MM-dd');
  const formatAddFishDateLabel = (dateValue: string) => {
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return isEn ? 'Today' : '今天';
    const formatted = format(date, 'yyyy/MM/dd');
    return dateValue === todayAddFishDate ? `${isEn ? 'Today' : '今天'} · ${formatted}` : formatted;
  };
  const updateSelectedAddFishItem = (fishId: string, patch: Partial<{ quantity: number; entryDate: string; lifeStage: LifeStage }>) => {
    resetAddFishAssessmentState();
    addFishOperationIdRef.current = '';
    setSelectedAddFishItems(prev => prev.map(item => (
      item.fishId === fishId
        ? { ...item, ...patch, quantity: Math.max(1, patch.quantity ?? item.quantity) }
        : item
    )));
  };
  const toggleSelectedAddFish = (fish: Fish) => {
    setAddFishSuccess(null);
    setAddFishDatePicker(null);
    resetAddFishAssessmentState();
    addFishOperationIdRef.current = '';
    setSelectedAddFishItems(prev => {
      if (prev.some(item => item.fishId === fish.id)) {
        return prev.filter(item => item.fishId !== fish.id);
      }
      return [...prev, { fishId: fish.id, quantity: 1, entryDate: format(new Date(), 'yyyy-MM-dd') }];
    });
  };
  const addFishIntro = additionIntent === 'record_existing'
    ? '选择现实中已经在这个鱼缸里的生物；保存后再显示风险，不会因判断结果阻止记录。'
    : activeAquarium.fishes.length === 0
      ? '当前为空缸，先选择想养的生物查看规划判断；此步骤不会写入鱼缸。'
      : '根据当前鱼缸状态评估想养的生物；只有实际入缸后才记录。';
  const getAddFishTags = (fish: Fish) => {
    const tags: string[] = [];
    const housing = getSpeciesHousingAuthority(fish, isEn);
    if (fish.difficulty === 'Easy') tags.push(isEn ? 'Beginner friendly' : '新手友好');
    if (fish.size === 'Small') tags.push(isEn ? 'Small species' : '小型生物');
    if (housing.source === 'reviewed') tags.push(housing.label);
    else if (housing.groupHousing) tags.push(isEn ? 'Flexible community option' : '后续好搭配');
    const toolTags = getToolFunctions(fish);
    tags.push(...toolTags.slice(0, 2));
    if (tags.length === 0) tags.push(fish.category);
    return Array.from(new Set(tags)).slice(0, 3);
  };
  const getAddFishReason = (fish: Fish) => {
    const recommendationReason = recommendationReasonById.get(fish.id);
    if (recommendationReason) return recommendationReason;
    const housing = getSpeciesHousingAuthority(fish, isEn);
    if (housing.solitaryRequired) return isEn ? 'Plan a separate housing setup before adding.' : '已审核资料建议单独规划缸位，先不要按普通混养鱼加入。';
    if (housing.minimumGroupSize) return isEn ? `Plan a group of at least ${housing.minimumGroupSize}; adding only one or two is not the safer long-term option.` : `建议按至少 ${housing.minimumGroupSize} 条/只规划群体；只加 1–2 条并不是更保守的长期方案。`;
    if (getLifeType(fish) === 'invertebrate') return isEn ? 'Useful for cleanup or observation, but still needs stable water.' : '适合作为清洁或观察生物，但仍需要稳定水质。';
    return isEn ? 'Review the tank fit first, then observe closely after any real addition.' : '先查看当前鱼缸适配，再决定实际加入；入缸后持续观察状态。';
  };
  const recommendationNames = currentFishesDetails.slice(0, 2).map(fish => fish.name).join('、');
  const singleOnlyFishes = currentFishesDetails.filter(fish => getSpeciesHousingAuthority(fish).solitaryRequired || getLifeType(fish) === 'reptile');
  const tankVolumeLiters = getTankVolumeLiters(activeAquarium);
  const currentBioLoadLiters = activeAquarium.fishes.reduce((sum, aqFish) => {
    const fish = fishData.find(item => item.id === aqFish.fishId);
    return sum + (fish ? getBioLoadLiters(fish) * Math.max(1, aqFish.quantity || 1) : 0);
  }, 0);
  const selectedPlantCount = settingsForm.plants?.length || 0;
  const settingsGrossVolumeLiters = getTankGrossVolumeLiters(settingsForm.dimensions);
  const settingsEstimatedWaterLiters = getEstimatedWaterVolumeLiters(settingsForm.dimensions);
  const settingsWaterType = settingsForm.waterType;
  const availablePlantOptions = settingsWaterType === 'Freshwater'
    ? plantOptions.filter(item => isSpeciesCompatibleWithWaterType(item, 'Freshwater'))
    : plantOptions;
  const availableHardscapeOptions = settingsWaterType === 'Freshwater'
    ? hardscapeOptions.filter(item => isSpeciesCompatibleWithWaterType(item, 'Freshwater'))
    : hardscapeOptions;
  const availableSubstrateOptions = settingsWaterType === 'Freshwater'
    ? substrateOptions.filter(option => option.value !== '珊瑚砂')
    : substrateOptions;
  const updateSettingsWaterType = (waterType: NonNullable<Aquarium['waterType']>) => {
    const keepFreshwaterOnly = waterType === 'Freshwater';
    setSettingsForm({
      ...settingsForm,
      waterType,
      substrate: keepFreshwaterOnly && settingsForm.substrate === '珊瑚砂' ? '无' : settingsForm.substrate,
      plants: keepFreshwaterOnly
        ? (settingsForm.plants || []).filter(value => {
            const species = fishData.find(item => item.id === value || item.name === value);
            return !species || isSpeciesCompatibleWithWaterType(species, 'Freshwater');
          })
        : settingsForm.plants,
      hardscape: keepFreshwaterOnly
        ? (settingsForm.hardscape || []).filter(value => {
            const species = fishData.find(item => item.id === value || item.name === value);
            return !species || isSpeciesCompatibleWithWaterType(species, 'Freshwater');
          })
        : settingsForm.hardscape,
    });
  };
  const visiblePlantOptions = isPlantListExpanded ? availablePlantOptions : availablePlantOptions.slice(0, 4);
  const hiddenPlantCount = Math.max(availablePlantOptions.length - visiblePlantOptions.length, 0);
  const selectedHardscapeCount = settingsForm.hardscape?.length || 0;
  const currentSubstrate = settingsForm.substrate || '无';
  const scapeOptions = [
    ...availableSubstrateOptions.map(option => ({
      type: 'substrate' as const,
      id: `substrate-${option.value}`,
      value: option.value,
      label: isEn ? option.labelEn : option.label,
      hint: isEn ? option.hintEn : option.hint,
    })),
    ...availableHardscapeOptions.map(item => ({
      type: 'hardscape' as const,
      id: `hardscape-${item.id}`,
      value: item.id,
      label: item.name,
      hint: item.scientificName,
      image: getSpeciesDisplayImage(item),
    })),
  ];
  const selectedScapeCount = (currentSubstrate !== '无' ? 1 : 0) + selectedHardscapeCount;
  const sortedScapeOptions = [...scapeOptions].sort((a, b) => {
    const aSelected = a.type === 'substrate'
      ? a.value === currentSubstrate
      : (settingsForm.hardscape || []).includes(a.value);
    const bSelected = b.type === 'substrate'
      ? b.value === currentSubstrate
      : (settingsForm.hardscape || []).includes(b.value);
    return Number(bSelected) - Number(aSelected);
  });
  const visibleScapeOptions = isScapeListExpanded ? sortedScapeOptions : sortedScapeOptions.slice(0, 4);
  const hiddenScapeCount = Math.max(sortedScapeOptions.length - visibleScapeOptions.length, 0);
  const selectedPlantNames = (settingsForm.plants || [])
    .map(value => fishData.find(item => item.id === value || item.name === value)?.name || value)
    .slice(0, 3);
  const selectedHardscapeNames = (settingsForm.hardscape || [])
    .map(value => fishData.find(item => item.id === value || item.name === value)?.name || value)
    .slice(0, 3);
  const configuredSettingCount = [
    settingsForm.waterType,
    settingsForm.targetTemperature,
    settingsEstimatedWaterLiters > 0,
    currentSubstrate !== '无',
    selectedPlantCount > 0,
    selectedHardscapeCount > 0,
    settingsForm.equipment?.filter,
    settingsForm.equipment?.light,
    settingsForm.equipment?.heater,
    settingsForm.equipment?.oxygen,
  ].filter(Boolean).length;
  const settingItems: Array<{
    id: NonNullable<typeof activeSettingsPanel>;
    title: string;
    summary: string;
    configured: boolean;
  }> = [
    {
      id: 'size',
      title: isEn ? 'Dimensions' : '尺寸',
      summary: settingsEstimatedWaterLiters > 0
        ? `${settingsForm.dimensions?.length || '--'}x${settingsForm.dimensions?.width || '--'}x${settingsForm.dimensions?.height || '--'}cm · ${isEn ? `~${Math.round(settingsEstimatedWaterLiters)}L` : `约 ${settingsEstimatedWaterLiters}L`}`
        : (isEn ? 'Incomplete dimensions' : '长宽高未完整填写'),
      configured: Boolean(settingsForm.dimensions?.length && settingsForm.dimensions?.width && settingsForm.dimensions?.height),
    },
    {
      id: 'parameters',
      title: isEn ? 'Parameters' : '参数',
      summary: [
        settingsForm.waterType ? (settingsForm.waterType === 'Saltwater' ? (isEn ? 'Marine' : '海水') : (isEn ? 'Freshwater' : '淡水')) : (isEn ? 'Water type unknown' : '水体未记录'),
        settingsForm.targetTemperature ? `${isEn ? 'Target ' : '目标 '}${settingsForm.targetTemperature}°C` : (isEn ? 'Target temperature unknown' : '目标温度未记录'),
        settingsForm.ph ? `pH ${settingsForm.ph}` : null,
        settingsForm.hardnessDgh ? `GH ${settingsForm.hardnessDgh} dGH` : null,
      ].filter(Boolean).join(' · '),
      configured: Boolean(settingsForm.waterType && settingsForm.targetTemperature),
    },
    {
      id: 'substrate',
      title: isEn ? 'Substrate' : '底砂',
      summary: currentSubstrate !== '无' || selectedHardscapeNames.length > 0
        ? [currentSubstrate !== '无' ? (isEn ? (substrateOptions.find(opt => opt.value === currentSubstrate)?.labelEn || currentSubstrate) : currentSubstrate) : null, ...selectedHardscapeNames].filter(Boolean).join(isEn ? ', ' : '、')
        : (isEn ? 'No substrate or hardscape selected' : '未选择底砂或造景'),
      configured: currentSubstrate !== '无' || selectedHardscapeCount > 0,
    },
    {
      id: 'plants',
      title: isEn ? 'Plants' : '水草',
      summary: selectedPlantNames.length > 0 ? selectedPlantNames.join(isEn ? ', ' : '、') : (isEn ? 'No plants selected' : '未选择水草'),
      configured: selectedPlantCount > 0,
    },
    {
      id: 'lighting',
      title: isEn ? 'Lighting' : '灯光',
      summary: settingsForm.equipment?.light && settingsForm.equipment.light !== '无' 
        ? (isEn ? (t(`aquarium.${lightOptionKeys[settingsForm.equipment.light] || 'none'}`) || settingsForm.equipment.light) : settingsForm.equipment.light) 
        : (isEn ? 'No lighting selected' : '未选择灯光'),
      configured: Boolean(settingsForm.equipment?.light && settingsForm.equipment.light !== '无'),
    },
    {
      id: 'equipment',
      title: isEn ? 'Equipment' : '设备',
      summary: [
        settingsForm.equipment?.filter && settingsForm.equipment.filter !== '无' 
          ? (isEn ? (t(`aquarium.${filterOptionKeys[settingsForm.equipment.filter] || 'none'}`) || settingsForm.equipment.filter) : settingsForm.equipment.filter) 
          : null,
        settingsForm.equipment?.heater ? (isEn ? 'Heater' : '加热棒') : null,
        settingsForm.equipment?.oxygen ? (isEn ? 'Aeration' : '氧气/气泡石') : null,
      ].filter(Boolean).join(isEn ? ', ' : '、') || (isEn ? 'No filter or auxiliary equipment selected' : '未选择过滤或辅助设备'),
      configured: Boolean(
        (settingsForm.equipment?.filter && settingsForm.equipment.filter !== '无')
        || settingsForm.equipment?.heater
        || settingsForm.equipment?.oxygen
      ),
    },
  ];
  const renderSettingsPanel = (panel: NonNullable<typeof activeSettingsPanel>) => {
    if (panel === 'size') {
      return (
        <div className="space-y-4 py-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              {[
                { label: '40cm · 20L', length: '40', width: '25', height: '20' },
                { label: '45cm · 34L', length: '45', width: '30', height: '25' },
                { label: '50cm · 45L', length: '50', width: '30', height: '30' },
                { label: '60cm · 63L', length: '60', width: '30', height: '35' },
                { label: '75cm · 90L', length: '75', width: '40', height: '30' },
              ].map(preset => {
                const isSelected =
                  String(settingsForm.dimensions?.length || '') === preset.length &&
                  String(settingsForm.dimensions?.width || '') === preset.width &&
                  String(settingsForm.dimensions?.height || '') === preset.height;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setSettingsForm({ ...settingsForm, dimensions: { length: preset.length, width: preset.width, height: preset.height } })}
                    className={`!h-auto !min-h-0 pb-1 text-[11.5px] tabular-nums transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-b-[1.5px] border-[#0EA5E9] font-medium text-[#162A33]'
                        : 'text-[#8FA3AC] hover:text-[#162A33]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
            <div className="flex items-baseline gap-1.5 tabular-nums">
              <span className="text-[10.5px] text-[#92A6B0]">{isEn ? 'Est. water' : '实际水量'}</span>
              <span className="text-[22px] font-extralight leading-none text-[#162A33]">
                {settingsEstimatedWaterLiters > 0 ? <SlidingNumber value={settingsEstimatedWaterLiters} /> : '—'}
              </span>
              <span className="text-[11px] text-[#92A6B0]">L</span>
              {settingsGrossVolumeLiters > 0 && (
                <span className="ml-1 text-[10.5px] text-[#92A6B0]">/ 理论 {settingsGrossVolumeLiters}L</span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-5">
            {dimensionFields.map(item => (
              <label key={item.key} className="block min-w-0 border-b border-[#162A33]/14 pb-1.5">
                <span className="text-[10.5px] text-[#92A6B0]">{item.label} (cm)</span>
                <input
                  type="number"
                  inputMode="decimal"
                  placeholder="--"
                  value={(settingsForm.dimensions as any)?.[item.key] || ''}
                  onChange={e => setSettingsForm({
                    ...settingsForm,
                    dimensions: {
                      length: settingsForm.dimensions?.length || '',
                      width: settingsForm.dimensions?.width || '',
                      height: settingsForm.dimensions?.height || '',
                      [item.key]: e.target.value,
                    }
                  })}
                  className="mt-0.5 w-full min-w-0 bg-transparent text-[15px] font-normal tabular-nums text-[#162A33] outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />
              </label>
            ))}
          </div>
        </div>
      );
    }

    if (panel === 'parameters') {
      return (
        <div className="space-y-5 py-1">
          {/* Water Type — Bare Underline Switch (zero boxy cards!) */}
          <div>
            <div className="mb-2 text-[10.5px] text-[#92A6B0]">{isEn ? 'Water type' : '水体类型'}</div>
            <div className="flex items-center gap-6">
              {[
                { value: 'Freshwater', label: isEn ? 'Freshwater' : '淡水 · 观赏鱼' },
                { value: 'Saltwater', label: isEn ? 'Saltwater' : '海水 · 珊瑚生物' },
              ].map(option => {
                const selected = settingsForm.waterType === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => updateSettingsWaterType(option.value as NonNullable<Aquarium['waterType']>)}
                    className={`!h-auto !min-h-0 pb-1 text-[12.5px] transition-colors cursor-pointer ${
                      selected
                        ? 'border-b-[1.5px] border-[#0EA5E9] font-medium text-[#162A33]'
                        : 'text-[#8FA3AC] hover:text-[#162A33]'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Target Temp — Bare Underline Presets + Light Inline Custom Input */}
          <div className="border-t border-[#162A33]/[0.07] pt-4">
            <div className="mb-2.5 flex items-baseline justify-between gap-2">
              <span className="text-[10.5px] text-[#92A6B0]">{isEn ? 'Target temp' : '目标水温'}</span>
              <div className="inline-flex items-baseline gap-1 border-b border-[#162A33]/15 pb-0.5">
                <input
                  type="number"
                  inputMode="decimal"
                  value={settingsForm.targetTemperature || ''}
                  onChange={e => setSettingsForm({ ...settingsForm, targetTemperature: e.target.value })}
                  placeholder="25"
                  className="w-10 bg-transparent text-right text-[18px] font-light text-[#162A33] outline-none tabular-nums [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
                <span className="text-[11px] text-[#92A6B0]">°C</span>
              </div>
            </div>
            <div className="flex items-center justify-between gap-2">
              {[22, 24, 25, 26, 28].map(temp => {
                const selected = settingsForm.targetTemperature === String(temp);
                return (
                  <button
                    key={temp}
                    type="button"
                    onClick={() => setSettingsForm({ ...settingsForm, targetTemperature: String(temp) })}
                    className={`!h-auto !min-h-0 pb-1 text-[12px] tabular-nums transition-colors cursor-pointer ${
                      selected
                        ? 'border-b-[1.5px] border-[#0EA5E9] font-medium text-[#162A33]'
                        : 'text-[#8FA3AC] hover:text-[#162A33]'
                    }`}
                  >
                    {temp}°
                  </button>
                );
              })}
            </div>
          </div>

          {/* pH & GH — Bare Side-by-Side Hairline Inputs (zero gray boxes!) */}
          <div className="grid grid-cols-2 gap-6 border-t border-[#162A33]/[0.07] pt-4">
            <label className="block min-w-0 border-b border-[#162A33]/14 pb-1.5">
              <span className="text-[10.5px] text-[#92A6B0]">{isEn ? 'Measured pH (opt)' : '实测 pH（选填）'}</span>
              <input
                type="number"
                inputMode="decimal"
                min="0"
                max="14"
                step="0.1"
                value={settingsForm.ph || ''}
                onChange={e => setSettingsForm({ ...settingsForm, ph: e.target.value })}
                placeholder="7.0"
                className="mt-0.5 w-full bg-transparent text-[14px] font-normal text-[#162A33] outline-none tabular-nums [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />
            </label>
            <label className="block min-w-0 border-b border-[#162A33]/14 pb-1.5">
              <span className="text-[10.5px] text-[#92A6B0]">{isEn ? 'Hardness GH (opt)' : '总硬度 GH（选填）'}</span>
              <input
                type="number"
                inputMode="decimal"
                min="0"
                max="100"
                step="0.5"
                value={settingsForm.hardnessDgh || ''}
                onChange={e => setSettingsForm({ ...settingsForm, hardnessDgh: e.target.value })}
                placeholder={isEn ? 'Optional' : '未测可留空'}
                className="mt-0.5 w-full bg-transparent text-[14px] font-normal text-[#162A33] outline-none tabular-nums [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />
            </label>
          </div>
        </div>
      );
    }

    if (panel === 'substrate') {
      const currentHardscape = settingsForm.hardscape || [];
      const q = scapeSearch.trim().toLowerCase();
      const filteredScape = sortedScapeOptions.filter(option => {
        if (scapeTypeFilter !== 'all' && option.type !== scapeTypeFilter) return false;
        if (!q) return true;
        return `${option.label} ${option.hint || ''} ${option.value}`.toLowerCase().includes(q);
      });
      const shownScape = q || scapeTypeFilter !== 'all' || isScapeListExpanded
        ? filteredScape
        : filteredScape.slice(0, 8);
      return (
        <div className="space-y-3 py-1">
          {/* Selected inline bare summary */}
          {(currentSubstrate !== '无' || currentHardscape.length > 0) && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
              <span className="text-[#92A6B0]">{isEn ? 'Selected:' : '已选'}</span>
              {currentSubstrate !== '无' && (
                <button
                  type="button"
                  onClick={() => setSettingsForm({ ...settingsForm, substrate: '无' })}
                  className="inline-flex !h-auto !min-h-0 items-center gap-1 font-medium text-[#0369A1] hover:text-[#162A33] cursor-pointer"
                >
                  <span>底砂·{currentSubstrate}</span>
                  <X className="h-3 w-3 opacity-70" />
                </button>
              )}
              {currentHardscape.map(val => {
                const label = sortedScapeOptions.find(o => o.value === val)?.label || val;
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setSettingsForm({ ...settingsForm, hardscape: currentHardscape.filter(v => v !== val) })}
                    className="inline-flex !h-auto !min-h-0 items-center gap-1 text-[#162A33] hover:text-rose-600 cursor-pointer"
                  >
                    <span>{label}</span>
                    <X className="h-3 w-3 opacity-60" />
                  </button>
                );
              })}
            </div>
          )}

          {/* Hairline search + bare underline filter */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#162A33]/12 pb-2">
            <div className="flex min-w-[140px] flex-1 items-center gap-1.5">
              <Search className="h-3.5 w-3.5 shrink-0 text-[#92A6B0]" />
              <input
                type="text"
                value={scapeSearch}
                onChange={e => setScapeSearch(e.target.value)}
                placeholder={isEn ? 'Search substrate or hardscape…' : '搜底砂或造景，如 水草泥、沉木'}
                className="w-full min-w-0 bg-transparent text-[12px] text-[#162A33] placeholder:text-[#92A6B0] outline-none"
              />
              {scapeSearch && (
                <button type="button" onClick={() => setScapeSearch('')} className="!h-auto !min-h-0 text-[#92A6B0] hover:text-[#162A33] cursor-pointer">
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <div className="flex items-center gap-3 text-[11px]">
              {([
                { key: 'all', label: isEn ? 'All' : '全部' },
                { key: 'substrate', label: isEn ? 'Substrate' : '底砂' },
                { key: 'hardscape', label: isEn ? 'Hardscape' : '硬景' },
              ] as const).map(tab => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setScapeTypeFilter(tab.key)}
                  className={`!h-auto !min-h-0 pb-0.5 transition-colors cursor-pointer ${
                    scapeTypeFilter === tab.key
                      ? 'border-b-[1.5px] border-[#0EA5E9] font-medium text-[#162A33]'
                      : 'text-[#8FA3AC] hover:text-[#162A33]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Responsive 1-col mobile / 2-col desktop list — zero "大..." truncation & zero nested scroll */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 divide-y divide-[#162A33]/[0.06]">
            {shownScape.map(option => {
              const isSelected = option.type === 'substrate'
                ? option.value === currentSubstrate
                : currentHardscape.includes(option.value);
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => {
                    if (option.type === 'substrate') {
                      setSettingsForm({ ...settingsForm, substrate: option.value });
                      return;
                    }
                    setSettingsForm({
                      ...settingsForm,
                      hardscape: isSelected
                        ? currentHardscape.filter(value => value !== option.value)
                        : [...currentHardscape, option.value]
                    });
                  }}
                  className="flex !h-auto !min-h-0 w-full min-w-0 items-center justify-between gap-3 py-2.5 text-left transition-colors hover:text-[#0369A1] cursor-pointer"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    {option.type === 'hardscape' ? (
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden">
                        <ResilientImage src={getSpeciesDisplayImage(option)} alt={option.label} className="h-7 w-7 object-contain" />
                      </span>
                    ) : (
                      <span className={`h-5 w-5 shrink-0 rounded-full border ${
                        option.value === '无' ? 'border-dashed border-[#162A33]/30 bg-white' :
                        option.value === '水草泥' || option.value === '黑金沙' ? 'border-stone-700 bg-stone-800' :
                        option.value === '溪流砂' || option.value === '碎石' || option.value === '鹅卵石' ? 'border-stone-400 bg-stone-300' :
                        option.value === '珊瑚砂' || option.value === '化妆砂' ? 'border-amber-200 bg-amber-50' :
                        option.value === '陶粒' ? 'border-orange-600 bg-orange-500' :
                        'border-amber-300 bg-amber-200'
                      }`} />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className={`truncate text-[13px] ${isSelected ? 'font-medium text-[#162A33]' : 'text-[#536A74]'}`}>
                        {option.label}
                      </div>
                      <div className="text-[10.5px] text-[#92A6B0]">
                        {option.type === 'substrate' ? (isEn ? 'Substrate' : '底砂') : (isEn ? 'Hardscape' : '硬景')}
                      </div>
                    </div>
                  </div>
                  <span className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full text-[9.5px] ${
                    isSelected ? 'bg-[#162A33] text-white' : 'border border-[#162A33]/20 text-transparent'
                  }`}>
                    ✓
                  </span>
                </button>
              );
            })}
            {shownScape.length === 0 && (
              <p className="col-span-full py-6 text-center text-[11.5px] text-[#92A6B0]">
                {isEn ? 'No matching options' : '没有找到匹配的底砂或造景'}
              </p>
            )}
          </div>

          {!q && scapeTypeFilter === 'all' && filteredScape.length > 8 && (
            <button
              type="button"
              onClick={() => setIsScapeListExpanded(prev => !prev)}
              className="!h-auto !min-h-0 text-[11px] text-[#0369A1] hover:text-[#162A33] cursor-pointer"
            >
              {isScapeListExpanded ? '收起更多' : `展开全部 (${filteredScape.length})`}
            </button>
          )}
        </div>
      );
    }

    if (panel === 'plants') {
      const current = settingsForm.plants || [];
      const rawPlant = plantSearch.trim();
      const q = rawPlant.toLowerCase();
      const filteredPlants = availablePlantOptions.filter(plant => {
        if (!q) return true;
        return `${plant.name} ${plant.scientificName || ''}`.toLowerCase().includes(q);
      });
      const hasExactPlantMatch = rawPlant
        ? availablePlantOptions.some(p => p.name.toLowerCase() === q || p.id.toLowerCase() === q)
          || current.some(val => val.toLowerCase() === q)
        : true;
      const canAddCustomPlant = Boolean(rawPlant) && !hasExactPlantMatch;
      const shownPlants = q || isPlantListExpanded ? filteredPlants : filteredPlants.slice(0, 8);
      return (
        <div className="space-y-3 py-1">
          {current.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
              <span className="text-[#92A6B0]">{isEn ? `Selected (${current.length}):` : `已选 (${current.length})`}</span>
              {current.map(val => {
                const plantObj = availablePlantOptions.find(p => p.id === val || p.name === val);
                const label = plantObj?.name || val;
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setSettingsForm({ ...settingsForm, plants: current.filter(p => p !== val && p !== plantObj?.id && p !== plantObj?.name) })}
                    className="inline-flex !h-auto !min-h-0 items-center gap-1 font-medium text-[#0369A1] hover:text-rose-600 cursor-pointer"
                  >
                    <span>{label}</span>
                    <X className="h-3 w-3 opacity-70" />
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex items-center gap-1.5 border-b border-[#162A33]/12 pb-2">
            <Search className="h-3.5 w-3.5 shrink-0 text-[#92A6B0]" />
            <input
              type="text"
              value={plantSearch}
              onChange={e => setPlantSearch(e.target.value)}
              placeholder={isEn ? 'Search plants, e.g. Anubias, Moss…' : '搜水草名，如 水榕、莫斯、红宫廷'}
              className="w-full min-w-0 bg-transparent text-[12px] text-[#162A33] placeholder:text-[#92A6B0] outline-none"
            />
            {plantSearch && (
              <button type="button" onClick={() => setPlantSearch('')} className="!h-auto !min-h-0 text-[#92A6B0] hover:text-[#162A33] cursor-pointer">
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {canAddCustomPlant && (
            <button
              type="button"
              onClick={() => {
                setSettingsForm({
                  ...settingsForm,
                  plants: [...current, rawPlant],
                });
                setPlantSearch('');
              }}
              className="flex !h-auto !min-h-0 w-full items-center justify-between gap-2 rounded-xl border border-dashed border-[#0C7489]/35 bg-[#F2F7F8]/80 px-3 py-2 text-left text-[12px] font-medium text-[#0C7489] transition hover:bg-[#EBF5F7] cursor-pointer"
            >
              <span className="truncate">
                {isEn ? `+ Add custom plant "${rawPlant}"` : `＋ 添加未收录水草「${rawPlant}」`}
              </span>
              <span className="shrink-0 text-[10.5px] opacity-75">
                {isEn ? 'Custom' : '自定义'}
              </span>
            </button>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 divide-y divide-[#162A33]/[0.06]">
            {shownPlants.map(plant => {
              const isSelected = current.includes(plant.id) || current.includes(plant.name);
              return (
                <button
                  key={plant.id}
                  type="button"
                  onClick={() => {
                    setSettingsForm({
                      ...settingsForm,
                      plants: isSelected
                        ? current.filter(p => p !== plant.id && p !== plant.name)
                        : [...current, plant.id]
                    });
                  }}
                  className="flex !h-auto !min-h-0 w-full min-w-0 items-center justify-between gap-3 py-2.5 text-left transition-colors hover:text-[#0369A1] cursor-pointer"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden">
                      <ResilientImage src={getSpeciesDisplayImage(plant)} alt={plant.name} className="h-7 w-7 object-contain" />
                    </span>
                    <span className={`min-w-0 flex-1 truncate text-[13px] ${isSelected ? 'font-medium text-[#162A33]' : 'text-[#536A74]'}`}>
                      {plant.name}
                    </span>
                  </div>
                  <span className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full text-[9.5px] ${
                    isSelected ? 'bg-[#162A33] text-white' : 'border border-[#162A33]/20 text-transparent'
                  }`}>
                    ✓
                  </span>
                </button>
              );
            })}
            {shownPlants.length === 0 && (
              <p className="col-span-full py-6 text-center text-[11.5px] text-[#92A6B0]">
                {isEn ? 'No matching plants' : '没有找到匹配的水草'}
              </p>
            )}
          </div>

          {!q && filteredPlants.length > 8 && (
            <button
              type="button"
              onClick={() => setIsPlantListExpanded(prev => !prev)}
              className="!h-auto !min-h-0 text-[11px] text-[#0369A1] hover:text-[#162A33] cursor-pointer"
            >
              {isPlantListExpanded ? '收起更多' : `展开全部 (${filteredPlants.length})`}
            </button>
          )}
        </div>
      );
    }

    if (panel === 'lighting') {
      return (
        <div className="divide-y divide-[#162A33]/[0.07] py-1">
          {['无', '普通灯', '水草灯', '海水灯'].map(option => {
            const selected = settingsForm.equipment?.light === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => setSettingsForm({
                  ...settingsForm,
                  equipment: { ...(settingsForm.equipment || {}), light: option as any }
                })}
                className="flex !h-auto !min-h-0 w-full items-center justify-between py-3 text-left transition-colors hover:text-[#0369A1] cursor-pointer"
              >
                <span className={`text-[13px] ${selected ? 'font-medium text-[#162A33]' : 'text-[#536A74]'}`}>
                  {option}
                </span>
                <span className={`flex h-4 w-4 items-center justify-center rounded-full text-[9px] ${
                  selected ? 'bg-[#162A33] text-white' : 'border border-[#162A33]/20 text-transparent'
                }`}>
                  ✓
                </span>
              </button>
            );
          })}
        </div>
      );
    }

    return (
      <div className="space-y-4 py-1">
        <div>
          <div className="mb-2 text-[10.5px] text-[#92A6B0]">{isEn ? 'Filter system' : '过滤方式（单选）'}</div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {['无', '瀑布过滤', '桶滤', '上滤', '海绵过滤'].map(option => {
              const selected = settingsForm.equipment?.filter === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setSettingsForm({
                    ...settingsForm,
                    equipment: { ...(settingsForm.equipment || {}), filter: option as any }
                  })}
                  className={`!h-auto !min-h-0 pb-1 text-[12.5px] transition-colors cursor-pointer ${
                    selected
                      ? 'border-b-[1.5px] border-[#0EA5E9] font-medium text-[#162A33]'
                      : 'text-[#8FA3AC] hover:text-[#162A33]'
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>

        <div className="divide-y divide-[#162A33]/[0.07] border-t border-[#162A33]/[0.07]">
          {[
            { key: 'heater', label: isEn ? 'Heater' : '恒温加热棒', desc: isEn ? 'Recommended for tropical fish' : '低温或热带鱼建议开启' },
            { key: 'oxygen', label: isEn ? 'Air pump / Airstone' : '增氧 / 气泡石', desc: isEn ? 'Helpful for high stocking or shrimp' : '高密度或虾缸可开启' },
          ].map(device => {
            const isSelected = Boolean((settingsForm.equipment as any)?.[device.key]);
            return (
              <button
                key={device.key}
                type="button"
                onClick={() => setSettingsForm({
                  ...settingsForm,
                  equipment: {
                    ...(settingsForm.equipment || {}),
                    [device.key]: !isSelected
                  }
                })}
                className="flex !h-auto !min-h-0 w-full items-center justify-between py-3 text-left transition-colors cursor-pointer"
              >
                <div>
                  <div className="flex items-center gap-2 text-[13px] text-[#162A33]">
                    <span className={`h-1.5 w-1.5 rounded-full ${isSelected ? 'bg-[#0EA5E9]' : 'bg-[#162A33]/18'}`} />
                    <span className={isSelected ? 'font-medium' : 'font-normal text-[#536A74]'}>{device.label}</span>
                  </div>
                  <div className="mt-0.5 pl-3.5 text-[10.5px] text-[#92A6B0]">{device.desc}</div>
                </div>
                <span className={`text-[11.5px] ${isSelected ? 'font-medium text-[#0369A1]' : 'text-[#92A6B0]'}`}>
                  {isSelected ? (isEn ? 'On' : '已开启') : (isEn ? 'Off' : '未开启')}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  };
  const recommendationHint = singleOnlyFishes.length > 0
    ? `缸内有${singleOnlyFishes.slice(0, 2).map(fish => fish.name).join('、')}这类更适合单养的生物，以下只作为同水体低风险参考。`
    : tankVolumeLiters > 0 && currentBioLoadLiters >= tankVolumeLiters * 0.9
      ? `当前鱼缸约 ${tankVolumeLiters}L，负载偏高，以下仅展示较低风险候选，添加前建议先减密度或升级鱼缸。`
      : currentFishesDetails.length > 0
        ? `已根据缸内${recommendationNames}${currentFishesDetails.length > 2 ? '等生物' : ''}的水温、pH、体型、性格和鱼缸容量筛选。`
        : '当前为空缸，优先推荐新手友好、后续好混养的起步生物。';
  const noRecommendationHint = singleOnlyFishes.length > 0
    ? `${singleOnlyFishes.slice(0, 2).map(fish => fish.name).join('、')}更适合单独饲养，当前不建议继续新增混养生物。`
    : tankVolumeLiters > 0 && currentBioLoadLiters >= tankVolumeLiters * 0.9
      ? `当前鱼缸约 ${tankVolumeLiters}L，生物负载已经偏高，先不要继续加鱼会更安全。`
      : '已为你列出常见适合入缸物种，可在上方直接搜索或按分类挑选。';
  const archiveOwnedById = new Map<string, {
    fish: Fish;
    quantity: number;
    acquiredDate: string;
    source: 'stocked' | 'plant' | 'hardscape' | 'substrate';
  }>();

  activeAquarium.fishes.forEach(aqFish => {
    const fish = fishData.find(item => item.id === aqFish.fishId);
    if (!fish) return;
    const existing = archiveOwnedById.get(fish.id);
    archiveOwnedById.set(fish.id, {
      fish,
      quantity: (existing?.quantity || 0) + Math.max(1, aqFish.quantity || 1),
      acquiredDate: existing?.acquiredDate || aqFish.entryDate,
      source: 'stocked',
    });
  });

  (activeAquarium.plants || []).forEach(value => {
    const plant = fishData.find(item => (item.id === value || item.name === value) && isAquaticPlantSpecies(item));
    if (!plant || archiveOwnedById.has(plant.id)) return;
    archiveOwnedById.set(plant.id, {
      fish: plant,
      quantity: 1,
      acquiredDate: activeAquarium.lastWaterChangeDate || new Date().toISOString(),
      source: 'plant',
    });
  });

  const substrateSpecies = getSubstrateArchiveSpecies(activeAquarium.substrate);
  if (substrateSpecies && !archiveOwnedById.has(substrateSpecies.id)) {
    archiveOwnedById.set(substrateSpecies.id, {
      fish: substrateSpecies,
      quantity: 1,
      acquiredDate: activeAquarium.lastWaterChangeDate || new Date().toISOString(),
      source: 'substrate',
    });
  }

  (activeAquarium.hardscape || []).forEach(value => {
    const hardscape = fishData.find(item => (item.id === value || item.name === value) && isHardscapeSpecies(item));
    if (!hardscape || archiveOwnedById.has(hardscape.id)) return;
    archiveOwnedById.set(hardscape.id, {
      fish: hardscape,
      quantity: 1,
      acquiredDate: activeAquarium.lastWaterChangeDate || new Date().toISOString(),
      source: 'hardscape',
    });
  });

  const activeConfiguredSettingCount = [
    activeAquarium.dimensions?.length && activeAquarium.dimensions?.width && activeAquarium.dimensions?.height,
    activeAquarium.waterType,
    activeAquarium.targetTemperature,
    activeAquarium.substrate,
    (activeAquarium.plants || []).length > 0,
    (activeAquarium.hardscape || []).length > 0,
    activeAquarium.equipment?.filter,
    activeAquarium.equipment?.light,
    typeof activeAquarium.equipment?.heater === 'boolean',
    typeof activeAquarium.equipment?.oxygen === 'boolean',
  ].filter(Boolean).length;
  type TankConfiguredContentItem = {
    id: string;
    fish: Fish | null;
    name: string;
    category: string;
    quantity: number;
    acquiredDate: string;
    source: 'stocked' | 'plant' | 'hardscape' | 'substrate' | 'equipment';
    description: string;
  };
  const tankConfiguredContentItems: TankConfiguredContentItem[] = Array.from(archiveOwnedById.values()).map(item => ({
    id: `${item.source}-${item.fish.id}`,
    fish: item.fish,
    name: item.fish.name,
    category: getArchiveCategory(item.fish),
    quantity: item.quantity,
    acquiredDate: item.acquiredDate,
    source: item.source,
    description: item.source === 'stocked'
      ? `数量 ${item.quantity}`
      : item.source === 'plant'
        ? '已配置水草'
        : item.source === 'substrate'
          ? (isEn ? 'Current Substrate' : '当前底砂')
          : (isEn ? 'Configured Hardscape' : '已配置造景'),
  }));
  if (activeAquarium.substrate && activeAquarium.substrate !== '无' && !tankConfiguredContentItems.some(item => item.category === '底砂' || item.category === 'Substrate')) {
    const substrateMeta = substrateOptions.find(item => item.value === activeAquarium.substrate);
    tankConfiguredContentItems.push({
      id: `substrate-${activeAquarium.substrate}`,
      fish: null,
      name: isEn ? (substrateMeta?.labelEn || activeAquarium.substrate) : (substrateMeta?.label || activeAquarium.substrate),
      category: isEn ? 'Substrate' : '底砂',
      quantity: 1,
      acquiredDate: activeAquarium.lastWaterChangeDate || new Date().toISOString(),
      source: 'substrate',
      description: substrateMeta ? (isEn ? `Current Substrate · ${substrateMeta.hintEn}` : `当前底砂 · ${substrateMeta.hint}`) : (isEn ? 'Current substrate setup' : '当前底砂配置'),
    });
  }
  const equipmentSummaryItems = [
    activeAquarium.equipment?.filter && (isEn 
      ? `Filter: ${t(`aquarium.${filterOptionKeys[activeAquarium.equipment.filter] || 'none'}`) || activeAquarium.equipment.filter}`
      : (isEn ? `Filter: ${getFilterLocalized(activeAquarium.equipment.filter, true)}` : `过滤：${activeAquarium.equipment.filter}`)),
    activeAquarium.equipment?.light && (isEn 
      ? `Lighting: ${t(`aquarium.${lightOptionKeys[activeAquarium.equipment.light] || 'none'}`) || activeAquarium.equipment.light}`
      : (isEn ? `Light: ${getLightLocalized(activeAquarium.equipment.light, true)}` : `灯光：${activeAquarium.equipment.light}`)),
    typeof activeAquarium.equipment?.heater === 'boolean' && (activeAquarium.equipment.heater 
      ? (isEn ? 'Heater: On' : '加热棒：已开启') 
      : (isEn ? 'Heater: Off' : '加热棒：未开启')),
    typeof activeAquarium.equipment?.oxygen === 'boolean' && (activeAquarium.equipment.oxygen 
      ? (isEn ? 'Aeration: On' : '氧气：已开启') 
      : (isEn ? 'Aeration: Off' : '氧气：未开启')),
  ].filter(Boolean) as string[];
  if (equipmentSummaryItems.length > 0) {
    tankConfiguredContentItems.push({
      id: 'equipment-summary',
      fish: null,
      name: isEn ? 'Equipment Setup' : '设备配置',
      category: isEn ? 'Equipment' : '设备',
      quantity: equipmentSummaryItems.length,
      acquiredDate: activeAquarium.lastWaterChangeDate || new Date().toISOString(),
      source: 'equipment',
      description: equipmentSummaryItems.slice(0, 2).join(' · '),
    });
  }
  const ownedArchivePreviewItems = tankConfiguredContentItems
    .filter(item => item.fish)
    .slice(0, 4);
  const hasEnvironmentContent = tankConfiguredContentItems.some(item => ['水草', '底砂', '造景', '设备'].includes(item.category));
  // Water change calculation
  const shortestCycle = currentFishesDetails.length > 0 ? Math.min(...currentFishesDetails.map(f => f.waterChangeCycle)) : 7;
  const lastChangeDate = activeAquarium.lastWaterChangeDate ? new Date(activeAquarium.lastWaterChangeDate) : null;
  const nextChangeDate = lastChangeDate ? addDays(lastChangeDate, shortestCycle) : null;
  const daysUntilChange = nextChangeDate ? differenceInDays(nextChangeDate, new Date()) : null;
  const isChangeOverdue = daysUntilChange !== null && daysUntilChange < 0;
  const scorePatrolRecord = findDailyPatrolRecord(diagnosisRecords, activeAquarium.id);

  const calculateHealthScore = () => {
    if (!activeAquarium) return 100;
    let score = 100;
    
    // Deduct for overdue water change
    if (isChangeOverdue) {
      score -= Math.min(Math.abs(daysUntilChange || 0) * 5, 30); // up to 30 points
    }

    // Deduct for conflicts
    if (conflicts.length > 0) {
      score -= conflicts.length * 15;
    }

    // Deduct for temperature mismatch (simplified)
    if (activeAquarium.targetTemperature) {
      const temp = parseInt(activeAquarium.targetTemperature);
      if (temp < 20 || temp > 30) {
        score -= 10;
      }
    }

    if (scorePatrolRecord?.riskCode === 'high') score -= 25;
    else if (scorePatrolRecord?.riskCode === 'medium') score -= 10;
    else if (scorePatrolRecord?.riskCode === 'unknown') score -= 5;

    return Math.max(0, score);
  };

  const healthScore = calculateHealthScore();
  const waterChangedToday = (activeAquarium.waterChangeHistory || []).includes(format(new Date(), 'yyyy-MM-dd'));
  const waterChangeHistory = activeAquarium.waterChangeHistory || [];
  const latestWaterChangeDate = waterChangeHistory.length > 0
    ? waterChangeHistory[waterChangeHistory.length - 1]
    : activeAquarium.lastWaterChangeDate
      ? format(new Date(activeAquarium.lastWaterChangeDate), 'yyyy-MM-dd')
      : '';
  const nextSuggestedWaterChangeDate = latestWaterChangeDate
    ? format(addDays(new Date(latestWaterChangeDate), shortestCycle), 'yyyy/MM/dd')
    : '暂无';
  const selectedWaterDateHasRecord = waterChangeHistory.includes(selectedWaterChangeDate);
  const totalStockedQuantity = activeAquarium.fishes.reduce((sum, fish) => sum + Math.max(1, fish.quantity || 1), 0);
  const stockedSpeciesCount = new Set(activeAquarium.fishes.map(fish => fish.fishId)).size;
  const tankLength = Number(activeAquarium.dimensions?.length) || Number((activeAquarium as any).lengthCm) || 0;
  const tankWidth = Number(activeAquarium.dimensions?.width) || Number((activeAquarium as any).widthCm) || 0;
  const tankHeight = Number(activeAquarium.dimensions?.height) || Number((activeAquarium as any).heightCm) || 0;
  const hasValidDims = tankLength > 0 && tankWidth > 0 && tankHeight > 0;
  const dimsLabel = hasValidDims ? `${tankLength}×${tankWidth}×${tankHeight} cm` : '标准造景缸';
  const rawVolume = Number((activeAquarium as any).volumeLiters) || (hasValidDims ? Math.round((tankLength * tankWidth * tankHeight) / 1000) : 64);
  const safeVolume = Number.isFinite(rawVolume) && rawVolume > 0 ? rawVolume : 64;
  const hasStockedAnimals = totalStockedQuantity > 0;
  const hasDimensionConfig = Boolean(
    activeAquarium.dimensions?.length
    && activeAquarium.dimensions?.width
    && activeAquarium.dimensions?.height
  );
  const hasWaterConfig = Boolean(activeAquarium.waterType && activeAquarium.targetTemperature);
  const hasEquipmentConfig = Boolean(
    activeAquarium.equipment?.filter
    || activeAquarium.equipment?.light
    || typeof activeAquarium.equipment?.heater === 'boolean'
    || typeof activeAquarium.equipment?.oxygen === 'boolean'
  );
  const isBasicConfigComplete = hasDimensionConfig && hasWaterConfig && hasEquipmentConfig;
  const hasAppliedBuildPlan = Boolean(
    activeAquarium.substrate
    || (activeAquarium.plants?.length || 0) > 0
    || (activeAquarium.hardscape?.length || 0) > 0
  );
  const configSummaryText = isBasicConfigComplete
    ? `${activeAquarium.dimensions?.length}x${activeAquarium.dimensions?.width}x${activeAquarium.dimensions?.height}cm · ${activeAquarium.waterType === 'Saltwater' ? '海水' : '淡水'} · ${activeAquarium.targetTemperature}℃`
    : '先确认尺寸、水体、温度和设备。';
  const hasFishLikeSpecies = currentFishesDetails.some(fish => ['freshwaterFish', 'saltwaterFish', 'reptile'].includes(getLifeType(fish)));
  const hasOnlyInvertebrates = hasStockedAnimals && !hasFishLikeSpecies && currentFishesDetails.some(fish => getLifeType(fish) === 'invertebrate');
  const tankHealthStatus = healthScore < 60 || conflicts.length > 0 ? '风险' : healthScore < 80 || isChangeOverdue || (daysUntilChange !== null && daysUntilChange <= 1) ? '提醒' : '正常';
  const waterTaskStatus: TodayTaskStatus = waterChangedToday ? '已完成' : isChangeOverdue ? '建议处理' : daysUntilChange !== null && daysUntilChange <= 1 ? '待处理' : '观察';
  const feedingTaskStatus: TodayTaskStatus = !hasStockedAnimals ? '观察' : fedToday ? '已完成' : '观察';
  const heaterNeedsAttention = heaterSpeciesCount > 0 && !activeAquarium.equipment?.heater;
  const equipmentTaskStatus: TodayTaskStatus = heaterNeedsAttention ? '建议处理' : '已完成';
  const observeTaskStatus: TodayTaskStatus = conflicts.length > 0 ? '建议处理' : '观察';
  const diagnosisTankSummary = getDiagnosisTankSummary();
  const activeDiagnosisProblemType: DiagnosisProblemType = isDiagnosisProblemType(diagnosisIssueType) ? diagnosisIssueType : '巡检';
  const activeDiagnosisQuestions = getDiagnosisQuestions(activeDiagnosisProblemType, diagnosisQuizAnswers);
  const activeDiagnosisQuestion = activeDiagnosisQuestions[diagnosisQuestionIndex];
  const activeDiagnosisQuestionPresentation = activeDiagnosisQuestion ? getDiagnosisQuestionPresentation(activeDiagnosisQuestion, isEn) : null;
  const activeDiagnosisProblemPresentation = getDiagnosisProblemPresentation(activeDiagnosisProblemType, isEn);
  const currentDiagnosisAnswer = activeDiagnosisQuestion ? diagnosisQuizAnswers[activeDiagnosisQuestion.id] || '' : '';
  const isDailyCheckQuiz = diagnosisMode === 'quiz' && activeDiagnosisProblemType === '巡检';
  const dailyCheckRequiredQuestions = activeDiagnosisQuestions.filter(question => !question.optionalText);
  const dailyCheckAnsweredCount = dailyCheckRequiredQuestions.filter(question => Boolean(diagnosisQuizAnswers[question.id])).length;
  const isDailyCheckReady = dailyCheckRequiredQuestions.length > 0
    && dailyCheckAnsweredCount === dailyCheckRequiredQuestions.length;
  const hasUnsavedDiagnosisDraft = !isDiagnosisRecordSaved
    && Object.values(diagnosisQuizAnswers).some(value => value.trim().length > 0);
  const requestDiagnosisClose = () => {
    if (hasUnsavedDiagnosisDraft) {
      setIsDiagnosisExitConfirmOpen(true);
      return;
    }
    setIsDiagnosisOpen(false);
    setDiagnosisReturnRoute(null);
    setDiagnosisReviewId(null);
  };
  const discardDiagnosisDraftAndClose = () => {
    setDiagnosisQuizAnswers({});
    setDiagnosisText('');
    setDiagnosisFullText('');
    setDiagnosisSaveMessage('');
    setDiagnosisSaveError('');
    setIsDiagnosisRecordSaving(false);
    setIsDiagnosisRecordSaved(false);
    setDiagnosisMode('home');
    setIsDiagnosisExitConfirmOpen(false);
    setIsDiagnosisOpen(false);
    setDiagnosisReturnRoute(null);
    setDiagnosisReviewId(null);
  };
  const diagnosisProgressPercent = activeDiagnosisQuestions.length > 0
    ? ((diagnosisQuestionIndex + 1) / activeDiagnosisQuestions.length) * 100
    : 0;
  const recentDiagnosisRecords = diagnosisRecords
    .filter(record => record.aquariumId === diagnosisTankSummary.aquariumId)
    .slice(0, 3);
  const todayTaskCount = [
    waterTaskStatus,
    equipmentTaskStatus,
    observeTaskStatus,
  ]
    .filter(status => status === '待处理' || status === '建议处理').length;
  const waterChangeOverdueDays = isChangeOverdue ? Math.abs(daysUntilChange || 0) : 0;
  const dailyAdviceMissingData = [
    ...(!latestWaterChangeDate ? ['上次换水记录'] : []),
    ...(!activeAquarium.targetTemperature ? ['当前水温'] : []),
  ];
  const knownRiskLevel = conflicts.length >= 3 ? 'high' : conflicts.length > 0 ? 'medium' : 'none_recorded';
  const todayDailyCheckRecord = scorePatrolRecord;
  const patrolStreak = (() => {
    const timestamps = Array.from(new Set(
      (diagnosisRecords || [])
        .filter(r => r.problemType === '巡检' && r.createdAt)
        .map(r => new Date(r.createdAt || '').setHours(0, 0, 0, 0))
    )).sort((a, b) => a - b);
    let longest = 0;
    let curr = 0;
    let prev = 0;
    timestamps.forEach(ts => {
      curr = prev && ts - prev === 86400000 ? curr + 1 : 1;
      longest = Math.max(longest, curr);
      prev = ts;
    });
    return longest || (todayDailyCheckRecord ? 1 : 0);
  })();
  const unresolvedPatrol = todayDailyCheckRecord && ['high', 'medium', 'unknown'].includes(todayDailyCheckRecord.riskCode || 'unknown')
    ? todayDailyCheckRecord
    : null;
  const blockingCompatibilityRisk = tankRiskItems.find(item => item.severity === 'danger');
  const overdueCareReminder = activeCareReminders.find(reminder => getCareReminderStatus(reminder) === 'overdue');
  const todayCareReminder = activeCareReminders.find(reminder => getCareReminderStatus(reminder) === 'today');
  const batchCareSignal = getAquariumBatchCareSignal(activeAquarium.fishes, Boolean(isEn));
  const batchCareSpecies = batchCareSignal
    ? fishData.find(item => item.id === activeAquarium.fishes.find(record => record.id === batchCareSignal.speciesRecordId)?.fishId)
    : undefined;
  const batchCareSpeciesName = batchCareSpecies ? getSpeciesNameLocalized(batchCareSpecies, Boolean(isEn)) : '';
  const batchCareReason = batchCareSignal
    ? `${batchCareSpeciesName ? `${batchCareSpeciesName}：` : ''}${batchCareSignal.reason}`
    : '';

  let dailyActionTask: DailyActionTask;
  if (unresolvedPatrol) {
    dailyActionTask = {
      id: unresolvedPatrol.diagnosisId,
      actionType: 'urgent_recovery',
      title: '继续处理今天发现的异常',
      priority: 'high',
      reason: unresolvedPatrol.resultSummary || '今天的巡检仍有需要继续观察或处理的异常。',
      evidence: '来自今天保存的每日鱼缸检查',
      primaryLabel: '继续处理异常',
      targetId: unresolvedPatrol.diagnosisId,
      trigger: { type: 'user_reported_abnormality', source: 'user_observation' },
    };
  } else if (blockingCompatibilityRisk) {
    dailyActionTask = {
      id: `compatibility-${activeAquarium.id}`,
      actionType: 'compatibility_review',
      title: '先处理缸内混养风险',
      priority: 'high',
      reason: blockingCompatibilityRisk.title,
      evidence: blockingCompatibilityRisk.detail,
      primaryLabel: '查看混养风险',
      trigger: { type: 'new_species_added', source: 'aquarium_stock' },
    };
  } else if (overdueCareReminder) {
    dailyActionTask = {
      id: overdueCareReminder.id,
      actionType: 'care_plan',
      title: overdueCareReminder.title,
      priority: 'high',
      reason: '这项养护计划已经逾期，今天先完成并记录结果。',
      evidence: `计划日期：${format(new Date(overdueCareReminder.scheduledFor), 'yyyy/MM/dd')}`,
      primaryLabel: '查看操作指引',
      targetId: overdueCareReminder.id,
      trigger: { type: 'maintenance_overdue', source: 'maintenance_schedule' },
    };
  } else if (!waterChangedToday && isChangeOverdue) {
    dailyActionTask = {
      id: `water-change-${activeAquarium.id}`,
      actionType: 'water_change',
      title: '记录本次换水',
      priority: 'high',
      reason: `换水计划已逾期 ${waterChangeOverdueDays} 天。`,
      evidence: latestWaterChangeDate ? `上次换水：${latestWaterChangeDate}` : '还没有可用的上次换水记录',
      primaryLabel: '记录本次换水',
      trigger: { type: 'maintenance_overdue', source: latestWaterChangeDate ? 'water_change_record' : 'maintenance_schedule' },
    };
  } else if (todayCareReminder) {
    dailyActionTask = {
      id: todayCareReminder.id,
      actionType: 'care_plan',
      title: todayCareReminder.title,
      priority: 'medium',
      reason: '这项养护计划今天到期。',
      evidence: `计划日期：${format(new Date(todayCareReminder.scheduledFor), 'yyyy/MM/dd')}`,
      primaryLabel: '查看操作指引',
      targetId: todayCareReminder.id,
      trigger: { type: 'maintenance_due', source: 'maintenance_schedule' },
    };
  } else if (!waterChangedToday && daysUntilChange !== null && daysUntilChange <= 1) {
    dailyActionTask = {
      id: `water-change-${activeAquarium.id}`,
      actionType: 'water_change',
      title: '记录本次换水',
      priority: 'medium',
      reason: '换水计划今天需要处理。',
      evidence: latestWaterChangeDate ? `上次换水：${latestWaterChangeDate}` : '还没有可用的上次换水记录',
      primaryLabel: '记录本次换水',
      trigger: { type: 'maintenance_due', source: latestWaterChangeDate ? 'water_change_record' : 'maintenance_schedule' },
    };
  } else if (!todayDailyCheckRecord) {
    dailyActionTask = {
      id: `daily-check-${activeAquarium.id}`,
      actionType: 'daily_check',
      title: batchCareSignal
        ? (isEn ? `Check ${batchCareSpeciesName || 'livestock'} today` : `今天重点观察${batchCareSpeciesName || '缸内生物'}`)
        : (isEn ? 'Complete today’s aquarium check' : '完成今天的鱼缸检查'),
      priority: batchCareSignal?.priority === 'important' ? 'medium' : 'normal',
      reason: batchCareSignal
        ? batchCareReason
        : (isEn ? 'No aquarium check has been recorded for today.' : '今天还没有记录鱼群、水面和气味是否正常。'),
      evidence: batchCareSignal
        ? (isEn ? 'Based on the recorded life or reproductive stage and today’s missing check.' : '基于已记录体态与今天尚未完成的巡检')
        : (isEn ? 'No aquarium check is recorded for this tank today.' : '当前鱼缸今天没有巡检记录'),
      primaryLabel: batchCareSignal
        ? (isEn ? 'Start focused check' : '开始重点观察')
        : (isEn ? 'Start today’s check' : '开始今日检查'),
      trigger: {
        type: 'scheduled_task',
        source: 'user_observation',
        value: batchCareSignal ? { lifeStageSignal: batchCareSignal.code } : undefined,
      },
    };
  } else if (batchCareSignal) {
    dailyActionTask = {
      id: `life-stage-${batchCareSignal.speciesRecordId}-${batchCareSignal.code}`,
      actionType: 'life_stage_observation',
      title: batchCareSignal.title,
      priority: batchCareSignal.priority === 'important' ? 'medium' : 'normal',
      reason: batchCareReason,
      evidence: isEn ? 'Based on the life and reproductive states you recorded.' : '基于你记录的生长阶段与繁殖状态',
      primaryLabel: isEn ? 'View observation focus' : '查看观察重点',
      targetId: batchCareSignal.speciesRecordId,
      trigger: {
        type: 'scheduled_task',
        source: 'aquarium_stock',
        value: { lifeStageSignal: batchCareSignal.code },
      },
    };
  } else {
    dailyActionTask = {
      id: `routine-${activeAquarium.id}`,
      actionType: 'routine',
      title: '今天没有必须处理',
      priority: 'normal',
      reason: '今日检查已完成，当前没有到期计划或阻断级风险。',
      evidence: '基于今天的巡检、养护计划和混养规则记录',
      trigger: { type: 'scheduled_task', source: 'aquarium_stock' },
    };
  }

  const dailyActionLevel: AquariumStatusLevel = ['urgent_recovery', 'compatibility_review'].includes(dailyActionTask.actionType)
    ? 'urgent'
    : dailyActionTask.priority === 'high' || dailyActionTask.priority === 'medium'
      ? 'needs_attention'
      : 'normal';
  const dailyActionViewModel: DailyActionViewModel = {
    level: dailyActionLevel,
    label: dailyActionLevel === 'urgent' ? '优先处理' : dailyActionLevel === 'needs_attention' ? '今天完成' : dailyActionTask.actionType === 'routine' ? '已完成' : '今日待办',
    sourceLabel: dailyActionTask.actionType === 'care_plan' || dailyActionTask.actionType === 'water_change' ? '基于养护记录' : dailyActionTask.actionType === 'urgent_recovery' || dailyActionTask.actionType === 'daily_check' ? '基于巡检记录' : '基于鱼缸规则',
    status: {
      pendingTaskCount: dailyActionTask.actionType === 'routine' ? 0 : 1,
      maintenanceStatus: waterChangedToday ? 'normal' : isChangeOverdue ? 'overdue' : daysUntilChange !== null && daysUntilChange <= 1 ? 'due' : 'normal',
      knownRiskLevel,
      dataStatus: dailyAdviceMissingData.length === 0 ? 'sufficient' : dailyAdviceMissingData.length >= 2 ? 'insufficient' : 'partial',
      missingData: dailyAdviceMissingData,
    },
    task: dailyActionTask,
    reasoning: [
      dailyActionTask.evidence,
      conflicts.length > 0 ? `当前记录了 ${conflicts.length} 条混养提醒。` : '当前没有阻断级混养记录。',
      dailyAdviceMissingData.length > 0 ? `尚缺：${dailyAdviceMissingData.join('、')}。` : '关键维护信息已有记录。',
    ],
  };
  const aquariumAgeDays = activeAquarium.startedAt
    ? Math.max(0, differenceInDays(new Date(), new Date(activeAquarium.startedAt)))
    : 0;
  const confirmAquariumStartedAt = async (startedAt: string) => {
    if (!startedAt || isSavingStartedAt) return;
    setIsSavingStartedAt(true);
    try {
      const repository = await getCurrentAquaGuideRepository();
      const saved = await repository.saveAquarium({
        ...activeAquarium,
        startedAt,
        startedAtSource: 'user',
        startedAtConfirmedAt: new Date().toISOString(),
      });
      setAquariums(current => current.map(item => item.id === saved.id ? saved : item));
      showToast(isEn ? 'Aquarium start date confirmed.' : '建缸日期已确认。');
    } finally {
      setIsSavingStartedAt(false);
    }
  };
  const localTemperatureHint = weatherStatus === 'ready' && localWeather?.temperatureC !== undefined
    ? `室外约 ${Math.round(localWeather.temperatureC)}°C，`
    : '';
  const feedingDescription = fedToday
    ? `已记录今日喂食，继续观察抢食和残饵。`
    : hasOnlyInvertebrates
      ? '以藻类和残饵为主，少量补充即可，避免过量坏水。'
      : '按鱼只状态少量投喂，2-3 分钟内吃完即可，不必机械固定每天同量。';
  const recommendedActionCandidates: Array<{
    id: string;
    title: string;
    status: ActionCenterStatus;
    description: string;
    actionText: string;
    icon: ReactNode;
    onAction: () => void;
    tone?: 'normal' | 'warning' | 'danger' | 'info' | 'muted';
  }> = hasStockedAnimals
    ? []
    : [
        ...(!isBasicConfigComplete ? [{
          id: 'setupAquarium',
          title: '完善鱼缸配置',
          status: '建议处理' as ActionCenterStatus,
          description: '补齐尺寸、温度和设备。',
          actionText: '去设置',
          icon: <Settings className="h-4 w-4" />,
          onAction: () => openAquariumSettings(),
          tone: 'warning' as const,
        }] : []),
        ...(isBasicConfigComplete ? [{
          id: 'buildPlan',
          title: hasAppliedBuildPlan ? '查看当前方案' : '选择搭建方案',
          status: hasAppliedBuildPlan ? '已完成' as ActionCenterStatus : '观察' as ActionCenterStatus,
          description: hasAppliedBuildPlan ? '可更换或调整方案。' : '先确定底床、设备和生物上限。',
          actionText: hasAppliedBuildPlan ? '查看方案' : '选方案',
          icon: <Layers3 className="h-4 w-4" />,
          onAction: () => setIsBuildPlanOpen(true),
        }] : []),
      ].slice(0, 1);
  const nextStepMessage = !hasStockedAnimals
    ? isBasicConfigComplete && hasAppliedBuildPlan
      ? '下一步可以添加生物。'
      : isBasicConfigComplete
        ? '先选一个安全搭建方向。'
        : '先把基础配置补齐。'
    : todayTaskCount > 0
      ? `今天有 ${todayTaskCount} 项建议处理。`
      : '今天暂无紧急任务，可以正常观察。';
  const dailyCheckStatus = !todayDailyCheckRecord
    ? (isEn ? 'Not Checked Today' : '今日未检查')
    : todayDailyCheckRecord.riskCode === 'high' || todayDailyCheckRecord.riskCode === 'medium' || todayDailyCheckRecord.riskCode === 'unknown'
      ? (isEn ? 'Re-check Recommended' : '建议重新检查')
      : (isEn ? 'Checked Today' : '今日已检查');
  const commonActions = [
    {
      id: 'dailyTankCheck',
      label: isEn ? 'Daily Tank Check' : '每日鱼缸检查',
      description: dailyCheckStatus,
      icon: <Activity className="h-4 w-4" />,
      onClick: handleOpenDiagnosis,
      tone: dailyCheckStatus === '建议重新检查' || dailyCheckStatus === 'Re-check Recommended' ? 'warning' as const : todayDailyCheckRecord ? 'normal' as const : 'info' as const,
      active: Boolean(todayDailyCheckRecord),
    },
    {
      id: 'recordWaterChange',
      label: isEn ? (waterChangedToday ? 'Undo Water Change' : 'Record Water Change') : (waterChangedToday ? '撤回换水记录' : '记录本次换水'),
      description: isEn ? (waterChangedToday ? 'Recorded Today' : "Save today's water change") : (waterChangedToday ? '今日已记录' : '保存今天的换水记录'),
      icon: <Droplets className="h-4 w-4" />,
      onClick: () => void handleTankWaterChange().catch(error => showToast('换水记录没有保存成功。', 'error')),
      tone: waterChangedToday ? 'normal' as const : waterTaskStatus === '建议处理' || waterTaskStatus === '待处理' ? 'warning' as const : 'info' as const,
      active: waterChangedToday,
    },
    {
      id: 'recordFeeding',
      label: isEn ? (fedToday ? 'Undo Feeding Record' : 'Record Feeding') : (fedToday ? '撤回喂食记录' : '记录本次喂食'),
      description: isEn ? (hasStockedAnimals ? (fedToday ? 'Recorded Today' : "Save today's feeding") : 'Add Livestock First') : (hasStockedAnimals ? (fedToday ? '今日已记录' : '保存今天的喂食记录') : '添加生物后使用'),
      icon: <Heart className="h-4 w-4" />,
      onClick: async () => {
        if (!hasStockedAnimals) {
          showToast(isEn ? 'No livestock in tank yet, add animals to record feeding.' : '鱼缸内还没有生物，添加后才能记录喂食', 'error');
          return;
        }
        const next = !fedToday;
        const todayKey = getLocalDayKey(new Date());
        const isRecordToday = (record: LocalEventRecord) => {
          if (record.aquariumId !== activeId) return false;
          const d = new Date(record.createdAt);
          return Number.isFinite(d.getTime()) && getLocalDayKey(d) === todayKey;
        };
        const todayRecords = feedingRecords.filter(isRecordToday);
        const createdRecord: LocalEventRecord = {
          id: Math.random().toString(36).substring(2, 9),
          aquariumId: activeId,
          createdAt: new Date().toISOString(),
          type: 'feeding',
          note: '喂食记录',
        };
        try {
          if (next) {
            await persistCareTimelineEvent({
              aquariumId: activeId,
              eventType: 'feeding',
              title: '记录喂食',
              payload: {},
              occurredAt: createdRecord.createdAt,
              sourceType: 'feeding_record',
              sourceId: createdRecord.id,
              isInferred: false,
            });
          } else {
            await Promise.all(todayRecords.map(record => removeCareTimelineEventBySource(activeId, 'feeding_record', record.id)));
          }
          const nextRecords = next
            ? [...feedingRecords, createdRecord]
            : feedingRecords.filter(record => !isRecordToday(record));
          setFeedingRecords(nextRecords);
          setFedToday(next);
          if (await resolveRepositoryMode() === 'local') patchLocalAppState({ feedingRecords: nextRecords });
          const msg = next
            ? (isEn ? `Recorded feeding: ${format(new Date(), 'HH:mm')}` : `已记录今日喂食（${format(new Date(), 'HH:mm')}）`)
            : (isEn ? 'Undid feeding record' : '已撤回今日喂食记录');
          setTankActionMessage(msg);
          showToast(msg, 'success');
        } catch {
          showToast(isEn ? 'Feeding record could not be saved.' : '喂食记录没有保存成功。', 'error');
        }
      },
      tone: !hasStockedAnimals ? 'muted' as const : fedToday ? 'normal' as const : 'info' as const,
      active: fedToday,
    },
    {
      id: 'recordExistingSpecies',
      label: isEn ? 'Record Existing Livestock' : '记录已有生物',
      description: isEn ? 'Record what is already in the aquarium' : '记录鱼缸里已经有的生物',
      icon: <Plus className="h-4 w-4" />,
      onClick: () => openSpeciesAddition('record_existing'),
      tone: 'normal' as const,
    },
    {
      id: 'planSpecies',
      label: isEn ? 'Plan Livestock' : '规划想养的生物',
      description: isEn ? 'Review risks before adding' : '查看加入前的风险',
      icon: <BookOpen className="h-4 w-4" />,
      onClick: () => openSpeciesAddition('planned_addition'),
      tone: 'info' as const,
    },
    {
      id: 'smartRecommend',
      label: isEn ? 'AI Tank Copilot' : 'AI 建缸助手',
      description: isEn ? 'Set goal, fill info, view plan' : '说目标，补条件，看方案',
      icon: <Sparkles className="h-4 w-4" />,
      onClick: () => openTankBuildCopilot(),
      tone: 'normal' as const,
    },
    {
      id: 'viewRecords',
      label: isEn ? 'View Care Logs' : '查看养护记录',
      description: isEn ? 'Feeding, water-change and check records' : '查看喂食、换水和检查记录',
      icon: <Calendar className="h-4 w-4" />,
      onClick: () => setIsCalendarOpen(true),
      tone: 'info' as const,
    },
    {
      id: 'waterTrend',
      label: isEn ? 'Water Quality Trends' : '水质走势',
      description: isEn ? 'pH, temp stability and 7-day sparkline' : '实测 pH、水温与 7 日稳定性走势',
      icon: <Activity className="h-4 w-4" />,
      onClick: () => setIsWaterTrendOpen(true),
      tone: 'info' as const,
    },
  ];
  const visibleAquariumActions = commonActions.map(action => ({
    ...action,
    onClick: () => {
      trackSessionEvent('aquarium_primary_action_clicked', { action: action.id, status: action.active ? 'active' : 'available', entry: 'aquarium-home' });
      action.onClick();
    },
  }));
  const markPriorityTask = (id: string, status: RiskReminderStatusCode) => {
    setPriorityTaskStatus(prev => {
      const next = { ...prev, [id]: status };
      patchLocalAppState({ riskReminderState: next }, { debounce: true });
      return next;
    });
  };
  const riskReminderCount = Math.max(1, conflicts.length || todayTaskCount || (healthScore < 85 ? 1 : 0));
  const riskReminders = [
    ...(hasStockedAnimals ? [{
      id: 'observeBreathing',
      level: isEn ? (healthScore < 60 ? 'Urgent' : 'Observe') : (healthScore < 60 ? '紧急' : '建议观察'),
      title: isEn ? 'Observe breathing' : '观察鱼的呼吸状态',
      reason: isEn ? 'Surface gasping, rapid breathing, or bottom resting may need follow-up.' : '如果鱼浮头、急促呼吸或趴缸，可能需要处理。',
      actionText: getRiskReminderStatusLabel(priorityTaskStatus.observeBreathing, isEn) || (isEn ? 'Start observation' : '开始观察'),
      isDone: isRiskReminderDone(priorityTaskStatus.observeBreathing),
      tone: healthScore < 60 ? 'danger' : 'warning',
      onClick: () => setIsObservationOpen(true),
    }] : []),
    ...(conflicts.length > 0 ? [{
      id: 'viewMixingRisk',
      level: isEn ? 'Compatibility reminder' : '混养提醒',
      title: isEn ? 'Review compatibility risk' : '查看混养风险',
      reason: isEn ? `There are ${totalStockedQuantity} animals in this aquarium. Review size, temperament, and space conflicts.` : `当前鱼缸内已有 ${totalStockedQuantity} 只/条生物，建议检查体型、性情或空间冲突。`,
      actionText: getRiskReminderStatusLabel(priorityTaskStatus.viewMixingRisk, isEn) || (isEn ? 'Review risk' : '查看混养风险'),
      isDone: isRiskReminderDone(priorityTaskStatus.viewMixingRisk),
      tone: 'warning',
      onClick: () => {
        focusInlineTankRisks();
        markPriorityTask('viewMixingRisk', 'reviewed');
      },
    }] : []),
    ...((healthScore < 85 || isChangeOverdue) ? [{
      id: 'checkWater',
      level: isEn ? 'Check suggested' : '建议检查',
      title: isEn ? 'Check water condition' : '检查水体状态',
      reason: isEn ? 'If the water turns white or green or develops an odor, continue to the water-quality check.' : '如果水发白、发绿、有异味，再进入水质诊断。',
      actionText: isEn ? 'Start water check' : '开始水质自查',
      isDone: false,
      tone: 'info',
      onClick: () => {
        handleOpenDiagnosisWithType('水质异常');
      },
    }] : []),
  ];
  const structuredDiagnosis = diagnosisResult;
  const diagnosisVisualModel = structuredDiagnosis ? (() => {
    const deterministicResult: DiagnosisOutput = {
      riskLevel: structuredDiagnosis.riskLevel,
      riskLabel: structuredDiagnosis.risk,
      summary: structuredDiagnosis.verdict,
      currentAction: structuredDiagnosis.currentAction,
      actions: structuredDiagnosis.actions,
      avoidActions: structuredDiagnosis.avoid,
      possibleCauses: structuredDiagnosis.reasons,
      observeItems: structuredDiagnosis.observe,
      missingInfo: structuredDiagnosis.missing,
      evidence: structuredDiagnosis.evidence,
      keyMetrics: structuredDiagnosis.keyMetrics,
      matchedRules: structuredDiagnosis.matchedRules,
      matchedArticles: [],
      nextCheckAt: structuredDiagnosis.nextCheckAt,
    };
    const model = buildDiagnosisVisualResult({
      result: deterministicResult,
      answers: diagnosisQuizAnswers,
      aquariumName: diagnosisAquarium?.name || (isEn ? 'Current aquarium' : '当前鱼缸'),
      livestock: getDiagnosisLivestock(diagnosisAquarium).map(item => item.fish),
      primaryActionLabel: diagnosisIssueType === '巡检' && dailyCheckArticles[0]
        ? (isEn ? 'View recovery steps' : '查看补救步骤')
        : diagnosisIssueType === '巡检'
          ? todayDailyCheckRecord ? (isEn ? 'Update today’s record' : '更新今天记录') : (isEn ? 'Save today’s record' : '保存今天记录')
          : (isEn ? 'Save this diagnosis' : '保存本次诊断'),
      primaryActionType: diagnosisIssueType === '巡检' && dailyCheckArticles[0] ? 'dialog' : 'mutation',
      isEnglish: isEn,
    });
    if (dailyCheckInterpretation) {
      model.detailSections.push({
        id: 'interpretation',
        title: isEn ? 'Additional interpretation' : '补充解读',
        items: [dailyCheckInterpretation.summary, ...dailyCheckInterpretation.reasoning, dailyCheckInterpretation.disclaimer].filter(Boolean),
      });
    }
    return model;
  })() : null;
  const handleVisualDiagnosisPrimary = async () => {
    const saved = await handleSaveDiagnosisRecord();
    if (!saved) return;
    if (diagnosisReturnRoute) {
      const returnRoute = diagnosisReturnRoute;
      setDiagnosisReturnRoute(null);
      setDiagnosisReviewId(null);
      setIsDiagnosisOpen(false);
      routeNavigate(returnRoute);
      return;
    }
    if (diagnosisIssueType === '巡检' && dailyCheckArticles[0] && structuredDiagnosis) {
      setSelectedDailyCheckArticle(dailyCheckArticles[0]);
      trackSessionEvent('remedy_article_opened', { action: 'open', status: structuredDiagnosis.riskLevel, entry: 'daily-check-result' });
    }
  };

  // Source/tank-bound settings task reuses exactly the canonical editor and
  // save handler without mounting the heavy aquarium scene/dashboard.
  const tankSettingsParams = new URLSearchParams(routeLocation.search);
  const requestedSettingsTankId = tankSettingsParams.get('tank') || '';
  const requestedReturn = getCompatibilityReturnAfterTankSettings(
    tankSettingsParams.get('returnTo'), requestedSettingsTankId,
  );
  const directSettingsPanel = /^#settings-(size|parameters|equipment)$/.exec(routeLocation.hash)?.[1] as
    | 'size' | 'parameters' | 'equipment' | undefined;
  const isDirectCompatibilitySettingsTask = Boolean(
    requestedSettingsTankId && requestedReturn && directSettingsPanel,
  );
  const exactSettingsTank = aquariums.find(item => item.id === requestedSettingsTankId);
  const settingsDialog = (
        <AquariumSettingsDialog
          isEn={isEn}
          t={t}
          isSettingsOpen={isSettingsOpen}
          setIsSettingsOpen={(next: boolean) => {
            setIsSettingsOpen(next);
            if (!next && isDirectCompatibilitySettingsTask && requestedReturn && !isSettingsSaving) {
              routeNavigate(requestedReturn, { replace: true });
            }
          }}
          settingsForm={settingsForm}
          settingsEstimatedWaterLiters={settingsEstimatedWaterLiters}
          configuredSettingCount={configuredSettingCount}
          settingsBodyRef={settingsBodyRef}
          settingItems={settingItems}
          activeSettingsPanel={activeSettingsPanel}
          settingPanelRefs={settingPanelRefs}
          openSettingsPanel={openSettingsPanel}
          renderSettingsPanel={renderSettingsPanel}
          handleSaveAquariumSettings={handleSaveAquariumSettings}
          isSettingsSaving={isSettingsSaving}
        />
  );
  if (isDirectCompatibilitySettingsTask) {
    const canEditExactTank = Boolean(exactSettingsTank && activeAquarium?.id === requestedSettingsTankId);
    return (
      <main data-ui-block="aquarium-direct-settings-task"
        className="mx-auto min-h-[55vh] w-full max-w-3xl px-4 py-6 sm:px-7">
        <header className="flex items-center gap-3">
          <button type="button" aria-label={isEn ? 'Back to compatibility' : '返回混养判断'}
            title={isEn ? 'Back to compatibility' : '返回混养判断'}
            onClick={() => routeNavigate(requestedReturn!, { replace: true })}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-800">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-500">{isEn ? 'Complete tank details' : '补全目标鱼缸信息'}</p>
            <h1 className="truncate text-lg font-extrabold text-slate-900">
              {exactSettingsTank?.name || (isEn ? 'Loading selected tank…' : '正在读取指定鱼缸…')}
            </h1>
          </div>
        </header>
        {canEditExactTank ? (
          <section className="mt-6 rounded-2xl bg-white px-4 py-5">
            <p className="mb-3 text-sm text-slate-600">
              {isEn ? 'Edit this tank only. After saving, return to the same species comparison. No livestock will be added automatically.'
                : '只修改当前目标鱼缸的资料。保存后返回原混养组合重新判断，不会自动加鱼。'}
            </p>
            <button type="button" data-action-id="aquarium.direct-settings-open"
              onClick={() => openAquariumSettings(directSettingsPanel)}
              className="rounded-full bg-[#1E3F4B] px-5 py-2.5 text-sm font-bold text-white">
              {isEn ? 'Edit tank details' : '编辑鱼缸资料'}
            </button>
          </section>
        ) : (
          <p role="status" className="mt-6 text-sm text-slate-600">
            {exactSettingsTank
              ? (isEn ? 'Switching to the selected tank…' : '正在切换到指定鱼缸…')
              : (isEn ? 'Waiting for the target tank; other tanks will not be edited.' : '正在读取目标鱼缸；不会使用其他鱼缸代替编辑。')}
          </p>
        )}
        {settingsDialog}
      </main>
    );
  }
  const openSceneCompatibility = () => {
    setIsQaDrawerOpen(false);
    const storedIds = getCompatibilitySelection();
    const tankIds = (activeAquarium.fishes || []).map(item => item.fishId);
    const mergedIds = storedIds.length > 0 ? storedIds : tankIds;
    openGlobalCompatibilityModal(mergedIds);
  };
  const openSceneTimeline = () => {
    setIsQaDrawerOpen(false);
    setSceneTaskDrawer('timeline');
  };
  const isTimelineOpen = new URLSearchParams(routeLocation.search).get('action') === 'timeline';
  if (isTimelineOpen) {
    void careTimelineRevision;
    const timelineItems = buildAquariumTimeline({
      aquarium: activeAquarium,
      species: fishData,
      diagnosisRecords,
      feedingRecords,
      reminders: careReminders,
      persistedEvents: careTimelineEvents,
    });
    return (
      <AquariumTimeline
        aquariumName={activeAquarium.name}
        items={timelineItems}
        reminders={careReminders.filter(reminder => !reminder.aquariumId || reminder.aquariumId === activeAquarium.id)}
        isEn={Boolean(isEn)}
        onBack={() => {
          if (window.history.length > 1) {
            routeNavigate(-1);
          } else {
            navigateToRoute('/aquarium');
          }
        }}
        onCreateRecurrence={handleCreateRecurrence}
        onChangeRecurrence={handleChangeRecurrence}
      />
    );
  }
  return (
    <div data-workspace-layout="management" className="aquarium-management-page w-full min-w-0 text-[13px] leading-relaxed">
      <div className="w-full min-w-0">
      <aside className="aquarium-side hidden">
        <div className="grid gap-2">
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsAquariumMenuOpen(prev => !prev)}
              className="w-full rounded-[22px] bg-accent px-3 py-3 text-left text-white shadow-[0_14px_30px_rgba(27,77,62,0.18)]"
            >
              <span className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-[15px] bg-white/14">
                  <Droplets className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[14px] font-black">{activeAquarium?.name || t('aquarium.switchTank')}</span>
                  <span className="block text-[10px] font-bold text-white/62">{t('aquarium.tankCount', { count: aquariums.length })}</span>
                </span>
              </span>
            </button>
            {isAquariumMenuOpen && (
              <div className="absolute left-0 top-[calc(100%+8px)] z-[70] w-[260px] overflow-hidden rounded-[20px] border border-white/80 bg-white shadow-[0_18px_50px_rgba(15,23,42,0.16)] ring-1 ring-ink/5">
                <div className="border-b border-border/60 px-3 py-2">
                  <div className="text-[11px] font-black text-ink">{t('aquarium.switchTank')}</div>
                  <div className="mt-0.5 text-[9px] font-bold text-ink/42">{t('aquarium.selectTankHint')}</div>
                </div>
                <div className="max-h-[240px] overflow-y-auto p-1.5">
                  {aquariums.map(aq => {
                    const isActiveAquarium = activeId === aq.id;
                    return (
                      <button
                        key={aq.id}
                        type="button"
                        onClick={() => {
                          setActiveId(aq.id);
                          setIsAquariumMenuOpen(false);
                        }}
                        className={`flex w-full min-w-0 items-center gap-2 rounded-[15px] p-1.5 text-left transition-colors ${
                          isActiveAquarium ? 'bg-[#F4F7F8]' : 'hover:bg-bg'
                        }`}
                      >
                        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                          isActiveAquarium ? 'bg-[#1E3F4B] text-white' : 'bg-bg text-ink/45'
                        }`}>
                          <Droplets className="h-4 w-4" />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-[12px] font-black text-ink">{aq.name}</span>
                          <span className="block text-[9px] font-bold text-ink/42">
                            {aq.fishes.length > 0 ? t('aquarium.livestockCount', { count: aq.fishes.length }) : t('aquarium.noLivestock')}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event('aquaguide:open-global-favorites'))}
            className="rounded-[20px] bg-white/70 px-3 py-3 text-left text-rose-500 transition-colors hover:bg-white"
          >
            <span className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2">
                <Heart className={`h-4 w-4 ${wishlistFishes.length > 0 ? 'fill-current' : ''}`} />
                <span className="text-[13px] font-black">{t('nav.wishlist')}</span>
              </span>
              <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-black">{wishlistFishes.length}</span>
            </span>
          </button>
          <button
            type="button"
            onClick={openLocalDataManager}
            className="rounded-[20px] bg-white/70 px-3 py-3 text-left text-ink/58 transition-colors hover:bg-white hover:text-ink"
          >
            <span className="flex items-center gap-2">
              <Info className="h-4 w-4" />
              <span className="text-[13px] font-black">{t('aquarium.dataSavingTitle')}</span>
            </span>
          </button>
        </div>
      </aside>
      {/* 顶部统一排版：全屏沉浸模式下桌面端隐藏外部大标题，集成至水面 HUD */}
      <header className="interactive-tank-external-header hidden">
        <div className="interactive-tank-copy">
          <div className="interactive-tank-eyebrow text-[#1E3F4B] text-[11px] font-extrabold uppercase tracking-[0.14em]">
            <Droplets className="h-4 w-4 text-[#1E3F4B]" />
            {isEn ? 'Aquarium Workspace' : '鱼缸主页 · AQUARIUM WORKSPACE'}
          </div>
          <h1 className="font-serif text-[26px] sm:text-[34px] md:text-[38px] font-bold tracking-tight text-slate-900 leading-tight">
            {isEn ? 'Manage Your Aquarium' : '管理你的鱼缸'}
          </h1>
          {isEditingName ? (
            <form
              className="mt-1 flex min-w-0 items-center gap-2"
              onSubmit={event => {
                event.preventDefault();
                void handleRenameSubmit();
              }}
            >
              <Input
                autoFocus
                value={editNameValue}
                onChange={event => setEditNameValue(event.target.value)}
                maxLength={40}
                aria-label={isEn ? "Aquarium Name" : "鱼缸名称"}
                className="h-9 min-w-0 max-w-[240px] rounded-[12px] bg-white text-[12px] font-black"
                disabled={isRenamingName}
              />
              <Button type="submit" disabled={isRenamingName || !editNameValue.trim()} className="h-9 rounded-full px-3 text-[11px] font-black">
                {isRenamingName ? '保存中…' : '保存'}
              </Button>
              <Button type="button" variant="ghost" disabled={isRenamingName} onClick={() => setIsEditingName(false)} className="h-9 rounded-full px-2.5 text-[11px] font-black">
                取消
              </Button>
            </form>
          ) : (
            <p className="flex items-center gap-1.5 text-[12px] font-medium text-slate-600">
              <span className="font-bold text-slate-800">{activeAquarium.name}</span>
              <span className="text-slate-300">·</span>
              <span>已陪伴 {aquariumAgeDays || 1} 天</span>
              <span className="text-slate-300">·</span>
              <span>最近记录：{waterChangedToday ? '今天换水' : lastChangeDate ? `${Math.max(1, differenceInDays(new Date(), lastChangeDate))} 天前换水` : '状态稳定'}</span>
              <button
                type="button"
                onClick={() => {
                  setEditNameValue(activeAquarium.name);
                  setIsEditingName(true);
                }}
                aria-label={isEn ? "Rename Aquarium" : "重命名鱼缸"}
                title={isEn ? "Rename Aquarium" : "重命名鱼缸"}
                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-white/60 hover:text-[#1E3F4B]"
              >
                <Edit2 className="h-3 w-3" />
              </button>
            </p>
          )}
        </div>
        <div className="interactive-tank-tools hidden md:flex">
          <div className="hidden lg:inline-flex items-center rounded-full border border-slate-200/90 bg-slate-100/80 px-3 py-1 text-[11px] font-bold text-slate-700 shadow-2xs">
            <span className="h-1.5 w-1.5 rounded-full bg-slate-500 mr-1.5" />
            普通模式
          </div>
          <button
            type="button"
            onClick={openSceneCompatibility}
            className="interactive-tank-tool cursor-pointer"
            title={isEn ? 'Compatibility Calculator' : '混养测算'}
          >
            <ArrowLeftRight className="h-4 w-4" />
            <span>{isEn ? 'Compatibility' : '混养测算'}</span>
          </button>
          <button
            type="button"
            onClick={handleAddAquarium}
            disabled={isCreatingAquarium}
            className="interactive-tank-tool"
            title={isEn ? 'Create aquarium' : '新建鱼缸'}
          >
            {isCreatingAquarium ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            <span>{isEn ? 'New Tank' : '新建鱼缸'}</span>
          </button>
          <button
            type="button"
            onClick={openSceneTimeline}
            className="interactive-tank-tool"
          >
            <History className="h-4 w-4" />
            <span>{isEn ? 'Timeline' : '鱼缸时间线'}</span>
          </button>
        </div>
      </header>
      {/* Aquarium Tabs */}
            {/* ── 移动端统一顶栏：严谨 L1 字阶，消除同义反复，以当前鱼缸名称为核心主体 ── */}
      <div className="hidden">
        {/* L1 左侧：水族指南入口 + 鱼缸切换下拉胶囊（作为唯一的 L1 页面核心标题，17px 粗体） */}
        <div className="flex items-center gap-2 shrink-0 min-w-0">
          <button
            type="button"
            onClick={() => setIsGuideOpen(true)}
            title={isEn ? 'Water Change Tips & Guide' : '换水与养护指南'}
            aria-label={isEn ? 'Water Change Tips & Guide' : '换水与养护指南'}
            className="flex shrink-0 items-center justify-center rounded-full bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 active:scale-95 transition-all h-8 w-8 border border-slate-200 shadow-2xs cursor-pointer"
          >
            <Droplets className="h-4 w-4 text-slate-700" />
          </button>
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsAquariumMenuOpen(prev => !prev)}
              className="flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white px-3 py-1 text-[16px] font-serif font-bold text-slate-900 shadow-2xs hover:bg-slate-50 transition-colors cursor-pointer"
              title={isEn ? 'Switch Tank' : '切换鱼缸'}
            >
              <span className="h-2 w-2 rounded-full bg-slate-500 shrink-0" />
              <span className="truncate max-w-[150px]">{getLocalizedAquariumName(activeAquarium?.name, isEn)}</span>
              <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            </button>
            {isAquariumMenuOpen && (
              <div className="absolute left-0 top-[calc(100%+8px)] z-[80] w-[min(280px,calc(100vw-32px))] overflow-hidden rounded-2xl border border-white/80 bg-white/95 backdrop-blur-md shadow-xl p-1.5 text-left ring-1 ring-black/5">
                <div className="border-b border-slate-100 px-2.5 py-1.5 text-[11px] font-black text-slate-900">
                  {isEn ? 'Switch Tank' : '切换当前鱼缸'}
                </div>
                <div className="max-h-[220px] overflow-y-auto py-1">
                  {aquariums.map(aq => (
                    <button
                      key={aq.id}
                      type="button"
                      onClick={() => {
                        setActiveId(aq.id);
                        setIsAquariumMenuOpen(false);
                      }}
                      className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-[11.5px] font-bold text-left transition-colors hover:bg-slate-50 text-slate-700"
                    >
                      <span className="truncate">{getLocalizedAquariumName(aq.name, isEn)}</span>
                      <span className="text-[10px] text-slate-400 font-mono">{aq.fishes.length}种</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* L1 右侧：混养快捷入口 + 生态档案 + 记录/时间线 + 新建鱼缸 */}
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={openSceneCompatibility}
            aria-label={isEn ? 'Compatibility' : '混养测算'}
            title={isEn ? 'Compatibility' : '混养测算'}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-2xs hover:bg-slate-50 active:scale-95 transition-all cursor-pointer"
          >
            <ArrowLeftRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsEcoDrawerOpen(true)}
            aria-label={isEn ? 'Ecosystem Report' : '生态档案'}
            title={isEn ? 'Ecosystem Report' : '生态档案'}
            className="relative flex items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-2xs hover:bg-slate-50 cursor-pointer h-8 w-8 transition-all"
          >
            <Layers3 className="h-4 w-4 text-slate-700" />
            {conflicts.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-amber-500 text-[8.5px] font-mono font-bold text-white">
                {conflicts.length}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={openSceneTimeline}
            aria-label={isEn ? 'Aquarium timeline' : '鱼缸记录'}
            title={isEn ? 'Aquarium timeline' : '鱼缸记录'}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-2xs hover:bg-slate-50 cursor-pointer"
          >
            <History className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleAddAquarium}
            disabled={isCreatingAquarium}
            aria-busy={isCreatingAquarium}
            aria-label={isEn ? 'New aquarium' : '新建鱼缸'}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-2xs hover:bg-slate-50 disabled:cursor-wait disabled:opacity-55 cursor-pointer"
            title={isEn ? 'New aquarium' : '新建鱼缸'}
          >
            {isCreatingAquarium ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* 鱼缸全景主屏：完整沉浸展示 (纯净无阻挡水面) */}
      <div className="block">
        {(() => {
          const tankTimelineItems = buildAquariumTimeline({
            aquarium: activeAquarium,
            species: fishData,
            diagnosisRecords,
            feedingRecords,
            reminders: careReminders,
            persistedEvents: careTimelineEvents,
          });
          return (
        <AquariumWorkspace
          stickySummary={tankVolumeLiters > 0 ? `${Math.round(tankVolumeLiters)}L` : undefined}
          status={(
            <div className="min-w-0">
              <div className="relative inline-block max-w-full">
                <button
                  type="button"
                  title={isEn ? 'Switch or rename tank' : '切换或重命名鱼缸'}
                  aria-expanded={isAquariumMenuOpen}
                  onClick={() => {
                    setIsAquariumMenuOpen(prev => !prev);
                    setRenamingTankId(null);
                  }}
                  className="flex !h-9 !min-h-0 max-w-full items-center gap-1.5 text-left font-serif text-[18px] font-bold tracking-tight text-[#162A33] transition hover:opacity-75 cursor-pointer"
                >
                  <span className="min-w-0 truncate">{getLocalizedAquariumName(activeAquarium.name, isEn)}</span>
                  <ChevronDown className={cn('h-4 w-4 shrink-0 text-[#8FA3AC] transition-transform duration-200', isAquariumMenuOpen && 'rotate-180')} />
                </button>
                {isAquariumMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-[79]"
                      onClick={() => {
                        setIsAquariumMenuOpen(false);
                        setRenamingTankId(null);
                      }}
                      aria-hidden="true"
                    />
                    <div className="absolute left-0 top-full z-[80] mt-2 w-[min(272px,calc(100vw-32px))] rounded-[22px] bg-gradient-to-b from-[#FFFFFF] via-[#FAFDFE] to-[#F4F8FA] px-4 py-3 ring-1 ring-[#162A33]/[0.08] shadow-[0_20px_48px_-16px_rgba(22,42,51,0.18)] backdrop-blur-xl">
                      <div className="max-h-[240px] divide-y divide-[#162A33]/[0.06] overflow-y-auto overflow-x-hidden app-scrollbar">
                        {aquariums.map(aq => {
                          const isCurrent = aq.id === activeId;
                          const isEditingThis = renamingTankId === aq.id;
                          const speciesCount = new Set(aq.fishes.map(f => f.fishId)).size;
                          return (
                            <div key={aq.id} className="flex items-center justify-between gap-2 py-2.5">
                              {isEditingThis ? (
                                <form
                                  onSubmit={(e) => {
                                    e.preventDefault();
                                    void handleRenameAquarium(aq.id, renamingTankDraft);
                                  }}
                                  className="flex min-w-0 flex-1 items-center gap-2"
                                >
                                  <input
                                    type="text"
                                    autoFocus
                                    maxLength={24}
                                    value={renamingTankDraft}
                                    onChange={(e) => setRenamingTankDraft(e.target.value)}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Escape') {
                                        e.stopPropagation();
                                        setRenamingTankId(null);
                                      }
                                    }}
                                    placeholder={isEn ? 'Tank name' : '输入鱼缸名'}
                                    className="min-w-0 flex-1 border-b border-[#0EA5E9] bg-transparent pb-0.5 text-[13px] font-medium text-[#162A33] outline-none"
                                  />
                                  <button
                                    type="submit"
                                    disabled={isRenamingTank || !renamingTankDraft.trim()}
                                    className="!h-auto !min-h-0 shrink-0 text-[11.5px] font-medium text-[#0369A1] hover:text-[#162A33] disabled:opacity-40 cursor-pointer"
                                  >
                                    {isEn ? 'Save' : '保存'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setRenamingTankId(null)}
                                    className="!h-auto !min-h-0 shrink-0 text-[11.5px] text-[#92A6B0] hover:text-[#162A33] cursor-pointer"
                                  >
                                    {isEn ? 'Cancel' : '取消'}
                                  </button>
                                </form>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setActiveId(aq.id);
                                      setIsAquariumMenuOpen(false);
                                      setRenamingTankId(null);
                                    }}
                                    className="flex !h-auto !min-h-0 min-w-0 flex-1 items-center gap-2 text-left cursor-pointer"
                                  >
                                    <span
                                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                                        isCurrent ? 'bg-[#0EA5E9]' : 'bg-transparent'
                                      }`}
                                    />
                                    <span className={`truncate text-[13px] ${isCurrent ? 'font-medium text-[#162A33]' : 'font-normal text-[#536A74] hover:text-[#162A33]'}`}>
                                      {getLocalizedAquariumName(aq.name, isEn)}
                                    </span>
                                  </button>
                                  <div className="flex shrink-0 items-center gap-2">
                                    <span className="text-[11px] text-[#92A6B0] tabular-nums">
                                      {speciesCount} {isEn ? 'sp' : '种'}
                                    </span>
                                    <button
                                      type="button"
                                      aria-label={isEn ? 'Rename tank' : '重命名鱼缸'}
                                      title={isEn ? 'Rename tank' : '重命名'}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setRenamingTankId(aq.id);
                                        setRenamingTankDraft(aq.name);
                                      }}
                                      className="flex !h-6 !w-6 !min-h-0 items-center justify-center rounded-full text-[#92A6B0] hover:bg-[#162A33]/[0.05] hover:text-[#162A33] transition-colors cursor-pointer"
                                    >
                                      <Edit2 className="h-3 w-3" />
                                    </button>
                                    {aquariums.length > 1 && (
                                      <button
                                        type="button"
                                        aria-label={isEn ? 'Delete tank' : '删除鱼缸'}
                                        title={isEn ? 'Delete tank' : '删除'}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setIsAquariumMenuOpen(false);
                                          setPendingDeleteAquariumId(aq.id);
                                        }}
                                        className="flex !h-6 !w-6 !min-h-0 items-center justify-center rounded-full text-[#92A6B0] hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                                      >
                                        <Trash2 className="h-3 w-3" />
                                      </button>
                                    )}
                                  </div>
                                </>
                              )}
                            </div>
                          );
                        })}
                      </div>
                      <button
                        type="button"
                        disabled={isCreatingAquarium}
                        onClick={() => {
                          setIsAquariumMenuOpen(false);
                          setRenamingTankId(null);
                          void handleAddAquarium();
                        }}
                        className="mt-1 flex !h-9 !min-h-0 w-full items-center gap-1.5 border-t border-[#162A33]/[0.07] pt-2 text-[12px] font-medium text-[#0369A1] hover:text-[#162A33] transition-colors cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>{isEn ? 'New aquarium' : '新建鱼缸'}</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
              <span data-testid={isPhoneLayout ? 'aquarium-storage-mode-mobile' : 'aquarium-storage-mode-desktop'} data-storage-mode={storageReadStatus} role="status" aria-live="polite" className="sr-only">{storageReadStatus === 'local' ? (isEn ? 'This browser only · Not synced' : '仅本机保存 · 未同步云端') : storageReadStatus === 'cloud' ? (isEn ? 'Cloud data loaded' : '云端数据已读取') : storageReadStatus === 'error' ? (isEn ? 'Storage status unavailable' : '存储状态未确认') : (isEn ? 'Checking storage location' : '正在确认保存位置')}</span>
            </div>
          )}
          headerTools={(
            <button type="button" data-action-id="aquarium.edit-tank-details" aria-label={isEn ? 'Edit tank details' : '编辑鱼缸资料'} onClick={() => openAquariumSettings(hasValidDims ? 'parameters' : 'size')} className="inline-flex h-8 items-center justify-center gap-1.5 rounded-full bg-[#F2F7FA] px-3 text-[12px] font-medium text-[#162A33] transition hover:bg-[#E6F1F7] active:scale-95 cursor-pointer"><SlidersHorizontal className="h-3.5 w-3.5 text-[#35505B]" /><span>{isEn ? 'Tank' : '缸设置'}</span></button>
          )}
          tankTools={(
            <button
              type="button"
              data-action-id="aquarium.discovery-tank"
              aria-label={isEn ? 'Explore 3D Discovery Tank' : '逛逛 3D 灵感缸'}
              onClick={() => navigateToRoute('/encyclopedia?mode=scene&source=aquarium')}
              className="inline-flex h-8 items-center justify-center gap-1.5 rounded-full bg-[#EFF8FD] px-3 text-[12px] font-medium text-[#0369A1] ring-1 ring-[#0EA5E9]/25 transition hover:bg-[#E0F2FE] active:scale-95 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{isEn ? 'Inspire' : '灵感缸'}</span>
            </button>
          )}
          tankChips={(() => {
            const waterChangeLabel = (() => {
              if (!lastChangeDate || !Number.isFinite(lastChangeDate.getTime())) return null;
              const nowDate = new Date();
              if (getLocalDayKey(lastChangeDate) === getLocalDayKey(nowDate)) {
                return isEn ? 'Changed today' : '今日已换水';
              }
              const diffDays = Math.max(1, Math.floor((nowDate.getTime() - lastChangeDate.getTime()) / 86_400_000));
              return isEn ? `Changed ${diffDays}d ago` : `${diffDays}天前换水`;
            })();
            const volumeLabel = hasValidDims
              ? (() => {
                  const vol = getCleanTankMetrics(activeAquarium).displayLiters;
                  const tier = classifyTankSpaceTier(vol);
                  return tier
                    ? `${vol}L ${isEn ? tier.labelEn : tier.shortLabelZh}`
                    : `${vol}L`;
                })()
              : null;
            const statusItems: Array<{ key: string; icon: ReactNode; text: string }> = [];
            if (volumeLabel) {
              statusItems.push({
                key: 'volume',
                icon: <Ruler className="h-3 w-3 shrink-0 text-[#6B828C]" />,
                text: volumeLabel,
              });
            }
            if (activeAquarium.targetTemperature) {
              statusItems.push({
                key: 'temp',
                icon: <Thermometer className="h-3 w-3 shrink-0 text-[#6B828C]" />,
                text: `${activeAquarium.targetTemperature}°C`,
              });
            }
            statusItems.push({
              key: 'stock',
              icon: <FishSymbol className="h-3 w-3 shrink-0 text-[#6B828C]" />,
              text: totalStockedQuantity > 0
                ? (isEn ? `${totalStockedQuantity} fish` : `${totalStockedQuantity}条鱼`)
                : (isEn ? '0 fish' : '暂无生物'),
            });
            if (waterChangeLabel) {
              statusItems.push({
                key: 'water',
                icon: <Droplets className="h-3 w-3 shrink-0 text-[#6B828C]" />,
                text: waterChangeLabel,
              });
            }
            return (
              <div
                aria-label={isEn ? 'Tank status summary' : '鱼缸当前状态'}
                className="pointer-events-none inline-flex max-w-full flex-wrap items-center gap-x-2 gap-y-1 rounded-full bg-white/85 px-3 py-1.5 text-[11px] font-medium leading-none text-[#415963]"
              >
                {statusItems.map((item, idx) => (
                  <span key={item.key} className="inline-flex items-center gap-1 whitespace-nowrap tabular-nums">
                    {idx > 0 && <span className="mr-1 text-[#162A33]/20" aria-hidden="true">·</span>}
                    {item.icon}
                    <span>{item.text}</span>
                  </span>
                ))}
              </div>
            );
          })()}
          actions={(
            <div className="flex flex-wrap items-center justify-between gap-2.5 sm:justify-start sm:gap-4 sm:pr-[136px]">
              {/* Left: 4 Circular Iconic Quick Triggers With Live Done-State Feedback */}
              <div className="flex items-center gap-2.5 sm:gap-3">
                {visibleAquariumActions.filter(a => a.id === 'recordWaterChange' || a.id === 'recordFeeding').map(a => {
                  const isFeeding = a.id === 'recordFeeding';
                  const isDoneToday = isFeeding
                    ? fedToday
                    : Boolean(lastChangeDate && Number.isFinite(lastChangeDate.getTime()) && getLocalDayKey(lastChangeDate) === getLocalDayKey(new Date()));
                  const iconEl = isFeeding ? <Utensils className="h-4 w-4" /> : <Droplets className="h-4 w-4" />;
                  return (
                    <button
                      key={a.id}
                      type="button"
                      onClick={a.onClick}
                      aria-label={a.label}
                      title={a.label}
                      className={cn(
                        'group flex flex-col items-center gap-1 transition active:scale-95',
                        isFeeding && !hasStockedAnimals && 'opacity-55',
                      )}
                    >
                      <span
                        className={cn(
                          'relative flex h-10 w-10 items-center justify-center rounded-full shadow-[0_3px_12px_rgba(30,63,75,0.08)] transition',
                          isDoneToday
                            ? 'bg-[#1E3F4B] text-white'
                            : 'bg-white text-[#1E3F4B] ring-1 ring-[#1E3F4B]/8 group-hover:bg-[#F2F6F6]',
                        )}
                      >
                        {iconEl}
                        {isDoneToday && (
                          <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-white text-[#1E3F4B] shadow-xs">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          </span>
                        )}
                      </span>
                      <span className={cn('text-[10.5px]', isDoneToday ? 'font-bold text-[#1E3F4B]' : 'font-medium text-[#526D74]')}>
                        {isFeeding
                          ? (isDoneToday ? (isEn ? 'Fed' : '已喂食') : (isEn ? 'Feed' : '喂食'))
                          : (isDoneToday ? (isEn ? 'Changed' : '已换水') : (isEn ? 'Water' : '换水'))}
                      </span>
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => { setObservationChecks([]); setIsCohabitationObservationContext(false); setIsObservationOpen(true); }}
                  aria-label={isEn ? 'Log observation' : '记录观察'}
                  title={isEn ? 'Log observation' : '记录观察'}
                  className="group flex flex-col items-center gap-1 transition active:scale-95"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#1E3F4B] shadow-[0_3px_12px_rgba(30,63,75,0.08)] ring-1 ring-[#1E3F4B]/6 transition group-hover:bg-[#F2F6F6]">
                    <Activity className="h-4 w-4" />
                  </span>
                  <span className="text-[10.5px] font-medium text-[#526D74]">{isEn ? 'Check' : '观察'}</span>
                </button>
              </div>

              {/* Subtle divider on tablet/desktop before Primary CTA */}
              <span className="hidden h-7 w-px bg-[#1E3F4B]/10 sm:inline-block" aria-hidden="true" />

              {/* Primary CTA: stays clear of the bottom-right global floating dock on all viewports */}
              <button
                type="button"
                onClick={() => openSpeciesAddition('record_existing')}
                title={isEn ? 'Record new species' : '记录生物入缸'}
                className="flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#1E3F4B] px-4 text-[13.5px] font-semibold text-white shadow-[0_8px_20px_rgba(30,63,75,0.20)] transition hover:bg-[#162F38] active:scale-95 sm:px-5 cursor-pointer"
              >
                <Plus className="h-4 w-4 shrink-0" />
                <span>{isEn ? 'Add fish' : '添鱼'}</span>
              </button>
            </div>
          )}
          overview={(
            <>
              {activeAquarium.fishes.length === 0 ? (
                <section className="rounded-[22px] bg-white p-4 shadow-[0_4px_16px_rgba(30,63,75,0.04)] ring-1 ring-[#1E3F4B]/8">
                  <p className="text-sm font-semibold text-[#1E3F4B]">{isEn ? 'No residents recorded yet' : '缸里还没有登记生物'}</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#526D74]">
                    {isEn
                      ? 'Tap "+ Add fish" above to unlock shared temperature, feeding strategy, and 7-day acclimation tips.'
                      : '点击上方「＋ 添鱼」后，这里会自动生成共同舒适水温、分层喂食建议与新鱼 7 天照护提醒。'}
                  </p>
                  {!hasValidDims && (
                    <button type="button" onClick={() => openAquariumSettings('size')} className="mt-3 inline-flex min-h-8 items-center rounded-full bg-[#F4F7F8] px-3 text-xs font-semibold text-[#1E3F4B] transition hover:bg-[#E8F2EF]">
                      {isEn ? 'Set tank size & temp ›' : '补充鱼缸尺寸与水温 ›'}
                    </button>
                  )}
                </section>
              ) : (
                <>
                  <CareJournalOverview
                    aquarium={activeAquarium}
                    tankVolumeLiters={tankVolumeLiters}
                    totalStockedQuantity={totalStockedQuantity}
                    conflictsCount={conflicts.length}
                    spaceLoadStatus={tankSmartCare?.spaceLoad?.status ?? null}
                    waterChangedToday={waterChangedToday}
                    daysSinceWaterChange={
                      latestWaterChangeDate
                        ? Math.max(0, differenceInDays(new Date(), new Date(latestWaterChangeDate)))
                        : null
                    }
                    daysUntilWaterChange={daysUntilChange}
                    waterCycleDays={shortestCycle}
                    speciesGuides={tankSmartCare?.speciesGuides ?? []}
                    activeAcclimationSpeciesIds={tankSmartCare?.newResidents.map((r) => r.speciesId) ?? []}
                    isEn={Boolean(isEn)}
                    onOpenCareGuide={(guideId) => routeNavigate(`/care?topic=${guideId}`)}
                    onToggleAcclimationWatch={(speciesId, enabled) => {
                      const todayIso = format(new Date(), 'yyyy-MM-dd');
                      const nextAquarium: Aquarium = {
                        ...activeAquarium,
                        fishes: activeAquarium.fishes.map((row) =>
                          row.fishId === speciesId
                            ? {
                                ...row,
                                acclimationWatch: enabled,
                                ...(enabled ? { entryDate: todayIso } : {}),
                              }
                            : row
                        ),
                      };
                      saveAquariums(aquariums.map((aq) => (aq.id === activeAquarium.id ? nextAquarium : aq)));
                      void getCurrentAquaGuideRepository()
                        .then((repo) => repo.saveAquarium(nextAquarium))
                        .catch(() => {});
                      showToast(
                        enabled
                          ? (isEn ? '7-day acclimation watch enabled' : '已开启 7 天新鱼适应期提醒')
                          : (isEn ? 'Marked as established resident' : '已标记为稳定老鱼，关闭新鱼提醒')
                      );
                    }}
                  />

                  <InlineTankRiskCard
                    risks={tankRiskItems}
                    isEn={Boolean(isEn)}
                    tankVolumeLiters={tankVolumeLiters}
                    currentTemperature={(() => {
                      const n = Number.parseFloat(String(activeAquarium.targetTemperature ?? ''));
                      return Number.isFinite(n) ? n : undefined;
                    })()}
                    recommendedTempRange={tankSmartCare?.commonTempRange ?? null}
                    stockedSpeciesNames={Array.from(
                      new Set(
                        activeAquarium.fishes
                          .map((f) => fishData.find((d) => d.id === f.fishId)?.name)
                          .filter((name): name is string => Boolean(name))
                      )
                    )}
                    onSplitSpecies={(speciesId) => setSplitTankTarget({ open: true, speciesId: speciesId ?? null })}
                    onAddBuddies={(speciesId) => openSpeciesAddition('planned_addition', speciesId ?? undefined)}
                    onOpenTempSettings={() => openAquariumSettings('parameters')}
                    onOpenSizeSettings={() => openAquariumSettings('size')}
                    onAskAqua={(prompt) => openGlobalAquaAssistant(prompt)}
                  />

                  {tankSmartCare && (
                    <TankSmartCareSummaryCard
                      overview={tankSmartCare}
                      aquariumId={activeAquarium.id}
                      targetTemperature={activeAquarium.targetTemperature}
                      events={careTimelineEvents}
                      isEn={Boolean(isEn)}
                      spaceBlockedSpeciesIds={Array.from(
                        new Set(
                          tankRiskItems
                            .filter((r) => r.severity !== 'info' && (r.riskType === 'tank_length' || r.riskType === 'tank_volume'))
                            .map((r) => r.subjects?.[0]?.id)
                            .filter((id): id is string => Boolean(id))
                        )
                      )}
                      shownSchoolingSpeciesIds={Array.from(
                        new Set(
                          tankRiskItems
                            .filter((r) => r.severity !== 'info' && r.riskType === 'schooling_group')
                            .map((r) => r.subjects?.[0]?.id)
                            .filter((id): id is string => Boolean(id))
                        )
                      )}
                      onOpenCareGuide={(guideId) => routeNavigate(`/care?topic=${guideId}`)}
                      onOpenSplitTank={() => setSplitTankTarget({ open: true, speciesId: null })}
                      onSaveTemperature={async (tempC) => {
                        await persistCareTimelineEvent({
                          aquariumId: activeAquarium.id,
                          eventType: 'observation',
                          title: isEn ? 'Measured water temperature' : '记录实测水温',
                          label: `${tempC}°C`,
                          payload: {
                            outcome: 'measured',
                            temperatureC: tempC,
                            taskKind: 'measure_temperature',
                          },
                          occurredAt: new Date().toISOString(),
                          sourceType: PERSONALIZED_FEEDBACK_SOURCE,
                          sourceId: crypto.randomUUID(),
                          isInferred: false,
                        });
                        showToast(isEn ? `Logged ${tempC}°C` : `已记录实测水温 ${tempC}°C`);
                      }}
                      onToggleAcclimationWatch={(speciesId, enabled) => {
                        const todayIso = format(new Date(), 'yyyy-MM-dd');
                        const nextAquarium: Aquarium = {
                          ...activeAquarium,
                          fishes: activeAquarium.fishes.map((row) =>
                            row.fishId === speciesId
                              ? {
                                  ...row,
                                  acclimationWatch: enabled,
                                  ...(enabled ? { entryDate: todayIso } : {}),
                                }
                              : row
                          ),
                        };
                        saveAquariums(aquariums.map((aq) => (aq.id === activeAquarium.id ? nextAquarium : aq)));
                        void getCurrentAquaGuideRepository()
                          .then((repo) => repo.saveAquarium(nextAquarium))
                          .catch(() => {});
                        showToast(
                          enabled
                            ? (isEn ? '7-day acclimation watch enabled' : '已开启 7 天新鱼适应期提醒')
                            : (isEn ? 'Marked as established resident' : '已标记为稳定老鱼，关闭新鱼提醒')
                        );
                      }}
                    />
                  )}
                </>
              )}
            </>
          )}
          archive={(
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-serif text-[16px] font-bold text-[#1E3F4B]">
                  {isEn ? 'Livestock' : '在养生物'} · {stockedSpeciesCount}
                </h2>
                <button
                  type="button"
                  onClick={() => setIsTankArchiveExpanded(true)}
                  className="!h-7 !min-h-0 rounded-full bg-white px-3 text-[11.5px] font-medium text-[#1E3F4B] ring-1 ring-[#1E3F4B]/12 transition hover:bg-[#F4F7F8] cursor-pointer"
                >
                  {isEn ? 'Manage' : '管理名册'}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
                {Array.from(new Set(activeAquarium.fishes.map(f => f.fishId))).map(id => {
                  const fish = fishData.find(f => f.id === id);
                  const rows = activeAquarium.fishes.filter(f => f.fishId === id);
                  const qty = rows.reduce((n, f) => n + (f.quantity || 1), 0);
                  const smart = tankSmartCare?.speciesGuidesById[id];
                  const firstRow = rows[0];
                  const careStatus = resolveFishCareStatus(rows, Boolean(smart?.isNewResident));
                  const statusMeta = CARE_STATUS_META[careStatus];
                  return (
                    <div
                      key={id}
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        if (fish && firstRow) openAquariumSpeciesDetail(fish, firstRow);
                        else setIsTankArchiveExpanded(true);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          if (fish && firstRow) openAquariumSpeciesDetail(fish, firstRow);
                          else setIsTankArchiveExpanded(true);
                        }
                      }}
                      className={`group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-[22px] bg-white p-3 text-left shadow-[0_6px_22px_rgba(30,63,75,0.05)] ring-1 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(30,63,75,0.09)] cursor-pointer ${statusMeta.cardRingClass}`}
                    >
                      {/* Top bar: static status & quantity badges + single manage menu button (Scheme C) */}
                      <div className="flex items-center justify-between gap-1.5">
                        <span
                          className={`inline-flex !h-6.5 !min-h-0 max-w-[54%] items-center gap-1 rounded-full px-2 text-[11px] font-bold ${statusMeta.pillClass}`}
                        >
                          <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${statusMeta.dotClass}`} />
                          <span className="truncate">{isEn ? statusMeta.en : statusMeta.zh}</span>
                        </span>
                        <div className="flex shrink-0 items-center gap-1">
                          <span className="inline-flex !h-6.5 !min-h-0 items-center rounded-full bg-[#F4F7F8] px-2 text-[11.5px] font-extrabold text-[#1E3F4B] tabular-nums">
                            ×{qty}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setLivestockQuickSheet({ open: true, speciesId: id, mode: 'change' });
                            }}
                            className="inline-flex h-6.5 w-6.5 shrink-0 items-center justify-center rounded-full border border-[#1E3F4B]/12 bg-white text-[#526D74] transition hover:border-[#0C7489] hover:text-[#0C7489] active:scale-95 cursor-pointer"
                            aria-label={isEn ? 'Manage status and quantity' : '管理状态与数量'}
                            title={isEn ? 'Manage status and quantity' : '管理状态与数量'}
                          >
                            <span className="text-[14px] font-bold leading-none -mt-px" aria-hidden="true">⋯</span>
                          </button>
                        </div>
                      </div>

                      {/* Specimen stage */}
                      <div className="relative mt-1 flex h-20 sm:h-24 w-full items-center justify-center">
                        {fish && (
                          <img
                            src={getSpeciesDisplayImage(fish)}
                            alt={fish.name}
                            loading="lazy"
                            className="h-18 sm:h-22 w-full object-contain px-1.5 transition-transform duration-300 group-hover:scale-[1.04]"
                          />
                        )}
                      </div>

                      {/* Typography & concise badges */}
                      <div className="mt-1.5 min-w-0">
                        <p className="truncate font-serif text-[14px] font-bold text-[#1E3F4B]">
                          {fish ? getSpeciesNameLocalized(fish, isEn) : id}
                        </p>
                        {fish?.scientificName && (
                          <p className="mt-0.5 truncate font-serif text-[10.5px] italic text-[#92A6B0]">
                            {fish.scientificName}
                          </p>
                        )}
                        <div className="mt-1.5 flex flex-wrap items-center gap-1 text-[10px]">
                          {fish && (() => {
                            const clean = getCleanSpeciesProfile(fish, Boolean(isEn));
                            return (
                              <>
                                <span className="rounded-md bg-[#F4F7F8] px-1.5 py-0.5 font-medium text-[#526D74] tabular-nums">
                                  {clean.tempText}
                                </span>
                                <span className="rounded-md bg-[#FAF9F6] px-1.5 py-0.5 text-[#526D74] ring-1 ring-[#1E3F4B]/[0.06]">
                                  {clean.temperamentLabel}
                                </span>
                              </>
                            );
                          })()}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              {!activeAquarium.fishes.length && <p className="rounded-[20px] bg-white px-5 py-6 text-center text-xs text-[#6A8389] ring-1 ring-[#1E3F4B]/6">{isEn ? 'Tap "+ Add fish" above to record your first resident.' : '点击上方「＋ 添鱼」登记第一种生物。'}</p>}

              {activeAquarium.fishes.length > 0 && (
                <div className="flex items-center justify-between gap-3 rounded-[22px] bg-white p-4 shadow-[0_4px_16px_rgba(30,63,75,0.04)] ring-1 ring-[#1E3F4B]/6">
                  <div className="min-w-0">
                    <h3 className="font-serif text-[15px] font-bold text-[#1E3F4B]">{isEn ? 'Compatibility' : '混养状态'}</h3>
                    <p className="mt-0.5 text-xs text-[#526D74]">
                      {conflicts.length
                        ? (isEn ? `${conflicts.length} alerts to review` : `发现 ${conflicts.length} 条风险提醒`)
                        : (isEn ? 'No alerts · Check before adding new fish' : '暂无冲突 · 添新鱼前可先测')}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button type="button" onClick={openSceneCompatibility} className="min-h-8 rounded-full bg-[#1E3F4B] px-3.5 text-xs font-semibold text-white transition hover:bg-[#162F38]">{isEn ? 'Mix' : '测混养'}</button>
                    <button type="button" onClick={() => setIsEcoDrawerOpen(true)} className="min-h-8 rounded-full bg-[#F4F7F8] px-3 text-xs font-semibold text-[#1E3F4B] transition hover:bg-[#E8F2EF]">{isEn ? 'Report' : '分析'}</button>
                  </div>
                </div>
              )}
            </section>
          )}
          care={(
            <section className="space-y-4 rounded-[26px] bg-white p-5 shadow-[0_6px_24px_rgba(30,63,75,0.04)]"><h2 className="font-serif text-lg font-semibold text-[#1E3F4B]">{isEn ? 'Care' : '日常养护'}</h2>
              {personalizedCare && sceneTaskDrawer !== 'care' ? renderPersonalizedCare() : <p className="text-sm leading-relaxed text-[#526D74]">{isEn ? 'Care suggestions use available tank records and reviewed references.' : '根据已有鱼缸记录和审核资料提供建议。'}</p>}
              <div className="flex flex-wrap gap-2"><button type="button" onClick={() => setIsGuideOpen(true)} className="min-h-10 rounded-full bg-[#F4F7F8] px-4 text-sm font-medium text-[#1E3F4B] transition hover:bg-[#E8F2EF]">{isEn ? 'Care guide' : '换水与养护指南'}</button><button type="button" onClick={handleDailyActionPrimary} className="min-h-10 rounded-full bg-[#F4F7F8] px-4 text-sm font-medium text-[#1E3F4B] transition hover:bg-[#E8F2EF]">{isEn ? 'Review daily priority' : '查看日常任务'}</button></div>
            </section>
          )}
          records={(() => {
            const recentItems = tankTimelineItems.slice(0, 12);
            const groupedByDay: Array<{ dateKey: string; dateLabel: string; items: typeof recentItems }> = [];
            const dayMap = new Map<string, typeof recentItems>();
            recentItems.forEach((item) => {
              const d = new Date(item.occurredAt);
              const dateKey = Number.isFinite(d.getTime())
                ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
                : item.occurredAt.slice(0, 10);
              const list = dayMap.get(dateKey) || [];
              list.push(item);
              dayMap.set(dateKey, list);
            });
            dayMap.forEach((dayItems, dateKey) => {
              const firstDate = new Date(dayItems[0].occurredAt);
              const dateLabel = Number.isFinite(firstDate.getTime())
                ? new Intl.DateTimeFormat(isEn ? 'en-US' : 'zh-CN', { year: 'numeric', month: 'short', day: 'numeric' }).format(firstDate)
                : dateKey;
              groupedByDay.push({ dateKey, dateLabel, items: dayItems });
            });
            return (
              <section className="rounded-[22px] border border-slate-200/90 bg-white p-4 sm:p-5 shadow-2xs">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 mb-4 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <h2 className="font-serif text-[15px] font-bold text-slate-900">
                      {isEn ? 'Care Timeline' : '养护履历'}
                    </h2>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200/60 tabular-nums">
                      {tankTimelineItems.length} {isEn ? 'items' : '条'}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      data-action-id="aquarium.open-timeline-drawer"
                      onClick={openSceneTimeline}
                      aria-label={isEn ? 'Aquarium timeline' : '鱼缸时间线'}
                      className="inline-flex !h-7 !min-h-0 items-center rounded-full bg-[#F4F7F8] px-2.5 text-[11px] font-semibold text-[#1E3F4B] transition hover:bg-[#1E3F4B] hover:text-white cursor-pointer"
                    >
                      {isEn ? 'Full timeline' : '全部时间线'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsCalendarOpen(true)}
                      className="inline-flex !h-7 !min-h-0 items-center rounded-full bg-[#F4F7F8] px-2.5 text-[11px] font-semibold text-[#1E3F4B] transition hover:bg-[#1E3F4B] hover:text-white cursor-pointer"
                    >
                      {isEn ? 'Calendar' : '养护日历'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsWaterTrendOpen(true)}
                      className="inline-flex !h-7 !min-h-0 items-center rounded-full bg-[#F4F7F8] px-2.5 text-[11px] font-semibold text-[#1E3F4B] transition hover:bg-[#1E3F4B] hover:text-white cursor-pointer"
                    >
                      {isEn ? 'Water trends' : '水质趋势'}
                    </button>
                  </div>
                </div>

                {groupedByDay.length === 0 ? (
                  <p className="py-6 text-center text-[12px] text-slate-500">
                    {isEn ? 'No care records yet. Water changes, feedings, and additions will appear here.' : '暂无养护记录，换水、喂食、添鱼与观察后会按时间沉淀在这里。'}
                  </p>
                ) : (
                  <div className="relative pl-5 ml-1 space-y-5 before:absolute before:left-[7px] before:top-2 before:bottom-3 before:w-[2px] before:bg-slate-200/80">
                    {groupedByDay.map((day) => (
                      <div key={day.dateKey} className="relative">
                        <span className="absolute -left-[23px] top-1.5 h-3.5 w-3.5 rounded-full border-2 border-white shadow-xs bg-[#1E3F4B] ring-2 ring-slate-200" />
                        <div className="flex items-baseline justify-between mb-2">
                          <div className="font-mono text-[12px] font-bold text-slate-900">
                            {day.dateLabel}
                          </div>
                          <span className="text-[9.5px] font-bold px-2 py-0.5 rounded-full border bg-slate-50 text-slate-600 border-slate-200 tabular-nums">
                            {day.items.length} {isEn ? 'records' : '项记录'}
                          </span>
                        </div>
                        <div className="space-y-2">
                          {day.items.map((item) => {
                            const presented = presentCareTimelineItem(item, Boolean(isEn));
                            const speciesId = typeof item.payload?.speciesId === 'string' ? item.payload.speciesId : '';
                            const linkedFish = speciesId ? fishData.find((f) => f.id === speciesId) : null;
                            const isDateOnly = Boolean(item.payload?.dateOnly) || /^\d{4}-\d{2}-\d{2}$/.test(item.occurredAt.trim());
                            const timeStr = isDateOnly
                              ? (isEn ? 'Day' : '当日')
                              : (() => {
                                  const dt = new Date(item.occurredAt);
                                  return Number.isFinite(dt.getTime())
                                    ? new Intl.DateTimeFormat(isEn ? 'en-US' : 'zh-CN', { hour: '2-digit', minute: '2-digit' }).format(dt)
                                    : '';
                                })();
                            const iconEl = item.eventType === 'water_change'
                              ? <Droplets className="h-4 w-4 text-[#2A5B6C]" />
                              : item.eventType === 'feeding'
                                ? <Utensils className="h-4 w-4 text-[#2A5B6C]" />
                                : item.eventType === 'daily_check'
                                  ? <Activity className="h-4 w-4 text-[#2A5B6C]" />
                                  : item.eventType === 'settings_updated' || item.eventType === 'aquarium_created'
                                    ? <Settings className="h-4 w-4 text-[#2A5B6C]" />
                                    : <FishSymbol className="h-4 w-4 text-[#2A5B6C]" />;
                            return (
                              <div
                                key={item.id}
                                className="flex items-center justify-between gap-2.5 p-2.5 rounded-xl border border-slate-200/90 bg-white text-left"
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-50 border border-slate-200/80 shadow-2xs overflow-hidden p-0.5">
                                    {linkedFish ? (
                                      <img
                                        src={getSpeciesVisualSources(linkedFish).thumbnail}
                                        alt={linkedFish.name}
                                        className="h-full w-full object-contain"
                                        loading="lazy"
                                      />
                                    ) : iconEl}
                                  </span>
                                  <div className="min-w-0">
                                    <div className="text-[12.5px] font-bold text-slate-900 truncate">
                                      {presented.title}
                                    </div>
                                    {presented.label && (
                                      <div className="text-[10.5px] text-slate-500 truncate">
                                        {presented.label}
                                      </div>
                                    )}
                                  </div>
                                </div>
                                {timeStr && (
                                  <time className="shrink-0 font-mono text-[10.5px] font-bold text-slate-600 bg-slate-50 px-2 py-0.5 rounded-md border border-slate-200/80 tabular-nums" dateTime={item.occurredAt}>
                                    {timeStr}
                                  </time>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            );
          })()}
        tank={(
      <div id="aquarium-tank" tabIndex={-1} className="aquarium-tank relative h-full w-full overflow-hidden" data-aquarium-hierarchy-item="tank">
        {shouldLoadThreeAquarium ? (
          <Suspense
            fallback={
              <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#F4F7F8] to-[#FAF9F6] text-center">
                <div className="relative flex h-[76px] w-[76px] items-center justify-center">
                  <span className="pointer-events-none absolute inset-1 rounded-full border border-[#1E3F4B]/15 animate-ping" style={{ animationDuration: '2.4s' }} />
                  <span className="pointer-events-none absolute inset-2.5 rounded-full border border-[#4FD1C5]/35" />
                  <AquaMascotAvatar size={44} variant="circle" className="relative z-10 shadow-[0_8px_20px_rgba(30,63,75,0.18)]" />
                </div>
                <p className="mt-2.5 text-[12px] font-semibold text-[#1E3F4B]/75">
                  {isEn ? 'Preparing your tank…' : '正在铺设你的鱼缸…'}
                </p>
              </div>
            }
          >
            <ThreeAquarium
              aquarium={activeAquarium}
              activeSpecies={active3DSpecies}
              onSpeciesSelect={handleAquariumSpeciesSelect}
              framing="stage-cover"
              paused={isSettingsOpen || isAddFishOpen || isObservationOpen || isCalendarOpen || isWaterTrendOpen}
            />
          </Suspense>
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#F4F7F8] to-[#FAF9F6] text-center">
            <div className="relative flex h-[76px] w-[76px] items-center justify-center">
              <span className="pointer-events-none absolute inset-1 rounded-full border border-[#1E3F4B]/15 animate-ping" style={{ animationDuration: '2.4s' }} />
              <span className="pointer-events-none absolute inset-2.5 rounded-full border border-[#4FD1C5]/35" />
              <AquaMascotAvatar size={44} variant="circle" className="relative z-10 shadow-[0_8px_20px_rgba(30,63,75,0.18)]" />
            </div>
            <p className="mt-2.5 text-[12px] font-semibold text-[#1E3F4B]/75">
              {isEn ? 'Preparing your tank…' : '正在准备鱼缸画面…'}
            </p>
            {requiresManualThreeLoad && (
              <Button type="button" onClick={() => { setShouldLoadThreeAquarium(true); setRequiresManualThreeLoad(false); }} className="mt-3 h-9 rounded-full bg-[#1E3F4B] px-4 text-[11px] font-bold text-white shadow-sm hover:bg-[#162F38]">
                {isEn ? 'Load 3D Tank' : '点击进入 3D 鱼缸'}
              </Button>
            )}
          </div>
        )}

        {/* Species Overlay for 3D navigation (Mobile & Desktop): 静态眉题 + 明确可点选聚焦按钮 */}
        {activeAquarium && activeAquarium.fishes.length > 0 && (
          <div className="absolute top-2.5 left-2.5 right-3 sm:right-auto z-20 rounded-2xl bg-white/94 px-2.5 py-2 shadow-[0_8px_24px_-12px_rgba(22,42,51,0.14)] max-w-[calc(100%-24px)] sm:w-[184px] md:w-[200px] custom-scrollbar">
            <div className="mb-1.5 flex items-center justify-between gap-2 px-0.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-[11px] font-semibold tracking-tight text-[#162A33] whitespace-nowrap">
                  {isEn ? 'Residents' : '缸内居民'}
                </span>
                <span className="text-[11px] font-normal text-[#7B929C] whitespace-nowrap tabular-nums">
                  · {activeAquarium.fishes.reduce((sum, f) => sum + (f.quantity || 1), 0)}{isEn ? '' : '只'}
                </span>
              </div>
              <span className="text-[10px] font-normal text-[#8FA3AC] whitespace-nowrap shrink-0">
                {isEn ? 'Tap for profile' : '点看档案'}
              </span>
            </div>
            <div className="flex sm:flex-col gap-1.5 overflow-x-auto sm:overflow-y-auto max-h-[148px] app-scrollbar-hidden py-0.5">
              {Array.from(new Set(activeAquarium.fishes.map(f => f.fishId))).map(uId => {
                const fishInfo = fishData.find(f => f.id === uId);
                if (!fishInfo) return null;
                const count = activeAquarium.fishes.filter(f => f.fishId === uId).reduce((s, f) => s + (f.quantity || 1), 0);
                return (
                  <button
                    key={uId}
                    type="button"
                    title={isEn ? `Open ${fishInfo.name} profile` : `查看 ${fishInfo.name} 详情`}
                    onClick={() => handleAquariumSpeciesSelect(uId)}
                    className="group/item inline-flex items-center justify-between gap-1.5 rounded-full bg-[#F2F7FA] px-2.5 py-1 text-left text-[#162A33] transition-all hover:bg-[#E6F1F7] active:scale-[0.98] shrink-0 cursor-pointer"
                  >
                    <span className="flex items-center gap-1.5 min-w-0 flex-1">
                      <img src={getSpeciesVisualSources(fishInfo).thumbnail} alt={fishInfo.name} className={`w-5 h-4 sm:w-4 sm:h-4 rounded-md object-contain shrink-0 ${getSpeciesImageSurfaceClass(fishInfo)} ${getSpeciesImageClass(fishInfo)}`} />
                      <span className="text-[11px] font-medium truncate leading-none">{fishInfo.name}</span>
                      <span className="text-[10px] font-normal text-[#6B828C] whitespace-nowrap shrink-0 tabular-nums">×{count}</span>
                    </span>
                    <ChevronRight className="h-3 w-3 shrink-0 text-[#8FA3AC] group-hover/item:text-[#0369A1] transition-colors" />
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
        )}
      />
          );
        })()}
      </div>
      </div>

      {/* 手机端使用全局统一的 80% 底部抽屉 (从下拉起)；桌面端保持 3D 侧轨保持视角 */}
      {sceneTaskDrawer && (isPhoneLayout ? (
        <Draggable80Sheet
          isOpen={Boolean(sceneTaskDrawer)}
          onClose={() => setSceneTaskDrawer(null)}
          title={sceneTaskDrawer === 'care' ? (isEn ? 'Current care priorities' : '当前养护重点') : sceneTaskDrawer === 'compatibility' ? (isEn ? 'Compatibility Assessment' : '混养判断与替代方案') : (isEn ? 'Aquarium Timeline' : '鱼缸时间线')}
          subtitle={activeAquarium.name}
          icon={sceneTaskDrawer === 'care' ? <Heart className="h-5 w-5" /> : sceneTaskDrawer === 'compatibility' ? <ArrowLeftRight className="h-5 w-5" /> : <History className="h-5 w-5" />}
        >
          <div className="aquarium-scene-task-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain p-3 sm:p-4">
            {sceneTaskDrawer === 'care' ? renderPersonalizedCare() : sceneTaskDrawer === 'compatibility' ? (
              <CompatibilityRiskCalculator
                speciesIds={sceneCompatibilityIds}
                onSpeciesIdsChange={ids => {
                  setSceneCompatibilityIds(ids);
                  setCompatibilitySelection(ids);
                }}
                preferredSpeciesIds={(activeAquarium.fishes || []).map(item => item.fishId)}
                aquariums={aquariums}
                activeAquariumId={activeAquarium.id}
                onAquariumChange={id => {
                  if (aquariums.some(tank => tank.id === id)) setActiveId(id);
                }}
                onRequestTankInfo={(codes, id) => {
                  if (id !== activeAquarium.id) return;
                  const panel = getCompatibilityTankSettingsPanel(codes);
                  if (panel) {
                    setSceneTaskDrawer(null);
                    openAquariumSettings(panel);
                  }
                }}
                onAddToAquarium={async (items, id) => {
                  if (id !== activeAquarium.id) throw new Error('目标鱼缸已变化，请重新判断。');
                  await handleAddCompatibilitySpeciesToTank(items);
                  return { message: '已按照当前鱼缸的独立准入规则保存实际记录。' };
                }}
                onViewAquarium={() => setSceneTaskDrawer(null)}
                onRecordExistingObservation={openExistingCohabitationObservation}
              />
            ) : (
              <AquariumTimeline
                aquariumName={activeAquarium.name}
                items={buildAquariumTimeline({
                  aquarium: activeAquarium,
                  species: fishData,
                  diagnosisRecords,
                  feedingRecords,
                  reminders: careReminders,
                  persistedEvents: careTimelineEvents,
                })}
                reminders={careReminders.filter(item => !item.aquariumId || item.aquariumId === activeAquarium.id)}
                isEn={Boolean(isEn)}
                onBack={() => setSceneTaskDrawer(null)}
                onCreateRecurrence={handleCreateRecurrence}
                onChangeRecurrence={handleChangeRecurrence}
              />
            )}
          </div>
        </Draggable80Sheet>
      ) : (
        ((drawer: ReactNode) => sceneTaskDrawer === 'care' ? createPortal(drawer, document.body) : drawer)(
        <div data-ui-block="aquarium-scene-task-layer"
          className="pointer-events-none fixed inset-0 z-[75] flex justify-end">
          <aside data-ui-block="aquarium-scene-task-drawer"
            role="dialog" aria-modal="false"
            aria-label={sceneTaskDrawer === 'care' ? (isEn ? 'Current care priorities' : '当前养护重点') : sceneTaskDrawer === 'compatibility' ? '混养测算侧栏' : '鱼缸时间线侧栏'}
            className="pointer-events-auto flex h-full w-[min(95vw,620px)] min-w-0 flex-col overflow-hidden border-l border-slate-200 bg-[#FAFBFA] shadow-[-18px_0_46px_rgba(15,23,42,0.20)] md:w-[min(46vw,650px)]">
            <header className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3">
              <div className="min-w-0">
                <h2 className="text-base font-bold text-[#1E3F4B]">
                  {sceneTaskDrawer === 'care' ? (isEn ? 'Current care priorities' : '当前养护重点') : sceneTaskDrawer === 'compatibility' ? '混养判断与替代方案' : '鱼缸时间线'}
                </h2>
                <p className="truncate text-xs text-slate-500">{activeAquarium.name} · {isEn ? 'In-place view · scene preserved' : '侧栏查看 · 3D 视角保持'}</p>
              </div>
              <button type="button" data-action-id="aquarium.close-task-drawer"
                onClick={() => setSceneTaskDrawer(null)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                aria-label="关闭侧栏">
                <X className="h-5 w-5" />
              </button>
            </header>
            <div className="aquarium-scene-task-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain p-3 sm:p-4">
              {sceneTaskDrawer === 'care' ? renderPersonalizedCare() : sceneTaskDrawer === 'compatibility' ? (
                <CompatibilityRiskCalculator
                  speciesIds={sceneCompatibilityIds}
                  onSpeciesIdsChange={ids => {
                    setSceneCompatibilityIds(ids);
                    setCompatibilitySelection(ids);
                  }}
                  preferredSpeciesIds={(activeAquarium.fishes || []).map(item => item.fishId)}
                  aquariums={aquariums}
                  activeAquariumId={activeAquarium.id}
                  onAquariumChange={id => {
                    if (aquariums.some(tank => tank.id === id)) setActiveId(id);
                  }}
                  onRequestTankInfo={(codes, id) => {
                    if (id !== activeAquarium.id) return;
                    const panel = getCompatibilityTankSettingsPanel(codes);
                    if (panel) {
                      setSceneTaskDrawer(null);
                      openAquariumSettings(panel);
                    }
                  }}
                  onAddToAquarium={async (items, id) => {
                    if (id !== activeAquarium.id) throw new Error('目标鱼缸已变化，请重新判断。');
                    await handleAddCompatibilitySpeciesToTank(items);
                    return { message: '已按照当前鱼缸的独立准入规则保存实际记录。' };
                  }}
                  onViewAquarium={() => setSceneTaskDrawer(null)}
                  onRecordExistingObservation={openExistingCohabitationObservation}
                />
              ) : (
                <AquariumTimeline
                  aquariumName={activeAquarium.name}
                  items={buildAquariumTimeline({
                    aquarium: activeAquarium,
                    species: fishData,
                    diagnosisRecords,
                    feedingRecords,
                    reminders: careReminders,
                    persistedEvents: careTimelineEvents,
                  })}
                  reminders={careReminders.filter(item => !item.aquariumId || item.aquariumId === activeAquarium.id)}
                  isEn={Boolean(isEn)}
                  onBack={() => setSceneTaskDrawer(null)}
                  onCreateRecurrence={handleCreateRecurrence}
                  onChangeRecurrence={handleChangeRecurrence}
                />
              )}
            </div>
          </aside>
        </div>
        )
      ))}

      {/* 模块化抽离的 Aquarium 弹窗群 (Phase 1 - Batch 1) */}
      <EcoReportDialog
        open={isEcoDrawerOpen}
        onOpenChange={setIsEcoDrawerOpen}
        activeAquarium={activeAquarium}
        conflicts={conflicts}
        tankRiskItems={tankRiskItems}
        tankTimelineItems={tankTimelineItems}
        totalStockedQuantity={totalStockedQuantity}
        isEn={isEn}
        onOpenConflicts={() => { setIsEcoDrawerOpen(false); focusInlineTankRisks(); }}
        onNavigateToCompatibility={() => { setIsEcoDrawerOpen(false); openSceneCompatibility(); }}
      />

      <ReminderModals
        pendingReminderReschedule={pendingReminderReschedule}
        setPendingReminderReschedule={setPendingReminderReschedule}
        handleRescheduleReminder={handleRescheduleReminder}
        pendingReminderDelete={pendingReminderDelete}
        setPendingReminderDelete={setPendingReminderDelete}
        handleDeleteReminder={handleDeleteReminder}
        pendingDeleteAquariumId={pendingDeleteAquariumId}
        setPendingDeleteAquariumId={setPendingDeleteAquariumId}
        pendingDeleteAquarium={pendingDeleteAquarium}
        aquariums={aquariums}
        confirmDeleteAquarium={confirmDeleteAquarium}
        t={t}
      />

      <LocalDataDialog
        open={isLocalDataOpen}
        onOpenChange={setIsLocalDataOpen}
        t={t}
      />

      <TankPreviewDialog
        open={isTankPreviewOpen}
        onOpenChange={setIsTankPreviewOpen}
        activeAquarium={activeAquarium}
        active3DSpecies={active3DSpecies}
        setActive3DSpecies={setActive3DSpecies}
        handleAquariumSpeciesSelect={handleAquariumSpeciesSelect}
        tankVolumeLiters={tankVolumeLiters}
        totalStockedQuantity={totalStockedQuantity}
        isEn={isEn}
      />


      <DiagnosisWizardDialog
        isDiagnosisOpen={isDiagnosisOpen}
        setIsDiagnosisOpen={setIsDiagnosisOpen}
        requestDiagnosisClose={requestDiagnosisClose}
        diagnosisIssueType={diagnosisIssueType}
        diagnosisMode={diagnosisMode}
        setDiagnosisMode={setDiagnosisMode}
        handleDiagnosisPrevious={handleDiagnosisPrevious}
        diagnosisQuestionIndex={diagnosisQuestionIndex}
        isEn={isEn}
        t={t}
        aquariums={aquariums}
        activeAquarium={activeAquarium}
        setDiagnosisAquariumId={setDiagnosisAquariumId}
        setDiagnosisResult={setDiagnosisResult}
        setDiagnosisSaveMessage={setDiagnosisSaveMessage}
        setIsDiagnosisRecordSaved={setIsDiagnosisRecordSaved}
        diagnosisTankSummary={diagnosisTankSummary}
        diagnosisSummaryTags={[]}
        diagnosisHistory={diagnosisRecords}
        selectedDiagnosisRecord={selectedDiagnosisRecord}
        setSelectedDiagnosisRecord={setSelectedDiagnosisRecord}
        handleStartDiagnosisQuiz={handleStartDiagnosisQuiz}
        diagnosisRecentStatus={null}
        isMoreDiagnosisCategoriesOpen={isMoreDiagnosisCategoriesOpen}
        setIsMoreDiagnosisCategoriesOpen={setIsMoreDiagnosisCategoriesOpen}
        activeDiagnosisQuestions={activeDiagnosisQuestions}
        currentDiagnosisAnswer={currentDiagnosisAnswer}
        handleDiagnosisAnswerSelect={handleDiagnosisChoice}
        handleDiagnosisNext={handleDiagnosisNext}
        handleRunDiagnosis={handleRunDiagnosis}
        isDailyCheckQuiz={isDailyCheckQuiz}
        isDailyCheckReady={isDailyCheckReady}
        dailyCheckRequiredQuestions={dailyCheckRequiredQuestions}
        dailyCheckAnsweredCount={dailyCheckAnsweredCount}
        activeDiagnosisQuestion={activeDiagnosisQuestion}
        diagnosisSubmitRef={diagnosisSubmitRef}
        isDiagnosisExitConfirmOpen={isDiagnosisExitConfirmOpen}
        setIsDiagnosisExitConfirmOpen={setIsDiagnosisExitConfirmOpen}
        discardDiagnosisDraftAndClose={discardDiagnosisDraftAndClose}
        diagnosisAquariumId={diagnosisAquariumId}
        diagnosisResult={diagnosisResult}
        isDiagnosisLoading={isDiagnosisRecordSaving}
        isDiagnosisRecordSaved={isDiagnosisRecordSaved}
        diagnosisSaveMessage={diagnosisSaveMessage}
        handleSaveDiagnosisRecord={handleSaveDiagnosisRecord}
        dailyCheckAnswers={diagnosisQuizAnswers}
        setDailyCheckAnswers={setDiagnosisQuizAnswers}
      />

      <DailyCheckArticleDialog
        selectedDailyCheckArticle={selectedDailyCheckArticle}
        setSelectedDailyCheckArticle={setSelectedDailyCheckArticle}
        isEn={isEn}
        t={t}
      />

      <ObservationRecordDialog
        isRiskReminderOpen={isRiskReminderOpen}
        setIsRiskReminderOpen={setIsRiskReminderOpen}
        riskReminders={riskReminders}
        isObservationOpen={isObservationOpen}
        observationContext={isCohabitationObservationContext ? 'cohabitation' : 'routine'}
        setIsObservationOpen={open => {
          setIsObservationOpen(open);
          if (!open) setIsCohabitationObservationContext(false);
        }}
        observationOptions={observationOptions}
        observationChecks={observationChecks}
        setObservationChecks={setObservationChecks}
        getObservationOptionLabel={getObservationOptionLabel}
        onRecordObservationNormal={async () => {
          // Snapshot only fish actually registered in this tank; never pending candidates.
          const stockedSnapshot = (activeAquarium?.fishes || []).map(record => ({
            fishId: record.fishId,
            name: fishData.find(fish => fish.id === record.fishId)?.name || record.fishId,
            quantity: Math.max(1, record.quantity || 1),
          }));
          const snapshotLabel = stockedSnapshot.map(item => item.name + '×' + item.quantity).join('、');
          const createdRecord: LocalEventRecord = {
            id: Math.random().toString(36).substring(2, 9),
            aquariumId: activeId,
            createdAt: new Date().toISOString(),
            type: 'observation',
            note: isCohabitationObservationContext
              ? `混养日常观察（${snapshotLabel}）：暂未发现明显异常`
              : '未发现明显呼吸异常',
          };
          try {
            await persistCareTimelineEvent({
              aquariumId: activeId,
              eventType: 'observation',
              title: '记录观察',
              label: createdRecord.note,
              payload: isCohabitationObservationContext
                ? { observationContext: 'existing_cohabitation', stockedSnapshot, outcome: 'no_obvious_abnormality', changesCompatibility: false }
                : {},              occurredAt: createdRecord.createdAt,
              sourceType: 'observation_record',
              sourceId: createdRecord.id,
              isInferred: false,
            });
            const nextRecords = [...observationRecords, createdRecord];
            setObservationRecords(nextRecords);
            if (await resolveRepositoryMode() === 'local') patchLocalAppState({ observationRecords: nextRecords }, { debounce: true });
            setObservationChecks([]);
            if (!isCohabitationObservationContext) markPriorityTask('observeBreathing', 'observed_normal');
            setTankActionMessage(isCohabitationObservationContext
              ? (isEn ? 'Cohabitation check logged.'
                : '已记录本次混养状态，后续可继续留意游姿与进食。')
              : (isEn ? `Observation logged: ${format(new Date(), 'HH:mm')} no obvious breathing abnormality`
                : `已记录观察：${format(new Date(), 'HH:mm')} 未发现明显呼吸异常`));
            setIsObservationOpen(false);
            setIsCohabitationObservationContext(false);
          } catch {
            showToast(isEn ? 'Observation history could not be saved.' : '观察记录没有保存成功。', 'error');
          }
        }}
        onRecordObservationAbnormal={async () => {
          const note = normalizeObservationNote(observationChecks.length > 0 ? observationChecks.join('、') : '发现异常');
          const stockedSnapshot = (activeAquarium?.fishes || []).map(record => ({
            fishId: record.fishId,
            name: fishData.find(fish => fish.id === record.fishId)?.name || record.fishId,
            quantity: Math.max(1, record.quantity || 1),
          }));
          const snapshotLabel = stockedSnapshot.map(item => item.name + '×' + item.quantity).join('、');
          const createdRecord: LocalEventRecord = {
            id: Math.random().toString(36).substring(2, 9),
            aquariumId: activeId,
            createdAt: new Date().toISOString(),
            type: 'observation',
            note: isCohabitationObservationContext
              ? `混养异常记录（${snapshotLabel}）：${note}`
              : note,
          };
          try {
            await persistCareTimelineEvent({
              aquariumId: activeId,
              eventType: 'observation',
              title: '记录观察',
              label: createdRecord.note,
              payload: isCohabitationObservationContext
                ? { observationContext: 'existing_cohabitation', stockedSnapshot, outcome: 'abnormal_observed', changesCompatibility: false }
                : {},              occurredAt: createdRecord.createdAt,
              sourceType: 'observation_record',
              sourceId: createdRecord.id,
              isInferred: false,
            });
            const nextRecords = [...observationRecords, createdRecord];
            setObservationRecords(nextRecords);
            if (await resolveRepositoryMode() === 'local') patchLocalAppState({ observationRecords: nextRecords }, { debounce: true });
            if (!isCohabitationObservationContext) markPriorityTask('observeBreathing', 'observed_abnormal');
            setTankActionMessage(isCohabitationObservationContext
              ? (isEn ? 'Current tank abnormality saved; continue diagnosis. Compatibility warning unchanged.'
                : '已记录实际混养异常；请继续诊断，原混养风险不变。')
              : (isEn ? 'Breathing abnormality logged. Continue with the livestock health check.'
                : '已记录呼吸异常，建议继续完成鱼只异常诊断。'));
            setIsObservationOpen(false);
            setIsCohabitationObservationContext(false);
            openGlobalAquaAssistant(
              isEn
                ? `I just noticed abnormal signs in my tank (${note}). What could cause this and what should I check first?`
                : `我的鱼缸刚刚观察到异常：${note}，请帮我排查原因并告诉我现在最应该先检查什么？`
            );
          } catch {
            showToast(isEn ? 'Observation history could not be saved.' : '观察记录没有保存成功。', 'error');
          }
        }}
        isEn={isEn}
      />

      <OrganicAddFishDialog
        isAddFishOpen={isAddFishOpen}
        setIsAddFishOpen={setIsAddFishOpen}
        additionIntent={additionIntent}
        setAdditionIntent={(nextIntent) => {
          setAdditionIntent(nextIntent);
          resetAddFishAssessmentState();
        }}
        isEn={isEn}
        t={t}
        activeAquarium={activeAquarium}
        setFishSearchTerm={setFishSearchTerm}
        setAddFishCategory={setAddFishCategory}
        setSelectedAddFishItems={setSelectedAddFishItems}
        setAddFishSuccess={setAddFishSuccess}
        setAddFishDatePicker={setAddFishDatePicker}
        resetAddFishAssessmentState={resetAddFishAssessmentState}
        fishSearchTerm={fishSearchTerm}
        addFishList={addFishList}
        inspirationPool={addFishCandidatePool}
        selectedAddFishItems={selectedAddFishItems}
        toggleSelectedAddFish={toggleSelectedAddFish}
        getSpeciesNameLocalized={getSpeciesNameLocalized}
        selectedAddSpeciesCount={selectedAddSpeciesCount}
        selectedAddFishDetails={selectedAddFishDetails}
        updateSelectedAddFishItem={updateSelectedAddFishItem}
        addFishSuccess={addFishSuccess}
        getCompatibilityStatusLabelLocalized={getCompatibilityStatusLabelLocalized}
        handlePostRecordPrimaryAction={handlePostRecordPrimaryAction}
        handleContinueAddFish={handleContinueAddFish}
        addFishCompatibilityReview={addFishCompatibilityReview}
        addFishAssessmentPresentation={addFishAssessmentPresentation}
        isAddFishSaving={isAddFishSaving}
        isAssessingAddFish={isAddFishAssessmentLoading}
        handleAddFishSubmit={addFishCompatibilityReview
          ? addFishCompatibilityReview.policy === 'block'
            ? () => setAddFishCompatibilityReview(null)
            : () => void handleConfirmAddFishAfterReview()
          : () => void handleAddFish()}
        handleCreateSeparateTankForPlanned={handleCreateSeparateTankForPlanned}
        handleSavePlannedToWishlist={handleSavePlannedToWishlist}
        isCreatingSeparateTank={isCreatingSeparateTank}
        isRiskOverrideConfirmOpen={isRiskOverrideConfirmOpen}
        setIsRiskOverrideConfirmOpen={setIsRiskOverrideConfirmOpen}
        handleRiskOverrideAdd={handleRiskOverrideAdd}
        onRequestAddSpecies={(keyword) => {
          setIsAddFishOpen(false);
          const prefill = isEn
            ? `Please consider adding this species/variant to AquaGuide: ${keyword}`
            : `希望收录这个未找到的物种或改良品系：${keyword}（如了解学名或别名也可补充在这里）`;
          routeNavigate(`/settings?category=content&prefill=${encodeURIComponent(prefill)}`);
        }}
      />

      <TankCopilotDialog
        isEn={isEn}
        t={t}
        activeAquarium={activeAquarium}
        isTankCopilotOpen={isTankCopilotOpen}
        setIsTankCopilotOpen={setIsTankCopilotOpen}
        tankCopilotStep={tankCopilotStep}
        tankCopilotGoal={tankCopilotGoal}
        setTankCopilotGoal={setTankCopilotGoal}
        setTankCopilotError={setTankCopilotError}
        tankCopilotError={tankCopilotError}
        setTankCopilotResult={setTankCopilotResult}
        setTankCopilotAnswers={setTankCopilotAnswers}
        tankCopilotResult={tankCopilotResult}
        tankCopilotNeedsAnswers={tankCopilotNeedsAnswers}
        tankCopilotMissingQuestions={tankCopilotMissingQuestions}
        tankCopilotAnswers={tankCopilotAnswers}
        tankCopilotAllowedCandidates={tankCopilotAllowedCandidates}
        tankCopilotActionView={tankCopilotActionView}
        isTankCopilotPrimaryDisabled={isTankCopilotPrimaryDisabled}
        handleTankCopilotPrimaryAction={handleTankCopilotPrimaryAction}
        tankCopilotHasAnswer={tankCopilotHasAnswer}
        tankCopilotPrimaryLabel={tankCopilotPrimaryLabel}
      />

      <SmartRecommendDialog
        isEn={isEn}
        t={t}
        isSmartRecommendOpen={isSmartRecommendOpen}
        setIsSmartRecommendOpen={setIsSmartRecommendOpen}
        setSmartSimulation={setSmartSimulation}
        setSmartCandidateScopeIds={setSmartCandidateScopeIds}
        smartRecommendMode={smartRecommendMode}
        setSmartRecommendMode={setSmartRecommendMode}
        smartRecommendation={smartRecommendation}
        smartPreference={smartPreference}
        setSmartPreference={setSmartPreference}
        smartCandidateScope={smartCandidateScope}
        openSmartSimulation={openSmartSimulation}
        visibleSmartDirect={visibleSmartDirect}
        visibleSmartAdjustable={visibleSmartAdjustable}
        visibleSmartBlocked={visibleSmartBlocked}
        smartSimulation={smartSimulation}
        updateSmartSimulationQuantity={updateSmartSimulationQuantity}
        smartAddQuantity={smartAddQuantity}
        isSmartSimulationSaving={isSmartSimulationSaving}
        confirmSmartSimulationAdd={confirmSmartSimulationAdd}
      />

      <CareCalendarDialog
        isEn={isEn}
        t={t}
        isCalendarOpen={isCalendarOpen}
        setIsCalendarOpen={setIsCalendarOpen}
        setSelectedWaterChangeDate={setSelectedWaterChangeDate}
        setWaterChangeFeedback={setWaterChangeFeedback}
        setWaterChangeError={setWaterChangeError}
        latestWaterChangeDate={latestWaterChangeDate}
        nextSuggestedWaterChangeDate={nextSuggestedWaterChangeDate}
        shortestCycle={shortestCycle}
        waterChangedToday={waterChangedToday}
        waterChangeFeedback={waterChangeFeedback}
        waterChangeError={waterChangeError}
        calendarMonth={calendarMonth}
        setCalendarMonth={setCalendarMonth}
        waterChangeHistory={waterChangeHistory}
        diagnosisRecords={diagnosisRecords}
        feedingRecords={feedingRecords}
        activeId={activeId}
        selectedWaterChangeDate={selectedWaterChangeDate}
        isFutureWaterChangeDate={isFutureWaterChangeDate}
        selectedWaterDateHasRecord={selectedWaterDateHasRecord}
        isWaterChangeSaving={isWaterChangeSaving}
        setIsWaterChangeSaving={setIsWaterChangeSaving}
        handleToggleWaterChangeDate={handleToggleWaterChangeDate}
        getLocalDayKey={getLocalDayKey}
      />

      <BuildPlanDialog
        isEn={isEn}
        t={t}
        isBuildPlanOpen={isBuildPlanOpen}
        setIsBuildPlanOpen={setIsBuildPlanOpen}
        adaptedBuildPlans={adaptedBuildPlans}
        selectedBuildTemplate={selectedBuildTemplate}
        setSelectedBuildTemplateId={setSelectedBuildTemplateId}
        getTemplateVisualImages={getTemplateVisualImages}
        selectedAdaptedBuildPlan={selectedAdaptedBuildPlan}
        getTemplateEnvironmentSummary={getTemplateEnvironmentSummary}
        getTemplateLayoutSummary={getTemplateLayoutSummary}
        handleApplyBuildTemplate={handleApplyBuildTemplate}
      />

      {settingsDialog}

      <AquariumGuideDialog
        isGuideOpen={isGuideOpen}
        setIsGuideOpen={setIsGuideOpen}
        isEn={isEn}
      />

      <TankRosterDialog
        open={isTankArchiveExpanded}
        onOpenChange={setIsTankArchiveExpanded}
        activeAquarium={activeAquarium}
        onFocusSpecies={(sId) => setActive3DSpecies(sId)}
        onViewSpeciesDetail={(sId) => handleAquariumSpeciesSelect(sId)}
        renderCare={personalizedCare ? renderPersonalizedCare : undefined}
        onAddSpecies={() => openSpeciesAddition('record_existing')}
        isEn={isEn}
      />

      
      <WaterQualityTrendDialog
        open={isWaterTrendOpen}
        onOpenChange={setIsWaterTrendOpen}
        aquarium={activeAquarium}
        latestWaterChangeDate={latestWaterChangeDate}
        daysUntilChange={daysUntilChange}
        onSaveParameters={handleSaveParametersFromTrend}
        isEn={isEn}
      />

      {(() => {
        const activeDetailFish = selectedAqFish?.fish || selectedWishlistFish;
        return (
          <SpeciesDetailDialog
            fish={activeDetailFish}
            open={Boolean(activeDetailFish)}
            source="aquarium"
            aquariumContext={activeAquarium}
            imageSrc={activeDetailFish ? getSpeciesDisplayImage(activeDetailFish) : ''}
            owned={Boolean(activeDetailFish && activeAquarium.fishes.some(item => item.fishId === activeDetailFish.id))}
            inCalculator={Boolean(activeDetailFish && sceneCompatibilityIds.includes(activeDetailFish.id))}
            inWishlist={Boolean(activeDetailFish && wishlistFishIds.has(activeDetailFish.id))}
            onOpenChange={(open) => {
              if (!open) closeAquariumSpeciesDetail();
            }}
            onSelectSpecies={(nextFish) => {
              const ownedRow = activeAquarium.fishes.find(item => item.fishId === nextFish.id);
              if (ownedRow) {
                setSelectedAqFish({ fish: nextFish, aqFish: ownedRow });
                setSelectedWishlistFish(null);
              } else {
                setSelectedWishlistFish(nextFish);
                setSelectedAqFish(null);
              }
            }}
            onAddToTank={(nextFish) => {
              closeAquariumSpeciesDetail(false);
              openSpeciesAddition('record_existing', nextFish.id);
            }}
            onAddToCalculator={(nextFish) => {
              const nextIds = sceneCompatibilityIds.includes(nextFish.id)
                ? sceneCompatibilityIds
                : [...sceneCompatibilityIds, nextFish.id];
              setSceneCompatibilityIds(nextIds);
              setCompatibilitySelection(nextIds);
              closeAquariumSpeciesDetail(false);
              openSceneCompatibility();
            }}
            onToggleWishlist={(fishId) => toggleWishlist(fishId)}
            onGoCalculator={() => {
              closeAquariumSpeciesDetail(false);
              openSceneCompatibility();
            }}
            onViewInTank={() => {
              closeAquariumSpeciesDetail(false);
            }}
            onOpenTankSettings={(panel) => {
              closeAquariumSpeciesDetail(false);
              openAquariumSettings(panel);
            }}
          />
        );
      })()}

      {activeAquarium && (
        <SpeciesSplitTankDialog
          open={splitTankTarget.open}
          onOpenChange={(open) => setSplitTankTarget((prev) => ({ ...prev, open }))}
          sourceAquarium={activeAquarium}
          allAquariums={aquariums}
          initialSpeciesId={splitTankTarget.speciesId}
          isEn={Boolean(isEn)}
          onTransferToExisting={handleTransferSpeciesToExistingTank}
          onTransferToNewTank={handleTransferSpeciesToNewTank}
        />
      )}

      {activeAquarium && livestockQuickSheet.open && livestockQuickSheet.speciesId && (() => {
        const sid = livestockQuickSheet.speciesId;
        const species = fishData.find((f) => f.id === sid);
        const rows = activeAquarium.fishes.filter((r) => r.fishId === sid);
        const qty = rows.reduce((n, r) => n + (r.quantity || 1), 0);
        const smart = tankSmartCare?.speciesGuidesById[sid];
        const status = resolveFishCareStatus(rows, Boolean(smart?.isNewResident));
        return (
          <LivestockQuickActionSheet
            open={livestockQuickSheet.open}
            initialMode={livestockQuickSheet.mode}
            speciesId={sid}
            speciesName={species ? getSpeciesNameLocalized(species, isEn) : sid}
            speciesScientificName={species?.scientificName}
            speciesImage={species ? getSpeciesDisplayImage(species) : undefined}
            currentStatus={status}
            currentQty={qty}
            isEn={Boolean(isEn)}
            onClose={() => setLivestockQuickSheet((prev) => ({ ...prev, open: false }))}
            onSelectStatus={(nextStatus) => handleQuickSetCareStatus(sid, nextStatus)}
            onQuickAddOne={() => handleQuickAddOne(sid)}
            onOpenTransfer={() => setSplitTankTarget({ open: true, speciesId: sid })}
            onRecordDeath={(input) => handleQuickRecordDeath(sid, input)}
            onAdjustQty={(nextQty) => handleQuickAdjustQty(sid, nextQty)}
          />
        );
      })()}

    </div>
  );
}
