import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const base=process.env.AQUA_CARE_BROWSER_BASE_URL || 'http://127.0.0.1:3000';
const cases=[
  {path:'/care?topic=care_09',third:'Check water quality and respond to findings',next:'Done · Next'},
  {path:'/zh/care/care_09',third:'检查水质，按结果处理',next:'完成这一步 · 下一步'},
];
const browser=await chromium.launch({headless:true});
try {
 for(const c of cases) {
   const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   try {
     await page.goto(base+c.path,{waitUntil:'domcontentloaded',timeout:20000});
     const advance=page.getByRole('button',{name:c.next,exact:true});
     await advance.waitFor({timeout:12000});
     await advance.click();
     await advance.click();
     await page.getByText(c.third,{exact:false}).first().waitFor({timeout:12000});
     const body=await page.locator('body').innerText();
     assert.ok(body.includes(c.third),'corrected third step must be visible '+c.path);
     assert.doesNotMatch(body,/换出20%水体|Siphon out 20%|will wipe out the tank within hours|几小时内全缸覆灭/);
     assert.equal(await page.locator('img[src*="09_gasping_fish_emergency_step_3_1x1.jpg"]').count(),0,'outdated original illustration stays hidden');
     assert.equal(await page.locator('[data-care-execution-review-gate]').count(),0,
       'safe conditional water testing is not an unapproved fixed-dose treatment');
     assert.deepEqual(errors,[],'no Care09 browser errors');
     console.log('CARE09_SAFE_EMERGENCY_BROWSER=PASS',c.path);
   } finally {await page.close();}
 }
} finally {await browser.close();}
