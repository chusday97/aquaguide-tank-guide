import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, AlertTriangle, ArrowLeft, CheckCircle2, ChevronDown, HelpCircle, RefreshCw, Scale, Search, X } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { fishData } from '../../data/fishData';
import type { Aquarium, Fish } from '../../types';
import { ResilientImage } from '../common/ResilientImage';
import { getSpeciesVisualSources } from '../../lib/speciesVisual';
import { evaluateCompatibilityDecision } from '../../modules/knowledge/compatibilityKnowledge';
import { isCompatibilityCalculatorSelectableSpecies } from '../../services/compatibility/compatibility-domain-scope.service';
import { getCompatibilityStatusLabelLocalized } from '../../services/compatibility/compatibility-status-label.service';
import {
  getCompatibilitySharedWaterConditions,
  getCompatibilitySpeciesOverview,
} from '../../services/compatibility/compatibility-species-overview.service';

interface VisualCompatibilityModalProps {
  open: boolean;
  onClose: () => void;
  currentFish: Fish | null;
  referenceAquarium?: Aquarium | null;
  onExit?: () => void;
  onViewFullAnalysis?: (targetFish: Fish) => void;
  initialTargetFishId?: string;
  isEn?: boolean;
}

const suggestedIds = ['sp_0001', 'sp_0004', 'sp_0007', 'sp_0012', 'sp_0019', 'sp_0269', 'sp_0002', 'sp_0003'];

const followUpByStatus = {
  compatible: '这是物种间的初步结论；仍需结合鱼缸容量、数量和现有生物进行正式评估。',
  caution: '先核对提示的具体条件，再决定是否调整搭配。',
  not_recommended: '当前搭配存在阻断风险，不要直接入缸；请考虑更换组合。',
  insufficient_data: '关键依据尚不完整，请查看正式评估中的缺口，不要当作可以混养。',
} as const;

const followUpEnglish = {
  compatible: 'This is a species-level indication. Check the actual aquarium, quantities and existing livestock.',
  caution: 'Check the stated conditions before considering this combination.',
  not_recommended: 'Do not stock this combination while the blocking conflict remains.',
  insufficient_data: 'Key evidence is missing. Do not treat the result as permission to stock.',
} as const;

export function VisualCompatibilityModal({
  open,
  onClose,
  currentFish,
  referenceAquarium,
  onExit,
  onViewFullAnalysis,
  initialTargetFishId,
  isEn = false,
}: VisualCompatibilityModalProps) {
  const [targetFishId, setTargetFishId] = useState('');
  const [targetChosen, setTargetChosen] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [showSelector, setShowSelector] = useState(false);
  const baseSupported = Boolean(currentFish && isCompatibilityCalculatorSelectableSpecies(currentFish));

  useEffect(() => {
    if (!open) return;
    const initialTarget = fishData.find(fish =>
      fish.id === initialTargetFishId
      && fish.id !== currentFish?.id
      && isCompatibilityCalculatorSelectableSpecies(fish)
    );
    setTargetFishId(initialTarget?.id || '');
    setTargetChosen(Boolean(initialTarget));
    setSearchKeyword('');
    setShowSelector(baseSupported && !initialTarget);
  }, [open, initialTargetFishId, currentFish?.id, baseSupported]);

  const candidatePool = useMemo(() => suggestedIds
    .map(id => fishData.find(fish => fish.id === id))
    .filter((fish): fish is Fish => Boolean(
      fish && fish.id !== currentFish?.id && isCompatibilityCalculatorSelectableSpecies(fish)
    )), [currentFish?.id]);

  const searchedFishes = useMemo(() => {
    const keyword = searchKeyword.trim().toLowerCase();
    if (!keyword) return candidatePool;
    return fishData.filter(fish =>
      fish.id !== currentFish?.id
      && isCompatibilityCalculatorSelectableSpecies(fish)
      && (fish.name.toLowerCase().includes(keyword) || fish.scientificName?.toLowerCase().includes(keyword))
    ).slice(0, 12);
  }, [candidatePool, searchKeyword, currentFish?.id]);

  const targetFish = useMemo(() => fishData.find(fish =>
    fish.id === targetFishId && fish.id !== currentFish?.id && isCompatibilityCalculatorSelectableSpecies(fish)
  ) || null, [targetFishId, currentFish?.id]);

  // Only the existing deterministic decision owns the verdict; the UI never
  // invents missing temperature, pH, body size, predation or stocking authority.
  const decision = useMemo(() => {
    if (!baseSupported || !targetChosen || !currentFish || !targetFish) return null;
    return evaluateCompatibilityDecision({
      items: [
        { species: currentFish, quantity: 1 },
        { species: targetFish, quantity: 1 },
      ],
      tank: referenceAquarium || undefined,
    });
  }, [baseSupported, targetChosen, currentFish, targetFish, referenceAquarium]);

  // The existing field authority provides only reviewed ranges for this
  // read-only comparison. Missing ranges remain explicitly unreviewed.
  const reviewedWater = useMemo(() => (
    decision && currentFish && targetFish
      ? getCompatibilitySharedWaterConditions([
          getCompatibilitySpeciesOverview(currentFish),
          getCompatibilitySpeciesOverview(targetFish),
        ])
      : []
  ), [decision, currentFish, targetFish]);

  if (!currentFish) return null;

  const status = decision?.status;
  const tone = status === 'not_recommended'
    ? 'border-rose-200 bg-rose-50 text-rose-950'
    : status === 'caution'
      ? 'border-amber-200 bg-amber-50 text-amber-950'
      : status === 'insufficient_data'
        ? 'border-slate-200 bg-slate-50 text-slate-800'
        : 'border-teal-200 bg-teal-50 text-teal-950';
  const indicator = status === 'not_recommended'
    ? <AlertCircle className="h-4 w-4 shrink-0" />
    : status === 'caution'
      ? <AlertTriangle className="h-4 w-4 shrink-0" />
      : status === 'insufficient_data'
        ? <HelpCircle className="h-4 w-4 shrink-0" />
        : <CheckCircle2 className="h-4 w-4 shrink-0" />;

  return (
    <Dialog open={open} onOpenChange={nextOpen => !nextOpen && onClose()}>
      <DialogContent
        showCloseButton={false}
        className="compatibility-comparison-modal flex h-[100dvh] max-h-[100dvh] w-screen max-w-none flex-col overflow-hidden rounded-none border border-slate-200/90 bg-slate-50 p-0 shadow-xl focus:outline-none"
      >
        <DialogHeader className="flex shrink-0 flex-row items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-2">
            <button type="button" onClick={onClose} aria-label={isEn ? 'Previous step: species details' : '上一步：物种详情'}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700">
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <DialogTitle className="truncate text-[14px] font-bold text-slate-900">
                {isEn ? 'Compatibility comparison' : '混养分析'}
              </DialogTitle>
              <DialogDescription className="truncate text-[11px] text-slate-500">
                {currentFish.name} · {targetFish && targetChosen ? targetFish.name : (isEn ? 'Choose another fish' : '请选择第二种鱼')}
              </DialogDescription>
            </div>
          </div>
          <button type="button" onClick={onExit || onClose} aria-label={isEn ? 'Exit to atlas' : '退出推演，返回图鉴'}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600">
            <X className="h-4 w-4" />
          </button>
        </DialogHeader>

        <div className="app-scrollbar-hidden min-h-0 flex-1 space-y-3 overflow-y-auto px-3 py-3 sm:px-5">
          {!baseSupported ? (
            <p role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-[12px] leading-relaxed text-amber-950">
              {isEn
                ? 'The current compatibility model only supports fish. This organism has no verified mixing verdict.'
                : '当前正式混养模型仅支持鱼类。该生物暂无可核验的混养结论，不能据此判断可以同缸。'}
            </p>
          ) : (
            <>
              <section className="rounded-[14px] border border-slate-200 bg-white p-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[12px] font-bold text-slate-800">{isEn ? 'Compare two fish' : '当前对比'}</h3>
                  <button type="button" onClick={() => setShowSelector(!showSelector)}
                    className="flex min-h-9 items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3 text-[11px] font-medium text-slate-700"
                    aria-expanded={showSelector}>
                    <RefreshCw className="h-3.5 w-3.5" />
                    {showSelector ? (isEn ? 'Hide choices' : '收起选择') : (isEn ? 'Change fish' : '更换物种')}
                  </button>
                </div>

                <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
                  <div className="flex min-w-0 items-center gap-2 rounded-xl bg-slate-50 p-2">
                    <ResilientImage src={getSpeciesVisualSources(currentFish).thumbnail} alt="" className="h-11 w-11 shrink-0 object-contain" />
                    <span className="min-w-0 break-words text-[12px] font-semibold text-slate-800">{currentFish.name}</span>
                  </div>
                  <span className="text-[10px] font-bold text-slate-400">VS</span>
                  <div className="flex min-w-0 items-center gap-2 rounded-xl bg-slate-50 p-2">
                    {targetChosen && targetFish && <ResilientImage src={getSpeciesVisualSources(targetFish).thumbnail} alt="" className="h-11 w-11 shrink-0 object-contain" />}
                    <span className="min-w-0 break-words text-[12px] font-semibold text-slate-800">
                      {targetChosen && targetFish ? targetFish.name : (isEn ? 'Not selected' : '待选择')}
                    </span>
                  </div>
                </div>

                {showSelector && (
                  <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-2">
                    <label className="relative block">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                      <input value={searchKeyword} onChange={event => setSearchKeyword(event.target.value)}
                        placeholder={isEn ? 'Search fish by name' : '搜索其他鱼（仅支持鱼类）'}
                        aria-label={isEn ? 'Search comparison species' : '搜索对比鱼'}
                        className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-[12px] outline-none focus:border-teal-700" />
                    </label>
                    <div className="mt-2 flex max-h-36 flex-wrap gap-1.5 overflow-y-auto">
                      {searchedFishes.map(fish => (
                        <button type="button" key={fish.id} onClick={() => {
                          setTargetFishId(fish.id);
                          setTargetChosen(true);
                          setSearchKeyword('');
                          setShowSelector(false);
                        }} className="min-h-9 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-medium text-slate-800 hover:bg-teal-50">
                          {fish.name}
                        </button>
                      ))}
                      {searchedFishes.length === 0 && (
                        <span className="p-2 text-[11px] text-slate-500">{isEn ? 'No matching fish' : '没有匹配的鱼类'}</span>
                      )}
                    </div>
                  </div>
                )}
              </section>

              {decision ? (
                <>
                  <section data-compatibility-preview-status={status} aria-live="polite"
                    className={'rounded-[14px] border p-3 ' + tone}>
                    <div className="flex items-center gap-2 text-[14px] font-bold">
                      {indicator}
                      <span>{getCompatibilityStatusLabelLocalized(status!, isEn)}</span>
                    </div>
                    <p className="mt-2 text-[12px] leading-relaxed">{decision.summary}</p>
                    <p className="mt-2 text-[11px] leading-relaxed opacity-80">
                      {isEn ? followUpEnglish[status!] : followUpByStatus[status!]}
                    </p>
                  </section>

                  <details className="group rounded-[14px] border border-slate-200 bg-white p-3">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-[12px] font-semibold text-slate-800">
                      <span>{isEn ? 'Reviewed water conditions' : '已审核水质条件'}</span>
                      <ChevronDown className="h-4 w-4 text-slate-500 transition-transform group-open:rotate-180" />
                    </summary>
                    <div className="mt-2 divide-y divide-slate-100">
                      {reviewedWater.map(condition => (
                        <div key={condition.key} className="flex items-center justify-between gap-3 py-2 text-[11px]">
                          <span className="text-slate-500">{condition.label}</span>
                          <span className="text-right font-medium text-slate-800">{condition.display}</span>
                        </div>
                      ))}
                    </div>
                    <p className="mt-2 text-[10.5px] leading-relaxed text-slate-500">
                      {isEn ? 'Missing reviewed values are not replaced with generic species defaults.' : '缺少已审核数值时保留待核验，不以通用水温、pH 或体长填空。'}
                    </p>
                  </details>
                </>
              ) : (
                <p role="status" className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-[12px] text-slate-600">
                  {isEn ? 'Choose a second fish above to see the initial decision.' : '请先在上方选择第二种鱼，再查看初步混养结论。'}
                </p>
              )}
            </>
          )}
        </div>

        <div className="flex shrink-0 gap-2 border-t border-slate-200 bg-white px-3 py-2.5 pb-[calc(10px+env(safe-area-inset-bottom))] sm:px-5">
          <button type="button" onClick={onClose} className="min-h-11 flex-1 rounded-[10px] border border-slate-200 bg-white text-[12px] font-semibold text-slate-700">
            {isEn ? 'Back to species' : '返回物种详情'}
          </button>
          <button type="button" disabled={baseSupported && !decision}
            onClick={() => !baseSupported ? (onExit || onClose)() : targetFish && onViewFullAnalysis?.(targetFish)}
            className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-[10px] bg-[#1E3F4B] px-2 text-[12px] font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-300">
            <Scale className="h-4 w-4 shrink-0" />
            <span>{!baseSupported ? (isEn ? 'Choose fish in atlas' : '返回图鉴选鱼') : (isEn ? 'Full assessment' : '查看正式混养评估')}</span>
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
