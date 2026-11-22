import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { Camera, Compass, List, RefreshCw, Sparkles } from 'lucide-react';
import type { Fish } from '../../types';
import { ResilientImage } from '../common/ResilientImage';
import { getSpeciesImageClass, getSpeciesVisualSources } from '../../lib/speciesVisual';
import { fishData } from '../../data/fishData';
import { deriveSpeciesGroups, findGroupForSpecies, getVariantLabel } from '../../lib/speciesGrouping';

type Props = {
  species: Fish[];
  isEn?: boolean;
  getDisplayName: (fish: Fish) => string;
  onSelect: (fish: Fish) => void;
  onBrowseList: () => void;
  onRefreshDiscoveries?: () => void;
  onRestartDiscoveries?: () => void;
  discoveryBatch?: { size: number; seenCount: number; complete: boolean; index: number };
  selectedFishId?: string;
  isDetailOpen?: boolean;
};

const creaturePositions = [
  { left: '10%', top: '31%', width: '23%', delay: '-.5s' },
  { left: '40%', top: '16%', width: '18%', delay: '-1.8s' },
  { left: '69%', top: '39%', width: '20%', delay: '-3.1s' },
  { left: '27%', top: '58%', width: '15%', delay: '-2.5s' },
  { left: '57%', top: '60%', width: '14%', delay: '-.9s' },
  { left: '78%', top: '19%', width: '13%', delay: '-4s' },
] as const;

export function SpeciesSceneAtlas({ species, isEn = false, getDisplayName, onSelect, onBrowseList, onRefreshDiscoveries, onRestartDiscoveries, discoveryBatch, selectedFishId }: Props) {
  const items = species.slice(0, creaturePositions.length);
  const [selected, setSelected] = useState<Fish | null>(() => {
    if (selectedFishId) return species.find(f => f.id === selectedFishId) || null;
    return null;
  });

  const speciesGroups = useMemo(() => deriveSpeciesGroups(fishData), []);
  const selectedGroup = useMemo(() => {
    if (!selected) return null;
    return findGroupForSpecies(selected.id, speciesGroups);
  }, [selected, speciesGroups]);

  const selectedVariants = useMemo(() => {
    if (!selectedGroup) return selected ? [selected] : [];
    const unique = new Map<string, Fish>();
    selectedGroup.variants.forEach(variant => {
      const key = `${variant.name.trim().toLowerCase()}|${variant.scientificName.trim().toLowerCase()}`;
      if (!unique.has(key) || variant.id === selected?.id) unique.set(key, variant);
    });
    return Array.from(unique.values());
  }, [selectedGroup, selected]);

  useEffect(() => {
    setSelected(null);
  }, [discoveryBatch?.index]);

  useEffect(() => {
    if (selectedFishId) {
      const match = species.find(f => f.id === selectedFishId);
      if (match) setSelected(match);
    }
  }, [selectedFishId, species]);

  // 点开物种直接展示物种档案，不需要再点第二次！
  const selectCreature = (fish: Fish) => {
    setSelected(fish);
    onSelect(fish);
  };

  return (
    <section className="interactive-tank-shell" aria-label={isEn ? 'Interactive species aquarium' : '互动物种鱼缸'}>
      <div className="interactive-tank-copy">
        <h1 className="font-sans text-[28px] md:text-[38px] font-extrabold text-slate-900 tracking-tight leading-tight">{isEn ? 'Choose a fish that catches your eye.' : '点一条正在游动的生物。'}</h1>
        <p className="mt-2 text-[13px] md:text-[14px] font-medium leading-relaxed text-slate-600">{isEn ? 'Click any swimming fish to inspect its full dossier and variants.' : '点击游动的生物即刻打开物种档案；左下角可快速切换同类变体。'}</p>
      </div>
      <div className="interactive-tank-tools">
        {onRefreshDiscoveries && (
          <button type="button" onClick={discoveryBatch?.complete ? onRestartDiscoveries : onRefreshDiscoveries} className="interactive-tank-tool" aria-label={discoveryBatch?.complete ? (isEn ? 'Restart today\'s discoveries' : '重新开始今天的探索') : (isEn ? 'Show a new group of discoveries' : '换一批物种')}>
            <RefreshCw className="h-4 w-4" />{discoveryBatch?.complete ? (isEn ? 'Restart' : '重新开始') : (isEn ? 'New group' : '换一批')}
          </button>
        )}
        <button type="button" onClick={onBrowseList} className="interactive-tank-tool"><List className="h-4 w-4" />{isEn ? 'Browse list' : '传统浏览'}</button>
      </div>

      <div className={`interactive-tank-stage ${selected ? 'has-selection' : ''}`}>
        <span aria-hidden="true" className="interactive-tank-surface" />
        <span aria-hidden="true" className="interactive-tank-plant plant-left" />
        <span aria-hidden="true" className="interactive-tank-plant plant-left-short" />
        <span aria-hidden="true" className="interactive-tank-plant plant-right" />
        <span aria-hidden="true" className="interactive-tank-plant plant-right-short" />
        <span aria-hidden="true" className="interactive-tank-rock rock-left" />
        <span aria-hidden="true" className="interactive-tank-rock rock-right" />
        {/* 移除中央多余的提示药丸胶囊，彻底避免遮挡游动鱼群 */}
        {items.map((fish, index) => {
          const position = creaturePositions[index];
          const isSelected = selected?.id === fish.id;
          return (
            <button
              key={fish.id}
              type="button"
              data-scene-node={index}
              aria-pressed={isSelected}
              onClick={() => selectCreature(fish)}
              className={`interactive-tank-creature ${isSelected ? 'is-selected' : ''}`}
              style={{ left: position.left, top: position.top, width: position.width, '--scene-delay': position.delay } as CSSProperties}
            >
              <ResilientImage
                src={getSpeciesVisualSources(fish).texture}
                alt={getDisplayName(fish)}
                loadingSurface="transparent"
                className={`h-full w-full object-contain ${getSpeciesImageClass(fish)}`}
                loading={index > 2 ? 'lazy' : 'eager'}
              />
              <span className="interactive-tank-creature-label">{getDisplayName(fish)}</span>
            </button>
          );
        })}
        {discoveryBatch?.complete && <p className="interactive-tank-complete" role="status">{isEn ? 'You have explored every available creature today. Restart to browse them again.' : '今天可探索的物种已全部看完；点击“重新开始”后可以再次浏览。'}</p>}
      </div>

      {/* 左下角：展示同类物种的不同变体切换画廊（绝非空话） */}
      <div className={`interactive-tank-dock ${selected ? 'is-visible' : ''}`} aria-live="polite">
        {selected && (
          <div className="flex w-full flex-col gap-2 p-1">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-[10px] text-white">🧬</span>
                <span className="truncate text-xs font-bold text-neutral-800">
                  {selectedGroup ? selectedGroup.groupName : getDisplayName(selected)} · {isEn ? 'Variants' : '同类品系变体'}
                </span>
                <span className="rounded-full bg-neutral-100 px-1.5 py-0.2 text-[10px] font-semibold text-neutral-500">
                  {selectedVariants.length} 种
                </span>
              </div>
            </div>

            {/* 变体横向滚动卡片 */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 app-scrollbar-hidden">
              {selectedVariants.map((variant) => {
                const isCurrent = variant.id === selected.id;
                const label = selectedGroup ? getVariantLabel(variant, selectedGroup) : getDisplayName(variant);
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => {
                      setSelected(variant);
                      onSelect(variant);
                    }}
                    className={`group flex shrink-0 items-center gap-2 rounded-xl border px-2.5 py-1.5 transition-all ${
                      isCurrent
                        ? 'border-neutral-900 bg-neutral-900 text-white shadow-sm'
                        : 'border-neutral-200/90 bg-white/95 text-neutral-700 hover:border-neutral-300 hover:bg-white'
                    }`}
                  >
                    <div className="h-6 w-8 shrink-0 overflow-hidden">
                      <ResilientImage
                        src={getSpeciesVisualSources(variant).texture}
                        alt={label}
                        loadingSurface="transparent"
                        className={`h-full w-full object-contain ${getSpeciesImageClass(variant)}`}
                      />
                    </div>
                    <span className="text-xs font-bold whitespace-nowrap">
                      {label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
      <p className="interactive-tank-note"><Sparkles className="h-4 w-4 text-amber-500" />{discoveryBatch ? (isEn ? `This group: ${discoveryBatch.size} · Seen today: ${discoveryBatch.seenCount}` : `本批 ${discoveryBatch.size} 种 · 今天已浏览 ${discoveryBatch.seenCount} 种`) : (isEn ? 'This scene helps discovery; it is not a recommendation ranking.' : '这是发现兴趣的入口，不是推荐排序。')}</p>
    </section>
  );
}
