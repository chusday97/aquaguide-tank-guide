import assert from 'node:assert/strict';
import { chromium } from 'playwright';


const focus=JSON.parse((await import('node:fs')).readFileSync(
 'evaluation/product/aqua-m2-focus60-review-scope-20261129.json','utf8'));
assert.equal(focus.scope.activeM2Species,60);
assert.equal(focus.scope.pausedNewM2Species,248);
for(const id of ['sp_0443','sp_0436','sp_0432','sp_0470']) {
  assert.ok(focus.prioritySpecies.some(s=>s.speciesId===id),'REAL_BROWSER_CASE_OUTSIDE_FOCUS_60:'+id);
}
assert.ok(!focus.prioritySpecies.some(s=>s.speciesId==='sp_0021'),
  'DEFERRED_248_TEST_CANNOT_RUN_AS_ACTIVE_60');

const browser=await chromium.launch({headless:true,
 executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const origin=process.env.COMPATIBILITY_PREVIEW_URL || 'http://127.0.0.1:4173';
const errors=[];
const seed={
 version:1,currentAquariumId:'compatibility-local-isolated-20261117',
 aquariums:[{
  id:'compatibility-local-isolated-20261117',name:'只用于本地验收的鱼缸',
  fishes:[{id:'existing-panda',fishId:'sp_0443',quantity:6,
   entryDate:'2026-09-01',batches:[{id:'batch-panda',quantity:6,
   entryDate:'2026-09-01',lifeStage:'adult',reproductiveState:'normal'}]}],
  dimensions:{length:'100',width:'45',height:'45'},waterType:'Freshwater',
  targetTemperature:'25',substrate:'水草泥',plants:[],hardscape:[],
  equipment:{filter:'桶滤',heater:true,oxygen:true,light:'普通灯'}
 }],
 wishlist:[],dismissedRecommendations:[],diagnosisRecords:[],
 compatibilityRecords:[],deceasedRecords:[],feedingRecords:[],
 observationRecords:[],riskReminderState:{},
 onboarding:{version:1,status:'completed',viewedSpecies:true,
  aquariumConfigured:true,taskCardDismissed:true},
 updatedAt:'2026-11-17T00:00:00Z'
};
const create=async(width,height)=>{
 const context=await browser.newContext({viewport:{width,height},locale:'zh-CN'});
 await context.addInitScript(value=>{
  // IMPORTANT: seed only once. Re-seeding on reload would fake persistence.
  if(!localStorage.getItem('aquarium_app_state_v1'))
   localStorage.setItem('aquarium_app_state_v1',JSON.stringify(value));
  localStorage.setItem('aquaguide_locale','zh-CN');
 },seed);
 const page=await context.newPage();
 page.setDefaultTimeout(30000);
 page.on('pageerror',e=>errors.push(e.message));
 return{context,page};
};
const stored=async page=>page.evaluate(()=>{
 const s=JSON.parse(localStorage.getItem('aquarium_app_state_v1')||'{}');
 return s.aquariums?.find(t=>t.id==='compatibility-local-isolated-20261117')?.fishes??[];
});
const evidence=async page=>{
 const disclosure=page.locator('[data-ui-block="compatibility-evidence"]:visible').first();
 await disclosure.waitFor();
 await disclosure.locator('summary').click();
 const sources=await disclosure.locator('a[href^="https://"]').count();
 assert.ok(sources>=1,'a source-backed combination must expose publisher citations');
 return sources;
};
try{
 const{context,page}=await create(1280,900);
 await page.goto(origin+'/compatibility',{waitUntil:'domcontentloaded'});
 const input=page.getByPlaceholder('搜索物种名称加入对撞测试...');
 await input.waitFor();
 await page.getByText('熊猫鼠',{exact:true}).first().waitFor();
 await input.fill('孔雀鱼');
 const option=page.getByRole('button',{name:/^孔雀鱼\s+.*选入对撞/}).first();
 await option.waitFor();
 await option.click();
 const row=page.locator('button[aria-label="移除孔雀鱼"]').locator('xpath=..');
 const plus=row.locator('button').filter({hasText:/^\+$/}).first();
 await plus.waitFor();
 for(let i=0;i<4;i++)await plus.click();
 await page.getByText('🟠 资料不足 · 暂不入缸').first().waitFor({timeout:20000});
 const sourceCountTwo=await evidence(page);
 const afterChoice=await stored(page);
 assert.equal(afterChoice.some(s=>s.fishId==='sp_0436'),false,
  'previewing guppies must not silently add them to the tank');
 // The current M2 direct-pair evidence gate disallows a green stocking result.
 const bodyTwo=await page.locator('body').innerText();
 assert.match(bodyTwo,/缺少已审核的直接兼容证据/);
 assert.match(bodyTwo,/针对本次 2 种物种：熊猫鼠、孔雀鱼/);
 await page.getByRole('button',{name:/加入心仪种草单/}).first().click();
 await page.waitForFunction(()=>{
  const state=JSON.parse(localStorage.getItem('aquarium_app_state_v1')||'{}');
  return state.wishlist?.includes('sp_0436');
 },null,{timeout:15000});
 assert.equal((await stored(page)).some(s=>s.fishId==='sp_0436'),false);

 // A third selected fish must affect the overall assessment and cited sources.
 await input.fill('宝莲灯');
 await page.getByRole('button',{name:/^宝莲灯\s+.*选入对撞/}).first().click();
 await page.getByText('🟠 资料不足 · 暂不入缸').first().waitFor({timeout:15000});
 const sourceCountThree=await page.locator('[data-ui-block="compatibility-evidence"] a[href^="https://"]').count();
 assert.ok(sourceCountThree>sourceCountTwo,'three fish must expose sources for the added fish');
 const bodyThree=await page.locator('body').innerText();
 assert.match(bodyThree,/针对本次 3 种物种：熊猫鼠、孔雀鱼、宝莲灯/);
 assert.match(bodyThree,/pH 区间差异较大/);
 assert.equal((await stored(page)).some(s=>s.fishId==='sp_0432'),false);

 await page.getByRole('button',{name:/加入心仪种草单/}).first().click();
 await page.waitForFunction(()=>{
  const state=JSON.parse(localStorage.getItem('aquarium_app_state_v1')||'{}');
  return state.wishlist?.includes('sp_0436')&&state.wishlist?.includes('sp_0432');
 },null,{timeout:15000});
 const savedBeforeReload=await page.evaluate(()=>{
  const state=JSON.parse(localStorage.getItem('aquarium_app_state_v1')||'{}');
  return {wishlist:state.wishlist,fish:state.aquariums?.[0]?.fishes?.map(x=>x.fishId)};
 });
 await page.reload({waitUntil:'domcontentloaded'});
 await page.getByPlaceholder('搜索物种名称加入对撞测试...').waitFor({timeout:35000});
 const savedAfterReload=await page.evaluate(()=>{
  const state=JSON.parse(localStorage.getItem('aquarium_app_state_v1')||'{}');
  return {wishlist:state.wishlist,fish:state.aquariums?.[0]?.fishes?.map(x=>x.fishId)};
 });
 assert.deepEqual(savedAfterReload,savedBeforeReload,'reload must preserve real persisted wishlist and tank');
 assert.deepEqual(savedAfterReload.fish,['sp_0443'],'not approved means never stocked');
 console.log('AQUA_M2_FOCUS60_DESKTOP_TWO_THREE_REAL_BROWSER_PASS',JSON.stringify({
  sourcesTwo:sourceCountTwo,sourcesThree:sourceCountThree,
  savedWishlist:savedAfterReload.wishlist,tankUnchanged:true,persistedOnReload:true,notProduction:true
 }));
 await context.close();
 const mobile=await create(390,844);
 await mobile.page.goto(origin+'/compatibility',{waitUntil:'domcontentloaded'});
 const mobileInput=mobile.page.getByPlaceholder('搜索物种名称加入对撞测试...');
 await mobileInput.waitFor({timeout:40000});
 await mobileInput.fill('黑莲灯');
 await mobile.page.getByRole('button',{name:/^黑莲灯\s+.*选入对撞/}).first().click();
 await mobile.page.getByRole('button',{name:/2\. 混养诊断报告/}).first().click();
 await mobile.page.getByText('🟠 资料不足 · 暂不入缸').first().waitFor({timeout:20000});
 const visibleSource=mobile.page.locator('[data-ui-block="compatibility-evidence"]:visible').first();
 await visibleSource.waitFor();
 const text=await mobile.page.locator('body').innerText();
 assert.match(text,/资料不足|身份|关键资料|尚未核验|暂无直接配对证据/);
 assert.doesNotMatch(text,/确保安全混养|造景可破|致命捕食 \(不可逆\)/);
 const before=await stored(mobile.page);
 await mobile.page.getByRole('button',{name:/加入心仪种草单/}).first().click();
 await mobile.page.waitForFunction(()=>{
  const state=JSON.parse(localStorage.getItem('aquarium_app_state_v1')||'{}');
  return state.wishlist?.includes('sp_0470');
 },null,{timeout:15000});
 const after=await stored(mobile.page);
 assert.equal(after.some(f=>f.fishId==='sp_0470'),false,
  'identity unresolved may never be silently written into aquarium');
 assert.deepEqual(after,before,'wishlist action cannot mutate actual tank');
 await mobile.page.reload({waitUntil:'domcontentloaded'});
 // On mobile reload, the choose-species accordion may be collapsed; its input is hidden.
 // Wait for the real hydrated report navigation, then inspect persisted local state.
 await mobile.page.getByRole('button',{name:/2\. 混养诊断报告/}).first().waitFor({timeout:40000});
 const mobileSaved=await mobile.page.evaluate(()=>{
  const state=JSON.parse(localStorage.getItem('aquarium_app_state_v1')||'{}');
  return state.wishlist?.includes('sp_0470')&&!state.aquariums?.[0]?.fishes?.some(f=>f.fishId==='sp_0470');
 });
 assert.equal(mobileSaved,true,'pending science/identity must remain a candidate after refresh, never a stocked fish');
 console.log('AQUA_M2_FOCUS60_MOBILE_PENDING_SCIENCE_REFRESH_PASS',JSON.stringify({
  width:390,category:'insufficient_data',identity:'sp_0470',
  inTank:false,savedToWishlist:true,persistedOnReload:true,readonlySourceDisclosure:true
 })); await mobile.context.close();
 assert.deepEqual(errors,[],'React must not emit JS runtime errors');
}finally{
 await browser.close();
}