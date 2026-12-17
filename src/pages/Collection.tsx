import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import i18n from '../i18n';
import {
  ArrowLeft,
  BookHeart,
  BookOpenCheck,
  Check,
  ChevronRight,
  Compass,
  Droplets,
  Heart,
  HeartOff,
  Medal,
  ShieldCheck,
  Skull,
  Sparkles,
  Waves,
} from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { AdaptiveDetailContent } from '../components/common/AdaptiveDetailContent';
import { ResilientImage } from '../components/common/ResilientImage';
import type { PreviewImage } from '../components/common/ImagePreviewModal';
import { UnifiedSpeciesDetailDialog as SpeciesDetailDialog } from '../components/encyclopedia/UnifiedSpeciesDetailDialog';
import { useToast } from '../components/common/ToastProvider';
import { useWorkspaceNavigation } from '../components/layout/WorkspaceNavigationProvider';
import { SmartBackButton } from '../components/common/SmartBackButton';
import { StandardSubpageHeader } from '../components/common/StandardSubpageHeader';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { careTopicsData, type CareTopic } from '../data/careTopicsData';
import { fishData } from '../data/fishData';
import { getSpeciesDisplayImage, getSpeciesImageClass, getSpeciesImageSurfaceClass, getSpeciesVisualSources } from '../lib/speciesVisual';
import { getCareVisualSources } from '../lib/careVisual';
import type { AchievementId, CollectionModule } from '../modules/collection/collection.types';
import { getCollectionSnapshot, loadCurrentFavorites, subscribeToCollection } from '../services/collection/collection.service';
import { setCompatibilitySelection } from '../services/compatibility/compatibility-selection.service';
import type { CareFavoriteMap } from '../services/favorites/favorites.service';
import { getCurrentAquaGuideRepository } from '../services/repository/repository-provider';
import { trackSessionEvent } from '../services/analytics/session-events.service';
import { taskRoutes } from '../services/navigation/task-routes';
import type { Aquarium, Fish } from '../types';
import type { WorkspaceNavigationContext } from '../types/navigation';
import { CareArticleDetail } from './CareEncyclopedia';

const ImagePreviewModal = lazy(() => import('../components/common/ImagePreviewModal').then(module => ({ default: module.ImagePreviewModal })));
const PAGE_SIZE = 20;

interface CollectionItemDeepLink {
  module: CollectionModule;
  itemId: string;
}

// tabConfig is defined dynamically inside the component to support i18n

const achievementIcons: Record<AchievementId, typeof Medal> = {
  first_aquarium: Waves,
  first_daily_check: Sparkles,
  seven_day_guardian: ShieldCheck,
  water_change_routine: Droplets,
  wishlist_collector: Heart,
  care_learner: BookHeart,
  compatible_community: ShieldCheck,
  life_reflection: Medal,
};

const formatMemorialDate = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('zh-CN');
};

export default function Collection({ module }: { module: CollectionModule }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();
  const { captureContext, restoreContext } = useWorkspaceNavigation();
  const isEn = Boolean(i18n.language?.startsWith('en'));
  const tabConfig = useMemo(() => [
    { id: 'wishlist' as CollectionModule, label: isEn ? 'Species Wishlist' : '种草图鉴', shortLabel: isEn ? 'Wishlist' : '种草', icon: Heart },
    { id: 'care' as CollectionModule, label: isEn ? 'Care Collection' : '养护收藏', shortLabel: isEn ? 'Care' : '养护', icon: BookOpenCheck },
    { id: 'memorial' as CollectionModule, label: isEn ? 'Life Memorial' : '生命纪念', shortLabel: isEn ? 'Memorial' : '纪念', icon: Skull },
    { id: 'achievements' as CollectionModule, label: isEn ? 'Achievements & Badges' : '成就勋章', shortLabel: isEn ? 'Badges' : '勋章', icon: Medal },
  ], [isEn]);
  const activeTab = module;
  const [snapshot, setSnapshot] = useState(() => getCollectionSnapshot());
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [careFavorites, setCareFavorites] = useState<CareFavoriteMap>({});
  const [favoritesLoadState, setFavoritesLoadState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [selectedFish, setSelectedFish] = useState<Fish | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<CareTopic | null>(null);
  const [pendingFishRemoval, setPendingFishRemoval] = useState<Fish | null>(null);
  const [pendingCareRemoval, setPendingCareRemoval] = useState<CareTopic | null>(null);
  const [checkedActions, setCheckedActions] = useState<string[]>([]);
  const [previewImages, setPreviewImages] = useState<PreviewImage[]>([]);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [highlightedAchievementId, setHighlightedAchievementId] = useState<AchievementId | null>(null);
  const returnContextRef = useRef<WorkspaceNavigationContext | null>(null);
  const detailFinalFocusRef = useRef<HTMLElement | null>(null);
  const handledDeepLinkRef = useRef('');
  const previousUnlockedRef = useRef(new Set(snapshot.achievements.filter(item => item.unlocked).map(item => item.id)));
  const detailScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    const refresh = async () => {
      setFavoritesLoadState('loading');
      setSnapshot(getCollectionSnapshot());
      try {
        const current = await loadCurrentFavorites();
        if (cancelled) return;
        setWishlistIds(current.wishlistIds);
        setCareFavorites(current.careFavorites);
        setFavoritesLoadState('ready');
      } catch {
        if (!cancelled) {
          setWishlistIds([]);
          setCareFavorites({});
          setFavoritesLoadState('error');
        }
      }
    };
    const onFocus = () => void refresh();
    void refresh();
    window.addEventListener('focus', onFocus);
    const unsubscribe = subscribeToCollection(onFocus);
    return () => {
      cancelled = true;
      window.removeEventListener('focus', onFocus);
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
    trackSessionEvent('favorite_page_view', { action: 'view', status: activeTab, entry: 'collection' });
  }, [activeTab]);

  const wishlistFishes = useMemo(() => [...wishlistIds]
    .reverse()
    .map(id => fishData.find(item => item.id === id))
    .filter((item): item is Fish => Boolean(item)), [wishlistIds]);
  const careTopics = useMemo(() => Object.values(careFavorites)
    .sort((a, b) => new Date(b.favoritedAt).getTime() - new Date(a.favoritedAt).getTime())
    .map(favorite => careTopicsData.find(item => item.id === favorite.id))
    .filter((item): item is CareTopic => Boolean(item)), [careFavorites]);
  const currentAquarium = useMemo<Aquarium | null>(() => (
    snapshot.appState.aquariums.find(item => item.id === snapshot.appState.currentAquariumId)
    || snapshot.appState.aquariums[0]
    || null
  ), [snapshot.appState]);
  const ownedIds = useMemo(() => new Set(snapshot.appState.aquariums.flatMap(item => item.fishes.map(record => record.fishId))), [snapshot.appState.aquariums]);
  const deepLink = useMemo<CollectionItemDeepLink | null>(() => {
    const itemId = new URLSearchParams(location.search).get('item')?.trim();
    return itemId ? { module: activeTab, itemId } : null;
  }, [activeTab, location.search]);

  const clearDeepLinkItem = () => {
    if (!deepLink) return;
    const params = new URLSearchParams(location.search);
    params.delete('item');
    handledDeepLinkRef.current = '';
    navigate({
      pathname: location.pathname,
      search: params.toString() ? `?${params.toString()}` : '',
    }, { replace: true });
  };

  useEffect(() => {
    if (deepLink && (activeTab === 'wishlist' || activeTab === 'care') && favoritesLoadState === 'loading') return;
    if (!deepLink) {
      handledDeepLinkRef.current = '';
      setHighlightedAchievementId(null);
      return;
    }

    const key = `${deepLink.module}:${deepLink.itemId}`;
    if (handledDeepLinkRef.current === key) return;
    handledDeepLinkRef.current = key;
    detailFinalFocusRef.current = document.getElementById('collection-module-heading');

    const showMissingItem = () => {
      showToast(isEn ? 'This item is no longer available.' : '这条内容已不可用。', 'error');
      const params = new URLSearchParams(location.search);
      params.delete('item');
      navigate({
        pathname: location.pathname,
        search: params.toString() ? `?${params.toString()}` : '',
      }, { replace: true });
    };

    if (activeTab === 'wishlist') {
      const fish = wishlistFishes.find(item => item.id === deepLink.itemId);
      if (!fish) showMissingItem();
      else setSelectedFish(fish);
      return;
    }
    if (activeTab === 'care') {
      const topic = careTopics.find(item => item.id === deepLink.itemId);
      if (!topic) showMissingItem();
      else setSelectedTopic(topic);
      return;
    }
    if (activeTab === 'memorial') {
      const record = snapshot.memorials.find(item => item.id === deepLink.itemId);
      if (!record) showMissingItem();
      else navigate(`/collection/memorial/${encodeURIComponent(record.id)}`, { replace: true });
      return;
    }

    const achievement = snapshot.achievements.find(item => item.id === deepLink.itemId);
    if (!achievement) {
      showMissingItem();
      return;
    }
    setHighlightedAchievementId(achievement.id);
    const target = document.getElementById(`collection-achievement-${achievement.id}`);
    if (target) {
      target.scrollIntoView({
        block: 'center',
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      });
      target.focus({ preventScroll: true });
    }
  }, [
    activeTab,
    careTopics,
    favoritesLoadState,
    deepLink,
    isEn,
    location.pathname,
    location.search,
    navigate,
    showToast,
    snapshot.achievements,
    snapshot.memorials,
    wishlistFishes,
  ]);

  const openFromCard = (sourceId: string) => {
    returnContextRef.current = captureContext(sourceId);
    detailFinalFocusRef.current = document.getElementById(sourceId);
  };
  const restoreCard = () => {
    const context = returnContextRef.current;
    returnContextRef.current = null;
    if (context) void restoreContext(context);
  };

  const removeFishFavorite = async () => {
    if (!pendingFishRemoval) return;
    const target = pendingFishRemoval;
    try {
      const repository = await getCurrentAquaGuideRepository();
      await repository.updateFavorite({ type: 'species', catalogKey: target.id, favorite: false });
      setWishlistIds(ids => ids.filter(id => id !== target.id));
      setPendingFishRemoval(null);
      if (deepLink?.module === 'wishlist' && deepLink.itemId === target.id) {
        setSelectedFish(null);
        clearDeepLinkItem();
      }
      showToast(isEn ? 'Removed from species wishlist' : '已从种草图鉴移除');
    } catch {
      showToast(isEn ? 'Could not remove this item. Try again.' : '移除失败，请稍后重试。', 'error');
    }
  };

  const removeCareFavorite = async () => {
    if (!pendingCareRemoval) return;
    const target = pendingCareRemoval;
    try {
      const repository = await getCurrentAquaGuideRepository();
      await repository.updateFavorite({ type: 'care', catalogKey: target.id, title: target.title, favorite: false });
      setCareFavorites(items => {
        const next = { ...items };
        delete next[target.id];
        return next;
      });
      setPendingCareRemoval(null);
      if (deepLink?.module === 'care' && deepLink.itemId === target.id) {
        setSelectedTopic(null);
        clearDeepLinkItem();
      }
      showToast(isEn ? 'Removed from care collection' : '已从养护收藏移除');
    } catch {
      showToast(isEn ? 'Could not remove this item. Try again.' : '移除失败，请稍后重试。', 'error');
    }
  };

  const openCarePreview = (topic: CareTopic) => {
    if (!topic.imageUrl) return;
    setPreviewImages([{ src: getCareVisualSources(topic.imageUrl).detail, title: topic.title }]);
    setPreviewOpen(true);
  };

  const shareCareTopic = async (topic: CareTopic) => {
    const text = `${topic.title}｜AquaGuide 养护百科`;
    try {
      if (navigator.share) await navigator.share({ title: topic.title, text });
      else await navigator.clipboard.writeText(text);
      showToast(Boolean(i18n.language?.startsWith('en')) ? (navigator.share ? 'Share panel opened' : 'Share content copied to clipboard') : (navigator.share ? '已打开分享' : '已复制分享内容'));
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return;
      showToast(Boolean(i18n.language?.startsWith('en')) ? 'Share failed, please try again later' : '分享失败，请稍后重试', 'error');
    }
  };

  const renderEmpty = (icon: typeof Heart, title: string, description: string, action: { label: string; route: string }) => {
    const Icon = icon;
    return (
      <section className="flex flex-col items-center justify-center rounded-[24px] border border-dashed border-slate-200 bg-white/90 px-5 py-12 text-center shadow-2xs">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EFF6F8] text-[#1E3F4B] shadow-2xs mb-3">
          <Icon className="h-6 w-6" />
        </span>
        <h2 className="font-sans text-[18px] font-extrabold text-slate-900 tracking-tight">{title}</h2>
        <p className="mx-auto mt-1.5 max-w-sm text-[12px] font-medium leading-relaxed text-slate-500">{description}</p>
        <button type="button" onClick={() => navigate(action.route)} className="mt-5 inline-flex h-10 items-center justify-center rounded-full bg-[#1E3F4B] px-5 text-[12px] font-bold text-white shadow-xs hover:bg-[#2A5B6C] transition-colors cursor-pointer">
          {action.label}
        </button>
      </section>
    );
  };

  return (
    <div className="collection-workspace page-frame mx-auto flex w-full min-w-0 max-w-6xl flex-col gap-6 pb-24 px-3 sm:px-6">
      {/* ─── Standard Subpage Header (方案 1: 统一中岛流式头部 - 二级页卡片规范) ─── */}
      <StandardSubpageHeader
        variant="card"
        eyebrow={
          activeTab === 'wishlist'
            ? 'SPECIES WISHLIST · 意向种草'
            : activeTab === 'care'
            ? 'SAVED CARE · 养护收藏'
            : activeTab === 'memorial'
            ? 'MEMORIALS · 生命纪念'
            : 'ACHIEVEMENTS · 水族成就'
        }
        title={tabConfig.find(item => item.id === activeTab)?.label || '我的收藏'}
        subtitle={
          activeTab === 'wishlist'
            ? (Boolean(i18n.language?.startsWith('en')) ? 'Curated candidates you love. Ready for instant tank-fit verification.' : '记录心仪的意向物种，随时一键发起混养冲突校验。')
            : activeTab === 'care'
            ? (Boolean(i18n.language?.startsWith('en')) ? 'Essential water chemistry, feeding guides, and disease prevention dossiers.' : '深度收录水质调理、科学开缸与日常维护档案。')
            : activeTab === 'memorial'
            ? (Boolean(i18n.language?.startsWith('en')) ? 'A quiet monument to the aquatic companions who brought life and memory to your home.' : '铭刻每一段告别与生命守护履历，沉淀养护经验。')
            : (Boolean(i18n.language?.startsWith('en')) ? 'Milestones and master medals achieved on your aquatic journey.' : '见证你在水族繁育、生态平衡与生态造景上的点滴荣誉。')
        }
        backFallbackPath="/collection"
        actions={
          <button
            type="button"
            onClick={() => navigate('/encyclopedia?mode=browse')}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-white/95 px-4 py-2 text-[12px] font-bold text-slate-700 shadow-2xs hover:border-emerald-300 hover:text-emerald-800 transition-all cursor-pointer"
          >
            <Compass className="h-4 w-4 text-emerald-700" />
            <span>{Boolean(i18n.language?.startsWith('en')) ? 'Browse Species' : '浏览物种图鉴'}</span>
          </button>
        }
      />

      {activeTab === 'wishlist' && (wishlistFishes.length ? (
        <section className="collection-wishlist-grid grid gap-3">
          {wishlistFishes.slice(0, visibleCount).map(fish => (
            <article key={fish.id} id={`collection-wishlist-${fish.id}`} tabIndex={-1} className="flex min-w-0 flex-col rounded-[20px] border border-white/80 bg-white p-3 shadow-sm">
              <button type="button" onClick={() => { openFromCard(`collection-wishlist-${fish.id}`); setSelectedFish(fish); }} className="group text-left">
                <span className={`flex aspect-square w-full items-center justify-center overflow-hidden rounded-[16px] bg-bg ${getSpeciesImageSurfaceClass(fish)}`}>
                  <ResilientImage src={getSpeciesVisualSources(fish).thumbnail} srcSet={`${getSpeciesVisualSources(fish).thumbnail} 256w, ${getSpeciesVisualSources(fish).detail} 768w`} sizes="(max-width: 430px) 46vw, 220px" alt={fish.name} className={`h-full w-full object-contain p-[7%] transition-transform duration-200 group-hover:scale-[1.03] ${getSpeciesImageClass(fish)}`} loading="lazy" decoding="async" />
                </span>
                <span className="mt-3 flex items-start justify-between gap-2">
                  <span className="min-w-0">
                    <span className="block truncate text-[15px] font-black text-ink">{fish.name}</span>
                    <span className="mt-1 block truncate text-[10px] font-bold text-ink/42">{fish.category} · {fish.difficulty === 'Easy' ? (Boolean(i18n.language?.startsWith('en')) ? 'Beginner' : '新手适宜') : fish.difficulty === 'Medium' ? (Boolean(i18n.language?.startsWith('en')) ? 'Intermediate' : '进阶') : (Boolean(i18n.language?.startsWith('en')) ? 'Expert' : '高难度')}</span>
                  </span>
                  <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-ink/25" />
                </span>
              </button>
              <button type="button" onClick={() => setPendingFishRemoval(fish)} className="mt-3 inline-flex min-h-11 items-center justify-center rounded-full border border-rose-100 bg-rose-50 text-[11px] font-black text-rose-600">
                <HeartOff className="mr-1.5 h-3.5 w-3.5" />{Boolean(i18n.language?.startsWith('en')) ? 'Remove Saved' : '移除种草'}
              </button>
            </article>
          ))}
        </section>
      ) : renderEmpty(Heart, Boolean(i18n.language?.startsWith('en')) ? 'No Saved Species Yet' : '还没有种草生物', Boolean(i18n.language?.startsWith('en')) ? 'Add species you like to your favorites in the Encyclopedia, and they will show up here.' : '在图鉴中收藏想进一步了解的生物，它会出现在这里。', { label: Boolean(i18n.language?.startsWith('en')) ? 'Browse Encyclopedia' : '浏览图鉴', route: '/encyclopedia' }))}

      {activeTab === 'care' && (careTopics.length ? (
        <section className="collection-care-grid grid gap-3">
          {careTopics.slice(0, visibleCount).map(topic => (
            <article key={topic.id} id={`collection-care-${topic.id}`} tabIndex={-1} className="flex min-w-0 flex-col rounded-[20px] border border-white/80 bg-white p-3 shadow-sm">
              <button type="button" onClick={() => { openFromCard(`collection-care-${topic.id}`); setSelectedTopic(topic); }} className="grid grid-cols-[86px_minmax(0,1fr)] gap-3 text-left">
                <div className="h-[86px] w-[86px] overflow-hidden rounded-[15px] bg-bg"><ResilientImage src={getCareVisualSources(topic.imageUrl).thumbnail} srcSet={`${getCareVisualSources(topic.imageUrl).thumbnail} 480w, ${getCareVisualSources(topic.imageUrl).detail} 960w`} sizes="86px" alt={topic.title} className="h-full w-full object-cover" loading="lazy" decoding="async" /></div>
                <span className="min-w-0">
                  <span className="flex items-start justify-between gap-2">
                    <span className="line-clamp-2 text-[14px] font-black leading-tight text-ink">{topic.title}</span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-ink/25" />
                  </span>
                  <span className="mt-2 line-clamp-2 text-[11px] font-medium leading-5 text-ink/48">{topic.summary}</span>
                </span>
              </button>
              <button type="button" onClick={() => setPendingCareRemoval(topic)} className="mt-3 inline-flex min-h-11 items-center justify-center rounded-full border border-rose-100 bg-rose-50 text-[11px] font-black text-rose-600">
                <HeartOff className="mr-1.5 h-3.5 w-3.5" />{Boolean(i18n.language?.startsWith('en')) ? 'Remove Saved' : '移除收藏'}
              </button>
            </article>
          ))}
        </section>
      ) : renderEmpty(BookOpenCheck, Boolean(i18n.language?.startsWith('en')) ? 'No Saved Care Guides' : '还没有养护收藏', Boolean(i18n.language?.startsWith('en')) ? 'Save frequently used care guidelines from the Care Guide page, and they will appear here.' : '把常用的处理步骤收藏起来，出现问题时可以更快找到。', { label: Boolean(i18n.language?.startsWith('en')) ? 'Search Care Guide' : '查养护百科', route: '/care' }))}

      {activeTab === 'memorial' && (snapshot.memorials.length ? (
        <section className="collection-memorial-grid grid gap-3">
          {snapshot.memorials.slice(0, visibleCount).map(record => {
            const fish = fishData.find(item => item.id === record.fishId);
            return (
              <button
                key={record.id}
                id={`collection-memorial-${record.id}`}
                type="button"
                onClick={() => navigate(`/collection/memorial/${encodeURIComponent(record.id)}`)}
                className="grid grid-cols-[64px_minmax(0,1fr)_auto] items-center gap-3 rounded-[20px] border border-white/80 bg-white p-3 text-left shadow-sm transition-transform duration-200 hover:-translate-y-0.5"
              >
                <span className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-slate-100 grayscale">
                  {fish ? <ResilientImage src={getSpeciesVisualSources(fish).thumbnail} alt={fish.name} className={`h-full w-full object-contain p-[8%] opacity-75 ${getSpeciesImageClass(fish)}`} loading="lazy" /> : <Skull className="h-5 w-5 text-ink/30" />}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[14px] font-black text-ink">{fish?.name || (Boolean(i18n.language?.startsWith('en')) ? 'Species information unavailable' : '物种信息不可用')}</span>
                  <span className="mt-1 block text-[11px] font-bold text-ink/42">{formatMemorialDate(record.date)}</span>
                  <span className="mt-1 block truncate text-[10px] font-medium text-ink/38">{record.reason || (Boolean(i18n.language?.startsWith('en')) ? 'No reason recorded' : '未填写原因')}</span>
                </span>
                <ChevronRight className="h-4 w-4 text-ink/25" />
              </button>
            );
          })}
        </section>
      ) : renderEmpty(Skull, Boolean(i18n.language?.startsWith('en')) ? 'No Memorials Logged' : '还没有生命纪念', Boolean(i18n.language?.startsWith('en')) ? 'After recording a death or removal, the date and reason will appear here.' : '记录离缸或死亡后，这里会保留日期和原因。', { label: Boolean(i18n.language?.startsWith('en')) ? 'Back to Aquarium' : '返回我的鱼缸', route: '/aquarium' }))}

      {activeTab === 'achievements' && (
        <section className="rounded-[22px] border border-slate-200 bg-slate-50 p-6 text-slate-500 shadow-none">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-slate-100 text-slate-400"><Medal className="h-5 w-5" /></div>
            <div>
              <div className="inline-flex rounded-full bg-slate-200/70 px-2.5 py-1 text-[10px] font-black text-slate-500">{isEn ? 'COMING SOON' : '功能建设中'}</div>
              <h2 className="mt-2 text-[16px] font-black text-slate-600">{isEn ? 'Achievements & Badges' : '成就勋章'}</h2>
            </div>
          </div>
        </section>
      )}

      {((activeTab === 'wishlist' && wishlistFishes.length > visibleCount)
        || (activeTab === 'care' && careTopics.length > visibleCount)
        || (activeTab === 'memorial' && snapshot.memorials.length > visibleCount)) && (
        <button type="button" onClick={() => setVisibleCount(count => count + PAGE_SIZE)} className="mx-auto h-10 rounded-full border border-emerald-100 bg-white px-5 text-[11px] font-black text-emerald-800 shadow-sm">
          加载更多
        </button>
      )}

      <SpeciesDetailDialog
        fish={selectedFish}
        open={Boolean(selectedFish)}
        source="atlas"
        aquariumContext={currentAquarium}
        imageSrc={selectedFish ? getSpeciesDisplayImage(selectedFish) : ''}
        owned={Boolean(selectedFish && ownedIds.has(selectedFish.id))}
        inCalculator={false}
        inWishlist={Boolean(selectedFish && wishlistIds.includes(selectedFish.id))}
        finalFocusElement={detailFinalFocusRef.current}
        onOpenChange={(open) => { if (!open) { setSelectedFish(null); clearDeepLinkItem(); restoreCard(); } }}
        onSelectSpecies={setSelectedFish}
        onAddToTank={(fish) => navigate(taskRoutes.aquarium.addSpecies(fish.id))}
        onAddToCalculator={(fish) => { setCompatibilitySelection([fish.id]); navigate(taskRoutes.compatibility.with({ speciesIds: [fish.id], source: 'collection' })); }}
        onToggleWishlist={(fishId) => {
          const fish = fishData.find(item => item.id === fishId);
          if (fish) setPendingFishRemoval(fish);
        }}
        onGoCalculator={() => {
          if (!selectedFish) return;
          setCompatibilitySelection([selectedFish.id]);
          navigate(taskRoutes.compatibility.with({ speciesIds: [selectedFish.id], source: 'collection' }));
        }}
        onViewInTank={() => navigate(taskRoutes.aquarium.livestock)}
        onOpenTankSettings={(panel) => navigate(currentAquarium ? taskRoutes.aquarium.settings(panel) : taskRoutes.aquarium.create())}
      />

      <Dialog open={Boolean(selectedTopic)} onOpenChange={(open) => { if (!open) { setSelectedTopic(null); clearDeepLinkItem(); restoreCard(); } }}>
        <AdaptiveDetailContent finalFocus={detailFinalFocusRef}>
          {selectedTopic && (
            <CareArticleDetail
              key={selectedTopic.id}
              topic={selectedTopic}
              scrollRef={detailScrollRef}
              checkedActions={checkedActions}
              favorite={Boolean(careFavorites[selectedTopic.id])}
              onToggleAction={(value) => setCheckedActions(items => items.includes(value) ? items.filter(item => item !== value) : [...items, value])}
              onToggleFavorite={() => setPendingCareRemoval(selectedTopic)}
              onOpenShare={() => window.dispatchEvent(new CustomEvent('aquaguide:feature-preview', { detail: { feature: 'sharing' } }))}
              onPreview={() => openCarePreview(selectedTopic)}
              onSelectRelated={(topic) => setSelectedTopic(topic)}
              onRestoreActions={setCheckedActions}
              activeAquarium={currentAquarium}
            />
          )}
        </AdaptiveDetailContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(pendingFishRemoval)}
        title={isEn ? 'Remove this saved species?' : '移除这条种草？'}
        description={isEn ? `${pendingFishRemoval?.name || 'This species'} will be removed from My Collection. You can save it again later.` : `“${pendingFishRemoval?.name || ''}”会从水族册移除，之后仍可在图鉴重新收藏。`}
        confirmLabel={isEn ? 'Remove' : '确认移除'}
        cancelLabel={isEn ? 'Cancel' : '取消'}
        destructive
        onConfirm={removeFishFavorite}
        onCancel={() => setPendingFishRemoval(null)}
      />

      <ConfirmDialog
        open={Boolean(pendingCareRemoval)}
        title={isEn ? 'Remove this saved guide?' : '移除这篇收藏？'}
        description={isEn ? `${pendingCareRemoval?.title || 'This guide'} will be removed from My Collection. You can save it again later.` : `“${pendingCareRemoval?.title || ''}”会从水族册移除，之后仍可重新收藏。`}
        confirmLabel={isEn ? 'Remove' : '确认移除'}
        cancelLabel={isEn ? 'Cancel' : '取消'}
        destructive
        onConfirm={removeCareFavorite}
        onCancel={() => setPendingCareRemoval(null)}
      />

      <Suspense fallback={null}>
        <ImagePreviewModal images={previewImages} index={0} open={previewOpen} onClose={() => setPreviewOpen(false)} onIndexChange={() => undefined} />
      </Suspense>
    </div>
  );
}
