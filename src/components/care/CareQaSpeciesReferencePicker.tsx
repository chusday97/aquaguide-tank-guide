import { useMemo, useState } from 'react';
import { Check, Plus, Search, X } from 'lucide-react';
import { runtimeFishData as fishData } from '../../data/runtimeContentCatalog';
import { getCleanSpeciesProfile } from '../../services/aquarium/clean-profile.service';
import type { Fish } from '../../types';
import { getSpeciesDisplayImage } from '../../lib/speciesVisual';

const mapTempZh = (t?: string) => {
  if (!t) return '温和';
  if (t === 'Peaceful') return '温和';
  if (t === 'Territorial') return '有领地性';
  if (t === 'Aggressive') return '凶猛';
  if (t === 'Semi-Aggressive' || t === 'Semi-aggressive') return '略具攻击性';
  return t;
};

const POPULAR_IDS = new Set([
  'sp_0431', // 孔雀鱼
  'sp_0436', // 红绿灯
  'sp_0001',
  'sp_0002',
  'sp_0003',
]);

export function CareQaAttachedSpeciesChips({
  species,
  onRemove,
  onOpenSpecies,
  compact = false,
}: {
  species: Fish[];
  onRemove?: (speciesId: string) => void;
  onOpenSpecies?: (speciesId: string) => void;
  compact?: boolean;
}) {
  if (species.length === 0) return null;
  return (
    <div className={`flex flex-wrap items-center gap-1.5 ${compact ? 'justify-end mb-1' : 'px-1'}`}>
      {species.map(fish => (
        <span
          key={fish.id}
          className={`inline-flex items-center gap-1.5 rounded-full transition-colors ${
            compact
              ? 'bg-[#EFF5F7] px-2.5 py-0.5 text-[11.5px] font-bold text-[#1E3F4B]'
              : 'bg-white px-2.5 py-1 text-[12px] font-bold text-[#1E3F4B] shadow-[0_2px_8px_rgba(30,63,75,0.08)]'
          }`}
        >
          <img
            src={getSpeciesDisplayImage(fish)}
            alt={fish.name}
            className={compact ? 'h-4 w-5 object-contain shrink-0' : 'h-4.5 w-6 object-contain shrink-0'}
            referrerPolicy="no-referrer"
          />
          {onOpenSpecies ? (
            <button
              type="button"
              onClick={() => onOpenSpecies(fish.id)}
              className="hover:underline cursor-pointer truncate max-w-[120px]"
            >
              {fish.name}
            </button>
          ) : (
            <span className="truncate max-w-[120px]">{fish.name}</span>
          )}
          {onRemove && (
            <button
              type="button"
              aria-label={`取消引用 ${fish.name}`}
              onClick={() => onRemove(fish.id)}
              className="text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </span>
      ))}
    </div>
  );
}

export function CareQaSpeciesReferencePicker({
  open,
  isEn,
  attachedIds,
  tankSpeciesIds,
  onToggleSpecies,
  onClose,
}: {
  open: boolean;
  isEn: boolean;
  attachedIds: string[];
  tankSpeciesIds: string[];
  onToggleSpecies: (fish: Fish) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<'all' | 'tank'>(() => (tankSpeciesIds.length > 0 ? 'tank' : 'all'));

  const tankSpecies = useMemo(
    () => tankSpeciesIds.map(id => fishData.find(f => f.id === id)).filter((f): f is Fish => Boolean(f)),
    [tankSpeciesIds],
  );

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = tab === 'tank' && tankSpecies.length > 0 ? tankSpecies : fishData;
    if (q) {
      return base
        .filter(f =>
          f.name.toLowerCase().includes(q)
          || (f.scientificName || '').toLowerCase().includes(q)
          || (f.category || '').toLowerCase().includes(q),
        )
        .slice(0, 24);
    }
    if (tab === 'tank' && tankSpecies.length > 0) return tankSpecies;
    // Show tank fish first, then popular / common fish
    const ordered = [
      ...tankSpecies,
      ...fishData.filter(f => POPULAR_IDS.has(f.id) && !tankSpecies.some(t => t.id === f.id)),
      ...fishData.filter(f => !POPULAR_IDS.has(f.id) && !tankSpecies.some(t => t.id === f.id)),
    ];
    return ordered.slice(0, 24);
  }, [query, tab, tankSpecies]);

  if (!open) return null;

  return (
    <div
      data-ui-block="care-qa-species-reference-picker"
      className="absolute bottom-[calc(100%+10px)] inset-x-3 z-40 overflow-hidden rounded-[24px] bg-white shadow-[0_18px_48px_rgba(22,46,55,0.20)] ring-1 ring-[#1E3F4B]/10"
    >
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5">
        <span className="text-[13px] font-extrabold text-[#1E3F4B]">
          {isEn ? 'Reference Species (up to 4)' : '引用物种到提问（最多 4 种）'}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label={isEn ? 'Close' : '关闭'}
          className="flex h-6 w-6 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="px-3.5 pt-2.5 pb-2 space-y-2 border-b border-slate-100">
        <div className="relative flex items-center">
          <Search className="absolute left-3 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder={isEn ? 'Search fish or scientific name…' : '搜鱼名或学名…'}
            className="w-full rounded-xl bg-[#F5F5F3] py-2 pl-8.5 pr-8 text-[13px] text-slate-900 placeholder:text-slate-400 outline-none focus:bg-white focus:ring-2 focus:ring-[#1E3F4B]/20"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {tankSpecies.length > 0 && !query.trim() && (
          <div className="flex items-center gap-4 text-[12.5px]">
            <button
              type="button"
              onClick={() => setTab('tank')}
              className={`pb-1 font-bold border-b-2 cursor-pointer transition-colors ${
                tab === 'tank' ? 'border-[#1E3F4B] text-[#1E3F4B]' : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
            >
              {isEn ? `My Tank (${tankSpecies.length})` : `我的鱼缸 (${tankSpecies.length})`}
            </button>
            <button
              type="button"
              onClick={() => setTab('all')}
              className={`pb-1 font-bold border-b-2 cursor-pointer transition-colors ${
                tab === 'all' ? 'border-[#1E3F4B] text-[#1E3F4B]' : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
            >
              {isEn ? 'All Species' : '全部图鉴'}
            </button>
          </div>
        )}
      </div>

      <div className="max-h-[230px] overflow-y-auto divide-y divide-slate-100 px-3.5 app-scrollbar-hidden">
        {list.length === 0 ? (
          <div className="py-8 text-center text-[12.5px] text-slate-400">
            {isEn ? 'No matching species found' : `没找到包含「${query}」的鱼`}
          </div>
        ) : (
          list.map(fish => {
            const isSelected = attachedIds.includes(fish.id);
            const atLimit = !isSelected && attachedIds.length >= 4;
            return (
              <button
                key={fish.id}
                type="button"
                disabled={atLimit}
                onClick={() => onToggleSpecies(fish)}
                className="flex w-full items-center justify-between gap-2.5 py-2.5 text-left transition-colors hover:bg-slate-50/80 disabled:opacity-40 cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={getSpeciesDisplayImage(fish)}
                    alt={fish.name}
                    className="h-8 w-11 shrink-0 object-contain"
                    referrerPolicy="no-referrer"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-[13.5px] font-bold text-[#1A2B32] truncate">{fish.name}</span>
                      {tankSpeciesIds.includes(fish.id) && (
                        <span className="shrink-0 rounded-full bg-teal-50 px-1.5 py-0.5 text-[10px] font-semibold text-teal-700">
                          {isEn ? 'In tank' : '本缸'}
                        </span>
                      )}
                    </div>
                    <div className="text-[11.5px] text-slate-500 truncate">
                      {(() => {
                        const clean = getCleanSpeciesProfile(fish, isEn);
                        return `${clean.hasTemp ? clean.tempText : '—'} · ${clean.phText || 'pH —'} · ${clean.temperamentLabel}`;
                      })()}
                    </div>
                  </div>
                </div>
                <span
                  className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-bold ${
                    isSelected
                      ? 'bg-[#1E3F4B] text-white'
                      : 'bg-[#EFF5F7] text-[#1E3F4B]'
                  }`}
                >
                  {isSelected ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                  <span>{isSelected ? (isEn ? 'Added' : '已引用') : (isEn ? 'Ref' : '引用')}</span>
                </span>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
