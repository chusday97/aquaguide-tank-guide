import { chromium } from 'playwright';
import path from 'path';

async function capture() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    locale: 'zh-CN',
  });
  const page = await context.newPage();
  await page.addInitScript(() => {
    window.localStorage.setItem('aquaguide_locale', 'zh-CN');
  });

  const auditDir = '/Users/chuchu/.gemini/antigravity/brain/e0f4b477-0e6b-4c74-b94c-4bc9b0f799a7/audit';

  console.log('1. Loading /care...');
  await page.goto('http://127.0.0.1:3000/care', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  console.log('2. Opening copilot drawer...');
  await page.click('button:has-text("症状搜索 / AI 诊断")');
  await page.waitForTimeout(600);

  // Screenshot triage launcher
  await page.screenshot({ path: path.join(auditDir, 'care_triage_launcher_standardized.png') });
  console.log('Captured standardized triage launcher.');

  // Click emergency card
  console.log('3. Triggering emergency preset...');
  await page.click('text=急促浮头 · 严重缺氧或氨氮中毒');
  await page.waitForTimeout(800);

  // Capture structured answer inside drawer
  await page.screenshot({ path: path.join(auditDir, 'care_qa_clinical_structured_answer.png') });
  console.log('Captured care_qa_clinical_structured_answer.png');

  // Also capture just the drawer viewport for crisp inspection
  const drawer = page.locator('aside[aria-label="Aqua AI 养护急诊诊断助手"]').first();
  if (await drawer.isVisible()) {
    await drawer.screenshot({ path: path.join(auditDir, 'care_qa_drawer_only.png') });
    console.log('Captured care_qa_drawer_only.png');
  }

  await browser.close();
  console.log('Done!');
}

capture().catch(err => {
  console.error(err);
  process.exit(1);
});
