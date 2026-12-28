import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const base=process.env.AQUA_CARE_BROWSER_BASE_URL||'http://127.0.0.1:3000';
const cases=[
 {url:'/care/care_25',titles:[/If Out of Water, Return Gently/,/Secure Tank Gaps With a Ventilated/,/Reduce Stress and Recheck Breathing/],notice:/tissue-wrapped forced-current.*fixed 24-hour blackout.*withdrawn/i,warning:/breathing, balance, or wounds fail to improve/i},
 {url:'/zh/care/care_25',titles:[/区分是否跳缸，必要时轻柔送回充氧水/,/检查跳缸缝隙并安装通风盖板/,/降低惊扰并持续观察呼吸和水质/],notice:/湿纸巾包裹强水流打氧.*固定避光24小时.*撤下/,warning:/救回后呼吸、平衡或伤口持续异常/}
];
const browser=await chromium.launch({headless:true});
try{
for(const c of cases){
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true});
 const errs=[];page.on('pageerror',e=>errs.push(e.message));
 try{
  await page.goto(base+c.url,{waitUntil:'domcontentloaded',timeout:22000});
  const next=page.getByRole('button',{name:c.url.startsWith('/zh/')?'完成这一步 · 下一步':'Done · Next',exact:true});
  await next.waitFor({timeout:15000});
  for(let i=0;i<3;i++){
   const stage=page.locator('[data-care-active-step]');const txt=await stage.innerText();assert.match(txt,c.titles[i]);
   if(i!==1){assert.match(await stage.locator('[data-care25-illustration-hold]').innerText(),c.notice);
     assert.equal(await stage.locator('img[src*="25_fish_jumping_panic_step_"]').count(),0,'unsafe art must not render');
   }else{
     assert.equal(await stage.locator('[data-care25-illustration-hold]').count(),0);
     assert.equal(await stage.locator('img[src*="25_fish_jumping_panic_step_2"]').count(),1,'original valid anti-jump image remains');
   }
   const cleaned=txt.replace(await stage.locator('[data-care25-illustration-hold]').count()?await stage.locator('[data-care25-illustration-hold]').innerText():'','');
   assert.doesNotMatch(cleaned,/湿纸巾包裹扶正人工打氧|出水口大水流|静养24小时|force oxygen through gills|hyperactive neurological panic reflexes/i);
   assert.equal(await stage.locator('[data-care-execution-review-gate]').count(),0);
   await next.click();
   assert.equal(await page.locator('[data-step-state]').nth(i).getAttribute('data-step-state'),'done');
  }
  const w=await page.locator('[data-care-step-warning]').innerText();assert.match(w,c.warning);
  assert.doesNotMatch(w,/Condition worsens suddenly|状态突然变差|少量换入等温除氯水|隔离异常个体/);
  assert.deepEqual(errs,[]);
  console.log('PASS care25 actual mobile '+c.url+' 3/3, old two images off, valid second preserved');
 }finally{await page.close()}
}
console.log('CARE25_BILINGUAL_RESCUE_BROWSER=PASS 2 locales 6/6');
}finally{await browser.close()}
