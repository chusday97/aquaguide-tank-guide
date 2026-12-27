import { BookOpenCheck, ChevronDown, Fish, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { ResilientImage } from '../common/ResilientImage';
import type { SearchSuggestion } from '../../services/search/search-suggestions.service';

interface SearchAutocompleteProps {
  value: string;
  suggestions: SearchSuggestion[];
  selectedSpecies?: SearchSuggestion | null;
  placeholder: string;
  inputLabel: string;
  submitLabel: string;
  viewDetailsLabel: string;
  reselectLabel: string;
  speciesGroupLabel: string;
  careGroupLabel: string;
  relatedGroupLabel: string;
  filterGroupLabel: string;
  ownedLabel: (quantity: number) => string;
  onValueChange: (value: string) => void;
  onSelectSuggestion: (suggestion: SearchSuggestion) => void;
  onSubmit: (value: string) => void;
  onViewSelected?: (suggestion: SearchSuggestion) => void;
  onReselect?: () => void;
  totalSpeciesMatches?: number;
  viewAllSpeciesLabel?: (count: number) => string;
  onViewAllSpecies?: () => void;
  compact?: boolean;
  hideSubmit?: boolean;
  className?: string;
}

const kindIcon = {
  species: Fish,
  care: BookOpenCheck,
  related_query: Search,
  filter: SlidersHorizontal,
} as const;

const groupOrder: SearchSuggestion['kind'][] = ['species', 'care', 'related_query', 'filter'];

export function SearchAutocomplete({
  value,
  suggestions,
  selectedSpecies,
  placeholder,
  inputLabel,
  submitLabel,
  viewDetailsLabel,
  reselectLabel,
  speciesGroupLabel,
  careGroupLabel,
  relatedGroupLabel,
  filterGroupLabel,
  ownedLabel,
  onValueChange,
  onSelectSuggestion,
  onSubmit,
  onViewSelected,
  onReselect,
  totalSpeciesMatches = 0,
  viewAllSpeciesLabel,
  onViewAllSpecies,
  compact = false,
  hideSubmit = false,
  className = '',
}: SearchAutocompleteProps) {
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  useEffect(() => {
    setActiveIndex(suggestions.length > 0 ? 0 : -1);
  }, [suggestions]);

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, []);

  const choose = (suggestion: SearchSuggestion) => {
    onSelectSuggestion(suggestion);
    setOpen(false);
  };

  const groupLabels: Record<SearchSuggestion['kind'], string> = {
    species: speciesGroupLabel,
    care: careGroupLabel,
    related_query: relatedGroupLabel,
    filter: filterGroupLabel,
  };

  return (
    <div ref={containerRef} className={`relative min-w-0 ${className}`}>
      <div className={`flex min-w-0 items-center gap-2 border ${
        compact && hideSubmit
          ? 'rounded-full border-black/8 bg-white px-3.5 shadow-2xs'
          : compact
            ? 'border-white/80 bg-white shadow-sm rounded-2xl px-3'
            : 'border-white/80 bg-white shadow-sm rounded-[22px] p-2'
      }`}>
        <Search className="h-4 w-4 shrink-0 text-ink/35" />
        <input
          ref={inputRef}
          role="combobox"
          aria-autocomplete="list"
          aria-controls={listboxId}
          aria-expanded={open}
          aria-activedescendant={activeIndex >= 0 ? `${listboxId}-option-${activeIndex}` : undefined}
          aria-label={inputLabel}
          value={value}
          placeholder={placeholder}
          onFocus={() => setOpen(true)}
          onChange={event => {
            onValueChange(event.target.value);
            setOpen(true);
          }}
          onKeyDown={event => {
            if (event.key === 'ArrowDown') {
              event.preventDefault();
              setOpen(true);
              setActiveIndex(current => Math.min(suggestions.length - 1, current + 1));
              return;
            }
            if (event.key === 'ArrowUp') {
              event.preventDefault();
              setOpen(true);
              setActiveIndex(current => Math.max(0, current - 1));
              return;
            }
            if (event.key === 'Escape') {
              event.preventDefault();
              setOpen(false);
              return;
            }
            if (event.key === 'Enter') {
              event.preventDefault();
              if (open && activeIndex >= 0 && suggestions[activeIndex]) {
                choose(suggestions[activeIndex]);
                return;
              }
              onSubmit(value);
            }
          }}
          className={`min-w-0 flex-1 bg-transparent outline-none ${
            compact && hideSubmit
              ? 'h-[34px] text-[12.5px] font-normal text-[#18272D] placeholder:text-slate-400'
              : compact
                ? 'h-11 text-xs font-bold text-ink placeholder:text-ink/30'
                : 'h-11 text-sm font-bold text-ink placeholder:text-ink/30'
          }`}
        />
        {value.length > 0 && (
          <button
            type="button"
            onClick={() => {
              onValueChange('');
              setOpen(false);
              inputRef.current?.focus();
            }}
            aria-label="清除搜索"
            title="清除"
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[#7B929C] transition hover:bg-[#F2F7FA] hover:text-[#162A33] active:scale-95 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
        {!hideSubmit && (
          <button
            type="button"
            onClick={() => onSubmit(value)}
            className={`shrink-0 rounded-full bg-[#1E3F4B] font-bold text-white hover:bg-[#2A5B6C] active:scale-95 transition-all shadow-xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3F4B]/30 ${compact ? 'h-8 px-3.5 text-xs' : 'h-9 px-4 text-xs'}`}
          >
            {submitLabel}
          </button>
        )}
      </div>

      {open && suggestions.length > 0 && (
        <div
          id={listboxId}
          data-search-suggestion-list="true"
          role="listbox"
          aria-label={inputLabel}
          className={`absolute left-0 right-0 z-[120] mt-2 overflow-y-auto rounded-[20px] border border-slate-200 bg-white p-2 shadow-[0_20px_50px_rgba(15,23,42,0.12)] ${compact ? 'max-h-[300px]' : 'max-h-[min(420px,62dvh)]'}`}
        >
          {groupOrder.map(kind => {
            const group = suggestions.map((suggestion, index) => ({ suggestion, index })).filter(item => item.suggestion.kind === kind);
            if (group.length === 0) return null;
            return (
              <section key={kind} aria-label={groupLabels[kind]} className="not-first:mt-2">
                <div className="px-2 py-1 text-[10px] font-black uppercase tracking-[0.12em] text-ink/35">{groupLabels[kind]}</div>
                <div className="grid gap-1">
                  {group.map(({ suggestion, index }) => {
                    const Icon = kindIcon[suggestion.kind];
                    const active = index === activeIndex;
                    return (
                      <button
                        id={`${listboxId}-option-${index}`}
                        key={suggestion.id}
                        type="button"
                        role="option"
                        aria-selected={active}
                        onPointerDown={event => event.preventDefault()}
                        onMouseEnter={() => setActiveIndex(index)}
                        onClick={() => choose(suggestion)}
                        className={`flex min-h-14 w-full min-w-0 items-center gap-3 rounded-[14px] p-2 text-left outline-none ${active ? 'bg-[#EFF6F8] ring-1 ring-[#1E3F4B]/20 text-[#1E3F4B]' : 'hover:bg-slate-50'}`}
                      >
                        {suggestion.image ? (
                          <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[12px] bg-slate-50">
                            <ResilientImage src={suggestion.image} alt="" className={`h-full w-full ${suggestion.kind === 'species' ? 'object-contain p-1' : 'object-cover'}`} />
                          </span>
                        ) : (
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-slate-50 text-[#1E3F4B]"><Icon className="h-4 w-4" /></span>
                        )}
                        <span className="min-w-0 flex-1">
                          <span className="block break-words text-xs font-black leading-5 text-slate-800">{suggestion.label}</span>
                          {suggestion.scientificName && <span className="block truncate text-[10px] font-semibold italic text-slate-400">{suggestion.scientificName}</span>}
                          <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[10px] font-bold text-slate-400">
                            {suggestion.category && <span>{suggestion.category}</span>}
                            {typeof suggestion.ownedQuantity === 'number' && suggestion.ownedQuantity > 0 && <span className="text-[#1E3F4B]">{ownedLabel(suggestion.ownedQuantity)}</span>}
                          </span>
                        </span>
                        <ChevronDown className="-rotate-90 h-4 w-4 shrink-0 text-slate-300" />
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
          {totalSpeciesMatches > suggestions.filter(item => item.kind === 'species').length && viewAllSpeciesLabel && onViewAllSpecies && (
            <button type="button" onClick={() => { setOpen(false); onViewAllSpecies(); }} className="mt-2 min-h-11 w-full rounded-[14px] border border-slate-200 bg-[#EFF6F8] px-3 text-xs font-black text-[#1E3F4B] hover:bg-[#E3EDF1] transition-colors cursor-pointer">
              {viewAllSpeciesLabel(totalSpeciesMatches)}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
