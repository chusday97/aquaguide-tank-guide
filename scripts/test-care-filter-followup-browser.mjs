import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const baseUrl = process.env.AQUA_CARE_BROWSER_BASE_URL || 'http://127.0.0.1:3000';
const cases = [
  {
    url: '/care?topic=care_19',
    actionName: 'Done · Next',
    expected: /Reassemble the filter media and restart the filter/,
    conditional: /ammonia and nitrite/,
    unsupported: /within 24 hours/,
    warningLabel: /Continue handling if/,
    warningBody: /Filter output stays weak or fish breathe abnormally after cleaning: Reassemble the filter media and restart the filter/, 
    warningForbidden: /[\u3400-\u9fff]|Condition worsens suddenly/,
    imageCondition: /Only an independent mechanical-only prefilter that does not support biological filtration may be rinsed under tap water according to its instructions\. Otherwise rinse gently in removed tank water\./,
  },
  {
    url: '/zh/care/care_19',
    actionName: '完成这一步 · 下一步',
    expected: /装回滤材并重新通电启动过滤器/,
    conditional: /有条件时检测氨和亚硝酸盐/,
    unsupported: /24\s*小时内/,
    warningLabel: /出现这些情况要继续处理/,
    warningBody: /清洗后过滤出水仍弱，或鱼呼吸异常.*装回滤材并重新通电启动过滤器/,
    warningForbidden: /Continue handling if|状态突然变差/,
    imageCondition: /只有确认是独立纯机械预滤棉且不承担生物过滤，才可按说明用自来水冲洗；否则用换出的原缸旧水轻洗。/,
  },
];
const browser = await chromium.launch({ headless: true });
try {
  for (const item of cases) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(baseUrl + item.url, { waitUntil: 'domcontentloaded', timeout: 20000 });
    const nextButton = page.getByRole('button', { name: item.actionName, exact: true });
    await nextButton.waitFor({ timeout: 20000 });
    assert.equal(await page.locator('[data-care-step-image-condition]').count(), 0,
      'step 1 must not inherit the filter-floss image condition');
    await nextButton.click();
    const condition = page.locator('[data-care-step-image-condition]');
    assert.equal(await condition.count(), 1, 'filter step 2 illustration requires a visible safety condition');
    assert.match(await condition.innerText(), item.imageCondition,
      'tap-water image must be explicitly qualified by mechanical-only media and biological-filter caution');
    const illustration = page.locator('[data-care-active-step] img[src*="19_filter_cleaning_proper_step_2_1x1.jpg"]');
    assert.equal(await illustration.count(), 1, 'qualifier must accompany the actual step-2 original illustration');
    assert.equal(await page.evaluate(() => {
      const condition = document.querySelector('[data-care-step-image-condition]');
      const image = document.querySelector('[data-care-active-step] img[src*="19_filter_cleaning_proper_step_2_1x1.jpg"]');
      return Boolean(condition && image && (condition.compareDocumentPosition(image) & Node.DOCUMENT_POSITION_FOLLOWING));
    }), true, 'safety condition must appear before the potentially misleading rinsing illustration');
    await nextButton.click();
    assert.equal(await page.locator('[data-care-step-image-condition]').count(), 0,
      'step 3 must not inherit the step-2-only condition');
    await nextButton.click();
    const text = await page.locator('body').innerText();
    assert.match(text, item.expected, 'step 4/4 must display the actual Care follow-up instead of a generic observation');
    assert.match(text, item.conditional, 'step 4/4 must preserve conditional ammonia/nitrite tests');
    assert.doesNotMatch(text, item.unsupported, 'step 4/4 must not invent a universal 24-hour deadline');
    const warning = page.locator('[data-care-step-warning]');
    assert.equal(await warning.count(), 1, 'step 4/4 has one visible warning');
    const warningText = await warning.innerText();
    assert.match(warningText, item.warningLabel, 'warning label must follow the page locale');
    assert.match(warningText, item.warningBody, 'warning must describe the same safe escalation in page language');
    assert.doesNotMatch(warningText, item.warningForbidden, 'warning must not mix languages');
    assert.deepEqual(errors, [], 'no uncaught errors');
    console.log('PASS: filter care step 4/4 local browser ' + item.url);
    await page.close();
  }
  console.log('CARE_FILTER_FOLLOWUP_BROWSER=PASS (2/2, mobile English and Chinese)');
} finally {
  await browser.close();
}
