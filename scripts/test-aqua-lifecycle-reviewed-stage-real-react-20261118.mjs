/**
 * Actual local React Chrome: stored adult guppy + explicitly selected fry must
 * produce reviewed conspecific stage risk. Unknown/adult stage never invented.
 * Stage selector intentionally does not write persisted AquariumSpeciesBatch.
 */
import assert from 'node:assert/strict';
import { preview } from 'vite';
import { chromium } from 'playwright';

const server=await preview({preview:{host:'127.0.0.1',port:4192,strictPort:true}});
const browser=await chromium.launch({headless:true,
  executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const errors=[];
const makeTank=(width,stage)=>({
  version:1,currentAquariumId:'lifecycle-'+stage+'-'+width,
  aquariums:[{
    id:'lifecycle-'+stage+'-'+width,name:'生命周期已记录测试鱼缸',
    fishes:[{id:'resident-guppy-'+width,fishId:'sp_0436',quantity:5,
      entryDate:'2026-01-01T00:00:00.000Z',
      batches:[{id:'documented-guppy-batch',quantity:5,entryDate:'2026-01-01T00:00:00.000Z',
        lifeStage:stage,reproductiveState:'normal',stateUpdatedAt:'2026-11-18T00:00:00Z'}]}],
    waterType:'Freshwater',targetTemperature:'25',
    dimensions:{length:'100',width:'45',height:'45'},
    equipment:{filter:'桶滤',heater:true,oxygen:true,light:'普通灯'}
  }],
  wishlist:[],dismissedRecommendations:[],diagnosisRecords:[],
  compatibilityRecords:[],deceasedRecords:[],feedingRecords:[],
  observationRecords:[],riskReminderState:{},
  onboarding:{version:1,status:'completed',viewedSpecies:true,aquariumConfigured:true,taskCardDismissed:true},
  updatedAt:'2026-11-18T00:00:00Z'
});
const goToSelection=async(page,width)=>{
  if(width<1000){
    const tab=page.getByRole('button',{name:/1\. 挑选待测物种/}).first();
    if(await tab.count())await tab.click();
  }
};
const goToReport=async(page,width)=>{
  if(width<1000){
    const tab=page.getByRole('button',{name:/2\. 混养诊断报告/}).first();
    await tab.click();
  }
};
const getPersistedBatchStage=page=>page.evaluate(()=>{
  const data=JSON.parse(localStorage.getItem('aquarium_app_state_v1')||'{}');
  return data.aquariums?.[0]?.fishes?.[0]?.batches?.[0]?.lifeStage;
});
try {
  for(const width of [390,1440]){
    for(const savedStage of ['adult','unknown']){
      const ctx=await browser.newContext({viewport:{width,height:width<1000?844:900},locale:'zh-CN'});
      await ctx.addInitScript(value=>{
        if(!localStorage.getItem('aquarium_app_state_v1'))
          localStorage.setItem('aquarium_app_state_v1',JSON.stringify(value));
        localStorage.setItem('aquaguide_locale','zh-CN');
      },makeTank(width,savedStage));
      const page=await ctx.newPage();
      page.setDefaultTimeout(15000);
      page.on('pageerror',err=>errors.push(err.message));
      await page.goto('http://127.0.0.1:4192/compatibility?species=sp_0436',
        {waitUntil:'domcontentloaded',timeout:22000});
      await goToSelection(page,width);
      const select=page.getByRole('combobox',{name:'拟加入孔雀鱼的生命阶段'});
      await select.waitFor();
      assert.equal(await select.inputValue(),'unknown','do not invent candidate stage');
      assert.equal(await getPersistedBatchStage(page),savedStage);
      if(savedStage==='adult'){
        assert.match(await page.locator('[data-ui-block="compatibility-life-stage"]').innerText(),/鱼缸实际记录：成体 ×5/);
      }else {
        assert.match(await page.locator('[data-ui-block="compatibility-life-stage"]').innerText(),/阶段未记录/);
      }
      await select.selectOption('fry');
      await goToReport(page,width);
      let report=await page.locator('body').innerText();
      if(savedStage==='adult'){
        assert.match(report,/同种成鱼与鱼苗存在吞食风险|孔雀鱼成体捕食同种幼体/u);
        assert.match(report,/不推荐混养|存在阻断风险/u);
        const evidence=page.locator('[data-ui-block="compatibility-evidence"]:visible').first();
        await evidence.waitFor();
        await evidence.locator('summary').click();
        const links=await evidence.locator('a[href^="https://"]').count();
        assert.ok(links>=2,'reviewed guppy stage risk should keep both independent sources');
      } else {
        assert.doesNotMatch(report,/同种成鱼与鱼苗存在吞食风险|孔雀鱼成体捕食同种幼体/u);
        assert.doesNotMatch(report,/已证实本缸原有成鱼/u);
        assert.match(report,/资料不足|阶段尚未记录|阶段未记录/u,
          'unknown saved stage must ask for recorded stage, never present a green permission');
      }
      await goToSelection(page,width);
      await select.selectOption('adult');
      await goToReport(page,width);
      report=await page.locator('body').innerText();
      assert.doesNotMatch(report,/同种成鱼与鱼苗存在吞食风险|孔雀鱼成体捕食同种幼体/u,
        'adult candidate must not inherit fry risk');
      await goToSelection(page,width);
      await select.selectOption('unknown');
      await goToReport(page,width);
      report=await page.locator('body').innerText();
      assert.doesNotMatch(report,/同种成鱼与鱼苗存在吞食风险|孔雀鱼成体捕食同种幼体/u,
        'unknown candidate stage must not invent fry');
      assert.equal(await getPersistedBatchStage(page),savedStage,
        'planned stage selector must not mutate stored fish stage');
      await page.reload({waitUntil:'domcontentloaded'});
      await goToSelection(page,width);
      const again=page.getByRole('combobox',{name:'拟加入孔雀鱼的生命阶段'});
      await again.waitFor();
      assert.equal(await again.inputValue(),'unknown','page refresh resets unrecorded plan stage');
      assert.equal(await getPersistedBatchStage(page),savedStage,'saved tank stage must survive refresh');
      if(savedStage==='adult'){
        await again.selectOption('fry');
        await goToReport(page,width);
        assert.match(await page.locator('body').innerText(),/孔雀鱼成体捕食同种幼体/u,
          'reviewed stage rule must be reusable after refresh');
      }
      console.log('AQUA_LIFECYCLE_REAL_UI',JSON.stringify({
        width,savedStage,knownAdultFryBlocked:savedStage==='adult',adultAndUnknownNeverInvented:true,
        persistedStageRecovered:true,productionWrites:0
      }));
      await ctx.close();
    }
  }
  assert.deepEqual(errors,[],'no React runtime errors');
} finally {
  await browser.close();
  await new Promise(resolve=>server.httpServer.close(resolve));
}
