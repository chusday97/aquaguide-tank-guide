import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const base=process.env.AQUA_CARE_BROWSER_BASE_URL||'http://127.0.0.1:3000';
const plans={care_19:{retained:[1,3],withheld:[2]},care_21:{retained:[3],withheld:[]},care_25:{retained:[2],withheld:[]}};
const browser=await chromium.launch({headless:true});
try{
 for(const locale of ['en','zh'])for(const [id,plan] of Object.entries(plans)){
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  try{
   await page.goto(base+(locale==='en'?'/care/':'/zh/care/')+id,{waitUntil:'networkidle',timeout:25000});
   const steps=page.locator('[data-care-step-overview] button');await steps.first().waitFor({timeout:15000});
   for(const n of [...plan.retained,...plan.withheld].sort((a,b)=>a-b)){
    await steps.nth(n-1).click();
    const stage=page.locator('[data-care-active-step]');
    const held=plan.withheld.includes(n);
    assert.equal(await stage.locator('img[src*="_step_"]').count(),held?0:1,id+' '+n+' correct art');
    const warning=stage.locator('[data-care-image-wave02-review]');
    assert.equal(await warning.count(),held?1:0,id+' '+n+' warning');
    if(held) assert.match(await warning.innerText(),locale==='en'?/withdrawn/i:/已撤下/);
   }
   assert.deepEqual(errors,[]);
   console.log('PASS wave02 '+locale+' '+id);
  }finally{await page.close()}
 }
 console.log('CARE_ILLUSTRATION_WAVE02_BROWSER=PASS 5 positions x 2 locales');
}finally{await browser.close()}
