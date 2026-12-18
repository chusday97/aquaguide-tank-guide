import assert from 'node:assert/strict';
import { resolveApiBaseUrl, resolveApiV1Url, takeStartupPublicResponse } from '../src/services/api/api-origin.ts';
import { apiRequest } from '../src/services/api/api-client';
import { loadGitRuntimeAuthoritySnapshot, resetGitRuntimeAuthoritySnapshotForTest } from '../src/data/gitRuntimeAuthority';

assert.equal(
  resolveApiV1Url('/ai/species-recognition', { hostname: 'aquaguide.chusday.dpdns.org' }),
  'https://aqua-tank-guide.vercel.app/api/v1/ai/species-recognition',
);

assert.equal(
  resolveApiV1Url('/catalog/releases/current', { hostname: 'aqua-tank-guide.vercel.app' }),
  '/api/v1/catalog/releases/current',
);

assert.equal(
  resolveApiV1Url('/aquariums', { hostname: 'localhost' }),
  '/api/v1/aquariums',
);

assert.equal(
  resolveApiV1Url('/aquariums', { hostname: 'preview.example.test' }),
  '/api/v1/aquariums',
);

assert.equal(
  resolveApiV1Url('/api/v1/aquariums', {
    env: { VITE_API_BASE_URL: 'https://api.example.test/' },
    hostname: 'aquaguide.chusday.dpdns.org',
  }),
  'https://api.example.test/api/v1/aquariums',
);

assert.equal(
  resolveApiBaseUrl({
    env: { VITE_API_BASE_URL: 'https://api.example.test///' },
    hostname: 'aquaguide.chusday.dpdns.org',
  }),
  'https://api.example.test',
);

assert.equal(resolveApiV1Url('//business-health', { hostname: 'localhost' }), '/api/v1/business-health');
assert.equal(resolveApiV1Url('/business-health', { hostname: '127.0.0.1' }), '/api/v1/business-health');

assert.equal(
  resolveApiV1Url('/local-admin/status', { hostname: 'aquaguide.chusday.dpdns.org' }),
  '/api/v1/local-admin/status',
);

// Prefetch is a one-shot optimization, not a replacement authority or cache.
const originalWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
const originalFetch = globalThis.fetch;
const origin = 'https://preview.example.test';
const contentPath = '/api/v1/content-bootstrap?locale=zh-CN&view=runtime';
const authorityPath = '/api/v1/compatibility-bootstrap';
const prefetched = (data: string) => new Response(JSON.stringify({ data }), { headers: { 'Content-Type': 'application/json' } });
const reads: Record<string, { expiresAt: number; response: Promise<Response | null> }> = Object.create(null);
const setRead = (url: string, response: Promise<Response | null>, expiresAt = Date.now() + 60000) => {
  reads[origin + url] = { expiresAt, response };
};
const requests: string[] = [];
try {
  Object.defineProperty(globalThis, 'window', { configurable: true, value: {
    location: { href: origin + '/encyclopedia', hostname: 'preview.example.test' }, __aquaStartupReads: reads,
  } });
  globalThis.fetch = (async input => {
    requests.push(String(input));
    return prefetched('network');
  }) as typeof fetch;
  setRead(contentPath, Promise.resolve(prefetched('early')));
  assert.equal(await takeStartupPublicResponse(contentPath.replace('zh-CN', 'en')), null);
  assert.equal(await takeStartupPublicResponse('https://other.example.test' + contentPath), null);
  assert.equal(await apiRequest('/content-bootstrap?locale=zh-CN&view=runtime', { authenticated: false }), 'early');
  assert.equal(requests.length, 0, 'matching prefetch must avoid a second request');
  assert.equal(await apiRequest('/content-bootstrap?locale=zh-CN&view=runtime', { authenticated: false }), 'network');
  setRead(contentPath, Promise.resolve(prefetched('expired')), Date.now() - 1);
  assert.equal(await takeStartupPublicResponse(contentPath), null);
  setRead(contentPath, Promise.resolve(null));
  assert.equal(await apiRequest('/content-bootstrap?locale=zh-CN&view=runtime', { authenticated: false }), 'network');
  setRead(authorityPath, Promise.resolve(prefetched('old')));
  assert.equal(await apiRequest('/compatibility-bootstrap?fresh=1', { authenticated: false }), 'network');
  assert.equal(await apiRequest('/compatibility-bootstrap', { authenticated: false, cache: 'no-store' }), 'network');
  assert.equal(await apiRequest('/compatibility-bootstrap', { authenticated: false }), 'old');
  setRead('/runtime-authority.json', Promise.resolve(prefetched('old snapshot')));
  resetGitRuntimeAuthoritySnapshotForTest();
  await loadGitRuntimeAuthoritySnapshot(true);
  assert(requests.some(url => url.startsWith('/runtime-authority.json?v=')));
  assert(reads[origin + '/runtime-authority.json'], 'fresh snapshot must not consume startup response');
  const abort = new AbortController();
  setRead(contentPath, new Promise(() => {}));
  const pending = takeStartupPublicResponse(contentPath, abort.signal);
  abort.abort();
  await assert.rejects(pending, { name: 'AbortError' });
  assert.equal(await takeStartupPublicResponse(contentPath), null);
  console.log('early startup reads: exact route, single use, expiry, failed-read fallback, fresh bypass and abort PASS');
} finally {
  globalThis.fetch = originalFetch;
  resetGitRuntimeAuthoritySnapshotForTest();
  if (originalWindow) Object.defineProperty(globalThis, 'window', originalWindow);
  else Reflect.deleteProperty(globalThis, 'window');
}

console.log('API origin contract verified: custom production host, overrides, same-origin defaults, and local-admin isolation');
