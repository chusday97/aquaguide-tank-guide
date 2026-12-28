import assert from 'node:assert/strict';
import {chromium} from 'playwright';

const base=process.env.AQUA_CARE_BROWSER_BASE_URL||'http://127.0.0.1:3000';
const browser=await chromium.launch({headless:true});
try{
 for(const locale of ['zh-CN','en']){
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(language=>localStorage.setItem('aquaguide_locale',language),locale);
  await page.goto(base+'/care',{waitUntil:'domcontentloaded',timeout:30000});
  const qa=page.locator('[data-care-qa-panel]');
  await qa.waitFor({timeout:15000});
  assert.equal(await qa.getByRole('button',{name:/搜索指南|Search guides/}).count(),0,'one Ask Aqua submit button');
  const map=page.locator('[data-care-guide-map]');await map.waitFor();
  assert.equal(await map.locator('[data-care-map-area]').count(),6);
  assert.equal(await page.locator('[data-care-map-guides] [data-care-map-guide]').count(),3);
  assert.equal(await page.locator('#care-results').getAttribute('data-care-result-count'),'34','published illustrated guides are always visible');
  assert.equal(await page.getByText(/再确认一个现象|One more choice/).count(),0,'old interactive diagnosis wizard removed');
  for(const id of ['water_surface','filter','livestock','plants','substrate','water_body']){
   await map.locator('[data-care-map-area='+id+']').click();
   assert.ok((await page.locator('[data-care-map-guides] [data-care-map-guide]').count())>0,id);
  }
  await map.locator('[data-care-map-area=filter]').click();
  await map.locator('[data-care-map-guide=care_19]').click();
  await page.locator('.care-split-drawer').waitFor({timeout:12000});
  assert.match(await page.locator('.care-split-drawer').innerText(),/滤材|Filter/);
  assert.ok(await page.locator('.care-split-drawer [data-care-static-guide] [data-care-static-step]').count()>=2,'guide steps must be visible without clicking Next');
  assert.equal(await page.locator('.care-split-drawer [data-care-interactive-stepper]').count(),0,'old stepper must not appear');
  assert.equal(await page.locator('.care-split-drawer [data-care-assessment-result]').count(),0,'old assessment wizard removed');
  await page.keyboard.press('Escape');
  const legacy=page.locator('#care-search');
  await legacy.locator('summary').click();
  const input=legacy.locator('input').first();
  await input.fill('这一句话不会命中任何已有养护指南文章标题的超长搜索条件');
  await page.locator('#care-results').waitFor();
  assert.equal(await page.locator('#care-results').getAttribute('data-care-search-fallback'),'true');
  assert.ok(Number(await page.locator('#care-results').getAttribute('data-care-result-count'))>0,'legacy exact search should never be a zero-guide dead end');
  await page.keyboard.press('Escape');
  await qa.locator('textarea').fill('鱼缸绿水怎么办');
  await qa.locator('button[type=submit]').click();
  const answer=qa.locator('[data-care-qa-result]');
  await answer.waitFor({timeout:12000});
  assert.match(await answer.innerText(),/绿水|水变绿|green water|Green water/);
  assert.ok(await answer.getByRole('button',{name:/完整养护指南|Open full care guide/}).count()>=1,'direct source guide recommendation shown under answer');
  assert.equal(await qa.locator('[data-care-qa-trace] li').filter({hasText:/联网查找|Searching external/}).count(),0);
  assert.deepEqual(errors,[]);
  console.log('CARE_KB_FIRST_SINGLE_ENTRY_PASS '+locale+' mobile map six guide groups, 34 published articles, nonzero old-search fallback, direct KB answer + guide');
  await page.close();
 }
}finally{await browser.close()}
