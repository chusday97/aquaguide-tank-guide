import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const base=process.env.AQUA_CARE_BROWSER_BASE_URL||'http://127.0.0.1:3000';
// Direct visual review of actual original JPG captions/scenes against canonical
// source; image rendering policy is independent of specialist source approval.
const expected={
  care_08:{retained:[1,2],withheld:[]},
  care_09:{retained:[1,2],withheld:[3]},
  care_10:{retained:[],withheld:[1,2,3]},
  care_11:{retained:[],withheld:[1,2,3]},
  care_12:{retained:[],withheld:[1,2,3]},
};
const browser=await chromium.launch({headless:true});
try{
 for(const locale of ['en','zh']){
  for(const [id,{retained,withheld}] of Object.entries(expected)){
    const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    try{
      await page.goto(base+(locale==='en'?'/care/':'/zh/care/')+id,{waitUntil:'networkidle',timeout:28000});
      const buttons=page.locator('[data-care-step-overview] button');
      await buttons.first().waitFor({timeout:15000});
      for(const n of [...retained,...withheld].sort((a,b)=>a-b)){
        await buttons.nth(n-1).click();
        const stage=page.locator('[data-care-active-step]');
        const images=stage.locator(`img[src*="${id.slice(5)}_"]`); // image rendering is checked via active step URL, not crop style
        const allImages=stage.locator('img[src*="_step_"]');
        const isHeld=withheld.includes(n);
        assert.equal(await allImages.count(),isHeld?0:1,`${id} ${locale} step ${n} image rendered against audit decision`);
        const note=stage.locator('[data-care-image-wave01-review]');
        assert.equal(await note.count(),isHeld?1:0,`${id} ${locale} step ${n} audit warning`);
        if(isHeld) assert.match(await note.innerText(),locale==='en'?/withdrawn|removed/i:/已撤下/);
        if(!isHeld) assert.equal(await images.count(),1,`${id} ${locale} step ${n} correct original image remains`);
      }
      assert.deepEqual(errors,[],`${id} ${locale} runtime errors`);
      console.log('PASS '+locale+' '+id+' retained='+retained.join(',')+' withheld='+withheld.join(','));
    }finally{await page.close()}
  }
 }
 console.log('CARE_ILLUSTRATION_WAVE01_BROWSER=PASS, 14 original positions x 2 locales, 10 new holds and 4 inspected retained');
}finally{await browser.close()}
