import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const base=process.env.AQUA_CARE_BROWSER_BASE_URL||'http://127.0.0.1:3000';
const cases=[
{url:'/care/care_06',titles:[/Blot Actual Surface Film With Plain Unscented Paper/,/Gently Scoop Unwanted Foam, Not Natural Bubble Nests/,/Adjust Gentle Surface Flow and Recheck Water Conditions/],notice:/old high-waterfall outlet picture is withdrawn/i,warning:/Fish gasp, or unwanted foam returns/i},
{url:'/zh/care/care_06',titles:[/确认是油膜后用干净纸巾轻触表面/,/仅舀走确认异常的局部污泡/,/按鱼种温和调整水面流动并复查/],notice:/旧版将出水口抬高形成强瀑布水流的图已撤下/,warning:/鱼出现浮头呼吸异常，或污泡反复聚集/}
];
const browser=await chromium.launch({headless:true});
try{
for(const c of cases){
const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
try{
 await page.goto(base+c.url,{waitUntil:'domcontentloaded',timeout:22000});
 const next=page.getByRole('button',{name:c.url.startsWith('/zh/')?'完成这一步 · 下一步':'Done · Next',exact:true});
 await next.waitFor({timeout:15000});
 for(let i=0;i<3;i++){
  const stage=page.locator('[data-care-active-step]'),txt=await stage.innerText();
  assert.match(txt,c.titles[i]);
  if(i<2){
   assert.equal(await stage.locator('[data-care06-illustration-hold]').count(),0);
   assert.equal(await stage.locator(`img[src*="06_oil_film_removal_step_${i+1}"]`).count(),1,'safe original handwatercolor must remain');
  }else{
   const warn=await stage.locator('[data-care06-illustration-hold]').innerText();assert.match(warn,c.notice);
   assert.equal(await stage.locator('img[src*="06_oil_film_removal_step_3"]').count(),0,'high-waterfall picture withdrawn');
  }
  assert.doesNotMatch(txt,/高出水面1厘米|调高出水口冲破水面|Reduce feeding amount and frequency by half|Cut the daily food ration in half|Install an active surface skimmer attachment/i);
  assert.equal(await stage.locator('[data-care-execution-review-gate]').count(),0);
  await next.click();
  assert.equal(await page.locator('[data-step-state]').nth(i).getAttribute('data-step-state'),'done');
 }
 assert.match(await page.locator('[data-care-step-warning]').innerText(),c.warning);
 assert.deepEqual(errors,[]);
 console.log('PASS care06 '+c.url+' 3/3 (2 true original drawings retained, 1 wrong one withheld)');
}finally{await page.close()}
}
console.log('CARE06_SURFACE_FOAM_BROWSER=PASS 2 locales 6/6');
}finally{await browser.close()}
