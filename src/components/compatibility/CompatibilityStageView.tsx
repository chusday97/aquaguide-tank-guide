import { useState } from 'react';
import { ChevronDown, Heart, Plus, Sparkles, X } from 'lucide-react';
import type { Aquarium, Fish } from '../../types';
import type { TankCompatibilityStatus } from '../../services/compatibility/compatibility.service';
import { getSpeciesDisplayImage } from '../../lib/speciesVisual';
import { getCompatibilitySpeciesOverview } from '../../services/compatibility/compatibility-species-overview.service';
import { getCleanSpeciesProfile } from '../../services/aquarium/clean-profile.service';
export type StageAlternativeOption = {
  species: Fish;
  temperatureOverlap: [number, number];
  phOverlap: [number, number];
  /** Screening result, not independently approved pair permission. */
  label: '待核验替代候选';
};

export type StagePairDecision = {
  pairId: string;
  speciesA: Fish;
  speciesB: Fish;
  status: TankCompatibilityStatus;
  primaryReason?: { title?: string; evidence?: string } | null;
};

export type StageEvidenceSource = {
  id: string;
  publisher?: string;
  title?: string;
  url?: string;
};

type RangeResult =
  | { kind: 'overlap'; min: number; max: number }
  | { kind: 'conflict'; gap: number }
  | { kind: 'unknown' };

// Only reviewed species-specific ranges may assert overlap/conflict.
// Missing a third species does not hide an approved conflict between two others.
const computeSharedRange = (species: Fish[], field: 'waterTemperature' | 'phLevel'): RangeResult => {
  if (species.length < 2) return { kind: 'unknown' };
  const key = field === 'waterTemperature' ? 'temperature' : 'ph';
  const ranges = species.map(fish => getCompatibilitySpeciesOverview(fish).reviewedRanges[key]);
  const approved = ranges.filter((range): range is { min: number; max: number } => range !== null);
  if (approved.length >= 2) {
    const maxMin = Math.max(...approved.map(r => r.min));
    const minMax = Math.min(...approved.map(r => r.max));
    if (maxMin > minMax) {
      return { kind: 'conflict', gap: Number((maxMin - minMax).toFixed(2)) };
    }
  }
  if (approved.length !== species.length) return { kind: 'unknown' };
  const min = Math.max(...approved.map(r => r.min));
  const max = Math.min(...approved.map(r => r.max));
  return min <= max
    ? { kind: 'overlap', min, max }
    : { kind: 'conflict', gap: Number((min - max).toFixed(2)) };
};
const inferSwimmingLayer = (fish: Fish): 'top' | 'middle' | 'bottom' => {
  const layerText = `${fish.feedingProfile?.feedingLayer || ''} ${fish.name} ${fish.description || ''}`;
  if (/底层|鼠鱼|清道夫|异型|鳅|虾|螺|底栖/u.test(layerText)) return 'bottom';
  if (/上层|表层|孔雀|斑马|白云金丝|斗鱼|玛丽|月光/u.test(layerText)) return 'top';
  return 'middle';
};

const formatRangeLabel = (range: RangeResult, unit: string, isEn: boolean): string => {
  if (range.kind === 'unknown') return isEn ? 'Not enough data' : '数据待补';
  if (range.kind === 'conflict') return isEn ? 'No overlap' : '无交集';
  if (range.min === range.max) {
    const isNeutralPh = unit === '' && range.min >= 6.5 && range.min <= 7.5;
    if (isNeutralPh) {
      return isEn ? `~${range.min}` : `${range.min} 左右`;
    }
    return isEn ? `${range.min}${unit} (narrow)` : `${range.min}${unit}（偏窄）`;
  }
  const narrowTemp = unit === '°C' && range.max - range.min < 2;
  return `${range.min}–${range.max}${unit}${narrowTemp ? (isEn ? ' (narrow)' : '（偏窄）') : ''}`;
};


/** Identify which fish is causing a narrow/conflicting temperature or aggression issue */
const getFishBadge = (
  fish: Fish,
  allFish: Fish[],
  level: TankCompatibilityStatus,
  tempRange: RangeResult,
  conflictFishIds: Set<string>,
  isEn: boolean,
): { text: string; tone: 'good' | 'warn' | 'bad'; removable?: boolean } => {
  if (level === 'compatible') {
    return { text: isEn ? '✓ Pre-screen' : '✓ 初筛相容', tone: 'good' };
  }
  const reviewed = getCompatibilitySpeciesOverview(fish);
  const r = reviewed.reviewedRanges.temperature;
  if (r && (tempRange.kind === 'conflict' || (tempRange.kind === 'overlap' && tempRange.max - tempRange.min <= 2))) {
    const othersMax = allFish.filter(other => other.id !== fish.id)
      .map(other => getCompatibilitySpeciesOverview(other).reviewedRanges.temperature?.max)
      .filter((max): max is number => typeof max === 'number');
    if (othersMax.length) {
      const avgOtherMax = othersMax.reduce((a, b) => a + b, 0) / othersMax.length;
      if (r.max <= 23 && avgOtherMax >= 25)
        return { text: isEn ? `❄️ Cool ≤${r.max}°C` : `❄️ 喜凉 ≤${r.max}°C`, tone: 'warn', removable: true };
      if (r.min >= 26 && avgOtherMax <= 24)
        return { text: isEn ? `🔥 Warm ≥${r.min}°C` : `🔥 喜暖 ≥${r.min}°C`, tone: 'warn', removable: true };
    }
  }  if (getCleanSpeciesProfile(fish).temperamentKey === 'aggressive' && getCompatibilitySpeciesOverview(fish).temperament.reviewed) {    return { text: isEn ? '⚡ Aggressive' : '⚡ 偏凶爱追', tone: level === 'not_recommended' ? 'bad' : 'warn', removable: true };
  }
  if (conflictFishIds.has(fish.id)) {
    return {
      text: level === 'not_recommended' ? (isEn ? '⛔ Conflict' : '⛔ 有冲突') : (isEn ? '⚡ Caution' : '⚡ 需注意'),
      tone: level === 'not_recommended' ? 'bad' : 'warn',
      removable: true,
    };
  }
  return getCompatibilitySpeciesOverview(fish).temperament.reviewed
    ? { text: isEn ? '✓ Known behavior' : '✓ 已知习性', tone: 'good' }
    : { text: isEn ? 'Behavior unknown' : '习性信息待补', tone: 'warn' };};

export function CompatibilityStageView({
  isEn,
  selectedSpecies,
  level,
  headline,
  summary,
  highlights,
  actionSteps = [],
  alternatives,
  alternativeTarget,
  suggestedRemoval,
  selectedAquarium,
  canAddToTank,
  isAddingToAquarium,
  pairDecisions,
  evidenceSources,
  onAddSpeciesClick,
  onRemoveSpecies,
  onReplaceWithAlternative,
  onPrimaryAddToTank,
  onSaveToWishlist,
  onEditTankSettings,
  onCreateTank,
  onOpenSpeciesDetail,
  quantitiesById,
  onUpdateQuantity,
}: {
  isEn: boolean;
  selectedSpecies: Fish[];
  level: TankCompatibilityStatus;
  headline: string;
  summary: string;
  highlights: Array<{ title: string; detail?: string }>;
  actionSteps?: Array<{ title: string; detail: string }>;
  alternatives: StageAlternativeOption[];
  alternativeTarget: Fish | null;
  suggestedRemoval: Fish | null;
  selectedAquarium: Aquarium | null;
  canAddToTank: boolean;
  isAddingToAquarium: boolean;
  pairDecisions: StagePairDecision[];
  evidenceSources: StageEvidenceSource[];
  onAddSpeciesClick: () => void;
  onRemoveSpecies: (speciesId: string) => void;
  onReplaceWithAlternative: (replacement: Fish) => void;
  onPrimaryAddToTank: () => void;
  onSaveToWishlist: () => void;
  onEditTankSettings?: (panel: 'parameters' | 'size', aquariumId: string) => void;
  onCreateTank?: () => void;
  onOpenSpeciesDetail?: (fish: Fish) => void;
  quantitiesById?: Record<string, number>;
  onUpdateQuantity?: (speciesId: string, nextQty: number) => void;
}) {
  const [activeEdgeKey, setActiveEdgeKey] = useState<string | null>(null);
  const tempRange = computeSharedRange(selectedSpecies, 'waterTemperature');
  const phRange = computeSharedRange(selectedSpecies, 'phLevel');

  const conflictFishIds = new Set<string>();
  for (const p of pairDecisions) {
    if (p.status === 'not_recommended' || p.status === 'caution') {
      conflictFishIds.add(p.speciesA.id);
      conflictFishIds.add(p.speciesB.id);
    }
  }

  // Existing livestock is the fixed baseline; only prospective fish may
  // be removed from a comparison, never a resident already in the tank.
  const residentIds = new Set((selectedAquarium?.fishes || []).map(f => f.fishId));
  const editableCandidates = selectedSpecies.filter(f => !residentIds.has(f.id));
  const outlierFish = editableCandidates.find(f => {
    const b = getFishBadge(f, selectedSpecies, level, tempRange, conflictFishIds, isEn);
    return b.removable;
  }) || (suggestedRemoval && !residentIds.has(suggestedRemoval.id) ? suggestedRemoval : null);
  const tankBg =
    level === 'compatible'
      ? 'linear-gradient(180deg, #E6F4F7 0%, #CEE8EE 55%, #B8DCE3 100%)'
      : level === 'not_recommended'
        ? 'linear-gradient(180deg, #FDF2F4 0%, #F5ECEF 55%, #E7E5EA 100%)'
        : 'linear-gradient(180deg, #FBF6E9 0%, #EEF4F5 55%, #DCE9EC 100%)';

  // Compute spacious non-overlapping triangle / pair / diamond geometry inside the tank
  // so fish nodes and midpoint relationship pills NEVER collide
  const positionedFish = selectedSpecies.map((fish, index) => {
    const layer = inferSwimmingLayer(fish);
    const badge = getFishBadge(fish, selectedSpecies, level, tempRange, conflictFishIds, isEn);

    let leftPct = 50;
    let topPct = 50;

    if (selectedSpecies.length === 1) {
      leftPct = 50;
      topPct = layer === 'top' ? 28 : layer === 'bottom' ? 74 : 50;
    } else if (selectedSpecies.length === 2) {
      leftPct = index === 0 ? 22 : 78;
      const otherLayer = inferSwimmingLayer(selectedSpecies[index === 0 ? 1 : 0]);
      if (layer === otherLayer) {
        topPct = layer === 'top' ? 32 : layer === 'bottom' ? 72 : 52;
      } else {
        topPct = layer === 'top' ? 24 : layer === 'bottom' ? 76 : 56;
      }
    } else if (selectedSpecies.length === 3) {
      // Wide triangle (top 20% vs bottom 78%) leaves huge open water in the center for pills
      const topFish = selectedSpecies.filter(f => inferSwimmingLayer(f) === 'top');
      if (topFish.length === 2) {
        // Inverted triangle: 2 top fish at (20%, 22%) and (80%, 22%), 1 lower fish at (50%, 78%)
        if (layer === 'top') {
          const topIdx = topFish.findIndex(f => f.id === fish.id);
          leftPct = topIdx === 0 ? 20 : 80;
          topPct = 22;
        } else {
          leftPct = 50;
          topPct = 78;
        }
      } else {
        // Upright triangle: 1 top fish at (50%, 20%), 2 bottom fish at (20%, 78%) and (80%, 78%)
        const slots: Array<[number, number]> = [[50, 20], [20, 78], [80, 78]];
        [leftPct, topPct] = slots[index] || [50, 50];
      }
    } else {
      // 4 fish: clean 4-corner layout
      const slots: Array<[number, number]> = [[20, 22], [80, 22], [20, 78], [80, 78]];
      [leftPct, topPct] = slots[index] || [50, 50];
    }

    return { fish, leftPct, topPct, index, badge };
  });

  // Direction C: Pairwise relationship edges rendered directly inside the Water-Layer Eco Tank
  type RelationshipEdge = {
    key: string;
    a: (typeof positionedFish)[number];
    b: (typeof positionedFish)[number];
    tone: 'good' | 'warn' | 'bad';
    label: string;
    detail: string;
    midX: number;
    midY: number;
  };

  const relationshipEdges: RelationshipEdge[] = [];
  for (let i = 0; i < positionedFish.length; i += 1) {
    for (let j = i + 1; j < positionedFish.length; j += 1) {
      const a = positionedFish[i];
      const b = positionedFish[j];
      const pairKey = [a.fish.id, b.fish.id].sort().join('__');
      const decision = pairDecisions.find(
        p => (p.speciesA.id === a.fish.id && p.speciesB.id === b.fish.id)
          || (p.speciesA.id === b.fish.id && p.speciesB.id === a.fish.id),
      );
      const pairTemp = computeSharedRange([a.fish, b.fish], 'waterTemperature');
      const pairPh = computeSharedRange([a.fish, b.fish], 'phLevel');
      const reasonTitle = decision?.primaryReason?.title || '';

      // Realistic home-aquarium tolerance thresholds across all species
      const tempHardConflict = pairTemp.kind === 'conflict' && pairTemp.gap > 2;
      const tempSoftTight =
        (pairTemp.kind === 'conflict' && pairTemp.gap <= 2) ||
        (pairTemp.kind === 'overlap' && pairTemp.max - pairTemp.min < 2);
      const phHardConflict = pairPh.kind === 'conflict' && pairPh.gap > 0.8;
      const phNeutralTouch =
        pairPh.kind === 'overlap' && pairPh.min >= 6.5 && pairPh.max <= 7.5;
      const phSoftTight =
        (pairPh.kind === 'conflict' && pairPh.gap <= 0.8) ||
        (pairPh.kind === 'overlap' && pairPh.max - pairPh.min <= 0.3 && !phNeutralTouch);

      let tone: 'good' | 'warn' | 'bad' = 'good';
      let label = isEn ? 'No clear conflict in screening' : '初筛无冲突';
      let detail = (() => {
        const parts: string[] = [];
        if (pairTemp.kind === 'overlap') {
          parts.push(`水温 ${pairTemp.min}–${pairTemp.max}°C`);
        }
        if (pairPh.kind === 'overlap') {
          const phText = pairPh.min === pairPh.max
            ? (phNeutralTouch ? `中性 ${pairPh.min} 左右` : `${pairPh.min}`)
            : `${pairPh.min}–${pairPh.max}`;
          parts.push(`pH ${phText}`);
        }
        return parts.length > 0
          ? `${a.fish.name} × ${b.fish.name}：基础条件暂未发现明确冲突（共同参考 ${parts.join(' · ')}）；仍需核对实际鱼缸、数量与行为风险。`
          : `${a.fish.name} × ${b.fish.name}：初步未见明确冲突，资料不足时不能视为入缸许可。`;
      })();

      if (tempHardConflict) {
        tone = 'bad';
        label = isEn ? 'Temp clash' : '温差大';
        detail = isEn
          ? `${a.fish.name} and ${b.fish.name}: temperature ranges differ by ${pairTemp.gap}°C; keep in separate tanks.`
          : `${a.fish.name}与${b.fish.name}适宜水温相差 ${pairTemp.gap}°C，建议分缸饲养。`;
      } else if (phHardConflict) {
        tone = 'bad';
        label = isEn ? 'pH clash' : 'pH 冲突';
        detail = isEn
          ? `${a.fish.name} and ${b.fish.name}: pH ranges differ by ${pairPh.gap}; avoid keeping long term together.`
          : `${a.fish.name}与${b.fish.name}适宜 pH 相差 ${pairPh.gap}，不建议长期同缸混养。`;
      } else if (a.fish.category === '龟类' || b.fish.category === '龟类') {
        const bothTurtles = a.fish.category === '龟类' && b.fish.category === '龟类';
        if (bothTurtles) {
          tone = 'warn';
          label = isEn ? 'Watch biting' : '防互相咬尾';
          detail = isEn
            ? `${a.fish.name} × ${b.fish.name}: Turtles can bite tails or limbs if space or basking area is tight.`
            : `${a.fish.name} × ${b.fish.name}：多只龟同养需保证充足水体与晒背位，留意抢食或互相咬尾。`;
        } else {
          tone = 'bad';
          label = isEn ? 'Turtle risk' : '龟鱼勿混';
          detail = isEn
            ? `${a.fish.name} × ${b.fish.name}: Aquatic turtles need a basking dock, produce heavy waste, and may bite or eat fish/shrimp. Keep turtles separately.`
            : `${a.fish.name} × ${b.fish.name}：龟类需要晒背台且会咬伤或吞食鱼虾、排泄负荷也远高于观赏鱼，不建议与观赏鱼同缸混养。`;
        }
      } else if (decision?.status === 'not_recommended') {
        tone = 'bad';
        label = /咬|吃|吞|攻击|追|凶/u.test(reasonTitle)
          ? (isEn ? 'Aggression' : '防追咬')
          : (isEn ? 'Conflict' : '有冲突');
        detail = decision?.primaryReason?.evidence || decision?.primaryReason?.title || detail;
      } else if (tempSoftTight) {
        tone = 'warn';
        label = isEn ? 'Check temp' : '留意水温';
        detail = pairTemp.kind === 'overlap'
          ? `${a.fish.name} × ${b.fish.name}：共同适温较窄（${pairTemp.min}–${pairTemp.max}°C），先确认能否长期维持稳定；达不到时应换鱼或分缸。`
          : `${a.fish.name} × ${b.fish.name}：适宜水温相差约 ${pairTemp.gap}°C，不要为了合缸而骤然或强行折中调温。`;
      } else if (phSoftTight) {
        tone = 'warn';
        label = isEn ? 'Check pH' : '留意 pH';
        detail = pairPh.kind === 'overlap'
          ? `${a.fish.name} × ${b.fish.name}：共同 pH 区间很窄（${pairPh.min === pairPh.max ? pairPh.min : `${pairPh.min}–${pairPh.max}`}），必须确认长期稳定，不宜骤然调水。`
          : `${a.fish.name} × ${b.fish.name}：适宜 pH 相差约 ${pairPh.gap}，不能直接认定两种鱼可以长期同缸。`;
      } else if (
        decision?.status === 'caution' &&
        /咬|追|领地|鳍|吃|吞|凶|攻|空间|水温|pH/u.test(reasonTitle)
      ) {
        tone = 'warn';
        label = /咬|追|领地|鳍/u.test(reasonTitle)
          ? (isEn ? 'May chase' : '防追逐')
          : (isEn ? 'Caution' : '需留意');
        detail = decision?.primaryReason?.evidence || decision?.primaryReason?.title || detail;
      } else if (pairTemp.kind === 'unknown' && pairPh.kind === 'unknown') {
        tone = 'warn';
        label = isEn ? 'More information needed' : '信息待补';
        detail = isEn
          ? `${a.fish.name} × ${b.fish.name}: insufficient reliable water ranges for a comparison.`
          : `${a.fish.name} × ${b.fish.name}：缺少双方可靠的水温和 pH 数据，暂时无法判断是否适合一起养。`;
      }

      relationshipEdges.push({
        key: pairKey,
        a,
        b,
        tone,
        label,
        detail,
        midX: (a.leftPct + b.leftPct) / 2,
        midY: (a.topPct + b.topPct) / 2,
      });
    }
  }

  const issueEdgeCount = relationshipEdges.filter(e => e.tone !== 'good').length;
  const activeEdge = relationshipEdges.find(e => e.key === activeEdgeKey) || null;

  const statusPill =
    level === 'compatible' && issueEdgeCount === 0
      ? { dot: '🟢', text: isEn ? 'No clear conflict in initial screening' : '基础初筛未见明确冲突', color: '#065F46' }
      : level === 'not_recommended'
        ? {
            dot: '🔴',
            text: issueEdgeCount > 0
              ? (isEn ? `${issueEdgeCount} Conflict Link${issueEdgeCount > 1 ? 's' : ''}` : `发现 ${issueEdgeCount} 条冲突连线 · 不建议同缸`)
              : (isEn ? 'Conflict Detected' : '存在明显冲突 · 不建议同缸'),
            color: '#BE123C',
          }
        : {
            dot: '🟡',
            text: issueEdgeCount > 0
              ? (isEn ? `${issueEdgeCount} Caution Link${issueEdgeCount > 1 ? 's' : ''}` : `发现 ${issueEdgeCount} 条需留意连线`)
              : (isEn ? 'Needs Attention' : '可尝试 · 需留意条件'),
            color: '#92400E',
          };

  const tempSummary = formatRangeLabel(tempRange, '°C', isEn);
  const phSummary = formatRangeLabel(phRange, '', isEn);

  return (
    <section
      data-ui-block="compatibility-simple-result"
      className="w-full max-w-full min-w-0 overflow-hidden rounded-[24px] sm:rounded-[28px] bg-[#FAF9F6] shadow-[0_12px_36px_rgba(30,63,75,0.08)]"
    >
      {/* Direct plain-language notice whenever a turtle is in the compatibility selection */}
      {selectedSpecies.some((f) => f.category === '龟类') && (
        <div
          role="note"
          className="border-b border-amber-200/80 bg-amber-50/95 px-4 py-3 text-[12.5px] leading-relaxed text-amber-950"
        >
          <strong className="font-bold">
            {isEn ? 'Turtles are not recommended with aquarium fish: ' : '龟类不建议与观赏鱼混养：'}
          </strong>
          {isEn
            ? 'Aquatic turtles require a dry basking dock and produce heavy waste, and may bite or eat fish, shrimp, or snails. Keep them in a dedicated setup.'
            : '龟类需要晒背台且会咬伤或吞食鱼虾、排泄负荷大，不适合普通深水鱼缸，建议单独饲养。'}
        </div>
      )}

      {/* ─── Top Half: Direction A (Water-Layer Eco Tank) + Direction C (Relationship Graph) ─── */}
      <div
        className="relative h-[290px] sm:h-[310px] w-full overflow-hidden p-3.5 sm:p-4 flex flex-col justify-between"
        style={{ background: tankBg }}
      >
        {/* Overlay Header Row */}
        <div className="relative z-20 flex items-center justify-between gap-2 min-w-0">
          <span
            className="inline-flex items-center gap-1.5 rounded-full bg-white/92 px-3 py-1 font-extrabold shadow-xs backdrop-blur-xs truncate max-w-[75%]"
            style={{ color: statusPill.color, fontSize: '12px', lineHeight: '1.3' }}
          >
            <span aria-hidden="true">{statusPill.dot}</span>
            <span className="truncate">{statusPill.text}</span>
          </span>
          {selectedSpecies.length < 4 && (
            <button
              type="button"
              onClick={onAddSpeciesClick}
              style={{ fontSize: '12px', lineHeight: '1.3' }}
              className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/92 px-3 py-1 font-bold text-[#1E3F4B] shadow-xs backdrop-blur-xs transition-all hover:bg-white active:scale-95 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{isEn ? 'Add' : '加鱼'}</span>
            </button>
          )}
        </div>

        {/* Subtle Water Layer Guides */}
        <div className="pointer-events-none absolute inset-x-4 top-[37%] border-t border-dashed border-[#1E3F4B]/10">
          <span className="text-[10px] font-semibold text-[#1E3F4B]/35">{isEn ? 'Top' : '上层'}</span>
        </div>
        <div className="pointer-events-none absolute inset-x-4 top-[67%] border-t border-dashed border-[#1E3F4B]/10">
          <span className="text-[10px] font-semibold text-[#1E3F4B]/35">{isEn ? 'Mid' : '中层'}</span>
        </div>
        <div className="pointer-events-none absolute left-4 bottom-2">
          <span className="text-[10px] font-semibold text-[#1E3F4B]/35">{isEn ? 'Bottom' : '底层'}</span>
        </div>

        {/* Swimming Species + Direction C Relationship Graph Lines */}
        <div className="relative flex-1 w-full">
          {/* SVG Pairwise Relationship Lines */}
          {relationshipEdges.length > 0 && (
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full z-0"
              aria-hidden="true"
            >
              {relationshipEdges.map(edge => {
                const isSelected = activeEdgeKey === edge.key;
                const stroke = edge.tone === 'bad'
                  ? '#E11D48'
                  : edge.tone === 'warn'
                    ? '#D97706'
                    : '#10B981';
                return (
                  <line
                    key={edge.key}
                    x1={edge.a.leftPct}
                    y1={edge.a.topPct}
                    x2={edge.b.leftPct}
                    y2={edge.b.topPct}
                    stroke={stroke}
                    strokeWidth={isSelected ? '3' : edge.tone === 'good' ? '2' : '2.2'}
                    strokeOpacity={isSelected ? 0.95 : edge.tone === 'good' ? 0.5 : 0.8}
                    strokeDasharray={edge.tone === 'good' ? undefined : '5 4'}
                    vectorEffect="non-scaling-stroke"
                  />
                );
              })}
            </svg>
          )}

          {/* Compact Interactive Midpoint Relationship Pills (strictly locked 11px so never oversized!) */}
          {relationshipEdges.map(edge => {
            if (selectedSpecies.length >= 4 && edge.tone === 'good' && activeEdgeKey !== edge.key) {
              return null;
            }
            const isSelected = activeEdgeKey === edge.key;
            return (
              <button
                key={`pill-${edge.key}`}
                type="button"
                onClick={() => setActiveEdgeKey(prev => (prev === edge.key ? null : edge.key))}
                style={{
                  left: `${edge.midX}%`,
                  top: `${edge.midY}%`,
                  fontSize: '11px',
                  lineHeight: '1.15',
                  padding: '3px 8px',
                }}
                className={`absolute z-10 -translate-x-1/2 -translate-y-1/2 rounded-full font-bold shadow-xs backdrop-blur-xs transition-transform hover:scale-105 active:scale-95 cursor-pointer whitespace-nowrap ${
                  edge.tone === 'bad'
                    ? 'bg-rose-100/95 text-rose-800 ring-1 ring-rose-300/70'
                    : edge.tone === 'warn'
                      ? 'bg-amber-100/95 text-amber-900 ring-1 ring-amber-300/70'
                      : 'bg-emerald-50/95 text-emerald-800 ring-1 ring-emerald-200/70'
                } ${isSelected ? 'ring-2 ring-[#1E3F4B] scale-105' : ''}`}
                title={`${edge.a.fish.name} × ${edge.b.fish.name}`}
              >
                {edge.label}
              </button>
            );
          })}

          {/* Clean Fish Nodes (no redundant '温和' spam; compact warning tag only when needed) */}
          {positionedFish.map(({ fish, leftPct, topPct, index, badge }) => (
            <div
              key={fish.id}
              className="absolute z-10 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
              style={{ left: `${leftPct}%`, top: `${topPct}%` }}
            >
              {/* Only show warning/bad badge if this fish has a real issue */}
              {badge.tone !== 'good' && (
                <span
                  style={{ fontSize: '10px', lineHeight: '1.15', padding: '2px 7px' }}
                  className={
                    badge.tone === 'bad'
                      ? 'mb-0.5 rounded-full bg-rose-100/95 font-extrabold text-rose-800 shadow-2xs whitespace-nowrap'
                      : 'mb-0.5 rounded-full bg-amber-100/95 font-extrabold text-amber-900 shadow-2xs whitespace-nowrap'
                  }
                >
                  {badge.text}
                </span>
              )}

              <div className="relative flex flex-col items-center">
                {selectedSpecies.length > 1 && !residentIds.has(fish.id) && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveEdgeKey(null);
                      onRemoveSpecies(fish.id);
                    }}
                    aria-label={isEn ? `Remove ${fish.name}` : `移除 ${fish.name}`}
                    className="absolute -top-1 -right-2 z-20 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-white/95 text-slate-400 shadow-xs transition-colors hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onOpenSpeciesDetail?.(fish)}
                  className="flex flex-col items-center cursor-pointer group"
                  title={fish.name}
                >
                  <img
                    src={getSpeciesDisplayImage(fish)}
                    alt={fish.name}
                    className={`h-11 w-15 sm:h-13 sm:w-18 object-contain drop-shadow-[0_4px_10px_rgba(30,63,75,0.18)] transition-transform group-hover:scale-110 ${index % 2 === 0 ? 'aqua-stage-swim-a' : 'aqua-stage-swim-b'}`}
                    referrerPolicy="no-referrer"
                  />
                  <span
                    style={{ fontSize: '11.5px', lineHeight: '1.2', padding: '2px 8px' }}
                    className="mt-0.5 rounded-full bg-white/92 font-extrabold text-[#1E3F4B] shadow-2xs whitespace-nowrap"
                  >
                    {fish.name}
                  </span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Pair Detail Bar (appears when tapping any relationship line pill) */}
      {activeEdge && (
        <div
          className={`flex items-center justify-between gap-2 px-5 py-2.5 text-[12.5px] font-semibold ${
            activeEdge.tone === 'bad'
              ? 'bg-rose-50 text-rose-900'
              : activeEdge.tone === 'warn'
                ? 'bg-amber-50 text-amber-950'
                : 'bg-emerald-50 text-emerald-900'
          }`}
        >
          <span>{activeEdge.detail}</span>
          <button
            type="button"
            onClick={() => setActiveEdgeKey(null)}
            aria-label={isEn ? 'Close pair note' : '关闭连线说明'}
            className="shrink-0 rounded-full p-1 opacity-60 hover:opacity-100 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* ─── Bottom Half: Ultra-Clean Verdict + 1-Click Action + Expandable Details ─── */}
      <div className="p-5 sm:p-6 space-y-4">
        <div className="space-y-1.5">
          <h2 className="text-[20px] sm:text-[22px] font-black tracking-tight text-[#1E3F4B]">
            {headline}
          </h2>
          <p className="text-[13.5px] leading-relaxed text-slate-600">
            {summary}
          </p>
          {phRange.kind === 'overlap' && phRange.min === phRange.max && (phRange.min < 6.5 || phRange.min > 7.5) && (
            <p data-ui-block="compatibility-ph-boundary-warning" className="text-[12px] font-bold leading-5 text-amber-800">
              {isEn ? `pH ${phRange.min} is only a boundary point, not a stable shared range.` : `共同 pH 仅 ${phRange.min} 一个交点，非中性区间需特别留意水质稳定。`}
            </p>
          )}
        </div>

        {/* ─── Always-Visible Species Parameter List (No Folding!) ─── */}
        <div data-ui-block="compatibility-species-specs" className="rounded-2xl bg-white px-4 py-1 shadow-[0_2px_10px_rgba(30,63,75,0.04)]">
          <div className="flex flex-wrap items-center justify-between gap-2 py-2.5 border-b border-slate-100">
            <span className="text-[13px] font-extrabold text-slate-400">
              {isEn ? 'Species Specs' : '已选物种参数'}
            </span>
            <span data-ui-block="compatibility-shared-water" className="text-[13px] font-bold text-[#1E3F4B]">
              {isEn ? `Reviewed overlap ${tempSummary} · pH ${phSummary}` : `已审共同范围 ${tempSummary} · pH ${phSummary}`}            </span>
          </div>
          <div className="divide-y divide-slate-100">
            {selectedSpecies.map(fish => {
              const qty = Math.max(1, quantitiesById?.[fish.id] ?? 1);
              const overview = getCompatibilitySpeciesOverview(fish);
              const layer = inferSwimmingLayer(fish);              const layerLabel = layer === 'top'
                ? (isEn ? 'Top' : '上层')
                : layer === 'bottom'
                  ? (isEn ? 'Bottom' : '底层')
                  : (isEn ? 'Mid' : '中层');
              return (
                <div key={fish.id} className="flex items-center justify-between gap-3 py-3">
                  <button
                    type="button"
                    onClick={() => onOpenSpeciesDetail?.(fish)}
                    className="flex items-center gap-3 min-w-0 text-left cursor-pointer group"
                  >
                    <img
                      src={getSpeciesDisplayImage(fish)}
                      alt={fish.name}
                      className="h-9 w-12 shrink-0 object-contain transition-transform group-hover:scale-105"
                      referrerPolicy="no-referrer"
                    />
                    <div className="min-w-0">
                      <div className="text-[15px] font-bold text-[#1A2B32] truncate group-hover:text-[#1E3F4B]">
                        {fish.name}
                      </div>
                      <div data-reviewed-temp={String(overview.temperature.reviewed)} data-reviewed-ph={String(overview.ph.reviewed)} className="text-[13px] text-slate-500 mt-0.5 truncate">
                        {(() => {
                          const clean = getCleanSpeciesProfile(fish, isEn);
                          const tempLabel = overview.temperature.reviewed
                            ? overview.temperature.value
                            : (clean.hasTemp ? `${clean.tempText}${isEn ? ' (ref)' : '(参考)'}` : (isEn ? 'Temp —' : '水温待补'));
                          const phLabel = overview.ph.reviewed
                            ? `pH ${overview.ph.value}`
                            : (clean.phText ? `${clean.phText}${isEn ? ' (ref)' : '(参考)'}` : (isEn ? 'pH —' : 'pH 待补'));
                          const behavLabel = overview.temperament.reviewed
                            ? overview.temperament.value
                            : (overview.temperament.value !== '待核验' ? `${overview.temperament.value}${isEn ? ' (ref)' : '(参考)'}` : (isEn ? 'Behavior —' : '习性待补'));
                          return `${tempLabel} · ${phLabel} · ${layerLabel} · ${behavLabel}`;
                        })()}
                      </div>                    </div>
                  </button>
                  {onUpdateQuantity && (
                    <div className="inline-flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        aria-label={isEn ? `Decrease ${fish.name} quantity` : `减少${fish.name}数量`}
                        onClick={() => onUpdateQuantity(fish.id, Math.max(1, qty - 1))}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-[15px] font-bold text-[#1E3F4B] hover:bg-slate-200 cursor-pointer"
                      >
                        −
                      </button>
                      <span className="min-w-5 text-center text-[14px] font-extrabold text-[#1E3F4B]">
                        {qty}
                      </span>
                      <button
                        type="button"
                        aria-label={isEn ? `Increase ${fish.name} quantity` : `增加${fish.name}数量`}
                        onClick={() => onUpdateQuantity(fish.id, qty + 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-[15px] font-bold text-[#1E3F4B] hover:bg-slate-200 cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* One-Click Peaceful Replacement Strip (when caution / not_recommended) */}
        {(level === 'caution' || level === 'not_recommended') && alternatives.length > 0 && (
          <div className="space-y-2 pt-0.5">
            <div className="flex items-center gap-1.5 text-[12px] font-bold text-slate-500">
              <Sparkles className="h-3.5 w-3.5 text-[#1E3F4B]" />
              <span>
                {alternativeTarget
                  ? (isEn ? `Options to replace ${alternativeTarget.name} (compare again):` : `可以尝试替换「${alternativeTarget.name}」的鱼（替换后重新比较）：`)
                  : (isEn ? 'Other fish to compare:' : '其他可以比较的鱼（替换后重新判断）：')}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {alternatives.slice(0, 3).map(opt => (
                <div key={opt.species.id} data-species-id={opt.species.id} className="inline-flex items-center gap-1 rounded-full bg-white pr-2 shadow-[0_2px_10px_rgba(30,63,75,0.06)]">
                <button
                  type="button"
                  data-action-id="compatibility.replace-with-alternative"
                  onClick={() => onReplaceWithAlternative(opt.species)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[12px] font-bold text-[#1E3F4B] shadow-[0_2px_10px_rgba(30,63,75,0.06)] transition-all hover:bg-[#EFF6F8] active:scale-95 cursor-pointer"
                >
                  <img
                    src={getSpeciesDisplayImage(opt.species)}
                    alt={opt.species.name}
                    className="h-5 w-5 object-contain"
                    referrerPolicy="no-referrer"
                  />
                  <span>{opt.species.name}</span>
                  <span className="text-[10.5px] font-bold text-slate-600">⚪ {isEn ? 'Review' : opt.label}</span>
                </button>
                <a
                  data-action-id="compatibility.open-alternative-species"
                  href={`/encyclopedia?species=${encodeURIComponent(opt.species.id)}`}
                  aria-label={isEn ? `View ${opt.species.name} details` : `查看${opt.species.name}详情`}
                  className="shrink-0 border-l border-slate-200 px-2 py-1 text-[11px] font-bold text-[#1E3F4B] underline-offset-2 hover:underline"
                >
                  {isEn ? 'Details' : '详情'}
                </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Single Primary CTA + Compact Save Heart */}
        <div className="flex items-center gap-2.5 pt-1">
          {level === 'compatible' && selectedAquarium && canAddToTank ? (
            <button
              type="button"
              disabled={isAddingToAquarium}
              onClick={onPrimaryAddToTank}
              className="flex-1 min-h-11 rounded-full bg-[#1E3F4B] px-6 text-[13.5px] font-extrabold text-white shadow-[0_6px_20px_rgba(30,63,75,0.22)] transition-all hover:bg-[#2A5B6C] active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              {isAddingToAquarium ? (isEn ? 'Adding…' : '正在加入…') : (isEn ? 'Add to My Tank' : '加入我的鱼缸')}
            </button>
          ) : level !== 'compatible' && outlierFish && selectedSpecies.length > 2 ? (
            <button
              type="button"
              data-action-id="compatibility.remove-major-conflict"
              onClick={() => onRemoveSpecies(outlierFish.id)}
              className="flex-1 min-h-11 rounded-full bg-[#1E3F4B] px-6 text-[13.5px] font-extrabold text-white shadow-[0_6px_20px_rgba(30,63,75,0.22)] transition-all hover:bg-[#2A5B6C] active:scale-95 cursor-pointer"
            >
              {isEn ? `Remove ${outlierFish.name} & Recheck` : `一键移除「${outlierFish.name}」重测`}
            </button>
          ) : (
            <button
              type="button"
              data-action-id="compatibility.adjust-selection"
              onClick={onAddSpeciesClick}
              className="flex-1 min-h-11 rounded-full bg-[#1E3F4B] px-6 text-[13.5px] font-extrabold text-white shadow-[0_6px_20px_rgba(30,63,75,0.22)] transition-all hover:bg-[#2A5B6C] active:scale-95 cursor-pointer"
            >
              {isEn ? 'Adjust Fish Selection' : '继续选鱼对比'}
            </button>
          )}

          <button
            type="button"
            data-action-id="compatibility.save-candidate"
            onClick={onSaveToWishlist}
            aria-label={isEn ? 'Save combo' : '收藏组合'}
            title={isEn ? 'Save combo' : '收藏组合'}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-slate-600 shadow-xs transition-colors hover:bg-[#EFF6F8] hover:text-[#1E3F4B] cursor-pointer"
          >
            <Heart className="h-4 w-4" />
          </button>
        </div>

        {/* Collapsible Footer: Secondary Action Steps, Tank Settings & References */}
        <details data-ui-block="compatibility-details" className="group pt-1">
          <summary className="flex cursor-pointer list-none items-center justify-center gap-1.5 py-1.5 text-[12.5px] font-semibold text-slate-400 transition-colors hover:text-[#1E3F4B] marker:hidden">
            <span>
              {isEn ? 'Care steps, tank settings & references' : '展开入缸步骤、鱼缸设置与参考资料'}
            </span>
            <ChevronDown className="h-3.5 w-3.5 transition-transform group-open:rotate-180" />
          </summary>

          <div className="mt-3 space-y-4 rounded-2xl bg-white p-4 text-[12.5px] text-slate-600 shadow-[0_2px_12px_rgba(30,63,75,0.04)]">
            <p className="text-[11.5px] leading-5 text-slate-500">{isEn ? 'Catalog ranges are for initial comparison only. Actual tank conditions and reliable risk rules determine whether fish may be added.' : '图鉴范围只供初步比较，真正入缸还要看鱼缸实际条件和可靠的风险依据。'}</p>
            {/* Concrete Action Steps */}
            {actionSteps.length > 0 && (
              <div className="space-y-2">
                <div className="font-extrabold text-[#1E3F4B]">
                  💡 {level === 'compatible' ? (isEn ? 'Setup tips' : '入缸照着做') : (isEn ? 'How to handle' : '具体怎么做')}
                </div>
                <ol className="space-y-2">
                  {actionSteps.slice(0, 3).map((step, idx) => (
                    <li key={`${step.title}-${idx}`} className="flex items-start gap-2 leading-relaxed">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EFF6F8] text-[11px] font-extrabold text-[#1E3F4B]">
                        {idx + 1}
                      </span>
                      <div>
                        <span className="font-bold text-slate-900">{step.title}：</span>
                        <span>{step.detail}</span>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {/* Key Risk / Advisory Highlights */}
            {highlights.length > 0 && (
              <div className="space-y-1.5">
                <div className="font-bold text-slate-700">{isEn ? 'Key notes' : '核心提醒'}</div>
                {highlights.slice(0, 3).map((h, i) => (
                  <div key={`${h.title}-${i}`} className="rounded-xl bg-[#FAF9F6] px-3 py-2 text-[12px] leading-relaxed">
                    <span className="font-bold text-slate-800">{h.title}</span>
                    {h.detail && <span className="ml-1.5 text-slate-500">{h.detail}</span>}
                  </div>
                ))}
              </div>
            )}

            {/* Tank Settings Shortcuts */}
            {(selectedAquarium && onEditTankSettings) || (!selectedAquarium && onCreateTank) ? (
              <div className="flex flex-wrap gap-2">
                {selectedAquarium && onEditTankSettings ? (
                  <>
                    <button
                      type="button"
                      onClick={() => onEditTankSettings('parameters', selectedAquarium.id)}
                      className="rounded-full bg-[#EFF6F8] px-3.5 py-1.5 text-[11.5px] font-bold text-[#1E3F4B] hover:bg-[#E1EEF2] cursor-pointer"
                    >
                      {isEn ? 'Edit Water Params' : '编辑鱼缸水温/pH'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onEditTankSettings('size', selectedAquarium.id)}
                      className="rounded-full bg-[#EFF6F8] px-3.5 py-1.5 text-[11.5px] font-bold text-[#1E3F4B] hover:bg-[#E1EEF2] cursor-pointer"
                    >
                      {isEn ? 'Edit Tank Size' : '编辑鱼缸尺寸'}
                    </button>
                  </>
                ) : onCreateTank ? (
                  <button
                    type="button"
                    onClick={onCreateTank}
                    className="rounded-full bg-[#EFF6F8] px-3.5 py-1.5 text-[11.5px] font-bold text-[#1E3F4B] hover:bg-[#E1EEF2] cursor-pointer"
                  >
                    {isEn ? 'Create My Tank Profile' : '建立我的鱼缸档案'}
                  </button>
                ) : null}
              </div>
            ) : null}

            {/* Evidence Links */}
            {evidenceSources.length > 0 && (
              <div className="space-y-1 text-[11px] text-slate-400">
                <div className="font-bold text-slate-600">{isEn ? 'References' : '参考来源'}</div>
                <ul className="space-y-1">
                  {evidenceSources.map(src => (
                    <li key={src.id}>
                      {src.publisher ? `${src.publisher} · ` : ''}
                      {typeof src.url === 'string' && src.url.startsWith('https://') ? (
                        <a href={src.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-[#1E3F4B]">
                          {src.title || src.url}
                        </a>
                      ) : (src.title || src.id)}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </details>
      </div>
    </section>
  );
}
