import React, { useEffect, useMemo, useState } from 'react';
import { Search, Loader2, Check, Plus, RefreshCw, Sparkles } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { ResponsiveSideDrawer } from '@/src/components/common/ResponsiveSideDrawer';
import { FluidHeightContainer } from '@/src/components/common/AquaMotionPrimitives';
import { openGlobalSpeciesDetail } from '@/src/components/layout/GlobalSpeciesDetailModal';
import type { LifeStage, SpeciesAdditionIntent } from '@/src/types';

export interface OrganicAddFishDialogProps {
  isAddFishOpen: boolean;
  setIsAddFishOpen: (open: boolean) => void;
  additionIntent: SpeciesAdditionIntent;
  setAdditionIntent?: (intent: SpeciesAdditionIntent) => void;
  isEn: boolean;
  t: (key: string) => string;
  activeAquarium: any;
  setFishSearchTerm: (term: string) => void;
  setAddFishCategory: (category: any) => void;
  setSelectedAddFishItems: React.Dispatch<React.SetStateAction<any[]>>;
  setAddFishSuccess: (success: any) => void;
  setAddFishDatePicker: (picker: any) => void;
  resetAddFishAssessmentState: () => void;
  fishSearchTerm: string;
  addFishList: any[];
  inspirationPool?: any[];
  selectedAddFishItems: any[];
  toggleSelectedAddFish: (fish: any) => void;
  getSpeciesNameLocalized: (fish: any, isEn: boolean) => string;
  selectedAddSpeciesCount: number;
  selectedAddFishDetails: any[];
  updateSelectedAddFishItem: (fishId: string, patch: Partial<{ quantity: number; entryDate: string; lifeStage: LifeStage }>) => void;
  addFishSuccess: any;
  getCompatibilityStatusLabelLocalized: (status: any, isEn: boolean) => string;
  handlePostRecordPrimaryAction: () => void;
  handleContinueAddFish: () => void;
  addFishCompatibilityReview: any;
  addFishAssessmentPresentation: any;
  isAddFishSaving: boolean;
  isAssessingAddFish: boolean;
  handleAddFishSubmit: () => void;
  handleCreateSeparateTankForPlanned: () => Promise<void>;
  handleSavePlannedToWishlist: () => void;
  isCreatingSeparateTank: boolean;
  isRiskOverrideConfirmOpen: boolean;
  setIsRiskOverrideConfirmOpen: (open: boolean) => void;
  handleRiskOverrideAdd: () => Promise<void>;
  onRequestAddSpecies?: (keyword: string) => void;
}

export const OrganicAddFishDialog: React.FC<OrganicAddFishDialogProps> = (props) => {
  const {
    isAddFishOpen,
    setIsAddFishOpen,
    additionIntent,
    setAdditionIntent,
    isEn,
    activeAquarium,
    setFishSearchTerm,
    setSelectedAddFishItems,
    setAddFishSuccess,
    setAddFishDatePicker,
    resetAddFishAssessmentState,
    fishSearchTerm,
    addFishList,
    inspirationPool = [],
    selectedAddFishItems,
    toggleSelectedAddFish,
    getSpeciesNameLocalized,
    selectedAddSpeciesCount,
    selectedAddFishDetails,
    updateSelectedAddFishItem,
    addFishSuccess,
    handlePostRecordPrimaryAction,
    handleContinueAddFish,
    addFishCompatibilityReview,
    addFishAssessmentPresentation,
    isAddFishSaving,
    isAssessingAddFish,
    handleAddFishSubmit,
    handleCreateSeparateTankForPlanned,
    handleSavePlannedToWishlist,
    isCreatingSeparateTank,
    isRiskOverrideConfirmOpen,
    setIsRiskOverrideConfirmOpen,
    handleRiskOverrideAdd,
    onRequestAddSpecies,
  } = props;

  const [inspirationSeed, setInspirationSeed] = useState(1);

  // Rotate inspiration species every time the drawer opens
  useEffect(() => {
    if (isAddFishOpen) {
      setInspirationSeed(prev => prev + 1);
    }
  }, [isAddFishOpen]);

  const inspirationItems = useMemo(() => {
    const ownedIds = new Set((activeAquarium?.fishes || []).map((f: any) => f.fishId));
    const pool = (inspirationPool || []).filter((f: any) => f && f.id && !ownedIds.has(f.id));
    if (pool.length === 0) return [];
    // Seeded pseudo-random shuffle so every open / refresh shows a different batch
    const list = [...pool];
    let s = (inspirationSeed * 2654435761) >>> 0;
    const rand = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 0xffffffff;
    };
    for (let i = list.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rand() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list.slice(0, 4);
  }, [inspirationPool, activeAquarium?.fishes, inspirationSeed]);

  if (!activeAquarium) return null;

  const handleClose = () => {
    setIsAddFishOpen(false);
    setFishSearchTerm('');
    setSelectedAddFishItems([]);
    setAddFishSuccess(null);
    setAddFishDatePicker(null);
    resetAddFishAssessmentState();
  };

  const title =
    additionIntent === 'record_existing'
      ? (isEn ? 'Record Existing Livestock' : '记录已有生物')
      : (isEn ? 'Plan Prospective Livestock' : '规划想养的生物');

  const subtitle =
    additionIntent === 'record_existing'
      ? (isEn ? 'Select species in your tank to sync 3D & care' : '检索物种并核对数量，实时同步 3D 鱼缸')
      : (isEn ? 'Check compatibility or start a dedicated tank' : '入缸前核查相容性，不适合混养也可一键另开新缸');

  const isReviewBlocked = addFishCompatibilityReview?.policy === 'block';
  const isReviewIncomplete = addFishCompatibilityReview?.policy === 'complete_information';
  const stageKey = addFishSuccess
    ? 'success'
    : addFishCompatibilityReview
      ? 'review'
      : 'select';

  const drawerFooter = !addFishSuccess && (
    <div className="flex items-center justify-between gap-3">
      {addFishCompatibilityReview ? (
        <>
          <button
            type="button"
            onClick={() => resetAddFishAssessmentState()}
            className="!h-auto !min-h-0 text-[12px] text-[#536A74] hover:text-[#162A33] transition-colors cursor-pointer"
          >
            {isEn ? '← Adjust selection' : '← 返回调整选鱼'}
          </button>

          {isReviewBlocked || isReviewIncomplete ? (
            <button
              type="button"
              disabled={isCreatingSeparateTank || isAddFishSaving}
              onClick={() => void handleCreateSeparateTankForPlanned()}
              className="!h-8 !min-h-0 inline-flex items-center gap-1.5 rounded-full bg-[#162A33] px-4 text-[12px] font-medium text-white shadow-[0_10px_22px_-10px_rgba(22,42,51,0.45)] hover:bg-[#102128] active:scale-[0.98] disabled:opacity-50 transition-all cursor-pointer"
            >
              {isCreatingSeparateTank ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Plus className="h-3.5 w-3.5" />
              )}
              <span>{isEn ? 'Start a New Tank' : '为它另开一个新缸'}</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={isAddFishSaving || isAssessingAddFish}
              data-action-id="aquarium.planned-review-primary"
              onClick={handleAddFishSubmit}
              className="!h-8 !min-h-0 inline-flex items-center gap-1.5 rounded-full bg-[#162A33] px-5 text-[12px] font-medium text-white shadow-[0_10px_22px_-10px_rgba(22,42,51,0.45)] hover:bg-[#102128] active:scale-[0.98] disabled:opacity-50 transition-all cursor-pointer"
            >
              {isAddFishSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{isEn ? 'Confirm Addition' : '确认加入此缸'}</span>
            </button>
          )}
        </>
      ) : (
        <>
          <button
            type="button"
            onClick={handleClose}
            className="!h-auto !min-h-0 text-[12px] text-[#536A74] hover:text-[#162A33] transition-colors cursor-pointer"
          >
            {isEn ? 'Cancel' : '取消'}
          </button>
          <button
            type="button"
            disabled={selectedAddSpeciesCount === 0 || isAddFishSaving || isAssessingAddFish}
            data-action-id="aquarium.planned-review-primary"
            onClick={handleAddFishSubmit}
            className="!h-8 !min-h-0 inline-flex items-center gap-1.5 rounded-full bg-[#162A33] px-5 text-[12px] font-medium text-white shadow-[0_10px_22px_-10px_rgba(22,42,51,0.45)] hover:bg-[#102128] active:scale-[0.98] disabled:opacity-40 transition-all cursor-pointer"
          >
            {(isAddFishSaving || isAssessingAddFish) && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>
              {additionIntent === 'record_existing'
                ? (isEn ? `Save (${selectedAddSpeciesCount})` : `保存入缸记录 (${selectedAddSpeciesCount})`)
                : (isEn ? `Check Compatibility (${selectedAddSpeciesCount})` : `核查相容性 (${selectedAddSpeciesCount})`)}
            </span>
          </button>
        </>
      )}
    </div>
  );

  return (
    <>
      <ResponsiveSideDrawer
        isOpen={isAddFishOpen}
        onClose={handleClose}
        title={title}
        subtitle={subtitle}
        footer={drawerFooter}
      >
        <FluidHeightContainer contentKey={stageKey}>
          {/* STAGE 3: SUCCESS */}
          {addFishSuccess ? (
            <div className="py-8 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#E0F2FE] to-[#BAE6FD] text-[#0369A1] ring-[1.5px] ring-[#162A33]">
                <Check className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-serif text-[16px] font-semibold text-[#162A33]">
                {isEn ? 'Recorded in Tank' : '已记入鱼缸'}
              </h3>
              <p className="mt-1.5 text-[12px] text-[#536A74]">
                {isEn
                  ? `${addFishSuccess.items?.length || 1} species added to ${activeAquarium.name}.`
                  : `已将 ${addFishSuccess.items?.length || 1} 种生物同步至「${activeAquarium.name}」。`}
              </p>
              <div className="mt-6 flex items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={handleContinueAddFish}
                  className="!h-auto !min-h-0 text-[12px] text-[#536A74] hover:text-[#162A33] transition-colors cursor-pointer"
                >
                  {isEn ? 'Add More' : '继续添加'}
                </button>
                <button
                  type="button"
                  onClick={handlePostRecordPrimaryAction}
                  className="!h-8 !min-h-0 rounded-full bg-[#162A33] px-5 text-[12px] font-medium text-white shadow-[0_10px_22px_-10px_rgba(22,42,51,0.45)] hover:bg-[#102128] cursor-pointer"
                >
                  {isEn ? 'Done' : '完成'}
                </button>
              </div>
            </div>
          ) : addFishCompatibilityReview ? (
            /* STAGE 2: COMPATIBILITY REVIEW WITH 3 CLEAR FORWARD PATHS */
            <div className="space-y-5 py-2">
              <div className="border-b border-[#162A33]/[0.07] pb-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10.5px] text-[#92A6B0]">
                    {isEn ? 'Compatibility Review' : '标本共生核查结果'}
                  </span>
                  <span
                    className={`text-[11px] font-medium ${
                      isReviewBlocked
                        ? 'text-rose-600'
                        : isReviewIncomplete
                          ? 'text-amber-700'
                          : 'text-[#0369A1]'
                    }`}
                  >
                    {isReviewBlocked
                      ? (isEn ? 'High Risk' : '明确风险')
                      : isReviewIncomplete
                        ? (isEn ? 'Info Pending' : '证据待补')
                        : (isEn ? 'Compatible' : '可混养')}
                  </span>
                </div>
                <h3 className="mt-1.5 font-serif text-[18px] font-semibold text-[#162A33]">
                  {addFishAssessmentPresentation?.title ||
                    (isReviewBlocked
                      ? (isEn ? 'Not Recommended Together' : '不建议混养')
                      : isReviewIncomplete
                        ? (isEn ? 'Key Info Needed' : '需要关键信息')
                        : (isEn ? 'Ready to Add' : '可以规划加入'))}
                </h3>
                {addFishAssessmentPresentation?.summary && (
                  <p className="mt-2 text-[12.5px] leading-relaxed text-[#536A74]">
                    {addFishAssessmentPresentation.summary}
                  </p>
                )}

                {addFishAssessmentPresentation?.reasons?.length > 0 && (
                  <div className="mt-3.5 border-l-2 border-[#162A33]/20 pl-3">
                    <div className="text-[10.5px] text-[#92A6B0]">{isEn ? 'Main Reasons' : '主要原因'}</div>
                    <ul className="mt-1 space-y-1 text-[12px] text-[#162A33]">
                      {addFishAssessmentPresentation.reasons.slice(0, 4).map((reason: string, idx: number) => (
                        <li key={idx}>· {reason}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* 3 Clear Empowering Next Steps (No Dead-End!) */}
              {(isReviewBlocked || isReviewIncomplete) && (
                <div className="space-y-1">
                  <div className="mb-2 text-[10.5px] text-[#92A6B0]">
                    {isEn ? 'Recommended Next Steps' : '你可以这样处理'}
                  </div>

                  <button
                    type="button"
                    disabled={isCreatingSeparateTank}
                    onClick={() => void handleCreateSeparateTankForPlanned()}
                    className="flex !h-auto !min-h-0 w-full items-center justify-between border-b border-[#162A33]/[0.07] py-3 text-left transition-colors hover:text-[#0369A1] cursor-pointer"
                  >
                    <div>
                      <div className="text-[13px] font-medium text-[#162A33]">
                        {isEn ? 'Start a dedicated new tank for it' : '为它另开一个新缸'}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#92A6B0]">
                        {isEn
                          ? 'Create a fresh solo tank and add this species automatically'
                          : '一键新建专属鱼缸、自动放入所选生物并切换过去'}
                      </div>
                    </div>
                    <span className="shrink-0 pl-3 text-[12px] text-[#0369A1]">→</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSavePlannedToWishlist}
                    className="flex !h-auto !min-h-0 w-full items-center justify-between border-b border-[#162A33]/[0.07] py-3 text-left transition-colors hover:text-[#0369A1] cursor-pointer"
                  >
                    <div>
                      <div className="text-[13px] font-medium text-[#162A33]">
                        {isEn ? 'Save to Wishlist instead' : '先加入种草清单（暂不入缸）'}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#92A6B0]">
                        {isEn
                          ? 'Keep it in Collection · Wishlist for future planning'
                          : '收藏到「我的水族册 · 种草图鉴」，以后随时回看'}
                      </div>
                    </div>
                    <span className="shrink-0 pl-3 text-[12px] text-[#92A6B0]">→</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* STAGE 1: ZERO-BOX ORGANIC SEARCH + INLINE SELECTED REVIEW */
            <div className="space-y-3">
              {/* Sticky Mode Toggle + Search Input so scrolling never clips them */}
              <div className="sticky top-0 z-10 -mx-1 space-y-3 bg-white/95 px-1 pt-0.5 pb-2 backdrop-blur-sm">
                {setAdditionIntent && (
                  <div className="grid grid-cols-2 gap-1 rounded-full bg-[#F2F6F7] p-1">
                    <button
                      type="button"
                      onClick={() => setAdditionIntent('record_existing')}
                      className={`!h-7 !min-h-0 rounded-full text-[12px] font-semibold transition-all cursor-pointer ${
                        additionIntent === 'record_existing'
                          ? 'bg-[#162A33] text-white shadow-xs'
                          : 'text-[#536A74] hover:text-[#162A33]'
                      }`}
                    >
                      {isEn ? 'Record in Tank' : '记录已入缸'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdditionIntent('planned_addition')}
                      className={`!h-7 !min-h-0 rounded-full text-[12px] font-semibold transition-all cursor-pointer ${
                        additionIntent === 'planned_addition'
                          ? 'bg-[#162A33] text-white shadow-xs'
                          : 'text-[#536A74] hover:text-[#162A33]'
                      }`}
                    >
                      {isEn ? 'Plan & Check' : '规划想养'}
                    </button>
                  </div>
                )}

                {/* Hairline Search Input */}
                <div className="flex items-center gap-2 border-b border-[#162A33]/14 pb-2">
                  <Search className="h-3.5 w-3.5 shrink-0 text-[#92A6B0]" />
                  <input
                    type="text"
                    value={fishSearchTerm}
                    onChange={(e) => setFishSearchTerm(e.target.value)}
                    placeholder={isEn ? 'Search fish, shrimp, snail or scientific name…' : '搜索鱼、虾、螺或拉丁学名…'}
                    className="w-full min-w-0 bg-transparent text-[12.5px] text-[#162A33] placeholder:text-[#92A6B0] outline-none"
                  />
                  {fishSearchTerm && (
                    <button
                      type="button"
                      onClick={() => setFishSearchTerm('')}
                      className="!h-auto !min-h-0 shrink-0 whitespace-nowrap text-[11.5px] text-[#92A6B0] hover:text-[#162A33] cursor-pointer"
                    >
                      {isEn ? 'Clear' : '清除'}
                    </button>
                  )}
                </div>
              </div>

              {/* Result Count + Scroll Hint */}
              {addFishList && addFishList.length > 0 && (
                <div className="flex items-center justify-between text-[11px] text-[#7A8F97]">
                  <span>
                    {fishSearchTerm.trim()
                      ? (isEn ? `${addFishList.length} matches` : `找到 ${addFishList.length} 个匹配物种`)
                      : (isEn ? `${addFishList.length} species` : `共 ${addFishList.length} 个物种`)}
                  </span>
                  {addFishList.length > 3 && (
                    <span className="text-[#0C7489]/80 font-medium">
                      {isEn ? 'Scroll for more ↓' : '上下滑动查看更多 ↓'}
                    </span>
                  )}
                </div>
              )}

              {/* Open-Air Species List with peeking row & soft bottom fade cue */}
              <div className="relative">
                <div
                  className={`${
                    selectedAddFishDetails.length === 0 && fishSearchTerm.trim()
                      ? 'max-h-[360px]'
                      : 'max-h-[218px]'
                  } overflow-y-scroll overflow-x-hidden pr-1.5 pb-6 divide-y divide-[#162A33]/[0.07] visible-scroll`}
                >
                {addFishList && addFishList.length > 0 ? (
                  addFishList.map((fish: any) => {
                    const isSelected = selectedAddFishItems.some((item: any) => item.fishId === fish.id);
                    const imgSrc = fish.imageUrl || fish.image || '';
                    return (
                      <div
                        key={fish.id}
                        className="flex w-full items-center justify-between gap-2 py-2.5 transition-colors hover:bg-[#162A33]/[0.02]"
                      >
                        {/* Tap fish thumbnail/name -> open species detail on top without losing drawer state */}
                        <button
                          type="button"
                          onClick={() => openGlobalSpeciesDetail(fish.id)}
                          className="group flex !h-auto !min-h-0 min-w-0 flex-1 items-center gap-3 text-left cursor-pointer"
                        >
                          {imgSrc ? (
                            <img
                              src={imgSrc}
                              alt={fish.name}
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              className="h-8 w-11 shrink-0 object-contain transition-transform group-hover:scale-105"
                            />
                          ) : (
                            <span className="h-8 w-11 shrink-0" />
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span className={`truncate text-[13px] group-hover:text-[#0369A1] transition-colors ${isSelected ? 'font-semibold text-[#162A33]' : 'font-medium text-[#162A33]'}`}>
                                {getSpeciesNameLocalized(fish, isEn)}
                              </span>
                              <span className="shrink-0 text-[10.5px] text-[#0369A1]/80">
                                {isEn ? 'Info ›' : '详情 ›'}
                              </span>
                            </div>
                            <div className="truncate font-serif text-[10.5px] italic text-[#92A6B0]">
                              {fish.scientificName || fish.category}
                            </div>
                          </div>
                        </button>

                        {/* Dedicated comfortable tap zone for selecting/deselecting */}
                        <button
                          type="button"
                          onClick={() => toggleSelectedAddFish(fish)}
                          aria-label={isSelected ? (isEn ? 'Deselect species' : '取消选择') : (isEn ? 'Select species' : '选择该物种')}
                          aria-pressed={isSelected}
                          className="flex !h-9 !w-10 !min-h-0 shrink-0 items-center justify-end cursor-pointer"
                        >
                          <span
                            className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] transition-all ${
                              isSelected
                                ? 'bg-[#162A33] text-white'
                                : 'border border-[#162A33]/25 text-transparent hover:border-[#162A33]/60'
                            }`}
                          >
                            ✓
                          </span>
                        </button>
                      </div>
                    );
                  })
                ) : (
                  <div className="px-2 py-8 text-center">
                    <p className="text-[12.5px] font-medium text-[#162A33]">
                      {isEn ? 'No matching species found' : '未找到匹配的物种'}
                    </p>
                    <p className="mx-auto mt-1.5 max-w-[260px] text-[11.5px] leading-relaxed text-[#7A8F97]">
                      {isEn
                        ? 'For cultivars or aliases, try removing color/size modifiers or searching the Latin name.'
                        : '若为改良品系或俗名，可尝试去掉修饰词（如颜色、体型词）或搜索拉丁学名。'}
                    </p>
                    {fishSearchTerm.trim() && onRequestAddSpecies && (
                      <button
                        type="button"
                        onClick={() => onRequestAddSpecies(fishSearchTerm.trim())}
                        className="mt-3.5 inline-flex !h-8 !min-h-0 items-center gap-1.5 rounded-full bg-[#EBF5F7] px-4 text-[12px] font-semibold text-[#0C7489] transition hover:bg-[#DCECEF] active:scale-95 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>
                          {isEn
                            ? `Request to add "${fishSearchTerm.trim()}"`
                            : `申请收录「${fishSearchTerm.trim()}」`}
                        </span>
                      </button>
                    )}
                  </div>
                )}
                </div>
                {addFishList && addFishList.length > 3 && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-9 bg-gradient-to-t from-white via-white/85 to-transparent"
                  />
                )}
              </div>

              {/* Inspiration Panel: fills empty space when browsing (rotates every open!) */}
              {selectedAddFishDetails.length === 0 && !fishSearchTerm.trim() && inspirationItems.length > 0 && (
                <div className="border-t border-[#162A33]/[0.08] pt-3.5">
                  <div className="mb-2.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5 text-[#0C7489]" />
                      <span className="text-[12px] font-semibold text-[#162A33]">
                        {isEn ? 'Tank Inspiration' : '灵感到缸 · 每次打开换新'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setInspirationSeed(prev => prev + 1)}
                      className="inline-flex !h-auto !min-h-0 items-center gap-1 rounded-full bg-[#F2F6F7] px-2.5 py-1 text-[11px] font-medium text-[#536A74] hover:bg-[#E5ECEF] hover:text-[#162A33] transition-colors cursor-pointer"
                    >
                      <RefreshCw className="h-3 w-3" />
                      <span>{isEn ? 'Shuffle' : '换一批'}</span>
                    </button>
                  </div>

                  {/* Quick search inspiration keywords */}
                  <div className="mb-2.5 flex flex-wrap gap-1.5">
                    {(isEn
                      ? ['Tetra', 'Cory', 'Shrimp', 'Guppy']
                      : ['灯鱼', '鼠鱼', '虾', '孔雀']
                    ).map(kw => (
                      <button
                        key={kw}
                        type="button"
                        onClick={() => setFishSearchTerm(kw)}
                        className="!h-auto !min-h-0 rounded-full border border-[#162A33]/10 bg-white px-2.5 py-1 text-[11px] font-medium text-[#536A74] hover:border-[#0C7489] hover:text-[#0C7489] transition-colors cursor-pointer"
                      >
                        {kw}
                      </button>
                    ))}
                  </div>

                  {/* Rotating 2×2 fresh species cards */}
                  <div className="grid grid-cols-2 gap-2">
                    {inspirationItems.map((fish: any) => {
                      const isSelected = selectedAddFishItems.some((it: any) => it.fishId === fish.id);
                      const imgSrc = fish.imageUrl || fish.image || '';
                      return (
                        <div
                          key={fish.id}
                          className="flex items-center justify-between gap-2 rounded-2xl border border-[#162A33]/[0.08] bg-[#FAFBFB] px-2.5 py-2 transition hover:border-[#0C7489]/35"
                        >
                          <button
                            type="button"
                            onClick={() => openGlobalSpeciesDetail(fish.id)}
                            className="flex !h-auto !min-h-0 min-w-0 flex-1 items-center gap-2 text-left cursor-pointer"
                          >
                            {imgSrc ? (
                              <img
                                src={imgSrc}
                                alt={fish.name}
                                loading="lazy"
                                referrerPolicy="no-referrer"
                                className="h-7 w-9 shrink-0 object-contain"
                              />
                            ) : (
                              <span className="h-7 w-9 shrink-0" />
                            )}
                            <span className="truncate text-[12px] font-medium text-[#162A33]">
                              {getSpeciesNameLocalized(fish, isEn)}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleSelectedAddFish(fish)}
                            aria-label={isSelected ? (isEn ? 'Deselect' : '取消选择') : (isEn ? 'Select' : '加入')}
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] transition cursor-pointer ${
                              isSelected
                                ? 'bg-[#162A33] text-white'
                                : 'bg-white text-[#0C7489] ring-1 ring-[#0C7489]/30 hover:bg-[#0C7489] hover:text-white'
                            }`}
                          >
                            {isSelected ? '✓' : '+'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Compact Selected Specimens Confirmation (Zero 3-layer boxes, sleek inline stage!) */}
              {selectedAddFishDetails.length > 0 && (
                <div className="border-t border-[#162A33]/[0.08] pt-3.5">
                  <div className="mb-2 flex items-baseline justify-between">
                    <span className="text-[10.5px] text-[#92A6B0]">
                      {isEn
                        ? `Selected (${selectedAddFishDetails.length} rows)`
                        : `已选 ${selectedAddFishDetails.length} 项 · 核对数量与阶段`}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedAddFishItems([])}
                      className="!h-auto !min-h-0 text-[10.5px] text-[#0369A1] hover:text-[#162A33] cursor-pointer"
                    >
                      {isEn ? 'Clear' : '清空'}
                    </button>
                  </div>

                  <div className="max-h-[220px] overflow-y-scroll overflow-x-hidden pr-1.5 divide-y divide-[#162A33]/[0.06] visible-scroll">
                    {selectedAddFishDetails.map((entry: any, rowIndex: number) => {
                      const item = entry?.item ?? entry;
                      const fish = entry?.fish;
                      if (!item || !fish) return null;
                      const stage = item.lifeStage || 'unknown';
                      const usedStages = new Set(
                        selectedAddFishItems
                          .filter((it: any) => it.fishId === item.fishId)
                          .map((it: any) => it.lifeStage || 'unknown')
                      );
                      const stageOrder: LifeStage[] = ['adult', 'juvenile', 'subadult', 'unknown'];
                      const nextUnusedStage = stageOrder.find(s => !usedStages.has(s));
                      const updateRow = (patch: Partial<{ quantity: number; lifeStage: LifeStage }>) => {
                        resetAddFishAssessmentState();
                        setSelectedAddFishItems((prev: any[]) =>
                          prev.map((it: any, idx: number) =>
                            idx === rowIndex
                              ? { ...it, ...patch, quantity: Math.max(1, patch.quantity ?? it.quantity) }
                              : it
                          )
                        );
                      };
                      const removeRow = () => {
                        resetAddFishAssessmentState();
                        setSelectedAddFishItems((prev: any[]) => prev.filter((_: any, idx: number) => idx !== rowIndex));
                      };
                      const addStageRow = () => {
                        if (!nextUnusedStage) return;
                        resetAddFishAssessmentState();
                        setSelectedAddFishItems((prev: any[]) => {
                          const next = [...prev];
                          next.splice(rowIndex + 1, 0, {
                            fishId: item.fishId,
                            quantity: 1,
                            entryDate: item.entryDate,
                            lifeStage: nextUnusedStage,
                          });
                          return next;
                        });
                      };
                      return (
                        <div key={`${item.fishId}-${rowIndex}`} className="flex items-center justify-between gap-2 py-2.5">
                          <div className="flex min-w-0 items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openGlobalSpeciesDetail(fish.id)}
                              className="!h-auto !min-h-0 min-w-0 truncate text-left text-[12.5px] font-medium text-[#162A33] hover:text-[#0369A1] transition-colors cursor-pointer"
                            >
                              {getSpeciesNameLocalized(fish, isEn)}
                            </button>
                            {nextUnusedStage && (
                              <button
                                type="button"
                                onClick={addStageRow}
                                title={isEn ? 'Add another life stage for this species' : '为同物种新增其他阶段'}
                                className="!h-auto !min-h-0 shrink-0 rounded-full bg-[#EBF5F7] px-1.5 py-0.5 text-[10px] font-semibold text-[#0C7489] hover:bg-[#DCECEF] transition-colors cursor-pointer"
                              >
                                {isEn ? '+Stage' : '+阶段'}
                              </button>
                            )}
                          </div>
                          <div className="flex shrink-0 items-center gap-2.5">
                            <select
                              aria-label={isEn ? 'Life stage' : '成长阶段'}
                              value={stage}
                              onChange={(e) => updateRow({ lifeStage: e.target.value as LifeStage })}
                              className="cursor-pointer bg-transparent text-[11.5px] text-[#0369A1] outline-none border-b border-dashed border-[#0369A1]/35 pb-0.5"
                            >
                              <option value="unknown">{isEn ? 'Stage: Unset' : '阶段未设'}</option>
                              <option value="juvenile">{isEn ? 'Juvenile' : '幼体'}</option>
                              <option value="subadult">{isEn ? 'Sub-adult' : '亚成'}</option>
                              <option value="adult">{isEn ? 'Adult' : '成体'}</option>
                            </select>

                            <div className="inline-flex items-center gap-2 text-[12.5px] tabular-nums text-[#162A33]">
                              <button
                                type="button"
                                onClick={() =>
                                  item.quantity <= 1
                                    ? removeRow()
                                    : updateRow({ quantity: item.quantity - 1 })
                                }
                                className="!h-5 !w-5 !min-h-0 text-[14px] text-[#92A6B0] hover:text-[#162A33] cursor-pointer"
                              >
                                −
                              </button>
                              <span className="min-w-[16px] text-center">{item.quantity}</span>
                              <button
                                type="button"
                                onClick={() => updateRow({ quantity: item.quantity + 1 })}
                                className="!h-5 !w-5 !min-h-0 text-[14px] text-[#92A6B0] hover:text-[#162A33] cursor-pointer"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </FluidHeightContainer>
      </ResponsiveSideDrawer>

      {/* Risk Override Confirm Dialog (Organic Style) */}
      <Dialog open={isRiskOverrideConfirmOpen} onOpenChange={setIsRiskOverrideConfirmOpen}>
        <DialogContent
          surface="blocking"
          showCloseButton={false}
          className="w-[min(420px,calc(100vw-32px))] max-w-[420px] rounded-[28px] bg-gradient-to-b from-[#FFFFFF] via-[#FAFDFE] to-[#F2F7FA] px-7 py-6 ring-1 ring-[#162A33]/[0.06] shadow-[0_28px_64px_-24px_rgba(22,42,51,0.18)]"
        >
          <DialogHeader className="text-left">
            <DialogTitle className="font-serif text-[16.5px] font-semibold tracking-[0.02em] text-[#162A33]">
              {isEn ? 'Compatibility Conflict Detected' : '检测到相容性冲突'}
            </DialogTitle>
            <DialogDescription className="mt-2 text-[12px] leading-relaxed text-[#536A74]">
              {isEn
                ? 'These species have known compatibility risks. If already housed together, we will record reality and keep monitoring reminders active.'
                : '所选物种存在已知混养风险。若实际已同缸饲养，系统将如实记录并在后续持续提醒观察。'}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-6 flex-row items-center justify-between gap-3 bg-transparent p-0">
            <button
              type="button"
              disabled={isAddFishSaving}
              onClick={() => setIsRiskOverrideConfirmOpen(false)}
              className="!h-auto !min-h-0 text-[12px] text-[#536A74] hover:text-[#162A33] transition-colors cursor-pointer"
            >
              {isEn ? 'Back' : '返回调整'}
            </button>
            <button
              type="button"
              disabled={isAddFishSaving}
              onClick={() => void handleRiskOverrideAdd()}
              className="!h-8 !min-h-0 inline-flex items-center gap-1.5 rounded-full bg-[#162A33] px-5 text-[12px] font-medium text-white shadow-[0_10px_22px_-10px_rgba(22,42,51,0.45)] hover:bg-[#102128] active:scale-[0.98] disabled:opacity-50 transition-all cursor-pointer"
            >
              {isAddFishSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{isEn ? 'Record Anyway' : '已了解风险，仍要记录'}</span>
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
