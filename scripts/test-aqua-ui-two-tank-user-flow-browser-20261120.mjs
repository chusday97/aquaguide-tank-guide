/** Local Chrome user task. Two seeded LOCAL fish tanks only: no cloud/Production.
 * B missing dimensions -> edit -> save -> resume SAME candidate -> reload.
 * Run with AQUA_UI_VIEWPORT=390 or 1440 and an existing Vite dev URL. */
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const width=Number(process.env.AQUA_UI_VIEWPORT||390);
assert.ok([390,1440].includes(width));
const app=process.env.AQUA_UI_BASE||'http://127.0.0.1:3000';
const aquariumA={id:'tank-A',name:'测试 A 缸',fishes:[],
 dimensions:{length:'100',width:'45',height:'45'},
 waterType:'Freshwater',targetTemperature:'25'};
const aquariumB={id:'tank-B',name:'测试 B 缸：缺容量',fishes:[],
 waterType:'Freshwater',targetTemperature:'24'};
const state={version:1,currentAquariumId:'tank-A',aquariums:[aquariumA,aquariumB],
 wishlist:[],dismissedRecommendations:[],diagnosisRecords:[],
 compatibilityRecords:[],deceasedRecords:[],feedingRecords:[],
 observationRecords:[],riskReminderState:{},
 onboarding:{version:1,status:'completed',goal:'build_tank',
 viewedSpecies:true,aquariumConfigured:true,taskCardDismissed:true},
 updatedAt:'2026-11-20T00:00:00Z'};
const browser=await chromium.launch({headless:true,
 executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
 args:['--no-sandbox']});
try{
 const context=await browser.newContext({
  viewport:{width,height:width===390?844:900},locale:'zh-CN',reducedMotion:'reduce'
 });
 // A deliberately reduced-motion/low-data local run isolates route and
 // save correctness from heavy tank-scene GPU rendering.
 await context.addInitScript(seed=>{
  Object.defineProperty(navigator,'connection',{configurable:true,value:{saveData:true,effectiveType:'2g'}});
  if(!localStorage.getItem('aquarium_app_state_v1'))
   localStorage.setItem('aquarium_app_state_v1',JSON.stringify(seed));
  localStorage.setItem('aquaguide_locale','zh-CN');
 },state);
 const page=await context.newPage();
 page.setDefaultTimeout(55000);
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const start=Date.now();
 await page.goto(app+'/compatibility?tank=tank-B&species=sp_0017%2Csp_0436',
  {waitUntil:'domcontentloaded',timeout:28000});
 const reportTab=page.getByRole('button',{name:/2\. 混养诊断报告/}).first();
 if(width===390)await reportTab.waitFor({state:'visible',timeout:70000});
 else await page.locator('select[aria-label="选择鱼缸"]').waitFor({state:'visible',timeout:70000});
 assert.equal(await page.locator('select[aria-label="选择鱼缸"]').inputValue(),'tank-B');
 if(width===390)await reportTab.click();
 const cta=page.locator('[data-action-id="compatibility.complete-tank-details"]');
 await cta.waitFor({state:'visible',timeout:45000});
 assert.match(await page.locator('body').innerText(),/填写实际鱼缸长、宽、高/);
 console.log('AQUA_E2E_STEP',width,'B_INSUFFICIENT',Date.now()-start);
 await cta.click();
 await page.waitForURL(/\/aquarium\?tank=tank-B&returnTo=/,{timeout:15000});
 const edit=page.getByRole('dialog').first();
 await edit.waitFor({state:'visible',timeout:145000});
 assert.match(await edit.innerText(),/鱼缸设置/);
 assert.match(await edit.innerText(),/长 \(cm\)/);
 console.log('AQUA_E2E_STEP',width,'B_EDITOR_OPEN',Date.now()-start);
 await edit.getByRole('button',{name:/75×40×30/}).click({timeout:55000});
 console.log('AQUA_E2E_STEP',width,'SIZE_PRESET_CLICKED',Date.now()-start);
 // Genuine pointer interaction, followed by independent navigation check.
 await edit.getByRole('button',{name:'保存设置'}).click({noWaitAfter:true,timeout:55000});
 await page.waitForURL(/\/compatibility\?source=tank-settings-return&tank=tank-B/,{timeout:120000});
 if(width===390){await reportTab.waitFor({state:'visible',timeout:70000});await reportTab.click();}
 else await page.locator('[data-ui-block="compatibility-first-verdict"]:visible').waitFor({timeout:70000});
 const resultText=await page.locator('body').innerText();
 assert.match(resultText,/阿卡西短鲷/u);
 assert.match(resultText,/孔雀鱼/u);
 assert.ok(!resultText.includes('填写实际鱼缸长、宽、高'),
  'Once dimension are saved, this exact user gap must disappear');
 console.log('AQUA_E2E_STEP',width,'RETURN_SAME_COMPARISON',Date.now()-start);
 const read=async()=>page.evaluate(()=>JSON.parse(localStorage.getItem('aquarium_app_state_v1')||'{}'));
 let result=await read(); let A=result.aquariums.find(x=>x.id==='tank-A');
 let B=result.aquariums.find(x=>x.id==='tank-B');
 assert.deepEqual(A.dimensions,aquariumA.dimensions);
 assert.equal(A.fishes.length,0);
 assert.deepEqual(B.dimensions,{length:'75',width:'40',height:'30'});
 assert.equal(B.fishes.length,0,'A parameter save cannot auto-stock fish');
 await page.reload({waitUntil:'domcontentloaded',timeout:25000});
 if(width===390)await reportTab.waitFor({state:'visible',timeout:70000});
 else await page.locator('[data-ui-block="compatibility-first-verdict"]:visible').waitFor({timeout:70000});
 assert.equal(await page.locator('select[aria-label="选择鱼缸"]').inputValue(),'tank-B');
 result=await read();A=result.aquariums.find(x=>x.id==='tank-A');
 B=result.aquariums.find(x=>x.id==='tank-B');
 assert.deepEqual(A.dimensions,aquariumA.dimensions);
 assert.deepEqual(B.dimensions,{length:'75',width:'40',height:'30'});
 assert.equal(A.fishes.length,0);assert.equal(B.fishes.length,0);
 assert.deepEqual(errors,[],'no uncaught React errors');
 console.log('AQUA_TWO_TANK_REAL_BROWSER_E2E_PASS',
  JSON.stringify({width,height:width===390?844:900,
   target:'tank-B',restored:['sp_0017','sp_0436'],
   tankADimensions:A.dimensions,tankBDimensions:B.dimensions,
   stockedInA:A.fishes.length,stockedInB:B.fishes.length,
   elapsedMs:Date.now()-start}));
 await context.close();
}finally{await browser.close()}
