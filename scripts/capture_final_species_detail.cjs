const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  
  // 1. Desktop Test
  const desktopContext = await browser.newContext({
    viewport: { width: 1440, height: 900 }
  });
  const page = await desktopContext.newPage();
  await page.goto('http://127.0.0.1:3000/encyclopedia');
  await page.waitForTimeout(2000);
  
  // Click 'Browse list'
  await page.locator('button:has-text("Browse list")').first().click();
  await page.waitForTimeout(1500);
  
  // Click first card's View Details
  await page.locator('button:has-text("View Details")').first().click();
  await page.waitForTimeout(1500);
  
  // Click 'View full profile' / '查看完整' in drawer footer
  const fullBtn = page.locator('button:has-text("View full"), button:has-text("Full Profile"), button:has-text("手记"), button:has-text("查看完整")').last();
  await fullBtn.click();
  await page.waitForTimeout(1500);
  
  await page.screenshot({ path: '/Users/chuchu/.gemini/antigravity/brain/e0f4b477-0e6b-4c74-b94c-4bc9b0f799a7/species_detail_final_desktop.png' });
  
  // Scroll down
  const modalBody = page.locator('.species-detail-body').first();
  if (await modalBody.isVisible()) {
    await modalBody.evaluate(el => el.scrollTop = 550);
    await page.waitForTimeout(600);
    await page.screenshot({ path: '/Users/chuchu/.gemini/antigravity/brain/e0f4b477-0e6b-4c74-b94c-4bc9b0f799a7/species_detail_final_desktop_scrolled.png' });
  }

  // 2. Mobile Test
  const mobileContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1'
  });
  const mobilePage = await mobileContext.newPage();
  await mobilePage.goto('http://127.0.0.1:3000/encyclopedia');
  await mobilePage.waitForTimeout(2000);
  
  await mobilePage.locator('button:has-text("Browse list")').first().click();
  await mobilePage.waitForTimeout(1500);
  
  await mobilePage.locator('button:has-text("View Details")').first().click();
  await mobilePage.waitForTimeout(1500);
  
  const mobileFullBtn = mobilePage.locator('button:has-text("View full"), button:has-text("Full Profile"), button:has-text("手记"), button:has-text("查看完整")').last();
  await mobileFullBtn.click();
  await mobilePage.waitForTimeout(1500);
  
  await mobilePage.screenshot({ path: '/Users/chuchu/.gemini/antigravity/brain/e0f4b477-0e6b-4c74-b94c-4bc9b0f799a7/species_detail_final_mobile.png' });
  
  const mobileModalBody = mobilePage.locator('.species-detail-body').first();
  if (await mobileModalBody.isVisible()) {
    await mobileModalBody.evaluate(el => el.scrollTop = 550);
    await mobilePage.waitForTimeout(600);
    await mobilePage.screenshot({ path: '/Users/chuchu/.gemini/antigravity/brain/e0f4b477-0e6b-4c74-b94c-4bc9b0f799a7/species_detail_final_mobile_scrolled.png' });
  }

  await browser.close();
  console.log('FINAL_SCREENSHOTS_COMPLETED');
})().catch(e => {
  console.error(e.message);
  process.exit(1);
});
