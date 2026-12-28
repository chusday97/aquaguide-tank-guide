import assert from 'node:assert/strict';
import {chromium} from 'playwright';

/** Real Chrome: reproduce screenshot mini-parrot + gold ram.
 * Approved gold-ram water ranges remain visible as single-species facts;
 * mini-parrot identity HOLD must not be relabelled "no species data", and
 * no unapproved tank stocking permission may be given.
 */
const base=process.env.AQUA_PREVIEW_URL||'http://127.0.0.1:3135';
const browser=await chromium.launch({headless:true,
 executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const results=[];
try {
 for(const width of (process.env.AQUA_ONLY_WIDTH ? [Number(process.env.AQUA_ONLY_WIDTH)] : [1280,390])){
  const ctx=await browser.newContext({
   viewport:{width,height:850},locale:'zh-CN',hasTouch:width===390,isMobile:width===390
  });
  const aquarium={
   id:'gold-ram-home-e2e',name:'本地身份边界回归缸',
   waterType:'Freshwater',targetTemperature:'27',
   dimensions:{length:'90',width:'40',height:'45'},fishes:[],
   equipment:{filter:'桶滤',heater:true,oxygen:true,light:'普通灯'}
  };
  await ctx.addInitScript(tank=>{
   localStorage.setItem('aquarium_app_state_v1',JSON.stringify({
    version:1,currentAquariumId:tank.id,aquariums:[tank],wishlist:[],
    dismissedRecommendations:[],diagnosisRecords:[],compatibilityRecords:[],
    deceasedRecords:[],feedingRecords:[],observationRecords:[],
    riskReminderState:{},updatedAt:'2026-12-01T00:00:00Z',
    onboarding:{version:1,status:'completed',viewedSpecies:true,aquariumConfigured:true,taskCardDismissed:true}
   }));
   localStorage.setItem('aquaguide_locale','zh-CN');
  },aquarium);
  try{
   // Cold local Vite transform can take >21s while the authorized Mac VM is busy.
   // Wait for the real search UI, not just DOMContentLoaded; no verdict is mocked.
   const page=await ctx.newPage();page.setDefaultTimeout(65000);
   const errors=[];page.on('pageerror',err=>errors.push(err.message));
   await page.goto(base+'/compatibility',{waitUntil:'domcontentloaded'});
   for(const name of ['迷你鹦鹉鱼','金波子']){
    await page.getByPlaceholder('搜索物种名称加入对撞测试...').fill(name);
    const button=page.getByRole('button',{name:new RegExp('^'+name+'\\s+.*选入对撞')}).first();
    await button.click();
    const id = name === '迷你鹦鹉鱼' ? 'sp_0021' : 'sp_0016';
    const quickFacts = page.locator('[data-ui-block="compatibility-reviewed-selection-facts"][data-species-id="' + id + '"]').first();
    await quickFacts.waitFor();
    const quickText = await quickFacts.innerText();
    if(id === 'sp_0021') {
     assert.match(quickText,/水温 待核验.*pH 待核验/u,
       'identity-held catalog water values must not be displayed as reviewed');
     assert.equal(await quickFacts.getAttribute('data-temperature-reviewed'),'false');
     assert.equal(await quickFacts.getAttribute('data-ph-reviewed'),'false');
     if(width===1280){
      await page.getByText(/单物种鱼缸准入与环境契合度诊断/u).first().waitFor();
      await page.getByText(/物种养护参数待核验，不可据此入缸/u).first().waitFor();
      assert.equal(await page.getByText(/🟢 已记录基础指标处于已审范围/u).count(),0);
      await page.getByText(/物种 pH 待核验/u).first().waitFor();
     }
    } else {
     assert.match(quickText,/水温 24–28.*pH 5–7.2/u);
     assert.equal(await quickFacts.getAttribute('data-temperature-reviewed'),'true');
     assert.equal(await quickFacts.getAttribute('data-ph-reviewed'),'true');
    }
   }
   if(width===390)await page.getByRole('button',{name:/查看诊断/}).last().click();
   const card=page.locator('[data-ui-block="compatibility-simple-result"]:visible');
   await card.waitFor();
   const title=await card.innerText();
   assert.match(title,/暂不建议直接混养/u);
   assert.match(title,/评估状态：品系身份待核验 · 暂无实际入缸许可/u);
   assert.match(title,/已确认的风险/u);
   assert.match(title,/还没有确认的条件/u);
   assert.match(title,/迷你鹦鹉鱼.*物种.*商业品系身份/u);
   assert.match(title,/领地|追鳍/u);
   const cause=await card.locator('[data-ui-block="compatibility-identity-gap"]').innerText();
   assert.match(cause,/迷你鹦鹉鱼.*不能直接借用原种的温度、pH/u);
   const risk=await card.locator('[data-ui-block="compatibility-known-risk"]').innerText();
   assert.match(risk,/领地防御或空间重叠风险/u);
   const next=await card.locator('[data-ui-block="compatibility-identity-next-step"]').innerText();
   assert.match(next,/暂不将这两种鱼直接合缸/u);
   assert.match(next,/持续追逐、咬鳍/u);
   assert.match(next,/身份核验由 Aqua 负责/u);
   const adjust=card.locator('[data-action-id="compatibility.adjust-selection"]');
   const save=card.locator('[data-action-id="compatibility.save-candidate"]');
   assert.equal(await adjust.isVisible(),true);
   assert.equal(await save.isVisible(),true);
   assert.match(await adjust.innerText(),/换一种鱼再比较/u);
   assert.match(await save.innerText(),/先保存备选/u);
   const extra=card.locator('[data-ui-block="compatibility-secondary-operations"]');
   assert.equal(await extra.count(),1);
   assert.equal(await extra.locator('summary').isVisible(),true);
   assert.equal(await extra.locator('[data-action-id="compatibility.edit-tank-size"]').isVisible(),false);
   await extra.locator('summary').click();
   assert.equal(await extra.locator('[data-action-id="compatibility.edit-tank-size"]').isVisible(),true);
   const water=page.locator('[data-ui-block="compatibility-reviewed-water-compare"]:visible');
   await water.waitFor();
   const sourceNote=await water.locator('[data-ui-block="compatibility-reviewed-water-why-pending"]').innerText();
   assert.match(sourceNote,/无法确认共同水质/u);
   assert.match(sourceNote,/迷你鹦鹉鱼.*品系身份仍待核验/u);
   assert.match(sourceNote,/金波子已审核/u);
   assert.match(sourceNote,/水温 24–28°C/u);
   assert.match(sourceNote,/pH 5–7.2/u);
   assert.equal(await water.locator('[data-condition-status="not_reviewed"]').count(),3);
   assert.equal(await page.locator('[data-action-id="compatibility.record-actual-stocking"]').count(),0);
   assert.deepEqual(errors,[]);
   results.push({width,pair:'迷你鹦鹉鱼＋金波子',decision:'insufficient_data',
    identitySpecificExplanation:true,reviewedGoldRamWaterVisible:true,
    knownTerritoryRiskVisible:true,actionHierarchyVisible:true,stockWrites:0,reactErrors:0});
   console.log('AQUA_HOME_MINI_PARROT_GOLD_RAM_REAL_CHROME_PASS',JSON.stringify(results.at(-1)));
  }finally{await ctx.close()}
 }
 console.log('AQUA_HOME_MINI_PARROT_GOLD_RAM_2_DEVICES_PASS');
}finally{await browser.close()}
