/** Aqua M2 home-aquarium product acceptance on the real existing local
 * compatibility UI. Species-only judgement is not stocking approval. */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';

const base=process.env.AQUA_PREVIEW_URL||'http://127.0.0.1:3135';
const browser=await chromium.launch({headless:true,
 executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const cases=[
 {width:390,names:['宝莲灯','熊猫鼠'],expected:'需要谨慎',reason:/pH.{0,30}边界|边界.{0,30}pH/u,action:/已审核 pH 范围只有边界交集/u},
 {width:1280,names:['迷你鹦鹉鱼','天使鱼（神仙鱼）'],expected:'需要谨慎',reason:/领地|追鳍/u,action:/追逐或咬鳍|优先分缸/u},
 {width:390,names:['孔雀鱼','公子小丑'],expected:'不建议一起养',reason:/淡水|海水/u,action:/淡水和海水不可混养/u},
 {width:1280,names:['红绿灯','熊猫鼠','红鼻剪刀'],expected:'需要谨慎',reason:/最低群体数量|群体要求/u,action:/红绿灯当前选定1条、已审最低要求8条.*熊猫鼠当前选定1条、已审最低要求6条.*红鼻剪刀当前选定1条、已审最低要求10条/u},
];
const records=[];
const escapeRegExp=s=>s.replace(/[.*+?^$()|[\]{}]/g,'\\$&');
async function select(page,name){
 const input=page.getByPlaceholder('搜索物种名称加入对撞测试...');
 await input.fill(name);
 await page.getByRole('button',{name:new RegExp('^'+escapeRegExp(name)+'\\s+.*选入对撞')}).first().click();
}
try{
 for(const c of (process.env.AQUA_CASE_INDEX !== undefined ? [cases[Number(process.env.AQUA_CASE_INDEX)]] : cases)){
  const context=await browser.newContext({viewport:{width:c.width,height:860},locale:'zh-CN'});
  // Do not mistake slow cold Vite startup on a busy Mac for a product failure.
  const page=await context.newPage();page.setDefaultTimeout(65000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  try{
   await page.goto(base+'/compatibility',{waitUntil:'domcontentloaded'});
   for(const name of c.names)await select(page,name);
   if(c.width<500)await page.getByRole('button',{name:/查看诊断/}).last().click();
   const card=page.locator('[data-ui-block="compatibility-simple-result"]:visible');
   await card.waitFor();
   const visible=await card.innerText();
   assert.ok(visible.includes(c.expected),'unexpected verdict '+JSON.stringify({names:c.names,visible:visible.slice(0,310)}));
   assert.match(visible,c.reason,'source-based reason must be visible');
   assert.match(visible,/为什么？/u);
   assert.match(visible,/怎么调整？/u);
   assert.match(await card.locator('[data-ui-block="compatibility-plain-action"]').innerText(),c.action,'next step must address reviewed primary cause');
   assert.match(visible,/保存备选（不入缸）/u);
   assert.equal(await page.locator('[data-action-id="compatibility.record-actual-stocking"]').count(),0);
   if(c.names.length===3)assert.match(visible,/3 组配对/u);
   const operations=card.locator('[data-ui-block="compatibility-action-panel"]');
   assert.equal(await operations.count(),1);
   assert.equal(await operations.locator('[data-action-id="compatibility.save-candidate"]').count(),1);
   assert.deepEqual(errors,[]);
   records.push({width:c.width,names:c.names,verdict:c.expected,
    riskReasonVisible:true,actionableNextStepVisible:true,
    wishlistNotStocking:true,pairCount:c.names.length===3?3:1,errors:0});
   console.log('HOME_AQUARIUM_REAL_PAIR_TRIO_UI_PASS',JSON.stringify(records[records.length-1]));
  }finally{await context.close()}
 }
 console.log('AQUA_M2_HOME_REAL_TWO_THREE_FISH_UI_ACCEPTANCE_PASS',JSON.stringify(records));
}finally{await browser.close()}
