/** Deep secondary-page regression, REAL Chrome clicks, per-viewport isolated localStorage.
 * Six user tasks: atlas detail + save; global search + history return;
 * canonical compatibility context/cancel; exact B tank settings save+reload;
 * care guide favorite/detail/exit; collection species+care removal/cancel/reload.
 * Cloud reads use the configured published source; never write Production.
 */
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const width=Number(process.env.AQUA_UI_VIEWPORT||390);
assert.ok([390,1440].includes(width),'Only 390/1440 are supported');
const base=process.env.AQUA_UI_BASE||'http://127.0.0.1:3000';
const fishIds=['sp_0017','sp_0436'];
const seed={version:1,currentAquariumId:'tank-A',aquariums:[
  {id:'tank-A',name:'回归 A 缸',fishes:[],dimensions:{length:'100',width:'45',height:'45'},waterType:'Freshwater',targetTemperature:'25'},
  {id:'tank-B',name:'回归 B 缸',fishes:[],waterType:'Freshwater',targetTemperature:'24'},
],wishlist:[],dismissedRecommendations:[],diagnosisRecords:[],compatibilityRecords:[],deceasedRecords:[],feedingRecords:[],observationRecords:[],riskReminderState:{},
  onboarding:{version:1,status:'completed',goal:'browse_species',viewedSpecies:true,aquariumConfigured:true,taskCardDismissed:true},
  updatedAt:'2026-11-20T00:00:00Z'};
const browser=await chromium.launch({headless:true,
  executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  args:['--no-sandbox']});
const errors=[],cases=[];
let careId='';
const context=await browser.newContext({viewport:{width,height:width===390?844:900},locale:'zh-CN',reducedMotion:'reduce'});
await context.addInitScript(initial=>{
  Object.defineProperty(navigator,'connection',{configurable:true,value:{saveData:true,effectiveType:'2g'}});
  if(!localStorage.getItem('aquarium_app_state_v1')) localStorage.setItem('aquarium_app_state_v1',JSON.stringify(initial));
  localStorage.setItem('aquaguide_locale','zh-CN');
},seed);
const page=await context.newPage();
page.on('pageerror',error=>errors.push(error.message));
page.setDefaultTimeout(13000);
const appState=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('aquarium_app_state_v1')||'{}'));
const careFavorites=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('aqua_care_favorites')||'{}'));
const nav=async path=>page.goto(base+path,{waitUntil:'domcontentloaded',timeout:30000});
const step=async(name,operation)=>{
  const t=Date.now();
  try{
    const evidence=await operation();
    cases.push({module:name,status:'PASS',elapsedMs:Date.now()-t,evidence});
    console.log('DEEP_MODULE',width,name,'PASS',JSON.stringify(evidence));
  }catch(error){
    const message=String(error?.message||error).slice(0,380);
    cases.push({module:name,status:'FAIL',elapsedMs:Date.now()-t,message});
    console.log('DEEP_MODULE',width,name,'FAIL',message);
  }
};
const sameFishSafety=async()=>{
  const state=await appState();
  const A=state.aquariums.find(item=>item.id==='tank-A');
  const B=state.aquariums.find(item=>item.id==='tank-B');
  assert.deepEqual(A?.dimensions,{length:'100',width:'45',height:'45'});
  assert.equal(A?.fishes?.length,0);
  assert.equal(B?.fishes?.length,0);
  return {a:A.id,b:B.id,aFish:0,bFish:0,bDimensions:B.dimensions||null};
};
try{
 await step('atlas',async()=>{
   await nav('/encyclopedia?mode=browse');
   const toggle=page.locator('button[aria-label="搜索"]:visible').first();
   await toggle.waitFor({state:'visible',timeout:35000});
   const input=page.locator('#atlas-toolbar input[role="combobox"]');
   assert.equal(await input.isVisible(),false,'search must be closed on first load');
   await toggle.click();await input.waitFor({state:'visible'});
   await input.fill('红草尾孔雀鱼');
   await page.getByRole('option',{name:/红草尾孔雀鱼/}).first().click();
   const cover=page.locator('[data-focused-cover-species="sp_0143"]');
   await cover.waitFor({state:'visible',timeout:22000});
   assert.equal(await cover.count(),1);
   assert.equal(await page.getByRole('dialog').count(),0);
   await cover.locator('button[data-species-card-image-area]').first().click();
   const dialog=page.getByRole('dialog').first();
   await dialog.waitFor({state:'visible',timeout:12000});
   await dialog.getByRole('button',{name:'收藏',exact:true}).click();
   await page.waitForFunction(()=>JSON.parse(localStorage.getItem('aquarium_app_state_v1')||'{}').wishlist?.includes('sp_0143'),{timeout:11000});
   await dialog.getByRole('button',{name:'关闭'}).click();
   await dialog.waitFor({state:'hidden'});
   await page.reload({waitUntil:'domcontentloaded',timeout:30000});
   assert.ok((await appState()).wishlist.includes('sp_0143'));
   return {focused:'sp_0143',coverCount:1,duplicateDialogs:0,wishlistPersisted:true,detailClosed:true};
 });
 await step('search',async()=>{
   await nav('/search?q=孔雀鱼');
   const choice=page.locator('button[id^="search-species-"]').first();
   await choice.waitFor({state:'visible',timeout:24000});
   await choice.click();
   await page.waitForURL(/\/encyclopedia\?mode=browse&focus=/,{timeout:18000});
   const focusedId=new URL(page.url()).searchParams.get('focus');
   assert.ok(focusedId?.startsWith('sp_'));
   await page.goBack({waitUntil:'domcontentloaded',timeout:24000});
   assert.equal(new URL(page.url()).pathname,'/search');
   assert.equal(new URL(page.url()).searchParams.get('q'),'孔雀鱼');
   await page.reload({waitUntil:'domcontentloaded',timeout:25000});
   await page.locator('button[id^="search-species-"]').first().waitFor({state:'visible',timeout:20000});
   const backButton=page.locator('[data-testid="smart-back-button"]');
   await backButton.waitFor({state:'visible',timeout:12000});
   assert.equal((await backButton.innerText()).trim(),'','back is icon-only');
   await backButton.click();
   await page.waitForURL(/\/encyclopedia(?:\?|$)/,{timeout:19000});
   return {chosen:focusedId,returned:'/search',queryPersisted:true,appArrowBack:'/encyclopedia',backType:'history-and-real-arrow'};
 });
 await step('compatibility',async()=>{
   await nav('/compatibility?tank=tank-B&species=sp_0017%2Csp_0436');
   if(width===390){
     const tab=page.getByRole('button',{name:/2\. 混养诊断报告/}).first();
     await tab.waitFor({state:'visible',timeout:28000});await tab.click();
   }
   await page.locator('[data-ui-block="compatibility-first-verdict"]:visible').waitFor({timeout:22000});
   assert.equal(await page.locator('select[aria-label="选择鱼缸"]').inputValue(),'tank-B');
   const need=page.locator('[data-action-id="compatibility.complete-tank-details"]');
   await need.waitFor({state:'visible'});
   await need.click();
   await page.waitForURL(/\/aquarium\?tank=tank-B&returnTo=/,{timeout:20000});
   // The editor is modal: the page-header arrow is intentionally blocked by its overlay.
   // Cancel from the actual visible dialog, preserving the comparison context.
   const editor=page.getByRole('dialog').first();
   await editor.waitFor({state:'visible',timeout:25000});
   await editor.getByRole('button',{name:'取消',exact:true}).click();
   await page.waitForURL(/\/compatibility\?source=tank-settings-return&tank=tank-B/,{timeout:20000});
   assert.match(decodeURIComponent(page.url()),/species=sp_0017,sp_0436/);
   assert.equal(await page.locator('select[aria-label="选择鱼缸"]').inputValue(),'tank-B');
   await page.reload({waitUntil:'domcontentloaded',timeout:30000});
   assert.equal(await page.locator('select[aria-label="选择鱼缸"]').inputValue(),'tank-B');
   const safety=await sameFishSafety();
   return {cancelReturn:true,sameCandidates:fishIds,target:'tank-B',reloadTarget:'tank-B',safety};
 });
 await step('aquarium',async()=>{
   const returnTo='/compatibility?source=tank-settings-return&tank=tank-B&species=sp_0017%2Csp_0436';
   await nav('/aquarium?tank=tank-B&returnTo='+encodeURIComponent(returnTo)+'#settings-size');
   const dlg=page.getByRole('dialog').first();
   await dlg.waitFor({state:'visible',timeout:25000});
   assert.match(await dlg.innerText(),/长 \(cm\)/);
   await dlg.getByRole('button',{name:/60×30×35/}).click();
   await dlg.getByRole('button',{name:'保存设置'}).click({noWaitAfter:true});
   await page.waitForURL(/\/compatibility\?source=tank-settings-return&tank=tank-B/,{timeout:25000});
   const dims=(await appState()).aquariums.find(t=>t.id==='tank-B')?.dimensions;
   assert.deepEqual(dims,{length:'60',width:'30',height:'35'});
   await page.reload({waitUntil:'domcontentloaded',timeout:30000});
   assert.deepEqual((await appState()).aquariums.find(t=>t.id==='tank-B')?.dimensions,dims);
   assert.equal(await page.locator('select[aria-label="选择鱼缸"]').inputValue(),'tank-B');
   return {savedTank:'tank-B',dimensions:dims,reloaded:true,safety:await sameFishSafety()};
 });
 await step('care',async()=>{
   await nav('/care');
   if(width===390){const catalog=page.getByRole('button',{name:/养护指南库/});await catalog.waitFor({state:'visible',timeout:48000});await catalog.click();}
   const first=page.locator('button[id^="care-article-"]:visible').first();
   await first.waitFor({state:'visible',timeout:26000});
   const articleId=await first.getAttribute('id');
   assert.ok(articleId?.startsWith('care-article-'));
   careId=articleId.slice('care-article-'.length);
   const card=first.locator('xpath=ancestor::article');
   await card.getByRole('button',{name:'收藏百科'}).click();
   await page.waitForFunction(id=>Object.keys(JSON.parse(localStorage.getItem('aqua_care_favorites')||'{}')).includes(id),careId,{timeout:10000});
   await first.click();
   const dlg=page.getByRole('dialog').first();
   await dlg.waitFor({state:'visible',timeout:15000});
   await dlg.getByRole('button',{name:'关闭指南'}).click();
   await dlg.waitFor({state:'hidden',timeout:15000});
   await page.reload({waitUntil:'domcontentloaded',timeout:30000});
   assert.ok((await careFavorites())[careId]);
   if(width===390){const catalog=page.getByRole('button',{name:/养护指南库/});await catalog.waitFor({state:'visible',timeout:48000});await catalog.click();}
   await page.locator('button[id="care-article-'+careId+'"]:visible').waitFor({state:'visible',timeout:20000});
   return {article:careId,storage:'aqua_care_favorites',saved:true,exit:'visible-close-button',reload:true};
 });
 await step('collection',async()=>{
   const stateBefore=await appState();
   assert.ok(stateBefore.wishlist.includes('sp_0143'),'atlas favorite must persist into collection');
   assert.ok((await careFavorites())[careId],'care favorite must persist into collection');
   await nav('/collection/wishlist');
   const wish=page.locator('#collection-wishlist-sp_0143');
   await wish.waitFor({state:'visible',timeout:24000});
   await wish.locator('button').first().click();
   const fishDetail=page.getByRole('dialog').first();
   await fishDetail.waitFor({state:'visible',timeout:15000});
   await page.keyboard.press('Escape');
   await fishDetail.waitFor({state:'hidden',timeout:15000});
   await wish.getByRole('button',{name:/移除种草/}).click();
   await page.getByRole('button',{name:'取消',exact:true}).last().click();
   assert.ok((await appState()).wishlist.includes('sp_0143'),'cancel removal must not delete');
   await wish.getByRole('button',{name:/移除种草/}).click();
   await page.getByRole('button',{name:'确认移除'}).click();
   await page.waitForFunction(()=>!JSON.parse(localStorage.getItem('aquarium_app_state_v1')||'{}').wishlist?.includes('sp_0143'));
   await page.reload({waitUntil:'domcontentloaded',timeout:30000});
   assert.equal(await page.locator('#collection-wishlist-sp_0143').count(),0);
   await nav('/collection/care');
   const saved=page.locator('#collection-care-'+careId);
   await saved.waitFor({state:'visible',timeout:22000});
   await saved.locator('button').first().click();
   const careDetail=page.getByRole('dialog').first();
   await careDetail.waitFor({state:'visible'});
   await page.keyboard.press('Escape');
   await careDetail.waitFor({state:'hidden'});
   await saved.getByRole('button',{name:/移除收藏/}).click();
   await page.getByRole('button',{name:'确认移除'}).click();
   await page.waitForFunction(id=>!Object.keys(JSON.parse(localStorage.getItem('aqua_care_favorites')||'{}')).includes(id),careId,{timeout:11000});
   await page.reload({waitUntil:'domcontentloaded',timeout:30000});
   assert.equal(await page.locator('#collection-care-'+careId).count(),0);
   return {wishlist:{savedInAtlas:true,removedAfterConfirm:true,cancelPreserved:true},care:{id:careId,removedAfterConfirm:true},reload:true};
 });
 assert.deepEqual(errors,[],'Uncaught JavaScript/React errors');
 console.log('AQUA_DEEP_SECONDARY_MATRIX',JSON.stringify({width,cases,uncaught:errors}));
}finally{await context.close();await browser.close()}
if(cases.some(item=>item.status!=='PASS')||errors.length)process.exitCode=1;
