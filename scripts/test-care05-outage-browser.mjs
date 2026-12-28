import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const base=process.env.AQUA_CARE_BROWSER_BASE_URL||'http://127.0.0.1:3000';
const cases=[
 {url:'/care/care_05',locale:'en',titles:[/Measure the Water Temperature and Check Which Equipment Stopped/,/Insulate the Tank Externally and Restore Safe Power and Aeration First/,/After Heating Is Restored, Return Gradually to the Species Range/],warning:/Temperature keeps falling or fish breathe abnormally during a heater or power outage/i},
 {url:'/zh/care/care_05',locale:'zh',titles:[/先量水温并确认停电影响到哪些设备/,/从缸外保温，优先恢复安全供电与供氧/,/恢复加热后分阶段回到该鱼种适温范围/],warning:/断电或加热故障期间水温仍下降，或鱼呼吸异常/}
];
const browser=await chromium.launch({headless:true});
try{for(const c of cases){
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.goto(base+c.url,{waitUntil:'domcontentloaded',timeout:22000});
  assert.equal(await page.locator('img[src*="05_temperature_drop_cover.jpg"]').count(),0,'cover must not suggest handling a powered submerged heater');
  const next=page.getByRole('button',{name:c.locale==='en'?'Done · Next':'完成这一步 · 下一步',exact:true});
  await next.waitFor({timeout:16000});
  for(let i=0;i<3;i++){
   const stage=page.locator('[data-care-active-step]');
   const text=await stage.innerText();
   assert.match(text,c.titles[i]);
   const images=stage.locator(`img[src*="05_temp_drop_emergency_step_${i+1}_1x1.jpg"]`);
   assert.equal(await images.count(),i===0?0:1,'only retired warm-bottle drawing is withheld');
   const note=stage.locator('[data-care05-illustration-review]');
   assert.equal(await note.count(),1,'each older watercolor requires condition qualifier');
   assert.match(await note.innerText(),i===0?(c.locale==='en'?/withdrawn/i:/已撤下/):i===1?(c.locale==='en'?/gas exchange/i:/气体交换/):(c.locale==='en'?/thermometer/i:/温度计/));
   assert.doesNotMatch(text,/塑料瓶装温水浮水面|40°C|每2小时升温1°C|统一26°C/);
   await next.click();assert.equal(await page.locator('[data-step-state]').nth(i).getAttribute('data-step-state'),'done');
  }
  const warning=await page.locator('[data-care-step-warning]').innerText();
  assert.match(warning,c.warning);
  assert.match(warning,c.locale==='en'?/temperature|aeration|filter/i:/温度|供氧|过滤/);
  assert.doesNotMatch(warning,/Condition worsens suddenly|状态突然变差|within 24 hours|24 小时内/);
  assert.deepEqual(errors,[]);
  console.log('PASS care05 actual mobile '+c.locale+' 3 steps, bottle art off, 2 qualified original images, tailored outage warning');
 }finally{await page.close()}
}console.log('CARE05_OUTAGE_BILINGUAL_BROWSER=PASS 2 locales 6/6 steps');}finally{await browser.close()}
