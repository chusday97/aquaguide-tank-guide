import { fishData } from '../../data/fishData';
import type { DiagnosisRecord } from '../../modules/diagnosis/diagnosis.types';
import type {
  AchievementId,
  AchievementProgress,
  CollectionCounts,
  KeepingHistorySnapshot,
  MemorialItem,
} from '../../modules/collection/collection.types';
import { evaluateTankCompatibility } from '../compatibility/compatibility.service';
import {
  getCareFavorites,
  getSpeciesFavoriteIds,
  subscribeToFavorites,
  type CareFavoriteMap,
} from '../favorites/favorites.service';
import {
  loadAppStateFromStorage,
  subscribeToAppState,
  type LocalAppState,
} from '../storage/local-app-state';
import { taskRoutes } from '../navigation/task-routes';
import { getCareReminders, subscribeToCareActivity } from '../care/care-activity.service';
import { buildKeepingHistory, loadKeepingHistoryFromRepository } from './keeping-history.service';
import { getAquaGuideRepository, resolveRepositoryMode } from '../repository/repository-provider';
import type { MemorialCauseCode } from '../../types';
import type { AquaGuideRepository } from '../repository/aquaguide.repository';

const memorialCauseCodes = new Set<MemorialCauseCode>([
  'water_quality_change', 'oxygen_shortage', 'temperature_stress', 'acclimation_stress',
  'aggression_or_injury', 'feeding_or_digestive', 'suspected_illness',
  'recent_medication_or_change', 'age_related', 'unknown', 'other',
]);

export type CollectionSnapshot = {
  appState: LocalAppState;
  wishlistIds: string[];
  careFavorites: CareFavoriteMap;
  memorials: MemorialItem[];
  achievements: AchievementProgress[];
  history: KeepingHistorySnapshot;
  counts: CollectionCounts;
};

const normalizeMemorials = (value: unknown[]): MemorialItem[] => value
  .map((item): MemorialItem | null => {
    if (!item || typeof item !== 'object') return null;
    const record = item as Partial<MemorialItem>;
    if (typeof record.id !== 'string' || typeof record.fishId !== 'string' || typeof record.date !== 'string') return null;
    return {
      id: record.id,
      fishId: record.fishId,
      date: record.date,
      causeCodes: Array.isArray(record.causeCodes)
        ? record.causeCodes.filter((code): code is MemorialCauseCode => memorialCauseCodes.has(code as MemorialCauseCode))
        : undefined,
      reason: typeof record.reason === 'string' ? record.reason.trim() : undefined,
      observation: typeof record.observation === 'string' ? record.observation.trim() : undefined,
      improvement: typeof record.improvement === 'string' ? record.improvement.trim() : undefined,
      version: typeof record.version === 'number' ? record.version : undefined,
    };
  })
  .filter((item): item is MemorialItem => Boolean(item))
  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

const toLocalDateKey = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const longestConsecutiveDays = (values: string[]) => {
  const timestamps = Array.from(new Set(values.map(toLocalDateKey).filter(Boolean)))
    .map(value => new Date(`${value}T00:00:00`).getTime())
    .sort((a, b) => a - b);
  let longest = 0;
  let current = 0;
  let previous = 0;
  timestamps.forEach(timestamp => {
    current = previous && timestamp - previous === 86_400_000 ? current + 1 : 1;
    longest = Math.max(longest, current);
    previous = timestamp;
  });
  return longest;
};

type AchievementState = Pick<LocalAppState, 'aquariums' | 'diagnosisRecords'>;

const hasCompatibleCommunity = (appState: Pick<AchievementState, 'aquariums'>) => appState.aquariums.some(aquarium => {
  const uniqueRecords = aquarium.fishes.filter((record, index, records) => (
    record.quantity > 0 && records.findIndex(item => item.fishId === record.fishId) === index
  ));
  if (uniqueRecords.length < 2) return false;

  return uniqueRecords.every(candidateRecord => {
    const candidateSpecies = fishData.find(item => item.id === candidateRecord.fishId);
    if (!candidateSpecies) return false;
    const existingSpecies = uniqueRecords
      .filter(item => item.fishId !== candidateRecord.fishId)
      .map(record => ({
        species: fishData.find(item => item.id === record.fishId) || null,
        record: { quantity: record.quantity },
      }));
    return evaluateTankCompatibility({
      tank: aquarium,
      existingSpecies,
      candidateSpecies,
      candidateQuantity: candidateRecord.quantity,
      scope: 'tank',
    }).status === 'compatible';
  });
});

type AchievementDefinition = {
  id: AchievementId;
  title: string;
  description: string;
  target: number;
  current: number;
  nextAction: AchievementProgress['nextAction'];
};

const createProgress = (definition: AchievementDefinition): AchievementProgress => ({
  id: definition.id,
  title: definition.title,
  description: definition.description,
  current: Math.min(definition.current, definition.target),
  target: definition.target,
  unlocked: definition.current >= definition.target,
  nextAction: definition.current >= definition.target ? undefined : definition.nextAction,
});

export const evaluateAchievements = (
  appState: AchievementState,
  wishlistCount: number,
  careFavoriteCount: number,
  memorials: MemorialItem[],
) => {
  const patrolRecords = (appState.diagnosisRecords as Array<Partial<DiagnosisRecord>>)
    .filter(record => record.problemType === '巡检' && typeof record.createdAt === 'string');
  const waterChangeDays = Array.from(new Set(appState.aquariums.flatMap(aquarium => (
    (aquarium.waterChangeHistory || []).map(toLocalDateKey).filter(Boolean)
  ))));
  const hasAquariumResident = appState.aquariums.some(aquarium => aquarium.fishes.some(record => record.quantity > 0));
  const patrolStreak = longestConsecutiveDays(patrolRecords.map(record => record.createdAt || ''));
  const compatibleCommunity = hasCompatibleCommunity(appState);
  const reflectionCount = memorials.filter(record => (
    Boolean(record.reason?.trim())
    || Boolean(record.causeCodes?.some(code => code !== 'unknown'))
  )).length;

  return [
    createProgress({ id: 'first_aquarium', title: '初心缸主', description: '创建鱼缸并迎来第一位成员', current: hasAquariumResident ? 1 : 0, target: 1, nextAction: { label: '去添加生物', route: taskRoutes.aquarium.addSpecies() } }),
    createProgress({ id: 'first_daily_check', title: '今日观察员', description: '完成第一次每日鱼缸检查', current: patrolRecords.length, target: 1, nextAction: { label: '开始每日检查', route: taskRoutes.aquarium.dailyCheck } }),
    createProgress({ id: 'seven_day_guardian', title: '七日守护', description: '连续七个自然日完成巡检', current: patrolStreak, target: 7, nextAction: { label: '继续今日检查', route: taskRoutes.aquarium.dailyCheck } }),
    createProgress({ id: 'water_change_routine', title: '换水有序', description: '在三个不同日期记录换水', current: waterChangeDays.length, target: 3, nextAction: { label: '记录本次换水', route: taskRoutes.aquarium.waterChange } }),
    createProgress({ id: 'wishlist_collector', title: '有备而来', description: '种草五种想进一步了解的生物', current: wishlistCount, target: 5, nextAction: { label: '浏览图鉴', route: '/encyclopedia' } }),
    createProgress({ id: 'care_learner', title: '求知有方', description: '收藏三篇常用养护内容', current: careFavoriteCount, target: 3, nextAction: { label: '查养护百科', route: '/care' } }),
    createProgress({ id: 'compatible_community', title: '和谐共生', description: '同缸两种以上生物均通过完整混养判断', current: compatibleCommunity ? 1 : 0, target: 1, nextAction: { label: '检查混养组合', route: taskRoutes.compatibility.home } }),
    createProgress({ id: 'life_reflection', title: '认真复盘', description: '为一条生命纪念补充原因记录', current: reflectionCount, target: 1, nextAction: { label: '查看生命纪念', route: '/collection/memorial' } }),
  ];
};

export const getCollectionSnapshot = (): CollectionSnapshot => {
  const appState = loadAppStateFromStorage();
  const wishlistIds = getSpeciesFavoriteIds();
  const careFavorites = getCareFavorites();
  const memorials = normalizeMemorials(appState.deceasedRecords);
  const achievements = evaluateAchievements(appState, wishlistIds.length, Object.keys(careFavorites).length, memorials);
  const history = buildKeepingHistory({
    appState,
    memorials,
    reminders: getCareReminders(),
    speciesCatalog: fishData,
  });
  return {
    appState,
    wishlistIds,
    careFavorites,
    memorials,
    achievements,
    history,
    counts: {
      wishlist: wishlistIds.length,
      care: Object.keys(careFavorites).length,
      memorial: memorials.length,
      achievements: achievements.filter(item => item.unlocked).length,
    },
  };
};

const loadFavoritesFromRepository = async (repository: AquaGuideRepository) => {
  const [speciesFavorites, careFavoriteRecords] = await Promise.all([
    repository.getFavorites('species'),
    repository.getFavorites('care'),
  ]);
  const careFavorites: CareFavoriteMap = Object.fromEntries(careFavoriteRecords.map(record => [
    record.catalogKey,
    {
      id: record.catalogKey,
      title: record.title || record.catalogKey,
      favoritedAt: record.favoritedAt || new Date(0).toISOString(),
    },
  ]));
  return {
    wishlistIds: speciesFavorites.map(record => record.catalogKey),
    careFavorites,
  };
};

export const loadCollectionOverviewFromRepository = async (
  repository: AquaGuideRepository,
  source: 'local' | 'cloud' = 'cloud',
) => {
  const [favorites, keeping] = await Promise.all([
    loadFavoritesFromRepository(repository),
    loadKeepingHistoryFromRepository(repository),
  ]);
  const achievements = evaluateAchievements(
    { aquariums: keeping.aquariums, diagnosisRecords: keeping.diagnosisRecords },
    favorites.wishlistIds.length,
    Object.keys(favorites.careFavorites).length,
    keeping.memorials,
  );
  return {
    source,
    ...favorites,
    memorials: keeping.memorials,
    achievements,
    history: keeping.history,
  };
};

export const loadCurrentFavorites = async () => {
  const mode = await resolveRepositoryMode();
  const favorites = await loadFavoritesFromRepository(getAquaGuideRepository(mode));
  return { source: mode, ...favorites };
};

export const loadCurrentCollectionOverview = async () => {
  const mode = await resolveRepositoryMode();
  const repository = getAquaGuideRepository(mode);
  if (mode === 'cloud') return loadCollectionOverviewFromRepository(repository, 'cloud');

  const [favorites, snapshot] = await Promise.all([
    loadFavoritesFromRepository(repository),
    Promise.resolve(getCollectionSnapshot()),
  ]);
  const achievements = evaluateAchievements(
    { aquariums: snapshot.appState.aquariums, diagnosisRecords: snapshot.appState.diagnosisRecords },
    favorites.wishlistIds.length,
    Object.keys(favorites.careFavorites).length,
    snapshot.memorials,
  );
  return {
    source: 'local' as const,
    ...favorites,
    memorials: snapshot.memorials,
    achievements,
    history: snapshot.history,
  };
};

export const loadCurrentKeepingHistory = async () => {
  const mode = await resolveRepositoryMode();
  if (mode === 'local') {
    const snapshot = getCollectionSnapshot();
    return {
      source: 'local' as const,
      aquariums: snapshot.appState.aquariums,
      currentAquariumId: snapshot.appState.currentAquariumId,
      diagnosisRecords: snapshot.appState.diagnosisRecords.filter((value): value is DiagnosisRecord => {
        if (!value || typeof value !== 'object') return false;
        const record = value as Partial<DiagnosisRecord>;
        return typeof record.aquariumId === 'string'
          && typeof record.problemType === 'string'
          && typeof record.createdAt === 'string';
      }),
      reminders: getCareReminders(),
      memorials: snapshot.memorials,
      history: snapshot.history,
    };
  }
  const result = await loadKeepingHistoryFromRepository(getAquaGuideRepository(mode));
  return { source: 'cloud' as const, ...result };
};

export const subscribeToCollection = (listener: () => void) => {
  const unsubscribeFavorites = subscribeToFavorites(listener);
  const unsubscribeAppState = subscribeToAppState(listener);
  const unsubscribeCareActivity = subscribeToCareActivity(listener);
  return () => {
    unsubscribeFavorites();
    unsubscribeAppState();
    unsubscribeCareActivity();
  };
};
