import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Local browser/UI binding contract. Q&A responses are controlled fixtures here;
// live API/model and retrieval quality are covered by separate checks.
const baseUrl = process.env.AQUARIUM_QA_BROWSER_BASE_URL || 'http://127.0.0.1:3000';
const browser = await chromium.launch({ headless: true });
const common = {
  risk: 'low',
  requiresClarification: false,
  mentionedSpeciesIds: [],
  suggestedActions: [],
  sources: [],
  grounding: { canonicalUnitIds: [], externalEvidenceIds: [] },
};
const reviewedSource = {
  id: 'test-seriouslyfish-guppy',
  title: 'Guppy reference',
  publisher: 'Seriously Fish',
  url: 'https://www.seriouslyfish.com/species/poecilia-reticulata/',
  sourceOrigin: 'canonical',
  tier: 'reviewed',
};

const cases = [
  {
    name: 'Care actions survive the full browser rendering path',
    width: 1280,
    question: '过滤器滤材应该怎么清洗，能直接用自来水冲吗？',
    expected: '原缸旧水',
    reply: {
      ...common,
      answerMode: 'kb_answer',
      answer: '结论：生化滤材不用自来水冲洗。\n\n下一步：\n• 断开电源，取一盆原缸旧水，轻洗生化滤材。',
      suggestedActions: [{ type: 'open_care', label: '查看完整养护指南', careGuideId: 'care_19' }],
      grounding: { canonicalUnitIds: ['care:care_19:immediate:1'], externalEvidenceIds: [] },
    },
    check: async page => {
      const section = page.locator('section[aria-live="polite"]');
      assert.match(await section.innerText(), /下一步：[\s\S]*原缸旧水/);
      assert.equal(await section.locator('details').count(), 0);
      await section.getByRole('button', { name: '查看完整养护指南' }).click();
      await page.waitForURL(/\/care\?topic=care_19&source=qa/);
    },
  },
  {
    name: 'Reviewed source expands and species action is navigable',
    width: 1280,
    question: '孔雀鱼适合单养还是群养？',
    expected: '适合群养',
    reply: {
      ...common,
      answerMode: 'kb_answer',
      answer: '结论：孔雀鱼适合群养。',
      mentionedSpeciesIds: ['sp_0436'],
      suggestedActions: [{ type: 'open_species', label: '查看相关物种', speciesId: 'sp_0436' }],
      sources: [reviewedSource],
      grounding: { canonicalUnitIds: ['species:sp_0436:socialBehavior'], externalEvidenceIds: [] },
    },
    check: async page => {
      const section = page.locator('section[aria-live="polite"]');
      const details = section.locator('details');
      assert.equal(await details.count(), 1);
      await details.locator('summary').click();
      const link = details.locator('a');
      assert.equal(await link.count(), 1);
      assert.equal(await link.getAttribute('href'), reviewedSource.url);
      assert.equal(await link.getAttribute('target'), '_blank');
      await section.getByRole('button', { name: '查看相关物种' }).click();
      await page.waitForURL(/\/encyclopedia\?species=sp_0436/);
    },
  },
  {
    name: 'Mobile Compatibility handoff retains deterministic authority',
    width: 390,
    question: '60L缸里神仙鱼和红绿灯能不能混养？',
    expected: '不会让 AI 自己下',
    reply: {
      ...common,
      answerMode: 'kb_answer',
      answer: '混养结论不会让 AI 自己下；请使用确定性混养判断。',
      suggestedActions: [{ type: 'open_compatibility', label: '进入混养判断' }],
    },
    check: async page => {
      const section = page.locator('section[aria-live="polite"]');
      assert.equal(await section.locator('details').count(), 0);
      await section.getByRole('button', { name: '进入混养判断' }).click();
      await page.waitForURL(/\/compatibility(?:$|[?#])/);
    },
  },
];

try {
  for (const testCase of cases) {
    const context = await browser.newContext({
      viewport: { width: testCase.width, height: 844 },
      isMobile: testCase.width < 500,
      hasTouch: testCase.width < 500,
    });
    const page = await context.newPage();
    const pageErrors = [];
    let requestCount = 0;
    page.on('pageerror', error => pageErrors.push(error.message));
    await page.route('**/api/v1/aquarium-qa/ask', async route => {
      requestCount += 1;
      const body = route.request().postDataJSON();
      assert.equal(body.question, testCase.question, 'the page must send the current Search input');
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ data: testCase.reply, requestId: 'local-browser-fixture' }),
      });
    });
    await page.goto(baseUrl + '/search', { waitUntil: 'domcontentloaded', timeout: 20000 });
    const askButton = page.getByRole('button', { name: /问 Aqua|Ask Aqua/ });
    await askButton.waitFor({ timeout: 20000 });
    // The page has a second (global-navigation) input; use the in-page Search input.
    await page.getByRole('combobox').last().fill(testCase.question);
    assert.equal(await askButton.isEnabled(), true);
    await askButton.click();
    await page.waitForFunction(
      expected => document.querySelector('section[aria-live="polite"]')?.textContent?.includes(expected),
      testCase.expected,
      { timeout: 15000 },
    );
    assert.equal(requestCount, 1);
    await testCase.check(page);
    assert.deepEqual(pageErrors, [], 'page should render without uncaught React errors');
    console.log('PASS: ' + testCase.name);
    await context.close();
  }
  console.log('AQUARIUM_QA_BROWSER_UI_CONTRACT=PASS (3/3, desktop + mobile, mocked response fixtures)');
} finally {
  await browser.close();
}
