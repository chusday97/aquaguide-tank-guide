import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const base=process.env.AQUA_CARE_BROWSER_BASE_URL||'http://127.0.0.1:3000';
const cases=[
 {url:'/care/care_08',titles:[/Use a Tank-Safe Scraper/,/Trim Heavily Affected Old Leaves/,/Review Lighting, Feeding, and Nutrients/],notice:/old picture recommending shrimp and algae-eating fish was withdrawn/i,warning:/algae keeps spreading or returning/i},
 {url:'/zh/care/care_08',titles:[/先确认缸壁材质，再轻柔清除藻膜/,/只修剪严重附藻的旧叶并移出藻屑/,/复查光照、投喂和营养盐后再调整/],notice:/旧版“放入黑壳虾与工具鱼”配图已撤下/,warning:/手动清理后藻类仍持续扩散或复发/}
];
const browser=await chromium.launch({headless:true});
try{
for(const c of cases){
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.goto(base+c.url,{waitUntil:'domcontentloaded',timeout:22000});
  const next=page.getByRole('button',{name:c.url.startsWith('/zh/')?'完成这一步 · 下一步':'Done · Next',exact:true});
  await next.waitFor({timeout:16000});
  for(let i=0;i<3;i++){
   const stage=page.locator('[data-care-active-step]');
   const text=await stage.innerText();
   assert.match(text,c.titles[i],'step must match current source');
   if(i<2){
     assert.equal(await stage.locator('[data-care08-illustration-hold]').count(),0);
     assert.equal(await stage.locator(`img[src*="08_algae_control_step_${i+1}"]`).count(),1,'preserve valid original watercolor');
   }else{
     const held=await stage.locator('[data-care08-illustration-hold]').innerText();
     assert.match(held,c.notice);
     assert.equal(await stage.locator('img[src*="08_algae_control_step_3"]').count(),0,'no misleading animal-stock image');
   }
   const cleaned=text.replace(i===2?await stage.locator('[data-care08-illustration-hold]').innerText():'','');
   assert.doesNotMatch(cleaned,/引入黑壳虾、鲍鱼螺|放入3[-–]5只黑壳虾|Introduce a cleanup crew|Add 2 to 3 Nerite|pair of Otocinclus|每天5-6小时/i);
   assert.equal(await stage.locator('[data-care-execution-review-gate]').count(),0,'low-risk algae care recordable without human evidence signoff');
   await next.click();
   assert.equal(await page.locator('[data-step-state]').nth(i).getAttribute('data-step-state'),'done');
  }
  const warning=await page.locator('[data-care-step-warning]').innerText();
  assert.match(warning,c.warning,'final warning specific to algae recurrence');
  assert.doesNotMatch(warning,/Condition worsens suddenly|鱼浮头或水面聚集|马上加入清洁鱼|add algae-eating fish now/i);
  assert.deepEqual(errors,[]);
  console.log('PASS care08 '+c.url+' 3 current steps + 2 old correct art + relevant warning');
 }finally{await page.close();}
}
console.log('CARE08_BILINGUAL_ALGAE_BROWSER=PASS 2 locales, 6/6 steps');
}finally{await browser.close()}
