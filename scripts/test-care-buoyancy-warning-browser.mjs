import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Source-specific warning regression for the serious buoyancy-loss Guide.
// This asserts reuse of already-authored Guide guidance, not human source approval.
const base = process.env.AQUA_CARE_BROWSER_BASE_URL || 'http://127.0.0.1:3000';
const cases = [
  {
    path: '/care/care_12',
    expected: /First keep the gills submerged, maintain stable oxygenation, and reduce strong flow[\s\S]*Appearance alone does not diagnose a single 'swim bladder disorder'/,
    forbidden: /Condition worsens suddenly|[\u3400-\u9fff]|\b(?:10-15cm|28°C)\b/,
  },
  {
    path: '/zh/care/care_12',
    expected: /[\u3400-\u9fff]/,
    forbidden: /Condition worsens suddenly/,
  },
];

const browser = await chromium.launch({ headless: true });
try {
  for (const test of cases) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true });
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    try {
      await page.goto(base + test.path, { waitUntil: 'domcontentloaded', timeout: 20000 });
      const next = page.getByRole('button', { name: /^(?:Done · Next|Review pending · Next|完成这一步 · 下一步|待核验 · 查看下一步)$/ });
      await next.waitFor({ timeout: 18000 });
      for (let i = 0; i < 3; i++) await next.click();
      const warning = page.locator('[data-care-step-warning]');
      assert.equal(await warning.count(), 1, test.path + ': one last-step warning');
      const body = await warning.innerText();
      assert.match(body, test.expected, test.path + ': use existing buoyancy-specific safety boundary');
      assert.doesNotMatch(body, test.forbidden, test.path + ': locale leakage / retired universal treatment');
      assert.deepEqual(errors, [], test.path + ': no JavaScript exceptions');
      console.log('PASS buoyancy warning ' + test.path);
    } finally {
      await page.close();
    }
  }
  console.log('CARE_BUOYANCY_WARNING_BROWSER=PASS (2/2)');
} finally {
  await browser.close();
}
