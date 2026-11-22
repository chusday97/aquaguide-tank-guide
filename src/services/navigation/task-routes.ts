const withSource = (path: string, source?: string) => {
  if (!source) return path;
  const hashIndex = path.indexOf('#');
  const base = hashIndex >= 0 ? path.slice(0, hashIndex) : path;
  const hash = hashIndex >= 0 ? path.slice(hashIndex) : '';
  const separator = base.includes('?') ? '&' : '?';
  return `${base}${separator}source=${encodeURIComponent(source)}${hash}`;
};

const encyclopediaBrowseWith = (options: { source?: string; difficulty?: string; speciesId?: string } = {}) => {
  const query = new URLSearchParams({ mode: 'browse' });
  if (options.difficulty) query.set('difficulty', options.difficulty);
  if (options.speciesId) query.set('species', options.speciesId);
  if (options.source) query.set('source', options.source);
  return `/encyclopedia?${query.toString()}`;
};

const encyclopediaCompatibilityWith = (options: { source?: string; speciesId?: string } = {}) => {
  const query = new URLSearchParams({ mode: 'compatibility' });
  if (options.speciesId) query.set('species', options.speciesId);
  if (options.source) query.set('source', options.source);
  return `/encyclopedia?${query.toString()}`;
};

const compatibilityWith = (options: { source?: string; speciesIds?: string[]; aquariumId?: string } = {}) => {
  const query = new URLSearchParams();
  if (options.source) query.set('source', options.source);
  if (options.aquariumId) query.set('tank', options.aquariumId);
  if (options.speciesIds?.length) query.set('species', options.speciesIds.join(','));
  const suffix = query.toString();
  return suffix ? `/compatibility?${suffix}` : '/compatibility';
};

/** Local, same-tank, same-workflow return only. Never autorun stocking. */
export const getCompatibilityReturnAfterTankSettings = (requested: string | null, savedAquariumId: string): string | null => {
  if (!requested?.startsWith('/compatibility?')) return null;
  const params = new URLSearchParams(requested.slice('/compatibility?'.length));
  if (params.get('tank') !== savedAquariumId || params.get('source') !== 'tank-settings-return') return null;
  return requested;
};

export const taskRoutes = {
  aquarium: {
    home: '/aquarium',
    create: (source?: string) => source
      ? `/aquarium?action=create&source=${encodeURIComponent(source)}`
      : '/aquarium?action=create',
    setup: (source?: string) => source
      ? `/aquarium?action=setup&source=${encodeURIComponent(source)}`
      : '/aquarium?action=setup',
    addSpecies: (speciesId?: string, source?: string) => withSource(
      speciesId
        ? `/aquarium?action=add-species&species=${encodeURIComponent(speciesId)}`
        : '/aquarium?action=add-species',
      source,
    ),
    recordExisting: (speciesId?: string, source?: string) => withSource(
      speciesId
        ? `/aquarium?action=record-existing&species=${encodeURIComponent(speciesId)}`
        : '/aquarium?action=record-existing',
      source,
    ),
    planSpecies: (speciesId?: string, source?: string) => withSource(
      speciesId
        ? `/aquarium?action=plan-species&species=${encodeURIComponent(speciesId)}`
        : '/aquarium?action=plan-species',
      source,
    ),
    dailyCheck: '/aquarium?action=daily-check',
    dailyCheckFrom: (source?: string) => withSource('/aquarium?action=daily-check', source),
    dailyCheckReview: (options: { problemType: string; reviewId?: string; source?: string }) => {
      const query = new URLSearchParams({ action: 'daily-check', problem: options.problemType });
      if (options.reviewId) query.set('review', options.reviewId);
      if (options.source) query.set('source', options.source);
      return `/aquarium?${query.toString()}`;
    },
    livestock: '/aquarium?action=livestock',
    livestockFrom: (source?: string) => withSource('/aquarium?action=livestock', source),
    waterChange: '/aquarium?action=water-change',
    waterChangeFrom: (source?: string) => withSource('/aquarium?action=water-change', source),
    timeline: (aquariumId: string, source?: string) => withSource(`/aquarium?action=timeline&tank=${encodeURIComponent(aquariumId)}`, source),
    settings: (panel: 'size' | 'parameters' | 'equipment', source?: string) => withSource(`/aquarium#settings-${panel}`, source),
    /** Return to the original combination after saving measurements, without authorizing stocking. */
    settingsForCompatibility: (panel: 'size' | 'parameters' | 'equipment', aquariumId: string, speciesIds: string[]) => {
      const query = new URLSearchParams({
        tank: aquariumId,
        returnTo: compatibilityWith({ aquariumId, speciesIds, source: 'tank-settings-return' }),
      });
      return `/aquarium?${query.toString()}#settings-${panel}`;
    },
  },
  encyclopedia: {
    home: '/encyclopedia',
    compatibility: '/encyclopedia?mode=compatibility',
    compatibilityWith: (source?: string) => encyclopediaCompatibilityWith({ source }),
    compatibilitySpecies: (speciesId: string, source?: string) => encyclopediaCompatibilityWith({ speciesId, source }),
    browse: '/encyclopedia?mode=browse',
    browseWith: (options: { source?: string; difficulty?: string } = {}) => encyclopediaBrowseWith(options),
    species: (speciesId: string, source?: string) => encyclopediaBrowseWith({ speciesId, source }),
    /** Search selects the existing atlas cover, not a second species modal/card. */
    focusSpecies: (speciesId: string, source?: string) => {
      const params = new URLSearchParams({ mode: 'browse', focus: speciesId });
      if (source) params.set('source', source);
      return `/encyclopedia?${params.toString()}`;
    },
  },
  compatibility: {
    home: '/compatibility',
    with: compatibilityWith,
  },
  care: {
    home: '/care',
    recommendations: '/care#care-recommendations',
    search: '/care#care-search',
    results: '/care#care-results',
    favorites: '/care#care-favorites',
    topic: (topicId: string, source?: string) => withSource(`/care?topic=${encodeURIComponent(topicId)}`, source),
  },
  collection: {
    home: '/collection',
    wishlist: '/collection/wishlist',
    care: '/collection/care',
    history: '/collection/history',
    speciesHistory: (speciesId: string) => `/collection/history/species/${encodeURIComponent(speciesId)}`,
    memorial: '/collection/memorial',
    memorialDetail: (recordId: string) => `/collection/memorial/${encodeURIComponent(recordId)}`,
  },
  identify: {
    home: '/encyclopedia',
  },
  search: {
    home: '/search',
    query: (value: string, source?: string) => withSource(`/search?q=${encodeURIComponent(value)}`, source),
  },
} as const;

export type AquariumTaskAction =
  | 'add-species'
  | 'record-existing'
  | 'plan-species'
  | 'daily-check'
  | 'livestock'
  | 'water-change'
  | 'create'
  | 'setup';

export const isAquariumTaskAction = (value: string | null): value is AquariumTaskAction => (
  value === 'add-species'
  || value === 'record-existing'
  || value === 'plan-species'
  || value === 'daily-check'
  || value === 'livestock'
  || value === 'water-change'
  || value === 'create'
  || value === 'setup'
);
