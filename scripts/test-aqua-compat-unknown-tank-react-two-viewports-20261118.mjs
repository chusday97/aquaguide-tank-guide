/** Real local Aqua React/Chrome (not FSNow 4173): unknown tank dimensions
 * must show one true user gap, no invented 60L or 20% safe-stock promise.
 * Both breakpoints use the same built local app, isolated localStorage fixture.
 * This is UI/read-only acceptance, never a verified production database read. */
import assert from 'node:assert/strict';
import {preview} from 'vite';
import {chromium} from 'playwright';
const server=await preview({preview:{host:'127.0.0.1',port:4187,strictPort:true}});
const browser=await chromium.launch({headless:true,
 executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const errors=[];
const seed=width=>({
 version:1,currentAquariumId:'aqua-local-compat-case-'+width,
 aquariums:[{id:'aqua-local-compat-case-'+width,
 name:'本地验收未填尺寸鱼缸',fishes:[],waterType:'Freshwater',
 targetTemperature:'25',substrate:'水草泥'}],
 wishlist:[],dismissedRecommendations:[],diagnosisRecords:[],
 compatibilityRecords:[],deceasedRecords:[],feedingRecords:[],
 observationRecords:[],riskReminderState:{},
 onboarding:{version:1,status:'completed',viewedSpecies:true,
 aquariumConfigured:true,taskCardDismissed:true},
 updatedAt:'2026-11-18T00:00:00Z'
});
try{
 const viewports=process.env.AQUA_COMPAT_ONLY_DESKTOP==='1'?[[1440,900]]:[[390,844],[1440,900]];
 for(const [width,height] of viewports){
  console.log('AQUA_COMPAT_BROWSER_STEP',width,'START');
  const context=await browser.newContext({viewport:{width,height},
   locale:'zh-CN'});
  await context.addInitScript(value=>{
   if(!localStorage.getItem('aquarium_app_state_v1'))
    localStorage.setItem('aquarium_app_state_v1',JSON.stringify(value));
   localStorage.setItem('aquaguide_locale','zh-CN');
  },seed(width));
  const page=await context.newPage();
  page.setDefaultTimeout(12000);
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto('http://127.0.0.1:4187/compatibility?species=sp_0017',
   {waitUntil:'domcontentloaded',timeout:18000});
  console.log('AQUA_COMPAT_BROWSER_STEP',width,'NAVIGATED');
  const search=page.getByPlaceholder('搜索物种名称加入对撞测试...');
  await search.waitFor();
  await search.fill('孔雀鱼');
  const option=page.getByRole('button',{name:/^孔雀鱼\s+.*选入对撞/}).first();
  await option.waitFor();
  await option.click();
  console.log('AQUA_COMPAT_BROWSER_STEP',width,'SELECTED_GUPPY');
  // Compact mobile uses tab navigation; desktop displays result directly.
  const reportTab=page.getByRole('button',{name:/2\. 混养诊断报告/}).first();
  if(await reportTab.count())await reportTab.click();
  const disclosure=page.locator('[data-ui-block="compatibility-evidence"]:visible').first();
  await disclosure.waitFor();
  console.log('AQUA_COMPAT_BROWSER_STEP',width,'REPORT_VISIBLE');
  const text=await page.locator('body').innerText();
  assert.match(text,/阿卡西短鲷.*孔雀鱼/u);
  assert.match(text,/关键资料不足，暂无法判定混养安全/u);
  assert.match(text,/当前鱼缸容量尚未完整记录/u);
  assert.match(text,/你需要补充：[\s\S]{0,40}填写实际鱼缸长、宽、高（cm）/u);
  assert.doesNotMatch(text,/先核实物种或商业品系身份/u);
  assert.doesNotMatch(text,/Aqua 负责核验：/u);
  assert.match(text,/容量待记录/u);
  assert.match(text,/负荷尚未完成可靠核验/u);
  assert.doesNotMatch(text,/当前缸长未满足/u);
  assert.doesNotMatch(text,/20%\s*\(安全充裕\)|60L 水体/u);
  assert.doesNotMatch(text,/✓\s*风险资料不完整/u);
  await disclosure.locator('summary').click();
  const sourceLinks=await disclosure.locator('a[href^="https://"]').count();
  assert.ok(sourceLinks>=2,'both reviewed species should cite actual publishers');
  const stored=await page.evaluate(()=>{
   const s=JSON.parse(localStorage.getItem('aquarium_app_state_v1')||'{}');
   return s.aquariums?.[0]?.fishes||[];
  });
  assert.equal(stored.length,0,'review selection must never stock unknown tank');
  console.log('AQUA_COMPAT_2_VIEWPORT_REAL_CHROME_UNKNOWN_TANK_PASS',
   JSON.stringify({width,height,status:'insufficient_data',
    sourceLinks,realTankVolume:'NOT_RECORDED',
    falseUndersizeShown:false,fakeBioloadShown:false,stocked:0}));
  await context.close();
 }
 assert.deepEqual(errors,[],'no React runtime errors');
}finally{
 await browser.close();
 await new Promise(resolve=>server.httpServer.close(resolve));
}
