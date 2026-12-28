/** Live local React atlas search -> EXISTING variant cover -> back.
 * Uses real running Aqua Vite UI, no mock pages and no production writes. */
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const width=Number(process.env.AQUA_UI_VIEWPORT||390);
assert.ok([390,1440].includes(width));
const base=process.env.AQUA_UI_BASE||'http://127.0.0.1:3000';
const browser=await chromium.launch({headless:true,
 executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
 args:['--no-sandbox']});
const start=Date.now();
try{
 const context=await browser.newContext({viewport:{width,height:width===390?844:900},locale:'zh-CN'});
 await context.addInitScript(()=>{
  localStorage.setItem('aquaguide_locale','zh-CN');
  if(!localStorage.getItem('aquarium_app_state_v1'))
   localStorage.setItem('aquarium_app_state_v1',JSON.stringify({
    version:1,currentAquariumId:'',aquariums:[],wishlist:[],
    dismissedRecommendations:[],diagnosisRecords:[],compatibilityRecords:[],
    deceasedRecords:[],feedingRecords:[],observationRecords:[],riskReminderState:{},
    onboarding:{version:1,status:'completed',goal:'browse_species',viewedSpecies:true,
     aquariumConfigured:true,taskCardDismissed:true},updatedAt:'2026-11-20T00:00:00Z'
   }));
 });
 const page=await context.newPage();
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(25000);
 await page.goto(base+'/encyclopedia?mode=browse',{waitUntil:'domcontentloaded',timeout:25000});
 const searchToggle=page.locator('button[aria-label="搜索"]:visible').first();
 await searchToggle.waitFor({state:'visible',timeout:70000});
 const input=page.locator('#atlas-toolbar input[role="combobox"]');
 assert.equal(await input.isVisible(),false,'Atlas search must be collapsed until user taps search');
 await searchToggle.click();
 await input.waitFor({state:'visible',timeout:15000});
 await input.fill('红草尾孔雀鱼');
 const option=page.getByRole('option',{name:/红草尾孔雀鱼/}).first();
 await option.waitFor({state:'visible',timeout:15000});
 await option.click();
 const cover=page.locator('[data-focused-cover-species="sp_0143"]');
 await cover.waitFor({state:'visible',timeout:24000});
 assert.equal(await page.getByRole('dialog').count(),0,'Selecting a search suggestion must not open a new cover modal');
 assert.equal(await cover.count(),1,'Exactly one ORIGINAL atlas card must be focused');
 assert.match(await cover.innerText(),/红草尾孔雀鱼/);
 assert.equal(await input.isVisible(),false,'Search field should collapse after selecting a species');
 console.log('AQUA_SEARCH_ATLAS_EXISTING_VARIANT_COVER_PASS',
 JSON.stringify({width,targetId:'sp_0143',originalCards:await page.locator('[data-species-group-card], [data-species-card]').count(),
  dialogs:0,elapsedMs:Date.now()-start}));
 assert.deepEqual(errors,[],'no uncaught React errors');
 await context.close();
}finally{await browser.close()}
