import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const base=process.env.AQUA_CARE_BROWSER_BASE_URL||'http://127.0.0.1:3000';
const cases=[
 {locale:'en',url:'/care/care_18',titles:[/Separate the fighting fish and check injuries/i,/Check species compatibility and the cause of aggression/i,/Use safe visual barriers only if coexistence is appropriate/i],warning:/Chasing or biting continues, or the injured fish has trouble breathing or swimming/i},
 {locale:'zh',url:'/zh/care/care_18',titles:[/先安全隔开打架的鱼并检查伤情/,/核对鱼种混养关系及攻击原因/,/确认可混养后再补充视线遮挡与躲避处/],warning:/追咬仍在发生，或受伤鱼呼吸、游泳异常/}
];
const browser=await chromium.launch({headless:true});
try{for(const c of cases){
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.goto(base+c.url,{waitUntil:'domcontentloaded',timeout:22000});
  const next=page.getByRole('button',{name:c.locale==='en'?'Done · Next':'完成这一步 · 下一步',exact:true});await next.waitFor({timeout:16000});
  for(let i=0;i<3;i++){
   const stage=page.locator('[data-care-active-step]');const body=await stage.innerText();
   assert.match(body,c.titles[i]);
   const old=stage.locator(`img[src*="18_fish_fighting_isolation_step_${i+1}_1x1.jpg"]`);
   assert.equal(await old.count(),i===2?1:0,'misleading nursery box/full hardscape reset art withheld; valid cave/plant barrier art retained');
   const qualifier=stage.locator('[data-care18-illustration-review]');
   assert.equal(await qualifier.count(),1);
   assert.match(await qualifier.innerText(),i<2?(c.locale==='en'?/withdrawn/i:/已撤下/):(c.locale==='en'?/compatible|suitable/i:/可混养|适合/));
   assert.doesNotMatch(body,/单独投喂优质饲料|全部挪换|彻底瓦解|2-3个|high-protein food|rearrange every piece|2 to 3 hollow ceramic tubes/i);
   await next.click();assert.equal(await page.locator('[data-step-state]').nth(i).getAttribute('data-step-state'),'done');
  }
  const warning=await page.locator('[data-care-step-warning]').innerText();
  assert.match(warning,c.warning);
  assert.match(warning,c.locale==='en'?/compatib|separat|injur/i:/混养|分开|伤口/);
  assert.doesNotMatch(warning,/Condition worsens suddenly|状态突然变差|24 hours|24 小时/);
  assert.deepEqual(errors,[]);
  console.log('PASS care18 mobile '+c.locale+' 3/3 conditional actions, 2 withdrawn originals, 1 qualified aligned illustration, safety-specific warning');
 }finally{await page.close()}
}console.log('CARE18_FIGHTING_BILINGUAL_BROWSER=PASS 2 locales 6/6 steps');}finally{await browser.close()}
