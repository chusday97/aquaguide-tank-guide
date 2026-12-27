export const COMPATIBILITY_SELECTION_SESSION_KEY = 'aquaguide_compatibility_selection';
export const COMPATIBILITY_SELECTION_CHANGED_EVENT = 'aquaguide:compatibility-selection-changed';

const normalizeIds = (value: unknown) => (
  Array.isArray(value)
    ? Array.from(new Set(value.filter((id): id is string => typeof id === 'string' && id.length > 0)))
    : []
);

export const getCompatibilitySelection = () => {
  if (typeof window === 'undefined') return [] as string[];
  try {
    return normalizeIds(JSON.parse(window.sessionStorage.getItem(COMPATIBILITY_SELECTION_SESSION_KEY) || '[]'));
  } catch {
    return [];
  }
};

export const setCompatibilitySelection = (ids: Iterable<string>) => {
  const normalized = normalizeIds(Array.from(ids));
  if (typeof window !== 'undefined') {
    const prev = window.sessionStorage.getItem(COMPATIBILITY_SELECTION_SESSION_KEY);
    const nextJson = JSON.stringify(normalized);
    window.sessionStorage.setItem(COMPATIBILITY_SELECTION_SESSION_KEY, nextJson);
    if (prev !== nextJson) {
      window.dispatchEvent(new Event(COMPATIBILITY_SELECTION_CHANGED_EVENT));
    }
  }
  return normalized;
};

export const subscribeCompatibilitySelection = (listener: () => void) => {
  if (typeof window === 'undefined') return () => {};
  const handler = () => listener();
  window.addEventListener(COMPATIBILITY_SELECTION_CHANGED_EVENT, handler);
  return () => {
    window.removeEventListener(COMPATIBILITY_SELECTION_CHANGED_EVENT, handler);
  };
};
