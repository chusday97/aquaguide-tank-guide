import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';

// Isolated network fixture: never writes reviewed DB, Field Authority, or Git.
// Browser must open the detail BEFORE the 6.5s reviewed-db response arrives.
const baseUrl = process.env.AQUA_DETAIL_BASE_URL || 'http://127.0.0.1:3147';
const git = JSON.parse(readFileSync('public/runtime-authority.json', 'utf8')).compatibility;
assert.equal(git.authority, 'reviewed-git');
const fields = ['temperature', 'ph', 'tank_size'];
const approved = (id) => ({
  catalogKey: id, version: 1, approvedFields: fields,
  fact: {
    id, waterType: 'freshwater', reviewed: false,
    temperatureMinC: 18, temperatureMaxC: 24,
    phMin: 6.5, phMax: 7.5, minTankLiters: 100,
    compatibilityReviewedFacts: fields,
    compatibilityFactDispositions: Object.fromEntries(fields.map(k => [k, 'ready'])),
  },
  fieldCitations: Object.fromEntries(fields.map(k => [k, [{
    id: 'isolated-aqua-qa-' + k,
    url: 'https://example.org/aqua-isolated-qa-' + k,
    version: 1, reviewStatus: 'reviewed',
  }]])),
});
const response = {
  ...git, authority: 'reviewed-db',
  fieldAuthorities: [approved('sp_0040'), approved('sp_0021')],
};
const cases = [
  { id: 'sp_0040', width: 1440, expected: 'reviewed' },
  { id: 'sp_0021', width: 390, expected: 'pending' },
];
const browser = await chromium.launch({
  headless: true,
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
});
const results = [];
try {
  for (const tc of cases) {
    const ctx = await browser.newContext({
      viewport: {width: tc.width, height: 900},
      locale: 'zh-CN', isMobile: tc.width === 390, hasTouch: tc.width === 390,
    });
    try {
      await ctx.addInitScript(({id}) => {
        localStorage.setItem('aquaguide_locale', 'zh-CN');
        localStorage.setItem('wishlistFishIds', JSON.stringify([id]));
      }, {id: tc.id});
      const page = await ctx.newPage();
      const jsErrors = [];
      page.on('pageerror', error => jsErrors.push(error.message));
      let delivered = 0;
      let doFreshReviewedRefresh = false;
      await page.route('**/api/v1/compatibility-bootstrap**', async route => {
        if (!doFreshReviewedRefresh) {
          // Do not block the initial Git-reviewed startup; the scenario begins
          // with the detail already open, then explicitly requests fresh DB.
          await route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({error:{code:'DEPENDENCY_UNAVAILABLE',message:'initial Git baseline'},requestId:'aqua-initial-git'})});
          return;
        }
        await new Promise(resolve => setTimeout(resolve, 6500));
        await route.fulfill({
          status: 200, contentType: 'application/json',
          body: JSON.stringify({ data: response, requestId: 'aqua-detail-isolated-qa' }),
        });
        delivered += 1;
      });
      await page.goto(baseUrl + '/collection/wishlist', { waitUntil: 'domcontentloaded', timeout: 60000 });
      await page.locator('#collection-wishlist-' + tc.id + ' button').first().click({timeout: 35000});
      const dialog = page.locator('[role="dialog"][data-surface]:visible');
      await dialog.waitFor({timeout: 25000});
      const advanced = dialog.locator('[data-species-advanced-details]');
      await advanced.locator('summary').click();
      const tempCard = advanced.locator('[data-aqua-home-temp-source]').first();
      const phCard = advanced.locator('[data-aqua-home-ph-source]').first();
      const before = {
        temperature: await tempCard.getAttribute('data-aqua-home-temp-source'),
        ph: await phCard.getAttribute('data-aqua-home-ph-source'),
      };
      if (tc.id === 'sp_0040') {
        assert.equal(before.temperature, 'catalog_reference',
          'The previously opened detail must start with an unreviewed catalog value');
      } else {
        assert.equal(before.temperature, 'pending',
          'Identity held detail must begin pending');
      }
      // Explicit fresh refresh begins only AFTER opening the detail and
      // observing the initial unreviewed/pending state. Using the Vite dev
      // module instance guarantees the same store that React subscribes to.
      doFreshReviewedRefresh = true;
      const refreshState = await page.evaluate(async () => {
        const service = await import('/src/data/runtimeCompatibilityEvidence.ts');
        const status = await service.hydrateReviewedCompatibilityEvidence(true);
        const registry = await import('/src/data/runtimeCompatibilityRegistry.ts');
        return {
          status: status.source,
          runtimeField: Boolean(registry.getRuntimeReviewedFieldAuthority('sp_0040')),
          revision: service.getRuntimeCompatibilityEvidenceRevision(),
        };
      });
      assert.ok(delivered >= 1, 'Network mock must reach the mounted application');
      assert.equal(refreshState.status, 'reviewed-git');
      assert.equal(refreshState.runtimeField, true, 'Reviewed DB partial field must reach the authoritative runtime Registry');
      await page.waitForTimeout(350);
      const after = {
        temperature: await tempCard.getAttribute('data-aqua-home-temp-source'),
        ph: await phCard.getAttribute('data-aqua-home-ph-source'),
        text: await advanced.innerText(),
        summary: await dialog.innerText(),
      };
      assert.equal(after.temperature, tc.expected);
      assert.equal(after.ph, tc.expected);
      if (tc.expected === 'reviewed') {
        assert.match(after.text, /18\s*–\s*24/);
        assert.match(after.text, /6\.5\s*–\s*7\.5/);
        assert.match(after.summary, /18–24℃/);
        assert.match(after.text, /≥100L/);
      } else {
        assert.doesNotMatch(after.text, /18\s*–\s*24/);
        assert.doesNotMatch(after.text, /6\.5\s*–\s*7\.5/);
        assert.match(after.summary, /身份未核清/);
      }
      assert.deepEqual(jsErrors, []);
      results.push({
        speciesId: tc.id, width: tc.width, before,
        after: {temperature: after.temperature, ph: after.ph},
        reviewedValuesAfterDelay: tc.expected === 'reviewed',
        identityHoldPreserved: tc.expected === 'pending',
        mockLatencyMs: 6500, delivered, revision: refreshState.revision, jsErrors: jsErrors.length,
      });
    } finally {
      await ctx.close();
    }
  }
  console.log('AQUA_OPEN_DETAIL_LATE_DB_REVIEWED_FIELDS_REAL_CHROME_PASS', JSON.stringify(results));
} finally {
  await browser.close();
}
