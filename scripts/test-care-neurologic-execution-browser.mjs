import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const base = process.env.AQUA_CARE_BROWSER_BASE_URL || 'http://127.0.0.1:3000';
const cases = [
  { url:'/care/care_29', action:'Done · Next', text:/Record the abnormal swimming|Check water quality|Recheck the signs/ },
  { url:'/zh/care/care_29', action:'完成这一步 · 下一步', text:/记录异常游姿|检查水质|复查变化/ },
];
const browser = await chromium.launch({headless:true});
try {
  for (const check of cases) {
    const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    const errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    try {
      await page.goto(base+check.url,{waitUntil:'domcontentloaded',timeout:20000});
      const action=page.getByRole('button',{name:check.action,exact:true});
      await action.waitFor({timeout:16000});
      for(let index=0;index<3;index++){
        const hold = page.locator('[data-care29-visual-style-hold]');
        assert.equal(await hold.count(), 0, 'style hold released after Antigravity parity approval');
        const illustration = page.locator('[data-care-active-step] img[src*="29_spinning_triage_step_"]');
        assert.equal(await illustration.count(), 1, 'approved watercolor card must render in active stepper');
        assert.ok((await illustration.getAttribute('src')).includes(`29_spinning_triage_step_${index+1}_1x1.jpg`));
        assert.equal(await page.locator('img[src*="29_whirling_disease_step_"]').count(),0,
          check.url+': old depth/change/vitamin images must not render in active workflow');
        assert.equal(await page.locator('[data-care-execution-review-gate]').count(),0,
          'new non-treatment observation step must not claim it is an unreviewed prescription');
        assert.match(await page.locator('[data-care-active-step]').innerText(),check.text);
        await action.click();
        assert.equal(await page.locator('[data-step-state]').nth(index).getAttribute('data-step-state'),'done',
          'user may record completed observation/data-gathering, not an unreviewed treatment');
      }
      assert.deepEqual(errors,[]);
      console.log('PASS care29 safe triage '+check.url+' (3/3)');
    } finally {await page.close()}
  }
  console.log('CARE29_WATERCOLOR_STEP_PARITY=PASS (2 locales, 6 safe steps, approved Antigravity illustrations loaded)');
} finally {await browser.close()}

