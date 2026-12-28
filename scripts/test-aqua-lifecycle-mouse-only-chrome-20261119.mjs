/**
 * Real Aqua /aquarium React + LocalAquaGuideRepository stage-save and refresh.
 * Strict pointer-only regression for the desktop modal translate bug.
 * Independent isolated PostgreSQL RLS test is separate; this does not claim HTTP API integration.
 */
import assert from 'node:assert/strict';
import { preview } from 'vite';
import { chromium } from 'playwright';
const server=await preview({preview:{host:'127.0.0.1',port:4293,strictPort:true}});
const browser=await chromium.launch({headless:true,
  executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const seed=width=>({
  version:1,currentAquariumId:'staged-local-'+width,
  aquariums:[{
    id:'staged-local-'+width,name:'仅本机阶段验收鱼缸',
    fishes:[{id:'guppy-adult-'+width,fishId:'sp_0436',quantity:5,
      entryDate:'2026-01-01T00:00:00Z',batches:[{
        id:'guppy-adult-batch-'+width,quantity:5,entryDate:'2026-01-01T00:00:00Z',
        lifeStage:'adult',reproductiveState:'unknown',stateUpdatedAt:'2026-11-18T00:00:00Z'
      }]}],
    waterType:'Freshwater',targetTemperature:'25',
    dimensions:{length:'100',width:'45',height:'45'},
    equipment:{filter:'桶滤',heater:true,oxygen:true,light:'普通灯'}
  }],wishlist:[],dismissedRecommendations:[],diagnosisRecords:[],
  compatibilityRecords:[],deceasedRecords:[],feedingRecords:[],
  observationRecords:[],riskReminderState:{},
  onboarding:{version:1,status:'completed',viewedSpecies:true,
    aquariumConfigured:true,taskCardDismissed:true},
  updatedAt:'2026-11-18T00:00:00Z'
});
const currentBatches=async page => page.evaluate(()=>{
  const db=JSON.parse(localStorage.getItem('aquarium_app_state_v1')||'{}');
  return (db.aquariums||[]).find(x=>x.id===db.currentAquariumId)
    ?.fishes?.filter(x=>x.fishId==='sp_0436').flatMap(x=>x.batches||[])||[];
});
const errors=[];
try{
  for(const [width,height] of [[390,844],[1440,900]]){
    const ctx=await browser.newContext({viewport:{width,height},locale:'zh-CN'});
    await ctx.addInitScript(value=>{
      if(!localStorage.getItem('aquarium_app_state_v1'))
        localStorage.setItem('aquarium_app_state_v1',JSON.stringify(value));
      localStorage.setItem('aquaguide_locale','zh-CN');
    },seed(width));
    const page=await ctx.newPage();page.setDefaultTimeout(17000);
    page.on('pageerror',err=>errors.push(err.message));
    await page.goto('http://127.0.0.1:4293/aquarium',
      {waitUntil:'domcontentloaded',timeout:27000});
    const open=page.locator('button[title="记录生物入缸"]').first();
    await open.waitFor({state:'visible',timeout:30000});
    const readStages=async()=> (await currentBatches(page)).map(b=>b.lifeStage);
    assert.deepEqual(await readStages(),['adult']);
    for(const stage of ['fry','subadult']){
      await open.click();
      const dialog=page.getByRole('dialog',{name:/记录已有生物/}).first();
      await dialog.waitFor({state:'visible'});
      const search=dialog.getByPlaceholder('搜索鱼、虾、螺或学名');
      await search.fill('孔雀鱼');
      await page.waitForTimeout(450);
      console.log('STAGE_SEARCH_DIAGNOSTIC',width,stage,JSON.stringify({
        search:await search.inputValue(),
        options:(await dialog.locator('button').allTextContents()).filter(x=>x.includes('孔雀鱼')).slice(0,16),
        inputCount:await dialog.locator('input').count(),
        body:(await dialog.innerText()).slice(-1000),
      }));
      const fishOption=dialog.getByRole('button',{name:/孔雀鱼\s+Poecilia reticulata/u}).first();
      const popup=await dialog.evaluate(el=>{
        const rect=el.getBoundingClientRect(),sty=getComputedStyle(el);
        return {top:rect.top,bottom:rect.bottom,left:rect.left,right:rect.right,
          translate:sty.translate,transform:sty.transform,
          overflowY:sty.overflowY,viewport:[innerWidth,innerHeight]};});
      if(width>=1000){
        assert.ok(popup.top>=-2&&popup.bottom<=height+2,
          'desktop dialog MUST be fully on screen: '+JSON.stringify(popup));
        assert.ok(popup.left>=0&&popup.right<=width+2,
          'desktop dialog MUST remain horizontally accessible: '+JSON.stringify(popup));
      }
      await fishOption.scrollIntoViewIfNeeded();
      const box=await fishOption.boundingBox();
      assert.ok(box && box.y>=-2 && box.y+box.height<=height+2,
        'fish option must be fully inside viewport: '+JSON.stringify({box,popup}));
      const target={x:box.x+box.width/2,y:box.y+box.height/2};
      const hit=await fishOption.evaluate((el,pt)=>{
        const node=document.elementFromPoint(pt.x,pt.y);
        return {hit:node===el||el.contains(node),tag:node?.tagName};
      },target);
      assert.ok(hit.hit,'center of fish option must accept REAL mouse hit: '+JSON.stringify({hit,target,popup}));
      await page.mouse.click(target.x,target.y);
      console.log('AQUA_CHROME_NATIVE_MOUSE_FISH_SELECT',JSON.stringify({
        width,stage,dialog:popup,optionCenter:target,elementHit:true,keyboardUsed:false
      }));
      const select=dialog.getByRole('combobox',{name:'记录孔雀鱼的生命阶段'});
      await select.waitFor();
      assert.equal(await select.inputValue(),'unknown');
      await select.selectOption(stage);
      const save=dialog.getByRole('button',{name:/保存记录/});
      await save.scrollIntoViewIfNeeded();
      const saveBox=await save.boundingBox();
      assert.ok(saveBox,'save button visible');
      await page.mouse.click(saveBox.x+saveBox.width/2,saveBox.y+saveBox.height/2);
      const wanted=stage==='fry'?'鱼苗':'亚成体';
      await dialog.getByText('已记录生命阶段：'+wanted).waitFor({state:'visible',timeout:25000});
      const records=await currentBatches(page);
      assert.equal(records.find(x=>x.lifeStage===stage)?.quantity,1,stage+' recorded as explicit batch');
      assert.equal(records.find(x=>x.id==='guppy-adult-batch-'+width)?.lifeStage,'adult',
        'existing adult data unchanged');
      await page.reload({waitUntil:'domcontentloaded'});
      await open.waitFor({state:'visible',timeout:30000});
      assert.ok((await readStages()).includes(stage),'recorded stage must survive refresh');
    }
    const final=await currentBatches(page);
    assert.equal(final.length,3,'adult/fry/subadult in the same real local aquarium');
    assert.deepEqual(final.map(x=>x.lifeStage).sort(),['adult','fry','subadult']);
    console.log('AQUA_REAL_AQUARIUM_STAGE_LOCAL_REPO_REFRESH_PASS',JSON.stringify({
      width,height,stages:final.map(x=>x.lifeStage),oldAdultPreserved:true,dbTarget:'local-only',
      productionWrites:0
    }));
    await ctx.close();
  }
  assert.deepEqual(errors,[],'no browser runtime errors');
}finally{
  await browser.close();
  await new Promise(resolve=>server.httpServer.close(resolve));
}
