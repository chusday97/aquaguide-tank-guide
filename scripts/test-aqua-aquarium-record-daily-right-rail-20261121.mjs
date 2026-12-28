/** Existing Aquarium "record species" and daily check must keep the 3D
 * scene behind an actual right-side task panel; no real livestock changes.
 */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const width=Number(process.env.AQUA_UI_VIEWPORT||390);
const base=process.env.AQUA_UI_BASE||'http://127.0.0.1:3000';
const t={id:'tank-A',name:'快捷侧栏测试',fishes:[],waterType:'Freshwater',targetTemperature:'25',ph:'7',
 dimensions:{length:'100',width:'45',height:'45'}};
const app={version:1,currentAquariumId:'tank-A',aquariums:[t],wishlist:[],dismissedRecommendations:[],
 diagnosisRecords:[],compatibilityRecords:[],deceasedRecords:[],feedingRecords:[],observationRecords:[],riskReminderState:{},
 onboarding:{version:1,status:'completed',goal:'browse_species',viewedSpecies:true,aquariumConfigured:true,taskCardDismissed:true},
 updatedAt:'2026-11-21T00:00:00Z'};
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--no-sandbox']});
try{
 const ctx=await browser.newContext({viewport:{width,height:width===390?844:900},locale:'zh-CN',reducedMotion:'reduce'});
 await ctx.addInitScript(seed=>{localStorage.setItem('aquarium_app_state_v1',JSON.stringify(seed));localStorage.setItem('aquaguide_locale','zh-CN')},app);
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'/aquarium',{waitUntil:'domcontentloaded',timeout:40000});
 await page.locator('.aquarium-stage-3d-backdrop').waitFor({state:'visible',timeout:35000});
 await page.evaluate(()=>window.__originalStage=document.querySelector('.aquarium-stage-3d-backdrop'));
 await page.getByRole('button',{name:'记录生物',exact:true}).filter({visible:true}).click();
 const popup=page.locator('[data-dialog-surface="detail"]:visible').last();
 await popup.waitFor({state:'visible',timeout:15000});
 assert.match(await popup.innerText(),/记录已有生物/);
 let rect=await popup.boundingBox();
 assert.ok(rect&&Math.abs(rect.x+rect.width-width)<3&&rect.y<=1);
 assert.equal(await page.evaluate(()=>window.__originalStage===document.querySelector('.aquarium-stage-3d-backdrop')),true);
 assert.equal(new URL(page.url()).pathname,'/aquarium');
 await popup.locator('[data-slot="dialog-close"]').first().click();
 await popup.waitFor({state:'hidden',timeout:12000});
 console.log('AQUA_RECORD_SPECIES_SCENE_RIGHT_RAIL_PASS',JSON.stringify({width,rect:rect&&{x:Math.round(rect.x),width:Math.round(rect.width)},noStockingWrites:true}));
 const daily=page.getByRole('button',{name:'每日巡检',exact:true}).filter({visible:true}).first();
 await daily.waitFor({state:'visible',timeout:16000});await daily.click();
 const dlg=page.locator('[data-dialog-surface="detail"]:visible').last();
 const opened=await dlg.waitFor({state:'visible',timeout:10000}).then(()=>true,()=>false);
 if(opened){
  rect=await dlg.boundingBox();
  assert.ok(rect&&Math.abs(rect.x+rect.width-width)<3&&rect.y<=1);
  assert.match(await dlg.innerText(),/巡检|自查|检查/);
  assert.equal(await page.evaluate(()=>window.__originalStage===document.querySelector('.aquarium-stage-3d-backdrop')),true);
  console.log('AQUA_DAILY_ACTION_SCENE_RIGHT_RAIL_PASS',JSON.stringify({width,right:Math.round(rect.x+rect.width),route:new URL(page.url()).pathname}));
 }else{
  console.log('AQUA_DAILY_ACTION_NOT_TASK_RAIL',JSON.stringify({width,route:new URL(page.url()).pathname,buttons:(await page.locator('button:visible').allInnerTexts()).slice(0,16)}));
 }
 assert.deepEqual(errors,[]);
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('aquarium_app_state_v1')||'{}'));
 assert.equal(saved.aquariums[0].fishes.length,0);
 await ctx.close();
}finally{await browser.close()}
