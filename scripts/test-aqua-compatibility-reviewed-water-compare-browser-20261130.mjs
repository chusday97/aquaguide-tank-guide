import assert from 'node:assert/strict';
import { chromium } from 'playwright';
const base=process.env.AQUA_PREVIEW_URL||'http://127.0.0.1:3135';
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const errors=[];
const newPage=async(width)=>{
  const context=await browser.newContext({viewport:{width,height:844},locale:'zh-CN'});
  const page=await context.newPage();page.setDefaultTimeout(28000);
  page.on('pageerror',e=>errors.push({width,error:e.message}));
  await page.goto(base+'/compatibility',{waitUntil:'domcontentloaded'});
  await page.getByPlaceholder('搜索物种名称加入对撞测试...').waitFor();
  return{context,page};
};
const add=async(page,name)=>{
  const search=page.getByPlaceholder('搜索物种名称加入对撞测试...');
  await search.fill(name);
  await page.getByRole('button',{name:new RegExp('^'+name+'\\s+.*选入对撞')}).first().click();
};
const rows=async(page)=>{
  const root=page.locator('[data-ui-block="compatibility-reviewed-water-compare"]:visible');
  await root.waitFor();
  return await root.locator('[data-condition-field]').evaluateAll(elements=>elements.map(el=>({
    key:el.getAttribute('data-condition-field'),status:el.getAttribute('data-condition-status'),
    text:el.textContent?.replace(/\s+/g,' ').trim()
  })));
};
const expected={
  temperature:{status:'shared_range',text:'20–22°C'},
  ph:{status:'boundary_only',text:'仅 7.0 相接'},
  gh:{status:'no_overlap',text:'无共同范围'}
};
const checkThree=async(page)=>{
  const cards=page.locator('[data-ui-block="compatibility-species-basic-card"]');
  assert.equal(await cards.count(),3);
  const compare=page.locator('[data-ui-block="compatibility-reviewed-water-compare"]:visible');
  const verdict=page.locator('[data-ui-block="compatibility-simple-result"]:visible');
  await verdict.waitFor();
  const cardsBox=await cards.last().boundingBox(),compBox=await compare.boundingBox(),
    verdictBox=await verdict.boundingBox();
  assert.ok(cardsBox&&compBox&&verdictBox&&cardsBox.y+cardsBox.height<=compBox.y+2&&compBox.y+compBox.height<=verdictBox.y+2,
    'fish basics -> verified comparisons -> original overall verdict in that order');
  const got=await rows(page);
  for(const condition of got){
    assert.equal(condition.status,expected[condition.key].status,condition.key);
    assert.match(condition.text,new RegExp(expected[condition.key].text),condition.key);
  }
  assert.equal(await verdict.locator('h2').innerText(),'不建议一起养');
  assert.match(await verdict.locator('[data-ui-block="compatibility-plain-reason"]').innerText(),/水质硬度范围不重合/);
  assert.match(await verdict.locator('[data-ui-block="compatibility-plain-action"]').innerText(),/移除红绿灯/);
  assert.equal(await verdict.locator('[data-ui-block="compatibility-details"]').getAttribute('open'),null);
  assert.equal(await page.locator('[data-action-id="compatibility.record-actual-stocking"]').count(),0,
    'existing hard blocks must not allow actual stocking');
  return got;
};
try{
 for(const width of [1280,390]){
  const {page,context}=await newPage(width);
  for(const name of ['白云金丝','孔雀鱼','红绿灯'])await add(page,name);
  if(width===390)await page.getByRole('button',{name:/查看诊断/}).last().click();
  const got=await checkThree(page);
  console.log('AQUA_3FISH_BASICS_COMPARE_VERDICT_ORDER_PASS',JSON.stringify({width,conditions:got}));
  const details=page.locator('[data-ui-block="compatibility-details"]');
  await details.locator('summary').click();
  assert.equal(await details.locator('[data-ui-block="compatibility-pair-card"]').count(),3,
    'all three pair decisions remain available behind details');
  assert.ok(await details.locator('a[href^="https://"]').count()>0,'original sources remain available');
  if(width===1280){
    await page.locator('[data-action-id="compatibility.save-candidate"]').click();
    await page.getByText(/已保存为心仪备选/).waitFor();
    const wish=await page.evaluate(()=>JSON.parse(localStorage.getItem('aquarium_app_state_v1')||'{}').wishlist||[]);
    for(const id of ['sp_0434','sp_0436','sp_0431'])
      assert.ok(wish.includes(id),'draft wishlist must include entire selected set '+id);
    // Finish dynamic re-evaluation before page reload; the user's search
    // selections may also be restored asynchronously from same-tab state.
  }
  await page.locator('[data-action-id="compatibility.remove-major-conflict"]').click();
  const two=await rows(page);
  assert.deepEqual(two.map(r=>[r.key,r.status]),[
    ['temperature','shared_range'],['ph','shared_range'],['gh','shared_range']]);
  assert.match(two.find(r=>r.key==='gh').text,/9–19 dGH/);
  assert.equal(await page.locator('[data-ui-block="compatibility-species-basic-card"]').count(),2);
  assert.doesNotMatch(await page.locator('[data-ui-block="compatibility-simple-result"] h2').innerText(),/不建议一起养/);
  console.log('AQUA_3TO2_REMOVE_RECOMPUTE_SHARED_CONDITIONS_PASS',JSON.stringify({width,conditions:two}));
  await page.locator('[data-action-id="compatibility.adjust-selection"]').click();
  await add(page,'红绿灯');
  await add(page,'迷你鹦鹉鱼');
  if(width===390)await page.getByRole('button',{name:/查看诊断/}).last().click();
  const four=await rows(page);
  const gh=four.find(r=>r.key==='gh');
  assert.equal(gh.status,'no_overlap');
  assert.match(gh.text,/已审部分冲突/);
  for(const field of ['temperature','ph'])assert.equal(four.find(r=>r.key===field).status,'not_reviewed');
  assert.equal(await page.locator('[data-ui-block="compatibility-species-basic-card"]').count(),4);
  await page.locator('[data-ui-block="compatibility-details"] summary').click();
  assert.equal(await page.locator('[data-ui-block="compatibility-pair-card"]').count(),6);
  const overflow=await page.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));
  assert.ok(overflow.scroll<=overflow.width+3,'no horizontal mobile overflow '+JSON.stringify(overflow));
  console.log('AQUA_4FISH_UNREVIEWED_CANNOT_HIDE_APPROVED_CONFLICT_PASS',JSON.stringify({width,conditions:four,pairs:6,overflow}));
  if(width===1280){
    await page.reload({waitUntil:'domcontentloaded'});
    const retained=await page.evaluate(()=>JSON.parse(localStorage.getItem('aquarium_app_state_v1')||'{}').wishlist||[]);
    for(const id of ['sp_0434','sp_0436','sp_0431'])
      assert.ok(retained.includes(id),'wishlist persisted across reload '+id);
    console.log('AQUA_3FISH_DRAFT_SAVE_REFRESH_NO_TANK_MUTATION_PASS');
  }
  await context.close();
 }
 assert.deepEqual(errors,[]);
 console.log('AQUA_COMPATIBILITY_REVIEWED_WATER_CONDITIONS_REAL_BROWSER_E2E_PASS');
}finally{await browser.close();}
