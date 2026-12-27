import { useEffect, useState } from 'react';
import type { Aquarium } from '../../types';
import { APP_STATE_CHANGED_EVENT, loadAppStateFromStorage } from '../storage/local-app-state';
import { getCurrentAquaGuideRepository } from '../repository/repository-provider';
import { getAquariumNavigationSnapshot } from '../aquarium/aquarium-navigation.service';
import { selectAquariumSnapshot } from '../aquarium/aquarium-selection.service';
import {
  getCompatibilitySelection,
  subscribeCompatibilitySelection,
} from '../compatibility/compatibility-selection.service';
import {
  getSpeciesFavoriteIds,
  subscribeToFavorites,
} from '../favorites/favorites.service';

export const AQUA_STORE_SYNC_EVENT = 'aquaguide:store-aquarium-sync';

/**
 * Broadcasts that aquarium data changed so all mounted pages & global modals
 * immediately refresh without requiring a page reload.
 */
export function notifyAquariumStoreChanged() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(AQUA_STORE_SYNC_EVENT));
}

/**
 * Subscribes to any aquarium data mutation across the app (local-app-state writes,
 * repository updates, cross-tab localStorage changes, and explicit store notifications).
 */
export function subscribeAquariumStore(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const onEvent = () => listener();
  window.addEventListener(APP_STATE_CHANGED_EVENT, onEvent);
  window.addEventListener(AQUA_STORE_SYNC_EVENT, onEvent);
  window.addEventListener('storage', onEvent);
  return () => {
    window.removeEventListener(APP_STATE_CHANGED_EVENT, onEvent);
    window.removeEventListener(AQUA_STORE_SYNC_EVENT, onEvent);
    window.removeEventListener('storage', onEvent);
  };
}

/**
 * Live reactive hook for the user's aquariums & active tank.
 * Automatically stays in sync whenever any modal or page adds/removes fish or edits tank settings.
 */
export function useLiveAquariums() {
  const [aquariums, setAquariums] = useState<Aquarium[]>(() => loadAppStateFromStorage().aquariums);
  const [activeAquarium, setActiveAquarium] = useState<Aquarium | null>(() => {
    const state = loadAppStateFromStorage();
    return selectAquariumSnapshot(state.aquariums, [state.currentAquariumId]) || state.aquariums[0] || null;
  });

  useEffect(() => {
    let cancelled = false;
    const refresh = async () => {
      try {
        const repo = await getCurrentAquaGuideRepository();
        const tanks = await repo.getAquariums();
        if (cancelled) return;
        const nav = getAquariumNavigationSnapshot();
        setAquariums(tanks);
        setActiveAquarium(selectAquariumSnapshot(tanks, [nav.currentAquariumId]) || tanks[0] || null);
      } catch {
        if (cancelled) return;
        const state = loadAppStateFromStorage();
        setAquariums(state.aquariums);
        setActiveAquarium(selectAquariumSnapshot(state.aquariums, [state.currentAquariumId]) || state.aquariums[0] || null);
      }
    };
    void refresh();
    const unsub = subscribeAquariumStore(() => {
      void refresh();
    });
    return () => {
      cancelled = true;
      unsub();
    };
  }, []);

  return { aquariums, activeAquarium };
}

/**
 * Live reactive hook for compatibility selection species IDs across all pages & modals.
 */
export function useLiveCompatibilityIds(): string[] {
  const [ids, setIds] = useState<string[]>(() => getCompatibilitySelection());
  useEffect(() => {
    const sync = () => setIds(getCompatibilitySelection());
    sync();
    return subscribeCompatibilitySelection(sync);
  }, []);
  return ids;
}

/**
 * Live reactive hook for favorite species IDs across all pages & modals.
 */
export function useLiveFavoriteIds(): string[] {
  const [ids, setIds] = useState<string[]>(() => getSpeciesFavoriteIds());
  useEffect(() => {
    const sync = () => setIds(getSpeciesFavoriteIds());
    sync();
    return subscribeToFavorites(sync);
  }, []);
  return ids;
}
