import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const base=process.env.AQUA_CARE_BROWSER_BASE_URL||'http://127.0.0.1:3000';
const ids=['care_13','care_14','care_15','care_22','care_23','care_24'];
const browser=await chromium.launch({headless:true});
try{
  for(const locale of ['en','zh']){
    for(const id of ids){
      const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      try{
        await page.goto(base+(locale==='zh'?'/zh/care/':'/care/')+id,{waitUntil:'networkidle',timeout:25000});
        const steps=page.locator('[data-care-step-overview] button');
        await steps.first().waitFor({timeout:16000});
        for(let n=1;n<=3;n++){
          await steps.nth(n-1).click();
          const active=page.locator('[data-care-active-step]');
          assert.equal(await active.locator('img[src*="_step_"]').count(),0,id+' '+locale+' Step'+n+' must not render retired prescription image');
          const note=active.locator('[data-care-image-wave03-review]');
          assert.equal(await note.count(),1,id+' '+locale+' Step'+n+' must explain the image hold');
          assert.match(await note.innerText(),locale==='en'?/withdrawn|removed/i:/撤下/);
          assert.ok((await active.innerText()).length>55,id+' '+locale+' Step'+n+' guide text remains usable');
        }
        assert.deepEqual(errors,[],id+' '+locale+' console runtime');
        console.log('PASS care visual wave03 '+id+' '+locale+' 3/3 no obsolete prescription image');
      }finally{await page.close()}
    }
  }
  console.log('CARE_ILLUSTRATION_WAVE03_BROWSER=PASS 18 original step positions x 2 locales');
}finally{await browser.close()}
