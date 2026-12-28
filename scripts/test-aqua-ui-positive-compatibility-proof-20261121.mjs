/** Real Chrome positive-proof user task, 390px and 1440px.
 * LocalStorage is per-test isolated, source/Domain are REAL project code.
 * No mocked scientific source, database write or fish addition.
 */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const width=Number(process.env.AQUA_UI_VIEWPORT||390);
assert.ok([390,1440].includes(width));
const base=process.env.AQUA_UI_BASE||'http://127.0.0.1:3000';
const tank={id:'tank-A',name:'正向证据测试缸',fishes:[],waterType:'Freshwater',targetTemperature:'25',
 ph:'7',dimensions:{length:'100',width:'45',height:'45'},equipment:{filter:'桶滤',heater:true,oxygen:true,light:'普通灯'}};
const seed={version:1,currentAquariumId:'tank-A',aquariums:[tank],wishlist:[],
 dismissedRecommendations:[],diagnosisRecords:[],compatibilityRecords:[],
 deceasedRecords:[],feedingRecords:[],observationRecords:[],riskReminderState:{},
 onboarding:{version:1,status:'completed',goal:'browse_species',viewedSpecies:true,
 aquariumConfigured:true,taskCardDismissed:true},updatedAt:'2026-11-21T00:00:00Z'};
const browser=await chromium.launch({headless:true,
 executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--no-sandbox']});
try{
 const context=await browser.newContext({viewport:{width,height:width===390?844:900},
  locale:'zh-CN',reducedMotion:'reduce'});
 await context.addInitScript(s=>{
  Object.defineProperty(navigator,'connection',{configurable:true,value:{saveData:true,effectiveType:'2g'}});
  localStorage.setItem('aquarium_app_state_v1',JSON.stringify(s));
  localStorage.setItem('aquaguide_locale','zh-CN');
 },seed);
 const page=await context.newPage(),errors=[];
 page.on('pageerror',err=>errors.push(err.message));
 const start=Date.now();
 await page.goto(base+'/compatibility?tank=tank-A&species=sp_0017%2Csp_0431%2Csp_0443',
  {waitUntil:'domcontentloaded',timeout:40000});
 if(width===390){
  const tab=page.getByRole('button',{name:/2\. 混养诊断报告/}).first();
  await tab.waitFor({state:'visible',timeout:35000});
  await tab.click();
 }
 const verdict=page.locator('[data-ui-block="compatibility-first-verdict"]:visible');
 await verdict.waitFor({state:'visible',timeout:40000});
 const seen=await verdict.innerText();
 assert.match(seen,/资料不足/);
 assert.match(seen,/暂不入缸/);
 assert.doesNotMatch(seen,/可以混养|安全入缸/);
 const userBody=await page.locator('main[data-workspace-layout="standard"]').innerText();
 assert.match(userBody,/直接兼容证据仍不足/);
 assert.match(userBody,/不.*批准.*加入/);
 assert.ok(userBody.includes('谨慎') || userBody.includes('资料不足'));
 const stored=await page.evaluate(()=>JSON.parse(localStorage.getItem('aquarium_app_state_v1')||'{}'));
 assert.equal(stored.aquariums.find(t=>t.id==='tank-A').fishes.length,0);
 assert.deepEqual(errors,[]);
 console.log('AQUA_POSITIVE_COMPAT_REAL_CHROME_PROOF_PASS',
  JSON.stringify({width,verdict:seen,exactPairGapVisible:true,noGreen:true,noFishAdded:true,
   jsErrors:errors,elapsedMs:Date.now()-start}));
 await context.close();
}finally{await browser.close()}
