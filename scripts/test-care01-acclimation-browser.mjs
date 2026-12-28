import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const base=process.env.AQUA_CARE_BROWSER_BASE_URL||'http://127.0.0.1:3000';
const cases=[
 {locale:'en',url:'/care/care_01',titles:[/Prepare the quarantine tank and compare water temperatures/,/Choose acclimation based on transport duration and bag-water condition/,/Transfer gently into quarantine and monitor the fish/],warning:/New fish has labored breathing or abnormal swimming after transfer/,avoid:/Condition worsens suddenly|20 to 30 minutes|every 10 minutes|repeating 3 times/},
 {locale:'zh',url:'/zh/care/care_01',titles:[/先准备隔离缸，再核对水温/,/按短途或长途情况选择过水/,/轻柔转入隔离缸并观察/],warning:/新鱼转入隔离缸后呼吸急促、游姿异常/,avoid:/状态突然变差|固定泡水20分钟|每隔8分钟加一次|分3次完成/}
];
const browser=await chromium.launch({headless:true});
try{
 for(const c of cases){
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  try{
   await page.goto(base+c.url,{waitUntil:'domcontentloaded',timeout:22000});
   const next=page.getByRole('button',{name:c.locale==='en'?'Done · Next':'完成这一步 · 下一步',exact:true});
   await next.waitFor({timeout:18000});
   for(let i=0;i<3;i++){
     const stage=page.locator('[data-care-active-step]');
     assert.match(await stage.innerText(),c.titles[i]);
     const note=stage.locator('[data-care01-illustration-review]');
     assert.equal(await note.count(),1,'every stage must explain which art is safe');
     const old=stage.locator(`img[src*="01_new_fish_acclimation_step_${i+1}_1x1.jpg"]`);
     assert.equal(await old.count(),i===2?1:0,'incorrect fixed-schedule art must be hidden; valid net-transfer art retained');
     assert.match(await note.innerText(),i===2?(/quarantine|隔离缸/):(/withdrawn|已撤下/));
     assert.doesNotMatch(await stage.innerText(),c.avoid,'do not expose old universal method');
     await next.click();
     assert.equal(await page.locator('[data-step-state]').nth(i).getAttribute('data-step-state'),'done');
   }
   const text=await page.locator('body').innerText();
   assert.match(text,c.locale==='en'?/quarantine.*tankmate compatibility/i:/隔离观察.*混养关系/);
   const warning=await page.locator('[data-care-step-warning]').innerText();
   assert.match(warning,c.warning);
   assert.doesNotMatch(warning,c.avoid);
   assert.deepEqual(errors,[]);
   console.log('PASS Care01 actual mobile '+c.locale+': 3 conditional stages, 2 withheld old art, 1 retained scoped artwork, relevant warning');
  }finally{await page.close()}
 }
 console.log('CARE01_ACCLIMATION_BILINGUAL_BROWSER=PASS (2 locales, 6/6 steps)');
}finally{await browser.close()}
