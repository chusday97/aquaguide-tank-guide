import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const baseUrl = process.env.AQUAGUIDE_PREVIEW_URL || 'http://127.0.0.1:3000';
const browser = await chromium.launch({
  headless: true,
  ...(process.env.AQUAGUIDE_BROWSER_CHANNEL ? { channel: process.env.AQUAGUIDE_BROWSER_CHANNEL } : {}),
});

try {
  for (const [id, sources] of [['care_21', 5], ['care_16', 14]]) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await page.addInitScript(() => localStorage.setItem('aquaguide_locale', 'zh-CN'));
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(baseUrl + '/care?topic=' + id, { waitUntil: 'domcontentloaded', timeout: 60000 });
    const dialog = page.getByRole('dialog');
    await dialog.waitFor({ state: 'visible', timeout: 30000 });
    assert.equal(await dialog.locator('[data-care-static-step]').count(), 3);
    assert.ok((await dialog.innerText()).includes('先看这 3 步'));
    assert.equal(await dialog.locator('[data-care-interactive-stepper]').count(), 0, 'legacy wizard must stay retired');
    const references = dialog.locator('details[data-care-references]');
    await references.waitFor({ state: 'visible' });
    assert.equal(await references.evaluate(el => el.open), false);
    await references.locator('summary').click();
    assert.equal(await references.locator('a[href^="https://"]').count(), sources);
    assert.match(await references.innerText(), /不代表每一步操作、药物或剂量均已通过专业审核/);
    assert.equal(await dialog.locator('[data-care-article-step-completion]').count(), 3);
    assert.deepEqual(errors, []);
    await page.close();
  }

  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await context.addInitScript(() => localStorage.setItem('aquaguide_locale', 'zh-CN'));
  const page = await context.newPage();
  await page.goto(baseUrl + '/care?topic=care_16', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.evaluate(() => localStorage.removeItem('aqua_care_saved_checklists'));
  await page.reload({ waitUntil: 'domcontentloaded' });
  let dialog = page.getByRole('dialog');
  await dialog.waitFor({ state: 'visible', timeout: 30000 });
  assert.equal(await dialog.locator('[data-care-save-progress]').isDisabled(), true);
  await dialog.locator('[data-care-article-step-completion="1"]').click();
  await dialog.locator('[data-care-save-progress]').click();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('aqua_care_saved_checklists') || '[]').find(x => x.id === 'care_16')?.actions || []);
  assert.equal(saved.length, 1);
  await page.reload({ waitUntil: 'domcontentloaded' });
  dialog = page.getByRole('dialog');
  await dialog.waitFor({ state: 'visible', timeout: 30000 });
  assert.equal(await dialog.locator('[data-care-article-step-completion="1"]').getAttribute('aria-pressed'), 'true');
  assert.equal(await dialog.locator('[data-care-save-progress]').isDisabled(), true);
  await context.close();

  // Preserve the collection deep-link and no-inert-button regression.
  const collectionContext = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await collectionContext.addInitScript(() => {
    localStorage.setItem('aquaguide_locale', 'zh-CN');
    localStorage.setItem('aqua_care_favorites', JSON.stringify({
      care_04: { id: 'care_04', title: '水质突发发白变浑浊、发臭', favoritedAt: '2026-07-29T00:00:00.000Z' },
    }));
  });
  const collectionPage = await collectionContext.newPage();
  await collectionPage.goto(baseUrl + '/collection/care?item=care_04', { waitUntil: 'domcontentloaded', timeout: 60000 });
  const collectionDialog = collectionPage.getByRole('dialog');
  await collectionDialog.waitFor({ state: 'visible', timeout: 30000 });
  assert.equal(await collectionDialog.getByRole('button', { name: '去水族册查看' }).count(), 0);
  // Removing a saved Care card is a collection-level action, not a button inside
  // the open article drawer. Do not reintroduce a duplicate close/removal control.
  assert.equal(await collectionDialog.getByRole('button', { name: '取消收藏' }).count(), 0);
  assert.equal(await collectionPage.getByRole('button', { name: '移除收藏', exact: true }).count(), 1);
  await collectionContext.close();
  console.log('current Care article types, sources, local save/reload and collection link PASS');
} finally {
  await browser.close();
}
