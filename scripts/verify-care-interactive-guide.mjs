import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const baseUrl = process.env.AQUAGUIDE_PREVIEW_URL || 'http://127.0.0.1:3000';
const browser = await chromium.launch({
  headless: true,
  ...(process.env.AQUAGUIDE_BROWSER_CHANNEL ? { channel: process.env.AQUAGUIDE_BROWSER_CHANNEL } : {}),
});
try {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await context.addInitScript(() => localStorage.setItem('aquaguide_locale', 'zh-CN'));
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const id of ['care_16', 'care_21', 'care_01']) {
    await page.goto(baseUrl + '/care?topic=' + id, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.evaluate(() => localStorage.removeItem('aqua_care_saved_checklists'));
    await page.reload({ waitUntil: 'domcontentloaded' });
    let dialog = page.getByRole('dialog');
    await dialog.waitFor({ state: 'visible', timeout: 30000 });
    const steps = dialog.locator('[data-care-static-step]');
    assert.equal(await steps.count(), 3, id + ' has three static steps');
    assert.equal(await dialog.locator('[data-care-interactive-stepper]').count(), 0);
    const completion = dialog.locator('[data-care-article-step-completion]');
    assert.equal(await completion.count(), 3);
    assert.equal(await completion.first().getAttribute('data-care-action-execution-status'), 'executable');
    const save = dialog.locator('[data-care-save-progress]');
    assert.equal(await save.isDisabled(), true);
    await completion.first().click();
    assert.equal(await completion.first().getAttribute('aria-pressed'), 'true');
    await save.click();
    const saved = await page.evaluate(topic => (
      JSON.parse(localStorage.getItem('aqua_care_saved_checklists') || '[]').find(x => x.id === topic)?.actions || []
    ), id);
    assert.equal(saved.length, 1);
    await page.reload({ waitUntil: 'domcontentloaded' });
    dialog = page.getByRole('dialog');
    await dialog.waitFor({ state: 'visible', timeout: 30000 });
    assert.equal(await dialog.locator('[data-care-article-step-completion="1"]').getAttribute('aria-pressed'), 'true');
    assert.equal(await dialog.locator('[data-care-save-progress]').isDisabled(), true);
    assert.equal(await dialog.locator('[data-care-static-step][data-step-state="done"]').count(), 1);
  }

  await page.goto(baseUrl + '/care?topic=care_10', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.evaluate(() => localStorage.removeItem('aqua_care_saved_checklists'));
  await page.reload({ waitUntil: 'domcontentloaded' });
  const dialog = page.getByRole('dialog');
  await dialog.waitFor({ state: 'visible', timeout: 30000 });
  const controls = dialog.locator('[data-care-article-step-completion]');
  assert.deepEqual(await controls.evaluateAll(nodes => nodes.map(node => ({
    status: node.getAttribute('data-care-action-execution-status'), disabled: node.disabled,
  }))), [
    { status: 'review_required', disabled: true },
    { status: 'review_required', disabled: true },
    { status: 'executable', disabled: false },
  ]);
  assert.equal(await dialog.locator('[data-care-execution-review-gate]').count(), 2);
  assert.equal(await dialog.locator('[data-care-save-progress]').isDisabled(), true);
  await controls.nth(2).click();
  await dialog.locator('[data-care-save-progress]').click();
  const riskSaved = await page.evaluate(() => JSON.parse(localStorage.getItem('aqua_care_saved_checklists') || '[]').find(x => x.id === 'care_10')?.actions || []);
  assert.equal(riskSaved.length, 1, 'unreviewed treatment steps never enter completed actions');
  assert.equal(await controls.first().getAttribute('aria-pressed'), 'false');
  assert.deepEqual(errors, []);
  await context.close();
  console.log('current Care three-step save/reload/risk controls PASS');
} finally {
  await browser.close();
}
