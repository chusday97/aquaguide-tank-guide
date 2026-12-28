import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const base=process.env.AQUA_CARE_BROWSER_BASE_URL||'http://127.0.0.1:3000';
const cases=[
 {url:'/care/care_07',titles:[/Check Fish Breathing, Aeration, and Water Chemistry/,/Review Light, Feeding, and Nutrient Sources/,/Consider a Rated Enclosed UV Clarifier/],notice:/old drawings prescribing a fixed 3-day blackout, maximum air flow and an in-filter UV lamp were withdrawn/i,warning:/fish gasp, or ammonia\/nitrite rise/i},
 {url:'/zh/care/care_07',titles:[/先确认鱼只状态与供氧、水质/,/核查阳光、灯光和营养来源/,/必要时考虑合规封闭UV设备并复测/],notice:/旧版固定遮光3天、最大流量打氧和过滤槽加装UV灯的教学图已撤下/,warning:/绿水消退时鱼浮头、呼吸异常或氨与亚硝酸盐升高/}
];
const browser=await chromium.launch({headless:true});
try{
for(const c of cases){
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.goto(base+c.url,{waitUntil:'domcontentloaded',timeout:22000});
  const next=page.getByRole('button',{name:c.url.startsWith('/zh/')?'完成这一步 · 下一步':'Done · Next',exact:true});
  await next.waitFor({timeout:15500});
  for(let i=0;i<3;i++){
   const stage=page.locator('[data-care-active-step]');const text=await stage.innerText();
   assert.match(text,c.titles[i],'current Guide step');
   const notice=await stage.locator('[data-care07-illustration-hold]').innerText();
   assert.match(notice,c.notice);
   assert.equal(await stage.locator('img[src*="07_green_water_fix_step_"]').count(),0,'3 old misinformation paintings must be withheld');
   const cleaned=text.replace(notice,'');
   assert.doesNotMatch(cleaned,/彻底遮光3天|连续72小时严禁任何光照|把打氧泵开到最大|暴密气泡|Completely blackout.*4 days|4 full days|siphon out 30%|install.*bare UV/i,'no obsolete action');
   assert.equal(await stage.locator('[data-care-execution-review-gate]').count(),0,'low-risk checks are recordable without signed evidence');
   await next.click();
   assert.equal(await page.locator('[data-step-state]').nth(i).getAttribute('data-step-state'),'done');
  }
  const warning=await page.locator('[data-care-step-warning]').innerText();
  assert.match(warning,c.warning,'specific bloom dieoff nitrogen/oxygen signal');
  assert.doesNotMatch(warning,/Condition worsens suddenly|状态突然变差|少量换入等温除氯水|鱼浮头或水面聚集/);
  assert.deepEqual(errors,[]);
  console.log('PASS care07 '+c.url+' 3/3 current steps, 0 old images, tailored warning');
 }finally{await page.close()}
}
console.log('CARE07_GREEN_WATER_BILINGUAL_BROWSER=PASS 2 locales × 3 steps');
}finally{await browser.close()}
