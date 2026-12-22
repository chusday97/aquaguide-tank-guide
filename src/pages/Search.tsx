import { ArrowLeft, BookOpenCheck, Compass, Fish, MessageCircle, Search as SearchIcon } from 'lucide-react';
import { SmartBackButton } from '../components/common/SmartBackButton';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { fishData } from '../data/fishData';
import { careTopicsData } from '../data/careTopicsData';
import { ResilientImage } from '../components/common/ResilientImage';
import { getSpeciesVisualSources } from '../lib/speciesVisual';
import { getCareVisualSources } from '../lib/careVisual';
import { useWorkspaceNavigation } from '../components/layout/WorkspaceNavigationProvider';
import { taskRoutes } from '../services/navigation/task-routes';
import { englishTranslations } from '../i18n/localizeData';
import { autoTranslations } from '../i18n/localizeDataAuto';
import { SearchAutocomplete } from '../components/search/SearchAutocomplete';
import {
  getSearchSuggestions,
  type SearchSuggestion,
} from '../services/search/search-suggestions.service';
import { loadAppStateFromStorage } from '../services/storage/local-app-state';
import { assistantService } from '../modules/assistant/assistant.service';
import type { AssistantAskOutput } from '../modules/assistant/assistant.schema';
import { CareAnswerView, CareAnswerActions } from '../components/care/CareAnswerView';

const getSpeciesNameLocalized = (species: any, isEn = false): string => {
  if (!species) return '';
  if (!isEn) return species.name || '';
  if (species.scientificName) return species.scientificName;
  const id = species.id || '';
  if (autoTranslations[id]?.name) return autoTranslations[id].name;
  if (englishTranslations[id]?.name) return englishTranslations[id].name;
  return species.name || '';
};


const normalize = (value: string) => value.trim().toLocaleLowerCase();
const originalValue = (record: object, key: string) => String((record as Record<string, unknown>)[key] ?? '');

export default function SearchPage() {
  const { t, i18n } = useTranslation();
  const isEn = i18n.language?.startsWith('en');
  const { navigateToRoute } = useWorkspaceNavigation();
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') ?? '';
  const [draft, setDraft] = useState(query);
  const [selectedSpecies, setSelectedSpecies] = useState<SearchSuggestion | null>(null);
  const [qaResult, setQaResult] = useState<AssistantAskOutput | null>(null);
  const [qaHistory, setQaHistory] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([]);
  const [qaLoading, setQaLoading] = useState(false);
  const [qaError, setQaError] = useState('');
  const normalizedQuery = normalize(query);
  const aquarium = useMemo(() => {
    const state = loadAppStateFromStorage();
    return state.aquariums.find(item => item.id === state.currentAquariumId) || state.aquariums[0] || null;
  }, []);
  const ownedQuantityBySpeciesId = useMemo(() => new Map(
    (aquarium?.fishes || []).map(item => [item.fishId, item.quantity]),
  ), [aquarium]);
  const aquariumSummary = useMemo(() => {
    if (!aquarium?.fishes?.length) return undefined;
    const fishById = new Map(fishData.map(item => [item.id, item]));
    const current = aquarium.fishes.map(item => {
      const fish = fishById.get(item.fishId);
      return `${fish?.name || item.fishId}×${item.quantity}`;
    });
    return `当前饲养：${current.join('、')}`;
  }, [aquarium]);
  const suggestionResult = useMemo(() => getSearchSuggestions({
    query: draft,
    locale: isEn ? 'en' : 'zh-CN',
    scope: 'global',
    species: fishData,
    careTopics: careTopicsData,
    ownedQuantityBySpeciesId,
  }), [draft, isEn, ownedQuantityBySpeciesId]);

  useEffect(() => {
    const sourceId = sessionStorage.getItem('aquaguide_search_return_focus');
    if (!sourceId) return;
    window.requestAnimationFrame(() => {
      const target = document.getElementById(sourceId);
      target?.scrollIntoView({ block: 'center' });
      target?.focus({ preventScroll: true });
      sessionStorage.removeItem('aquaguide_search_return_focus');
    });
  }, []);

  const openSearchResult = (path: string, sourceId: string) => {
    sessionStorage.setItem('aquaguide_search_return_focus', sourceId);
    navigateToRoute(path);
  };

  const allSpeciesResults = useMemo(() => normalizedQuery
    ? fishData.filter(fish => normalize([
      fish.name,
      fish.scientificName,
      fish.category,
      fish.description,
      originalValue(fish, '_originalName'),
      originalValue(fish, '_originalCategory'),
      originalValue(fish, '_originalDescription'),
      englishTranslations[fish.id]?.name,
      englishTranslations[fish.id]?.description,
      autoTranslations[fish.id]?.name,
      autoTranslations[fish.id]?.description,
    ].join(' ')).includes(normalizedQuery))
    : [], [normalizedQuery]);
  const speciesResults = allSpeciesResults.slice(0, 18);
  const allCareResults = useMemo(() => normalizedQuery
    ? careTopicsData.filter(topic => normalize([
      topic.title,
      topic.category,
      topic.summary,
      ...topic.keywords,
      originalValue(topic, '_originalTitle'),
      originalValue(topic, '_originalCategory'),
      originalValue(topic, '_originalSummary'),
      topic.titleEn || '',
      topic.categoryEn || '',
      topic.summaryEn || '',
      ...(topic.keywordsEn || []),
    ].join(' ')).includes(normalizedQuery))
    : [], [normalizedQuery]);
  const careResults = allCareResults.slice(0, 12);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next = draft.trim();
    setSearchParams(next ? { q: next } : {});
  };

  const submitValue = (value: string) => {
    const next = value.trim();
    setSearchParams(next ? { q: next } : {});
  };

  const selectSuggestion = (suggestion: SearchSuggestion) => {
    if (suggestion.kind === 'species' && suggestion.targetId) {
      openSearchResult(taskRoutes.encyclopedia.focusSpecies(suggestion.targetId, 'search'), `search-species-${suggestion.targetId}`);
      return;
    }
    if (suggestion.kind === 'care' && suggestion.targetId) {
      openSearchResult(`/care?topic=${encodeURIComponent(suggestion.targetId)}&source=search`, `search-care-${suggestion.targetId}`);
      return;
    }
    setDraft(suggestion.query);
    setSelectedSpecies(null);
    submitValue(suggestion.query);
  };

  const askAqua = async () => {
    const question = draft.trim();
    if (!import.meta.env.DEV || !question || qaLoading) return;
    setQaLoading(true);
    setQaError('');
    setQaResult(null);
    try {
      const result = await assistantService.ask({
        question,
        history: qaHistory.slice(-8),
        context: {
          aquariumSummary,
          selectedSpeciesIds: (aquarium?.fishes || []).map(item => item.fishId),
        },
      });
      setQaResult(result);
      if (result.answerMode !== null) {
        setQaHistory(previous => [
          ...previous,
          { role: 'user' as const, content: question },
          { role: 'assistant' as const, content: result.answer.slice(0, 1200) },
        ].slice(-8));
      }
    } catch {
      setQaError(isEn ? 'Aqua Q&A is temporarily unavailable.' : 'Aqua 问答暂时不可用。');
    } finally {
      setQaLoading(false);
    }
  };

  const runQaAction = (action: AssistantAskOutput['suggestedActions'][number]) => {
    if (action.type === 'open_care' && action.careGuideId && careTopicsData.some(topic => topic.id === action.careGuideId)) {
      navigateToRoute(`/care?topic=${encodeURIComponent(action.careGuideId)}&source=qa`);
      return;
    }
    if (action.type === 'open_species' && action.speciesId) {
      navigateToRoute(`/encyclopedia?species=${encodeURIComponent(action.speciesId)}&source=qa`);
      return;
    }
    if (action.type === 'open_compatibility') {
      navigateToRoute('/compatibility');
      return;
    }
    if (action.type === 'open_aquarium') navigateToRoute('/aquarium');
  };

  return (
    <div className="workspace--content mx-auto w-full max-w-5xl px-1 py-2 md:px-8 md:py-8">
      <header className="flex flex-col gap-2 mb-2">
        <SmartBackButton fallbackPath="/encyclopedia" currentPageTitle={t('searchPage.title')} />
        <h1 className="text-2xl font-black text-ink md:text-3xl">{t('searchPage.title')}</h1>
      </header>

      <form onSubmit={submit} className="mt-5">
        <SearchAutocomplete
          value={draft}
          suggestions={suggestionResult.suggestions}
          selectedSpecies={selectedSpecies}
          placeholder={t('searchPage.placeholder')}
          inputLabel={t('searchPage.placeholder')}
          submitLabel={t('searchPage.submit')}
          viewDetailsLabel={t('searchPage.viewDetails')}
          reselectLabel={t('searchPage.chooseAgain')}
          speciesGroupLabel={t('searchPage.speciesCandidates')}
          careGroupLabel={t('searchPage.careCandidates')}
          relatedGroupLabel={t('searchPage.relatedSearches')}
          filterGroupLabel={t('searchPage.filterSuggestions')}
          ownedLabel={quantity => t('searchPage.ownedQuantity', { count: quantity })}
          totalSpeciesMatches={suggestionResult.totalSpeciesMatches}
          viewAllSpeciesLabel={count => t('searchPage.viewAllSpecies', { count })}
          onValueChange={value => {
            setDraft(value);
            setSelectedSpecies(null);
          }}
          onSelectSuggestion={selectSuggestion}
          onSubmit={submitValue}
          onViewSelected={suggestion => suggestion.targetId && openSearchResult(taskRoutes.encyclopedia.focusSpecies(suggestion.targetId, 'search'), `search-species-${suggestion.targetId}`)}
          onReselect={() => setSelectedSpecies(null)}
          onViewAllSpecies={() => submitValue(draft)}
        />
      </form>

      {import.meta.env.DEV && (
      <div className="relative z-[130] mt-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-semibold leading-5 text-ink/50">
          {isEn ? 'Need a direct aquarium answer? Aqua will check the knowledge base first.' : '想直接问水族问题？Aqua 会先查知识库，再决定是否需要外部证据。'}
        </p>
        <button
          type="button"
          disabled={qaLoading}
          onClick={() => {
            if(!draft.trim()){navigateToRoute('/care?focus=ask');return;}
            void askAqua();
          }}
          className="inline-flex h-10 items-center gap-2 rounded-2xl bg-emerald-700 px-4 text-sm font-black text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <MessageCircle className="h-4 w-4" />
          {qaLoading ? (isEn ? 'Checking…' : '正在查证…') : (isEn ? 'Ask Aqua' : '问 Aqua')}
        </button>
      </div>

      )}
      {import.meta.env.DEV && qaError && <p className="mt-4 text-sm font-bold text-red-600">{qaError}</p>}
      {import.meta.env.DEV && qaResult && (
        <section className="mt-5 rounded-[24px] bg-white p-5 shadow-sm" aria-live="polite">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-black text-ink">Aqua</span>
            {qaResult.answerMode && (
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-black text-emerald-800">
                {qaResult.answerMode === 'kb_answer' ? (isEn ? 'Knowledge base' : '知识库')
                  : qaResult.answerMode === 'evidence_answer' ? (isEn ? 'Evidence checked' : '外部证据已核验')
                    : qaResult.answerMode === 'safe_guidance' ? (isEn ? 'Safety boundary' : '安全边界')
                      : (isEn ? 'Out of scope' : '非水族问题')}
              </span>
            )}
          </div>
          <div className="mt-4"><CareAnswerView answer={qaResult.answer} isEn={Boolean(isEn)}/></div>

          <div className="mt-4"><CareAnswerActions actions={qaResult.suggestedActions} onClick={runQaAction} isEn={Boolean(isEn)}/></div>

          {qaResult.sources.length > 0 && (
            <details className="mt-4">
              <summary className="cursor-pointer text-xs font-black text-ink/55">{isEn ? 'Sources' : '查看来源'} · {qaResult.sources.length}</summary>
              <div className="mt-2 space-y-2">
                {qaResult.sources.map(source => (
                  <a key={`${source.sourceOrigin}-${source.id}`} href={source.url} target="_blank" rel="noreferrer" className="block text-xs font-semibold leading-5 text-emerald-800 hover:underline">
                    {source.title} · {source.publisher}
                  </a>
                ))}
              </div>
            </details>
          )}
        </section>
      )}

      {!normalizedQuery && (
        <div className="mt-5 rounded-[24px] border border-dashed border-emerald-200 bg-emerald-50/55 p-6 text-center">
          <SearchIcon className="mx-auto h-7 w-7 text-emerald-700" />
          <p className="mt-3 text-sm font-black text-ink">{t('searchPage.emptyPrompt')}</p>
          <button type="button" onClick={() => navigateToRoute('/encyclopedia?mode=browse')} className="mt-4 inline-flex h-11 items-center gap-2 rounded-2xl border border-emerald-200 bg-white px-4 text-sm font-black text-emerald-800"><Compass className="h-4 w-4" />{t('nav.browse')}</button>
        </div>
      )}

      {normalizedQuery && speciesResults.length + careResults.length === 0 && (
        <div className="mt-5 rounded-[24px] bg-white p-7 text-center shadow-sm">
          <p className="text-sm font-black text-ink">{t('searchPage.noResults')}</p>
          <button type="button" onClick={() => navigateToRoute('/encyclopedia?mode=browse')} className="mt-4 h-11 rounded-2xl bg-emerald-700 px-4 text-sm font-black text-white">{t('nav.browse')}</button>
        </div>
      )}

      {speciesResults.length > 0 && (
        <section className="mt-6" aria-labelledby="species-results-title">
          <div className="flex items-center justify-between gap-3"><h2 id="species-results-title" className="text-lg font-black text-ink">{t('searchPage.species')} · {allSpeciesResults.length}</h2></div>
          <div className="mt-3 grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {speciesResults.map(fish => (
              <button key={fish.id} id={`search-species-${fish.id}`} type="button" onClick={() => openSearchResult(taskRoutes.encyclopedia.focusSpecies(fish.id, 'search'), `search-species-${fish.id}`)} className="flex min-w-0 items-center gap-3 rounded-[22px] border border-white/80 bg-white p-3 text-left shadow-sm hover:border-emerald-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">
                <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-[18px] bg-emerald-50"><ResilientImage src={getSpeciesVisualSources(fish).thumbnail} alt={getSpeciesNameLocalized(fish, isEn)} className="h-full w-full object-contain p-2" /></span>
                <span className="min-w-0"><span className="block truncate text-sm font-black text-ink">{getSpeciesNameLocalized(fish, isEn)}</span><span className="mt-1 block truncate text-xs font-semibold italic text-ink/42">{fish.scientificName}</span><span className="mt-2 inline-flex items-center gap-1 text-[11px] font-black text-emerald-700"><Fish className="h-3.5 w-3.5" />{t('searchPage.viewDetails')}</span></span>
              </button>
            ))}
          </div>
        </section>
      )}

      {careResults.length > 0 && (
        <section className="mt-7" aria-labelledby="care-results-title">
          <h2 id="care-results-title" className="text-lg font-black text-ink">{t('searchPage.care')} · {allCareResults.length}</h2>
          <div className="mt-3 grid min-w-0 gap-3 md:grid-cols-2">
            {careResults.map(topic => (
              <button key={topic.id} id={`search-care-${topic.id}`} type="button" onClick={() => openSearchResult(`/care?topic=${encodeURIComponent(topic.id)}&source=search`, `search-care-${topic.id}`)} className="flex min-w-0 items-center gap-3 rounded-[22px] border border-white/80 bg-white p-3 text-left shadow-sm hover:border-emerald-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">
                <span className="h-20 w-24 shrink-0 overflow-hidden rounded-[18px] bg-emerald-50"><ResilientImage src={getCareVisualSources(topic.imageUrl).thumbnail} alt={topic.title} className="h-full w-full object-cover" /></span>
                <span className="min-w-0"><span className="block text-sm font-black text-ink">{topic.title}</span><span className="mt-1 line-clamp-2 text-xs font-semibold leading-5 text-ink/48">{topic.summary}</span><span className="mt-2 inline-flex items-center gap-1 text-[11px] font-black text-emerald-700"><BookOpenCheck className="h-3.5 w-3.5" />{t('searchPage.openCare')}</span></span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
