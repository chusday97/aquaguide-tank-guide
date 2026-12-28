import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const base=process.env.AQUA_CARE_BROWSER_BASE_URL||'http://127.0.0.1:3000';
const cases=[
{url:'/care/care_16',titles:[/Check the Female’s Condition, Tankmates, and Water/,/Provide Fry Hiding Cover While Minimizing Female Stress/,/Once Fry Appear, Assess Predation Risk/],notice:/old illustrations automatically boxing the pregnant mother were withdrawn/i,warning:/mother is distressed or newborn fry are being eaten/i},
{url:'/zh/care/care_16',titles:[/先观察母鱼状态，确认水质与追咬情况/,/优先布置鱼苗躲藏区，减少母鱼应激/,/看到鱼苗后按风险决定是否单独育苗/],notice:/旧版默认将临产母鱼捞入繁殖盒的教学图已撤下/,warning:/母鱼持续不适，或新生鱼苗受到捕食/}
];
const browser=await chromium.launch({headless:true});
try{
for(const c of cases){
const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true});
const errs=[];page.on('pageerror',e=>errs.push(e.message));
try{
await page.goto(base+c.url,{waitUntil:'domcontentloaded',timeout:22000});
const next=page.getByRole('button',{name:c.url.startsWith('/zh/')?'完成这一步 · 下一步':'Done · Next',exact:true});
await next.waitFor({timeout:14500});
for(let i=0;i<3;i++){
 const stage=page.locator('[data-care-active-step]'),text=await stage.innerText();
 assert.match(text,c.titles[i],c.url+' step '+i);
 const notice=await stage.locator('[data-care16-illustration-hold]').innerText();assert.match(notice,c.notice);
 assert.equal(await stage.locator('img[src*="16_pregnant_fish_care_step_"]').count(),0,'old mandatory mother-trap illustration must not render');
 assert.doesNotMatch(text.replace(notice,''),/把大肚子母鱼捞进隔离盒|将带隔网的漂浮双层亚克力繁殖盒固定|Mount a dual-chamber acrylic breeding box|Transfer pregnant female into a floating nursery/i,'retired confinement instructions hidden');
 assert.equal(await stage.locator('[data-care-execution-review-gate]').count(),0,'safe steps recordable but not clinically approved');
 await next.click();
 assert.equal(await page.locator('[data-step-state]').nth(i).getAttribute('data-step-state'),'done');
}
const warning=await page.locator('[data-care-step-warning]').innerText();
assert.match(warning,c.warning);
assert.doesNotMatch(warning,/Condition worsens suddenly|状态突然变差|少量换入等温除氯水|运输水里的污染物/,'no irrelevant warning preset');
assert.deepEqual(errs,[]);
console.log('PASS care16 actual '+c.url+' 3/3, 0 old mother-trap drawings, source warning');
}finally{await page.close();}
}
console.log('CARE16_LIVEBEARER_BILINGUAL_BROWSER=PASS 2 locales, 6/6');
}finally{await browser.close()}
