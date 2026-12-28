/** Isolate the live B-tank edit/save without the heavy first comparison page.
 * The main end-to-end test still must pass separately. */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const width=Number(process.env.AQUA_UI_VIEWPORT||390);
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--no-sandbox']});
const context=await browser.newContext({viewport:{width,height:width===390?844:900},locale:'zh-CN',reducedMotion:'reduce'});
const initial={version:1,currentAquariumId:'tank-A',aquariums:[
{id:'tank-A',name:'A fixture',fishes:[],dimensions:{length:'100',width:'45',height:'45'},waterType:'Freshwater',targetTemperature:'25'},
{id:'tank-B',name:'B fixture',fishes:[],waterType:'Freshwater',targetTemperature:'24'}],
wishlist:[],dismissedRecommendations:[],diagnosisRecords:[],compatibilityRecords:[],deceasedRecords:[],feedingRecords:[],observationRecords:[],riskReminderState:{},onboarding:{version:1,status:'completed',goal:'build_tank',viewedSpecies:true,aquariumConfigured:true,taskCardDismissed:true},updatedAt:'2026-11-20T00:00:00Z'};
await context.addInitScript(state=>{if(!localStorage.getItem('aquarium_app_state_v1'))localStorage.setItem('aquarium_app_state_v1',JSON.stringify(state));Object.defineProperty(navigator,'connection',{configurable:true,value:{saveData:true,effectiveType:'2g'}})},initial);
const page=await context.newPage();const start=Date.now();const errors=[];
page.on('pageerror',e=>errors.push(e.message));
const read=()=>page.evaluate(()=>{const s=JSON.parse(localStorage.getItem('aquarium_app_state_v1')||'{}');return {current:s.currentAquariumId,tanks:s.aquariums?.map(x=>({id:x.id,dimensions:x.dimensions,fishCount:x.fishes?.length}))}});
const back='/compatibility?source=tank-settings-return&tank=tank-B&species=sp_0017%2Csp_0436';
const url='http://127.0.0.1:3000/aquarium?tank=tank-B&returnTo='+encodeURIComponent(back)+'#settings-size';
try{
 await page.goto(url,{waitUntil:'domcontentloaded',timeout:30000});
 const d=page.getByRole('dialog').first();
 await d.waitFor({state:'visible',timeout:155000});
 console.log('B_DIRECT_EDITOR_VISIBLE',JSON.stringify({ms:Date.now()-start,tanks:await read(),url:page.url()}));
 try{await d.getByRole('button',{name:/75×40×30/}).click({timeout:90000});console.log('B_SIZE_REAL_CLICK_FINISHED',Date.now()-start)}catch(e){console.log('B_SIZE_REAL_CLICK_TIMEOUT',String(e).slice(0,400))}
 console.log('POST_SIZE',JSON.stringify({ms:Date.now()-start,values:await d.locator('input[type=number]').evaluateAll(xs=>xs.slice(0,3).map(x=>x.value)),tanks:await read()}));
 try{await d.getByRole('button',{name:/保存设置/}).click({timeout:90000,noWaitAfter:true});console.log('B_SAVE_REAL_CLICK_FINISHED',Date.now()-start)}catch(e){console.log('B_SAVE_REAL_CLICK_TIMEOUT',String(e).slice(0,400))}
 console.log('POST_SAVE_IMMEDIATE',JSON.stringify({ms:Date.now()-start,url:page.url(),tanks:await read(),errors}));
 await page.waitForTimeout(2500);
 console.log('POST_SAVE_2_5S',JSON.stringify({ms:Date.now()-start,url:page.url(),tanks:await read(),errors}));
 const s=await read();
 const a=s.tanks.find(t=>t.id==='tank-A'),b=s.tanks.find(t=>t.id==='tank-B');
 assert.deepEqual(a.dimensions,initial.aquariums[0].dimensions);
 assert.equal(a.fishCount,0);assert.equal(b.fishCount,0);
 assert.deepEqual(b.dimensions,{length:'75',width:'40',height:'30'});
 assert.match(page.url(),/\/compatibility\?source=tank-settings-return&tank=tank-B/);
 await page.reload({waitUntil:'domcontentloaded',timeout:30000});
 await page.getByRole('button',{name:/2\. 混养诊断报告/}).first().waitFor({state:'visible',timeout:150000});
 assert.equal(await page.locator('select[aria-label="选择鱼缸"]').inputValue(),'tank-B');
 const s2=await read();
 assert.deepEqual(s2.tanks.find(t=>t.id==='tank-A').dimensions,a.dimensions);
 assert.deepEqual(s2.tanks.find(t=>t.id==='tank-B').dimensions,b.dimensions);
 console.log('AQUA_B_DIRECT_EDITOR_SAVE_RETURN_REFRESH_PASS',JSON.stringify({width,elapsedMs:Date.now()-start,s2}));
}finally{await browser.close()}
