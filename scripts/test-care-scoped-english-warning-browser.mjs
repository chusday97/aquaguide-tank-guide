import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const base = process.env.AQUA_CARE_BROWSER_BASE_URL || 'http://127.0.0.1:3000';
const cases = [
  {
    id: 'care_09', url: '/care?topic=care_09', button: 'Done · Next',
    warning: /Fish still gasping at the surface:[\s\S]*Place an air stone on maximum output or raise the filter outflow pipe/,
    forbidden: /Condition worsens suddenly|状态突然变差|[\u3400-\u9fff]/,
  },
  {
    id: 'care_10', url: '/care?topic=care_10', button: 'Done · Next',
    warning: /White spots remain visible:[\s\S]*appearance alone is not diagnostic; confirmation by skin or gill wet mount is preferred/i,
    forbidden: /Condition worsens suddenly|药浴|[\u3400-\u9fff]/,
  },
  {
    id: 'care_09_zh', url: '/zh/care/care_09', button: '完成这一步 · 下一步',
    warning: /浮头或呼吸急促：[\s\S]*先增加供氧/,
    forbidden: /Fish still gasping at the surface/,
  },
  {
    id: 'care_10_zh', url: '/zh/care/care_10', button: '待核验 · 查看下一步',
    warning: /体表出现病灶：[\s\S]*先隔离观察/,
    forbidden: /White spots remain visible/,
  },
];
const browser = await chromium.launch({ headless: true });
try {
  for (const test of cases) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    try {
      await page.goto(base + test.url, { waitUntil: 'domcontentloaded', timeout: 20000 });
      // A reviewed-safe step can advance normally; an unreviewed dose must
      // remain view-only. Both routes lead to the fourth observation screen.
      const next = page.getByRole('button', {
        name: /^(?:Done · Next|Review pending · Next|完成这一步 · 下一步|待核验 · 查看下一步)$/,
      });
      await next.waitFor({ timeout: 18000 });
      for (let i = 0; i < 3; i++) await next.click();
      const warning = page.locator('[data-care-step-warning]');
      assert.equal(await warning.count(), 1, test.id + ': expected one actionable warning');
      const text = await warning.innerText();
      assert.match(text, test.warning, test.id + ': symptom-specific guidance must not degrade to generic text');
      assert.doesNotMatch(text, test.forbidden, test.id + ': warning is inconsistent with its locale or source scope');
      assert.deepEqual(errors, [], test.id + ': browser runtime errors');
      console.log('PASS scoped Care warning ' + test.id);
    } finally { await page.close(); }
  }
  console.log('CARE_SCOPED_ENGLISH_WARNING_BROWSER=PASS (4/4)');
} finally { await browser.close(); }
