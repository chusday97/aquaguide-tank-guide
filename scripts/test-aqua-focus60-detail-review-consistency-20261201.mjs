import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';

/**
 * Baseline: AQUA_DETAIL_EXPECT_FIXED=0 node scripts/test-aqua-focus60-detail-review-consistency-20261201.mjs
 * Acceptance after authorized immutable file handoff:
 * AQUA_DETAIL_EXPECT_FIXED=1 node scripts/test-aqua-focus60-detail-review-consistency-20261201.mjs
 * 
 * This never modifies a species, source evidence, database, or protected UI.
 */
const fixed = process.env.AQUA_DETAIL_EXPECT_FIXED === '1';
if (fixed) {
  // Fail fast while the OS-protected source has not been legitimately accepted;
  // do not waste a browser session waiting for a detail UI that cannot exist.
  assert.ok(
    readFileSync('src/components/SpeciesDetailDialog.tsx', 'utf8').includes('data-aqua-home-temp-source='),
    'AQUA_DETAIL_PATCH_NOT_ACCEPTED: protected original source is still active',
  );
}
const baseUrl = process.env.AQUA_DETAIL_BASE_URL || 'http://127.0.0.1:3135';
const browser = await chromium.launch({
  headless: true,
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
});
const cases = [
  { id: 'sp_0437', name: '玛丽鱼', width: 1440 },
  { id: 'sp_0021', name: '迷你鹦鹉鱼', width: 390 },
];
const results = [];
try {
  for (const fish of cases) {
    const context = await browser.newContext({
      viewport: { width: fish.width, height: 900 },
      locale: 'zh-CN',
      isMobile: fish.width === 390,
      hasTouch: fish.width === 390,
    });
    try {
      await context.addInitScript(({ id }) => {
        localStorage.setItem('wishlistFishIds', JSON.stringify([id]));
        localStorage.setItem('aquaguide_locale', 'zh-CN');
      }, { id: fish.id });
      const page = await context.newPage();
      const pageErrors = [];
      page.on('pageerror', error => pageErrors.push(error.message));
      await page.goto(baseUrl + '/collection/wishlist', {
        waitUntil: 'domcontentloaded', timeout: 70000,
      });
      await page.locator('#collection-wishlist-' + fish.id + ' button')
        .first().click({ timeout: 65000 });
      const dialog = page.locator('[role="dialog"][data-surface]:visible');
      await dialog.waitFor({ timeout: 25000 });
      const advanced = dialog.locator('[data-species-advanced-details]');
      await advanced.locator('summary').click();
      const tempCard = advanced.locator('[data-aqua-home-temp-source]');
      const phCard = advanced.locator('[data-aqua-home-ph-source]');
      const [text, advancedText, tempCount, phCount, surface] = await Promise.all([
        dialog.innerText(), advanced.innerText(),
        tempCard.count(), phCard.count(), dialog.getAttribute('data-surface'),
      ]);
      const tempSource = tempCount ? await tempCard.first().getAttribute('data-aqua-home-temp-source') : null;
      const phSource = phCount ? await phCard.first().getAttribute('data-aqua-home-ph-source') : null;
      assert.equal(pageErrors.length, 0, fish.name + ' page errors: ' + pageErrors.join('; '));
      assert.equal(surface, fish.width === 390 ? 'bottom-sheet' : 'detail-rail');
      if (fish.id === 'sp_0437') {
        assert.ok(text.includes('21–28℃'), 'Molly beginner temperature must show approved 21–28℃');
        if (fixed) {
          assert.equal(tempSource, 'reviewed', 'Molly advanced temperature must use approved authority');
          assert.equal(phSource, 'reviewed', 'Molly advanced pH must be reviewed');
          assert.ok(advancedText.includes('21 – 28'), 'Molly advanced temperature should agree with beginner fact');
          assert.ok(advancedText.includes('≥81L'), 'Molly minimum tank must use approved 81L, not 48L');
          assert.ok(!advancedText.includes('至少 48 升'), 'Raw catalog tank fallback must not imply reviewed minimum');
        } else {
          assert.ok(advancedText.includes('22 – 28'), 'Current molly mismatch must be observable');
          assert.equal(tempSource, null, 'Locked current detail lacks source-state annotation');
        }
      } else {
        assert.ok(text.includes('资料待核验'), 'Mini parrot beginner facts must remain unverified');
        assert.ok(text.includes('身份未核清'), 'Identity hold must remain visible');
        if (fixed) {
          assert.equal(tempSource, 'pending', 'Identity-held temperature must not show raw 20–28');
          assert.equal(phSource, 'pending', 'Identity-held pH must not show raw 7–8');
          assert.ok(!advancedText.includes('20 – 28'), 'No speculative temperature range');
          assert.ok(!advancedText.includes('7 – 8'), 'No speculative pH range');
          assert.ok(!advancedText.includes('最佳生长温区'), 'No fake optimum claim for held identity');
        } else {
          assert.ok(advancedText.includes('20 – 28'), 'Current raw temperature must be visible');
          assert.ok(advancedText.includes('7 – 8'), 'Current raw pH must be visible');
          assert.ok(advancedText.includes('最佳生长温区'), 'Current misleading optimum claim is reproduced');
          assert.equal(tempSource, null);
        }
      }
      results.push({
        id: fish.id,
        width: fish.width,
        mode: fixed ? 'acceptance' : 'current_locked_baseline',
        surface,
        tempSource: tempSource || 'unmarked',
        phSource: phSource || 'unmarked',
        reactErrors: pageErrors.length,
      });
    } finally {
      await context.close();
    }
  }
  console.log('AQUA_FOCUS60_SPECIES_DETAIL_' + (fixed ? 'ACCEPTANCE_PASS' : 'CURRENT_LOCKED_BASELINE_REPRODUCED'), JSON.stringify(results));
} finally {
  await browser.close();
}
