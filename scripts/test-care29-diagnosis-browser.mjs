import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Scope: user-visible bilingual diagnostic framing and final recheck, NOT
// approval of the old illustrated water depth/change/vitamin treatments.
const base = process.env.AQUA_CARE_BROWSER_BASE_URL || 'http://127.0.0.1:3000';
const cases = [
  {
    path: '/care/care_29',
    title: /Rapid Spinning, Tumbling, or Loss of Balance \(Symptom Triage\)/,
    uncertainty: /cannot be diagnosed from swimming behavior alone/,
    warning: /Seek an aquatic veterinarian or fish-health laboratory if symptoms persist, worsen, or affect multiple fish/,
    bad: [/Condition worsens suddenly/, /Typically triggered by acute ammonia\/nitrite intoxication/, /whirling disease has been confirmed/i],
  },
  {
    path: '/zh/care/care_29',
    title: /鱼突然高速打转、翻滚失衡（异常游姿先排查）/,
    uncertainty: /不能仅凭这些表现确诊/,
    warning: /若持续失衡、继续恶化或多鱼受累，尽快联系水生动物兽医或鱼病实验室确认原因/,
    bad: [/鱼浮头或水面聚集/, /多因急性水质氨氮\/亚硝酸盐中毒导致脑前庭麻痹/],
  },
];

const browser = await chromium.launch({ headless: true });
try {
  for (const test of cases) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    try {
      await page.goto(base + test.path, { waitUntil: 'domcontentloaded', timeout: 20000 });
      const next = page.getByRole('button', { name: /^(?:Done · Next|Review pending · Next|完成这一步 · 下一步|待核验 · 查看下一步)$/ });
      await next.waitFor({ timeout: 16000 });
      const body = await page.locator('body').innerText();
      assert.match(body, test.title, test.path + ': localized symptom-only title required');
      assert.match(body, test.uncertainty, test.path + ': cannot diagnose from swimming appearance');
      for (let i = 0; i < 3; i++) await next.click();
      const warning = await page.locator('[data-care-step-warning]').innerText();
      assert.match(warning, test.warning, test.path + ': last recheck must include specific deterioration escalation');
      for (const pattern of test.bad) assert.doesNotMatch(warning, pattern, test.path + ': unsupported diagnostic claim or unrelated fallback');
      assert.deepEqual(errors, [], test.path + ': javascript errors');
      console.log('PASS care29 diagnosis UI ' + test.path);
    } finally {
      await page.close();
    }
  }
  console.log('CARE29_BILINGUAL_DIAGNOSTIC_BROWSER=PASS (2/2)');
} finally { await browser.close(); }
