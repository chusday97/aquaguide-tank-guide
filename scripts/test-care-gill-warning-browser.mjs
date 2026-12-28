import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const base = process.env.AQUA_CARE_BROWSER_BASE_URL || 'http://127.0.0.1:3000';
const cases = [
  {
    path: '/care/care_26',
    expected: /Rapid breathing or mucus-coated gills persist:[\s\S]*maintain strong surface agitation and aeration[\s\S]*Appearance alone does not confirm Flavobacterium; gill wet mounts, culture, or veterinary examination are needed to narrow the cause\./,
    forbidden: /Condition worsens suddenly|[\u3400-\u9fff]|\b(?:mg\/L|g\/L)\b/,
  },
  {
    path: '/zh/care/care_26',
    expected: /浮头或呼吸急促：[\s\S]*先增加供氧/,
    forbidden: /Condition worsens suddenly|Flavobacterium/,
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
      // Only canonical detail routes (not the scene-guide hub query route).
      const next = page.getByRole('button', { name: /^(?:Done · Next|Review pending · Next|完成这一步 · 下一步|待核验 · 查看下一步)$/ });
      await next.waitFor({ timeout: 18000 });
      for (let i = 0; i < 3; i++) await next.click();
      const warning = page.locator('[data-care-step-warning]');
      assert.equal(await warning.count(), 1, test.path + ': expected one scoped last-step warning');
      const body = await warning.innerText();
      assert.match(body, test.expected, test.path + ': oxygenation/diagnostic caution must come from exact existing Guide');
      assert.doesNotMatch(body, test.forbidden, test.path + ': no generic downgrade, language leak, or invented dosage');
      assert.deepEqual(errors, [], test.path + ': no JavaScript exceptions');
      console.log('PASS gill warning ' + test.path);
    } finally { await page.close(); }
  }
  console.log('CARE_GILL_WARNING_BROWSER=PASS (2/2)');
} finally { await browser.close(); }
