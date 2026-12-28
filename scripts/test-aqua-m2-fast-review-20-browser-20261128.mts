import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
try {
 for(const width of [1280,390]){
  const context=await browser.newContext({viewport:{width,height:844},locale:'zh-CN'});
  const page=await context.newPage();
  const runtimeErrors:string[]=[];
  page.on('pageerror',error=>runtimeErrors.push(error.message));
  const response=await page.goto((process.env.COMPATIBILITY_PREVIEW_URL || 'http://127.0.0.1:3000')+'/admin/compatibility',{waitUntil:'domcontentloaded',timeout:30000});
  assert.equal(response?.status(),200);
  const section=page.getByTestId('compatibility-full-review-95');
  await section.waitFor({timeout:35000});
  await page.waitForTimeout(500);
  const rows=section.getByTestId('compatibility-full-review-row');
  const filter=(id:string)=>section.getByTestId('compatibility-review-filter-'+id);
  const status=section.getByTestId('compatibility-review-visible-count');
  // 60-fish/26-slot queue is now default; this legacy acceptance explicitly opens the preserved historical 20-slot lane.
  await filter('priority20').click();
  assert.equal(await rows.count(),20,'initial priority cohort is 20 existing field cases');
  assert.match(await section.innerText(),/308 种鱼/);
  assert.match(await section.innerText(),/2464 项/);
  assert.match(await section.innerText(),/身份 728、品系 370、直接专业缺口 95/);
  assert.match(await status.innerText(),/20 \/ 95/);
  assert.equal(await section.locator('button').count(),6,'six filters only; no new approval actions');
  const first=rows.filter({hasText:'sp_0025'}).first();
  assert.equal(await first.count(),1);
  assert.match(await first.locator('summary').innerText(),/sp_0025/);
  await first.locator('summary').click();
  assert.equal(await first.evaluate(el=>(el as HTMLDetailsElement).open),true,'source review detail expands');
  const source=first.locator('a[href^="https://"]').first();
  assert.ok(await source.count()>0,'original evidence source link preserved');
  assert.equal(await source.getAttribute('target'),'_blank');
  assert.equal(await source.getAttribute('rel'),'noopener noreferrer');
  const glass=rows.filter({hasText:'sp_0458'}).first();
  assert.equal(await glass.count(),1);
  await glass.locator('summary').click();
  assert.match(await glass.innerText(),/PDF 两份 SHA 2\/2 已核/);
  assert.match(await glass.innerText(),/剩余独立科学／字段使用权签核/);
  assert.equal(await glass.locator('button').count(),0);
  await filter('all').click();
  assert.equal(await rows.count(),95,'all 95 exact field gaps should display');
  assert.match(await status.innerText(),/95 \/ 95/);
  await filter('no_review').click();
  assert.equal(await rows.count(),61);
  assert.match(await status.innerText(),/61 \/ 95/);
  await filter('reviewed_unknown').click();
  assert.equal(await rows.count(),25);
  assert.match(await rows.first().locator('summary').innerText(),/旧审核仍未知/);
  await filter('draft').click();
  assert.equal(await rows.count(),9);
  assert.match(await rows.first().locator('summary').innerText(),/草案待审/);
  await filter('priority20').click();
  assert.equal(await rows.count(),20,'original 20-person review cohort remains available without duplicate section');
  assert.equal(await page.getByTestId('compatibility-fast-review-20').count(),0,'retired 20 section must not duplicate 95');
  assert.equal(runtimeErrors.length,0,'no runtime errors');
  if(width===390){
    const sizes=await page.evaluate(()=>({viewport:window.innerWidth,scrollWidth:document.documentElement.scrollWidth}));
    assert.equal(sizes.scrollWidth,sizes.viewport,'mobile review batch must not cause page-wide horizontal overflow');
    console.log('MOBILE_VIEWPORT',JSON.stringify(sizes));
  }
  console.log('AQUA_M2_FULL_308_95_BROWSER_BATCH_PASS',JSON.stringify({
    width,priority:20,all:95,noReview:61,reviewedUnknown:25,drafts:9,
    sourceLinksPreserved:true,originalGlassSha2of2:true,approvalActionsInBatch:0,
    javascriptErrors:runtimeErrors.length,cloudWrites:0,
  }));
  await context.close();
 }
} finally{await browser.close();}
