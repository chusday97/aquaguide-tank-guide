import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const base=process.env.AQUA_CARE_BROWSER_BASE_URL||'http://127.0.0.1:3000';
const specs={care_26:[],care_27:[],care_28:[],care_30:[],care_31:[],care_32:[3],care_33:[3]};
const browser=await chromium.launch({headless:true});
try {
 for(const locale of ['en','zh'])for(const [id,retained] of Object.entries(specs)){
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  try{
   await page.goto(base+(locale==='zh'?'/zh/care/':'/care/')+id,{waitUntil:'networkidle',timeout:28000});
   const buttons=page.locator('[data-care-step-overview] button');
   await buttons.first().waitFor({timeout:18000});
   for(let n=1;n<=3;n++){
    await buttons.nth(n-1).click();
    const stage=page.locator('[data-care-active-step]');
    const good=retained.includes(n);
    assert.equal(await stage.locator('img[src*="_step_"]').count(),good?1:0,id+' '+locale+' step'+n+' audited visual condition');
    const note=stage.locator('[data-care-image-wave04-review]');
    assert.equal(await note.count(),good?0:1);
    if(!good)assert.match(await note.innerText(),locale==='zh'?/已撤下/:/withdrawn|removed/i);
    assert.ok((await stage.innerText()).length>70,'canonical current action still visible');
   }
   assert.deepEqual(errors,[]);
   console.log('PASS wave04 '+id+' '+locale+' 3/3');
  }finally{await page.close()}
 }
 console.log('CARE_ILLUSTRATION_WAVE04_BROWSER=PASS 21 original positions x 2 locales, 19 old captions withheld, 2 matching reused');
}finally{await browser.close()}
