import assert from 'node:assert/strict';
import {chromium} from 'playwright';

// care_34: safe text is canonical; retired two images remain hidden pending
// true original-series art. Completion means observation, not veterinary review.
const base=process.env.AQUA_CARE_BROWSER_BASE_URL||'http://127.0.0.1:3000';
const cases=[
 {url:'/care/care_34',titles:[/Record Body Changes and Observe Tank Equipment/,/Review Feed and Growth History/,/Offer a Calm Feeding Area Without Reducing Filtration/],
   caution:/earlier voltage-probing and supplement illustrations.*withdrawn/i},
 {url:'/zh/care/care_34',titles:[/记录体态变化并观察设备状态/,/核对饮食与生长记录/,/按需设置缓流觅食区并保持供氧/],
   caution:/旧版.*检测.*补充剂.*配图.*撤下/}
];
const browser=await chromium.launch({headless:true});
try{
 for(const c of cases){
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  try{
   await page.goto(base+c.url,{waitUntil:'domcontentloaded',timeout:20000});
   const next=page.getByRole('button',{name:c.url.startsWith('/zh/')?'完成这一步 · 下一步':'Done · Next',exact:true});
   await next.waitFor({timeout:15500});
   for(let i=0;i<3;i++){
    const stage=page.locator('[data-care-active-step]');
    const text=await stage.innerText();
    assert.match(text,c.titles[i],c.url+' current canonical step '+(i+1));
    assert.equal(await stage.locator('img[src*="34_spine_deformity_scoliosis_step_"]').count(),0,'all original mismatched images must remain archived and out of the active guide');
    const hold=await stage.locator('[data-care34-unsafe-procedure-hold]').innerText();
    assert.match(hold,i<2?c.caution:(c.url.startsWith('/zh/')?/旧版水流图.*已撤下/:/original flow illustration.*withdrawn/i));
    assert.doesNotMatch(text,/用感应电笔逐一排查|用.*万用表.*水下|Fortify regular feed with water-soluble|漏电肌肉痉挛后骨骼变形/i,'old unsafe treatment text may not leak');
    assert.equal(await stage.locator('[data-care-execution-review-gate]').count(),0,'new actions are observation, not risky prescription');
    // The three source actions precede a fourth observation/recheck stage.
    await next.click();
    assert.equal(await page.locator('[data-step-state]').nth(i).getAttribute('data-step-state'),'done',
      'safe observation completion recorded, no invented medical review');
   }
   assert.deepEqual(errors,[]);
   console.log('PASS care34 source-led triage '+c.url+' (3/3; old images held)');
  }finally{await page.close()}
 }
 console.log('CARE34_SAFE_TRIAGE_BROWSER=PASS: 2 locales, 6 steps, retired art 0');
}finally{await browser.close()}

