/** Aquarium current dialogs must open as right rails, not centered modals.
 * Check real interactive Chrome at 390 and 1440, matching same 3D stage node.
 */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const width=Number(process.env.AQUA_UI_VIEWPORT||390);
const root=process.env.AQUA_UI_BASE||'http://127.0.0.1:3000';
const a={id:'tank-A',name:'真实抽屉验收缸',fishes:[],waterType:'Freshwater',targetTemperature:'25',ph:'7',
 dimensions:{length:'100',width:'45',height:'45'},equipment:{filter:'桶滤',heater:true,oxygen:true,light:'普通灯'}};
const app={version:1,currentAquariumId:'tank-A',aquariums:[a],wishlist:[],dismissedRecommendations:[],
 diagnosisRecords:[],compatibilityRecords:[],deceasedRecords:[],feedingRecords:[],observationRecords:[],
 riskReminderState:{},onboarding:{version:1,status:'completed',goal:'browse_species',viewedSpecies:true,aquariumConfigured:true,taskCardDismissed:true},
 updatedAt:'2026-11-21T00:00:00Z'};
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--no-sandbox']});
try{
 const ctx=await browser.newContext({viewport:{width,height:width===390?844:900},locale:'zh-CN',reducedMotion:'reduce'});
 await ctx.addInitScript(x=>{localStorage.setItem('aquarium_app_state_v1',JSON.stringify(x));localStorage.setItem('aquaguide_locale','zh-CN')},app);
 const page=await ctx.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(root+'/aquarium',{waitUntil:'domcontentloaded',timeout:40000});
 await page.locator('.aquarium-stage-3d-backdrop').waitFor({state:'visible',timeout:38000});
 await page.evaluate(()=>{window.__testStage=document.querySelector('.aquarium-stage-3d-backdrop')});
 const tests=[
  {type:'settings',selector:'[data-action-id="aquarium.edit-tank-details"]:visible',expected:/鱼缸设置/},
  {type:'roster',selector:'button[title="查看缸内在养名册"]:visible',expected:/缸内在养名册/},
  {type:'eco',selector:width===390?'button[aria-label="生态档案"]:visible':'button[title="查看生态相容性与养护记录"]:visible',expected:/鱼缸生态与养护档案/}
 ];
 for(const item of tests){
  const btn=page.locator(item.selector).first();
  await btn.waitFor({state:'visible',timeout:20000});
  await btn.click();
  const panel=page.locator('[data-dialog-surface="detail"]:visible').last();
  await panel.waitFor({state:'visible',timeout:20000});
  const text=await panel.innerText();
  assert.match(text,item.expected);
  const geom=await panel.evaluate(el=>{
   const rect=el.getBoundingClientRect(),style=getComputedStyle(el);
   return {left:Math.round(rect.left),right:Math.round(rect.right),height:Math.round(rect.height),
    position:style.position,transform:style.transform,
    top:Math.round(rect.top),surface:el.getAttribute('data-dialog-surface'),
    inlineStyle:el.getAttribute('style'),maxHeight:style.maxHeight,computedTop:style.top,bottom:style.bottom};
  });
  assert.ok(Math.abs(geom.right-width)<=3,JSON.stringify({type:item.type,geom,width}));
  assert.ok(geom.left>=0&&geom.top<=1&&geom.height>=width*0.5,JSON.stringify({type:item.type,geom,width}));
  assert.equal(await page.evaluate(()=>document.querySelector('.aquarium-stage-3d-backdrop')===window.__testStage),true);
  assert.equal(new URL(page.url()).pathname,'/aquarium');
  const close=panel.locator('[data-slot="dialog-close"]').first();
  if(await close.isVisible())await close.click();else await panel.locator('button[aria-label="返回"]').first().click();
  await panel.waitFor({state:'hidden',timeout:15000});
  console.log('AQUA_EXISTING_RIGHT_RAIL_REAL_CHROME_PASS',JSON.stringify({width,type:item.type,geom,scenePreserved:true,route:'/aquarium'}));
 }
 assert.deepEqual(errors,[]);
 await ctx.close();
}finally{await browser.close()}
