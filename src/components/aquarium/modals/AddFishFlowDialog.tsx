import React from 'react';
import {
  Search,
  CheckCircle2,
  AlertTriangle,
  ChevronLeft,
  X,
  Loader2,
  Calendar,
  Sparkles,
  Layers,
  ShieldAlert,
  Fish as FishSymbol,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { ResponsiveSideDrawer } from '@/src/components/common/ResponsiveSideDrawer';

import type { Fish, LifeStage, SpeciesAdditionIntent } from '@/src/types';

interface AddFishFlowDialogProps {
  isAddFishOpen: boolean;
  setIsAddFishOpen: (open: boolean) => void;
  additionIntent: SpeciesAdditionIntent;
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
  addFishCategory: any;
  addFishCandidatePool: any[];
  getAddFishCategory: (fish: any) => any;
  addFishIntro: string;
  addFishList: any[];
  selectedAddFishItems: any[];
  toggleSelectedAddFish: (fish: any) => void;
  getSpeciesNameLocalized: (fish: any, isEn: boolean) => string;
  getAddFishTags: (fish: any) => string[];
  getAddFishReason: (fish: any) => string | null;
  searchResults: any[];
  recommendedFishes: any[];
  noRecommendationHint: string;
  selectedAddSpeciesCount: number;
  selectedAddFishDetails: any[];
  addFishDatePicker: any;
  addFishOperationIdRef: React.MutableRefObject<string>;
  updateSelectedAddFishItem: (fishId: string, patch: Partial<{ quantity: number; entryDate: string; lifeStage: LifeStage }>) => void;
  formatAddFishDateLabel: (dateValue: string) => string;
  addFishSuccess: any;
  getCompatibilityStatusLabelLocalized: (status: any, isEn: boolean) => string;
  addFishSuccessAssessmentPresentation: any;
  handlePostRecordPrimaryAction: () => void;
  handleContinueAddFish: () => void;
  addFishCompatibilityReview: any;
  addFishAssessmentPresentation: import('@/src/services/compatibility/compatibility-assessment-presentation.service').CompatibilityAssessmentPresentation | null;
  isAddFishAssessmentLoading: boolean;
  addFishAssessmentView: import('@/src/services/compatibility/compatibility-assessment.service').CompatibilityAssessmentUiModel | null;
  addFishEvaluationPresentations: Map<string, import('@/src/services/compatibility/compatibility-presentation.service').CompatibilityPresentation>;
  getTankCompatibilityStatusLabel: (status: any) => string;
  getCompatibilityRuleFamilyEnglishReason: typeof import('@/src/services/compatibility/compatibility-assessment-presentation.service').getCompatibilityRuleFamilyEnglishReason;
  getCompatibilityRuleFamily: (ruleId?: string) => string;
  isAddFishSaving: boolean;
  isAssessingAddFish: boolean;
  getTankCompatibilityAddPolicy: typeof import('@/src/lib/tankCompatibilityEngine').getTankCompatibilityAddPolicy;
  selectedAddTotalQuantity: number;
  handleAddFishSubmit: () => void;
  isRiskOverrideConfirmOpen: boolean;
  setIsRiskOverrideConfirmOpen: (open: boolean) => void;
  handleRiskOverrideAdd: () => Promise<void>;
}

export const AddFishFlowDialog: React.FC<AddFishFlowDialogProps> = (props) => {
  const {
    isAddFishOpen,
    setIsAddFishOpen,
    additionIntent,
    isEn,
    activeAquarium,
    setFishSearchTerm,
    setSelectedAddFishItems,
    setAddFishSuccess,
    setAddFishDatePicker,
    resetAddFishAssessmentState,
    fishSearchTerm,
    addFishList,
    selectedAddFishItems,
    toggleSelectedAddFish,
    getSpeciesNameLocalized,
    selectedAddSpeciesCount,
    selectedAddFishDetails,
    updateSelectedAddFishItem,
    formatAddFishDateLabel,
    addFishSuccess,
    getCompatibilityStatusLabelLocalized,
    handlePostRecordPrimaryAction,
    handleContinueAddFish,
    addFishCompatibilityReview,
    addFishAssessmentPresentation,
    isAddFishSaving,
    isAssessingAddFish,
    handleAddFishSubmit,
    isRiskOverrideConfirmOpen,
    setIsRiskOverrideConfirmOpen,
    handleRiskOverrideAdd,
  } = props;

  if (!activeAquarium) return null;

  const handleClose = () => {
    setIsAddFishOpen(false);
    setFishSearchTerm('');
    setSelectedAddFishItems([]);
    setAddFishSuccess(null);
    setAddFishDatePicker(null);
    resetAddFishAssessmentState();
  };

  const title = additionIntent === 'record_existing'
    ? isEn ? 'Record Existing Livestock' : '记录已有生物'
    : isEn ? 'Plan Prospective Livestock' : '规划想养的生物';

  const subtitle = additionIntent === 'record_existing'
    ? isEn ? 'Accurately document current inhabitants in your tank' : '客观记录缸内生物，生成标本卡与相容性分析'
    : isEn ? 'Check compatibility before introducing new species' : '入缸前先做相容性评估，确保生态平衡';

  // 底部控制按钮
  const sheetFooter = !addFishSuccess && (
    <div className="flex flex-row items-center justify-between gap-3">
      <Button
        type="button"
        variant="outline"
        onClick={handleClose}
        className="h-11 rounded-[16px] px-5 text-xs font-bold text-slate-600 border-slate-200 hover:bg-slate-50 transition-colors"
      >
        {isEn ? 'Cancel' : '取消'}
      </Button>
      <Button
        type="button"
        disabled={selectedAddSpeciesCount === 0 || isAddFishSaving || isAssessingAddFish}
        data-action-id="aquarium.planned-review-primary"
        onClick={handleAddFishSubmit}
        className="h-11 flex-1 rounded-[16px] bg-[#1E3F4B] text-xs font-black text-white hover:bg-[#2A5B6C] disabled:bg-slate-200 disabled:text-slate-400 shadow-[0_4px_16px_rgba(30,63,75,0.18)] cursor-pointer transition-all"
      >
        {isAddFishSaving ? (
          <><Loader2 className="mr-2 h-4 w-4 animate-spin" />保存中…</>
        ) : additionIntent === 'record_existing' ? (
          `保存入缸记录 (${selectedAddSpeciesCount} 种标本)`
        ) : addFishCompatibilityReview?.policy === 'complete_information' ? (
          isEn ? 'Save candidate (not stocked)' : '保存备选（不入缸）'
        ) : addFishCompatibilityReview?.policy === 'block' ? (
          isEn ? 'Adjust selection' : '返回调整'
        ) : addFishCompatibilityReview ? (
          isEn ? 'Confirm planned addition' : '确认规划加入'
        ) : (
          `评估共生相容性 (${selectedAddSpeciesCount} 种)`
        )}
      </Button>
    </div>
  );

  return (
    <>
      <ResponsiveSideDrawer
        isOpen={isAddFishOpen}
        onClose={handleClose}
        title={title}
        subtitle={subtitle}
        icon={<FishSymbol className="h-5 w-5 text-[#0F766E]" />}
        footer={sheetFooter}
        className="border border-white/80 outline outline-1 outline-slate-200/80 shadow-[0_24px_64px_rgba(30,63,75,0.14)]"
      >
        <div className="space-y-4 pb-6">
          {/* 成功记录状态页面 */}
          {addFishSuccess ? (
            <div className="rounded-[22px] bg-white p-5 border border-white/90 outline outline-1 outline-emerald-200/80 shadow-[0_8px_24px_rgba(15,118,110,0.06),inset_0_1px_0_rgba(255,255,255,0.9)] space-y-4">
              <div className="flex items-start gap-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#CCFBF1] text-[#0F766E] border border-[#99F6E4] shadow-xs">
                  <CheckCircle2 className="h-6 w-6" />
                </span>
                <div className="min-w-0">
                  <div className="text-[17px] font-black text-[#1E3F4B] tracking-tight">{isEn ? 'Livestock Specimen Recorded' : '标本档案已归档'}</div>
                  <p className="mt-1 text-[12px] font-medium leading-relaxed text-slate-500">
                    {isEn
                      ? `Successfully saved to ${addFishSuccess.aquariumName}. Realistic tank snapshot preserved.`
                      : `已准确录入【${addFishSuccess.aquariumName}】。生态分析已同步刷新，后续养护建议已就绪。`}
                  </p>
                </div>
              </div>

              {/* 已记录的物种玻片清单 */}
              <div className="grid gap-2.5">
                {addFishSuccess.items.map((item: any) => (
                  <div
                    key={item.fishId}
                    className="flex items-center gap-3.5 rounded-[18px] bg-slate-50/80 p-2.5 border border-slate-100 shadow-2xs"
                  >
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[14px] bg-white border border-slate-200/60 shadow-2xs">
                      {item.image && (
                        <img
                          src={item.image}
                          alt={getSpeciesNameLocalized(item, isEn)}
                          className="h-full w-full object-contain p-1"
                          referrerPolicy="no-referrer"
                        />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-[14px] font-black text-[#1E3F4B]">
                          {getSpeciesNameLocalized(item, isEn)}
                        </span>
                        <span className="shrink-0 rounded-full bg-[#EFF6F8] px-2.5 py-0.5 text-[11px] font-extrabold text-[#1E3F4B]">
                          × {item.quantity}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-3 text-[11px] font-medium text-slate-400">
                        <span>{isEn ? 'Date: ' : '入缸时间：'}{formatAddFishDateLabel(item.entryDate)}</span>
                        <span>•</span>
                        <span className="text-[#0F766E] font-bold">
                          {item.lifeStage === 'fry' ? (isEn ? 'Fry' : '鱼苗阶段')
                            : item.lifeStage === 'juvenile' ? (isEn ? 'Juvenile' : '幼体阶段')
                            : item.lifeStage === 'subadult' ? (isEn ? 'Subadult' : '亚成体阶段')
                            : item.lifeStage === 'adult' ? (isEn ? 'Adult' : '成体阶段')
                            : (isEn ? 'Unconfirmed' : '生命阶段未锁定')}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleContinueAddFish}
                  className="h-11 rounded-[16px] text-xs font-bold text-slate-700 border-slate-200 hover:bg-slate-50"
                >
                  {isEn ? 'Add More' : '继续登记其他生物'}
                </Button>
                <Button
                  type="button"
                  onClick={handlePostRecordPrimaryAction}
                  className="h-11 rounded-[16px] bg-[#1E3F4B] text-xs font-black text-white hover:bg-[#2A5B6C] shadow-[0_4px_16px_rgba(30,63,75,0.18)]"
                >
                  {isEn ? 'View Aquarium' : '返回鱼缸标本台'}
                </Button>
              </div>
            </div>
          ) : addFishCompatibilityReview ? (
            /* 混养相容性核查结果面板 */
            <div data-add-fish-compatibility-result className="rounded-[22px] bg-white p-5 border border-white/90 outline outline-1 outline-slate-200/80 shadow-[0_8px_24px_rgba(30,63,75,0.05),inset_0_1px_0_rgba(255,255,255,0.9)] space-y-4">
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div>
                  <div className="text-[11px] font-black uppercase tracking-wider text-slate-400">
                    {isEn ? 'COMPATIBILITY AUDIT' : '标本共生核查结果'}
                  </div>
                  <div className="mt-1 text-[18px] font-black text-[#1E3F4B]">
                    {addFishAssessmentPresentation?.judgment || getCompatibilityStatusLabelLocalized(addFishCompatibilityReview.status, isEn)}
                  </div>
                </div>
                <span data-compatibility-risk-level={addFishCompatibilityReview.status} className={`rounded-full border px-3 py-1 text-[11px] font-black ${
                  addFishCompatibilityReview.status === 'not_recommended' ? 'border-red-200 bg-red-50 text-red-800'
                  : addFishCompatibilityReview.policy === 'complete_information' ? 'border-slate-200 bg-slate-100 text-slate-700'
                  : addFishCompatibilityReview.status === 'caution' ? 'border-amber-100 bg-amber-50 text-amber-800'
                  : addFishCompatibilityReview.status === 'compatible' ? 'border-emerald-100 bg-emerald-50 text-emerald-800'
                  : 'border-slate-200 bg-slate-50 text-slate-700'
                }`}>
                  {addFishCompatibilityReview.policy === 'block' ? (isEn ? 'HIGH RISK' : '高风险')
                    : addFishCompatibilityReview.policy === 'complete_information' ? (isEn ? 'NEEDS EVIDENCE' : '信息不足')
                    : addFishCompatibilityReview.status === 'caution' ? (isEn ? 'NEEDS ADJUSTMENT' : '需要调整')
                    : addFishCompatibilityReview.status === 'compatible' ? (isEn ? 'COMPATIBLE' : '可混养')
                    : (isEn ? 'NEEDS EVIDENCE' : '信息不足')}
                </span>
              </div>
              <div data-ui-block="aquarium-planned-add-review-next-action"
                data-add-policy={addFishCompatibilityReview.policy}
                className="space-y-3 text-xs leading-5 text-slate-700">
                <p className="font-semibold">
                  {addFishCompatibilityReview.policy === 'complete_information'
                    ? (isEn
                      ? 'This combination is a candidate, not permission to stock. Aqua still needs reviewed compatibility evidence.'
                      : '这组鱼可以先保存备选，但目前不能直接入缸；Aqua 还需要核验正式配对依据。')
                    : addFishCompatibilityReview.policy === 'block'
                      ? (isEn ? 'This combination has a confirmed risk. Do not stock; adjust the selection.'
                        : '当前存在明确混养风险，不要直接加入。请返回调整。')
                      : (isEn ? 'Review the risks and quantities before confirming an actual addition.'
                        : '请确认下方风险与鱼只数量，才会按正式入缸规则提交。')}
                </p>
                {addFishCompatibilityReview.evaluations.some(evaluation =>
                  evaluation.result.missingData.some(rule => rule.code === 'positive_pair_direct_evidence_missing')
                ) && (
                  <p className="rounded-lg border border-amber-200 bg-amber-50 p-2 text-amber-900">
                    {isEn
                      ? 'Aqua lacks reviewed direct positive evidence for this pair. Changing tank values cannot replace that review.'
                      : 'Aqua 尚缺这组鱼已审核的直接正向配对证据；反复填写水质不能代替系统审核。'}
                  </p>
                )}
                <div className="space-y-2">
                  <p className="text-[11px] font-bold text-slate-500">{isEn ? 'Current aquarium included' : '已结合当前鱼缸'}</p>
                  {(addFishAssessmentPresentation?.why || []).slice(0, 1).map((text, index) => (
                    <p key={index} className="font-semibold">{text}</p>
                  ))}
                  <div data-compatibility-primary-action className="border-t border-slate-100 pt-2">
                    <p className="text-[11px] font-bold text-slate-500">{isEn ? 'What to do' : '怎么做'}</p>
                    {(addFishAssessmentPresentation?.howTo || []).slice(0, 1).map((text, index) => (
                      <p key={index} className="mt-1 font-semibold">{text}</p>
                    ))}
                  </div>
                </div>
                <details className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <summary className="cursor-pointer font-bold">{addFishAssessmentPresentation?.details.label || (isEn ? 'View evidence' : '查看依据')}</summary>
                  <div className="mt-3 space-y-3">
                    {addFishAssessmentPresentation?.plan && addFishCompatibilityReview.status !== 'compatible' && (
                      <div data-compatibility-secondary-plan className="space-y-2">
                        {addFishAssessmentPresentation.plan.actionSequence.filter(step => step.state !== 'deferred').length > 1 && (
                          <div data-compatibility-action-sequence className="space-y-1">
                            <p className="font-bold">{isEn ? 'Action order' : '处理顺序'}</p>
                            {addFishAssessmentPresentation.plan.actionSequence.filter(step => step.state !== 'deferred').slice(0, 3).map((step, index) => (
                              <p key={step.sourceRuleCode + index}>{index + 1}. {step.action}</p>
                            ))}
                          </div>
                        )}
                        <p>{addFishAssessmentPresentation.plan.expectedAfterAdjustment}</p>
                        <p>{addFishAssessmentPresentation.plan.reviewCheckpoint}</p>
                        <p>{addFishAssessmentPresentation.plan.stopCondition}</p>
                      </div>
                    )}
                    {addFishAssessmentPresentation?.details.reasons.slice(0, 3).map((item, index) => (
                      <div key={index} className="space-y-1">
                        <p>{item.text}</p>
                        {item.citations?.length ? (
                          <div className="flex flex-wrap gap-2 text-[11px]">
                            {item.citations.slice(0, 2).map(citation => (
                              <a key={citation.id} href={citation.url} target="_blank" rel="noreferrer" title={citation.title} className="underline underline-offset-2">{citation.publisher}</a>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    ))}
                    {!addFishAssessmentPresentation?.details.reasons.length && addFishCompatibilityReview.keyRules.slice(0, 3).map(rule => (
                      <p key={rule.code + rule.title}>{rule.title}</p>
                    ))}
                  </div>
                </details>
                <button
                  type="button"
                  data-action-id="aquarium.planned-review-adjust"
                  onClick={resetAddFishAssessmentState}
                  className="min-h-10 rounded-xl border border-slate-200 px-3 font-semibold text-slate-700"
                >
                  {isEn ? 'Back to selection' : '返回调整选鱼'}
                </button>
              </div>
            </div>
          ) : (
            /* 方案3：晶莹标本台物种选择流程 */
            <>
              {/* 搜索与标本索引卡 */}
              <div className="rounded-[20px] bg-white p-4 border border-white/90 outline outline-1 outline-slate-200/80 shadow-[0_6px_20px_rgba(30,63,75,0.04),inset_0_1px_0_rgba(255,255,255,0.9)] space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#EFF6F8] text-[10px] font-black text-[#1E3F4B]">
                      1
                    </span>
                    <span className="text-[14px] font-black text-[#1E3F4B]">
                      {isEn ? 'Select Species Specimens' : '检索入缸物种标本'}
                    </span>
                  </div>
                  <span className="text-[11px] font-medium text-slate-400">
                    共 {addFishList?.length || 0} 种可选标本
                  </span>
                </div>

                {/* 晶莹搜索框 */}
                <div className="relative">
                  <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    placeholder={isEn ? "Search by common or scientific name..." : "搜索鱼、虾、螺或拉丁学名…"}
                    className="h-11 rounded-[16px] border-slate-200/80 bg-slate-50/60 pl-10 pr-4 text-sm font-medium text-slate-900 shadow-2xs focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#0F766E]/20 focus-visible:border-[#0F766E]"
                    value={fishSearchTerm}
                    onChange={(e) => {
                      setFishSearchTerm(e.target.value);
                      setAddFishSuccess(null);
                      setAddFishDatePicker(null);
                      resetAddFishAssessmentState();
                    }}
                  />
                  {fishSearchTerm && (
                    <button
                      type="button"
                      onClick={() => setFishSearchTerm('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 h-6 w-6 flex items-center justify-center rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-200/60"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {/* 物种标本架列表 (Lucite Specimen Shelf) */}
                <div className="grid max-h-[340px] gap-2.5 overflow-y-auto pr-1 app-scrollbar">
                  {addFishList && addFishList.length > 0 ? (
                    addFishList.map((fish: any) => {
                      const isSelected = selectedAddFishItems.some((item: any) => item.fishId === fish.id);
                      return (
                        <button
                          key={fish.id}
                          type="button"
                          onClick={() => toggleSelectedAddFish(fish)}
                          className={`flex items-center gap-3.5 rounded-[18px] p-2.5 text-left transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-[#F0FDFA] border border-[#99F6E4] shadow-[0_4px_16px_rgba(15,118,110,0.08)] ring-1 ring-[#0F766E]/30'
                              : 'bg-white border border-slate-200/70 hover:border-slate-300 hover:shadow-2xs'
                          }`}
                        >
                          {/* 标本台托盘 */}
                          <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-[14px] bg-[#FBFAF6] border border-slate-100 shadow-2xs">
                            <img
                              src={(fish.imageUrl || fish.image || "")}
                              alt={fish.name}
                              className={`h-full w-full object-contain p-1 `}
                              referrerPolicy="no-referrer"
                            />
                          </span>

                          {/* 标本学名与细节 */}
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <span className="block truncate text-[14px] font-black text-[#1E3F4B]">
                                  {getSpeciesNameLocalized(fish, isEn)}
                                </span>
                                <span className="block truncate text-[11px] font-mono italic text-slate-400">
                                  {fish.scientificName || fish.category}
                                </span>
                              </div>
                              <span
                                className={`shrink-0 rounded-full px-3 py-1 text-[10px] font-black tracking-wide transition-colors ${
                                  isSelected
                                    ? 'bg-[#1E3F4B] text-white shadow-2xs'
                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                }`}
                              >
                                {isSelected ? (isEn ? 'Selected' : '已入台') : (isEn ? '+ Select' : '+ 选入')}
                              </span>
                            </div>

                            {/* 生态特征徽标 */}
                            <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                              {fish.swimLayer && (
                                <span className="inline-flex items-center rounded-md bg-slate-100/80 px-1.5 py-0.5 text-[9.5px] font-bold text-slate-600">
                                  {fish.swimLayer === 'top' ? '▲ 表层' : fish.swimLayer === 'bottom' ? '▼ 底栖' : '● 中水'}
                                </span>
                              )}
                              {fish.careLevel && (
                                <span className="inline-flex items-center rounded-md bg-[#EFF6F8] px-1.5 py-0.5 text-[9.5px] font-bold text-[#1E3F4B]">
                                  {fish.careLevel}
                                </span>
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })
                  ) : (
                    <div className="py-8 text-center text-slate-400 text-xs">
                      {isEn ? 'No matching species found' : '未找到匹配的物种标本'}
                    </div>
                  )}
                </div>
              </div>

              {/* 确认已选标本展示板 (Confirmed Specimen Plate) */}
              <div className={`rounded-[20px] bg-white p-4 border border-white/90 outline outline-1 outline-slate-200/80 shadow-[0_6px_20px_rgba(30,63,75,0.04),inset_0_1px_0_rgba(255,255,255,0.9)] space-y-3 ${selectedAddSpeciesCount > 0 ? '' : 'opacity-70'}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#EFF6F8] text-[10px] font-black text-[#1E3F4B]">
                      2
                    </span>
                    <span className="text-[14px] font-black text-[#1E3F4B]">
                      {isEn ? 'Confirm Selected Specimens' : '核对已选标本参数'}
                    </span>
                  </div>
                  {selectedAddSpeciesCount > 0 && (
                    <span className="rounded-full bg-[#CCFBF1] text-[#0F766E] border border-[#99F6E4] px-2.5 py-0.5 text-[10.5px] font-black">
                      已选 {selectedAddSpeciesCount} 种标本
                    </span>
                  )}
                </div>

                {selectedAddSpeciesCount > 0 ? (
                  <div className="grid gap-2.5">
                    {selectedAddFishDetails?.map((item: any) => (
                      <div
                        key={item.fishId}
                        className="rounded-[18px] bg-slate-50/80 p-3 border border-slate-100 flex flex-col gap-2.5"
                      >
                        <div className="flex items-center gap-3">
                          <span className={`flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[14px] bg-white border border-slate-100 shadow-2xs `}>
                            <img
                              src={(item.fish.imageUrl || item.fish.image || "")}
                              alt={item.fish.name}
                              className={`h-full w-full object-contain p-1 `}
                              referrerPolicy="no-referrer"
                            />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between">
                              <span className="truncate text-[14px] font-black text-[#1E3F4B]">
                                {getSpeciesNameLocalized(item.fish, isEn)}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  resetAddFishAssessmentState();
                                  setSelectedAddFishItems((prev: any[]) => prev.filter((s) => s.fishId !== item.fishId));
                                }}
                                className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                                aria-label="移除标本"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            </div>
                            <div className="mt-0.5 text-[11px] font-mono italic text-slate-400">
                              {item.fish.scientificName}
                            </div>
                          </div>
                        </div>

                        {/* 数量与生命阶段配置 */}
                        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200/50">
                          <div className="flex items-center justify-between bg-white px-3 py-1.5 rounded-[12px] border border-slate-200/60">
                            <span className="text-[11px] font-bold text-slate-500">
                              {isEn ? 'Qty' : '入缸数量'}
                            </span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => updateSelectedAddFishItem(item.fishId, { quantity: Math.max(1, (item.quantity || 1) - 1) })}
                                className="h-6 w-6 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-xs font-black text-slate-700"
                              >
                                -
                              </button>
                              <span className="text-xs font-black text-[#1E3F4B] min-w-[16px] text-center">
                                {item.quantity || 1}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateSelectedAddFishItem(item.fishId, { quantity: (item.quantity || 1) + 1 })}
                                className="h-6 w-6 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-xs font-black text-slate-700"
                              >
                                +
                              </button>
                            </div>
                          </div>

                          {additionIntent === 'record_existing' && (
                            <select
                              aria-label={`生命阶段`}
                              value={item.lifeStage ?? 'unknown'}
                              onChange={(e) => updateSelectedAddFishItem(item.fishId, { lifeStage: e.target.value as LifeStage })}
                              className="h-full rounded-[12px] border border-slate-200/60 bg-white px-2.5 text-xs font-bold text-[#1E3F4B] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#0F766E]"
                            >
                              <option value="unknown">{isEn ? 'Stage: Unknown' : '阶段：未确认'}</option>
                              <option value="fry">{isEn ? 'Fry' : '鱼苗'}</option>
                              <option value="juvenile">{isEn ? 'Juvenile' : '幼体'}</option>
                              <option value="subadult">{isEn ? 'Subadult' : '亚成体'}</option>
                              <option value="adult">{isEn ? 'Adult' : '成体'}</option>
                            </select>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-5 text-center text-slate-400 text-xs bg-slate-50/50 rounded-[14px] border border-dashed border-slate-200">
                    {isEn ? 'Select species from the catalog above' : '请先从上方标本库中选择至少 1 种生物'}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </ResponsiveSideDrawer>

      {/* 高风险确认弹窗 (Lucite High-Risk Override Dialog) */}
      <Dialog open={isRiskOverrideConfirmOpen} onOpenChange={setIsRiskOverrideConfirmOpen}>
        <DialogContent
          showCloseButton={false}
          className="w-[92vw] max-w-[460px] rounded-[24px] border border-white/90 outline outline-1 outline-amber-200/80 bg-white p-0 shadow-[0_24px_64px_rgba(30,63,75,0.18)]"
        >
          <DialogHeader className="border-b border-amber-100 bg-amber-50/40 px-6 py-5 text-left rounded-t-[24px]">
            <div className="flex items-center justify-between">
              <button
                type="button"
                disabled={isAddFishSaving}
                onClick={() => setIsRiskOverrideConfirmOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-2xs hover:bg-slate-100 transition-all cursor-pointer"
                aria-label={isEn ? 'Back' : '返回'}
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100/80 px-3 py-1 text-[11px] font-black text-amber-800 border border-amber-200/60">
                <ShieldAlert className="h-3.5 w-3.5" />
                <span>{isEn ? 'SPECIMEN CONFLICT' : '共生冲突确认'}</span>
              </div>
            </div>
            <DialogTitle className="mt-3 text-[20px] font-black text-[#1E3F4B] tracking-tight">
              {isEn ? 'Ecosystem Conflict Detected' : '检测到生态相容性冲突'}
            </DialogTitle>
            <DialogDescription className="mt-1 text-xs font-medium leading-relaxed text-slate-600">
              {isEn
                ? 'These species may experience territorial aggression or incompatible water parameters. Documenting them will preserve a caution override marker in the tank timeline.'
                : '所选物种在水温、pH 或领地攻击性上存在已知冲突。若您确认混养，系统将记录现实情况并在后续时间线中持续提供防范建议。'}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="grid gap-2.5 border-t border-slate-100 px-6 py-4 sm:grid-cols-2 bg-white rounded-b-[24px]">
            <Button
              type="button"
              variant="outline"
              disabled={isAddFishSaving}
              onClick={() => setIsRiskOverrideConfirmOpen(false)}
              className="h-11 rounded-[16px] text-xs font-bold text-slate-700 border-slate-200 hover:bg-slate-50"
            >
              {isEn ? 'Adjust Selection' : '返回调整物种'}
            </Button>
            <Button
              type="button"
              disabled={isAddFishSaving}
              onClick={() => void handleRiskOverrideAdd()}
              className="h-11 rounded-[16px] bg-[#1E3F4B] text-xs font-black text-white hover:bg-[#2A5B6C] shadow-[0_4px_16px_rgba(30,63,75,0.18)]"
            >
              {isAddFishSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isEn ? 'I Understand, Add Anyway' : '已了解冲突，仍要记录'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
