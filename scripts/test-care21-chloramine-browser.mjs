import assert from 'node:assert/strict';
import {chromium} from 'playwright';

const base=process.env.AQUA_CARE_BROWSER_BASE_URL||'http://127.0.0.1:3000';
const cases=[
{url:'/care/care_21', titles:[/Condition Replacement Water for Chlorine and Chloramine/,/Siphon Debris Gently and Choose Change Volume/,/Refill Slowly with Conditioned/],warning:/chlorine|chloramine|ammonia|nitrite/i,note:/24 hours.*chloramine.*one-quarter.*universal/i},
{url:'/zh/care/care_21', titles:[/按水源处理新水，确认氯与氯胺已去除/,/轻柔吸走残饵污物，按水质决定换水量/,/缓慢补入已处理且温度适宜的新水/],warning:/余氯|总氯|氨|亚硝酸盐/,note:/晾水24小时.*固定换水四分之一/}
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
   const stage=page.locator('[data-care-active-step]');const txt=await stage.innerText();
   assert.match(txt,c.titles[i],'visible Guide step must be current source');
   if(i<2){
    assert.match(await stage.locator('[data-care21-illustration-hold]').innerText(),c.note);
    assert.equal(await stage.locator('img[src*="21_routine_water_change_step_"]').count(),0,'old standing-water and fixed 1/4 pictures are retired');
   }else{
    assert.equal(await stage.locator('[data-care21-illustration-hold]').count(),0);
    assert.equal(await stage.locator('img[src*="21_routine_water_change_step_3"]').count(),1,'valid original watercolor gentle-refill picture retained');
   }
   assert.doesNotMatch(txt,/运输水里的污染物|transport bag|2小时加速挥发|fully dissipate naturally|stopping precisely when 1\/4/i,'no retired unsafe/extraneous procedure');
   assert.equal(await stage.locator('[data-care-execution-review-gate]').count(),0,'low-risk routine task may be recorded');
   await next.click();
   assert.equal(await page.locator('[data-step-state]').nth(i).getAttribute('data-step-state'),'done');
  }
  const warning=await page.locator('[data-care-step-warning]').innerText();
  assert.match(warning,c.warning);
  assert.doesNotMatch(warning,/Condition worsens suddenly|状态突然变差|运输水里的污染物/);
  assert.deepEqual(errors,[]);
  console.log('PASS safe routine change '+c.url+' (3/3, 2 bad pictures hidden, 1 retained)');
 }finally{await page.close()}
}
console.log('CARE21_BILINGUAL_CHLORAMINE_BROWSER=PASS 2 locales, 6 steps');
}finally{await browser.close()}
