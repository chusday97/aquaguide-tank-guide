import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const baseUrl = process.env.PREVIEW_URL || 'http://127.0.0.1:4319';
const browser = await chromium.launch({ headless: true });

const seedCollection = async page => {
  await page.addInitScript(() => {
    localStorage.setItem('aquaguide_locale', 'zh-CN');
    localStorage.setItem('wishlistFishIds', JSON.stringify(['sp_0001', 'sp_0002', 'sp_0003', 'sp_0004']));
    localStorage.setItem('aqua_care_favorites', JSON.stringify({
      care_01: { id: 'care_01', title: '新鱼入缸', favoritedAt: '2026-07-28T10:00:00.000Z' },
      care_04: { id: 'care_04', title: '水质变差怎么办', favoritedAt: '2026-07-27T10:00:00.000Z' },
    }));
  });
};

const assertNoHorizontalOverflow = async page => {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  assert.ok(overflow <= 1, `页面不应横向溢出，当前为 ${overflow}px`);
};

try {
  const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const desktopErrors = [];
  desktop.on('pageerror', error => desktopErrors.push(error.message));
  await seedCollection(desktop);
  await desktop.goto(`${baseUrl}/collection`, { waitUntil: 'networkidle', timeout: 30_000 });

  await desktop.locator('[data-collection-footprint]').waitFor();
  assert.equal(await desktop.locator('[data-collection-shelf]').count(), 4, '水族册应直接展示四类长期资产内容，而不是四个功能导航节点');
  assert.equal(await desktop.locator('[data-collection-node]').count(), 0, '不得回退到旧的生物导航节点');
  assert.equal(await desktop.locator('[data-collection-focus]').count(), 0, '不得回退到单一中央聚焦卡');

  await desktop.locator('[data-collection-history-entry]').click();
  await desktop.waitForURL(/\/collection\/history$/);
  await desktop.getByRole('button', { name: /重要经历/ }).waitFor();
  await desktop.getByRole('button', { name: /全部记录/ }).waitFor();
  await desktop.goto(`${baseUrl}/collection`, { waitUntil: 'networkidle', timeout: 30_000 });

  await desktop.goto(`${baseUrl}/collection/history/species/sp_0001`, { waitUntil: 'networkidle', timeout: 30_000 });
  await desktop.locator('[data-collection-species-history="sp_0001"]').waitFor();
  await desktop.getByRole('button', { name: '查看公共图鉴' }).waitFor();
  await assertNoHorizontalOverflow(desktop);
  await desktop.goto(`${baseUrl}/collection`, { waitUntil: 'networkidle', timeout: 30_000 });

  const careItem = desktop.locator('[data-preview-item="care"]').first();
  assert.equal(await careItem.count(), 1, 'care collection must render a preview item for deep-link coverage');
  await careItem.click();
  await desktop.waitForURL(/\/collection\/care\?item=/);

  await desktop.goto(`${baseUrl}/collection`, { waitUntil: 'networkidle', timeout: 30_000 });
  const wishlistItem = desktop.locator('[data-preview-item="wishlist"]').first();
  assert.equal(await wishlistItem.count(), 1, 'wishlist collection must render a preview item for deep-link coverage');
  await wishlistItem.click();
  await desktop.waitForURL(/\/collection\/wishlist\?item=/);

  await desktop.goto(`${baseUrl}/collection`, { waitUntil: 'networkidle', timeout: 30_000 });
  await assertNoHorizontalOverflow(desktop);
  assert.deepEqual(desktopErrors, [], `桌面不应出现页面错误：${desktopErrors.join('; ')}`);
  await desktop.close();

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await seedCollection(mobile);
  await mobile.goto(`${baseUrl}/collection`, { waitUntil: 'networkidle', timeout: 30_000 });
  await mobile.locator('[data-collection-footprint]').waitFor();
  assert.equal(await mobile.locator('[data-collection-shelf]').count(), 4, '手机端也应直接展示长期资产内容');
  assert.equal(await mobile.locator('[data-collection-compact]').count(), 0, '手机端不再使用四个紧凑功能入口');
  await assertNoHorizontalOverflow(mobile);
  await mobile.close();

  console.log('Collection archive-first browser checks passed: species footprint, four content shelves, deep links, mobile layout, and no duplicate dashboard navigation.');
} finally {
  await browser.close();
}
