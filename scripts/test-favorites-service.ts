import assert from 'node:assert/strict';

class MemoryStorage {
  private values = new Map<string, string>();

  getItem(key: string) {
    return this.values.get(key) ?? null;
  }

  setItem(key: string, value: string) {
    this.values.set(key, value);
  }

  removeItem(key: string) {
    this.values.delete(key);
  }

  clear() {
    this.values.clear();
  }
}

const localStorage = new MemoryStorage();
const eventTarget = new EventTarget();
const fakeWindow = Object.assign(eventTarget, {
  localStorage,
  setTimeout,
  clearTimeout,
});

Object.defineProperty(globalThis, 'window', { value: fakeWindow, configurable: true });
Object.defineProperty(globalThis, 'localStorage', { value: localStorage, configurable: true });

const favorites = await import('../src/services/favorites/favorites.service');

localStorage.setItem('wishlistFishIds', JSON.stringify(['species_a']));
localStorage.setItem('aquarium_app_state_v1', JSON.stringify({
  version: 1,
  wishlist: ['species_b'],
  aquariums: [],
}));

assert.deepEqual(favorites.getSpeciesFavoriteIds().sort(), ['species_a', 'species_b']);

let changeCount = 0;
const unsubscribe = favorites.subscribeToFavorites(() => {
  changeCount += 1;
});

favorites.addSpeciesFavorite('species_c');
assert.deepEqual(favorites.getSpeciesFavoriteIds().sort(), ['species_a', 'species_b', 'species_c']);
assert.equal(changeCount, 1);

assert.equal(favorites.toggleSpeciesFavorite('species_b'), false);
assert.deepEqual(favorites.getSpeciesFavoriteIds().sort(), ['species_a', 'species_c']);
assert.equal(changeCount, 2);

favorites.toggleCareFavorite({ id: 'guide_a', title: '指南 A', favoritedAt: '2026-07-11T00:00:00.000Z' });
assert.equal(favorites.getFavoriteCounts().care, 1);
assert.equal(changeCount, 3);

favorites.toggleCareFavorite({ id: 'guide_a', title: '指南 A', favoritedAt: '2026-07-11T00:00:00.000Z' });
assert.equal(favorites.getFavoriteCounts().care, 0);
assert.equal(changeCount, 4);

unsubscribe();

// A save error must not silently commit a new wishlist into only part of
// the local browser state. Simulate failure after an earlier key was written
// and again at the final canonical-state commit.
const snapshotKeys = [
  'aquarium_app_state_v1', 'aquariums', 'wishlistFishIds',
  'aquarium_diagnosis_records', 'deceasedRecords',
] as const;
const snapshot = () => Object.fromEntries(
  snapshotKeys.map(key => [key, localStorage.getItem(key)]),
);
const firstValid = snapshot();
const realSetItem = localStorage.setItem.bind(localStorage);
for (const failKey of ['wishlistFishIds', 'aquarium_app_state_v1']) {
  let calls = 0;
  localStorage.setItem = (key: string, value: string) => {
    if (key === failKey) throw new Error('SIMULATED_LOCAL_WRITE_FAILURE:' + key);
    calls++;
    realSetItem(key, value);
  };
  try {
    assert.throws(() => favorites.addSpeciesFavorite('species_failure'), /SIMULATED_LOCAL_WRITE_FAILURE/);
    assert.ok(calls > 0, 'test must fail after at least one successful key write');
  } finally {
    localStorage.setItem = realSetItem;
  }
  assert.deepEqual(snapshot(), firstValid, 'failed storage save must preserve every previous local key');
  assert.equal(favorites.getSpeciesFavoriteIds().includes('species_failure'), false);
}
favorites.addSpeciesFavorite('species_success');
assert.ok(favorites.getSpeciesFavoriteIds().includes('species_success'));
assert.equal(favorites.getSpeciesFavoriteIds().includes('species_failure'), false);
// Debounced saves use the same transactional writer. A delayed storage
// failure must not leave even an apparently successful partial backup.
const { patchLocalAppState } = await import('../src/services/storage/local-app-state');
Object.assign(fakeWindow, { location: { pathname: '/compatibility' } });
const beforeDebounced = snapshot();
localStorage.setItem = (key: string, value: string) => {
  if (key === 'wishlistFishIds') throw new Error('SIMULATED_DEBOUNCED_LOCAL_WRITE_FAILURE');
  realSetItem(key, value);
};
try {
  patchLocalAppState({ wishlist: ['species_never_committed'] }, { debounce: true });
  await new Promise(resolve => setTimeout(resolve, 780));
} finally {
  localStorage.setItem = realSetItem;
}
assert.deepEqual(snapshot(), beforeDebounced, 'failed debounced storage operation must roll back every key');
assert.equal(favorites.getSpeciesFavoriteIds().includes('species_never_committed'), false);
patchLocalAppState({ wishlist: [...favorites.getSpeciesFavoriteIds(), 'species_async_success'] }, { debounce: true });
await new Promise(resolve => setTimeout(resolve, 780));
assert.ok(favorites.getSpeciesFavoriteIds().includes('species_async_success'));
console.log('T4_DEBOUNCED_LOCAL_STATE_WRITE_ROLLBACK_AND_RETRY_PASS');
console.log('T4_LOCAL_STATE_PARTIAL_WRITE_ROLLBACK_PASS');
console.log('favorites service: all checks passed');


// Complete compatibility proposal drafts share the existing transactional
// local state. They never create resident fish or approve an actual addition.
const { saveCompatibilityDraft, getSavedCompatibilityDraft, loadAppStateFromStorage } =
  await import('../src/services/storage/local-app-state');
const initialDraftStore = loadAppStateFromStorage();
assert.equal(getSavedCompatibilityDraft('tank-A'), null, 'old storage without drafts remains readable');
patchLocalAppState({
  currentAquariumId: 'tank-A',
  aquariums: [
    { id: 'tank-A', name: 'A隔离缸', fishes: [{ id: 'resident-A', fishId: 'sp_0443', quantity: 6 }] },
    { id: 'tank-B', name: 'B隔离缸', fishes: [] },
  ] as typeof initialDraftStore.aquariums,
});
const tankAResidentsBefore = JSON.stringify(loadAppStateFromStorage().aquariums);
const a = saveCompatibilityDraft({
  aquariumId: 'tank-A',
  items: [
    { fishId: 'sp_0431', quantity: 8, lifeStage: 'adult' },
    { fishId: 'sp_0432', quantity: 6, lifeStage: 'juvenile' },
  ],
});
const b = saveCompatibilityDraft({
  aquariumId: 'tank-B',
  items: [{ fishId: 'sp_0436', quantity: 5, lifeStage: 'unknown' }],
});
assert.deepEqual(getSavedCompatibilityDraft('tank-A'), a);
assert.deepEqual(getSavedCompatibilityDraft('tank-B'), b);
assert.equal(getSavedCompatibilityDraft(null), null);
assert.deepEqual(getSavedCompatibilityDraft('tank-A')?.items.map(item => item.quantity), [8, 6]);
assert.deepEqual(getSavedCompatibilityDraft('tank-A')?.items.map(item => item.lifeStage), ['adult', 'juvenile']);
assert.equal(JSON.stringify(loadAppStateFromStorage().aquariums), tankAResidentsBefore);
assert.ok(favorites.getSpeciesFavoriteIds().includes('sp_0436'));
assert.ok(favorites.getSpeciesFavoriteIds().includes('sp_0431'));
assert.throws(() => saveCompatibilityDraft({
  aquariumId: 'tank-A',
  items: [{ fishId: 'sp_0431', quantity: 0, lifeStage: 'adult' }],
}), /未保存/);
assert.deepEqual(getSavedCompatibilityDraft('tank-A'), a);
const beforeFailedDraft = snapshot();
localStorage.setItem = (key: string, value: string) => {
  if (key === 'aquarium_app_state_v1') throw new Error('SIMULATED_DRAFT_CANONICAL_FAILURE');
  realSetItem(key, value);
};
try {
  assert.throws(() => saveCompatibilityDraft({
    aquariumId: 'tank-A',
    items: [{ fishId: 'sp_0434', quantity: 10, lifeStage: 'adult' }],
  }), /SIMULATED_DRAFT_CANONICAL_FAILURE/);
} finally {
  localStorage.setItem = realSetItem;
}
assert.deepEqual(snapshot(), beforeFailedDraft, 'failed draft save must restore entire canonical and legacy wishlist state');
assert.deepEqual(getSavedCompatibilityDraft('tank-A'), a);
assert.equal(favorites.getSpeciesFavoriteIds().includes('sp_0434'), false, 'failed draft must not create wishlist favorite');
assert.equal(loadAppStateFromStorage().aquariums[0].fishes.length, 1);
assert.equal(loadAppStateFromStorage().aquariums[1].fishes.length, 0);
console.log('T4_PER_TANK_COMPATIBILITY_DRAFT_ATOMIC_READBACK_AND_FAILURE_ROLLBACK_PASS');
