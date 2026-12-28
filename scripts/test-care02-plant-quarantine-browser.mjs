import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const base=process.env.AQUA_CARE_BROWSER_BASE_URL||'http://127.0.0.1:3000';
const cases=[
 {locale:'en',url:'/care/care_02',titles:[/Rinse in a light-colored basin and inspect leaves, stems, and roots/,/Keep new plants separate and re-inspect for hitchhikers before introduction/,/Re-inspect and rinse with clean water immediately before planting/],warning:/New snails or egg masses appear during quarantine or after planting/,generic:/Condition worsens suddenly|Photograph the same area|after 3 days/},
 {locale:'zh',url:'/zh/care/care_02',titles:[/放在浅色盆里冲洗并逐叶检查/,/单独隔离观察并反复复检夹带生物/,/入主缸前再次检查并用干净水冲洗/],warning:/隔离观察或入缸后又发现蜗牛、卵团等夹带物/,generic:/状态突然变差|拍下同一位置作为基线|3 天后比较/}
];
const browser=await chromium.launch({headless:true});
try{for(const c of cases){
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.goto(base+c.url,{waitUntil:'domcontentloaded',timeout:22000});
  assert.equal(await page.locator('img[src*="02_plant_dip_disinfection_cover.jpg"]').count(),0,'old pink chemical-dip cover must not be rendered on the Care02 route');
  const next=page.getByRole('button',{name:c.locale==='en'?'Done · Next':'完成这一步 · 下一步',exact:true});
  await next.waitFor({timeout:18000});
  for(let i=0;i<3;i++){
   const stage=page.locator('[data-care-active-step]'),body=await stage.innerText();
   assert.match(body,c.titles[i]);
   const old=stage.locator(`img[src*="02_plant_disinfection_step_${i+1}_1x1.jpg"]`);
   assert.equal(await old.count(),i===0?1:0,'only original physically aligned rinse/trim artwork can remain');
   if(i>0){
    const notice=stage.locator('[data-care02-illustration-hold]');
    assert.equal(await notice.count(),1);
    assert.match(await notice.innerText(),c.locale==='en'?/withdrawn|quarantine|re.inspection/i:/已撤下|隔离|复查/);
   }else assert.equal(await stage.locator('[data-care02-illustration-hold]').count(),0);
   assert.doesNotMatch(body,/泡浅粉色药水5分钟|清水漂洗3遍种入缸|pink medication dip for five minutes/i);
   await next.click();
   assert.equal(await page.locator('[data-step-state]').nth(i).getAttribute('data-step-state'),'done');
  }
  const warning=await page.locator('[data-care-step-warning]').innerText();
  assert.match(warning,c.warning);
  assert.match(warning,c.locale==='en'?/rinse|remove|re.inspect|quarantine/i:/复查|隔离|移除|冲洗/);
  assert.doesNotMatch(warning,c.generic);
  assert.deepEqual(errors,[]);
  console.log('PASS Care02 actual mobile '+c.locale+': 3 steps, 1 aligned art, 2 hazardous/outdated captions gated, plant-specific warning');
 }finally{await page.close()}
}console.log('CARE02_PLANT_QUARANTINE_BROWSER=PASS 2 locales 6/6 steps');}finally{await browser.close()}
