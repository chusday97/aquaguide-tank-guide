/** Real local Chrome assertion: "insufficient data" is a distinct
 * user-measurable tank gap vs independent scientific evidence gap.
 * No real tank or Production writes: isolated browser localStorage. */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const origin=process.env.AQUA_PREVIEW_URL||'http://127.0.0.1:3135';
const chromiumBrowser=await chromium.launch({headless:true,
 executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const cases=[
 {name:'missing_tank_dimensions',dimensions:null,targetTemperature:null,
  expectedIntro:'缺少实际鱼缸条件；这不等于物种资料不足。',
  expectedAction:/你可以补充：填写实际鱼缸长、宽、高（cm）/u,
  forbiddenAction:/Aqua 负责核验每一对物种/u},
 {name:'tank_dimensions_known_mixed_science_gap',
  dimensions:{length:'120',width:'45',height:'45'},targetTemperature:'26',
  expectedIntro:'鱼缸条件与专业资料各有缺口；请分别核对，不等于物种完全没有资料。',
  expectedAction:/你可以补充：.*专业资料待核验：.*Aqua 负责核验每一对物种/u}
];
const select=async(page,name)=>{
 const input=page.getByPlaceholder('搜索物种名称加入对撞测试...');
 await input.fill(name);
 await page.getByRole('button',{name:new RegExp('^'+name+'\\s+.*选入对撞')}).first().click();
};
try{
 for(const [i,entry] of cases.entries()){
  const width=i===0?390:1280;
  const ctx=await chromiumBrowser.newContext({viewport:{width,height:900},locale:'zh-CN',isMobile:width===390,hasTouch:width===390});
  const aquarium={
   id:'aqua-home-insuff-fixture',name:'本地缺口诊断缸',fishes:[],waterType:'Freshwater',
   equipment:{filter:'桶滤',heater:true,oxygen:true,light:'普通灯'},
   ...(entry.dimensions?{dimensions:entry.dimensions}:{}),
   ...(entry.targetTemperature?{targetTemperature:entry.targetTemperature}:{})
  };
  const state={
   version:1,currentAquariumId:aquarium.id,aquariums:[aquarium],
   wishlist:[],dismissedRecommendations:[],diagnosisRecords:[],compatibilityRecords:[],
   deceasedRecords:[],feedingRecords:[],observationRecords:[],riskReminderState:{},
   onboarding:{version:1,status:'completed',viewedSpecies:true,aquariumConfigured:true,taskCardDismissed:true},
   updatedAt:'2026-12-01T00:00:00Z'
  };
  await ctx.addInitScript(value=>{
   localStorage.setItem('aquarium_app_state_v1',JSON.stringify(value));
   localStorage.setItem('aquaguide_locale','zh-CN');
  },state);
  try{
   const page=await ctx.newPage();page.setDefaultTimeout(23000);
   const runtimeErrors=[];page.on('pageerror',e=>runtimeErrors.push(e.message));
   await page.goto(origin+'/compatibility',{waitUntil:'domcontentloaded'});
   await page.getByPlaceholder('搜索物种名称加入对撞测试...').waitFor();
   for(const fish of ['月光鱼','樱桃灯'])await select(page,fish);
   if(width===390)await page.getByRole('button',{name:/查看诊断/}).last().click();
   const card=page.locator('[data-ui-block="compatibility-simple-result"]:visible');
   await card.waitFor();
   const text=await card.innerText();
   assert.match(text,/目前还不能确认能否混养/u,'decision must remain insufficient');
   assert.ok(text.includes(entry.expectedIntro),'specific insuff reason missing: '+text.slice(0,420));
   const actions=await card.locator('[data-ui-block="compatibility-plain-action"]').innerText();
   assert.match(actions,entry.expectedAction,'action is not source specific');
   if(entry.forbiddenAction)assert.doesNotMatch(actions,entry.forbiddenAction);
   assert.equal(await page.locator('[data-action-id="compatibility.record-actual-stocking"]').count(),0);
   assert.deepEqual(runtimeErrors,[]);
   console.log('AQUA_HOME_INSufficient_MISSING_CAUSE_REAL_CHROME_PASS',JSON.stringify({
    case:entry.name,width,verdict:'insufficient_data',intro:entry.expectedIntro,
    userVsSystemActionDistinct:true,autoStocking:0,runtimeErrors:0,
    action:actions.slice(0,300)
   }));
  }finally{await ctx.close()}
 }
 console.log('AQUA_HOME_INSufficient_CAUSES_BROWSER_E2E_PASS');
}finally{await chromiumBrowser.close()}
