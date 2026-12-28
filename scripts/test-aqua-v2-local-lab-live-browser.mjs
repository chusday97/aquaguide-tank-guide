/**
 * Real local browser + Express/SSE + live external retrieval + Qwen answer test.
 * Loopback-only; does not touch the public route or Gemini UI.
 */
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local', quiet: true });
const { createAquaV2LocalLabApp } = await import('./serve-aqua-v2-local-lab.ts');
const { chromium } = await import('playwright');

const app = createAquaV2LocalLabApp({ enableExternalSearch: true, enableUnreviewedCarePilot: false });
const server = app.listen(0, '127.0.0.1');
await new Promise(resolve => server.once('listening', resolve));
const address = server.address();
if (!address || typeof address === 'string') throw new Error('LOCAL_LAB_LISTEN_FAILED');
const browser = await chromium.launch({ headless: true });
const question = '鱼晚上睡觉吗？它们会闭眼吗？';
const results = [];
try {
  for (const viewport of [{ width: 390, height: 844 }, { width: 1280, height: 820 }]) {
    const page = await browser.newPage({ viewport, deviceScaleFactor: 1 });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(`http://127.0.0.1:${address.port}/`, { waitUntil: 'domcontentloaded', timeout: 25000 });
    await page.locator('[data-aqua-v2-local-lab]').waitFor();
    await page.locator('#question').fill(question);
    await page.locator('#send').click();
    await page.waitForFunction(() => {
      const answer = document.querySelector('[data-answer-text]');
      return document.getElementById('status')?.textContent === '回答已完成'
        && (answer?.textContent?.length ?? 0) > 60;
    }, null, { timeout: 180000 });
    const answer = await page.locator('[data-answer-text]').innerText();
    const sourceNotes = await page.locator('.source-note').allInnerTexts();
    const sourceLinks = await page.locator('.source-link').evaluateAll(elements => elements.map(a => ({ title: a.textContent, href: a.href })));
    const layout = await page.evaluate(() => ({
      width: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
      composerBottom: document.querySelector('.composer')?.getBoundingClientRect().bottom,
      viewportHeight: innerHeight,
      latestAnswerBottom: [...document.querySelectorAll('.turn')].at(-1)?.getBoundingClientRect().bottom,
      conversationBottom: document.getElementById('conversation')?.getBoundingClientRect().bottom,
    }));
    if (errors.length) throw new Error(`BROWSER_JS_ERRORS:${JSON.stringify(errors)}`);
    if (layout.scrollWidth > layout.width + 2) throw new Error(`HORIZONTAL_OVERFLOW:${JSON.stringify(layout)}`);
    if ((layout.composerBottom ?? Infinity) > layout.viewportHeight + 2) throw new Error(`COMPOSER_NOT_VISIBLE:${JSON.stringify(layout)}`);
    if (!sourceLinks.length) throw new Error(`NO_EXTERNAL_SOURCE_LINK:${JSON.stringify(sourceNotes)}`);
    results.push({ viewport, answer, sourceNotes, sourceLinks, layout, browserErrors: errors.length });
    await page.close();
  }
  console.log('AQUA_V2_LIVE_EXTERNAL_BROWSER_PASS', JSON.stringify({ question, results, publicRouteUntouched: true }));
} finally {
  await browser.close();
  await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
}
