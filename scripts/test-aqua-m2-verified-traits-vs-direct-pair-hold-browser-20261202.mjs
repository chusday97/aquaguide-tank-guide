/** Real browser: a fully reviewed trait-only screen is useful even when direct
 * paired evidence blocks an actual stocking permit. Exact user copy QA.
 * Uses isolated localStorage, no model, DB, paid calls or live fish additions.
 */
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
const base=process.env.AQUA_M2_BASE_URL||'http://127.0.0.1:3229';
const tank={id:'qa-home-pair-pending',name:'QA测试鱼缸',waterType:'Freshwater',fishes:[],
  targetTemperature:'25',ph:'6.5',dimensions:{length:'120',width:'50',height:'50'},
  equipment:{filter:'桶滤',heater:true,oxygen:true,light:'普通灯'}};
const seed={version:1,currentAquariumId:tank.id,aquariums:[tank],wishlist:[],dismissedRecommendations:[],
  diagnosisRecords:[],compatibilityRecords:[],deceasedRecords:[],feedingRecords:[],
  observationRecords:[],riskReminderState:{},updatedAt:'2026-12-02T00:00:00Z'};
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
try {
 for(const width of [390,1440]){
  const ctx=await browser.newContext({viewport:{width,height:width===390?844:900},locale:'zh-CN',reducedMotion:'reduce'});
  await ctx.addInitScript(s=>{localStorage.setItem('aquarium_app_state_v1',JSON.stringify(s));
    localStorage.setItem('aquaguide_locale','zh-CN');},seed);
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  try{
   await page.goto(base+'/compatibility?tank=qa-home-pair-pending',{waitUntil:'domcontentloaded',timeout:60000});
   const input=page.getByPlaceholder('搜索物种名称加入对撞测试...');
   await input.waitFor({state:'visible',timeout:30000});
   for(const name of ['金三角灯','喷火灯']){
    await input.fill(name);
    await page.getByRole('button',{name:/选入对撞/}).filter({hasText:name}).first().click();
   }
   const plus=page.getByRole('button',{name:'+',exact:true});
   assert.equal(await plus.count(),2);
   for(let i=0;i<7;i++){await plus.nth(0).click();await plus.nth(1).click();}
   await page.getByLabel('拟加入金三角灯的生命阶段').selectOption('adult');
   await page.getByLabel('拟加入喷火灯的生命阶段').selectOption('adult');
   if(width===390)await page.getByRole('button',{name:/查看诊断/}).last().click();
   const card=page.locator('[data-ui-block="compatibility-simple-result"]:visible');
   await card.waitFor({timeout:25000});
   const headline=await card.locator('h2').first().innerText();
   const reason=await card.locator('[data-ui-block="compatibility-plain-reason"]').innerText();
   const action=await card.locator('[data-ui-block="compatibility-plain-action"]').innerText();
   const result=await card.innerText();
   assert.equal(headline,'习性初筛相容 · 配对待核');
   assert.match(result,/没有这组鱼的独立已审直接配对依据/);
   assert.match(reason,/尚无针对该两鱼组合|直接配对/);
   assert.match(action,/Aqua 将继续核对这组鱼的直接配对依据/);
   assert.doesNotMatch(headline,/可以入缸|安全混养/);
   assert.equal(await page.locator('[data-action-id="compatibility.record-actual-stocking"]').count(),0);
   assert.equal(errors.length,0,JSON.stringify(errors));
   const storage=JSON.parse(await page.evaluate(()=>localStorage.getItem('aquarium_app_state_v1')||'{}'));
   assert.equal(storage.aquariums.find(a=>a.id===tank.id).fishes.length,0);
   console.log('AQUA_HOME_ONLY_DIRECT_PAIR_EVIDENCE_HOLD_REAL_CHROME_PASS '+JSON.stringify({
    width,selected:['sp_0468','sp_0469'],quantityEach:8,stageEach:'adult',
    headline,reviewedPreliminarySeparatedFromStockPermission:true,sourceReviewStillHold:true,
    actualStockWrites:0,reactErrors:0
   }));
  }finally{await ctx.close()}
 }
 for(const {width,names,expected} of [
  {width:390,names:['宝莲灯','熊猫鼠'],expected:/需要谨慎/},
  {width:1440,names:['迷你鹦鹉鱼','金波子'],expected:/需要谨慎/}
 ]){
  const ctx=await browser.newContext({viewport:{width,height:900},locale:'zh-CN'});
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  try{
   await page.goto(base+'/compatibility',{waitUntil:'domcontentloaded',timeout:60000});
   const input=page.getByPlaceholder('搜索物种名称加入对撞测试...');await input.waitFor();
   for(const name of names){await input.fill(name);
    await page.getByRole('button',{name:/选入对撞/}).filter({hasText:name}).first().click();}
   if(width===390)await page.getByRole('button',{name:/查看诊断/}).last().click();
   const card=page.locator('[data-ui-block="compatibility-simple-result"]:visible');await card.waitFor();
   const headline=await card.locator('h2').first().innerText();
   assert.match(headline,expected);
   assert.doesNotMatch(headline,/习性初筛相容 · 配对待核/);
   assert.equal(errors.length,0);
   console.log('AQUA_HOME_OTHER_SCIENCE_RISKS_NOT_SOFTENED_CHROME_PASS '+JSON.stringify({width,names,headline,stockingWrites:0}));
  }finally{await ctx.close()}
 }
 console.log('AQUA_HOME_DIRECT_PAIR_ONLY_CONFIDENCE_REAL_CHROME_FINAL_PASS');
}finally{await browser.close()}
