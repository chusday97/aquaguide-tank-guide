import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Clinical-warning projection is not an action-level human-source approval.
// Keep care_13 within its already-authored Chinese and English Guide boundaries.
const base = process.env.AQUA_CARE_BROWSER_BASE_URL || 'http://127.0.0.1:3000';
const cases = [
  {
    path: '/care/care_13',
    required: [/Pineconing scales with abdominal swelling is a serious systemic sign/, /appearance alone does not prove a single bacterial infection or kidney failure/, /If swelling and pineconing persist/, /contact an aquatic veterinarian or fish-disease laboratory/, /Avoid starting empirical treatment before the cause is narrowed/],
    forbidden: [/Condition worsens suddenly/, /Fish gasping at the surface/, /[\u3400-\u9fff]/, /\b(?:5 g\/L|28°C|magnesium sulfate)\b/i],
  },
  {
    path: '/zh/care/care_13',
    required: [/鳞片像松果一样外立并伴随腹部肿胀/, /不能仅凭外观认定为某一种细菌感染或肾衰竭/, /若腹胀和炸鳞持续/, /尽快联系水生动物兽医或鱼病实验室/, /病因明确前不要自行启动经验性治疗/],
    forbidden: [/鱼浮头或水面聚集/, /Condition worsens suddenly/, /固定剂量泻盐/, /统一升温方案/],
  },
];
const browser = await chromium.launch({ headless: true });
try {
  for (const check of cases) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    try {
      await page.goto(base + check.path, { waitUntil: 'domcontentloaded', timeout: 20000 });
      const next = page.getByRole('button', { name: /^(?:Done · Next|Review pending · Next|完成这一步 · 下一步|待核验 · 查看下一步)$/ });
      await next.waitFor({ timeout: 18000 });
      for (let step = 0; step < 3; step++) await next.click();
      const warning = page.locator('[data-care-step-warning]');
      assert.equal(await warning.count(), 1, check.path + ': expected one final recheck warning');
      const text = await warning.innerText();
      for (const pattern of check.required) assert.match(text, pattern, check.path + ': missing existing Guide warning');
      for (const pattern of check.forbidden) assert.doesNotMatch(text, pattern, check.path + ': unrelated or unsupported warning');
      assert.deepEqual(errors, [], check.path + ': unexpected page error');
      console.log('PASS pineconing warning ' + check.path);
    } finally { await page.close(); }
  }
  console.log('CARE_PINECONING_WARNING_BROWSER=PASS (2/2)');
} finally { await browser.close(); }
