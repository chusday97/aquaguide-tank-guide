import type { Aquarium, OnboardingState, CompatibilityLifeStage } from '../../types';
import type { DiscoveryDeckState } from '../../modules/recommendation/recommendation.schema';
import { notifyDataRecovery } from '../diagnostics/ui-failure.service';
import type { CareEventType } from '../../types/database';

export const AQUARIUM_APP_STATE_KEY = 'aquarium_app_state_v1';
export const AQUARIUM_APP_STATE_VERSION = 1;
export const APP_STATE_CHANGED_EVENT = 'aquaguide:app-state-changed';

export type LocalEventRecord = {
  id: string;
  aquariumId: string;
  createdAt: string;
  type: string;
  note?: string;
};

export type LocalCareEventRecord = {
  id: string;
  aquariumId: string;
  eventType: CareEventType;
  title: string;
  label?: string;
  payload: Record<string, unknown>;
  occurredAt: string;
  sourceType?: string;
  sourceId?: string;
  isInferred: boolean;
};

/**
 * A user's proposed combination, not existing livestock or an approved
 * stocking permission. Water parameters are always re-read from the selected
 * aquarium and the science engine always re-evaluates on restore.
 */
export type SavedCompatibilityDraft = {
  version: 1;
  aquariumId: string | null;
  items: Array<{ fishId: string; quantity: number; lifeStage: CompatibilityLifeStage }>;
  savedAt: string;
};

const DRAFT_LIFE_STAGES: ReadonlySet<string> = new Set([
  'unknown', 'fry', 'juvenile', 'subadult', 'adult',
]);
const normalizeDraft = (value: unknown): SavedCompatibilityDraft | null => {
  if (!value || typeof value !== 'object') return null;
  const draft = value as Partial<SavedCompatibilityDraft>;
  if (draft.version !== 1 || !Array.isArray(draft.items) || draft.items.length === 0 || draft.items.length > 80) return null;
  if (!(draft.aquariumId === null || (typeof draft.aquariumId === 'string' && draft.aquariumId.trim()))) return null;
  const seen = new Set<string>();
  const items: SavedCompatibilityDraft['items'] = [];
  for (const entry of draft.items) {
    if (!entry || typeof entry.fishId !== 'string' || !entry.fishId.trim() || seen.has(entry.fishId)
      || !Number.isSafeInteger(entry.quantity) || entry.quantity < 1 || entry.quantity > 10000
      || !DRAFT_LIFE_STAGES.has(entry.lifeStage)) return null;
    seen.add(entry.fishId);
    items.push({ fishId: entry.fishId, quantity: entry.quantity, lifeStage: entry.lifeStage });
  }
  if (typeof draft.savedAt !== 'string' || Number.isNaN(Date.parse(draft.savedAt))) return null;
  return { version: 1, aquariumId: draft.aquariumId, items, savedAt: draft.savedAt };
};

export type LocalAppState = {
  version: 1;
  currentAquariumId: string;
  aquariums: Aquarium[];
  wishlist: string[];
  compatibilityDrafts?: SavedCompatibilityDraft[];
  dismissedRecommendations: string[];
  diagnosisRecords: unknown[];
  compatibilityRecords: unknown[];
  riskOverrideRecords?: unknown[];
  deceasedRecords: unknown[];
  feedingRecords: LocalEventRecord[];
  observationRecords: LocalEventRecord[];
  careEvents?: LocalCareEventRecord[];
  riskReminderState: Record<string, string>;
  discoveryState?: DiscoveryDeckState;
  onboarding?: OnboardingState;
  cloudMigrationConfirmed?: boolean;
  updatedAt: string;
};

const safeParse = <T,>(value: string | null, fallback: T, resource = 'local-storage'): T => {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch (error) {
    notifyDataRecovery(resource, error);
    return fallback;
  }
};

const readLegacyArray = <T,>(key: string): T[] => {
  const parsed = safeParse<unknown>(localStorage.getItem(key), [], key);
  return Array.isArray(parsed) ? parsed as T[] : [];
};

const createEmptyState = (): LocalAppState => ({
  version: AQUARIUM_APP_STATE_VERSION,
  currentAquariumId: '',
  aquariums: [],
  wishlist: [],
  compatibilityDrafts: [],
  dismissedRecommendations: [],
  diagnosisRecords: [],
  compatibilityRecords: [],
  riskOverrideRecords: [],
  deceasedRecords: [],
  feedingRecords: [],
  observationRecords: [],
  careEvents: [],
  riskReminderState: {},
  updatedAt: new Date().toISOString(),
});

const normalizeState = (value: Partial<LocalAppState> | null | undefined): LocalAppState => {
  const fallback = createEmptyState();
  return {
    version: AQUARIUM_APP_STATE_VERSION,
    currentAquariumId: typeof value?.currentAquariumId === 'string' ? value.currentAquariumId : fallback.currentAquariumId,
    aquariums: Array.isArray(value?.aquariums) ? value.aquariums : fallback.aquariums,
    wishlist: Array.isArray(value?.wishlist) ? value.wishlist : fallback.wishlist,
    compatibilityDrafts: Array.isArray(value?.compatibilityDrafts)
      ? value.compatibilityDrafts.slice(0, 20).map(normalizeDraft).filter((draft): draft is SavedCompatibilityDraft => Boolean(draft))
      : [],
    dismissedRecommendations: Array.isArray(value?.dismissedRecommendations) ? value.dismissedRecommendations : fallback.dismissedRecommendations,
    diagnosisRecords: Array.isArray(value?.diagnosisRecords) ? value.diagnosisRecords : fallback.diagnosisRecords,
    compatibilityRecords: Array.isArray(value?.compatibilityRecords) ? value.compatibilityRecords : fallback.compatibilityRecords,
    riskOverrideRecords: Array.isArray(value?.riskOverrideRecords) ? value.riskOverrideRecords : fallback.riskOverrideRecords,
    deceasedRecords: Array.isArray(value?.deceasedRecords) ? value.deceasedRecords : fallback.deceasedRecords,
    feedingRecords: Array.isArray(value?.feedingRecords) ? value.feedingRecords : fallback.feedingRecords,
    observationRecords: Array.isArray(value?.observationRecords) ? value.observationRecords : fallback.observationRecords,
    careEvents: Array.isArray(value?.careEvents) ? value.careEvents : fallback.careEvents,
    riskReminderState: value?.riskReminderState && typeof value.riskReminderState === 'object' ? value.riskReminderState : fallback.riskReminderState,
    discoveryState: value?.discoveryState,
    onboarding: value?.onboarding ? {
      ...value.onboarding,
      aquariumConfigured: value.onboarding.aquariumConfigured ?? value.onboarding.status === 'completed',
    } : undefined,
    cloudMigrationConfirmed: value?.cloudMigrationConfirmed === true,
    updatedAt: typeof value?.updatedAt === 'string' ? value.updatedAt : fallback.updatedAt,
  };
};

let pendingTimer: number | null = null;
let pendingState: LocalAppState | null = null;

const emitAppStateChanged = () => {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(APP_STATE_CHANGED_EVENT));
};

export const loadAppStateFromStorage = (): LocalAppState => {
  const stored = safeParse<Partial<LocalAppState> | null>(localStorage.getItem(AQUARIUM_APP_STATE_KEY), null, AQUARIUM_APP_STATE_KEY);
  if (stored) return normalizeState(stored);

  return normalizeState({
    currentAquariumId: '',
    aquariums: readLegacyArray<Aquarium>('aquariums'),
    wishlist: readLegacyArray<string>('wishlistFishIds'),
    diagnosisRecords: readLegacyArray<unknown>('aquarium_diagnosis_records'),
    deceasedRecords: readLegacyArray<unknown>('deceasedRecords'),
    discoveryState: safeParse<DiscoveryDeckState | undefined>(localStorage.getItem('aquapediaDiscoveryDeck'), undefined, 'aquapediaDiscoveryDeck'),
  });
};

// A single logical save spans the canonical state and legacy compatibility
// keys. Commit the canonical snapshot LAST, and restore previously written
// keys if any browser storage operation fails (e.g. quota/security error).
// This prevents a user-visible save failure from silently persisting a partial
// wishlist or overwriting a different tank's last good snapshot.
const persistLocalAppStateSnapshot = (state: LocalAppState) => {
  const writes: Array<[string, string]> = [
    ['aquariums', JSON.stringify(state.aquariums)],
    ['wishlistFishIds', JSON.stringify(state.wishlist)],
    ['aquarium_diagnosis_records', JSON.stringify(state.diagnosisRecords)],
    ['deceasedRecords', JSON.stringify(state.deceasedRecords)],
  ];
  if (state.discoveryState) {
    writes.push(['aquapediaDiscoveryDeck', JSON.stringify(state.discoveryState)]);
  }
  writes.push([AQUARIUM_APP_STATE_KEY, JSON.stringify(state)]);

  // Snapshot every touched key before the first mutation; getItem failure
  // therefore leaves the old state completely untouched.
  const previous = new Map(writes.map(([key]) => [key, localStorage.getItem(key)]));
  const completed: string[] = [];
  try {
    for (const [key, value] of writes) {
      localStorage.setItem(key, value);
      completed.push(key);
    }
  } catch (error) {
    // Web Storage setItem is atomic for each key. Roll back only the keys
    // whose writes completed, in reverse order, to preserve existing data.
    let rollbackFailed = false;
    for (const key of completed.reverse()) {
      try {
        const oldValue = previous.get(key);
        if (oldValue === null || oldValue === undefined) localStorage.removeItem(key);
        else localStorage.setItem(key, oldValue);
      } catch (rollbackError) {
        rollbackFailed = true;
        console.warn('AquaGuide local app state rollback failed', key, rollbackError);
      }
    }
    if (rollbackFailed) {
      try {
        notifyDataRecovery(AQUARIUM_APP_STATE_KEY, error);
      } catch (diagnosticError) {
        // Failure reporting must not mask the original storage error.
        console.warn('AquaGuide local app state rollback notice failed', diagnosticError);
      }
    }
    throw error;
  }
  emitAppStateChanged();
};

export const saveAppStateToStorage = (appState: LocalAppState, options: { debounce?: boolean } = {}) => {
  const normalized = normalizeState({ ...appState, updatedAt: new Date().toISOString() });
  if (!options.debounce) {
    if (pendingTimer !== null) window.clearTimeout(pendingTimer);
    pendingTimer = null;
    pendingState = null;
    try {
      persistLocalAppStateSnapshot(normalized);
    } catch (error) {
      console.warn('AquaGuide local app state save failed', error);
      throw error instanceof Error ? error : new Error('本地数据没有保存成功。');
    }
    return normalized;
  }

  pendingState = normalized;
  if (pendingTimer !== null) window.clearTimeout(pendingTimer);
  pendingTimer = window.setTimeout(() => {
    if (pendingState) {
      try {
        persistLocalAppStateSnapshot(pendingState);
      } catch (error) {
        console.warn('AquaGuide local app state debounced save failed', error);
        try {
          notifyDataRecovery(AQUARIUM_APP_STATE_KEY, error);
        } catch (diagnosticError) {
          // A broken diagnostic service must not escape the async timer.
          console.warn('AquaGuide local app state recovery notice failed', diagnosticError);
        }
      }
    }
    pendingTimer = null;
    pendingState = null;
  }, 700);
  return normalized;
};

export const patchLocalAppState = (patch: Partial<LocalAppState>, options: { debounce?: boolean } = {}) => {
  const current = loadAppStateFromStorage();
  return saveAppStateToStorage({ ...current, ...patch, version: AQUARIUM_APP_STATE_VERSION }, options);
};

export const subscribeToAppState = (listener: () => void) => {
  if (typeof window === 'undefined') return () => undefined;
  const handleStorage = (event: StorageEvent) => {
    if (event.key === AQUARIUM_APP_STATE_KEY) listener();
  };
  window.addEventListener(APP_STATE_CHANGED_EVENT, listener);
  window.addEventListener('storage', handleStorage);
  return () => {
    window.removeEventListener(APP_STATE_CHANGED_EVENT, listener);
    window.removeEventListener('storage', handleStorage);
  };
};

export const clearLocalAppState = () => {
  try {
    [
      AQUARIUM_APP_STATE_KEY,
      'aquariums',
      'myAquarium',
      'wishlistFishIds',
      'aquarium_diagnosis_records',
      'deceasedRecords',
      'aquaguide:risk-overrides:v1',
      'aquapediaDiscoveryDeck',
    ].forEach(key => localStorage.removeItem(key));
  } catch (error) {
    console.warn('AquaGuide local app state clear failed', error);
  }
};

// Reuse the existing canonical state transaction: the draft and any new
// wishlist IDs commit together (or both roll back). No Aquarium.fishes edits.
export const saveCompatibilityDraft = (
  request: Pick<SavedCompatibilityDraft, 'aquariumId' | 'items'>,
): SavedCompatibilityDraft => {
  const draft = normalizeDraft({
    ...request,
    version: 1,
    savedAt: new Date().toISOString(),
  });
  if (!draft) throw new Error('备选方案包含无效的鱼类、数量或生命阶段，未保存。');
  const previous = loadAppStateFromStorage();
  const sameTank = (other: SavedCompatibilityDraft) => other.aquariumId === draft.aquariumId;
  saveAppStateToStorage({
    ...previous,
    compatibilityDrafts: [draft, ...(previous.compatibilityDrafts ?? []).filter(other => !sameTank(other))].slice(0, 20),
    wishlist: Array.from(new Set([...previous.wishlist, ...draft.items.map(item => item.fishId)])),
  });
  return draft;
};

export const getSavedCompatibilityDraft = (aquariumId: string | null): SavedCompatibilityDraft | null => (
  loadAppStateFromStorage().compatibilityDrafts?.find(draft => draft.aquariumId === aquariumId) ?? null
);

export const importLocalAppState = (json: string) => {
  const parsed = safeParse<Partial<LocalAppState> | null>(json, null, 'local-data-import');
  if (!parsed) throw new Error('导入失败：不是有效的 AquaGuide 本地数据。');
  return saveAppStateToStorage(normalizeState(parsed));
};
