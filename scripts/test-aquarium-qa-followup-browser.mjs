import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// In-memory fixture: verifies real UI POST payloads, not model/network retrieval accuracy.
const base = process.env.AQUARIUM_QA_BROWSER_BASE_URL || 'http://127.0.0.1:3000';
const questions = ['鱼缸水突然白得像牛奶', '那我现在怎么处理？'];
const reply = index => ({
  answer: '已验证回合-' + index,
  answerMode: 'kb_answer',
  risk: 'low',
  requiresClarification: false,
  mentionedSpeciesIds: [],
  suggestedActions: [],
  sources: [],
  grounding: { canonicalUnitIds: ['care:care_04:summary'], externalEvidenceIds: [] },
});
const browser = await chromium.launch({ headless: true });
try {
  for (const surface of ['care', 'search']) {
    for (const locale of ['zh', 'en']) {
      const context = await browser.newContext({
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      });
      const page = await context.newPage();
      const errors = [];
      const posts = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.addInitScript(value => localStorage.setItem('aquaguide_locale', value), locale === 'zh' ? 'zh-CN' : 'en');
      await page.route('**/api/v1/aquarium-qa/ask', async route => {
        const payload = route.request().postDataJSON();
        posts.push(payload);
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ data: reply(posts.length), requestId: 'qa-history-browser' }),
        });
      });
      try {
        await page.goto(base + '/' + surface, { waitUntil: 'domcontentloaded', timeout: 25000 });
        const container = surface === 'care' ? page.locator('[data-care-qa-panel]') : page;
        const input = surface === 'care' ? container.locator('textarea') : page.getByRole('combobox').last();
        const ask = container.getByRole('button', { name: /问 Aqua|Ask Aqua/i });
        const result = surface === 'care' ? container.locator('[data-care-qa-result]') : page.locator('section[aria-live="polite"]');
        await input.waitFor({ timeout: 20000 });
        for (let index = 0; index < questions.length; index += 1) {
          await input.fill(questions[index]);
          await ask.click();
          await result.getByText('已验证回合-' + (index + 1)).waitFor({ timeout: 15000 });
        }
        assert.equal(posts.length, 2);
        assert.equal(posts[0].question, questions[0]);
        assert.deepEqual(posts[0].history, [], 'first question has no synthetic history');
        assert.equal(posts[1].question, questions[1]);
        assert.deepEqual(posts[1].history, [
          { role: 'user', content: questions[0] },
          { role: 'assistant', content: '已验证回合-1' },
        ], 'second request must carry the first user question and assistant answer');
        assert.deepEqual(errors, []);
        console.log('PASS live browser two-turn history ' + surface + '/' + locale);
      } finally {
        await context.close();
      }
    }
  }
  console.log('AQUARIUM_QA_FOLLOWUP_BROWSER=PASS 4 surfaces/locales (mock server replies; actual UI requests)');
} finally {
  await browser.close();
}
