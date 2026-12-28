import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const base=process.env.AQUA_CARE_BROWSER_BASE_URL||'http://127.0.0.1:3000';
const cases=[
 {url:'/care/care_17',titles:[/Confirm Free Swimming and Choose a Species-Appropriate First Food/,/Use a Clean Pipette to Offer Small Amounts/,/Protect Fry While Removing Uneaten Food/],notice:/old egg-yolk picture was withdrawn/i,warning:/Fry cannot feed, or water quality worsens after feeding/i},
 {url:'/zh/care/care_17',titles:[/确认鱼苗能平游，再选择适口的开口饵/,/用干净滴管少量投喂已确认适口的微型饵料/,/保护鱼苗，轻柔清理残饵并复测水质/],notice:/旧版所有鱼苗都煮蛋黄水的教学图已撤下/,warning:/鱼苗不能主动摄食，或投喂后水质变差/}
];
const browser=await chromium.launch({headless:true});
try{
for(const c of cases){
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.goto(base+c.url,{waitUntil:'domcontentloaded',timeout:22000});
  const next=page.getByRole('button',{name:c.url.startsWith('/zh/')?'完成这一步 · 下一步':'Done · Next',exact:true});
  await next.waitFor({timeout:17000});
  for(let i=0;i<3;i++){
   const stage=page.locator('[data-care-active-step]'),t=await stage.innerText();
   assert.match(t,c.titles[i]);
   if(i===0){
    assert.match(await stage.locator('[data-care17-illustration-hold]').innerText(),c.notice);
    assert.equal(await stage.locator('img[src*="17_fry_feeding_care_step_1"]').count(),0,'obsolete boiled-yolk caption must not show');
   }else{
    assert.equal(await stage.locator('[data-care17-illustration-hold]').count(),0);
    assert.equal(await stage.locator(`img[src*="17_fry_feeding_care_step_${i+1}"]`).count(),1,'valid original pipette/siphon watercolor remains');
   }
   assert.doesNotMatch(t,/煮熟鸡蛋取出微量蛋黄化成水|用胶头滴管在小鱼嘴边轻滴一滴|投喂2小时后|Boil a chicken egg and dissolve a pinch of yolk|Siphon out uneaten debris.*after 2 hours/i);
   assert.equal(await stage.locator('[data-care-execution-review-gate]').count(),0);
   await next.click();
   assert.equal(await page.locator('[data-step-state]').nth(i).getAttribute('data-step-state'),'done');
  }
  const warning=await page.locator('[data-care-step-warning]').innerText();
  assert.match(warning,c.warning);
  assert.doesNotMatch(warning,/Condition worsens suddenly|状态突然变差|鱼苗扎堆或不平游|鱼浮头或水面聚集/,'specific first-feeding warning');
  assert.deepEqual(errors,[]);
  console.log('PASS '+c.url+' 3 stages (first image held, original second/third kept, tailored follow-up)');
 }finally{await page.close()}
}
console.log('CARE17_FRY_FEEDING_BILINGUAL_BROWSER=PASS 2 locales, 6/6 steps');
}finally{await browser.close()}
