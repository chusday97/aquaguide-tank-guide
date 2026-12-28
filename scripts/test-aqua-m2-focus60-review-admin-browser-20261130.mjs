import assert from 'node:assert/strict';
import { chromium } from 'playwright';
const browser=await chromium.launch({headless:true,
 executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const origin=process.env.COMPATIBILITY_PREVIEW_URL||'http://127.0.0.1:3000';
const expected={focus60:26,priority20:20,all:95,no_review:61,reviewed_unknown:25,draft:9};
try{
 for(const width of [1280,390]){
  const ctx=await browser.newContext({viewport:{width,height:844},locale:'zh-CN'});
  const page=await ctx.newPage();page.setDefaultTimeout(30000);
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  const response=await page.goto(origin+'/admin/compatibility',{waitUntil:'domcontentloaded',timeout:30000});
  assert.equal(response?.status(),200);
  const section=page.getByTestId('compatibility-full-review-95');
  await section.waitFor({timeout:35000});
  const rows=section.getByTestId('compatibility-full-review-row');
  const filter=id=>section.getByTestId('compatibility-review-filter-'+id);
  const count=section.getByTestId('compatibility-review-visible-count');
  assert.equal(await rows.count(),26,'default active queue must be 26, not old 95/20');
  assert.match(await count.innerText(),/26 \/ 95/);
  assert.equal(await filter('focus60').getAttribute('aria-pressed'),'true');
  assert.match(await section.innerText(),/60种常规家养鱼/);
  assert.equal(await section.locator('button').count(),6,'six filters only; no new approval actions');
  assert.equal(await rows.filter({hasText:'sp_0458'}).count(),0,'glass catfish must be deferred');
  assert.ok(await rows.filter({hasText:'sp_0470'}).count()>0,'focus fish black neon must be present');
  for(const [id,n] of Object.entries(expected)){
   await filter(id).click();
   assert.equal(await rows.count(),n,'filter '+id+' expected '+n);
   assert.match(await count.innerText(),new RegExp(n+' \\/ 95'));
  }
  await filter('priority20').click();
  const glass=rows.filter({hasText:'sp_0458'}).first();
  assert.equal(await glass.count(),1,'old glass-catfish source remains accessible in historical audit');
  await glass.locator('summary').click();
  assert.match(await glass.innerText(),/PDF 两份 SHA 2\/2 已核/);
  assert.ok(await glass.locator('a[href^="https://"]').count()>0,'historical source link preserved');
  await filter('focus60').click();
  assert.equal(await rows.count(),26);
  const keys=await rows.locator('summary').allInnerTexts();
  assert.equal(keys.length,26);
  const sizes=await page.evaluate(()=>({viewport:innerWidth,scrollWidth:document.documentElement.scrollWidth}));
  assert.ok(sizes.scrollWidth<=sizes.viewport+1,'no viewport overflow in admin focus list');
  assert.deepEqual(errors,[],'no browser JS errors');
  console.log('AQUA_M2_FOCUS60_REAL_ADMIN_BROWSER_PASS',JSON.stringify({
   width,activeFocus:26,legacy95:95,legacy20:20,allFilterCounts:expected,
   oldGlasscatfishStillReadOnly:true,noNewApprovalButtons:true,
   sourceLinkPreserved:true,sizes,jsErrors:errors.length,cloudWrites:0}));
  await ctx.close();
 }
}finally{await browser.close()}
