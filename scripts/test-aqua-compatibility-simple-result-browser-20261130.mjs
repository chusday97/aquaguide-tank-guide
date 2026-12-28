import assert from 'node:assert/strict';
import {chromium} from 'playwright';

const base=process.env.COMPATIBILITY_PREVIEW_URL || 'http://127.0.0.1:3135';
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const errors=[];
const newPage=async(width,height)=>{
  const context=await browser.newContext({viewport:{width,height},locale:'zh-CN'});
  const page=await context.newPage();
  page.setDefaultTimeout(28000);
  page.on('pageerror',e=>errors.push({width,error:e.message}));
  await page.goto(base+'/compatibility',{waitUntil:'domcontentloaded'});
  await page.getByPlaceholder('搜索物种名称加入对撞测试...').waitFor();
  return {context,page};
};
const pick=async(page,name)=>{
  const search=page.getByPlaceholder('搜索物种名称加入对撞测试...');
  await search.fill(name);
  const option=page.getByRole('button',{name:new RegExp('^'+name+'\\s+.*选入对撞')}).first();
  await option.waitFor(); await option.click();
};
const checkBlocked=async(page)=>{
  const simple=page.locator('[data-ui-block="compatibility-simple-result"]:visible');
  await simple.waitFor();
  assert.equal(await simple.locator('h2').innerText(),'不建议一起养');
  assert.match(await simple.innerText(),/2 组明确冲突/);
  const reason=await simple.locator('[data-ui-block="compatibility-plain-reason"]').innerText();
  assert.match(reason,/水质硬度范围不重合/);
  assert.doesNotMatch(reason,/群体数量还不够|minimumGroupSize|群体数量不足/);
  const action=await simple.locator('[data-ui-block="compatibility-plain-action"]').innerText();
  assert.match(action,/移除红绿灯/);
  const remove=page.locator('[data-action-id="compatibility.remove-major-conflict"]');
  assert.match(await remove.innerText(),/移除红绿灯/);
  assert.equal(await page.locator('[data-action-id="compatibility.record-actual-stocking"]').count(),0,
    'clear block cannot offer stocking authorization');
  assert.equal(await page.getByText('风险后果与严重度').count(),0);
  assert.equal(await page.getByText('主要判断因素').count(),0);
  assert.equal(await page.getByText('具体规则说明').count(),0);
  const details=page.locator('[data-ui-block="compatibility-details"]');
  assert.equal(await details.getAttribute('open'),null,'detail should be collapsed by default');
  return {simple,details,remove};
};
try{
  const d=await newPage(1280,900);
  const gallery=d.page.locator('[data-ui-block="compatibility-candidate-gallery"]');
  await d.page.waitForFunction(()=>document.querySelectorAll('[data-ui-block="compatibility-candidate-gallery"] > button').length===24);
  assert.match(await gallery.innerText(),/迷你鹦鹉鱼/);
  for(const name of ['白云金丝','孔雀鱼','红绿灯'])await pick(d.page,name);
  let {simple,details,remove}=await checkBlocked(d.page);
  assert.match(await simple.innerText(),/3 种鱼的整体混养结果/);
  await details.locator('summary').click();
  const pairs=details.locator('[data-ui-block="compatibility-pair-card"]');
  assert.equal(await pairs.count(),3);
  const pairText=await pairs.allTextContents();
  assert.ok(pairText.filter(t=>t.includes('红绿灯')).length===2);
  assert.ok(pairText.filter(t=>t.includes('白云金丝')).length===2);
  assert.ok(pairText.filter(t=>t.includes('孔雀鱼')).length===2);
  assert.equal((await pairs.locator('span').allInnerTexts()).filter(label=>label.trim()==='不建议').length,2);
  const citations=details.locator('[data-ui-block="compatibility-evidence"] a[href^="https://"]');
  assert.ok(await citations.count()>=1,'cited original source links must remain accessible');
  console.log('AQUA_PLAIN_RESULT_3FISH_1PRIMARY_REASON_SOURCES_PASS',JSON.stringify({
    combinations:3,blocked:2,sources:await citations.count(),collapsedByDefault:true
  }));
  await d.page.locator('[data-action-id="compatibility.save-candidate"]').click();
  await d.page.getByText(/已保存为心仪备选/).waitFor();
  const saved=await d.page.evaluate(()=>{
    const state=JSON.parse(localStorage.getItem('aquarium_app_state_v1')||'{}');
    return {wish:state.wishlist||[],aquariums:state.aquariums||[]};
  });
  for(const id of ['sp_0434','sp_0436','sp_0431'])assert.ok(saved.wish.includes(id),'whole exploratory mix saved: '+id);
  assert.equal(saved.aquariums.some(tank=>(tank.fishes||[]).some(f=>['sp_0434','sp_0436','sp_0431'].includes(f.fishId))),false);
  await remove.click();
  await simple.locator('h2').waitFor();
  assert.match(await simple.innerText(),/2 种鱼的整体混养结果/);
  assert.equal(await d.page.locator('[data-action-id="compatibility.remove-major-conflict"]').count(),0);
  assert.doesNotMatch(await simple.locator('h2').innerText(),/不建议一起养/);
  console.log('AQUA_PLAIN_RESULT_ACTUAL_REMOVE_RECALCULATES_PASS',JSON.stringify({savedPreviewOnly:true,stockingUnchanged:true,removed:'sp_0431'}));
  await d.page.reload({waitUntil:'domcontentloaded'});
  await d.page.getByPlaceholder('搜索物种名称加入对撞测试...').waitFor();
  const savedAfter=await d.page.evaluate(()=>JSON.parse(localStorage.getItem('aquarium_app_state_v1')||'{}').wishlist||[]);
  for(const id of ['sp_0434','sp_0436','sp_0431'])assert.ok(savedAfter.includes(id),'wishlist must persist reload '+id);
  await d.context.close();

  const m=await newPage(390,844);
  for(const name of ['白云金丝','孔雀鱼','红绿灯'])await pick(m.page,name);
  await m.page.getByRole('button',{name:/查看诊断/}).last().click();
  const mobile=await checkBlocked(m.page);
  const overflow=await m.page.evaluate(()=>({view:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));
  assert.ok(overflow.scroll<=overflow.view+3,JSON.stringify(overflow));
  await mobile.details.locator('summary').click();
  assert.equal(await mobile.details.locator('[data-ui-block="compatibility-pair-card"]').count(),3);
  await m.page.locator('[data-action-id="compatibility.adjust-selection"]').click();
  await m.page.getByPlaceholder('搜索物种名称加入对撞测试...').waitFor({state:'visible'});
  console.log('AQUA_PLAIN_RESULT_390PX_MOBILE_PASS',JSON.stringify({scrollWidth:overflow.scroll,detailPairs:3,backToSelection:true}));
  await m.context.close();
  assert.deepEqual(errors,[],'No React runtime errors');
  console.log('AQUA_PLAIN_LANGUAGE_COMPATIBILITY_E2E_PASS');
}finally{await browser.close();}
