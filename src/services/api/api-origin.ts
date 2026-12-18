const AQUAGUIDE_VERCEL_API_ORIGIN = 'https://aqua-tank-guide.vercel.app';
const AQUAGUIDE_CUSTOM_PRODUCTION_HOST = 'aquaguide.chusday.dpdns.org';

type ApiOriginContext = {
  explicitBaseUrl?: string;
  hostname?: string;
  env?: { VITE_API_BASE_URL?: string };
};

const runtimeApiBaseUrl = (context: ApiOriginContext) => {
  if (context.env) return context.env.VITE_API_BASE_URL?.trim() || '';
  const env = (import.meta as ImportMeta & { env?: { VITE_API_BASE_URL?: string } }).env;
  return env?.VITE_API_BASE_URL?.trim() || '';
};

const runtimeHostname = () => (
  typeof window !== 'undefined' ? window.location.hostname : ''
);

const normalizeBaseUrl = (value: string) => value.trim().replace(/\/+$/, '');

export const resolveApiBaseUrl = (context: ApiOriginContext = {}) => {
  const explicitBaseUrl = normalizeBaseUrl(context.explicitBaseUrl ?? runtimeApiBaseUrl(context));
  if (explicitBaseUrl) return explicitBaseUrl;

  const hostname = (context.hostname ?? runtimeHostname()).toLowerCase();
  if (hostname === AQUAGUIDE_CUSTOM_PRODUCTION_HOST) return AQUAGUIDE_VERCEL_API_ORIGIN;

  return '';
};

export const resolveApiV1Url = (path: string, context: ApiOriginContext = {}) => {
  const pathWithoutLeadingSlashes = path.replace(/^\/+/, '');
  const normalizedPath = pathWithoutLeadingSlashes === 'api/v1' || pathWithoutLeadingSlashes.startsWith('api/v1/')
    ? `/${pathWithoutLeadingSlashes}`
    : `/api/v1/${pathWithoutLeadingSlashes}`;

  if (normalizedPath === '/api/v1/local-admin' || normalizedPath.startsWith('/api/v1/local-admin/')) {
    return normalizedPath;
  }

  const baseUrl = resolveApiBaseUrl(context);
  return baseUrl ? baseUrl + normalizedPath : normalizedPath;
};

// The built atlas HTML can start public GETs before the entry module executes.
// Consume each exact URL at most once. Never cache authenticated/fresh reads
// or accept an expired, failed or differently routed response.
type StartupRead = { expiresAt: number; response: Promise<Response | null> };
export const takeStartupPublicResponse = async (url: string, signal?: AbortSignal): Promise<Response | null> => {
  if (typeof window === 'undefined') return null;
  const reads = (window as Window & { __aquaStartupReads?: Record<string, StartupRead> }).__aquaStartupReads;
  if (!reads) return null;
  const key = new URL(url, window.location.href).href;
  const read = reads[key];
  if (!read) return null;
  delete reads[key];
  if (Date.now() > read.expiresAt) return null;
  signal?.throwIfAborted();
  if (!signal) return read.response.catch(() => null);
  let onAbort: (() => void) | undefined;
  try {
    return await Promise.race([
      read.response.catch(() => null),
      new Promise<never>((_resolve, reject) => {
        onAbort = () => reject(signal.reason);
        signal.addEventListener('abort', onAbort, { once: true });
      }),
    ]);
  } finally {
    if (onAbort) signal.removeEventListener('abort', onAbort);
  }
};
