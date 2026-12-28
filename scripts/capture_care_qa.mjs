import { chromium } from 'playwright';

async function run() {
  const browser = await chromium.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true
  });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  await page.addInitScript(() => {
    localStorage.setItem('aquaguide:onboarding:completed', 'true');
    localStorage.setItem('aquaguide:onboarding:dismissed', 'true');
  });

  await page.goto('http://localhost:3000/care', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // Click .interactive-tank-tool button with ⌘K
  await page.evaluate(() => {
    const btn = document.querySelector('.interactive-tank-tool');
    if (btn) btn.click();
  });
  await page.waitForTimeout(1500);

  await page.screenshot({ path: '/Users/chuchu/.gemini/antigravity/brain/e0f4b477-0e6b-4c74-b94c-4bc9b0f799a7/care_qa_open_drawer.png' });

  const info = await page.evaluate(() => {
    const input = document.querySelector('#care-qa-question');
    const composer = document.querySelector('[data-care-qa-composer]');
    const panel = document.querySelector('[data-care-qa-panel]');
    const output = document.querySelector('[data-care-qa-output]');
    const aside = document.querySelector('aside[role="dialog"]');
    return {
      windowH: window.innerHeight,
      asideBox: aside ? aside.getBoundingClientRect() : null,
      panelBox: panel ? panel.getBoundingClientRect() : null,
      outputBox: output ? output.getBoundingClientRect() : null,
      composerBox: composer ? composer.getBoundingClientRect() : null,
      inputBox: input ? input.getBoundingClientRect() : null,
    };
  });
  console.log(JSON.stringify(info, null, 2));

  await browser.close();
}

run().catch(console.error);
