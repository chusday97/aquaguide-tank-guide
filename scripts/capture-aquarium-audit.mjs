import { chromium } from 'playwright';
import path from 'path';

async function capture() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    locale: 'zh-CN',
  });
  const page = await context.newPage();
  await page.addInitScript(() => window.localStorage.setItem('aquaguide_locale', 'zh-CN'));

  const auditDir = '/Users/chuchu/.gemini/antigravity/brain/e0f4b477-0e6b-4c74-b94c-4bc9b0f799a7/audit';

  console.log('1. Loading /aquarium...');
  await page.goto('http://127.0.0.1:3000/aquarium', { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);

  // Step A: Skip onboarding goal picker
  const skipBtn = page.locator('text=先跳过，直接进入我的鱼缸').first();
  if (await skipBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
    console.log('Clicking: 先跳过，直接进入我的鱼缸');
    await skipBtn.click();
    await page.waitForTimeout(800);
  }

  // Step B: Create first tank
  const createBtn = page.locator('text=创建第一个鱼缸').first();
  if (await createBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
    console.log('Clicking: 创建第一个鱼缸');
    await createBtn.click();
    await page.waitForTimeout(1500);
  }

  // Wait for 3D Aquarium dashboard to load
  console.log('Waiting for aquarium dashboard...');
  await page.waitForSelector('text=管理你的鱼缸', { timeout: 10000 });
  await page.waitForTimeout(1000);

  // Screenshot 1: Aquarium 3D Dashboard with Water Trend Pill & Celebration
  await page.screenshot({ path: path.join(auditDir, 'aquarium_water_trend_button.png') });
  console.log('Captured aquarium_water_trend_button.png');

  // Click the Water Trend Capsule: "趋势 ›" or "水质走势"
  console.log('2. Opening WaterQualityTrendDialog...');
  const trendBtn = page.locator('button:has-text("趋势 ›")').first();
  if (await trendBtn.isVisible({ timeout: 4000 }).catch(() => false)) {
    console.log('Clicking trend button...');
    await trendBtn.click();
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(auditDir, 'aquarium_water_trend_dialog.png') });
    console.log('Captured aquarium_water_trend_dialog.png');

    // Close dialog with Escape
    await page.keyboard.press('Escape');
    await page.waitForTimeout(500);
  }

  // Click "查看养护记录" in dock
  console.log('3. Opening Care Calendar Dialog...');
  const calendarBtn = page.locator('button:has-text("查看养护记录")').first();
  if (await calendarBtn.isVisible({ timeout: 4000 }).catch(() => false)) {
    console.log('Clicking calendar button...');
    await calendarBtn.click();
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(auditDir, 'aquarium_care_calendar_multidot.png') });
    console.log('Captured aquarium_care_calendar_multidot.png');
  }

  await browser.close();
  console.log('All audit captures completed successfully!');
}

capture().catch(err => {
  console.error('Error during capture:', err);
  process.exit(1);
});
