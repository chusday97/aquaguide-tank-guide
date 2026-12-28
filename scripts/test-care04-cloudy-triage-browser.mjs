import assert from 'node:assert/strict';
import {chromium} from 'playwright';

const base=process.env.AQUA_CARE_BROWSER_BASE_URL||'http://127.0.0.1:3000';
const cases=[
 {url:'/care/care_04',titles:[/Check Fish Breathing, Filtration/,/Measure Ammonia, Nitrite/,/Respond to Test Results/],warning:/ammonia or nitrite is elevated/i,note:/fixed fasting.*one-quarter water change.*tap-water filter washing/i},
 {url:'/zh/care/care_04',titles:[/先检查鱼的呼吸与过滤供氧/,/检测氨、亚硝酸盐并核对水源/,/按检测结果处理并及时复查/],warning:/氨或亚硝酸盐异常/,note:/固定禁食、换四分之一水和冲洗滤棉的教学图已撤下/}
];
const browser=await chromium.launch({headless:true});
try{
 for(const c of cases){
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true});
  const errors=[];page.on('pageerror',err=>errors.push(err.message));
  try{
   await page.goto(base+c.url,{waitUntil:'domcontentloaded',timeout:22000});
   const next=page.getByRole('button',{name:c.url.startsWith('/zh/')?'完成这一步 · 下一步':'Done · Next',exact:true});
   await next.waitFor({timeout:15500});
   for(let i=0;i<3;i++){
    const stage=page.locator('[data-care-active-step]');
    const text=await stage.innerText();
    assert.match(text,c.titles[i],c.url+' current step '+(i+1));
    assert.match(await stage.locator('[data-care04-illustration-hold]').innerText(),c.note);
    assert.equal(await stage.locator('img[src*="04_cloudy_water_fix_step_"]').count(),0,'historical one-quarter or media washing picture hidden');
    const notice=await stage.locator('[data-care04-illustration-hold]').innerText();
    assert.doesNotMatch(text.replace(notice,''),/暂停喂食整整一天|24小时内不要往鱼缸里扔|换四分之一水|48 to 72 hours|dose biological booster/i,'old procedural instructions cannot render outside retirement notice');
    assert.doesNotMatch(text,/运输水里的污染物|transport bag water/i,'cloudy water must not inherit fish-acclimation avoid reason');
    assert.equal(await stage.locator('[data-care-execution-review-gate]').count(),0,'low-risk diagnostics may be recorded, not marked reviewed');
    await next.click();
    assert.equal(await page.locator('[data-step-state]').nth(i).getAttribute('data-step-state'),'done');
   }
   const warning=await page.locator('[data-care-step-warning]').innerText();
   assert.match(warning,c.warning,'last warning condition must match source and measured nitrogen');
   assert.doesNotMatch(warning,/Condition worsens suddenly|状态突然变差|少量换入等温除氯水/i,'not unrelated generic or a fixed water change');
   assert.match(warning,c.url.startsWith('/zh/')?/不要套用固定四分之一比例/:/Do not apply a universal one-quarter change/,'warning must prohibit indiscriminate fraction');
   assert.deepEqual(errors,[]);
   console.log('PASS care04 source-bounded water triage '+c.url+' (3/3, no old pictures)');
  }finally{await page.close();}
 }
 console.log('CARE04_BILINGUAL_WATER_BROWSER=PASS 2 locales, 6 steps');
}finally{await browser.close();}
