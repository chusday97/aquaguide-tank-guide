import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const base=process.env.AQUA_CARE_BROWSER_BASE_URL||'http://127.0.0.1:3000';
const cases=[
 {locale:'en',url:'/care/care_20',titles:[/Check water quality and equipment before departure/i,/Arrange feeding and a reliable caregiver for your fish/i,/Test the light schedule and emergency contact plan/i],warning:/Fish appear distressed, or essential aquarium equipment stops while you are away/i},
 {locale:'zh',url:'/zh/care/care_20',titles:[/提前按水质安排正常维护并检查设备/,/按鱼种和离家时长安排投喂及照料/,/验证照明定时、设备巡查与应急联络/],warning:/离家期间鱼只异常，或过滤、供氧等关键设备停机/}
];
const browser=await chromium.launch({headless:true});
try{for(const c of cases){
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.goto(base+c.url,{waitUntil:'networkidle',timeout:25000});
  const next=page.getByRole('button',{name:c.locale==='en'?'Done · Next':'完成这一步 · 下一步',exact:true});await next.waitFor({timeout:16000});
  for(let i=0;i<3;i++){
   const stage=page.locator('[data-care-active-step]');const body=await stage.innerText();
   assert.match(body,c.titles[i]);
   const old=stage.locator(`img[src*="20_holiday_vacation_care_step_${i+1}_1x1.jpg"]`);
   assert.equal(await old.count(),i===1?1:0,'only holiday block warning art retained, no 1/3 water change or mandatory 5-hour timer');
   const qualifier=stage.locator('[data-care20-illustration-review]');assert.equal(await qualifier.count(),1);
   assert.match(await qualifier.innerText(),i===1?(c.locale==='en'?/blocks|feeding/i:/投食块|喂食/):(c.locale==='en'?/withdrawn/i:/已撤下/));
   assert.doesNotMatch(body,/出发前2天换水三分之一|启程前48小时给鱼缸彻底大扫除|健康成鱼饿7-10天完全无性命之忧|定时开灯5小时|for 5 hours daily|fast for 7 to 10 days safely/i);
   assert.doesNotMatch(body,/把运输水里的污染物带入主缸|transport bag contamination/i,'holiday avoid rationale must not inherit new-fish transport');
   await next.click();assert.equal(await page.locator('[data-step-state]').nth(i).getAttribute('data-step-state'),'done');
  }
  const warning=await page.locator('[data-care-step-warning]').innerText();
  assert.match(warning,c.warning);
  assert.match(warning,c.locale==='en'?/feeding|caregiver|filter/i:/投喂|照料|过滤/);
  assert.doesNotMatch(warning,/Condition worsens suddenly|状态突然变差|within 24 hours|24 小时内/);
  assert.deepEqual(errors,[]);
  console.log('PASS care20 mobile '+c.locale+' 3 stages, 2 old formula illustrations held, one valid feeding-block art conditional, vacation equipment warning');
 }finally{await page.close()}
}console.log('CARE20_VACATION_BILINGUAL_BROWSER=PASS 2 locales 6/6 steps');}finally{await browser.close()}
