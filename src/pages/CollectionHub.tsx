import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  BookHeart,
  BookOpenCheck,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Heart,
  HeartOff,
  History as HistoryIcon,
  Medal,
  Settings,
  ShieldCheck,
  Skull,
  Sparkles,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import type { Fish, MemorialCauseCode } from '../types';
import { SmartBackButton } from '../components/common/SmartBackButton';
import { StandardSubpageHeader } from '../components/common/StandardSubpageHeader';
import { PageShell } from '../components/layout/PageShell';
import { BackToTopButton } from '../components/common/BackToTopButton';
import { ResilientImage } from '../components/common/ResilientImage';
import { careTopicsData } from '../data/careTopicsData';
import { fishData } from '../data/fishData';
import { getCareVisualSources } from '../lib/careVisual';
import { getSpeciesDisplayImage, getSpeciesImageClass, getSpeciesImageSurfaceClass, getSpeciesVisualSources } from '../lib/speciesVisual';
import { SpeciesDetailDialog } from '../components/SpeciesDetailDialog';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { ResponsiveSideDrawer } from '../components/common/ResponsiveSideDrawer';
import { setRouteLocale } from '../i18n';
import { useToast } from '../components/common/ToastProvider';
import { useGlobalSettings } from '../components/common/GlobalSettingsProvider';
import { getCurrentAquaGuideRepository } from '../services/repository/repository-provider';
import { setCompatibilitySelection } from '../services/compatibility/compatibility-selection.service';
import type {
  AchievementId,
  AchievementProgress,
  CollectionModule,
  KeepingCohortSummary,
  KeepingHistoryEvent,
  MemorialItem,
} from '../modules/collection/collection.types';
import { loadCurrentCollectionOverview, subscribeToCollection } from '../services/collection/collection.service';
import { saveCollectionMemorialWithInventory } from '../services/collection/collection-memorial-command.service';
import {
  type CareFavoriteMap,
  toggleSpeciesFavorite,
  setCareFavorites,
} from '../services/favorites/favorites.service';
import { taskRoutes } from '../services/navigation/task-routes';

const moduleRoutes: Record<CollectionModule, string> = {
  wishlist: '/collection/wishlist',
  care: '/collection/care',
  memorial: '/collection/memorial',
  achievements: '/collection/achievements',
};

const achievementIcons: Record<AchievementId, typeof Medal> = {
  first_aquarium: Sparkles,
  first_daily_check: Check,
  seven_day_guardian: ShieldCheck,
  water_change_routine: BookOpenCheck,
  wishlist_collector: Heart,
  care_learner: BookHeart,
  compatible_community: ShieldCheck,
  life_reflection: Medal,
};

function EmptyState({ icon, title, description }: { icon: ReactNode; title: string; description: string }) {
  return (
    <div className="flex min-h-[250px] flex-col items-center justify-center rounded-[28px] border border-white/70 bg-white/60 px-6 text-center backdrop-blur-xl">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-ink/30 shadow-sm">{icon}</span>
      <h3 className="mt-4 text-[18px] font-black text-ink">{title}</h3>
      <p className="mt-2 max-w-[360px] text-[12px] font-semibold leading-6 text-ink/52">{description}</p>
    </div>
  );
}


const getSpecimenTags = (fish: Fish) => {
  const tags: string[] = [];
  if (fish.feedingProfile?.feedingLayer) {
    const layer = fish.feedingProfile.feedingLayer.split('/')[0];
    tags.push(layer + (layer.includes('层') ? '游弋' : '栖居'));
  } else if (fish.category) {
    tags.push(fish.category);
  }
  if (fish.phLevel) {
    tags.push();
  } else if (fish.waterTemperature) {
    tags.push(fish.waterTemperature);
  }
  if (fish.temperament === 'Peaceful') {
    tags.push('温和群游');
  } else if (fish.difficulty === 'Easy') {
    tags.push('好养易活');
  } else if (fish.housingMode) {
    tags.push(fish.housingMode);
  }
  return tags.slice(0, 3);
};

export default function CollectionHub() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const isEn = Boolean(i18n.language?.startsWith('en'));
  const [activeModule, setActiveModule] = useState<'wishlist' | 'care' | 'memorial'>('wishlist');
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [careFavorites, setCareFavorites] = useState<CareFavoriteMap>({});
  const [memorials, setMemorials] = useState<MemorialItem[]>([]);
  const [achievements, setAchievements] = useState<AchievementProgress[]>([]);
  const [historySummary, setHistorySummary] = useState({ current: 0, ever: 0, events: 0 });
  const [historySpeciesIds, setHistorySpeciesIds] = useState<string[]>([]);
  const [currentSpeciesIds, setCurrentSpeciesIds] = useState<string[]>([]);
  const [keepingEvents, setKeepingEvents] = useState<KeepingHistoryEvent[]>([]);
  const [activeCohorts, setActiveCohorts] = useState<KeepingCohortSummary[]>([]);
  const [historyLoadState, setHistoryLoadState] = useState<'loading' | 'ready' | 'error'>('loading');
  const { showToast } = useToast();
  const [selectedFish, setSelectedFish] = useState<Fish | null>(null);
  const [pendingFishRemoval, setPendingFishRemoval] = useState<Fish | null>(null);
  const [historyTimelineStyle, setHistoryTimelineStyle] = useState<'timeline' | 'journal' | 'matrix'>('timeline');
  const [isExploreDrawerOpen, setIsExploreDrawerOpen] = useState(false);
  const [isWishlistDrawerOpen, setIsWishlistDrawerOpen] = useState(false);
  const [isCollectionSettingsDrawerOpen, setIsCollectionSettingsDrawerOpen] = useState(false);
  const { openSettings } = useGlobalSettings();
  const [exploreSearchTerm, setExploreSearchTerm] = useState('');
  const [isRecordMemorialModalOpen, setIsRecordMemorialModalOpen] = useState(false);
  const [memorialTargetFish, setMemorialTargetFish] = useState<Fish | null>(null);
  const memorialSavingRef = useRef(false);
  const memorialOperationIdRef = useRef('');
  const [memorialDate, setMemorialDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [memorialReason, setMemorialReason] = useState('');
  const [memorialCauseCodes, setMemorialCauseCodes] = useState<MemorialCauseCode[]>([]);
  const [memorialSearchTerm, setMemorialSearchTerm] = useState('');

  const removeFishFavorite = async () => {
    if (!pendingFishRemoval) return;
    const target = pendingFishRemoval;
    try {
      const repository = await getCurrentAquaGuideRepository();
      await repository.updateFavorite({ type: 'species', catalogKey: target.id, favorite: false });
      setWishlistIds(ids => ids.filter(id => id !== target.id));
      setPendingFishRemoval(null);
      if (selectedFish?.id === target.id) {
        setSelectedFish(null);
      }
      showToast(isEn ? 'Removed from species wishlist' : '已从种草图鉴移除');
    } catch {
      showToast(isEn ? 'Could not remove this item. Try again.' : '移除失败，请稍后重试。', 'error');
    }
  };

  // ─── 轮播物种详情弹窗 (就地展现，不跳二级页面) ───
  const [speciesModal, setSpeciesModal] = useState<{
    isOpen: boolean;
    speciesList: Fish[];
    currentIndex: number;
  } | null>(null);

  const openSpeciesModal = (list: Fish[], startIndex: number) => {
    if (!list || list.length === 0) return;
    const safeIndex = Math.max(0, Math.min(startIndex, list.length - 1));
    setSpeciesModal({
      isOpen: true,
      speciesList: list,
      currentIndex: safeIndex,
    });
  };

  const closeSpeciesModal = () => {
    setSpeciesModal(null);
  };

  const nextSpecies = () => {
    setSpeciesModal(prev => {
      if (!prev || prev.speciesList.length <= 1) return prev;
      return {
        ...prev,
        currentIndex: (prev.currentIndex + 1) % prev.speciesList.length,
      };
    });
  };

  const prevSpecies = () => {
    setSpeciesModal(prev => {
      if (!prev || prev.speciesList.length <= 1) return prev;
      return {
        ...prev,
        currentIndex: (prev.currentIndex - 1 + prev.speciesList.length) % prev.speciesList.length,
      };
    });
  };

  useEffect(() => {
    if (!speciesModal?.isOpen) return;

    const originalOverflow = document.body.style.overflow;
    const originalTouchAction = document.body.style.touchAction;
    document.body.style.overflow = 'hidden';
    document.body.style.touchAction = 'none';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeSpeciesModal();
      if (e.key === 'ArrowRight') nextSpecies();
      if (e.key === 'ArrowLeft') prevSpecies();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
      document.body.style.touchAction = originalTouchAction;
    };
  }, [speciesModal?.isOpen]);

  useEffect(() => {
    let cancelled = false;
    const refresh = async () => {
      try {
        const overview = await loadCurrentCollectionOverview();
        if (!cancelled) {
          setWishlistIds(overview.wishlistIds);
          setCareFavorites(overview.careFavorites);
          setMemorials(overview.memorials);
          setAchievements(overview.achievements);
          setHistoryLoadState('ready');
          setHistorySummary({
            current: overview.history.currentSpeciesIds.length,
            ever: overview.history.speciesEverKeptIds.length,
            events: overview.history.events.length,
          });
          setHistorySpeciesIds(overview.history.speciesEverKeptIds);
          setCurrentSpeciesIds(overview.history.currentSpeciesIds);
          setKeepingEvents(overview.history.events || []);
          setActiveCohorts(overview.history.activeCohorts || []);
        }
      } catch {
        if (!cancelled) {
          setWishlistIds([]);
          setCareFavorites({});
          setMemorials([]);
          setAchievements([]);
          setHistoryLoadState('error');
          setHistorySummary({ current: 0, ever: 0, events: 0 });
          setHistorySpeciesIds([]);
          setCurrentSpeciesIds([]);
          setKeepingEvents([]);
          setActiveCohorts([]);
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

  const wishlistFishes = useMemo(() => [...wishlistIds]
    .reverse()
    .map(id => fishData.find(fish => fish.id === id))
    .filter((fish): fish is (typeof fishData)[number] => Boolean(fish)), [wishlistIds]);

  const careTopics = useMemo(() => Object.values(careFavorites)
    .sort((a, b) => new Date(b.favoritedAt).getTime() - new Date(a.favoritedAt).getTime())
    .map(favorite => careTopicsData.find(topic => topic.id === favorite.id))
    .filter((topic): topic is (typeof careTopicsData)[number] => Boolean(topic)), [careFavorites]);

  const recentMemorials = memorials.slice(0, 4);

  // ─── 聚合生命履历时间轴 (按年月日竖向排列新增与离世) ───
  const timelineDays = useMemo(() => {
    const dayMap = new Map<string, {
      dateStr: string;
      dateFormatted: string;
      relativeLabel: string;
      added: Array<{ fishId: string; name: string; quantity: number; aquariumName?: string }>;
      deceased: Array<{ fishId: string; name: string; quantity: number; reason?: string }>;
    }>();

    const getOrCreate = (dateKey: string) => {
      let entry = dayMap.get(dateKey);
      if (!entry) {
        const d = new Date(dateKey);
        const dateFormatted = !isNaN(d.getTime())
          ? new Intl.DateTimeFormat(isEn ? 'en-US' : 'zh-CN', { year: 'numeric', month: 'long', day: 'numeric' }).format(d)
          : dateKey;
        entry = {
          dateStr: dateKey,
          dateFormatted,
          relativeLabel: '',
          added: [],
          deceased: [],
        };
        dayMap.set(dateKey, entry);
      }
      return entry;
    };

    // 1. 离世记录 (Memorials)
    memorials.forEach(mem => {
      const dateKey = (mem.date || '').slice(0, 10);
      if (!dateKey) return;
      const fish = fishData.find(f => f.id === mem.fishId);
      const name = fish ? fish.name : '未知生物';
      const entry = getOrCreate(dateKey);
      entry.deceased.push({
        fishId: mem.fishId,
        name,
        quantity: 1,
        reason: mem.reason || mem.observation || (isEn ? 'Passed peacefully' : '寿终告别'),
      });
    });

    // 2. 入缸记录 (keepingEvents: species_added)
    keepingEvents.forEach(evt => {
      if (evt.eventType === 'species_added') {
        const dateKey = (evt.occurredAt || '').slice(0, 10);
        if (!dateKey) return;
        const entry = getOrCreate(dateKey);
        evt.speciesIds.forEach(spId => {
          const fish = fishData.find(f => f.id === spId);
          const name = fish ? fish.name : '新入生物';
          const qty = Number(evt.payload?.quantity) || 1;
          entry.added.push({
            fishId: spId,
            name,
            quantity: qty,
            aquariumName: evt.aquariumName,
          });
        });
      }
    });

    // 3. 在养队列 (activeCohorts) 初始入缸补充
    activeCohorts.forEach(cohort => {
      const dateKey = (cohort.entryDate || '').slice(0, 10);
      if (!dateKey) return;
      const entry = getOrCreate(dateKey);
      const fish = fishData.find(f => f.id === cohort.speciesId);
      const name = fish ? fish.name : '在养生物';
      const exists = entry.added.some(a => a.fishId === cohort.speciesId);
      if (!exists) {
        entry.added.push({
          fishId: cohort.speciesId,
          name,
          quantity: cohort.quantity || 1,
          aquariumName: cohort.aquariumName,
        });
      }
    });

    const list = Array.from(dayMap.values())
      .filter(item => item.added.length > 0 || item.deceased.length > 0)
      .sort((a, b) => new Date(b.dateStr).getTime() - new Date(a.dateStr).getTime());

    return list.slice(0, 5);
  }, [activeCohorts, isEn, keepingEvents, memorials]);

  // ─── 方案 2: 月度编年档案盒 (Monthly Journal) ───
  const timelineMonths = useMemo(() => {
    const monthMap = new Map<string, {
      monthKey: string;
      monthTitle: string;
      addedCount: number;
      deceasedCount: number;
      speciesList: Array<{ fish: Fish | undefined; name: string; isDeceased: boolean; count: number }>;
      events: Array<{ date: string; title: string; subtitle: string; isDeceased: boolean; qty: number; fish?: Fish }>;
    }>();

    timelineDays.forEach(day => {
      const monthKey = day.dateStr.slice(0, 7);
      const d = new Date(day.dateStr);
      const monthTitle = !isNaN(d.getTime())
        ? new Intl.DateTimeFormat(isEn ? 'en-US' : 'zh-CN', { year: 'numeric', month: 'long' }).format(d)
        : monthKey;

      if (!monthMap.has(monthKey)) {
        monthMap.set(monthKey, {
          monthKey,
          monthTitle,
          addedCount: 0,
          deceasedCount: 0,
          speciesList: [],
          events: [],
        });
      }
      const m = monthMap.get(monthKey)!;

      day.added.forEach(item => {
        m.addedCount += item.quantity;
        const fish = fishData.find(f => f.id === item.fishId);
        m.speciesList.push({ fish, name: item.name, isDeceased: false, count: item.quantity });
        m.events.push({
          date: day.dateFormatted,
          title: fish?.name || item.name,
          subtitle: item.aquariumName ? `入驻 · ${item.aquariumName}` : '新入在养',
          isDeceased: false,
          qty: item.quantity,
          fish,
        });
      });

      day.deceased.forEach(item => {
        m.deceasedCount += item.quantity;
        const fish = fishData.find(f => f.id === item.fishId);
        m.speciesList.push({ fish, name: item.name, isDeceased: true, count: item.quantity });
        m.events.push({
          date: day.dateFormatted,
          title: fish?.name || item.name,
          subtitle: `离世 · ${item.reason || '生息告别'}`,
          isDeceased: true,
          qty: item.quantity,
          fish,
        });
      });
    });

    return Array.from(monthMap.values()).sort((a, b) => b.monthKey.localeCompare(a.monthKey));
  }, [timelineDays, isEn]);

  // ─── 方案 3: 生息陪伴图谱 (Species Lifespan Matrix) ───
  const speciesLifespans = useMemo(() => {
    const map = new Map<string, {
      speciesId: string;
      fish?: Fish;
      name: string;
      isCurrent: boolean;
      startDate: string;
      endDate?: string;
      daysKept: number;
      aquariumName: string;
      quantity: number;
      memorialReason?: string;
    }>();

    activeCohorts.forEach(cohort => {
      const fish = fishData.find(f => f.id === cohort.speciesId);
      const startMs = new Date(cohort.entryDate).getTime();
      const days = !isNaN(startMs) ? Math.max(1, Math.floor((Date.now() - startMs) / 86400000)) : 30;
      map.set(cohort.speciesId, {
        speciesId: cohort.speciesId,
        fish,
        name: fish?.name || '缸内生物',
        isCurrent: true,
        startDate: cohort.entryDate.slice(0, 10),
        daysKept: days,
        aquariumName: cohort.aquariumName || '主水族缸',
        quantity: cohort.quantity || 1,
      });
    });

    memorials.forEach(mem => {
      const fish = fishData.find(f => f.id === mem.fishId);
      const endMs = new Date(mem.date).getTime();
      const startMs = endMs - 90 * 86400000;
      const days = 90;
      map.set(`mem-${mem.id}`, {
        speciesId: mem.fishId,
        fish,
        name: fish?.name || '生灵印记',
        isCurrent: false,
        startDate: new Date(startMs).toISOString().slice(0, 10),
        endDate: mem.date.slice(0, 10),
        daysKept: days,
        aquariumName: '曾栖居水族',
        quantity: 1,
        memorialReason: mem.reason || mem.observation || '生老自然',
      });
    });

    return Array.from(map.values()).slice(0, 8);
  }, [activeCohorts, memorials]);
  const achievementPreviews = useMemo(() => {
    const unlocked = [...achievements].reverse().filter(item => item.unlocked);
    const locked = [...achievements]
      .filter(item => !item.unlocked)
      .sort((a, b) => (b.current / b.target) - (a.current / a.target));
    return [...unlocked, ...locked]
      .filter((item, index, items) => items.findIndex(candidate => candidate.id === item.id) === index)
      .slice(0, 4);
  }, [achievements]);

  const [isHeaderScrolled, setIsHeaderScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const top = window.scrollY || document.documentElement.scrollTop || 0;
      setIsHeaderScrolled(top > 180);
    };
    window.addEventListener('scroll', handleScroll, { passive: true, capture: true });
    return () => {
      window.removeEventListener('scroll', handleScroll, { capture: true });
    };
  }, []);

  const moduleMeta: Record<CollectionModule, {
    title: string;
    shortLabel: string;
    description: string;
    countLabel: string;
    icon: ReactNode;
    accentClass: string;
  }> = {
    wishlist: {
      title: isEn ? 'Species Wishlist' : '种草图鉴',
      shortLabel: isEn ? 'Wishlist' : '种草',
      description: isEn ? 'Species you saved for a closer look before deciding what belongs in your tank.' : '把感兴趣的生物先放在这里，再决定是否适合你的鱼缸。',
      countLabel: isEn ? `${wishlistIds.length} saved` : `${wishlistIds.length} 种`,
      icon: <Heart className="h-4 w-4" />,
      accentClass: 'text-rose-600',
    },
    care: {
      title: isEn ? 'Saved Care' : '养护收藏',
      shortLabel: isEn ? 'Care' : '养护',
      description: isEn ? 'Keep the care guides you want to return to during real aquarium maintenance.' : '把真正会反复查看的养护指南收进来，维护时直接继续。',
      countLabel: isEn ? `${Object.keys(careFavorites).length} guides` : `${Object.keys(careFavorites).length} 篇`,
      icon: <BookOpenCheck className="h-4 w-4" />,
      accentClass: 'text-sky-700',
    },
    memorial: {
      title: isEn ? 'Life Memorials' : '生命纪念',
      shortLabel: isEn ? 'Memorials' : '纪念',
      description: isEn ? 'A quiet record of lives that were part of your aquarium and what you learned from them.' : '记录曾经生活在缸里的生命，以及留下来的观察与复盘。',
      countLabel: isEn ? `${memorials.length} records` : `${memorials.length} 条`,
      icon: <Skull className="h-4 w-4" />,
      accentClass: 'text-stone-600',
    },
    achievements: {
      title: isEn ? 'Aquarium Milestones' : '成长勋章',
      shortLabel: isEn ? 'Badges' : '勋章',
      description: isEn ? 'Milestones earned from real aquarium care, not decorative points.' : '根据真实养缸行为形成的里程碑，不做无意义的积分装饰。',
      countLabel: isEn ? `${achievements.filter(item => item.unlocked).length} unlocked` : `${achievements.filter(item => item.unlocked).length} 枚已解锁`,
      icon: <Medal className="h-4 w-4" />,
      accentClass: 'text-amber-700',
    },
  };

  const formatDate = (value: string) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat(isEn ? 'en' : 'zh-CN', { month: 'short', day: 'numeric' }).format(date);
  };

  const openItem = (module: CollectionModule, itemId: string) => {
    if (module === 'memorial') {
      navigate(`/collection/memorial/${encodeURIComponent(itemId)}`);
      return;
    }
    navigate(`${moduleRoutes[module]}?item=${encodeURIComponent(itemId)}`);
  };

  const renderCentralContent = (module: CollectionModule) => {
    if (module === 'wishlist') {
      if (!wishlistFishes.length) {
        return <EmptyState icon={<Heart className="h-6 w-6" />} title={isEn ? 'Nothing saved yet' : '还没有种草生物'} description={isEn ? 'Save species from the atlas and they will surface here.' : '从图鉴收藏感兴趣的生物后，它们会出现在中央。'} />;
      }
      return (
        <div className="grid min-w-0 gap-3 sm:grid-cols-2">
          {wishlistFishes.map(fish => (
            <button
              key={fish.id}
              type="button"
              onClick={() => openItem('wishlist', fish.id)}
              data-preview-item="wishlist"
              data-preview-id={fish.id}
              className="group flex min-w-0 items-center gap-3 rounded-[22px] border border-white/80 bg-white/78 p-3 text-left shadow-sm transition-all hover:-translate-y-1 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
            >
              <span className="flex h-[88px] w-[116px] shrink-0 items-center justify-center overflow-hidden rounded-[18px] bg-white/90">
                <ResilientImage src={getSpeciesVisualSources(fish).thumbnail} alt={fish.name} className={`h-full w-full object-contain p-[6%] ${getSpeciesImageClass(fish)}`} loading="lazy" decoding="async" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-black text-ink">{fish.name}</span>
                <span className="mt-1 block truncate text-[11px] font-semibold text-ink/48">{fish.scientificName}</span>
                <span className="mt-3 inline-flex rounded-full bg-rose-50 px-2.5 py-1 text-[10px] font-black text-rose-600">{fish.category}</span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-ink/28 transition-transform group-hover:translate-x-1" />
            </button>
          ))}
        </div>
      );
    }

    if (module === 'care') {
      if (!careTopics.length) {
        return <EmptyState icon={<BookOpenCheck className="h-6 w-6" />} title={isEn ? 'No saved guides yet' : '还没有养护收藏'} description={isEn ? 'Favorite useful care guides and they will stay ready here.' : '把常用的养护指南收藏起来，之后可以从这里继续。'} />;
      }
      return (
        <div className="grid min-w-0 gap-3 sm:grid-cols-2">
          {careTopics.map(topic => (
            <button
              key={topic.id}
              type="button"
              onClick={() => openItem('care', topic.id)}
              data-preview-item="care"
              data-preview-id={topic.id}
              className="group overflow-hidden rounded-[22px] border border-white/80 bg-white/78 text-left shadow-sm transition-all hover:-translate-y-1 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <span className="block h-[120px] overflow-hidden bg-white/70">
                <ResilientImage src={getCareVisualSources(topic.imageUrl).thumbnail} alt={topic.title} className="h-full w-full object-cover" loading="lazy" decoding="async" />
              </span>
              <span className="block p-3.5">
                <span className="flex items-center justify-between gap-2">
                  <span className="line-clamp-1 text-[14px] font-black text-ink">{topic.title}</span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-ink/28 transition-transform group-hover:translate-x-1" />
                </span>
                <span className="mt-1.5 line-clamp-2 text-[11px] font-semibold leading-5 text-ink/50">{topic.summary}</span>
                <span className="mt-3 inline-flex rounded-full bg-sky-50 px-2.5 py-1 text-[10px] font-black text-sky-700">{topic.category}</span>
              </span>
            </button>
          ))}
        </div>
      );
    }

    if (module === 'memorial') {
      if (!recentMemorials.length) {
        return <EmptyState icon={<Skull className="h-6 w-6" />} title={isEn ? 'No memorial records' : '还没有生命纪念'} description={isEn ? 'Memorial entries appear only from real aquarium records.' : '只有真实记录过的生命纪念才会出现在这里。'} />;
      }
      return (
        <div className="grid min-w-0 gap-3 sm:grid-cols-2">
          {recentMemorials.map(record => {
            const fish = fishData.find(item => item.id === record.fishId);
            return (
              <button
                key={record.id}
                type="button"
                onClick={() => openItem('memorial', record.id)}
                data-preview-item="memorial"
                data-preview-id={record.id}
                className="group flex min-h-[132px] items-center gap-4 rounded-[22px] border border-white/80 bg-white/76 p-4 text-left shadow-sm transition-all hover:-translate-y-1 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400"
              >
                <span className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-stone-50">
                  {fish ? <ResilientImage src={getSpeciesVisualSources(fish).thumbnail} alt={fish.name} className={`h-full w-full object-contain p-[8%] grayscale-[20%] ${getSpeciesImageClass(fish)}`} loading="lazy" decoding="async" /> : <Skull className="h-6 w-6 text-stone-400" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-black text-ink">{fish?.name || (isEn ? 'Aquarium resident' : '缸内生物')}</span>
                  <span className="mt-1 block text-[11px] font-bold text-ink/46">{formatDate(record.date)}</span>
                  <span className="mt-2 line-clamp-2 text-[11px] font-semibold leading-5 text-ink/52">{record.reason || record.observation || (isEn ? 'Open the memorial record.' : '打开纪念记录查看详情。')}</span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-ink/28 transition-transform group-hover:translate-x-1" />
              </button>
            );
          })}
        </div>
      );
    }

    return (
      <div className="grid min-w-0 gap-3 sm:grid-cols-2">
        {achievementPreviews.map(item => {
          const AchievementIcon = achievementIcons[item.id] || Medal;
          const progress = Math.max(0, Math.min(100, Math.round((item.current / Math.max(item.target, 1)) * 100)));
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (item.nextAction?.route) navigate(item.nextAction.route);
                else navigate(moduleRoutes.achievements);
              }}
              data-preview-item="achievements"
              data-preview-id={item.id}
              className="group rounded-[22px] border border-white/80 bg-white/78 p-4 text-left shadow-sm transition-all hover:-translate-y-1 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <span className="flex items-start gap-3">
                <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${item.unlocked ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-ink/36'}`}><AchievementIcon className="h-5 w-5" /></span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-[14px] font-black text-ink">{item.title}</span>
                    <span className="shrink-0 text-[10px] font-black text-ink/42">{item.unlocked ? (isEn ? 'Unlocked' : '已解锁') : `${item.current}/${item.target}`}</span>
                  </span>
                  <span className="mt-1 block line-clamp-2 text-[11px] font-semibold leading-5 text-ink/50">{item.description}</span>
                </span>
              </span>
              <span className="mt-4 block h-1.5 overflow-hidden rounded-full bg-black/5"><span className="block h-full rounded-full bg-amber-500 transition-[width]" style={{ width: `${progress}%` }} /></span>
            </button>
          );
        })}
      </div>
    );
  };

  const currentSpeciesSet = useMemo(() => new Set(currentSpeciesIds), [currentSpeciesIds]);

  const historySpecies = useMemo(() => historySpeciesIds
    .map(id => fishData.find(fish => fish.id === id))
    .filter((fish): fish is (typeof fishData)[number] => Boolean(fish))
    .sort((a, b) => Number(currentSpeciesSet.has(b.id)) - Number(currentSpeciesSet.has(a.id)))
    .slice(0, 8), [historySpeciesIds, currentSpeciesSet]);

  const shelf = (module: CollectionModule) => {
    const meta = moduleMeta[module];
    return (
      <section
        data-collection-shelf={module}
        className="rounded-[28px] border border-ink/5 bg-white p-5 shadow-sm"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className={"flex items-center gap-2 text-[12px] font-black " + meta.accentClass}>{meta.icon}{meta.title}</div>
            <p className="mt-1 max-w-[520px] text-[10px] font-semibold leading-5 text-ink/45">{meta.description}</p>
          </div>
          <button
            type="button"
            data-collection-open={module}
            onClick={() => navigate(moduleRoutes[module])}
            className={"inline-flex shrink-0 items-center gap-1 text-[10px] font-black " + meta.accentClass}
          >
            {meta.countLabel}<ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="mt-4">{renderCentralContent(module)}</div>
      </section>
    );
  };

  return (
    <PageShell
      layoutMode="standard"
      maxWidth="max-w-6xl"
      className="collection-hub"
    >
      <div className="flex w-full min-w-0 flex-col gap-5">
      {/* ─── 移动端专属单顶栏：遵循 Header Token，支持下滑紧凑收缩与吸顶常驻 ─── */}
      <div className={cn(
        "collection-mobile-header sticky top-0 z-40 flex md:hidden items-center justify-between gap-2 bg-white/95 backdrop-blur-md transition-all duration-300 w-full",
        isHeaderScrolled
          ? "py-1.5 px-0 shadow-sm border-b border-slate-200"
          : "py-2 px-0 mb-1 border-b border-slate-100"
      )}>
        <div className="flex items-center gap-1.5 shrink-0">
          <span className={cn(
            "flex shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-800 transition-all",
            isHeaderScrolled ? "h-5.5 w-5.5" : "h-6.5 w-6.5"
          )}>
            <BookHeart className={isHeaderScrolled ? "h-3 w-3 text-[#1E3F4B]" : "h-3.5 w-3.5 text-[#1E3F4B]"} />
          </span>
          <span className="font-serif font-bold text-slate-900 tracking-tight whitespace-nowrap transition-all">
            {isEn ? 'Collection' : '我的水族册'}
          </span>
          <span className="font-mono rounded-full bg-slate-100 px-1.5 py-0.2 text-[10px] font-medium text-slate-500 border border-slate-200/60">
            {isEn ? '3 Modules' : '3 大模块'}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsExploreDrawerOpen(true)}
            aria-label={isEn ? 'Explore Species' : '探索物种'}
            title={isEn ? 'Explore Species' : '探索物种'}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-2xs hover:bg-slate-50 active:scale-95 transition-all cursor-pointer"
          >
            <Compass className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsWishlistDrawerOpen(true)}
            aria-label={isEn ? 'Wishlist' : '种草清单'}
            title={isEn ? 'Wishlist' : '种草清单'}
            className={cn(
              "relative flex h-8 w-8 items-center justify-center rounded-full border shadow-2xs active:scale-95 transition-all cursor-pointer",
              isWishlistDrawerOpen
                ? "border-[#1E3F4B] bg-[#EFF6F8] text-[#1E3F4B]"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            )}
          >
            <Heart className={cn("h-4 w-4", wishlistIds.length > 0 ? "fill-rose-500 text-rose-500" : "text-slate-700")} />
            {wishlistIds.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-rose-500 text-[8.5px] font-mono font-bold text-white">
                {wishlistIds.length}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={openSettings}
            aria-label={t('common.settings')}
            title={t('common.settings')}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-2xs hover:bg-slate-50 active:scale-95 transition-all cursor-pointer"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* ─── 1. 水族册三大核心模块展台 (第一屏必见 · 点击就地切换下方内容) ─── */}
      <section data-collection-modules-hub className="w-full">
        <div className="grid grid-cols-3 gap-2 sm:gap-3.5">
          {/* Card 1: 种草图鉴 (Wishlist) */}
          <button
            type="button"
            data-module-card="wishlist"
            onClick={() => setActiveModule('wishlist')}
            className={cn(
              "group relative flex flex-col justify-between rounded-[20px] sm:rounded-[22px] p-3 sm:p-4 text-left shadow-2xs transition-all cursor-pointer overflow-hidden min-h-[142px]",
              activeModule === 'wishlist'
                ? "border-2 border-[#1E3F4B] bg-[#EFF6F8]/80 ring-2 ring-[#1E3F4B]/15 shadow-sm"
                : "border border-slate-200/90 bg-white hover:border-[#1E3F4B]/40 hover:shadow-sm"
            )}
          >
            <div className="flex items-center justify-between w-full">
              <span className={cn(
                "flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border shadow-2xs transition-colors",
                activeModule === 'wishlist'
                  ? "bg-[#1E3F4B] text-white border-[#1E3F4B]"
                  : "bg-rose-50 text-rose-600 border-rose-100"
              )}>
                <Heart className={cn("h-4 w-4", activeModule === 'wishlist' ? "fill-white/30" : "fill-rose-500/20")} />
              </span>
              <span className={cn(
                "font-mono text-[10px] font-bold px-2 py-0.5 rounded-full border transition-colors",
                activeModule === 'wishlist'
                  ? "bg-[#1E3F4B] text-white border-[#1E3F4B]"
                  : "bg-slate-100 text-slate-700 border-slate-200/60"
              )}>
                {wishlistIds.length} 种
              </span>
            </div>
            <div className="mt-2">
              <div className="font-serif text-[14px] sm:text-[15px] font-bold text-slate-900 group-hover:text-[#1E3F4B] transition-colors">
                {isEn ? 'Wishlist' : '种草图鉴'}
              </div>
              <div className="text-[10px] text-slate-500 truncate mt-0.5">
                {isEn ? 'Target species candidates' : '意向物种入缸候选'}
              </div>
            </div>
            {/* Visual preview avatars */}
            <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between">
              <div className="flex -space-x-1.5 overflow-hidden">
                {wishlistFishes.slice(0, 3).map(fish => (
                  <span key={fish.id} className="inline-block h-6 w-6 rounded-full ring-2 ring-white bg-slate-50 overflow-hidden p-0.5 shrink-0">
                    <ResilientImage src={getSpeciesVisualSources(fish).thumbnail} alt={fish.name} className="h-full w-full object-contain" />
                  </span>
                ))}
                {wishlistFishes.length === 0 && (
                  <span className="text-[10px] font-medium text-slate-400">暂无收藏物种</span>
                )}
              </div>
              <span className={cn(
                "text-[10px] font-bold px-1.5 py-0.5 rounded-md transition-colors",
                activeModule === 'wishlist' ? "bg-[#1E3F4B] text-white shadow-2xs" : "bg-rose-50/80 text-rose-600/90"
              )}>
                {activeModule === 'wishlist' ? (isEn ? 'Active' : '已展开') : (isEn ? 'Candidates' : '入缸候选')}
              </span>
            </div>
          </button>

          {/* Card 2: 养护收藏 (Care) */}
          <button
            type="button"
            data-module-card="care"
            onClick={() => setActiveModule('care')}
            className={cn(
              "group relative flex flex-col justify-between rounded-[20px] sm:rounded-[22px] p-3 sm:p-4 text-left shadow-2xs transition-all cursor-pointer overflow-hidden min-h-[142px]",
              activeModule === 'care'
                ? "border-2 border-[#1E3F4B] bg-[#EFF6F8]/80 ring-2 ring-[#1E3F4B]/15 shadow-sm"
                : "border border-slate-200/90 bg-white hover:border-[#1E3F4B]/40 hover:shadow-sm"
            )}
          >
            <div className="flex items-center justify-between w-full">
              <span className={cn(
                "flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border shadow-2xs transition-colors",
                activeModule === 'care'
                  ? "bg-[#1E3F4B] text-white border-[#1E3F4B]"
                  : "bg-sky-50 text-sky-700 border-sky-100"
              )}>
                <BookOpenCheck className="h-4 w-4" />
              </span>
              <span className={cn(
                "font-mono text-[10px] font-bold px-2 py-0.5 rounded-full border transition-colors",
                activeModule === 'care'
                  ? "bg-[#1E3F4B] text-white border-[#1E3F4B]"
                  : "bg-slate-100 text-slate-700 border-slate-200/60"
              )}>
                {Object.keys(careFavorites).length} 篇
              </span>
            </div>
            <div className="mt-2">
              <div className="font-serif text-[14px] sm:text-[15px] font-bold text-slate-900 group-hover:text-[#1E3F4B] transition-colors">
                {isEn ? 'Care Guide' : '养护收藏'}
              </div>
              <div className="text-[10px] text-slate-500 truncate mt-0.5">
                {isEn ? 'Essential guides & SOP' : '水质防病调理档案'}
              </div>
            </div>
            <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between">
              <div className="flex -space-x-1.5 overflow-hidden">
                {careTopics.slice(0, 3).map(topic => (
                  <span key={topic.id} className="inline-block h-6 w-6 rounded-full ring-2 ring-white bg-slate-50 overflow-hidden shrink-0">
                    <ResilientImage src={getCareVisualSources(topic.imageUrl).thumbnail} alt={topic.title} className="h-full w-full object-cover" />
                  </span>
                ))}
                {careTopics.length === 0 && (
                  <span className="text-[10px] font-medium text-slate-400">暂无收藏指南</span>
                )}
              </div>
              <span className={cn(
                "text-[10px] font-bold px-1.5 py-0.5 rounded-md transition-colors",
                activeModule === 'care' ? "bg-[#1E3F4B] text-white shadow-2xs" : "bg-sky-50/80 text-sky-700/90"
              )}>
                {activeModule === 'care' ? (isEn ? 'Active' : '已展开') : (isEn ? 'Handbook' : '实战锦囊')}
              </span>
            </div>
          </button>

          {/* Card 3: 生命纪念 (Memorial) */}
          <button
            type="button"
            data-module-card="memorial"
            onClick={() => setActiveModule('memorial')}
            className={cn(
              "group relative flex flex-col justify-between rounded-[20px] sm:rounded-[22px] p-3 sm:p-4 text-left shadow-2xs transition-all cursor-pointer overflow-hidden min-h-[142px]",
              activeModule === 'memorial'
                ? "border-2 border-[#1E3F4B] bg-[#EFF6F8]/80 ring-2 ring-[#1E3F4B]/15 shadow-sm"
                : "border border-slate-200/90 bg-white hover:border-[#1E3F4B]/40 hover:shadow-sm"
            )}
          >
            <div className="flex items-center justify-between w-full">
              <span className={cn(
                "flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border shadow-2xs text-sm transition-colors",
                activeModule === 'memorial'
                  ? "bg-[#1E3F4B] text-white border-[#1E3F4B]"
                  : "bg-stone-100 text-stone-600 border-stone-200"
              )}>
                🕯️
              </span>
              <span className={cn(
                "font-mono text-[10px] font-bold px-2 py-0.5 rounded-full border transition-colors",
                activeModule === 'memorial'
                  ? "bg-[#1E3F4B] text-white border-[#1E3F4B]"
                  : "bg-slate-100 text-slate-700 border-slate-200/60"
              )}>
                {memorials.length} 条
              </span>
            </div>
            <div className="mt-2">
              <div className="font-serif text-[14px] sm:text-[15px] font-bold text-slate-900 group-hover:text-[#1E3F4B] transition-colors">
                {isEn ? 'Memorials' : '生命纪念'}
              </div>
              <div className="text-[10px] text-slate-500 truncate mt-0.5">
                {isEn ? 'Silent records & memories' : '生息留痕与守护复盘'}
              </div>
            </div>
            <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[10px] text-stone-500 font-serif italic truncate max-w-[100px]">
                {memorials.length > 0 ? (recentMemorials[0]?.reason || '岁月流转') : '铭刻生命轨迹'}
              </span>
              <span className={cn(
                "text-[10px] font-bold px-1.5 py-0.5 rounded-md transition-colors",
                activeModule === 'memorial' ? "bg-[#1E3F4B] text-white shadow-2xs" : "bg-stone-100/80 text-stone-700/90"
              )}>
                {activeModule === 'memorial' ? (isEn ? 'Active' : '已展开') : (isEn ? 'Memories' : '忆长明')}
              </span>
            </div>
          </button>
        </div>
      </section>

      {/* ─── Standard Editorial Header (桌面端完整保留无卡片流式外部大标题) ─── */}
      <StandardSubpageHeader
        className="hidden md:flex"
        variant="external"
        hideBackButton={false}
        backFallbackPath="/aquarium"
        eyebrow={
          <>
            <span className="sm:hidden">{isEn ? 'Collection' : '水族私家掌中书'}</span>
            <span className="hidden sm:inline">{isEn ? 'PERSONAL NATURAL ARCHIVE · 收藏与历史' : '水族私家掌中书 · 收藏中心'}</span>
          </>
        }
        title={
          <>
            <span className="sm:hidden">{isEn ? 'Living Heritage' : '典藏水族印记'}</span>
            <span className="hidden sm:inline">{isEn ? 'Record every creature that swims into your life' : '记录每一尾游进你生命的生灵'}</span>
          </>
        }
        subtitle={
          <span className="hidden sm:inline">
            {isEn
              ? 'A serene personal natural archive of the species you have kept, the care wisdom you gathered, and the milestones passed.'
              : '把我养过的物种、珍藏过的养护心得与静谧时光，慢慢沉淀为一本专属于你的水族私家掌中书。'}
          </span>
        }
        actions={
          <>
            <button
              type="button"
              onClick={() => setIsExploreDrawerOpen(true)}
              className="interactive-tank-tool cursor-pointer"
            >
              <Compass className="h-4 w-4 text-emerald-700" />
              <span>
                <span className="sm:hidden">{isEn ? 'Explore' : '探索物种'}</span>
                <span className="hidden sm:inline">{isEn ? 'Browse Species' : '探索新物种'}</span>
              </span>
            </button>
            <button
              type="button"
              onClick={() => setIsWishlistDrawerOpen(true)}
              className="interactive-tank-tool cursor-pointer"
            >
              <Sparkles className="h-4 w-4 text-emerald-700" />
              <span>
                <span className="sm:hidden">{isEn ? 'Wishlist' : '心愿清单'}</span>
                <span className="hidden sm:inline">{isEn ? 'Species Wishlist' : '种草图鉴'}</span>
              </span>
            </button>
            <button
              type="button"
              onClick={openSettings}
              className="interactive-tank-tool cursor-pointer"
            >
              <Settings className="h-4 w-4 text-slate-700" />
              <span>
                <span className="sm:hidden">{isEn ? 'Settings' : '设置'}</span>
                <span className="hidden sm:inline">{t('common.settings')}</span>
              </span>
            </button>
          </>
        }
      />

      {/* ─── 2. 点击大模块就地展开展示相应内容 (默认展示种草图鉴) ─── */}
      <section data-collection-active-module-content className="w-full">
        {/* Module 1: 种草图鉴 (Wishlist - 标本台设计：小图封面 + 物种标签 + 标本编号) */}
        {activeModule === 'wishlist' && (
          wishlistFishes.length > 0 ? (
            <div className="space-y-3">
              <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-3.5" aria-label={isEn ? 'Species Wishlist Specimens' : '种草标本台'}>
                {wishlistFishes.map((fish, idx) => {
                  const specimenTags = getSpecimenTags(fish);
                  return (
                    <article
                      key={fish.id}
                      id={"collection-wishlist-" + fish.id}
                      tabIndex={0}
                      onClick={() => setSelectedFish(fish)}
                      className="specimen-card group relative flex flex-col justify-between rounded-[22px] border border-slate-200/90 bg-white p-3 sm:p-3.5 shadow-2xs hover:border-[#1E3F4B]/35 hover:shadow-sm transition-all text-left overflow-hidden cursor-pointer"
                    >
                      {/* 小图封面容器 */}
                      <div className="relative w-full h-[112px] sm:h-[126px] rounded-[16px] bg-gradient-to-b from-slate-50 to-slate-100/70 border border-slate-150/70 flex items-center justify-center p-2 overflow-hidden shrink-0">
                        {/* 标本状态印章 seal-tag */}
                        <span className="absolute top-2 left-2 z-10 inline-flex items-center gap-1 rounded-full bg-white/92 backdrop-blur-xs px-2 py-0.5 text-[9px] font-bold text-slate-700 border border-slate-200/80 shadow-2xs">
                          <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                          {fish.difficulty === 'Easy' ? (isEn ? 'Beginner' : '新手适宜') : (isEn ? 'Intermediate' : '进阶')}
                        </span>

                        {/* 右上角移除种草快捷按钮 */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPendingFishRemoval(fish);
                          }}
                          className="absolute top-2 right-2 z-10 flex h-6.5 w-6.5 items-center justify-center rounded-full bg-white/92 text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors shadow-2xs cursor-pointer border border-slate-200/80"
                          title={isEn ? 'Remove from wishlist' : '移除种草'}
                        >
                          <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500" />
                        </button>

                        <ResilientImage
                          src={getSpeciesVisualSources(fish).thumbnail}
                          srcSet={`${getSpeciesVisualSources(fish).thumbnail} 256w, ${getSpeciesVisualSources(fish).detail} 768w`}
                          sizes="(max-width: 430px) 44vw, 200px"
                          alt={fish.name}
                          className={`max-h-[82px] w-auto max-w-[85%] object-contain drop-shadow-sm transition-transform duration-200 group-hover:scale-105 ${getSpeciesImageClass(fish)}`}
                          loading="lazy"
                          decoding="async"
                        />
                      </div>

                      {/* 标本编号与名称 */}
                      <div className="mt-2.5 flex-1 min-w-0">
                        <div className="font-mono text-[9px] font-bold tracking-wider text-slate-400 uppercase">
                          SPECIMEN · #{String(idx + 1).padStart(2, '0')}
                        </div>
                        <div className="mt-0.5 truncate text-[14.5px] font-extrabold text-slate-900 group-hover:text-[#1E3F4B] transition-colors">
                          {fish.name}
                        </div>
                        <div className="truncate text-[10.5px] italic text-slate-400">
                          {fish.scientificName || fish.category}
                        </div>
                      </div>

                      {/* 物种规范标签组 */}
                      <div className="mt-2.5 pt-2 border-t border-slate-100 flex flex-wrap gap-1">
                        {specimenTags.map((tag, tIdx) => (
                          <span
                            key={tIdx}
                            className="rounded-[6px] bg-slate-50 border border-slate-200/60 px-1.5 py-0.5 text-[9.5px] font-medium text-slate-600 truncate max-w-full"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </article>
                  );
                })}
              </section>

              {/* 待迎生态位混养推演操作栏 */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-[20px] border border-slate-200/90 bg-white p-3.5 sm:p-4 shadow-2xs">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-150 shrink-0">
                    <Sparkles className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-[12.5px] font-bold text-slate-900">
                      {isEn ? 'Eco-compatibility Verification' : '待迎生态位混养推演'}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {isEn ? 'Check compatibility between saved wishlist species and current tank' : '一键将心愿单物种批量载入混养演算台，检验兼容性'}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCompatibilitySelection(wishlistIds);
                    navigate(taskRoutes.compatibility.with({ speciesIds: wishlistIds, source: 'collection' }));
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#1E3F4B] text-white px-4 py-2 text-[11.5px] font-bold shadow-xs hover:bg-[#1E3F4B]/90 transition-all cursor-pointer shrink-0"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{isEn ? 'Verify in Sandbox' : '进入混养演算台'}</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <section className="flex flex-col items-center justify-center rounded-[24px] border border-dashed border-slate-200 bg-white/90 px-5 py-12 text-center shadow-2xs">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EFF6F8] text-[#1E3F4B] shadow-2xs mb-3">
                <Heart className="h-6 w-6" />
              </span>
              <h2 className="font-sans text-[18px] font-extrabold text-slate-900 tracking-tight">
                {isEn ? 'No Saved Species Yet' : '还没有种草生物'}
              </h2>
              <p className="mx-auto mt-1.5 max-w-sm text-[12px] font-medium leading-relaxed text-slate-500">
                {isEn
                  ? 'Add species you like to your favorites in the Encyclopedia, and they will show up here.'
                  : '在图鉴中收藏想进一步了解的生物，它会出现在这里。'}
              </p>
              <button
                type="button"
                onClick={() => navigate('/encyclopedia?mode=browse')}
                className="mt-5 inline-flex h-10 items-center justify-center rounded-full bg-[#1E3F4B] px-5 text-[12px] font-bold text-white shadow-xs hover:bg-[#2A5B6C] transition-colors cursor-pointer"
              >
                {isEn ? 'Browse Encyclopedia' : '浏览图鉴'}
              </button>
            </section>
          )
        )}

        {/* Module 2: 养护收藏 (Care - 完整展示海报封面 896:1200 画幅无裁切) */}
        {activeModule === 'care' && (
          <div className="rounded-[22px] border border-slate-200/90 bg-white p-4 sm:p-5 shadow-2xs">
            {/* Header */}
            <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-50 text-sky-700 border border-sky-100 shadow-2xs">
                  <BookOpenCheck className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="font-serif text-[15px] font-bold text-slate-900 tracking-tight flex items-center gap-2">
                    <span>{isEn ? 'Saved Care Guides' : '养护收藏锦囊'}</span>
                    <span className="font-mono text-[11px] font-bold px-2 py-0.2 rounded-full bg-slate-100 text-slate-600">
                      {careTopics.length} 篇
                    </span>
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {isEn ? 'Quickly access essential water chemistry, disease prevention, and tank maintenance SOPs' : '水质防病调理实战档案，完整海报封面直观查阅'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate('/care')}
                className="inline-flex items-center gap-1 text-[11.5px] font-bold text-[#1E3F4B] bg-[#EFF6F8] hover:bg-[#E3EDF1] border border-[#1E3F4B]/15 px-3 py-1.5 rounded-full transition-colors cursor-pointer shrink-0"
              >
                <Compass className="h-3.5 w-3.5" />
                <span>{isEn ? 'Care Encyclopedia' : '养护百科'}</span>
              </button>
            </div>

            {/* Content List: 完整展示封面画廊 */}
            {careTopics.length === 0 ? (
              <div className="py-12 flex flex-col items-center justify-center text-center">
                <div className="h-12 w-12 rounded-full bg-sky-50 text-sky-600 flex items-center justify-center mb-3">
                  <BookOpenCheck className="h-6 w-6 stroke-[1.5]" />
                </div>
                <div className="text-[14px] font-bold text-slate-800">
                  {isEn ? 'No saved care guides yet' : '暂无收藏养护指南'}
                </div>
                <p className="text-[11.5px] text-slate-400 mt-1 max-w-sm">
                  {isEn
                    ? 'Save helpful disease diagnosis and water care guides from the Care Encyclopedia to read anytime.'
                    : '浏览养护百科时收藏关键调理与病理指南，在此快速回查。'}
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/care')}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#1E3F4B] text-white px-5 py-2 text-xs font-bold shadow-xs hover:bg-[#1E3F4B]/90 transition-all cursor-pointer"
                >
                  <BookOpenCheck className="h-3.5 w-3.5" />
                  <span>{isEn ? 'Explore Care Encyclopedia' : '前往养护百科'}</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                {careTopics.map(topic => (
                  <div
                    key={topic.id}
                    onClick={() => navigate(`/care/${topic.id}`)}
                    className="group relative flex flex-col justify-between rounded-[22px] border border-slate-200/90 bg-white p-3 sm:p-3.5 shadow-2xs hover:border-[#1E3F4B]/35 hover:shadow-sm transition-all text-left overflow-hidden cursor-pointer"
                  >
                    {/* Full Cover Poster Box (896:1200 native uncropped aspect ratio) */}
                    <div className="relative w-full aspect-[896/1200] overflow-hidden rounded-[16px] bg-slate-50 border border-slate-150/80 shrink-0">
                      <img
                        src={topic.imageUrl || getCareVisualSources(topic.imageUrl).thumbnail}
                        alt={topic.title}
                        className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-102"
                        loading="lazy"
                      />
                      <span className="absolute top-2 left-2 z-10 inline-flex items-center gap-1 rounded-full bg-white/92 backdrop-blur-xs px-2 py-0.5 text-[9px] font-bold text-sky-800 border border-sky-200/80 shadow-2xs">
                        {topic.category || '养护实战'}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          const next = { ...careFavorites };
                          delete next[topic.id];
                          setCareFavorites(next);
                          void getCurrentAquaGuideRepository().then(repo => repo.updateFavorite({ type: 'care', catalogKey: topic.id, title: topic.title, favorite: false }));
                          showToast(isEn ? 'Removed from saved care guides' : '已取消养护收藏');
                        }}
                        className="absolute top-2 right-2 z-10 flex h-6.5 w-6.5 items-center justify-center rounded-full bg-white/92 text-rose-500 hover:bg-rose-50 transition-colors shadow-2xs cursor-pointer border border-rose-100"
                        title={isEn ? 'Remove from favorites' : '取消收藏'}
                        aria-label={isEn ? 'Remove from favorites' : '取消收藏'}
                      >
                        <Heart className="h-3.5 w-3.5 fill-rose-500" />
                      </button>
                    </div>

                    {/* Card Body */}
                    <div className="mt-2.5 flex-1 min-w-0">
                      <h4 className="font-serif text-[14.5px] font-bold text-slate-900 group-hover:text-[#1E3F4B] transition-colors truncate">
                        {topic.title}
                      </h4>
                      <p className="mt-1 line-clamp-2 text-[10.5px] leading-relaxed text-slate-500 font-medium">
                        {topic.summary || '水族养护与防病实战参考指南'}
                      </p>
                    </div>

                    <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[9.5px] font-mono text-slate-400">
                        SOP 调理方案
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#1E3F4B]">
                        <span>{isEn ? 'Read' : '查看'}</span>
                        <ChevronRight className="h-3 w-3" />
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Module 3: 生命纪念 (Memorial - 包含主动登记死亡留痕入口) */}
        {activeModule === 'memorial' && (
          <div className="rounded-[22px] border border-slate-200/90 bg-white p-4 sm:p-5 shadow-2xs">
            {/* Header with "+ 登记离世" button */}
            <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-stone-100 text-stone-600 border border-stone-200 shadow-2xs text-sm">
                  🕯️
                </span>
                <div>
                  <h3 className="font-serif text-[15px] font-bold text-slate-900 tracking-tight flex items-center gap-2">
                    <span>{isEn ? 'Life Memorials' : '生命纪念留痕'}</span>
                    <span className="font-mono text-[11px] font-bold px-2 py-0.2 rounded-full bg-slate-100 text-slate-600">
                      {memorials.length} 条
                    </span>
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {isEn ? 'Silent records & memories of departed creatures' : '生息留痕与守护复盘，铭刻生命轨迹'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMemorialTargetFish(historySpecies[0] || fishData[0]);
                  setIsRecordMemorialModalOpen(true);
                }}
                className="inline-flex items-center gap-1 text-[11.5px] font-bold text-stone-800 bg-stone-100 hover:bg-stone-200 border border-stone-200 px-3 py-1.5 rounded-full transition-colors cursor-pointer shrink-0"
              >
                <span>🕯️</span>
                <span>{isEn ? 'Record Memorial' : '+ 登记离世物种'}</span>
              </button>
            </div>

            {/* Memorial List */}
            {memorials.length === 0 ? (
              <div className="py-12 flex flex-col items-center justify-center text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-stone-100 text-stone-500 mb-3 text-xl">
                  🕯️
                </span>
                <div className="text-[14px] font-bold text-slate-800">
                  {isEn ? 'No memorial records yet' : '暂无离世纪念记录'}
                </div>
                <p className="text-[11.5px] text-slate-400 mt-1 max-w-sm">
                  {isEn
                    ? 'Records of departed fish and their keeping history will be preserved here peacefully.'
                    : '游鱼沉静，岁月有光。记录物种生老病死，为曾陪伴的生灵保留一份温存记忆。'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setMemorialTargetFish(historySpecies[0] || fishData[0]);
                    setIsRecordMemorialModalOpen(true);
                  }}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-stone-800 text-white px-5 py-2 text-xs font-bold shadow-xs hover:bg-stone-900 transition-all cursor-pointer"
                >
                  <span>🕯️</span>
                  <span>{isEn ? 'Record First Departure' : '立即登记物种离世'}</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {memorials.map(record => {
                  const fish = fishData.find(f => f.id === record.fishId);
                  return (
                    <div
                      key={record.id}
                      className="group relative flex flex-col justify-between rounded-[20px] border border-stone-200/90 bg-stone-50/40 p-3.5 shadow-2xs hover:shadow-sm transition-all text-left"
                    >
                      <div className="flex items-start gap-3">
                        <div className="h-14 w-14 rounded-[14px] bg-white border border-stone-200 flex items-center justify-center p-1 shrink-0 overflow-hidden">
                          {fish ? (
                            <ResilientImage
                              src={getSpeciesVisualSources(fish).thumbnail}
                              alt={fish.name}
                              className={`h-full w-full object-contain grayscale opacity-80 ${getSpeciesImageClass(fish)}`}
                            />
                          ) : (
                            <span className="text-xl">🕯️</span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline justify-between gap-1">
                            <h4 className="font-serif text-[14px] font-bold text-slate-900 truncate">
                              {fish?.name || '生灵印记'}
                            </h4>
                            <span className="text-[9.5px] font-mono text-stone-400 shrink-0">
                              {record.date?.slice(0, 10) || '已留痕'}
                            </span>
                          </div>
                          <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-stone-600 font-medium">
                            {record.reason || record.observation || '生息流转，岁月长留。'}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 pt-2 border-t border-stone-200/70 flex items-center justify-between text-[10px] text-stone-400">
                        <span>{fish?.scientificName || 'Freshwater memorial'}</span>
                        <span className="font-bold text-stone-500">忆长明</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>

      {/* ─── 3. 岁月长河 · 竖向历史履历时间轴 (全宽展示在下方) ─── */}
      <section className="w-full">
        
        {/* ════════ 岁月长河 · 历史履历（提供 3 种展示方案自由切换） ════════ */}
        <div data-collection-shelf="history-timeline" className="rounded-[22px] border border-slate-200/90 bg-white p-4 sm:p-5 shadow-2xs flex flex-col justify-between">
          <div>
            {/* Header: 方案一 时光轴 · 纯净中性风格无标签绿 */}
            <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="text-slate-600 font-bold text-sm">⏳</span>
                <h3 className="font-serif text-[15px] font-bold text-slate-900">
                  {isEn ? 'Keeping History' : '生息变迁 · 历史履历'}
                </h3>
                <span className="text-[9.5px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200/60">
                  {isEn ? 'Timeline' : '纵向时光轴'}
                </span>
              </div>
              <p className="text-[11px] font-medium text-slate-400 hidden sm:block">
                {isEn ? 'Continuous vertical timeline of additions and memorials' : '连续记录迎新与离世轨迹'}
              </p>
            </div>
{/* Empty State */}
            {timelineDays.length === 0 ? (
              <p data-collection-history-empty className="py-6 text-[12px] leading-6 text-slate-500">
                {isEn ? 'No keeping history yet. Add your first species to start a real timeline.' : '还没有真实的养殖记录。添加物种后，这里会按时间展示入缸与生命记录。'}
              </p>
            ) : (
              <>
                {/* ────── 方案一：纵向流式时光轴 (Vertical Timeline) ────── */}
                {historyTimelineStyle === 'timeline' && (
                  <div className="relative pl-5 ml-1 space-y-5 before:absolute before:left-[7px] before:top-2 before:bottom-3 before:w-[2px] before:bg-slate-200/80">
                    {timelineDays.map((day, dIdx) => (
                      <div key={day.dateStr || dIdx} className="relative">
                        {/* Timeline Dot Pin */}
                        <span className={`absolute -left-[23px] top-1.5 h-3.5 w-3.5 rounded-full border-2 border-white shadow-xs ${
                          day.deceased.length > 0 
                            ? 'bg-slate-400 ring-2 ring-slate-150' 
                            : 'bg-[#1E3F4B] ring-2 ring-slate-200'
                        }`} />

                        {/* Date Header */}
                        <div className="flex items-baseline justify-between mb-2">
                          <div className="font-mono text-[12px] font-bold text-slate-900">
                            {day.dateFormatted}
                          </div>
                          <span className={`text-[9.5px] font-bold px-2 py-0.2 rounded-full border ${
                            day.deceased.length > 0 && day.added.length > 0
                              ? 'bg-slate-100 text-slate-700 border-slate-200'
                              : day.deceased.length > 0
                                ? 'bg-rose-50 text-rose-700 border-rose-200'
                                : 'bg-slate-50 text-slate-700 border-slate-200'
                          }`}>
                            {day.deceased.length > 0 && day.added.length > 0
                              ? (isEn ? 'Changes' : '变动交叠')
                              : day.deceased.length > 0
                                ? (isEn ? 'Memorial' : '离世告别')
                                : (isEn ? 'Added' : '迎新入缸')}
                          </span>
                        </div>

                        {/* Vertical Events List */}
                        <div className="space-y-2">
                          {/* Added Species */}
                          {day.added.map((item, aIdx) => {
                            const fish = fishData.find(f => f.id === item.fishId);
                            return (
                              <div
                                key={`add-${aIdx}-${item.fishId}`}
                                onClick={() => fish && setSelectedFish(fish)}
                                className="flex items-center justify-between p-2.5 rounded-xl border border-slate-200/90 bg-white text-left hover:border-slate-300 hover:shadow-2xs transition-all cursor-pointer"
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-50 border border-slate-200/80 shadow-2xs overflow-hidden p-0.5">
                                    {fish ? (
                                      <ResilientImage
                                        src={getSpeciesVisualSources(fish).thumbnail}
                                        alt={item.name}
                                        className={`h-full w-full object-contain p-0.5 ${getSpeciesImageClass(fish)}`}
                                      />
                                    ) : (
                                      <span className="text-sm">🐟</span>
                                    )}
                                  </span>
                                  <div className="min-w-0">
                                    <div className="text-[12px] font-bold text-slate-900 truncate">
                                      {fish?.name || item.name}
                                    </div>
                                    <div className="text-[9.5px] text-slate-500 truncate">
                                      {item.aquariumName ? `入住 · ${item.aquariumName}` : '新入在养'}
                                    </div>
                                  </div>
                                </div>
                                <div className="text-right shrink-0 ml-2">
                                  <span className="inline-flex items-center text-[11px] font-mono font-bold text-slate-800 bg-slate-50 px-2 py-0.5 rounded-md border border-slate-200 shadow-2xs">
                                    +{item.quantity} 尾
                                  </span>
                                </div>
                              </div>
                            );
                          })}

                          {/* Deceased Species */}
                          {day.deceased.map((item, dIdx2) => {
                            const fish = fishData.find(f => f.id === item.fishId);
                            return (
                              <div
                                key={`dec-${dIdx2}-${item.fishId}`}
                                onClick={() => fish && setSelectedFish(fish)}
                                className="flex items-center justify-between p-2.5 rounded-xl border border-rose-100/90 bg-rose-50/40 text-left hover:bg-rose-50/80 transition-colors cursor-pointer"
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white border border-rose-100 shadow-2xs overflow-hidden p-0.5">
                                    {fish ? (
                                      <ResilientImage
                                        src={getSpeciesVisualSources(fish).thumbnail}
                                        alt={item.name}
                                        className={`h-full w-full object-contain p-0.5 grayscale opacity-75 ${getSpeciesImageClass(fish)}`}
                                      />
                                    ) : (
                                      <span className="text-sm">🕯️</span>
                                    )}
                                  </span>
                                  <div className="min-w-0">
                                    <div className="text-[12px] font-bold text-slate-900 truncate">
                                      {fish?.name || item.name}
                                    </div>
                                    <div className="text-[9.5px] text-rose-600 truncate">
                                      离世 · {item.reason || '生息告别'}
                                    </div>
                                  </div>
                                </div>
                                <div className="text-right shrink-0 ml-2">
                                  <span className="inline-flex items-center text-[11px] font-black text-rose-700 bg-white px-2 py-0.5 rounded-md border border-rose-200 shadow-2xs">
                                    -{item.quantity} 尾
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* ────── 方案二：月度编年卷宗盒 (Monthly Journal) ────── */}
                {historyTimelineStyle === 'journal' && (
                  <div className="space-y-3.5">
                    {timelineMonths.map(month => (
                      <div
                        key={month.monthKey}
                        className="rounded-[18px] border border-slate-200/90 bg-white shadow-2xs overflow-hidden"
                      >
                        {/* Month Header Banner */}
                        <div className="flex items-center justify-between px-3.5 py-2.5 bg-gradient-to-r from-slate-50 via-[#EFF6F8]/60 to-slate-50 border-b border-slate-100">
                          <div className="flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-[#1E3F4B]" />
                            <span className="font-serif text-[13.5px] font-bold text-slate-900">
                              {month.monthTitle}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 text-[10px] font-mono">
                            {month.addedCount > 0 && (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200/80 font-bold">
                                迎新 +{month.addedCount}
                              </span>
                            )}
                            {month.deceasedCount > 0 && (
                              <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200/80 font-bold">
                                告别 -{month.deceasedCount}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Creature Badges Strip */}
                        <div className="p-3">
                          <div className="flex items-center gap-2 overflow-x-auto pb-1.5 scrollbar-none">
                            {month.speciesList.map((sp, sIdx) => (
                              <div
                                key={`${sp.name}-${sIdx}`}
                                onClick={() => sp.fish && setSelectedFish(sp.fish)}
                                className={`flex items-center gap-1.5 pl-1.5 pr-2.5 py-1 rounded-full border text-[10.5px] shrink-0 cursor-pointer transition-all ${
                                  sp.isDeceased
                                    ? 'bg-stone-50 border-stone-200 text-stone-600'
                                    : 'bg-emerald-50/60 border-emerald-200/70 text-emerald-900 hover:bg-emerald-100/70'
                                }`}
                              >
                                <span className="h-6 w-6 rounded-full bg-white border border-slate-200/60 overflow-hidden flex items-center justify-center shrink-0">
                                  {sp.fish ? (
                                    <ResilientImage
                                      src={getSpeciesVisualSources(sp.fish).thumbnail}
                                      alt={sp.name}
                                      className={`h-full w-full object-contain ${sp.isDeceased ? 'grayscale opacity-75' : ''}`}
                                    />
                                  ) : (
                                    <span>{sp.isDeceased ? '🕯️' : '🐟'}</span>
                                  )}
                                </span>
                                <span className="font-bold truncate max-w-[80px]">{sp.name}</span>
                                <span className="font-mono text-[9px] opacity-75">
                                  {sp.isDeceased ? `-${sp.count}` : `+${sp.count}`}
                                </span>
                              </div>
                            ))}
                          </div>

                          {/* Event Timeline Entries */}
                          <div className="mt-2.5 pt-2.5 border-t border-slate-100 space-y-1.5">
                            {month.events.slice(0, 3).map((evt, eIdx) => (
                              <div
                                key={eIdx}
                                className="flex items-center justify-between text-[11px] py-1 px-1.5 rounded-md hover:bg-slate-50 transition-colors"
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <span className="text-[10px] font-mono text-slate-400 shrink-0">
                                    {evt.date.slice(5)}
                                  </span>
                                  <span className="font-bold text-slate-800 truncate">
                                    {evt.title}
                                  </span>
                                  <span className="text-[10px] text-slate-400 truncate">
                                    ({evt.subtitle})
                                  </span>
                                </div>
                                <span className={`font-mono font-bold text-[10.5px] shrink-0 ${evt.isDeceased ? 'text-rose-600' : 'text-emerald-700'}`}>
                                  {evt.isDeceased ? `-${evt.qty} 尾` : `+${evt.qty} 尾`}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* ────── 方案三：生息沉浮图谱 (Lifespan Matrix) ────── */}
                {historyTimelineStyle === 'matrix' && (
                  <div className="space-y-3">
                    {speciesLifespans.map(item => (
                      <div
                        key={item.speciesId}
                        onClick={() => item.fish && setSelectedFish(item.fish)}
                        className="rounded-[18px] border border-slate-200/90 bg-white p-3 shadow-2xs hover:border-[#1E3F4B]/30 hover:shadow-sm transition-all cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-3">
                          {/* Left: Avatar + Names */}
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <div className="relative h-12 w-12 rounded-[14px] bg-[#EFF6F8]/70 border border-slate-200/70 p-1 flex items-center justify-center shrink-0 overflow-hidden">
                              {item.fish ? (
                                <ResilientImage
                                  src={getSpeciesVisualSources(item.fish).thumbnail}
                                  alt={item.name}
                                  className={`h-full w-full object-contain ${item.isCurrent ? getSpeciesImageClass(item.fish) : 'grayscale opacity-75'}`}
                                />
                              ) : (
                                <span className="text-lg">{item.isCurrent ? '🐟' : '🕯️'}</span>
                              )}
                              <span className={`absolute bottom-0.5 right-0.5 h-2 w-2 rounded-full border border-white ${item.isCurrent ? 'bg-emerald-500' : 'bg-stone-400'}`} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-baseline gap-1.5">
                                <h4 className="font-serif text-[13.5px] font-bold text-slate-900 truncate">
                                  {item.name}
                                </h4>
                                <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full border shrink-0 ${
                                  item.isCurrent
                                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200/70'
                                    : 'bg-stone-100 text-stone-600 border-stone-200'
                                }`}>
                                  {item.isCurrent ? '在养' : '已告别'}
                                </span>
                              </div>
                              <div className="text-[10px] text-slate-400 truncate mt-0.5">
                                {item.aquariumName} · 历经 {item.daysKept} 天
                              </div>
                            </div>
                          </div>

                          {/* Right: Companionship Days Badge */}
                          <div className="text-right shrink-0">
                            <div className="text-[12px] font-black font-mono text-[#1E3F4B]">
                              {item.daysKept} <span className="text-[9.5px] font-normal text-slate-400">天陪伴</span>
                            </div>
                            <div className="text-[9.5px] font-mono text-slate-400 mt-0.5">
                              {item.startDate.slice(5)} {item.endDate ? `~ ${item.endDate.slice(5)}` : '~ 至今'}
                            </div>
                          </div>
                        </div>

                        {/* Lifespan Visual Track */}
                        <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center gap-2">
                          <span className="text-[9.5px] font-mono text-slate-400 shrink-0">生息轨迹</span>
                          <div className="h-1.5 flex-1 rounded-full bg-slate-100 overflow-hidden relative">
                            <div
                              className={`h-full rounded-full ${item.isCurrent ? 'bg-gradient-to-r from-[#1E3F4B] to-emerald-500' : 'bg-stone-300'}`}
                              style={{ width: `${Math.min(100, Math.max(15, (item.daysKept / 180) * 100))}%` }}
                            />
                          </div>
                          <span className="text-[9.5px] font-bold text-slate-600 shrink-0">
                            {item.isCurrent ? '生息繁衍中' : (item.memorialReason || '岁月静好')}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>

      </section>

      {/* ════════ CANONICAL SPECIES DETAIL DIALOG (还原官方原生物种详情弹窗 · 完整死亡标记联动) ════════ */}
      <SpeciesDetailDialog
        fish={selectedFish}
        open={Boolean(selectedFish)}
        source="atlas"
        imageSrc={selectedFish ? getSpeciesDisplayImage(selectedFish) : ''}
        owned={Boolean(selectedFish && currentSpeciesSet.has(selectedFish.id))}
        inCalculator={false}
        inWishlist={Boolean(selectedFish && wishlistIds.includes(selectedFish.id))}
        onOpenChange={(open) => {
          if (!open) setSelectedFish(null);
        }}
        onRecordDeath={async (fish, input) => {
          try {
            const repository = await getCurrentAquaGuideRepository();
            const result = await saveCollectionMemorialWithInventory(repository, {
              speciesCatalogKey: fish.id,
              date: input.date,
              causeCodes: input.causeCodes,
              reason: input.reason,
              batchId: input.batchId,
              operationId: input.operationId || crypto.randomUUID(),
            });
            const overview = await loadCurrentCollectionOverview();
            setMemorials(overview.memorials);
            setKeepingEvents(overview.history.events || []);
            setHistorySummary({
              current: overview.history.currentSpeciesIds.length,
              ever: overview.history.speciesEverKeptIds.length,
              events: overview.history.events.length,
            });
            if (!result.verified) {
              throw new Error(isEn
                ? 'Submission may have succeeded; refresh before retrying.'
                : '记录可能已提交，请先刷新核对生命纪念和缸内数量，勿重复提交。');
            }
            showToast(isEn ? 'Memorial recorded'
              : '已保存生命纪念' + (result.kind === 'livestock' ? '，缸内数量已同步扣减一尾' : ''));
          } catch (error) {
            showToast(error instanceof Error ? error.message : '记录状态不明，请刷新核对后再操作。', 'error');
            throw error;
          }
        }}
        onSelectSpecies={setSelectedFish}
        onAddToTank={(fish) => navigate(taskRoutes.aquarium.addSpecies(fish.id))}
        onAddToCalculator={(fish) => {
          setCompatibilitySelection([fish.id]);
          navigate(taskRoutes.compatibility.with({ speciesIds: [fish.id], source: 'collection' }));
        }}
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
        onOpenTankSettings={() => navigate(taskRoutes.aquarium.create())}
      />

      {/* ════════ REMOVE WISHLIST CONFIRM DIALOG ════════ */}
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

      {/* ─── 从下拉起 80% 弹窗：探索物种 ─── */}
      <ResponsiveSideDrawer
        isOpen={isExploreDrawerOpen}
        onClose={() => setIsExploreDrawerOpen(false)}
        title={isEn ? 'Explore & Discover Species' : '物种探索与入缸候选'}
        subtitle={isEn ? '500+ aquatic species with compatibility profiles' : '探索 500+ 精选水族生物，支持一键种草与加入鱼缸'}
        icon={<Compass className="h-5 w-5 text-emerald-700" />}
      >
        <div className="flex flex-col gap-3 pb-6">
          <div className="relative w-full">
            <Compass className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={exploreSearchTerm}
              onChange={(e) => setExploreSearchTerm(e.target.value)}
              placeholder={isEn ? 'Search species name or layer...' : '搜索物种名称、学名或生活水层...'}
              className="w-full h-11 pl-10 pr-9 rounded-2xl bg-slate-100 border border-slate-200/80 text-[13px] font-bold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1E3F4B]/30 focus:bg-white transition-all"
            />
            {exploreSearchTerm && (
              <button
                type="button"
                onClick={() => setExploreSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-1">
            {fishData
              .filter(f => !exploreSearchTerm.trim() || f.name.toLowerCase().includes(exploreSearchTerm.toLowerCase()) || (f.scientificName && f.scientificName.toLowerCase().includes(exploreSearchTerm.toLowerCase())))
              .slice(0, 16)
              .map(fish => {
                const isFavorited = wishlistIds.includes(fish.id);
                return (
                  <div
                    key={fish.id}
                    onClick={() => {
                      setSelectedFish(fish);
                    }}
                    className="flex items-center gap-2.5 p-2 rounded-2xl border border-slate-200/90 bg-white hover:border-[#1E3F4B]/40 hover:shadow-xs transition-all cursor-pointer group"
                  >
                    <div className="w-14 h-14 rounded-xl bg-slate-50 flex items-center justify-center p-1 shrink-0 overflow-hidden">
                      <ResilientImage
                        src={getSpeciesVisualSources(fish).thumbnail}
                        alt={fish.name}
                        className={`h-full w-full object-contain ${getSpeciesImageClass(fish)}`}
                        loading="lazy"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] font-bold text-slate-900 group-hover:text-[#1E3F4B] truncate">
                        {fish.name}
                      </div>
                      <div className="text-[10px] text-slate-400 truncate">
                        {fish.scientificName || fish.category}
                      </div>
                      <div className="mt-1 flex items-center gap-1.5">
                        <span className="text-[9.5px] font-semibold text-emerald-800 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-100/80">
                          {fish.difficulty === 'Easy' ? '新手适宜' : '进阶'}
                        </span>
                        <span className="text-[10px] text-[#1E3F4B] font-bold">
                          查看档案 →
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void toggleSpeciesFavorite(fish.id);
                        if (isFavorited) {
                          setWishlistIds(ids => ids.filter(id => id !== fish.id));
                        } else {
                          setWishlistIds(ids => [fish.id, ...ids]);
                        }
                      }}
                      className={cn(
                        "h-8 w-8 rounded-full border flex items-center justify-center shrink-0 transition-colors",
                        isFavorited ? "bg-rose-50 text-rose-500 border-rose-200" : "bg-white text-slate-400 border-slate-200 hover:text-rose-500 hover:border-rose-100"
                      )}
                      title={isFavorited ? (isEn ? 'Unsave' : '取消种草') : (isEn ? 'Save' : '种草')}
                    >
                      <Heart className={cn("h-4 w-4", isFavorited && "fill-current")} />
                    </button>
                  </div>
                );
              })}
          </div>
        </div>
      </ResponsiveSideDrawer>

      {/* ─── 从下拉起 80% 弹窗：种草清单 ─── */}
      <ResponsiveSideDrawer
        isOpen={isWishlistDrawerOpen}
        onClose={() => setIsWishlistDrawerOpen(false)}
        title={isEn ? 'Species Wishlist' : '种草清单'}
        subtitle={isEn ? `You have saved ${wishlistFishes.length} species` : `已收藏 ${wishlistFishes.length} 种意向入缸生物`}
        icon={<Heart className="h-5 w-5 text-rose-500 fill-rose-500" />}
      >
        {wishlistFishes.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-400 mb-3">
              <Heart className="h-6 w-6" />
            </span>
            <h4 className="text-[16px] font-bold text-slate-800">
              {isEn ? 'No Saved Species Yet' : '还没有种草生物'}
            </h4>
            <p className="mt-1 text-[12px] text-slate-400 max-w-xs">
              {isEn ? 'Save species from the atlas and they will appear here.' : '在图鉴或探索中收藏想入缸的生物，它们会出现在这里。'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-6">
            {wishlistFishes.map(fish => (
              <div
                key={fish.id}
                className="flex items-center gap-3 p-2.5 rounded-[18px] border border-slate-200/90 bg-white hover:border-[#1E3F4B]/30 transition-all shadow-2xs group"
              >
                <div
                  onClick={() => setSelectedFish(fish)}
                  className="w-16 h-16 rounded-xl bg-slate-50 flex items-center justify-center p-1 shrink-0 overflow-hidden cursor-pointer"
                >
                  <ResilientImage
                    src={getSpeciesVisualSources(fish).thumbnail}
                    alt={fish.name}
                    className={`h-full w-full object-contain ${getSpeciesImageClass(fish)}`}
                    loading="lazy"
                  />
                </div>
                <div
                  onClick={() => setSelectedFish(fish)}
                  className="flex-1 min-w-0 cursor-pointer"
                >
                  <div className="text-[13px] font-bold text-slate-900 group-hover:text-[#1E3F4B] truncate">
                    {fish.name}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate mt-0.5">
                    {fish.scientificName || fish.category}
                  </div>
                  <div className="mt-1.5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(taskRoutes.aquarium.addSpecies(fish.id));
                      }}
                      className="text-[10px] font-bold text-[#1E3F4B] bg-[#EFF6F8] px-2 py-0.5 rounded-full border border-[#1E3F4B]/20 hover:bg-[#1E3F4B] hover:text-white transition-colors"
                    >
                      + 加入鱼缸
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setPendingFishRemoval(fish);
                  }}
                  className="h-8 w-8 rounded-full border border-rose-100 bg-rose-50 text-rose-500 hover:bg-rose-100 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                  title={isEn ? 'Remove from wishlist' : '移除种草'}
                >
                  <HeartOff className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </ResponsiveSideDrawer>

      {/* ─── 从下拉起 80% 弹窗：偏好与设置 ─── */}
      <ResponsiveSideDrawer
        isOpen={isCollectionSettingsDrawerOpen}
        onClose={() => setIsCollectionSettingsDrawerOpen(false)}
        title={isEn ? 'Collection & System Settings' : '系统偏好与设置'}
        subtitle={isEn ? 'Language, notifications, and scientific baseline' : '语言环境、档案同步与履历偏好'}
        icon={<Settings className="h-5 w-5 text-slate-700" />}
      >
        <div className="space-y-4 text-xs text-slate-600 pb-6">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-4 space-y-3 shadow-2xs">
            <div className="font-bold text-slate-800 text-[13px] flex items-center justify-between">
              <span>{isEn ? 'Interface Language' : '界面语言'}</span>
              <span className="text-slate-400 font-normal">{isEn ? 'English' : '简体中文'}</span>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setRouteLocale('zh-CN')}
                className={cn(
                  "flex-1 py-2 rounded-xl text-center font-bold text-xs border transition-all cursor-pointer",
                  !isEn ? "bg-[#1E3F4B] text-white border-[#1E3F4B]" : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                )}
              >
                简体中文
              </button>
              <button
                type="button"
                onClick={() => setRouteLocale('en')}
                className={cn(
                  "flex-1 py-2 rounded-xl text-center font-bold text-xs border transition-all cursor-pointer",
                  isEn ? "bg-[#1E3F4B] text-white border-[#1E3F4B]" : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                )}
              >
                English
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white p-4 space-y-2 shadow-2xs">
            <div className="font-bold text-slate-800 text-[13px]">
              {isEn ? 'Local Data Storage' : '本地档案存储'}
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              {isEn
                ? 'Your tank life logs, care favorites, and species wishlist are saved in local storage with automatic cloud backup.'
                : '您的鱼缸生息履历、养护收藏及种草生物均已持久化保存在当前设备，并支持自动云端备份。'}
            </p>
            <div className="flex items-center gap-2 pt-1 text-emerald-700 font-bold text-[11px]">
              <Check className="h-3.5 w-3.5" />
              <span>{isEn ? 'Data Synced & Safe' : '数据已就绪且自动同步'}</span>
            </div>
          </div>
        </div>
      </ResponsiveSideDrawer>

      </div>
      <BackToTopButton threshold={180} />
      {/* ─── 从下拉起 80% 弹窗：登记离世物种 (生命纪念) ─── */}
      <ResponsiveSideDrawer
        isOpen={isRecordMemorialModalOpen}
        onClose={() => setIsRecordMemorialModalOpen(false)}
        title={isEn ? 'Record Species Memorial' : '登记离世 · 生命纪念'}
        subtitle={isEn ? 'Create a calm record for species that departed your aquarium' : '记录物种生老病死与守护复盘，数据将同步至生命纪念与生息变迁'}
        icon={<span className="text-xl">🕯️</span>}
      >
        <div className="space-y-4 pb-8 max-w-xl mx-auto">
          {/* 1. 物种选择 */}
          <div>
            <label className="block text-[12px] font-bold text-slate-700 mb-1.5">
              {isEn ? 'Target Species' : '选择离世物种'}
            </label>
            <div className="relative mb-2">
              <input
                type="text"
                value={memorialSearchTerm}
                onChange={e => setMemorialSearchTerm(e.target.value)}
                placeholder={isEn ? 'Search species...' : '搜索要记录的物种...'}
                className="w-full h-9 rounded-xl border border-slate-200 bg-white px-3 text-[12px] text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#1E3F4B]"
              />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
              {(memorialSearchTerm ? fishData.filter(f => f.name.includes(memorialSearchTerm)) : [...historySpecies, ...fishData.slice(0, 8)]).slice(0, 10).map(f => {
                const isSelected = memorialTargetFish?.id === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setMemorialTargetFish(f)}
                    className={cn(
                      "flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border shrink-0 text-left transition-all cursor-pointer",
                      isSelected
                        ? "bg-[#1E3F4B] text-white border-[#1E3F4B] shadow-2xs font-bold"
                        : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                    )}
                  >
                    <span className="w-5 h-5 rounded-md bg-white/90 overflow-hidden flex items-center justify-center p-0.5">
                      <ResilientImage src={getSpeciesVisualSources(f).thumbnail} alt="" className="h-full w-full object-contain" />
                    </span>
                    <span className="text-[11px] truncate max-w-[90px]">{f.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. 离世日期 */}
          <div>
            <label className="block text-[12px] font-bold text-slate-700 mb-1.5">
              {isEn ? 'Date' : '离世日期'}
            </label>
            <input
              type="date"
              value={memorialDate}
              onChange={e => setMemorialDate(e.target.value)}
              className="w-full h-10 rounded-xl border border-slate-200 bg-white px-3 text-[13px] text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#1E3F4B]"
            />
          </div>

          {/* 3. 原因选择 */}
          <div>
            <label className="block text-[12px] font-bold text-slate-700 mb-1.5">
              {isEn ? 'Possible Reason' : '可能原因 (可多选)'}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {[
                { code: 'water_quality_change' as const, label: '水质剧烈波动' },
                { code: 'temperature_stress' as const, label: '水温骤变/失控' },
                { code: 'oxygen_shortage' as const, label: '缺氧浮头' },
                { code: 'suspected_illness' as const, label: '突发病症/感染' },
                { code: 'age_related' as const, label: '寿终自然终老' },
                { code: 'other' as const, label: '其他原因/未知' },
              ].map(c => {
                const checked = memorialCauseCodes.includes(c.code);
                return (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => {
                      if (checked) {
                        setMemorialCauseCodes(memorialCauseCodes.filter(x => x !== c.code));
                      } else {
                        setMemorialCauseCodes([...memorialCauseCodes, c.code]);
                      }
                    }}
                    className={cn(
                      "px-2.5 py-2 rounded-xl border text-[11px] font-bold text-left transition-all cursor-pointer",
                      checked
                        ? "bg-stone-800 text-white border-stone-800 shadow-2xs"
                        : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                    )}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. 观察复盘心得 */}
          <div>
            <label className="block text-[12px] font-bold text-slate-700 mb-1.5">
              {isEn ? 'Notes & Lessons' : '生命留痕心得 / 复盘观察'}
            </label>
            <textarea
              rows={3}
              value={memorialReason}
              onChange={e => setMemorialReason(e.target.value)}
              placeholder={isEn ? 'Write a small tribute or care reflection...' : '记录曾经的陪伴岁月、发病前征兆或给自己的养水警示...'}
              className="w-full rounded-xl border border-slate-200 bg-white p-3 text-[12px] text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#1E3F4B]"
            />
          </div>

          <p className="rounded-xl border border-amber-100 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-900">
            {isEn
              ? 'A currently stocked fish will be deducted from its exact tank batch. If several tanks or batches match, record from the relevant aquarium.'
              : '若该物种仍在鱼缸中，保存将同步从对应批次扣减一尾；存在多个鱼缸或批次时，请从对应鱼缸登记，避免扣错。'}
          </p>
          {/* 5. 提交按钮 */}
          <div className="pt-2">
            <button
              type="button"
              disabled={!memorialTargetFish}
              onClick={async () => {
                if (!memorialTargetFish || memorialSavingRef.current) return;
                memorialSavingRef.current = true;
                if (!memorialOperationIdRef.current) memorialOperationIdRef.current = crypto.randomUUID();
                try {
                  const repository = await getCurrentAquaGuideRepository();
                  const result = await saveCollectionMemorialWithInventory(repository, {
                    speciesCatalogKey: memorialTargetFish.id,
                    date: memorialDate,
                    causeCodes: memorialCauseCodes,
                    reason: memorialReason.trim() || undefined,
                    operationId: memorialOperationIdRef.current,
                  });
                  const overview = await loadCurrentCollectionOverview();
                  setMemorials(overview.memorials);
                  setKeepingEvents(overview.history.events || []);
                  setHistorySummary({
                    current: overview.history.currentSpeciesIds.length,
                    ever: overview.history.speciesEverKeptIds.length,
                    events: overview.history.events.length,
                  });
                  setIsRecordMemorialModalOpen(false);
                  setMemorialReason('');
                  setMemorialCauseCodes([]);
                  memorialOperationIdRef.current = '';
                  showToast(result.verified
                    ? (isEn ? 'Memorial recorded' : '已保存生命纪念' + (result.kind === 'livestock' ? '，缸内数量已同步扣减一尾' : ''))
                    : (isEn ? 'Submitted; refresh to check before retrying.' : '记录可能已提交，请先刷新核对，勿重复提交。'));
                } catch (error) {
                  showToast(error instanceof Error ? error.message : '记录状态不明，请刷新核对后再操作。', 'error');
                } finally {
                  memorialSavingRef.current = false;
                }
              }}
              className="w-full h-11 rounded-full bg-[#1E3F4B] text-white font-bold text-sm shadow-sm hover:bg-[#2A5B6C] disabled:opacity-50 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <span>🕯️</span>
              <span>{isEn ? 'Save Memorial Record' : '确认保存生命纪念'}</span>
            </button>
          </div>
        </div>
      </ResponsiveSideDrawer>

    </PageShell>
  );
}
