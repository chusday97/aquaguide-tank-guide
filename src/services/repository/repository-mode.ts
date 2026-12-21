import type { LocalAppState } from '../storage/local-app-state';import type { Aquarium } from '../../types';
export type RepositoryMode = 'local' | 'cloud';

export const selectRepositoryMode = (
  hasSession: boolean,
  state: LocalAppState,
  hasIndependentLocalBusinessData = false,
): RepositoryMode => {
  if (!hasSession) return 'local';
  const hasLocalBusinessData = state.aquariums.length > 0
    || state.wishlist.length > 0
    || state.diagnosisRecords.length > 0
    || state.compatibilityRecords.length > 0
    || (state.riskOverrideRecords?.length || 0) > 0
    || state.deceasedRecords.length > 0
    || state.feedingRecords.length > 0
    || state.observationRecords.length > 0
    || (state.careEvents?.length || 0) > 0
    || (state.compatibilityDrafts?.length || 0) > 0
    || hasIndependentLocalBusinessData;
  // The legacy boolean was set by a successful cloud read, not an owner-bound migration.
  // Until a lossless migration is implemented, never hide or upload existing local records.
  return hasLocalBusinessData ? 'local' : 'cloud';};
/**
 * A non-authorizing comparison. IDs created in local storage and by the API
 * need not be interchangeable, and a matching name is only a *possible*
 * duplicate. Never turn this result into a create/update instruction.
 */
export type AquariumMigrationComparison = {
  localCount: number;
  remoteCount: number;
  possibleDuplicates: Array<{ localId: string; remoteId: string; match: 'id' | 'name' }>;
  unmatchedLocalIds: string[];
  unmatchedRemoteIds: string[];
  hasOtherLocalRecords: boolean;
  requiresUserReview: true;
  safeToAutoMigrate: false;
};

export const compareAquariumsForMigration = (
  local: readonly Pick<Aquarium, 'id' | 'name'>[],
  remote: readonly Pick<Aquarium, 'id' | 'name'>[],
  hasOtherLocalRecords = false,
): AquariumMigrationComparison => {
  const normalizeName = (name: string) => name.trim().normalize('NFKC').toLocaleLowerCase();
  const possibleDuplicates: AquariumMigrationComparison['possibleDuplicates'] = [];
  const matchedLocal = new Set<string>();
  const matchedRemote = new Set<string>();
  for (const source of local) {
    for (const destination of remote) {
      const match = source.id === destination.id
        ? 'id'
        : normalizeName(source.name) && normalizeName(source.name) === normalizeName(destination.name)
          ? 'name'
          : null;
      if (!match) continue;
      possibleDuplicates.push({ localId: source.id, remoteId: destination.id, match });
      matchedLocal.add(source.id);
      matchedRemote.add(destination.id);
    }
  }
  return {
    localCount: local.length,
    remoteCount: remote.length,
    possibleDuplicates,
    unmatchedLocalIds: local.filter(item => !matchedLocal.has(item.id)).map(item => item.id),
    unmatchedRemoteIds: remote.filter(item => !matchedRemote.has(item.id)).map(item => item.id),
    hasOtherLocalRecords,
    requiresUserReview: true,
    safeToAutoMigrate: false,
  };
};