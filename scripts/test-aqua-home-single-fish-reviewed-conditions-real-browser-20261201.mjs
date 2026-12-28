import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Product regression: an identity-held fish cannot inherit raw catalog values
// or become a green "basic fit" even if the sample tank has valid measurements.
const base = process.env.AQUA_PREVIEW_URL || 'http://127.0.0.1:3135';
const allCases = [
  { species: '迷你鹦鹉鱼', id: 'sp_0021', width: 390, ph: '7.0', identityHeld: true },
  { species: '金波子', id: 'sp_0016', width: 1280, ph: '', identityHeld: false },
];
// Run one viewport at a time on the resource-constrained local Mac without
// treating a single-viewport pass as a complete two-device acceptance.
const onlyWidth = process.env.AQUA_ONLY_WIDTH ? Number(process.env.AQUA_ONLY_WIDTH) : null;
const cases = onlyWidth === null ? allCases : allCases.filter(item => item.width === onlyWidth);
assert.ok(cases.length, 'AQUA_ONLY_WIDTH must select a real test viewport');
const browser = await chromium.launch({
  headless: true,
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
});
let completed = 0;
try {
  for (const scenario of cases) {
    const context = await browser.newContext({
      viewport: { width: scenario.width, height: 850 },
      locale: 'zh-CN',
      isMobile: scenario.width === 390,
      hasTouch: scenario.width === 390,
    });
    await context.addInitScript(({ ph }) => {
      const aquarium = {
        id: 'reviewed-single-fish-qa',
        name: '单鱼资料一致性验收缸',
        waterType: 'Freshwater',
        targetTemperature: '27',
        ph,
        dimensions: { length: '90', width: '40', height: '45' },
        fishes: [],
        equipment: { filter: '桶滤', heater: true, oxygen: true, light: '普通灯' },
      };
      localStorage.setItem('aquarium_app_state_v1', JSON.stringify({
        version: 1,
        currentAquariumId: aquarium.id,
        aquariums: [aquarium],
        wishlist: [],
        dismissedRecommendations: [],
        diagnosisRecords: [],
        compatibilityRecords: [],
        deceasedRecords: [],
        feedingRecords: [],
        observationRecords: [],
        riskReminderState: {},
        updatedAt: '2026-12-01T00:00:00Z',
        onboarding: {
          version: 1, status: 'completed', viewedSpecies: true,
          aquariumConfigured: true, taskCardDismissed: true,
        },
      }));
      localStorage.setItem('aquaguide_locale', 'zh-CN');
    }, { ph: scenario.ph });
    try {
      const page = await context.newPage();
      page.setDefaultTimeout(65000);
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(base + '/compatibility', { waitUntil: 'domcontentloaded' });
      await page.getByPlaceholder('搜索物种名称加入对撞测试...').fill(scenario.species);
      const select = page.getByRole('button', {
        name: new RegExp('^' + scenario.species + '\\s+.*选入对撞'),
      }).first();
      await select.click();
      const quick = page.locator(
        '[data-ui-block="compatibility-reviewed-selection-facts"][data-species-id="' + scenario.id + '"]',
      ).first();
      await quick.waitFor();
      if (scenario.width === 390) {
        await page.getByRole('button', { name: /查看单鱼条件/ }).last().click();
      }
      await page.getByText('单物种鱼缸准入与环境契合度诊断').first().waitFor();
      assert.equal(await page.getByText(/🟢 已记录基础指标处于已审范围/).count(), 0,
        'Incomplete source or tank data must not produce a green basic-fit badge');
      assert.equal(await page.getByRole('button', { name: /加入心仪种草单/ }).count() > 0, true);
      if (scenario.identityHeld) {
        assert.equal(await quick.getAttribute('data-temperature-reviewed'), 'false');
        assert.equal(await quick.getAttribute('data-ph-reviewed'), 'false');
        assert.match(await quick.innerText(), /水温 待核验.*pH 待核验/u);
        await page.getByText(/物种养护参数待核验，不可据此入缸/u).first().waitFor();
        await page.getByText(/物种水温待核验/u).first().waitFor();
        await page.getByText(/物种 pH 待核验/u).first().waitFor();
      } else {
        assert.equal(await quick.getAttribute('data-temperature-reviewed'), 'true');
        assert.equal(await quick.getAttribute('data-ph-reviewed'), 'true');
        assert.match(await quick.innerText(), /水温 24–28.*pH 5–7.2/u);
        await page.getByText(/pH 未记录/u).first().waitFor();
        await page.getByText(/尚无实测数值，不能判断水质适配/u).first().waitFor();
      }
      assert.deepEqual(errors, []);
      completed++;
      console.log('AQUA_HOME_SINGLE_FISH_REAL_BROWSER_CASE_PASS', JSON.stringify({
        species: scenario.species, width: scenario.width,
        heldIdentity: scenario.identityHeld, noFalseGreen: true, reactErrors: 0,
      }));
    } finally {
      await context.close();
    }
  }
} finally {
  await browser.close();
}
assert.equal(completed, cases.length);
console.log('AQUA_HOME_SINGLE_FISH_REVIEWED_CONDITIONS_REAL_BROWSER_PASS', completed);
