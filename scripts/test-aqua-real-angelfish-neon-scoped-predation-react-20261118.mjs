/**
 * Real local React/Chrome: angelfish + neon tetra must show reviewed
 * very-small-fish prey scope as a *caution*, not an invented hard block.
 * Uses isolated aquarium state. No Production or database writes.
 */
import assert from 'node:assert/strict';
import { preview } from 'vite';
import { chromium } from 'playwright';

const server=await preview({preview:{host:'127.0.0.1',port:4190,strictPort:true}});
const browser=await chromium.launch({headless:true,
  executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const errors=[];
const seed=width=>({
  version:1,currentAquariumId:'aqua-angel-prey-'+width,
  aquariums:[{
    id:'aqua-angel-prey-'+width,name:'本地神仙鱼红绿灯条件验证缸',
    fishes:[],waterType:'Freshwater',targetTemperature:'25',
    dimensions:{length:'100',width:'45',height:'45'},
    equipment:{filter:'桶滤',heater:true,oxygen:true,light:'普通灯'}
  }],
  wishlist:[],dismissedRecommendations:[],diagnosisRecords:[],
  compatibilityRecords:[],deceasedRecords:[],feedingRecords:[],
  observationRecords:[],riskReminderState:{},
  onboarding:{version:1,status:'completed',viewedSpecies:true,
    aquariumConfigured:true,taskCardDismissed:true},
  updatedAt:'2026-11-18T00:00:00Z'
});
try {
  for(const [width,height] of [[390,844],[1440,900]]){
    const context=await browser.newContext({viewport:{width,height},locale:'zh-CN'});
    await context.addInitScript(value=>{
      if(!localStorage.getItem('aquarium_app_state_v1'))
        localStorage.setItem('aquarium_app_state_v1',JSON.stringify(value));
      localStorage.setItem('aquaguide_locale','zh-CN');
    },seed(width));
    const page=await context.newPage();
    page.setDefaultTimeout(12000);
    page.on('pageerror',err=>errors.push(err.message));
    await page.goto('http://127.0.0.1:4190/compatibility?species=sp_0446',
      {waitUntil:'domcontentloaded',timeout:18000});
    const search=page.getByPlaceholder('搜索物种名称加入对撞测试...');
    await search.waitFor();
    await search.fill('红绿灯');
    const option=page.getByRole('button',{name:/^红绿灯\s+.*选入对撞/}).first();
    await option.waitFor();
    await option.click();
    const reportTab=page.getByRole('button',{name:/2\. 混养诊断报告/}).first();
    if(await reportTab.count())await reportTab.click();
    const disclosure=page.locator('[data-ui-block="compatibility-evidence"]:visible').first();
    await disclosure.waitFor();
    const text=await page.locator('body').innerText();
    assert.match(text,/神仙鱼.*红绿灯/u);
    assert.match(text,/谨慎混养|条件性风险/u);
    assert.match(text,/已审核资料记录该物种可取食鱼类|猎物范围仍待核验/u);
    assert.doesNotMatch(text,/确定会吃红绿灯|红绿灯必定被捕食|已证实安全/u);
    await disclosure.locator('summary').click();
    const links=await disclosure.locator('a[href^="https://"]').count();
    assert.ok(links>=2,'reviewed predation scope must keep traceable sources');
    const stocked=await page.evaluate(()=>{
      const store=JSON.parse(localStorage.getItem('aquarium_app_state_v1')||'{}');
      return store.aquariums?.[0]?.fishes?.length||0;
    });
    assert.equal(stocked,0,'reading diagnosis does not add fish');
    console.log('AQUA_REAL_ANGEL_NEON_SCOPED_PREY_UI_PASS',
      JSON.stringify({width,height,code:'predation_scope_uncertain',links,stocked}));
    await context.close();
  }
  assert.deepEqual(errors,[],'no React page errors');
} finally {
  await browser.close();
  await new Promise(resolve=>server.httpServer.close(resolve));
}
