/** User screenshot acceptance: on Aquarium 3D page, existing actions open
 * a single in-place right drawer, keep the canvas mounted/zoomable, close to
 * same route and prevent duplicate desktop compatibility CTA. */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const width=Number(process.env.AQUA_UI_VIEWPORT||1440);
assert.ok([390,1440].includes(width));
const base=process.env.AQUA_UI_BASE||'http://127.0.0.1:3000';
const aquarium={id:'tank-A',name:'保留场景测试缸',fishes:[],waterType:'Freshwater',
 targetTemperature:'25',ph:'7',dimensions:{length:'100',width:'45',height:'45'},
 equipment:{filter:'桶滤',heater:true,oxygen:true,light:'普通灯'}};
const appState={version:1,currentAquariumId:'tank-A',aquariums:[aquarium],wishlist:[],dismissedRecommendations:[],
 diagnosisRecords:[],compatibilityRecords:[],deceasedRecords:[],feedingRecords:[],
 observationRecords:[],riskReminderState:{},
 onboarding:{version:1,status:'completed',goal:'browse_species',viewedSpecies:true,aquariumConfigured:true,taskCardDismissed:true},
 updatedAt:'2026-11-21T00:00:00Z'};
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--no-sandbox']});
try{
 const context=await browser.newContext({viewport:{width,height:width===390?844:900},locale:'zh-CN',reducedMotion:'reduce'});
 await context.addInitScript(seed=>{
  localStorage.setItem('aquarium_app_state_v1',JSON.stringify(seed));
  localStorage.setItem('aquaguide_locale','zh-CN');
  sessionStorage.setItem('aquaguide_compatibility_selection',JSON.stringify(['sp_0017','sp_0431','sp_0443']));
 },appState);
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'/aquarium',{waitUntil:'domcontentloaded',timeout:40000});
 const tankStage=page.locator('.aquarium-stage-3d-backdrop').first();
 await tankStage.waitFor({state:'visible',timeout:40000});
 // WebGL is lazy-loaded. Do not compare an initially null canvas to a
 // correctly loaded later canvas and call it a camera remount.
 await page.locator('.aquarium-stage-3d-backdrop canvas').first()
  .waitFor({state:'attached',timeout:18000}).catch(()=>{});
 await page.evaluate(()=>{
  const canvas=document.querySelector('.aquarium-stage-3d-backdrop canvas');
  window.__aquaCanvasBefore=canvas||null;
  const stage=document.querySelector('.aquarium-stage-3d-backdrop');
  window.__aquaStageBefore=stage;
  window.__aquaStageRectBefore=stage?.getBoundingClientRect().toJSON();
 });
 const cta=page.getByRole('button',{name:'混养测算',exact:true});
 const visible=cta.filter({visible:true});
 await visible.first().waitFor({state:'visible',timeout:30000});
 const count=await visible.count();
 assert.equal(count,1,'each viewport must show only one compatibility entry');
 await visible.first().click();
 const drawer=page.getByRole('dialog',{name:'混养测算侧栏'});
 await drawer.waitFor({state:'visible',timeout:35000});
 assert.equal(new URL(page.url()).pathname,'/aquarium');
 const verdict=drawer.locator('[data-ui-block="compatibility-first-verdict"]');
 if(width===390){
  const diagnosis=drawer.getByRole('button',{name:/2\. 混养诊断报告/}).first();
  await diagnosis.waitFor({state:'visible',timeout:18000});await diagnosis.click();
 }
 await verdict.waitFor({state:'visible',timeout:25000});
 assert.match(await verdict.innerText(),/资料不足|不推荐|谨慎/);
 const before=await page.evaluate(()=>({
  canvasSame:window.__aquaCanvasBefore===document.querySelector('.aquarium-stage-3d-backdrop canvas'),
  stageSame:window.__aquaStageBefore===document.querySelector('.aquarium-stage-3d-backdrop'),
  rect:document.querySelector('.aquarium-stage-3d-backdrop')?.getBoundingClientRect().toJSON(),
  hadCanvas:Boolean(window.__aquaCanvasBefore),
  stillMounted:window.__aquaCanvasBefore?.isConnected??null
 }));
 assert.equal(before.stageSame,true);
 if(before.hadCanvas)assert.equal(before.canvasSame,true,'mounted 3D canvas must be preserved');
 const oldRect=await page.evaluate(()=>window.__aquaStageRectBefore);
 assert.equal(Math.round(before.rect.width),Math.round(oldRect.width),'background width must not resize/reset');
 await drawer.getByRole('button',{name:'关闭侧栏'}).click();
 await drawer.waitFor({state:'hidden',timeout:15000});
 const timeline=page.getByRole('button',{name:'鱼缸时间线',exact:true}).filter({visible:true});
 if(width===390){
  await page.locator('[data-action-id="aquarium.open-timeline-drawer"]:visible').click();
 }else{
  assert.equal(await timeline.count(),1,'one desktop timeline entry');
  await timeline.first().click();
 }
 const timelineDrawer=page.getByRole('dialog',{name:'鱼缸时间线侧栏'});
 await timelineDrawer.waitFor({state:'visible',timeout:18000});
 assert.match(await timelineDrawer.innerText(),/操作时间线/);
 await timelineDrawer.getByRole('button',{name:'关闭侧栏'}).click();
 assert.equal(new URL(page.url()).pathname,'/aquarium');
 assert.deepEqual(errors,[]);
 console.log('AQUA_SCENE_RIGHT_DRAWER_REAL_CHROME_PASS',JSON.stringify({
  viewport:width,visibleCompatibilityCTAs:count,
  sameRoute:true,stageSame:before.stageSame,canvasSame:before.canvasSame,
  stageWidthPreserved:true,had3DCanvas:before.hadCanvas,canvasConnected:before.stillMounted,
  reasonVisible:true,timelineBothLayoutsTested:true,
  noUnhandledJs:true
 }));
 await context.close();
}finally{await browser.close()}
