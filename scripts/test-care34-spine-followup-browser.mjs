import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const base=process.env.AQUA_CARE_BROWSER_BASE_URL||'http://127.0.0.1:3000';
const cases=[
 {locale:'en',url:'/care/care_34',titles:[/Record Body Changes and Observe Tank Equipment/i,/Review Feed and Growth History/i,/Offer a Calm Feeding Area Without Reducing Filtration/i],sign:/Spinal curvature worsens, or swimming, breathing or feeding becomes difficult/i},
 {locale:'zh',url:'/zh/care/care_34',titles:[/记录体态变化并观察设备状态/,/核对饮食与生长记录/,/按需设置缓流觅食区并保持供氧/],sign:/体态弯曲加重，或游动、呼吸、摄食出现困难/}
];
const browser=await chromium.launch({headless:true});
try{for(const c of cases){
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.goto(base+c.url,{waitUntil:'networkidle',timeout:25000});
  const next=page.getByRole('button',{name:c.locale==='en'?'Done · Next':'完成这一步 · 下一步',exact:true});await next.waitFor({timeout:16000});
  for(let i=0;i<3;i++){
   const stage=page.locator('[data-care-active-step]');const body=await stage.innerText();assert.match(body,c.titles[i]);
   assert.equal(await stage.locator('img[src*="34_spine_deformity_scoliosis_step_"]').count(),0,'all three obsolete/misaligned originals withheld from live page');
   const qualifier=stage.locator('[data-care34-unsafe-procedure-hold]');assert.equal(await qualifier.count(),1);
   assert.match(await qualifier.innerText(),i===2?(c.locale==='en'?/flow|aeration/i:/水流|供氧/):(c.locale==='en'?/withdrawn/i:/撤下/));
   assert.doesNotMatch(body,/电笔|骨粉|Turn down flow nozzles|调小过滤出水口造浪力度|add vitamin C|treat the deformity/i);
   await next.click();assert.equal(await page.locator('[data-step-state]').nth(i).getAttribute('data-step-state'),'done');
  }
  const warning=await page.locator('[data-care-step-warning]').innerText();
  assert.match(warning,c.sign);
  assert.match(warning,c.locale==='en'?/species|veterinarian|water quality/i:/鱼种|兽医|水质/);
  assert.doesNotMatch(warning,/Condition worsens suddenly|状态突然变差|持续死亡|deaths continue|24 hours/i);
  assert.deepEqual(errors,[]);
  console.log('PASS care34 mobile '+c.locale+' 3/3, retired 3 original watercolor instructions, symptom-specific clinical escalation and preserved filter/air');
 }finally{await page.close()}
}console.log('CARE34_SPINE_FOLLOWUP_BILINGUAL_BROWSER=PASS 2 locales 6/6');}finally{await browser.close()}
