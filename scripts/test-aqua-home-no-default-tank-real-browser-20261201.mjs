import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// No saved tank must never be displayed as a measured 60L/25°C aquarium.
// This checks presentation only; the compatibility engine is unchanged.
const base = process.env.AQUA_PREVIEW_URL || 'http://127.0.0.1:3135';
const widths = process.env.AQUA_ONLY_WIDTH ? [Number(process.env.AQUA_ONLY_WIDTH)] : [390, 1280];
assert.ok(widths.every(width => [390, 1280].includes(width)));
const browser = await chromium.launch({
  headless: true,
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
});
try {
  for (const width of widths) {
    const context = await browser.newContext({
      viewport: { width, height: 860 },
      locale: 'zh-CN',
      isMobile: width === 390,
      hasTouch: width === 390,
    });
    try {
      await context.addInitScript(() => {
        localStorage.setItem('aquarium_app_state_v1', JSON.stringify({
          version: 1,
          currentAquariumId: '',
          aquariums: [],
          wishlist: [],
          dismissedRecommendations: [],
          diagnosisRecords: [],
          compatibilityRecords: [],
          deceasedRecords: [],
          feedingRecords: [],
          observationRecords: [],
          riskReminderState: {},
          updatedAt: '2026-12-01T00:00:00Z',
          onboarding: {
            version: 1, status: 'completed', viewedSpecies: true,
            aquariumConfigured: false, taskCardDismissed: true,
          },
        }));
        localStorage.setItem('aquaguide_locale', 'zh-CN');
      });
      const page = await context.newPage();
      page.setDefaultTimeout(65000);
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.goto(base + '/compatibility', { waitUntil: 'domcontentloaded' });
      const noTank = page.locator('[data-ui-block="compatibility-no-tank-context"]');
      await noTank.waitFor();
      const shown = await noTank.innerText();
      assert.match(shown, /未选择实际鱼缸/u);
      assert.match(shown, /容量、水温和 pH 尚未记录/u);
      assert.doesNotMatch(shown, /60L|25°C|中性水草缸/u);
      assert.deepEqual(errors, []);
      console.log('AQUA_HOME_NO_FAKE_TANK_CONTEXT_REAL_CHROME_PASS', JSON.stringify({
        width, noInventedTank: true, reactErrors: 0,
      }));
    } finally {
      await context.close();
    }
  }
} finally {
  await browser.close();
}
console.log('AQUA_HOME_NO_FAKE_TANK_CONTEXT_PASS', widths.join(','));
