/** Real Chrome React acceptance on local built site, never Production.
 * Checks novice-first species facts, progressive disclosure and 390/1440.
 * Uses isolated LocalStorage and closes without saving any live data. */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const origin=process.env.PREVIEW_URL||'http://127.0.0.1:4178';
const browser=await chromium.launch({headless:true,
 executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const buildState=(fishId)=>({
 version:1,currentAquariumId:'novice-local-tank',
 aquariums:[{
  id:'novice-local-tank',name:'本地新手验收缸',
  fishes:[],dimensions:{length:'100',width:'45',height:'45'},
  waterType:'Freshwater',targetTemperature:'25',
  equipment:{filter:'桶滤',heater:true,oxygen:true,light:'普通灯'}
 }],
 wishlist:[fishId],dismissedRecommendations:[],diagnosisRecords:[],
 compatibilityRecords:[],deceasedRecords:[],feedingRecords:[],
 observationRecords:[],riskReminderState:{},
 onboarding:{version:1,status:'completed',viewedSpecies:true,
  aquariumConfigured:true,taskCardDismissed:true},
 updatedAt:'2026-11-18T00:00:00Z'
});
const results=[];
try{
 for(const width of [390,1440]){
  for(const fishId of ['sp_0431','sp_0021','sp_0013']){
   const ctx=await browser.newContext({viewport:{width,height:width===390?844:900},
    locale:'zh-CN',hasTouch:width===390,isMobile:width===390});
   await ctx.addInitScript(({state})=>{
    localStorage.setItem('aquarium_app_state_v1',JSON.stringify(state));
    localStorage.setItem('aquaguide_locale','zh-CN');
   },{state:buildState(fishId)});
   const page=await ctx.newPage();page.setDefaultTimeout(17000);
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(origin+'/collection/wishlist',{waitUntil:'domcontentloaded'});
   const item=page.locator('#collection-wishlist-'+fishId+' button').first();
   await item.click();
   const dialog=page.locator('[role="dialog"][data-surface]:visible');
   await dialog.waitFor();
   const novice=dialog.locator('[data-species-beginner-summary]');
   await novice.waitFor();
   assert.equal(await novice.locator('dt').count(),4,
    fishId+' novice summary must have exactly four facts');
   assert.equal(await novice.locator('dd').count(),4);
   const text=await novice.innerText();
   assert.match(text,/适宜水温|至少多大鱼缸/u);
   assert.match(text,/混养准备/u);
   if(fishId==='sp_0013'){
    assert.match(text,/≥60L/u,'independently reviewed volume should not show pending');
    assert.match(text,/至少6条/u,'reviewed minimum group count should be visible');
   }
   if(fishId==='sp_0021'){
    assert.match(text,/身份未核清|暂不混养/u);
    assert.doesNotMatch(text,/保证安全|可以直接混养/u);
   }
   const details=dialog.locator('[data-species-advanced-details]');
   assert.equal(await details.count(),1);
   assert.equal(await details.evaluate(el=>el.open),false,
    'advanced water/food paragraphs must be collapsed at first view');
   await details.locator('summary').click();
   assert.equal(await details.evaluate(el=>el.open),true);
   assert.equal(await dialog.getByText('查看专业水质参数、投喂细节与原始参考值',
    {exact:true}).count()>0,true);
   const overflow=await page.evaluate(()=>{
    const d=document.documentElement;
    return {scrollWidth:d.scrollWidth,innerWidth:innerWidth};
   });
   assert.ok(overflow.scrollWidth<=overflow.innerWidth+3,
    'horizontal viewport overflow: '+JSON.stringify(overflow));
   assert.deepEqual(errors,[],'unexpected page runtime errors');
   results.push({width,fishId,facts:4,collapsedOnOpen:true,
    advancedToggle:true,noHorizontalOverflow:true,
    protectedGeminiLayout:await dialog.locator(
     '[data-species-detail-layout="tabbed-scientific-folio"]').count()===1});
   await ctx.close();
  }
 }
 console.log('AQUA_BEGINNER_SPECIES_REAL_CHROME_390_1440_PASS',JSON.stringify(results));
}finally{await browser.close()}
