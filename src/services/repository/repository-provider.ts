import { ApiAquaGuideRepository } from './api-aquaguide.repository';
import type { AquaGuideRepository } from './aquaguide.repository';
import { LocalAquaGuideRepository } from './local-aquaguide.repository';
import { supabase } from '../../lib/supabaseClient';
import { loadAppStateFromStorage } from '../storage/local-app-state';
import { getCareFavorites } from '../favorites/favorites.service';
import { getCareReminders, getCompletedCareOperations, getSavedCareChecklists } from '../care/care-activity.service';
import { compareAquariumsForMigration, selectRepositoryMode } from './repository-mode';
import type { AquariumMigrationComparison, RepositoryMode } from './repository-mode';import { isInteractivePreviewActive } from '../preview/preview-session.service';

export type { RepositoryMode } from './repository-mode';

const localRepository = new LocalAquaGuideRepository();
const apiRepository = new ApiAquaGuideRepository();

const hasIndependentLocalBusinessData = () => (
  Object.keys(getCareFavorites()).length > 0
  || getCareReminders().length > 0
  || getCompletedCareOperations().length > 0
  || getSavedCareChecklists().length > 0
);

const modeForSession = (hasSession: boolean) => selectRepositoryMode(
  hasSession,
  loadAppStateFromStorage(),
  hasIndependentLocalBusinessData(),
);

export const getAquaGuideRepository = (mode: RepositoryMode): AquaGuideRepository => (
  mode === 'cloud' && import.meta.env?.DEV === true ? apiRepository : localRepository
);
export const resolveRepositoryMode = async (): Promise<RepositoryMode> => {
  // Public builds keep the existing local-only product contract until cloud QA is accepted.
  if (import.meta.env?.DEV !== true) return 'local';
  if (isInteractivePreviewActive()) return 'local';
  if (!supabase) return 'local';
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return modeForSession(Boolean(data.session));
};

export const getCurrentAquaGuideRepository = async () => getAquaGuideRepository(await resolveRepositoryMode());
/**
 * Explicit-call, read-only migration preflight. Signing in alone never calls
 * this function and this function never changes the repository mode, writes
 * a remote record, or sets cloudMigrationConfirmed.
 */
export type AquariumCloudMigrationPreflight =
  | { outcome: 'blocked'; reason: 'preview_local_only' | 'auth_unavailable' | 'not_signed_in' | 'auth_failed' | 'local_read_failed' | 'remote_read_failed' }
  | { outcome: 'review_required'; comparison: AquariumMigrationComparison };

export const inspectAquariumCloudMigrationReadOnly = async (): Promise<AquariumCloudMigrationPreflight> => {
  if (import.meta.env?.DEV !== true) return { outcome: 'blocked', reason: 'preview_local_only' };
  if (isInteractivePreviewActive()) return { outcome: 'blocked', reason: 'preview_local_only' };
  if (!supabase) return { outcome: 'blocked', reason: 'auth_unavailable' };

  try {
    const { data, error } = await supabase.auth.getSession();
    if (error) return { outcome: 'blocked', reason: 'auth_failed' };
    if (!data.session) return { outcome: 'blocked', reason: 'not_signed_in' };
  } catch {
    return { outcome: 'blocked', reason: 'auth_failed' };
  }

  let state: ReturnType<typeof loadAppStateFromStorage>;
  let independentRecords: boolean;
  try {
    state = loadAppStateFromStorage();
    independentRecords = hasIndependentLocalBusinessData();
  } catch {
    return { outcome: 'blocked', reason: 'local_read_failed' };
  }

  try {
    // ApiAquaGuideRepository.getAquariums only issues GET /aquariums.
    const remote = await apiRepository.getAquariums();
    const otherLocalRecords = independentRecords
      || state.wishlist.length > 0
      || state.diagnosisRecords.length > 0
      || state.compatibilityRecords.length > 0
      || (state.riskOverrideRecords?.length || 0) > 0
      || state.deceasedRecords.length > 0
      || state.feedingRecords.length > 0
      || state.observationRecords.length > 0
      || (state.careEvents?.length || 0) > 0
      || (state.compatibilityDrafts?.length || 0) > 0;
    return {
      outcome: 'review_required',
      comparison: compareAquariumsForMigration(state.aquariums, remote, otherLocalRecords),
    };
  } catch {
    // Network and auth failures must not silently proceed with an empty
    // cloud response or destroy a browser-only aquarium.
    return { outcome: 'blocked', reason: 'remote_read_failed' };
  }
};

export const subscribeToRepositoryMode = (listener: (mode: RepositoryMode) => void) => {
  if (import.meta.env?.DEV !== true) return () => undefined;
  if (!supabase) return () => undefined;
  if (isInteractivePreviewActive()) return () => undefined;
  const { data } = supabase.auth.onAuthStateChange((_event, session) => listener(modeForSession(Boolean(session))));
  return () => data.subscription.unsubscribe();
};

export { selectRepositoryMode } from './repository-mode';
