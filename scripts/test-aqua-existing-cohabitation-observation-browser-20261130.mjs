import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// This fixture ONLY changes browser-local preview state. No live DB, model or
// actual livestock record is mutated.
const base=process.env.AQUA_PREVIEW_URL||'http://127.0.0.1:3135';
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const errors=[];
const names=['sp_0434','sp_0436','sp_0431'];
const seed=async(page,ids=names)=>{
  await page.goto(base+'/aquarium?preview=interactive',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>{
    const raw=localStorage.getItem('aquarium_app_state_v1');
    return !!raw && JSON.parse(raw).aquariums?.length>0;
  },null,{timeout:19000});
  await page.evaluate(ids=>{
    const state=JSON.parse(localStorage.getItem('aquarium_app_state_v1'));
    state.aquariums[0].fishes=ids.map(id=>({
      id:'preview-'+id,fishId:id,quantity:6,entryDate:'2026-08-01',
    }));
    state.observationRecords=[];
    state.careEvents=[];
    state.riskOverrideRecords=[];
    localStorage.setItem('aquarium_app_state_v1',JSON.stringify(state));
  },ids);
  await page.reload({waitUntil:'domcontentloaded'});
  await page.getByRole('button',{name:'混养测算'}).first().waitFor();
};
const readState=async page=>page.evaluate(()=>JSON.parse(localStorage.getItem('aquarium_app_state_v1')));
try{
  for(const width of [1280,390]){
    const ctx=await browser.newContext({viewport:{width,height:844},locale:'zh-CN'});
    const page=await ctx.newPage();page.setDefaultTimeout(25000);
    page.on('pageerror',e=>errors.push({width,error:e.message}));
    await seed(page);
    const before=await readState(page);
    await page.getByRole('button',{name:'混养测算'}).first().click();
    if(width===390){
      await page.waitForTimeout(200);
      const viewDiagnosis=page.getByRole('button',{name:/查看诊断/});
      if(await viewDiagnosis.count())await viewDiagnosis.last().click();
    }    const observe=page.locator('[data-action-id="compatibility.observe-existing-cohabitation"]:visible');
    await observe.waitFor();
    assert.match(await page.locator('[data-ui-block="compatibility-existing-observation-entry"]').innerText(),
      /专业初判：不建议/);
    assert.equal(await page.locator('[data-ui-block="compatibility-species-basic-card"]:visible').count(),3);
    assert.equal(await page.locator('[data-ui-block="compatibility-reviewed-water-compare"] [data-condition-field="gh"]').getAttribute('data-condition-status'),'no_overlap');
    await observe.click();
    const dialog=page.getByText('已在混养 · 记录当前观察',{exact:true});await dialog.waitFor({state:'visible'});
    assert.match(await page.locator('[role="dialog"]:visible').last().innerText(),
      /暂未见异常不代表混养安全，也不会批准继续加鱼/);
    const abnormal=page.getByRole('button',{name:/呼吸明显急促/}).last();
    const normal=page.getByRole('button',{name:/暂未发现异常 · 保存观察/}).last();
    await abnormal.click();
    assert.equal(await normal.isDisabled(),true,'cannot save a no-issue report with contradictory selected symptom');
    await page.getByRole('button',{name:/没有明显异常/}).last().click();
    assert.equal(await normal.isDisabled(),false);
    await normal.click();
    await dialog.waitFor({state:'hidden'});
    await page.waitForFunction(()=>{
      const raw=localStorage.getItem('aquarium_app_state_v1');
      return raw&&JSON.parse(raw).observationRecords?.length===1&&JSON.parse(raw).careEvents?.length===1;
    },null,{timeout:16000});
    const after=await readState(page);
    assert.deepEqual(after.aquariums[0].fishes,before.aquariums[0].fishes,
      'observation must not change any actual species, quantity or entry date');
    assert.deepEqual(after.riskOverrideRecords,before.riskOverrideRecords,
      'no observation is an override of scientific compatibility');
    assert.equal(after.observationRecords.length,1);
    const note=after.observationRecords[0].note;
    for(const name of ['白云金丝×6','孔雀鱼×6','红绿灯×6'])assert.ok(note.includes(name),name);
    assert.match(note,/本次暂未发现明显异常（用户记录，非安全证明）/);
    const careEvent=after.careEvents.find(x=>x.sourceType==='observation_record');
    assert.ok(careEvent);
    assert.equal(careEvent.payload?.observationContext,'existing_cohabitation');
    assert.equal(careEvent.payload?.changesCompatibility,false);
    assert.deepEqual(careEvent.payload.stockedSnapshot.map(x=>x.fishId),names);
    assert.equal(careEvent.payload.outcome,'no_obvious_abnormality');
    await page.reload({waitUntil:'domcontentloaded'});
    const loaded=await readState(page);
    assert.equal(loaded.observationRecords.length,1,'observation must persist after refresh');
    assert.equal(loaded.careEvents.length,1,'care timeline must retain observation after refresh');
    assert.deepEqual(loaded.aquariums[0].fishes,before.aquariums[0].fishes);
    assert.deepEqual(loaded.riskOverrideRecords,[]);
    await page.getByRole('button',{name:'混养测算'}).first().click();
    if(width===390){
      await page.waitForTimeout(200);
      const viewDiagnosis=page.getByRole('button',{name:/查看诊断/});
      if(await viewDiagnosis.count())await viewDiagnosis.last().click();
    }    await page.locator('[data-action-id="compatibility.observe-existing-cohabitation"]:visible').waitFor();
    assert.match(await page.locator('[data-ui-block="compatibility-existing-observation-entry"]').innerText(),
      /专业初判：不建议/);
    assert.equal(await page.locator('[data-ui-block="compatibility-reviewed-water-compare"] [data-condition-field="gh"]').getAttribute('data-condition-status'),'no_overlap');
    console.log('AQUA_ALREADY_COHABITING_OBSERVATION_NO_RISK_DOWNGRADE_PASS',
      JSON.stringify({width,species:careEvent.payload.stockedSnapshot.map(x=>x.fishId),
        observationSaved:true,timelineReadback:true,
        originalGHConflict:'no_overlap',originalScientificRisk:'not_recommended',
        changesCompatibility:false,noStockingMutation:true}));
    await ctx.close();
  }

  {
    const context=await browser.newContext({viewport:{width:1280,height:844},locale:'zh-CN'});
    const page=await context.newPage();
    await seed(page,['sp_0434']);
    await page.goto(base+'/aquarium?tank=interactive-preview-tank&action=observe-existing',{waitUntil:'domcontentloaded'});
    await page.waitForTimeout(800);
    assert.equal(await page.getByText('已在混养 · 记录当前观察',{exact:true}).count(),0,
      'one recorded species cannot be treated as actual cohabitation');
    const state=await readState(page);
    assert.deepEqual(state.observationRecords,[]);
    assert.deepEqual(state.riskOverrideRecords,[]);
    console.log('AQUA_COHABITATION_OBSERVATION_REJECTS_SINGLE_SPECIES_PASS');
    await context.close();
  }


  {
    const context=await browser.newContext({viewport:{width:1280,height:844},locale:'zh-CN'});
    const page=await context.newPage();
    page.on('pageerror',e=>errors.push({width:1280,case:'abnormal',error:e.message}));
    await seed(page);
    const original=await readState(page);
    await page.goto(base+'/aquarium?tank=interactive-preview-tank&action=observe-existing',{waitUntil:'domcontentloaded'});
    const dialog=page.getByText('已在混养 · 记录当前观察',{exact:true});
    await dialog.waitFor({state:'visible'});
    await page.getByRole('button',{name:/呼吸明显急促/}).last().click();
    assert.equal(await page.getByRole('button',{name:/暂未发现异常 · 保存观察/}).last().isDisabled(),true);
    await page.getByRole('button',{name:/发现异常，去诊断/}).last().click();
    await page.waitForFunction(()=>{
      const raw=localStorage.getItem('aquarium_app_state_v1');
      return !!raw && JSON.parse(raw).careEvents?.length===1
        && JSON.parse(raw).observationRecords?.length===1;
    },null,{timeout:15000});
    const saved=await readState(page);
    assert.deepEqual(saved.aquariums[0].fishes,original.aquariums[0].fishes);
    assert.deepEqual(saved.riskOverrideRecords,[]);
    assert.match(saved.observationRecords[0].note,/已混养观察.*呼吸明显急促.*用户观察/);
    const event=saved.careEvents[0];
    assert.equal(event.payload?.observationContext,'existing_cohabitation');
    assert.equal(event.payload?.outcome,'abnormal_observed');
    assert.equal(event.payload?.changesCompatibility,false);
    assert.deepEqual(event.payload.stockedSnapshot.map(x=>x.fishId),names);
    console.log('AQUA_COHABITATION_ABNORMAL_TO_EXISTING_DIAGNOSIS_SAFE_SAVE_PASS');
    await context.close();
  }

  assert.deepEqual(errors,[]);
  console.log('AQUA_COHABITATION_RECORD_VS_SCIENTIFIC_RISK_E2E_PASS');
}finally{await browser.close();}
