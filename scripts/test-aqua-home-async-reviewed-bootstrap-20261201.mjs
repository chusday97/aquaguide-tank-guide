import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';

// Synthetic field never published; only this isolated Chrome context receives it.
const snapshot = JSON.parse(readFileSync('public/runtime-authority.json', 'utf8'));
assert.equal(snapshot.compatibility?.authority, 'reviewed-git');
const syntheticKey = 'sp_qa_synthetic';
const reviewedField = {
  catalogKey: syntheticKey,
  approvedFields: ['temperature'],
  version: 1,
  fact: {
    id: syntheticKey, reviewed: false,
    temperatureMin: 24, temperatureMax: 27,
    compatibilityFactDispositions: { temperature: 'ready' },
    compatibilityReviewedFacts: ['temperature'],
  },
  fieldCitations: {
    temperature: [{
      id: 'isolated-test-source', url: 'https://example.org/isolation-only',
      reviewStatus: 'reviewed', version: 1,
    }],
  },
};
const payload = (valid) => ({
  authority: 'reviewed-db',
  profiles: snapshot.compatibility.profiles,
  pairRules: snapshot.compatibility.pairRules,
  counts: {
    profiles: snapshot.compatibility.profiles.length,
    pairRules: snapshot.compatibility.pairRules.length,
  },
  fieldAuthorities: [{
    ...reviewedField,
    fieldCitations: { temperature: [{
      ...reviewedField.fieldCitations.temperature[0],
      reviewStatus: valid ? 'reviewed' : 'draft',
    }] },
  }],
});
const browser = await chromium.launch({
  headless: true,
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
});
const context = await browser.newContext({
  viewport: {width: 390, height: 844}, locale: 'zh-CN',
  isMobile: true, hasTouch: true,
});
let invalid = false;
let requests = 0;
let delivered = 0;
try {
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('http://127.0.0.1:3135/compatibility', {waitUntil: 'domcontentloaded'});
  const firstScreen = page.locator('[data-surface="compatibility-checkout-drawer"]');
  await firstScreen.waitFor({timeout: 75000});
  // Do not let the app's initial hydration consume the delayed test fixture;
  // intercept only the explicit refresh whose timing we measure.
  await page.route('**/api/v1/compatibility-bootstrap**', async route => {
    requests++;
    const valid = !invalid;
    await new Promise(resolve => setTimeout(resolve, 6500));
    if (route.request().failure()) return;
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ data: payload(valid), requestId: 'aqua-isolated-qa' }),
    });
    delivered++;
  });
  const quick = await page.evaluate(async () => {
    const mod = await import('/src/data/runtimeCompatibilityEvidence.ts');
    const before = mod.getRuntimeCompatibilityEvidenceRevision();
    const start = performance.now();
    const status = await mod.hydrateReviewedCompatibilityEvidence(false);
    const durationMs = performance.now() - start;
    return {
      before, after: mod.getRuntimeCompatibilityEvidenceRevision(),
      durationMs, source: status.source,
    };
  });
  assert.equal(quick.source, 'reviewed-git');
  assert.ok(quick.durationMs < 1800,
    'reviewed Git baseline should return before a 6.5s DB response: '+quick.durationMs);
  // Await only the mocked DB latency; the same page context must observe
  // the runtime cache instead of polling a different injected JS world.
  await page.waitForTimeout(7700);
  assert.ok(delivered >= 1, 'the delayed reviewed response must actually reach the client');
  const positive = await page.evaluate(async key => {
    const svc = await import('/src/data/runtimeCompatibilityEvidence.ts');
    const registry = await import('/src/data/runtimeCompatibilityRegistry.ts');
    return {
      revision: svc.getRuntimeCompatibilityEvidenceRevision(),
      source: svc.getRuntimeCompatibilityStatus().source,
      partial: Boolean(registry.getRuntimeReviewedFieldAuthority(key)),
    };
  }, syntheticKey);
  console.log('AQUA_ASYNC_HYDRATION_SEQUENCE', JSON.stringify({quick, positive, requests, delivered}));
  assert.ok(positive.revision > quick.after);
  assert.equal(positive.source, 'reviewed-git');
  assert.equal(positive.partial, true);

  // Fresh admin refresh must still await the reviewed response, and a
  // draft citation must fail closed and restore the Git-only baseline.
  invalid = true;
  const refreshed = await page.evaluate(async () => {
    const mod = await import('/src/data/runtimeCompatibilityEvidence.ts');
    const start = performance.now();
    const status = await mod.hydrateReviewedCompatibilityEvidence(true);
    return {source: status.source, durationMs: performance.now() - start};
  });
  assert.ok(refreshed.durationMs >= 6000);
  const denied = await page.evaluate(async key => {
    const mod = await import('/src/data/runtimeCompatibilityRegistry.ts');
    return {
      source: mod.getRuntimeCompatibilityStatus().source,
      hasUnreviewedField: Boolean(mod.getRuntimeReviewedFieldAuthority(key)),
    };
  }, syntheticKey);
  assert.equal(denied.source, 'reviewed-git');
  assert.equal(denied.hasUnreviewedField, false);
  assert.deepEqual(errors, []);
  console.log('AQUA_ASYNC_REVIEWED_BOOTSTRAP_REAL_CHROME_PASS', JSON.stringify({
    width: 390,
    gitFirstMs: Math.round(quick.durationMs),
    dbMockLatencyMs: 6500,
    validDelayedReviewedFieldApplied: positive.partial,
    latestAuthorityRevision: positive.revision,
    invalidCitationRejected: !denied.hasUnreviewedField,
    freshRefreshWaited: true,
    requestCount: requests,
    reactErrors: errors.length,
  }));
} finally {
  await context.close();
  await browser.close();
}
