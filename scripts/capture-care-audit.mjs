import { chromium } from 'playwright';
import path from 'path';

async function capture() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    locale: 'zh-CN',
  });
  const page = await context.newPage();

  // Set locale in localStorage
  await page.addInitScript(() => {
    window.localStorage.setItem('aquaguide_locale', 'zh-CN');
  });

  const auditDir = '/Users/chuchu/.gemini/antigravity/brain/e0f4b477-0e6b-4c74-b94c-4bc9b0f799a7/audit';

  console.log('Navigating to Care Encyclopedia...');
  await page.goto('http://127.0.0.1:3000/care', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // Click the search / AI copilot trigger to open the emergency dispatch launcher and copilot drawer
  console.log('Opening QA Drawer & Emergency Launcher...');
  const triggerBtn = page.locator('button:has-text("症状搜索 / AI 诊断")').first();
  if (await triggerBtn.isVisible()) {
    await triggerBtn.click();
  } else {
    // fallback via evaluate
    await page.evaluate(() => {
      window.dispatchEvent(new CustomEvent('aquaguide:open-care-copilot'));
    });
  }
  await page.waitForTimeout(800);

  // Screenshot 1: Emergency Triage Launcher with 3-tier standard legend bar
  await page.screenshot({ path: path.join(auditDir, 'care_triage_launcher_standardized.png'), fullPage: false });
  console.log('Captured care_triage_launcher_standardized.png');

  // Click the first emergency preset card: "急促浮头 · 严重缺氧或氨氮中毒"
  const presetCard = page.locator('text=急促浮头 · 严重缺氧或氨氮中毒').first();
  if (await presetCard.isVisible()) {
    console.log('Clicking emergency preset card: 急促浮头 · 严重缺氧或氨氮中毒...');
    await presetCard.click();

    // Screenshot 2: Loading State (Linear Glowing Progress Bar + 3-step Stepper)
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(auditDir, 'care_qa_loading_progress.png') });
    console.log('Captured care_qa_loading_progress.png');

    // Wait for the response to load (wait for "核心诊断结论" or "即时处置方案")
    console.log('Waiting for AI response clinical cards...');
    try {
      await page.waitForSelector('text=核心处置结论, text=核心诊断结论, text=即时处置抢救方案', { timeout: 15000 });
      await page.waitForTimeout(1000);
    } catch (e) {
      console.log('Timeout waiting for specific header, capturing current state...');
    }

    // Screenshot 3: Structured Clinical Answer View
    await page.screenshot({ path: path.join(auditDir, 'care_qa_structured_answer.png') });
    console.log('Captured care_qa_structured_answer.png');
  } else {
    console.log('Preset card not found, dumping visible text:');
    const text = await page.innerText('body');
    console.log(text.slice(0, 500));
  }

  await browser.close();
  console.log('Finished all captures!');
}

capture().catch(err => {
  console.error('Capture failed:', err);
  process.exit(1);
});
