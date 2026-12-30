import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronRight, Search, Sparkles, X } from 'lucide-react';
import { ResponsiveSideDrawer } from '../common/ResponsiveSideDrawer';
import { useWorkspaceNavigation } from './WorkspaceNavigationProvider';
import { openGlobalAquaAssistant } from '../care/GlobalAquaAssistant';
import { openGlobalSpeciesDetail } from './GlobalSpeciesDetailModal';
import { runtimeFishData as fishData } from '../../data/runtimeContentCatalog';
import { getCleanSpeciesProfile } from '../../services/aquarium/clean-profile.service';
import { runtimeCareTopicsData } from '../../data/runtimeContentCatalog';
import { getSpeciesVisualSources, getSpeciesImageClass, getSpeciesImageSurfaceClass } from '../../lib/speciesVisual';
import { getCommonSpeciesSearchAliases } from '../../lib/speciesSearchAliases';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const QUICK_QUERIES_ZH = ['红绿灯', '孔雀鱼', '黑壳虾', '白点病', '开缸养水', '换水'];
const QUICK_QUERIES_EN = ['Neon Tetra', 'Guppy', 'Shrimp', 'Ich', 'Cycling', 'Water change'];

export function GlobalSearchModal({ isOpen, onClose }: GlobalSearchModalProps) {
  const { i18n } = useTranslation();
  const isEn = Boolean(i18n.language?.startsWith('en'));
  const { navigateToRoute } = useWorkspaceNavigation();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 120);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  const trimmed = query.trim().toLowerCase();

  const matchedSpecies = useMemo(() => {
    if (!trimmed) return [];
    return fishData
      .filter((fish) => {
        const aliases = getCommonSpeciesSearchAliases(fish).join(' ').toLowerCase();
        const hay = `${fish.name} ${fish.scientificName || ''} ${fish.category || ''} ${aliases}`.toLowerCase();
        return hay.includes(trimmed);
      })
      .slice(0, 8);
  }, [trimmed]);

  const matchedCareTopics = useMemo(() => {
    if (!trimmed) return [];
    return runtimeCareTopicsData
      .filter((topic) => {
        const title = `${topic.title || ''} ${topic.titleEn || ''}`;
        const summary = `${topic.summary || ''} ${topic.summaryEn || ''}`;
        const keywords = Array.isArray(topic.keywords) ? topic.keywords.join(' ') : '';
        return `${title} ${summary} ${keywords}`.toLowerCase().includes(trimmed);
      })
      .slice(0, 6);
  }, [trimmed]);

  const hasResults = matchedSpecies.length > 0 || matchedCareTopics.length > 0;
  const quickQueries = isEn ? QUICK_QUERIES_EN : QUICK_QUERIES_ZH;

  const handleOpenSpecies = (fishId: string) => {
    onClose();
    openGlobalSpeciesDetail(fishId);
  };

  const handleOpenCare = (topicId: string) => {
    onClose();
    navigateToRoute(`/care?topic=${encodeURIComponent(topicId)}`);
  };

  const handleAskAqua = () => {
    const prompt = query.trim();
    onClose();
    openGlobalAquaAssistant(prompt || undefined);
  };

  return (
    <ResponsiveSideDrawer
      isOpen={isOpen}
      onClose={onClose}
      title={isEn ? 'Search' : '搜索'}
      subtitle={isEn ? 'Species, symptoms, and care guides' : '检索物种图鉴、病症与养护指南'}
    >
      <div className="space-y-5 pb-6">
        {/* Minimalist Hairline Search Input */}
        <div className="flex items-center gap-2.5 border-b border-[#162A33]/15 pb-2.5 transition-colors focus-within:border-[#0EA5E9]">
          <Search className="h-4 w-4 shrink-0 text-[#7B929C]" />
          <input
            ref={inputRef}
            type="text"
            inputMode="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isEn ? 'Search fish, shrimp, or care issues…' : '搜鱼名、虾螺、白点病或换水…'}
            className="w-full min-w-0 bg-transparent text-[14px] text-[#162A33] placeholder:text-[#96AAB3] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={isEn ? 'Clear search' : '清空搜索'}
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[#7B929C] transition hover:bg-[#F2F7FA] hover:text-[#162A33] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {!trimmed ? (
          <div className="space-y-5">
            <div>
              <div className="mb-2.5 text-[11px] font-medium text-[#7B929C]">
                {isEn ? 'Quick searches' : '常见搜索'}
              </div>
              <div className="flex flex-wrap gap-2">
                {quickQueries.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQuery(term)}
                    className="rounded-full bg-[#F2F7FA] px-3 py-1.5 text-[12px] font-medium text-[#35505B] transition hover:bg-[#E6F1F7] hover:text-[#162A33] active:scale-95 cursor-pointer"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-[#162A33]/[0.06] pt-4">
              <button
                type="button"
                onClick={handleAskAqua}
                className="flex w-full items-center justify-between py-2 text-left transition hover:opacity-80 cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EFF8FD] text-[#0369A1]">
                    <Sparkles className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-[13px] font-medium text-[#162A33]">
                      {isEn ? 'Ask Aqua Advisor directly' : '直接问 Aqua 养鱼顾问'}
                    </div>
                    <div className="text-[11px] text-[#7B929C]">
                      {isEn ? 'Get tailored care & compatibility answers' : '水体异常、鱼只状态或混养疑问一键诊断'}
                    </div>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-[#96AAB3]" />
              </button>
            </div>
          </div>
        ) : hasResults ? (
          <div className="space-y-5">
            {matchedSpecies.length > 0 && (
              <div>
                <div className="mb-1.5 text-[11px] font-medium text-[#7B929C]">
                  {isEn ? `Species (${matchedSpecies.length})` : `物种图鉴 · ${matchedSpecies.length}`}
                </div>
                <div className="divide-y divide-[#162A33]/[0.06]">
                  {matchedSpecies.map((fish) => {
                    const visual = getSpeciesVisualSources(fish);
                    return (
                      <button
                        key={fish.id}
                        type="button"
                        onClick={() => handleOpenSpecies(fish.id)}
                        className="flex w-full items-center justify-between gap-3 py-2.5 text-left transition hover:bg-[#F4F8FA]/70 cursor-pointer"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <img
                            src={visual.thumbnail}
                            alt={fish.name}
                            className={`h-8 w-10 shrink-0 rounded-lg object-contain ${getSpeciesImageSurfaceClass(fish)} ${getSpeciesImageClass(fish)}`}
                          />
                          <div className="min-w-0">
                            <div className="truncate text-[13.5px] font-medium text-[#162A33]">
                              {fish.name}
                            </div>
                            <div className="truncate text-[11px] text-[#7B929C]">
                              {fish.scientificName || fish.category}
                              {(() => {
                                const clean = getCleanSpeciesProfile(fish, isEn);
                                return clean.hasTemp ? ` · ${clean.tempText}` : '';
                              })()}
                            </div>
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 shrink-0 text-[#96AAB3]" />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {matchedCareTopics.length > 0 && (
              <div>
                <div className="mb-1.5 text-[11px] font-medium text-[#7B929C]">
                  {isEn ? `Care Guides (${matchedCareTopics.length})` : `养护百科 · ${matchedCareTopics.length}`}
                </div>
                <div className="divide-y divide-[#162A33]/[0.06]">
                  {matchedCareTopics.map((topic) => (
                    <button
                      key={topic.id}
                      type="button"
                      onClick={() => handleOpenCare(topic.id)}
                      className="flex w-full items-center justify-between gap-3 py-2.5 text-left transition hover:bg-[#F4F8FA]/70 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-[13.5px] font-medium text-[#162A33]">
                          {isEn ? (topic.titleEn || topic.title) : topic.title}
                        </div>
                        {(topic.summary || topic.summaryEn) && (
                          <div className="mt-0.5 truncate text-[11px] text-[#7B929C]">
                            {isEn ? (topic.summaryEn || topic.summary) : topic.summary}
                          </div>
                        )}
                      </div>
                      <ChevronRight className="h-4 w-4 shrink-0 text-[#96AAB3]" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="py-8 text-center">
            <p className="text-[13px] text-[#6B828C]">
              {isEn ? `No direct matches for “${query.trim()}”` : `未找到与「${query.trim()}」直接匹配的条目`}
            </p>
            <button
              type="button"
              onClick={handleAskAqua}
              className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#162A33] px-4 py-2 text-[12px] font-medium text-white transition hover:bg-[#1E3F4B] active:scale-95 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{isEn ? 'Ask Aqua Advisor' : '去问 Aqua 养鱼顾问'}</span>
            </button>
          </div>
        )}
      </div>
    </ResponsiveSideDrawer>
  );
}
