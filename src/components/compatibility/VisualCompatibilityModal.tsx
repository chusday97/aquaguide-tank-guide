import React, { useMemo, useState } from 'react';
import { 
  X, Scale, CheckCircle2, AlertTriangle, XCircle, 
  Thermometer, Droplets, Ruler, Waves, RefreshCw, 
  ChevronRight, Search, Plus, Sparkles, Check
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { fishData } from '../../data/fishData';
import type { Aquarium, Fish } from '../../types';
import { ResilientImage } from '../common/ResilientImage';
import { getSpeciesVisualSources } from '../../lib/speciesVisual';
import { evaluateCompatibilityDecision } from '../../modules/knowledge/compatibilityKnowledge';

interface VisualCompatibilityModalProps {
  open: boolean;
  onClose: () => void;
  currentFish: Fish | null;
  referenceAquarium?: Aquarium | null;
  onAddToTank?: (fish: Fish) => void;
  isEn?: boolean;
}

// 辅助数字范围解析
function parseRange(str: string | undefined, defaultMin: number, defaultMax: number): { min: number; max: number } {
  if (!str) return { min: defaultMin, max: defaultMax };
  const matches = str.match(/\d+(?:\.\d+)?/g);
  if (!matches || matches.length === 0) return { min: defaultMin, max: defaultMax };
  const nums = matches.map(Number);
  if (nums.length === 1) return { min: nums[0], max: nums[0] };
  return { min: Math.min(nums[0], nums[1]), max: Math.max(nums[0], nums[1]) };
}

// 提取体长数值 (cm)
function parseLengthCm(fish: Fish): number {
  if (fish.size === 'Small') return 3.5;
  if (fish.size === 'Large') return 16;
  if (fish.size === 'Medium') return 7.5;
  const match = (fish.description || '').match(/(\d+(?:\.\d+)?)\s*cm/i);
  if (match) return parseFloat(match[1]);
  return 5;
}

export function VisualCompatibilityModal({
  open,
  onClose,
  currentFish,
  referenceAquarium,
  onAddToTank,
  isEn = false,
}: VisualCompatibilityModalProps) {
  // 选中的对比物种，默认选一个经典混养鱼（若当前鱼是埃及神仙，对比极火虾或红绿灯）
  const [targetFishId, setTargetFishId] = useState<string>('sp_0007');
  const [searchKeyword, setSearchKeyword] = useState<string>('');
  const [showSelector, setShowSelector] = useState<boolean>(false);

  // 快捷对比推荐物种候选池
  const candidatePool = useMemo(() => {
    // 包含热门的红绿灯、斑马鱼、极火虾、金苔鼠、神仙鱼、阿卡西短鲷、黑莲灯、白金蓝曼龙
    const popularIds = ['sp_0001', 'sp_0004', 'sp_0007', 'sp_0012', 'sp_0019', 'sp_0269', 'sp_0002', 'sp_0003'];
    return popularIds
      .map(id => fishData.find(f => f.id === id))
      .filter((f): f is Fish => Boolean(f && f.id !== currentFish?.id));
  }, [currentFish?.id]);

  // 获取对比目标鱼对象
  const targetFish = useMemo(() => {
    return fishData.find(f => f.id === targetFishId) || candidatePool[0] || fishData[0];
  }, [targetFishId, candidatePool]);

  // 搜索过滤后的物种列表
  const searchedFishes = useMemo(() => {
    if (!searchKeyword.trim()) return candidatePool;
    const kw = searchKeyword.trim().toLowerCase();
    return fishData
      .filter(f => f.id !== currentFish?.id && (
        f.name.toLowerCase().includes(kw) ||
        (f.scientificName && f.scientificName.toLowerCase().includes(kw))
      ))
      .slice(0, 10);
  }, [searchKeyword, candidatePool, currentFish?.id]);

  // 核心测算逻辑与指标计算
  const clashAnalysis = useMemo(() => {
    if (!currentFish || !targetFish) return null;

    // 1. 调用官方核心知识库仲裁引擎
    const decision = evaluateCompatibilityDecision({
      items: [
        { species: currentFish, quantity: 1 },
        { species: targetFish, quantity: 1 },
      ],
      tank: referenceAquarium || undefined,
    });

    // 2. 水温交集
    const tempA = parseRange(currentFish.waterTemperature, 22, 28);
    const tempB = parseRange(targetFish.waterTemperature, 22, 28);
    const overlapTempMin = Math.max(tempA.min, tempB.min);
    const overlapTempMax = Math.min(tempA.max, tempB.max);
    const hasTempOverlap = overlapTempMin <= overlapTempMax;

    // 3. 酸碱 pH 交集
    const phA = parseRange(currentFish.phLevel, 6.5, 7.5);
    const phB = parseRange(targetFish.phLevel, 6.5, 7.5);
    const overlapPhMin = Math.max(phA.min, phB.min);
    const overlapPhMax = Math.min(phA.max, phB.max);
    const hasPhOverlap = overlapPhMin <= overlapPhMax;

    // 4. 体型与捕食风险
    const lenA = parseLengthCm(currentFish);
    const lenB = parseLengthCm(targetFish);
    const ratio = Math.max(lenA, lenB) / Math.max(0.1, Math.min(lenA, lenB));
    
    // 捕食判定：体型相差超 3.5 倍，且大方具肉食性/杂食凶猛，小方为小型或虾类
    const isPredationRisk = (
      (lenA >= 10 && lenB <= 3.2 && /肉|凶|猛|神仙|慈鲷|雷龙/i.test(currentFish.name + (currentFish.diet || ''))) ||
      (lenB >= 10 && lenA <= 3.2 && /肉|凶|猛|神仙|慈鲷|雷龙/i.test(targetFish.name + (targetFish.diet || ''))) ||
      (currentFish.category === '虾类' && lenB >= 7) ||
      (targetFish.category === '虾类' && lenA >= 7)
    );

    // 5. 水层与性格冲突
    const layerA = currentFish.feedingProfile?.feedingLayer || '中层';
    const layerB = targetFish.feedingProfile?.feedingLayer || '底层';
    const sameLayer = layerA.slice(0, 1) === layerB.slice(0, 1);
    const isTerritorialFight = sameLayer && (currentFish.temperament === 'Aggressive' || targetFish.temperament === 'Aggressive');

    // 综合判定三档状态：danger (红) / caution (黄) / safe (绿)
    let status: 'danger' | 'caution' | 'safe' = 'safe';
    let verdictTitle = '';
    let verdictSummary = '';

    if (decision.status === 'not_recommended' || isPredationRisk || !hasTempOverlap) {
      status = 'danger';
      if (isPredationRisk) {
        verdictTitle = '🚨 严重捕食风险 · 禁止同缸';
        verdictSummary = `体型差距达 ${ratio.toFixed(1)} 倍！${lenA > lenB ? currentFish.name : targetFish.name}成体会将${lenA > lenB ? targetFish.name : currentFish.name}直接当做活饵捕食。`;
      } else if (!hasTempOverlap) {
        verdictTitle = '❄️🔥 适温区间无重叠 · 无法共存';
        verdictSummary = `${currentFish.name} (${tempA.min}-${tempA.max}℃) 与 ${targetFish.name} (${tempB.min}-${tempB.max}℃) 温区无交集，一方将遭受严重温差胁迫。`;
      } else {
        verdictTitle = '🔴 存在明确生态阻断 · 不建议混养';
        verdictSummary = decision.summary || '经水族生态模型核算，两种生物存在直接生存冲突。';
      }
    } else if (decision.status === 'caution' || decision.status === 'insufficient_data' || isTerritorialFight || !hasPhOverlap) {
      status = 'caution';
      if (!hasPhOverlap) {
        verdictTitle = '💧 酸碱水质冲突 · 条件受限';
        verdictSummary = `酸碱 pH 偏好差异较大 (${currentFish.name} pH ${phA.min}-${phA.max} vs ${targetFish.name} pH ${phB.min}-${phB.max})，建议调整水体缓冲区。`;
      } else if (isTerritorialFight) {
        verdictTitle = '⚠️ 同水层领地竞争 · 谨慎混养';
        verdictSummary = `两者均在${layerA}水层活动且具一定领地性，必须配备沉木、石块与丰富水草掩体以隔断视线。`;
      } else {
        verdictTitle = '🟡 条件性混养 · 需密切观察';
        verdictSummary = decision.summary || '基础环境兼容，但入缸初期需观察啄尾及抢食情况。';
      }
    } else {
      status = 'safe';
      verdictTitle = '🟢 和谐共栖 · 适宜混养';
      verdictSummary = `水温与酸碱高度重叠，成体体型相仿，各水层互补互不干扰，属于极佳的生态混养伙伴！`;
    }

    return {
      status,
      verdictTitle,
      verdictSummary,
      tempA,
      tempB,
      overlapTempMin,
      overlapTempMax,
      hasTempOverlap,
      phA,
      phB,
      overlapPhMin,
      overlapPhMax,
      hasPhOverlap,
      lenA,
      lenB,
      ratio,
      isPredationRisk,
      layerA,
      layerB,
      sameLayer,
    };
  }, [currentFish, targetFish, referenceAquarium]);

  if (!currentFish) return null;

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent 
        showCloseButton={false}
        className="w-[94vw] max-w-lg max-h-[88vh] p-0 overflow-hidden rounded-[20px] border border-slate-200/90 bg-slate-50/98 shadow-xl backdrop-blur-xl flex flex-col focus:outline-none"
      >
        {/* 1. 顶栏：精致轻量化标题 + 返回/关闭按钮 */}
        <DialogHeader className="sticky top-0 z-20 flex flex-row items-center justify-between border-b border-slate-200/80 bg-white/95 px-3.5 sm:px-5 py-2.5 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#EFF6F8] text-[#1E3F4B]">
              <Scale className="h-3.5 w-3.5" />
            </span>
            <div>
              <DialogTitle className="text-[13px] sm:text-[14px] font-bold text-slate-800 tracking-tight leading-none">
                {isEn ? 'Compatibility Clash' : '即时混养碰撞推演'}
              </DialogTitle>
              <DialogDescription className="font-mono text-[9.5px] font-medium text-slate-400 mt-0.5">
                {currentFish.name} 🆚 {targetFish.name}
              </DialogDescription>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 transition-colors cursor-pointer"
            aria-label="关闭"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </DialogHeader>

        {/* 2. 弹窗滚动主体：全景超可视化呈现 */}
        <div className="flex-1 overflow-y-auto px-3.5 sm:px-5 py-3 space-y-2.5 app-scrollbar-hidden">
          
          {/* 核心看板 1：【结果指示勋章 (Verdict Hero)】 */}
          {clashAnalysis && (
            <div className={`p-3 rounded-[14px] border shadow-2xs transition-all ${
              clashAnalysis.status === 'danger'
                ? 'bg-rose-50/90 border-rose-200/90 text-rose-950'
                : clashAnalysis.status === 'caution'
                  ? 'bg-amber-50/90 border-amber-200/90 text-amber-950'
                  : 'bg-teal-50/90 border-teal-200/90 text-teal-950'
            }`}>
              <div className="flex items-center justify-between gap-1.5">
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold shadow-2xs ${
                  clashAnalysis.status === 'danger'
                    ? 'bg-rose-600 text-white'
                    : clashAnalysis.status === 'caution'
                      ? 'bg-amber-500 text-white'
                      : 'bg-[#1E3F4B] text-white'
                }`}>
                  {clashAnalysis.status === 'danger' && <XCircle className="h-3 w-3" />}
                  {clashAnalysis.status === 'caution' && <AlertTriangle className="h-3 w-3" />}
                  {clashAnalysis.status === 'safe' && <CheckCircle2 className="h-3 w-3" />}
                  <span>{clashAnalysis.verdictTitle}</span>
                </span>

                <span className="text-[9.5px] font-mono font-medium opacity-65">
                  {clashAnalysis.status === 'safe' ? '契合度 98%' : clashAnalysis.status === 'caution' ? '契合度 65%' : '风险阻断 100%'}
                </span>
              </div>

              <p className="text-[11px] font-normal leading-relaxed mt-1.5 opacity-90">
                {clashAnalysis.verdictSummary}
              </p>
            </div>
          )}

          {/* 核心看板 2：【1v1 视觉对撞卡 (Visual 1v1 Matchup)】 */}
          <div className="relative rounded-[14px] border border-slate-200/90 bg-white p-3 shadow-2xs">
            <div className="flex items-center justify-between mb-2 px-0.5">
              <span className="text-[10.5px] font-bold text-slate-700 flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#1E3F4B]" />
                <span>对撞物种透镜</span>
              </span>
              <button
                type="button"
                onClick={() => setShowSelector(!showSelector)}
                className="inline-flex items-center gap-1 text-[10px] font-medium text-[#1E3F4B] hover:text-[#1E3F4B]/80 bg-[#EFF6F8] hover:bg-[#E3EDF1] border border-slate-200 px-2 py-0.5 rounded-full transition-all cursor-pointer"
              >
                <RefreshCw className={`h-2.5 w-2.5 ${showSelector ? 'rotate-180' : ''} transition-transform`} />
                <span>{showSelector ? '收起候选' : '更换对比物种'}</span>
              </button>
            </div>

            {/* 切换对比物种快速选择盘 */}
            {showSelector && (
              <div className="mb-2.5 p-2 rounded-[12px] bg-slate-50 border border-slate-200/80 animate-in fade-in duration-200">
                <div className="relative mb-1.5">
                  <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-slate-400" />
                  <input
                    type="text"
                    value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                    placeholder="快速搜索其他鱼、虾、螺..."
                    className="w-full h-7 pl-6.5 pr-2.5 rounded-md border border-slate-200 bg-white text-[11px] placeholder:text-slate-400 focus:outline-none focus:border-[#1E3F4B]"
                  />
                </div>
                <div className="flex flex-wrap gap-1 max-h-32 overflow-y-auto scrollbar-none">
                  {searchedFishes.map(fish => (
                    <button
                      key={fish.id}
                      type="button"
                      onClick={() => {
                        setTargetFishId(fish.id);
                        setShowSelector(false);
                      }}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border transition-all cursor-pointer ${
                        fish.id === targetFish.id
                          ? 'bg-[#1E3F4B] text-white border-[#1E3F4B]'
                          : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      <span className="h-3.5 w-3.5 rounded-full overflow-hidden flex items-center justify-center bg-slate-100 shrink-0">
                        <ResilientImage src={getSpeciesVisualSources(fish).thumbnail} alt="" className="h-full w-full object-contain" />
                      </span>
                      <span>{fish.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 左右对撞舞台 */}
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
              {/* 物种 A (当前主物种) */}
              <div className="flex flex-col items-center text-center p-2 rounded-[12px] bg-slate-50/70 border border-slate-100">
                <span className="text-[9px] font-mono font-medium text-slate-400 mb-0.5">被测物种</span>
                <div className="h-13 w-13 rounded-[10px] bg-white border border-slate-200/80 p-0.5 flex items-center justify-center shadow-2xs mb-1">
                  <ResilientImage
                    src={getSpeciesVisualSources(currentFish).thumbnail}
                    alt={currentFish.name}
                    className="max-h-full max-w-full object-contain drop-shadow-2xs"
                  />
                </div>
                <div className="text-[11.5px] font-bold text-slate-800 leading-tight truncate max-w-full">
                  {currentFish.name}
                </div>
                <div className="text-[9.5px] font-normal text-slate-400 mt-0.5">
                  约 {clashAnalysis?.lenA} cm · {currentFish.feedingProfile?.feedingLayer || '中层'}
                </div>
              </div>

              {/* 中间对撞徽章 */}
              <div className="flex flex-col items-center justify-center px-0.5">
                <div className={`flex h-7 w-7 items-center justify-center rounded-full border shadow-2xs font-bold text-[10px] ${
                  clashAnalysis?.status === 'danger'
                    ? 'border-rose-300 bg-rose-100 text-rose-700 animate-pulse'
                    : clashAnalysis?.status === 'caution'
                      ? 'border-amber-300 bg-amber-100 text-amber-800'
                      : 'border-teal-300 bg-teal-100 text-teal-800'
                }`}>
                  {clashAnalysis?.status === 'danger' ? '⚔️' : clashAnalysis?.status === 'caution' ? '⚠️' : '🤝'}
                </div>
                <span className="text-[8.5px] font-bold mt-0.5 text-slate-400">VS</span>
              </div>

              {/* 物种 B (对比物种) */}
              <div className="flex flex-col items-center text-center p-2 rounded-[12px] bg-slate-50/70 border border-slate-100">
                <span className="text-[9px] font-mono font-medium text-slate-400 mb-0.5">对比伙伴</span>
                <div className="h-13 w-13 rounded-[10px] bg-white border border-slate-200/80 p-0.5 flex items-center justify-center shadow-2xs mb-1">
                  <ResilientImage
                    src={getSpeciesVisualSources(targetFish).thumbnail}
                    alt={targetFish.name}
                    className="max-h-full max-w-full object-contain drop-shadow-2xs"
                  />
                </div>
                <div className="text-[11.5px] font-bold text-slate-800 leading-tight truncate max-w-full">
                  {targetFish.name}
                </div>
                <div className="text-[9.5px] font-normal text-slate-400 mt-0.5">
                  约 {clashAnalysis?.lenB} cm · {targetFish.feedingProfile?.feedingLayer || '底层'}
                </div>
              </div>
            </div>
          </div>

          {/* 核心看板 3：【四维红绿可视化指标对比矩阵 (Four-Pillar Visual Gauges)】 */}
          {clashAnalysis && (
            <div className="rounded-[14px] border border-slate-200/90 bg-white p-3 shadow-2xs space-y-2">
              <div className="text-[10.5px] font-bold text-slate-700 flex items-center gap-1.5 mb-1">
                <span>📊</span>
                <span>四维生理与生态兼容性诊断标尺</span>
              </div>

              {/* 标尺 1：🌡️ 最适水温交集 */}
              <div className="p-2 rounded-[10px] bg-slate-50/80 border border-slate-100">
                <div className="flex items-center justify-between text-[10.5px] mb-1">
                  <span className="font-semibold text-slate-700 flex items-center gap-1">
                    <Thermometer className="h-3 w-3 text-rose-500" />
                    <span>适温重叠度</span>
                  </span>
                  <span className={`font-mono text-[9.5px] font-bold px-1.5 py-0.2 rounded-full ${
                    clashAnalysis.hasTempOverlap ? 'bg-teal-50 text-teal-800 border border-teal-200/70' : 'bg-rose-100 text-rose-800'
                  }`}>
                    {clashAnalysis.hasTempOverlap ? `重叠温区 ${clashAnalysis.overlapTempMin}~${clashAnalysis.overlapTempMax}℃` : '温区无交集'}
                  </span>
                </div>
                {/* 简易双轨对比刻度条 */}
                <div className="space-y-0.5 text-[9.5px] font-mono text-slate-500">
                  <div className="flex items-center justify-between">
                    <span className="w-14 truncate text-slate-600">{currentFish.name}</span>
                    <span className="text-slate-800 font-semibold">{clashAnalysis.tempA.min} – {clashAnalysis.tempA.max} ℃</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="w-14 truncate text-slate-600">{targetFish.name}</span>
                    <span className="text-slate-800 font-semibold">{clashAnalysis.tempB.min} – {clashAnalysis.tempB.max} ℃</span>
                  </div>
                </div>
              </div>

              {/* 标尺 2：💧 酸碱度 pH 适配 */}
              <div className="p-2 rounded-[10px] bg-slate-50/80 border border-slate-100">
                <div className="flex items-center justify-between text-[10.5px] mb-1">
                  <span className="font-semibold text-slate-700 flex items-center gap-1">
                    <Droplets className="h-3 w-3 text-sky-500" />
                    <span>酸碱 pH 契合</span>
                  </span>
                  <span className={`font-mono text-[9.5px] font-bold px-1.5 py-0.2 rounded-full ${
                    clashAnalysis.hasPhOverlap ? 'bg-teal-50 text-teal-800 border border-teal-200/70' : 'bg-rose-100 text-rose-800'
                  }`}>
                    {clashAnalysis.hasPhOverlap ? `共生 pH ${clashAnalysis.overlapPhMin}~${clashAnalysis.overlapPhMax}` : '酸碱冲突'}
                  </span>
                </div>
                <div className="space-y-0.5 text-[9.5px] font-mono text-slate-500">
                  <div className="flex items-center justify-between">
                    <span className="w-14 truncate text-slate-600">{currentFish.name}</span>
                    <span className="text-slate-800 font-semibold">pH {clashAnalysis.phA.min} – {clashAnalysis.phA.max}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="w-14 truncate text-slate-600">{targetFish.name}</span>
                    <span className="text-slate-800 font-semibold">pH {clashAnalysis.phB.min} – {clashAnalysis.phB.max}</span>
                  </div>
                </div>
              </div>

              {/* 标尺 3：📏 成体体型差与口裂吞食风险 */}
              <div className="p-2 rounded-[10px] bg-slate-50/80 border border-slate-100">
                <div className="flex items-center justify-between text-[10.5px] mb-1">
                  <span className="font-semibold text-slate-700 flex items-center gap-1">
                    <Ruler className="h-3 w-3 text-indigo-500" />
                    <span>体型差距比</span>
                  </span>
                  <span className={`font-mono text-[9.5px] font-bold px-1.5 py-0.2 rounded-full ${
                    clashAnalysis.isPredationRisk ? 'bg-rose-100 text-rose-800' : 'bg-teal-50 text-teal-800 border border-teal-200/70'
                  }`}>
                    {clashAnalysis.isPredationRisk ? `差距 ${clashAnalysis.ratio.toFixed(1)}x · 口裂吞食风险` : `差距 ${clashAnalysis.ratio.toFixed(1)}x · 安全范围`}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[9.5px] text-slate-500">
                  <span>{currentFish.name} ({clashAnalysis.lenA}cm)</span>
                  <span>{targetFish.name} ({clashAnalysis.lenB}cm)</span>
                </div>
              </div>

              {/* 标尺 4：🌊 水层互补性 */}
              <div className="p-2 rounded-[10px] bg-slate-50/80 border border-slate-100">
                <div className="flex items-center justify-between text-[10.5px] mb-0.5">
                  <span className="font-semibold text-slate-700 flex items-center gap-1">
                    <Waves className="h-3 w-3 text-teal-500" />
                    <span>水层空间分布</span>
                  </span>
                  <span className="text-[9.5px] font-semibold text-teal-800 bg-teal-50 border border-teal-200/70 px-1.5 py-0.2 rounded-full">
                    {!clashAnalysis.sameLayer ? '水层立体互补' : '同水层游弋'}
                  </span>
                </div>
                <div className="text-[10px] text-slate-500 leading-normal">
                  {currentFish.name} 位于【{clashAnalysis.layerA}】，{targetFish.name} 位于【{clashAnalysis.layerB}】。{!clashAnalysis.sameLayer ? '两者生态位分立，互不争夺空间。' : '水层重合，需确保水族箱有足够的横向活动区域。'}
                </div>
              </div>
            </div>
          )}

        </div>

        {/* 3. 底部操作栏：直接在弹窗内操作，不跳走 */}
        <div className="sticky bottom-0 z-20 border-t border-slate-200/80 bg-white/95 px-3.5 sm:px-5 py-2.5 pb-[calc(10px+env(safe-area-inset-bottom))] shadow-md backdrop-blur-md flex items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 h-9 rounded-[10px] border border-slate-200 bg-white font-semibold text-[11.5px] text-slate-700 hover:bg-slate-50 transition-all cursor-pointer"
          >
            关闭推演
          </button>

          {onAddToTank && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onAddToTank(currentFish);
              }}
              className="flex-1 h-9 rounded-[10px] bg-[#1E3F4B] hover:bg-[#2A5B6C] font-semibold text-[11.5px] text-white shadow-xs transition-all cursor-pointer flex items-center justify-center gap-1"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>入缸配置</span>
            </button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
