import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const base = process.env.AQUA_CARE_BROWSER_BASE_URL || 'http://127.0.0.1:3000';
const cases = [
  { url: '/care?topic=care_10', pending: 'Review pending · Next', blocked: /Evidence review required/, feedback: /not marked complete/ },
  { url: '/zh/care/care_10', pending: '待核验 · 查看下一步', blocked: /需核验后再执行/, feedback: /未标记为已完成/ },
];
const browser = await chromium.launch({ headless: true });
try {
  for (const test of cases) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    try {
      await page.goto(base + test.url, { waitUntil: 'domcontentloaded', timeout: 20000 });
      const reviewGate = page.locator('[data-care-execution-review-gate]');
      const pending = page.getByRole('button', { name: test.pending, exact: true });
      await reviewGate.waitFor({ timeout: 15000 });
      assert.match(await reviewGate.innerText(), test.blocked);
      assert.equal(await pending.count(), 1, 'unsigned Ich treatment step 1 must be view-only in both locales: '+test.url);
      await pending.click();
      assert.match(await page.locator('body').innerText(), test.feedback,
        'viewing an unreviewed treatment must not silently mark it completed');
      assert.equal(await reviewGate.count(), 1, 'second Ich salinity/dosage step must also be review-required');
      assert.equal(await pending.count(), 1, 'second unsigned treatment must remain view-only');
      assert.deepEqual(errors, [], 'no browser exceptions');
      console.log('PASS signed-execution language parity '+test.url);
    } finally { await page.close(); }
  }
  console.log('CARE_BILINGUAL_EXECUTION_REVIEW=PASS (2/2)');
} finally { await browser.close(); }
