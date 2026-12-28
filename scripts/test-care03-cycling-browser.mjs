import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const base=process.env.AQUA_CARE_BROWSER_BASE_URL||'http://127.0.0.1:3000';
const cases=[
 {url:'/care/care_03', titles:[/Condition the Water and Keep Filtration/,/Establish a Fishless Nitrogen Source/,/Verify Ammonia and Nitrite Stability/],warning:/ammonia or nitrite.*remains|remains measurable/i,notice:/old.*fixed-day.*clear-water.*illustrations.*withdrawn/i},
 {url:'/zh/care/care_03', titles:[/除氯后持续运行过滤/,/选择安全的无鱼氮源/,/复测氨和亚硝酸盐/],warning:/氨或亚硝酸盐.*仍/,notice:/旧版.*固定天数.*水变清.*配图.*撤下/}
];
const browser=await chromium.launch({headless:true});
try{
 for(const c of cases){
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  try{
   await page.goto(base+c.url,{waitUntil:'domcontentloaded',timeout:22000});
   const next=page.getByRole('button',{name:c.url.startsWith('/zh/')?'完成这一步 · 下一步':'Done · Next',exact:true});
   await next.waitFor({timeout:18000});
   for(let i=0;i<3;i++){
    const stage=page.locator('[data-care-active-step]');
    const text=await stage.innerText();
    assert.match(text,c.titles[i],'step must match canonical text');
    assert.match(await stage.locator('[data-care03-illustration-hold]').innerText(),c.notice);
    assert.equal(await stage.locator('img[src*="03_new_tank_cycling_step_"]').count(),0,'all old fixed-day illustrations withdrawn');
    assert.doesNotMatch(text,/静候7天|7-10天直到水|空转3天|run.*48 hours|2 to 3 weeks without adding fish|水.*透亮再放鱼/i);
    await next.click();
    assert.equal(await page.locator('[data-step-state]').nth(i).getAttribute('data-step-state'),'done','low-risk record kept');
   }
   const warning=await page.locator('[data-care-step-warning]').innerText();
   assert.match(warning,c.warning,'recheck must be nitrogen-test based');
   assert.doesNotMatch(warning,/Condition worsens suddenly|鱼浮头或水面聚集|死亡数量增加/,'unrelated generic/sick-fish branch');
   assert.deepEqual(errors,[]);
   console.log('PASS new-tank cycling '+c.url+' 3 steps + nitrogen warning, 0 old images');
  }finally{await page.close()}
 }
 console.log('CARE03_BILINGUAL_CYCLING_BROWSER=PASS 2 locales, 6 steps');
}finally{await browser.close()}
