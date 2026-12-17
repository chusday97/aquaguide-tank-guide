import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Popover } from '@base-ui/react/popover';
import {
  ArrowLeft,
  ArrowLeftRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  Heart,
  Info,
  Plus,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { Aquarium, Fish, MemorialCauseCode } from '../../types';
import { runtimeFishData as fishData } from '../../data/runtimeContentCatalog';
import { fishData as seedFishData } from '../../data/fishData';
import { getHouseholdSourceOnlyBatchReference } from '../../data/catalogHouseholdSourceOnlyBatchReferences';
import { getSharedFamilyHouseholdWaterReference } from '../../data/catalogOpenLicensedHouseholdCareBatch';
import {
  getCareTaxonomyPath,
  getSpeciesRoleLabel as getSpeciesRole,
} from '../../modules/species/species.service';
import { getSpeciesHousingAuthority } from '../../modules/knowledge/speciesHousingAuthority';
import { getCompatibilitySpeciesOverview } from '../../services/compatibility/compatibility-species-overview.service';
import { buildBeginnerSpeciesSummary } from '../../modules/knowledge/speciesBeginnerSummary';
import { buildSpeciesKnowledgeProfile } from '../../modules/knowledge/speciesKnowledge';
import { resolveSpeciesFeedingPresentation } from '../../modules/knowledge/speciesFeedingPresentation';
import {
  deriveSpeciesGroups,
  findGroupForSpecies,
  getVariantLabel,
  type SpeciesGroup,
} from '../../lib/speciesGrouping';
import {
  getSpeciesDisplayImage,
  getSpeciesVisualSources,
} from '../../lib/speciesVisual';
import { markSpeciesViewed } from '../../services/onboarding/onboarding.service';
import { normalizeSpeciesBatches } from '../../services/aquarium/species-batches.service';
import { AdaptiveDetailContent } from '../common/AdaptiveDetailContent';
import { ResilientImage } from '../common/ResilientImage';
import type { PreviewImage } from '../common/ImagePreviewModal';
import { QuickDatePicker } from '../forms/QuickDatePicker';
import { MemorialCauseSelector } from '../memorial/MemorialCauseSelector';

const ImagePreviewModal = lazy(() =>
  import('../common/ImagePreviewModal').then(module => ({
    default: module.ImagePreviewModal,
  }))
);

export type UnifiedSpeciesDetailDialogProps = {
  fish: Fish | null;
  open: boolean;
  source: 'atlas' | 'aquarium';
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
  onRecordDeath?: (
    fish: Fish,
    input: {
      date: string;
      causeCodes: MemorialCauseCode[];
      reason?: string;
      batchId?: string;
      operationId: string;
    }
  ) => void | Promise<void>;
};

const getLocalDateValue = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
};

const getMinimumTankLiters = (fish: Fish) => {
  const fact = buildBeginnerSpeciesSummary(fish).facts.find(
    item => item.label === '至少多大鱼缸'
  );
  const match = fact?.verified ? fact.value.match(/\d+(?:\.\d+)?/) : null;
  return match ? Number(match[0]) : null;
};

const getSpecimenVariantDisplayName = (
  variant: Fish,
  group?: SpeciesGroup | null
) => {
  if (group) {
    const label = getVariantLabel(variant, group);
    if (label && label !== '标准款' && label !== 'Standard') {
      return label;
    }
  }
  return variant.name || '';
};

export function UnifiedSpeciesDetailDialog({
  fish,
  open,
  aquariumContext,
  imageSrc,
  owned,
  inCalculator,
  inWishlist,
  detailFeedback,
  onOpenChange,
  onSelectSpecies,
  onAddToTank,
  onAddToCalculator,
  onToggleWishlist,
  onGoCalculator,
  onViewInTank,
  onRecordDeath,
}: UnifiedSpeciesDetailDialogProps) {
  const { t, i18n } = useTranslation();
  const isEn = Boolean(i18n.language?.startsWith('en'));

  const allGroups = useMemo(() => deriveSpeciesGroups(fishData), []);
  const selectedGroup = useMemo(
    () => (fish ? findGroupForSpecies(fish.id, allGroups) : null),
    [fish, allGroups]
  );

  const [activeVariantId, setActiveVariantId] = useState<string>('');
  const [isModalScrolled, setIsModalScrolled] = useState(false);
  const [previewImages, setPreviewImages] = useState<PreviewImage[]>([]);
  const [previewIndex, setPreviewIndex] = useState(0);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [inlineFeedback, setInlineFeedback] = useState('');

  const [isDeathFormOpen, setIsDeathFormOpen] = useState(false);
  const [deathDate, setDeathDate] = useState(getLocalDateValue);
  const [deathCauseCodes, setDeathCauseCodes] = useState<MemorialCauseCode[]>([]);
  const [deathReason, setDeathReason] = useState('');
  const [deathBatchId, setDeathBatchId] = useState('');
  const [deathOperationId, setDeathOperationId] = useState('');
  const [deathError, setDeathError] = useState('');
  const [memorialSubmissionUncertain, setMemorialSubmissionUncertain] = useState(false);
  const [isRecordingDeath, setIsRecordingDeath] = useState(false);
  const deathReasonRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    setActiveVariantId(fish?.id || '');
    setIsModalScrolled(false);
    setInlineFeedback('');
    setIsDeathFormOpen(false);
    setDeathError('');
    setMemorialSubmissionUncertain(false);
  }, [fish?.id, open]);

  const selectedGroupVariant = useMemo(() => {
    if (!fish) return null;
    if (selectedGroup) {
      return (
        selectedGroup.variants.find(v => v.id === activeVariantId) || fish
      );
    }
    return fish;
  }, [fish, selectedGroup, activeVariantId]);

  const ownedRecord = useMemo(
    () =>
      aquariumContext?.fishes.find(
        item => item.fishId === selectedGroupVariant?.id
      ),
    [aquariumContext, selectedGroupVariant?.id]
  );
  const deathBatches = useMemo(
    () => (ownedRecord ? normalizeSpeciesBatches(ownedRecord) : []),
    [ownedRecord]
  );

  useEffect(() => {
    if (open && selectedGroupVariant?.id) {
      markSpeciesViewed();
    }
  }, [open, selectedGroupVariant?.id]);

  const getDifficultyLabel = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy':
        return t('encyclopedia.difficultyEasyShort');
      case 'Medium':
        return t('encyclopedia.difficultyMediumShort');
      case 'Hard':
        return t('encyclopedia.difficultyHardShort');
      default:
        return difficulty;
    }
  };

  const handleVariantSelect = (variant: Fish) => {
    setActiveVariantId(variant.id);
    onSelectSpecies?.(variant);
  };

  const openSpeciesPreview = (target: Fish) => {
    const src =
      getSpeciesVisualSources(target).detail ||
      imageSrc ||
      getSpeciesDisplayImage(target);
    setPreviewImages([
      {
        src,
        title: target.name,
      },
    ]);
    setPreviewIndex(0);
    setIsPreviewOpen(true);
  };

  const handleRecordDeath = async () => {
    if (!selectedGroupVariant || isRecordingDeath || memorialSubmissionUncertain) {
      return;
    }
    if (!deathDate || (deathCauseCodes.length === 0 && !deathReason.trim())) {
      setDeathError(
        isEn
          ? 'Choose a possible cause or add your own.'
          : '请选择一个可能原因，或填写自定义原因。'
      );
      return;
    }
    if (deathCauseCodes.includes('other') && !deathReason.trim()) {
      setDeathError(
        isEn
          ? 'Add a short note for “Other”.'
          : '选择“其他”后，请补充自定义原因。'
      );
      deathReasonRef.current?.focus();
      return;
    }
    setIsRecordingDeath(true);
    setDeathError('');
    let mutationAttempted = false;
    try {
      const selectedBatchId = deathBatchId || deathBatches[0]?.id;
      if (deathBatches.length > 0 && !selectedBatchId) {
        throw new Error(t('livestock.selectMemorialBatch'));
      }
      const operationId = deathOperationId || crypto.randomUUID();
      setDeathOperationId(operationId);
      if (onRecordDeath) {
        mutationAttempted = true;
        await onRecordDeath(selectedGroupVariant, {
          date: deathDate,
          causeCodes: deathCauseCodes,
          reason: deathReason.trim() || undefined,
          batchId: selectedBatchId,
          operationId,
        });
      } else {
        const { getCurrentAquaGuideRepository } = await import(
          '../../services/repository/repository-provider'
        );
        const { saveCollectionMemorialWithInventory } = await import(
          '../../services/collection/collection-memorial-command.service'
        );
        const repository = await getCurrentAquaGuideRepository();
        mutationAttempted = true;
        const result = await saveCollectionMemorialWithInventory(repository, {
          speciesCatalogKey: selectedGroupVariant.id,
          date: deathDate,
          causeCodes: deathCauseCodes,
          reason: deathReason.trim() || undefined,
          batchId: selectedBatchId,
          operationId,
        });
        if (!result.verified) {
          throw new Error(
            isEn
              ? 'Submission may have succeeded. Refresh before trying again.'
              : '可能已提交，请先刷新核对生命纪念及缸内数量，勿重复提交。'
          );
        }
      }
      setIsDeathFormOpen(false);
      setDeathBatchId('');
      setDeathCauseCodes([]);
      setDeathOperationId('');
      setInlineFeedback(
        isEn
          ? `Saved memorial for ${selectedGroupVariant.name}.`
          : `已保存 ${selectedGroupVariant.name} 的生命纪念。`
      );
    } catch (error) {
      if (mutationAttempted) setMemorialSubmissionUncertain(true);
      setDeathError(
        error instanceof Error
          ? error.message
          : isEn
            ? 'Status unknown; refresh before retrying.'
            : '记录状态不明，请刷新核对后再操作。'
      );
    } finally {
      setIsRecordingDeath(false);
    }
  };

  if (!selectedGroupVariant) {
    return null;
  }

  // Exact display guards matching Encyclopedia.tsx
  const seedHousing = seedFishData.find(
    item => item.id === selectedGroupVariant.id
  );
  const mistakenPlantTemplate =
    '属于造景或植物类，不会主动攻击鱼虾；主要注意光照、底床和是否会被草食性鱼啃食。';
  const repairAtlasCopy =
    selectedGroupVariant.housingReason?.trim() === mistakenPlantTemplate &&
    !!seedHousing &&
    seedHousing.housingMode === '谨慎混养' &&
    /(?:不是|而非|并非)水草或造景/.test(seedHousing.housingReason || '') &&
    seedHousing.scientificName === selectedGroupVariant.scientificName;
  const existingRole = getSpeciesRole(selectedGroupVariant, isEn);
  const standaloneAdvice =
    repairAtlasCopy &&
    (getSpeciesHousingAuthority(selectedGroupVariant, isEn).solitaryRequired ||
      existingRole.includes('Single Species') ||
      existingRole.includes('建议单养'));
  const atlasHousingMode = standaloneAdvice
    ? '建议单养'
    : repairAtlasCopy
      ? seedHousing!.housingMode
      : selectedGroupVariant.housingMode;
  const atlasHousingReason = repairAtlasCopy
    ? seedHousing!.housingReason
    : selectedGroupVariant.housingReason;

  const staleMorphDescription =
    (selectedGroupVariant.id === 'sp_0372' &&
      selectedGroupVariant.description?.includes(
        '适合在有大量石洞躲避的中型缸'
      )) ||
    (selectedGroupVariant.id === 'sp_0416' &&
      selectedGroupVariant.description?.includes(
        '非常认主，看到主人会主动游过来索食'
      )) ||
    (selectedGroupVariant.id === 'sp_0374' &&
      selectedGroupVariant.description?.includes('更适合家庭中型鱼缸')) ||
    (selectedGroupVariant.id === 'sp_0270' &&
      selectedGroupVariant.description?.includes(
        '食土鲷的白化品种。长鳍飘逸，红眼明显'
      )) ||
    (selectedGroupVariant.id === 'sp_0110' &&
      selectedGroupVariant.description?.includes(
        '背鳍带有梦幻的亮蓝色边缘'
      )) ||
    (selectedGroupVariant.id === 'sp_0217' &&
      selectedGroupVariant.description?.includes('身体发出耀眼的白金光泽')) ||
    (selectedGroupVariant.id === 'sp_0414' &&
      selectedGroupVariant.description?.includes(
        '银白色的长鳍在水中飘逸感无敌'
      ));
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
  const atlasDescription =
    staleMorphDescription &&
    correctedMorphDescription &&
    seedHousing?.scientificName === selectedGroupVariant.scientificName
      ? seedHousing.description
      : selectedGroupVariant.description;

  const variantCount = selectedGroup?.variantCount ?? 1;
  const variants = selectedGroup?.variants ?? [selectedGroupVariant];
  const heroDetailImage =
    getSpeciesVisualSources(selectedGroupVariant).detail ||
    imageSrc ||
    getSpeciesDisplayImage(selectedGroupVariant);
  const feedingPresentation = resolveSpeciesFeedingPresentation(
    selectedGroupVariant
  );

  return (
    <>
      <Dialog
        open={open && Boolean(selectedGroupVariant)}
        onOpenChange={onOpenChange}
      >
        <AdaptiveDetailContent showCloseButton={false}>
          <div className="relative flex min-h-0 flex-1 flex-col">
            {/* 1. 弹窗顶栏 */}
            <DialogHeader className="sticky top-0 z-20 flex flex-row items-center justify-between gap-2 border-b border-border/70 bg-white/95 px-3.5 sm:px-5 py-2 backdrop-blur-md">
              <div className="flex items-center gap-2 min-w-0 shrink-0">
                <button
                  type="button"
                  onClick={() => onOpenChange(false)}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-2xs hover:border-[#1E3F4B]/40 hover:bg-[#EFF6F8] hover:text-[#1E3F4B] active:scale-95 transition-all cursor-pointer"
                  aria-label={isEn ? 'Back' : '返回'}
                  title={isEn ? 'Back' : '返回'}
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <div className="min-w-0">
                  <DialogTitle className="text-[13.5px] sm:text-[14.5px] font-bold text-slate-800 leading-tight truncate">
                    {selectedGroupVariant.name}
                  </DialogTitle>
                  <DialogDescription className="font-mono text-[9px] font-medium text-slate-400 truncate">
                    No.{selectedGroupVariant.id.replace('sp_', '')}
                    {variantCount > 1 && selectedGroup
                      ? ` · ${
                          selectedGroup.groupName !== selectedGroupVariant.name
                            ? `${selectedGroup.groupName} · `
                            : ''
                        }${variantCount} ${isEn ? 'variants' : '个品系'}`
                      : ` · ${isEn ? 'Species profile' : '物种档案'}`}
                  </DialogDescription>
                </div>
              </div>

              <div className="flex items-center gap-1.5 min-w-0 justify-end flex-1">
                {variants.length > 1 && (
                  <div
                    className={`flex items-center gap-1 overflow-x-auto scrollbar-none py-0.5 px-0.5 max-w-[190px] sm:max-w-[340px] transition-all duration-300 ${
                      isModalScrolled
                        ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
                        : 'opacity-0 -translate-y-1 scale-95 pointer-events-none sm:opacity-100 sm:translate-y-0 sm:scale-100 sm:pointer-events-auto'
                    }`}
                  >
                    {variants.map(variant => {
                      const active = variant.id === selectedGroupVariant.id;
                      const displayName = getSpecimenVariantDisplayName(
                        variant,
                        selectedGroup
                      );
                      return (
                        <button
                          key={variant.id}
                          type="button"
                          title={displayName}
                          aria-label={displayName}
                          onClick={e => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleVariantSelect(variant);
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
                  onClick={() => onOpenChange(false)}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 transition-colors cursor-pointer"
                  aria-label={isEn ? 'Close' : '关闭'}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </DialogHeader>

            {/* 2. 弹窗滚动主体 */}
            <div
              onScroll={e => {
                const scrolled = e.currentTarget.scrollTop > 60;
                if (scrolled !== isModalScrolled) setIsModalScrolled(scrolled);
              }}
              className="modalBody app-scrollbar-hidden flex-1 overflow-y-auto px-3.5 sm:px-5 py-3 space-y-3 max-w-3xl mx-auto w-full"
            >
              {/* 品系/变种切换轨 */}
              {variants.length > 1 && selectedGroup && (
                <div className="rounded-[14px] border border-slate-200/80 bg-slate-50/80 p-2.5 shadow-2xs">
                  <div className="flex items-center justify-between mb-1.5 px-0.5">
                    <span className="text-[10.5px] font-bold text-slate-700 flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#1E3F4B]" />
                      <span>{isEn ? 'Variants' : '品系 / 变种选择'}</span>
                      <span className="text-[9px] font-mono text-slate-400">
                        ({variantCount})
                      </span>
                    </span>
                    <span className="text-[10px] font-semibold text-[#1E3F4B] bg-[#EFF6F8] border border-[#1E3F4B]/20 rounded-full px-2 py-0.5">
                      {selectedGroupVariant.name}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-0.5 px-0.5">
                    {variants.map(variant => {
                      const active = variant.id === selectedGroupVariant.id;
                      const displayName = getSpecimenVariantDisplayName(
                        variant,
                        selectedGroup
                      );
                      return (
                        <button
                          key={variant.id}
                          type="button"
                          title={displayName}
                          aria-label={displayName}
                          onClick={e => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleVariantSelect(variant);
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

              {/* 核心档案区 */}
              <section className="space-y-2.5">
                {/* 标本大图与特征胶囊 */}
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
                        src={heroDetailImage}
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
                    {['sp_0110', 'sp_0217', 'sp_0270', 'sp_0414'].includes(
                      selectedGroupVariant.id
                    ) && (
                      <span
                        data-atlas-scientific-identity-held={
                          selectedGroupVariant.id
                        }
                        className="mt-0.5 block text-[10px] font-normal not-italic text-slate-400"
                      >
                        {isEn
                          ? 'Similar trade names exist; confirm before buying'
                          : '市面同名品种较多，买前建议确认'}
                      </span>
                    )}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center justify-center gap-1">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9.5px] font-medium ${
                        selectedGroupVariant.difficulty === 'Easy'
                          ? 'bg-emerald-100 text-emerald-800'
                          : selectedGroupVariant.difficulty === 'Medium'
                            ? 'bg-sky-100 text-sky-800'
                            : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {getDifficultyLabel(selectedGroupVariant.difficulty)}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[9.5px] font-medium text-slate-700">
                      {selectedGroupVariant.waterType === 'saltwater'
                        ? '海水'
                        : selectedGroupVariant.waterType === 'brackish'
                          ? '汽水'
                          : selectedGroupVariant.waterType === 'freshwater'
                            ? '淡水'
                            : `${getCareTaxonomyPath(selectedGroupVariant).waterType}（分类参考）`}{' '}
                      ·{' '}
                      {selectedGroupVariant.temperament === 'Peaceful'
                        ? '温和'
                        : selectedGroupVariant.temperament === 'Aggressive'
                          ? '好斗'
                          : '有领地性'}
                    </span>
                    {(() => {
                      const temp = getCompatibilitySpeciesOverview(
                        selectedGroupVariant
                      ).reviewedRanges.temperature;
                      if (!temp) return null;
                      return (
                        <span className="inline-flex items-center rounded-md bg-[#EEF6F9] px-2 py-0.5 text-[10px] font-semibold text-[#1E4E62]">
                          {temp.min}–{temp.max}°C
                        </span>
                      );
                    })()}
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[9.5px] font-medium text-slate-700">
                      {atlasHousingMode || '自然生息'}
                    </span>
                  </div>
                </div>

                {/* 7 张统一参数卡 */}
                {(() => {
                  const reviewed = getCompatibilitySpeciesOverview(
                    selectedGroupVariant
                  );
                  const temp = reviewed.reviewedRanges.temperature;
                  const ph = reviewed.reviewedRanges.ph;
                  const minTank = getMinimumTankLiters(selectedGroupVariant);
                  const sizeProfile = buildSpeciesKnowledgeProfile(
                    selectedGroupVariant
                  ).knowledge.spaceAndGrowth;
                  const adult =
                    sizeProfile?.evidence.reviewStatus === 'reviewed'
                      ? sizeProfile.adultLengthCm
                      : null;
                  const sourceRef = getHouseholdSourceOnlyBatchReference(
                    selectedGroupVariant.id
                  );
                  const genusContextOnly =
                    !!sourceRef &&
                    reviewed.identityHeld &&
                    ['sp_0217', 'sp_0270', 'sp_0414'].includes(
                      selectedGroupVariant.id
                    ) &&
                    sourceRef.speciesId === selectedGroupVariant.id &&
                    sourceRef.sourceScope === 'genus_context_only' &&
                    sourceRef.scientificName === 'Geophagus' &&
                    sourceRef.sourceReview !== 'insufficient' &&
                    !sourceRef.fieldAuthorityApproved &&
                    !sourceRef.compatibilityEligible &&
                    /^[a-f0-9]{64}$/.test(sourceRef.sourcePageSHA256);
                  const tradeIdentityOnly =
                    !!sourceRef &&
                    reviewed.identityHeld &&
                    selectedGroupVariant.id === 'sp_0110' &&
                    sourceRef.speciesId === selectedGroupVariant.id &&
                    sourceRef.sourceScope === 'trade_identity_context_only' &&
                    sourceRef.publisherScientificName === 'Channa bipuli' &&
                    sourceRef.sourceReview !== 'insufficient' &&
                    !sourceRef.fieldAuthorityApproved &&
                    !sourceRef.compatibilityEligible &&
                    /^[a-f0-9]{64}$/.test(sourceRef.sourcePageSHA256);
                  const independentlyReferencedHeldLoach =
                    !!sourceRef &&
                    selectedGroupVariant.id === 'sp_0127' &&
                    selectedGroupVariant.scientificName === 'Botia almorhae' &&
                    sourceRef.scientificName === 'Botia almorhae' &&
                    sourceRef.sourceScope === 'exact_species' &&
                    sourceRef.publisher === 'Fishkeeping' &&
                    sourceRef.sourceUrl ===
                      'https://www.fishkeeping.co.uk/modules/caresheets/caresheet.php?caresheetID=200' &&
                    sourceRef.sourcePageSHA256 ===
                      '7bdedb214400c20b03e76e370587620a1aa570c456dea1343372ff2b895b1a70' &&
                    sourceRef.fieldAuthorityApproved === false &&
                    sourceRef.compatibilityEligible === false;
                  const exact =
                    !!sourceRef &&
                    (!reviewed.identityHeld ||
                      independentlyReferencedHeldLoach) &&
                    sourceRef.sourceReview !== 'insufficient' &&
                    sourceRef.sourceScope === 'exact_species' &&
                    sourceRef.publisher !== 'FishBase' &&
                    sourceRef.scientificName.trim().toLowerCase() ===
                      (selectedGroupVariant.scientificName || '')
                        .trim()
                        .toLowerCase() &&
                    /^[a-f0-9]{64}$/.test(sourceRef.sourcePageSHA256);
                  const independentlyMatchedGuppy =
                    !!sourceRef &&
                    (selectedGroupVariant.id === 'sp_0145' ||
                      selectedGroupVariant.id === 'sp_0170') &&
                    sourceRef.sourceScope === 'base_species_only' &&
                    sourceRef.scientificName === 'Poecilia reticulata' &&
                    sourceRef.priorityVarietyCareEvidence?.family === 'guppy' &&
                    sourceRef.priorityVarietyCareEvidence
                      .strictMetricEligible === true &&
                    sourceRef.priorityVarietyCareEvidence
                      .catalogScientificName ===
                      selectedGroupVariant.scientificName &&
                    sourceRef.priorityVarietyCareEvidence
                      .variantCareApproved === false &&
                    sourceRef.priorityVarietyCareEvidence
                      .compatibilityEligible === false &&
                    /^[a-f0-9]{64}$/.test(
                      sourceRef.priorityVarietyCareEvidence.primarySource
                        .originalPageSHA256
                    );
                  const heldOriginalSourcePreview =
                    !!sourceRef &&
                    reviewed.identityHeld &&
                    !!sourceRef.heldOriginalCareCandidate &&
                    sourceRef.sourceReview !== 'insufficient' &&
                    sourceRef.heldOriginalCareCandidate
                      .catalogScientificName ===
                      selectedGroupVariant.scientificName &&
                    (sourceRef.heldOriginalCareCandidate.evidenceScope ===
                      'identity_held_original_species_context' ||
                      sourceRef.heldOriginalCareCandidate.evidenceScope ===
                        'identity_held_domestic_trade_context') &&
                    sourceRef.heldOriginalCareCandidate
                      .fieldAuthorityApproved === false &&
                    sourceRef.heldOriginalCareCandidate
                      .compatibilityEligible === false &&
                    sourceRef.fieldAuthorityApproved === false &&
                    sourceRef.compatibilityEligible === false;
                  const heldDomesticTradePreview =
                    heldOriginalSourcePreview &&
                    sourceRef?.heldOriginalCareCandidate?.evidenceScope ===
                      'identity_held_domestic_trade_context';

                  type Field =
                    | 'temperature'
                    | 'ph'
                    | 'gh'
                    | 'adult_size'
                    | 'tank_size'
                    | 'group_size'
                    | 'temperament';

                  const findReference = (field: Field) => {
                    if (
                      sourceRef?.sourceReview === 'insufficient' ||
                      (reviewed.identityHeld &&
                        !independentlyMatchedGuppy &&
                        !independentlyReferencedHeldLoach &&
                        !heldOriginalSourcePreview)
                    ) {
                      return null;
                    }
                    if (heldOriginalSourcePreview) {
                      const heldField =
                        sourceRef?.heldOriginalCareCandidate?.fields.find(
                          f =>
                            f.field === field &&
                            f.sourceReview === 'pending' &&
                            f.fieldAuthorityApproved === false &&
                            f.compatibilityEligible === false &&
                            f.sourceScope ===
                              'original_species_or_related_form_context' &&
                            f.sourceUrl.startsWith('https://') &&
                            /^[a-f0-9]{64}$/.test(f.sourcePageSHA256)
                        );
                      if (
                        !heldField &&
                        field === 'adult_size' &&
                        selectedGroupVariant.id === 'sp_0374'
                      ) {
                        const variant = sourceRef?.next25SourceOnlyCandidate;
                        const match = variant?.fields.find(
                          item =>
                            item.field === 'adult_size' &&
                            item.sourceScope ===
                              'named_variant_trade_web_extract_not_raw_html' &&
                            item.sourceReview === 'pending' &&
                            item.fieldAuthorityApproved === false &&
                            item.compatibilityEligible === false &&
                            item.sourceUrl ===
                              'https://www.mariolabali.com/catalog/freshwater-fish/american-cichlids/short-body-oscar' &&
                            /^[a-f0-9]{64}$/.test(item.sourcePageSHA256)
                        );
                        if (
                          variant?.catalogScientificName ===
                            selectedGroupVariant.scientificName &&
                          match &&
                          variant.fieldAuthorityApproved === false &&
                          variant.compatibilityEligible === false
                        ) {
                          return {
                            value: match.value,
                            url: match.sourceUrl,
                            publisher: match.publisher,
                            scope: 'shared' as const,
                            sharedNote:
                              '仅为 Short Body Oscar 商家品系参考；网页文本已归档并注明不是原始 HTML，不构成精确繁殖线身份批准、成体统一上限或混养许可。',
                            directValue: null,
                            directUrl: null,
                            directPublisher: null,
                          };
                        }
                      }
                      if (!heldField) return null;
                      return {
                        value: heldField.value,
                        url: heldField.sourceUrl,
                        publisher: heldField.publisher,
                        scope: 'shared' as const,
                        sharedNote: heldDomesticTradePreview
                          ? '当前商品鱼的身份仍待核。本值只代表已注明范围的家养品系群或容易混称的贸易群体养护参考，不证明本品系或学名正确，也不进入混养判定。'
                          : '当前品系身份尚未核实。本值只代表可追溯的原种／相应编号家庭养护参考，不是该品系专属阈值，也不参与入缸和混养判断。',
                        directValue: null,
                        directUrl: null,
                        directPublisher: null,
                      };
                    }
                    const direct =
                      sourceRef?.priorityVarietyCareEvidence
                        ?.varietyHouseholdFields?.[field];
                    const directValid =
                      !!direct &&
                      direct.fieldAuthorityApproved === false &&
                      /^[a-f0-9]{64}$/.test(direct.originalPageSHA256);
                    const shared =
                      field === 'temperature' ||
                      field === 'ph' ||
                      field === 'gh'
                        ? getSharedFamilyHouseholdWaterReference(
                            {
                              id: selectedGroupVariant.id,
                              scientificName:
                                selectedGroupVariant.scientificName || '',
                              identityReadyForCareReference:
                                !reviewed.identityHeld ||
                                independentlyMatchedGuppy,
                            },
                            field
                          )
                        : null;
                    if (
                      shared &&
                      !shared.fieldAuthorityApproved &&
                      !shared.compatibilityEligible &&
                      !shared.strictMetricEligible &&
                      /^[a-f0-9]{64}$/.test(shared.originalPageSHA256)
                    ) {
                      return {
                        value: shared.value,
                        url: shared.url,
                        publisher: shared.publisher,
                        scope: 'shared' as const,
                        sharedNote: shared.note,
                        directValue: directValid ? direct.value : null,
                        directUrl: directValid ? direct.sourceUrl : null,
                        directPublisher: directValid ? direct.publisher : null,
                      };
                    }
                    if (directValid) {
                      return {
                        value: direct.value,
                        url: direct.sourceUrl,
                        publisher: direct.publisher,
                        scope: 'direct' as const,
                        sharedNote: null,
                        directValue: null,
                        directUrl: null,
                        directPublisher: null,
                      };
                    }
                    const candidate = sourceRef?.next25SourceOnlyCandidate;
                    const candidateMatched =
                      !!candidate &&
                      candidate.catalogScientificName.trim().toLowerCase() ===
                        (selectedGroupVariant.scientificName || '')
                          .trim()
                          .toLowerCase() &&
                      candidate.fieldAuthorityApproved === false &&
                      candidate.compatibilityEligible === false;
                    const candidateField = candidateMatched
                      ? candidate.fields.find(
                          item =>
                            item.field === field &&
                            item.sourceReview === 'pending' &&
                            item.fieldAuthorityApproved === false &&
                            item.compatibilityEligible === false &&
                            item.sourceUrl.startsWith('https://') &&
                            /^[a-f0-9]{64}$/.test(item.sourcePageSHA256)
                        )
                      : null;
                    if (
                      candidateField &&
                      !(exact && sourceRef?.values[field]?.trim())
                    ) {
                      const isNamed =
                        candidateField.sourceScope === 'named_variant';
                      return {
                        value: candidateField.value,
                        url: candidateField.sourceUrl,
                        publisher: candidateField.publisher,
                        scope: isNamed
                          ? ('direct' as const)
                          : ('shared' as const),
                        sharedNote: isNamed
                          ? null
                          : '本字段来自原种或相近品系的家庭养护来源，不是该品系独有的养护阈值。',
                        directValue: null,
                        directUrl: null,
                        directPublisher: null,
                      };
                    }
                    if (!exact || !sourceRef) return null;
                    const value = sourceRef.values[field];
                    if (!value?.trim()) return null;
                    const own = sourceRef.supplementalFieldSources?.[field];
                    if (
                      own?.sourceArtifactKind === 'parquet_table' ||
                      own?.publisher === 'FishBase'
                    ) {
                      return null;
                    }
                    return {
                      value,
                      url: own?.sourceUrl || sourceRef.sourceUrl,
                      publisher: own?.publisher || sourceRef.publisher,
                      scope: 'direct' as const,
                      sharedNote: null,
                      directValue: null,
                      directUrl: null,
                      directPublisher: null,
                    };
                  };

                  const sourceAdultContext = sourceRef?.values?.adult_size || '';
                  const recordedResearchAdultLength =
                    !!adult?.max &&
                    [
                      'sp_0038',
                      'sp_0130',
                      'sp_0046',
                      'sp_0173',
                      'sp_0198',
                    ].includes(selectedGroupVariant.id) &&
                    /(?:最大记录|最大标准体长|研究最大值)/.test(
                      sourceAdultContext
                    ) &&
                    /(?:典型|家养)/.test(sourceAdultContext);
                  const minReportedMaxLength =
                    recordedResearchAdultLength &&
                    selectedGroupVariant.id === 'sp_0198' &&
                    /至少\s*480\s*mm\s*SL/.test(sourceAdultContext) &&
                    adult?.max === 48;

                  const verified: Partial<Record<Field, string>> = {
                    temperature: temp ? `${temp.min}–${temp.max}℃` : undefined,
                    ph: ph ? `pH ${ph.min}–${ph.max}` : undefined,
                    gh: reviewed.reviewedRanges.gh
                      ? `${reviewed.reviewedRanges.gh.min}–${reviewed.reviewedRanges.gh.max} dGH`
                      : undefined,
                    tank_size: minTank ? `≥${minTank}L` : undefined,
                    adult_size: adult?.max
                      ? minReportedMaxLength
                        ? `≥${adult.max} cm（SL，来源记录）`
                        : `${adult.min ? `${adult.min}–` : ''}${adult.max} cm`
                      : undefined,
                  };
                  const fields: Array<{
                    key: Field;
                    label: string;
                    full?: boolean;
                  }> = [
                    {
                      key: 'temperature',
                      label: isEn ? '🌡️ Temperature' : '🌡️ 适宜水温',
                      full: true,
                    },
                    {
                      key: 'ph',
                      label: isEn ? '💧 pH' : '💧 酸碱度 (pH)',
                      full: true,
                    },
                    {
                      key: 'tank_size',
                      label: isEn ? '📦 Tank' : '📦 最低水体',
                    },
                    {
                      key: 'adult_size',
                      label: recordedResearchAdultLength
                        ? minReportedMaxLength
                          ? isEn
                            ? '📏 Source-reported maximum'
                            : '📏 来源报告最大体长'
                          : isEn
                            ? '📏 Recorded maximum length'
                            : '📏 来源最大体长'
                        : isEn
                          ? '📏 Adult length'
                          : '📏 成体体长',
                    },
                    {
                      key: 'gh',
                      label: isEn ? '💧 GH' : '💧 总硬度 (GH)',
                    },
                    {
                      key: 'group_size',
                      label: isEn ? '🐟 Group size' : '🐟 群体数量',
                    },
                    {
                      key: 'temperament',
                      label: isEn ? '🐠 Behaviour' : '🐠 行为与性格',
                      full: true,
                    },
                  ];

                  const compactCare = (key: Field, raw: string): string => {
                    const text = raw
                      .replace(/（[^）]*(?:审核|批准|混养|阈值|来源参考)[^）]*）/g, '')
                      .trim();
                    const range = (unit: string) => {
                      const m = text.match(
                        new RegExp(
                          '(\\d+(?:\\.\\d+)?)\\s*[–—-]\\s*(\\d+(?:\\.\\d+)?)\\s*' +
                            unit,
                          'i'
                        )
                      );
                      return m ? `${m[1]}–${m[2]}` : null;
                    };
                    if (key === 'temperature') {
                      const r = range('(?:°\\s*C|℃)');
                      if (r) return r + '°C';
                    }
                    if (key === 'ph') {
                      const m =
                        text.match(
                          /pH\s*(\d+(?:\.\d+)?)\s*[–—-]\s*(\d+(?:\.\d+)?)/i
                        ) ||
                        text.match(
                          /(\d+(?:\.\d+)?)\s*[–—-]\s*(\d+(?:\.\d+)?)/
                        );
                      if (m) return `pH ${m[1]}–${m[2]}`;
                    }
                    if (key === 'gh') {
                      const upper = text.match(/≤\s*(\d+(?:\.\d+)?)\s*dGH/i);
                      if (upper) return `≤${upper[1]} dGH`;
                      const r = range('dGH');
                      if (r) return r + ' dGH';
                    }
                    if (key === 'adult_size') {
                      const m = text.match(
                        /(\d+(?:\.\d+)?)(?:\s*[–—-]\s*(\d+(?:\.\d+)?))?\s*cm/i
                      );
                      if (m) return `${m[1]}${m[2] ? '–' + m[2] : ''} cm`;
                    }
                    if (key === 'tank_size') {
                      const footprint = text.match(
                        /缸底[^；。]*?≥\s*(\d+)\s*[×x]\s*(\d+)\s*cm/i
                      );
                      if (footprint) {
                        return `缸底≥${footprint[1]}×${footprint[2]}cm`;
                      }
                      const m = text.match(/(\d+(?:\.\d+)?)\s*L\b/i);
                      if (m) {
                        return `${
                          /(?:≥|至少|不低于)\s*\d+\s*L/i.test(text) ? '≥' : '约'
                        }${m[1]}L`;
                      }
                    }
                    if (key === 'group_size') {
                      if (/雄鱼.*单养/.test(text)) return '雄鱼单养';
                      if (/建议成对饲养/.test(text)) return '建议成对';
                      if (/可成对[，；,;]/.test(text)) return '可成对';
                      const disputedMin = text.match(/至少\s*(\d+)\s*尾/);
                      if (disputedMin && /可单养/.test(text)) {
                        return `建议≥${disputedMin[1]}尾（来源有分歧）`;
                      }
                      if (/可单养/.test(text)) return '可单养';
                      const ratio = text.match(
                        /(\d+)\s*尾雄鱼.{0,12}?(\d+)\s*[–—-]\s*(\d+)\s*尾雌鱼/
                      );
                      if (ratio) {
                        return `${ratio[1]}雄＋${ratio[2]}–${ratio[3]}雌`;
                      }
                      const m = text.match(
                        /\d+\s*[–—-]\s*\d+\s*尾|\d+\s*尾(?:及以上|以上)?/
                      );
                      if (m) return '建议 ' + m[0].replace(/\s+/g, ' ').trim();
                    }
                    const first = text
                      .split(key === 'temperament' ? /[；;。，,]/ : /[；;。]/)
                      [0].trim();
                    return first.length > 30
                      ? first.slice(0, 29) + '…'
                      : first || raw;
                  };

                  const careExplanation: Record<Field, string> = {
                    temperature: isEn
                      ? 'Keep the temperature stable; publishers may suggest different ranges.'
                      : '水温需尽量稳定，不同来源的建议区间可能不同。',
                    ph: isEn
                      ? 'pH should be interpreted with actual water conditions.'
                      : 'pH 是水的酸碱度，应结合实际水质和稳定性判断。',
                    tank_size: isEn
                      ? 'Tank volume alone does not ensure enough swimming room.'
                      : '最低缸容并不代表所有情况都足够，还需考虑缸高、数量和活动空间。',
                    adult_size: recordedResearchAdultLength
                      ? isEn
                        ? 'A reported maximum TL/SL record is not the typical home-kept adult length. Check tank footprint and swimming needs separately.'
                        : '此数值是来源报告的最大体长（TL 含尾、SL 不含尾），并非家庭养殖的典型成体长度；选缸还需看缸底与活动空间。'
                      : isEn
                        ? 'Body length and height including fins are different.'
                        : '体长与含鳍体高不是一回事，选缸时还应看鱼缸高度。',
                    gh: isEn
                      ? 'GH measures general hardness, not carbonate hardness (KH).'
                      : 'GH 表示总硬度，与碳酸盐硬度 KH 不同。',
                    group_size: isEn
                      ? 'Recommended group size is not necessarily a mandatory minimum.'
                      : '来源建议数量不一定是强制群游下限，应结合空间判断。',
                    temperament: isEn
                      ? 'Behaviour can change with breeding, tankmates and space.'
                      : '行为受繁殖期、同缸鱼和空间影响，不能单凭性格决定混养。',
                  };

                  return (
                    <section
                      data-atlas-unified-care={selectedGroupVariant.id}
                      data-atlas-care-source-scope={
                        sourceRef?.sourceScope || 'none'
                      }
                      data-atlas-care-source-matched={String(exact)}
                      className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
                    >
                      {sourceRef && (genusContextOnly || tradeIdentityOnly) && (
                        <aside
                          data-atlas-context-reference={selectedGroupVariant.id}
                          data-atlas-context-grade={
                            genusContextOnly
                              ? 'genus_only'
                              : 'trade_identity_only'
                          }
                          className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2 text-[11px] leading-relaxed text-slate-600"
                        >
                          <span>
                            {isEn
                              ? 'Similar trade names exist; specs below follow closely related varieties. Confirm adult size before buying.'
                              : '市面上同名品种较多，以下参数按相近品种整理，买前建议向商家确认成体大小。'}
                          </span>
                          <a
                            data-atlas-context-source-link={
                              selectedGroupVariant.id
                            }
                            href={sourceRef.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="shrink-0 text-sky-700 underline underline-offset-2"
                          >
                            {isEn ? 'View source' : '查看来源'}
                          </a>
                        </aside>
                      )}
                      {fields.map(({ key, label, full }) => {
                        const approved = !!verified[key];
                        const ref = findReference(key);
                        const status = approved
                          ? 'reviewed'
                          : ref
                            ? 'source_reference'
                            : 'pending';
                        const genusBackground =
                          genusContextOnly && !approved && !ref
                            ? sourceRef?.values[key]?.trim() || null
                            : null;
                        const balloonAdultGap =
                          key === 'adult_size' &&
                          !approved &&
                          !ref &&
                          ['sp_0372', 'sp_0416'].includes(
                            selectedGroupVariant.id
                          );
                        const range =
                          key === 'temperature'
                            ? temp
                            : key === 'ph'
                              ? ph
                              : null;
                        const lower = key === 'temperature' ? 16 : 4.5;
                        const upper = key === 'temperature' ? 34 : 9;
                        const left = range
                          ? Math.max(
                              0,
                              Math.min(
                                100,
                                ((range.min - lower) / (upper - lower)) * 100
                              )
                            )
                          : 0;
                        const width = range
                          ? Math.max(
                              8,
                              Math.min(
                                100 - left,
                                ((range.max - range.min) / (upper - lower)) *
                                  100
                              )
                            )
                          : 0;

                        return (
                          <article
                            key={key}
                            data-atlas-care-field={key}
                            data-atlas-care-status={status}
                            data-atlas-care-reference-scope={
                              ref?.scope || 'none'
                            }
                            data-atlas-care-identity-pending={
                              heldOriginalSourcePreview ? 'true' : undefined
                            }
                            className={`rounded-[14px] border border-slate-200/90 bg-white p-3 shadow-2xs ${
                              full ? 'sm:col-span-2' : ''
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-[11px] font-bold text-slate-700">
                                {label}
                              </span>
                              <div className="flex shrink-0 items-center gap-0.5">
                                <Popover.Root>
                                  <Popover.Trigger
                                    type="button"
                                    data-atlas-care-help-trigger={key}
                                    aria-label={
                                      isEn
                                        ? `${label} explanation`
                                        : `${label}说明`
                                    }
                                    title={
                                      isEn
                                        ? 'What does this mean?'
                                        : '查看字段说明'
                                    }
                                    className="inline-flex h-6 w-6 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-sky-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                                  >
                                    <Info className="h-3.5 w-3.5" />
                                  </Popover.Trigger>
                                  <Popover.Portal>
                                    <Popover.Positioner
                                      side="bottom"
                                      align="end"
                                      sideOffset={6}
                                      className="z-[1200]"
                                    >
                                      <Popover.Popup
                                        data-atlas-care-help-popup={key}
                                        className="w-[min(19rem,calc(100vw-2rem))] rounded-xl border border-slate-200 bg-white p-3 text-left text-[12px] leading-relaxed text-slate-700 shadow-xl outline-none"
                                      >
                                        <Popover.Title className="mb-1 font-semibold text-slate-900">
                                          {label}
                                        </Popover.Title>
                                        <Popover.Description>
                                          {approved
                                            ? isEn
                                              ? 'Common home-aquarium range; keep water stable.'
                                              : '家庭常见推荐范围，日常保持稳定即可。'
                                            : ref
                                              ? isEn
                                                ? 'Home-care reference from public aquarium sources.'
                                                : '来自公开水族资料的养护参考。'
                                              : isEn
                                                ? 'Not recorded yet; confirm with the seller if needed.'
                                                : '该项参数暂未收录，买前可向商家确认。'}
                                        </Popover.Description>
                                        <p className="mt-1.5">
                                          {careExplanation[key]}
                                        </p>
                                      </Popover.Popup>
                                    </Popover.Positioner>
                                  </Popover.Portal>
                                </Popover.Root>
                                {ref && (
                                  <Popover.Root>
                                    <Popover.Trigger
                                      type="button"
                                      data-atlas-care-source-trigger={key}
                                      aria-label={
                                        isEn ? `${label} sources` : `${label}来源`
                                      }
                                      title={
                                        isEn
                                          ? 'Source and differences'
                                          : '查看来源和差异'
                                      }
                                      className="inline-flex h-6 w-6 items-center justify-center rounded-full text-slate-500 hover:bg-sky-50 hover:text-sky-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                                    >
                                      <BookOpen className="h-3.5 w-3.5" />
                                    </Popover.Trigger>
                                    <Popover.Portal>
                                      <Popover.Positioner
                                        side="bottom"
                                        align="end"
                                        sideOffset={6}
                                        className="z-[1200]"
                                      >
                                        <Popover.Popup
                                          data-atlas-care-source-popup={key}
                                          className="w-[min(20rem,calc(100vw-2rem))] rounded-xl border border-slate-200 bg-white p-3 text-left text-[12px] leading-relaxed text-slate-700 shadow-xl outline-none"
                                        >
                                          <Popover.Title className="mb-1 font-semibold text-slate-900">
                                            {isEn ? 'Care source' : '养护来源'} ·{' '}
                                            {label}
                                          </Popover.Title>
                                          {independentlyReferencedHeldLoach && (
                                            <p className="mb-2 text-[11px] text-amber-800">
                                              {isEn
                                                ? 'Species identity is still under review; this sheet also names Botia lohachata.'
                                                : '物种身份仍待核验；该来源同时列出 Botia lohachata。以下仅为该名义物种的养护参考。'}
                                            </p>
                                          )}
                                          {approved && (
                                            <p className="mb-1.5">
                                              <strong>
                                                {isEn ? 'Reviewed' : '已核验'}：
                                              </strong>
                                              {verified[key]}
                                            </p>
                                          )}
                                          <p>
                                            <strong>
                                              {selectedGroupVariant.id ===
                                                'sp_0374' &&
                                              key === 'adult_size'
                                                ? isEn
                                                  ? 'Short-body trade reference'
                                                  : '短体商家参考'
                                                : ref.scope === 'shared'
                                                  ? isEn
                                                    ? 'Shared home-care reference'
                                                    : '同原种家庭养护参考'
                                                  : isEn
                                                    ? 'Publisher advice'
                                                    : '来源参考'}
                                              ：
                                            </strong>
                                            {ref.value}
                                          </p>
                                          {ref.scope === 'shared' && (
                                            <p className="mt-1.5 text-[11px] text-slate-600">
                                              {ref.sharedNote}
                                            </p>
                                          )}
                                          {ref.directValue && ref.directUrl && (
                                            <div className="mt-2 border-t border-slate-100 pt-2">
                                              <p>
                                                <strong>
                                                  {isEn
                                                    ? 'Named-strain publisher advice'
                                                    : '品系原来源另有建议'}
                                                  ：
                                                </strong>
                                                {ref.directValue}
                                              </p>
                                              <a
                                                href={ref.directUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="mt-1 inline-block break-all text-sky-800 underline underline-offset-2"
                                              >
                                                {ref.directPublisher}
                                              </a>
                                            </div>
                                          )}
                                          <a
                                            href={ref.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="mt-2 inline-block break-all text-sky-800 underline underline-offset-2"
                                          >
                                            {isEn ? 'Source' : '来源'}：
                                            {ref.publisher}
                                          </a>
                                        </Popover.Popup>
                                      </Popover.Positioner>
                                    </Popover.Portal>
                                  </Popover.Root>
                                )}
                              </div>
                            </div>
                            <p
                              data-atlas-care-primary={key}
                              className={`mt-1 text-slate-800 ${
                                approved
                                  ? 'text-[13px] font-bold'
                                  : 'text-[12px] font-semibold leading-relaxed'
                              }`}
                            >
                              {verified[key] ||
                                (ref
                                  ? compactCare(key, ref.value)
                                  : isEn
                                    ? 'Not recorded yet'
                                    : '暂未收录')}
                            </p>
                            {genusBackground && (
                              <p className="mt-1.5 text-[11px] leading-relaxed text-sky-800">
                                <span className="font-semibold">
                                  {isEn
                                    ? 'Genus context (not this variety): '
                                    : '属级资料参考（非本品系数值）：'}
                                </span>
                                {genusBackground}
                              </p>
                            )}
                            {balloonAdultGap && (
                              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600">
                                {isEn
                                  ? 'The adult size of this exact balloon variety is not established.'
                                  : '仅该短体品系的准确成体尺寸仍缺直接来源，不套用普通原种体长。'}
                              </p>
                            )}
                            {approved && range && (
                              <div className="mt-2 relative h-2 overflow-hidden rounded-full bg-slate-100">
                                <div
                                  className={`absolute inset-y-0 rounded-full ${
                                    key === 'temperature'
                                      ? 'bg-gradient-to-r from-sky-400 via-amber-400 to-rose-500'
                                      : 'bg-gradient-to-r from-amber-400 via-emerald-400 to-teal-500'
                                  }`}
                                  style={{ left: `${left}%`, width: `${width}%` }}
                                />
                              </div>
                            )}
                            {approved && key === 'tank_size' && minTank && (
                              <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                                <div
                                  className="h-full rounded-full bg-gradient-to-r from-teal-400 to-emerald-600"
                                  style={{
                                    width: `${Math.max(
                                      10,
                                      Math.min(100, (minTank / 160) * 100)
                                    )}%`,
                                  }}
                                />
                              </div>
                            )}
                          </article>
                        );
                      })}
                    </section>
                  );
                })()}

                {/* 生态习性与造景饲喂 */}
                <div className="rounded-[14px] border border-slate-200/90 bg-white p-3 shadow-2xs">
                  <h4 className="text-[11px] font-bold text-slate-800 flex items-center gap-1 mb-2">
                    <span>🌿</span>
                    <span>{isEn ? 'Habitat & Feeding' : '生态习性与造景饲喂'}</span>
                  </h4>
                  <div className="space-y-1.5 text-[10.5px] text-slate-600 leading-relaxed">
                    <div className="rounded-[10px] bg-slate-50/80 p-2 border border-slate-100">
                      <span className="font-semibold text-slate-700">
                        {isEn ? 'Diet: ' : '食物与投喂：'}
                      </span>
                      {feedingPresentation?.recommendedFoods ||
                        (feedingPresentation?.feedingType
                          ? `${feedingPresentation.feedingType}，日常可投喂适配口型的鱼粮。`
                          : '暂未收录专属食谱，可按体型选择常见鱼粮并少量多餐。')}
                    </div>
                    <div className="rounded-[10px] bg-slate-50/80 p-2 border border-slate-100">
                      <span className="font-semibold text-slate-700">
                        {isEn ? 'Habitat: ' : '环境造景：'}
                      </span>
                      {atlasDescription ||
                        '日常保持过滤稳定，适当提供水草或躲避物。'}
                    </div>
                    {(feedingPresentation?.specialNotes ||
                      feedingPresentation?.portionRule) && (
                      <div className="rounded-[10px] bg-slate-50/80 p-2 border border-slate-100">
                        <span className="font-semibold text-slate-700">
                          {isEn ? 'Feeding note: ' : '投喂注意：'}
                        </span>
                        {feedingPresentation.specialNotes ||
                          feedingPresentation.portionRule}
                      </div>
                    )}
                  </div>
                </div>

                {/* 混养相容性与性格评估 */}
                <div className="rounded-[14px] border border-slate-200/90 bg-white p-3 shadow-2xs">
                  <h4 className="text-[11px] font-bold text-slate-800 flex items-center gap-1 mb-2">
                    <ArrowLeftRight className="h-3.5 w-3.5 text-[#1E3F4B]" />
                    <span>
                      {isEn ? 'Compatibility & Temperament' : '混养相容性与性格评估'}
                    </span>
                  </h4>
                  <div className="rounded-[10px] bg-slate-50/80 p-2.5 border border-slate-100">
                    <div className="flex items-center gap-1.5 mb-1">
                      <span
                        className={`rounded-full px-1.5 py-0.2 text-[9.5px] font-bold ${
                          atlasHousingMode === '建议单养'
                            ? 'bg-rose-100 text-rose-800'
                            : atlasHousingMode === '谨慎混养'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {atlasHousingMode || '自然生息'}
                      </span>
                      <span className="text-[10.5px] font-semibold text-slate-800">
                        {getSpeciesRole(selectedGroupVariant, isEn)} ·{' '}
                        {selectedGroupVariant.temperament === 'Peaceful'
                          ? '性格温顺'
                          : selectedGroupVariant.temperament === 'Aggressive'
                            ? '具攻击性'
                            : '领地意识明显'}
                      </span>
                    </div>
                    <p className="text-[10.5px] text-slate-600 leading-relaxed">
                      {atlasHousingReason ||
                        (atlasHousingMode === '建议单养'
                          ? '具有较强领地意识或特殊攻击性，建议单缸专属饲养，避免与其他温和物种争斗。'
                          : atlasHousingMode === '谨慎混养'
                            ? '繁殖期或空间狭小时有护卵驱逐行为，避免与体型过小（如小虾米）或极度凶猛鱼类混养。'
                            : '性情温顺，适应社区鱼缸，可与灯鱼、小型鼠鱼等水层互补的温和生物同缸混养。')}
                    </p>
                  </div>
                </div>

                {(detailFeedback || inlineFeedback) && (
                  <div className="rounded-xl border border-[#1E3F4B]/20 bg-[#EFF6F8] px-3 py-2 text-[11px] font-semibold text-[#1E3F4B]">
                    {detailFeedback || inlineFeedback}
                  </div>
                )}
              </section>
            </div>

            {/* 3. 底部固定操作栏 */}
            <DialogFooter className="sticky bottom-0 z-20 border-t border-border/70 bg-white/95 px-3.5 sm:px-5 py-2.5 pb-[calc(10px+env(safe-area-inset-bottom))] shadow-md backdrop-blur-md">
              <div className="flex items-center gap-2 max-w-3xl mx-auto w-full">
                <button
                  type="button"
                  onClick={() => onToggleWishlist(selectedGroupVariant.id)}
                  aria-pressed={inWishlist}
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border transition-all cursor-pointer ${
                    inWishlist
                      ? 'border-rose-200 bg-rose-50 text-rose-500 ring-1 ring-rose-200'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                  aria-label={isEn ? 'Wishlist' : '收藏'}
                  title={isEn ? 'Wishlist' : '收藏'}
                >
                  <Heart
                    className={`h-4 w-4 ${inWishlist ? 'fill-current' : ''}`}
                  />
                </button>

                {(Boolean(onRecordDeath) || owned) && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsDeathFormOpen(true);
                      setDeathDate(getLocalDateValue());
                      setDeathCauseCodes([]);
                      setDeathReason('');
                      setDeathError('');
                      setMemorialSubmissionUncertain(false);
                    }}
                    className="flex h-9 shrink-0 items-center justify-center gap-1 rounded-[10px] border border-slate-200 bg-white px-2.5 text-[11.5px] font-semibold text-slate-700 hover:bg-slate-50 transition-all cursor-pointer"
                    title={isEn ? 'Record memorial' : '离世登记'}
                  >
                    <span>🕯️</span>
                    <span className="hidden sm:inline">
                      {isEn ? 'Memorial' : '离世登记'}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    if (!inCalculator) {
                      onAddToCalculator(selectedGroupVariant);
                    }
                    onGoCalculator?.();
                  }}
                  className="flex flex-1 h-9 items-center justify-center gap-1.5 rounded-[10px] bg-[#1E3F4B] px-3 text-[11.5px] font-semibold tracking-wide text-white hover:bg-[#2A5B6C] transition-all shadow-xs cursor-pointer"
                >
                  {inCalculator ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5 text-teal-200" />
                      <span>{isEn ? 'In Compatibility' : '已在混养测算'}</span>
                    </>
                  ) : (
                    <>
                      <ArrowLeftRight className="h-3.5 w-3.5 text-teal-100" />
                      <span>
                        {isEn ? '+ Compatibility Check' : '+ 加入混养测算'}
                      </span>
                    </>
                  )}
                </button>

                {owned && onViewInTank ? (
                  <button
                    type="button"
                    onClick={onViewInTank}
                    className="flex h-9 shrink-0 items-center justify-center gap-1 rounded-[10px] border border-[#1E3F4B] bg-white px-3 text-[11.5px] font-semibold text-[#1E3F4B] hover:bg-[#EFF6F8] transition-all cursor-pointer"
                  >
                    <span>{isEn ? 'In Tank' : '已在缸内'}</span>
                  </button>
                ) : onAddToTank ? (
                  <button
                    type="button"
                    onClick={() => onAddToTank(selectedGroupVariant)}
                    className="flex h-9 shrink-0 items-center justify-center gap-1 rounded-[10px] border border-[#1E3F4B] bg-white px-3 text-[11.5px] font-semibold text-[#1E3F4B] hover:bg-[#EFF6F8] transition-all cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{isEn ? 'Add' : '入缸'}</span>
                  </button>
                ) : null}
              </div>
            </DialogFooter>

            {/* 离世登记 / 生命纪念浮层 */}
            {isDeathFormOpen && (
              <div
                className="absolute inset-0 z-[180] flex flex-col overflow-y-auto bg-[#F7F5F0]"
                aria-labelledby="death-record-title"
              >
                <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 py-3 backdrop-blur min-[760px]:px-6">
                  <button
                    type="button"
                    disabled={isRecordingDeath}
                    onClick={() => setIsDeathFormOpen(false)}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-xs font-bold text-[#1E3F4B] hover:bg-[#EFF6F8] disabled:opacity-50 cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    {isEn ? 'Back' : '返回详情'}
                  </button>
                  <span className="text-xs font-bold text-slate-500">
                    {isEn ? 'Memorial record' : '生命纪念'}
                  </span>
                </div>
                <div className="mx-auto w-full max-w-[640px] flex-1 p-4 min-[760px]:p-6">
                  <h3
                    id="death-record-title"
                    className="text-[18px] font-extrabold text-slate-900"
                  >
                    {t('encyclopedia.recordMemorialTitle')}
                  </h3>
                  <p className="mt-1 text-[12px] font-medium leading-relaxed text-slate-500">
                    {t('encyclopedia.memorialSubtitle')}
                  </p>
                  <div className="mt-5 grid gap-5 rounded-[20px] border border-slate-200/90 bg-white p-4 shadow-xs">
                    <QuickDatePicker
                      value={deathDate}
                      onChange={setDeathDate}
                      disabled={isRecordingDeath}
                      isEn={isEn}
                    />
                    <MemorialCauseSelector
                      value={deathCauseCodes}
                      onChange={value => {
                        setDeathCauseCodes(value);
                        setDeathError('');
                      }}
                      disabled={isRecordingDeath}
                      isEn={isEn}
                    />
                    {(deathCauseCodes.includes('other') ||
                      Boolean(deathReason)) && (
                      <label
                        className="grid gap-2 text-[12px] font-bold text-slate-800"
                        htmlFor="death-reason"
                      >
                        {isEn ? 'Custom note' : '补充自定义原因'}
                        <textarea
                          ref={deathReasonRef}
                          id="death-reason"
                          value={deathReason}
                          onChange={event => setDeathReason(event.target.value)}
                          disabled={isRecordingDeath}
                          rows={3}
                          placeholder={
                            isEn
                              ? 'Use your own words when none of the options fit'
                              : '没有合适选项时，用自己的话补充'
                          }
                          className="w-full resize-y rounded-[14px] border border-slate-200 bg-white p-3 text-[13.5px] font-medium leading-relaxed text-slate-800 outline-none focus:border-[#1E3F4B]"
                        />
                      </label>
                    )}
                    {deathBatches.length > 1 && (
                      <fieldset className="grid gap-2">
                        <legend className="text-[12px] font-bold text-slate-800">
                          {t('livestock.memorialBatch')}
                        </legend>
                        <div className="grid gap-2 sm:grid-cols-2">
                          {deathBatches.map((batch, index) => {
                            const selected =
                              (deathBatchId || deathBatches[0]?.id) === batch.id;
                            return (
                              <button
                                type="button"
                                key={batch.id}
                                aria-pressed={selected}
                                disabled={isRecordingDeath}
                                onClick={() => setDeathBatchId(batch.id)}
                                className={`min-h-11 rounded-2xl border px-3 text-left text-xs font-bold cursor-pointer ${
                                  selected
                                    ? 'border-[#1E3F4B] bg-[#EFF6F8] text-[#1E3F4B]'
                                    : 'border-slate-200 bg-white text-slate-600'
                                }`}
                              >
                                {t('livestock.groupOption', {
                                  index: index + 1,
                                  count: batch.quantity,
                                })}
                              </button>
                            );
                          })}
                        </div>
                      </fieldset>
                    )}
                  </div>
                  {deathError && (
                    <p
                      className="mt-2 rounded-[12px] bg-red-50 px-3 py-2 text-[12px] font-bold text-red-700"
                      role="alert"
                    >
                      {deathError}
                    </p>
                  )}
                  <div className="sticky bottom-3 mt-5 grid grid-cols-2 gap-2 rounded-[18px] border border-slate-200/80 bg-white/95 p-2 shadow-lg backdrop-blur">
                    <Button
                      variant="outline"
                      className="h-11 rounded-full border-slate-200 text-sm font-bold text-slate-700"
                      disabled={isRecordingDeath}
                      onClick={() => setIsDeathFormOpen(false)}
                    >
                      {t('encyclopedia.btnCancel')}
                    </Button>
                    <Button
                      className="h-11 rounded-full bg-[#1E3F4B] text-sm font-bold text-white hover:bg-[#2A5B6C]"
                      disabled={isRecordingDeath || memorialSubmissionUncertain}
                      onClick={handleRecordDeath}
                    >
                      {isRecordingDeath
                        ? isEn
                          ? 'Saving…'
                          : '保存中…'
                        : isEn
                          ? 'Save memorial'
                          : '保存生命纪念'}
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </AdaptiveDetailContent>
      </Dialog>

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
    </>
  );
}
