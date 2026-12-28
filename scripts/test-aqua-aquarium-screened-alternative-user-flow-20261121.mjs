/** A real user can see reasons and trial a professionally-screened substitute
 * without the UI granting compatibility or modifying aquarium livestock.
 */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const width=Number(process.env.AQUA_UI_VIEWPORT||390);
assert.ok([390,1440].includes(width));
const base=process.env.AQUA_UI_BASE||'http://127.0.0.1:3000';
const tank={id:'tank-A',name:'替代候选安全验收缸',fishes:[],waterType:'Freshwater',
 targetTemperature:'25',ph:'7',dimensions:{length:'160',width:'50',height:'50'},
 equipment:{filter:'桶滤',heater:true,oxygen:true,light:'普通灯'}};
const seed={version:1,currentAquariumId:'tank-A',aquariums:[tank],wishlist:[],dismissedRecommendations:[],
 diagnosisRecords:[],compatibilityRecords:[],deceasedRecords:[],feedingRecords:[],observationRecords:[],riskReminderState:{},
 onboarding:{version:1,status:'completed',goal:'browse_species',viewedSpecies:true,aquariumConfigured:true,taskCardDismissed:true},updatedAt:'2026-11-21T00:00:00Z'};
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--no-sandbox']});
try{
 const ctx=await browser.newContext({viewport:{width,height:width===390?844:900},locale:'zh-CN',reducedMotion:'reduce'});
 await ctx.addInitScript(x=>{
  localStorage.setItem('aquarium_app_state_v1',JSON.stringify(x));
  localStorage.setItem('aquaguide_locale','zh-CN');
  sessionStorage.setItem('aquaguide_compatibility_selection',JSON.stringify(['sp_0017','sp_0431']))
 },seed);
 const page=await ctx.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'/aquarium',{waitUntil:'domcontentloaded',timeout:35000});
 await page.getByRole('button',{name:'混养测算',exact:true}).filter({visible:true}).first().waitFor({timeout:30000});
 await page.getByRole('button',{name:'混养测算',exact:true}).filter({visible:true}).first().click();
 const panel=page.getByRole('dialog',{name:'混养测算侧栏'});
 await panel.waitFor({state:'visible',timeout:15000});
 if(width===390){
  const tab=panel.getByRole('button',{name:/2\. 混养诊断报告/}).first();
  await tab.waitFor({state:'visible',timeout:16000});await tab.click();
 }
 const module=panel.locator('[data-ui-block="compatibility-evidence-guided-alternatives"]');
 await module.waitFor({state:'visible',timeout:24000});
 const txt=await module.innerText();
 console.log('SCREEN_ALT_AUDIT',JSON.stringify({width,selection:await page.evaluate(()=>sessionStorage.getItem('aquaguide_compatibility_selection')),text:txt.slice(0,1200)}));
 assert.match(txt,/风险|缺口|原因/);
 assert.match(txt,/核验/);
 assert.doesNotMatch(txt,/确认可以混养|已批准入缸|已验证可以混养/);
 const screened=module.locator('[data-action-id="compatibility.try-screened-alternative"]');
 const candidateCount=await screened.count();
 assert(candidateCount>0,'160cm tank with unrecorded pH must still show evidence-screened exploratory alternatives');
 assert.match(txt,/未记录.*pH/);
 if(candidateCount>0){
  assert.match(await screened.first().innerText(),/待核验/);
  const label=await screened.first().innerText();
  await screened.first().click();
  await page.waitForFunction(()=>JSON.parse(sessionStorage.getItem('aquaguide_compatibility_selection')||'[]')?.length===2,null,{timeout:20000});
  const review=await panel.locator('[data-ui-block="compatibility-first-verdict"]').innerText();
  assert.match(review,/资料不足|谨慎/);
  assert.doesNotMatch(review,/已确认可以混养|可以直接入缸/);
  console.log('SCREENER_CLICK',JSON.stringify({width,label,review:review.slice(0,100)}));
 }else{
  const fallback=module.locator('[data-ui-block="compatibility-no-verified-alternative"]');
  await fallback.waitFor({state:'visible',timeout:8000});
  assert.match(await fallback.innerText(),/单养或分缸方案/);
 }
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('aquarium_app_state_v1')||'{}'));
 assert.equal(saved.aquariums[0].fishes.length,0);
 assert.equal(new URL(page.url()).pathname,'/aquarium');
 assert.deepEqual(errors,[]);
 console.log('AQUA_PROACTIVE_UNVERIFIED_ALTERNATIVE_REAL_CHROME_PASS',JSON.stringify({
  width,original:'sp_0017+sp_0431',candidateCount,
  trialRecalculated:candidateCount>0,conservativeFallback:!candidateCount,
  onlyCandidateReviewedData:true,positiveStockingAuthority:false,
  aquariumFishCount:0,routeStayed:'/aquarium',javascriptErrors:errors
 }));
 await ctx.close();
}finally{await browser.close()}
