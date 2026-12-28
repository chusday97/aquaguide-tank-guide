import assert from 'node:assert/strict';
import {chromium} from 'playwright';

// Use only the local preview's seeded aquarium. Do not persist any livestock.
const base=process.env.AQUA_PREVIEW_URL||'http://127.0.0.1:3135';
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const errors=[];
try{
  for(const width of [1280,390]){
    const context=await browser.newContext({viewport:{width,height:844},locale:'zh-CN'});
    const page=await context.newPage();page.setDefaultTimeout(25000);
    page.on('pageerror',e=>errors.push({width,error:e.message}));
    await page.goto(base+'/aquarium?preview=interactive',{waitUntil:'domcontentloaded'});
    const open=page.locator('button[title="记录生物入缸"]:visible');
    await open.waitFor(); await open.click();
    const drawer=page.locator('[data-collection-side-drawer]:visible');
    await drawer.waitFor();
    const input=drawer.getByPlaceholder('搜索鱼、虾、螺或拉丁学名…');
    await input.click();
    await input.evaluate(el=>{
      window.__drawerTypingAudit=[];
      ['blur','focus'].forEach(type=>el.addEventListener(type,()=>window.__drawerTypingAudit.push(type)));
      new MutationObserver(()=>{if(!document.contains(el))window.__drawerTypingAudit.push('remount')})
        .observe(document.body,{childList:true,subtree:true});
    });
    for(const char of '孔雀鱼'){
      await page.keyboard.insertText(char);
      assert.equal(await input.evaluate(el=>document.activeElement===el),true,
        'drawer must preserve input focus after each key');
    }
    assert.equal(await input.inputValue(),'孔雀鱼');
    const events=await page.evaluate(()=>window.__drawerTypingAudit);
    assert.deepEqual(events,[],'drawer effect must not steal focus or remount input');
    await input.fill('迷你鹦鹉鱼');
    assert.equal(await input.inputValue(),'迷你鹦鹉鱼');
    assert.equal(await input.evaluate(el=>document.activeElement===el),true);
    await page.keyboard.press('Escape');
    await drawer.waitFor({state:'hidden'});
    assert.equal(await open.evaluate(el=>document.activeElement===el),true,
      'focus restored once on actual drawer close');
    const tank=await page.evaluate(()=>JSON.parse(localStorage.getItem('aquarium_app_state_v1')||'{}')
      .aquariums?.[0]?.fishes?.length);
    assert.equal(tank,3,'typing/searching must never add a fish');
    console.log('AQUA_ADD_FISH_DRAWER_CONTINUOUS_TYPING_PASS',JSON.stringify({width,typed:'孔雀鱼',retyped:'迷你鹦鹉鱼',blurEvents:events.length,closedWithEscape:true,recordedFishUnchanged:tank}));
    // The aquarium settings editor is a distinct dialog; verify its numeric
    // input can be edited without losing focus, and never save test changes.
    await page.getByRole('button',{name:/编辑鱼缸资料/}).first().click();
    const settings=page.locator('[role="dialog"]:visible').first();
    await settings.waitFor();
    const temperature=settings.locator('input[type="number"]:visible').first();
    await temperature.click();
    await temperature.evaluate(el=>{
      window.__settingsFocusEvents=[];
      ['blur','focus'].forEach(name=>el.addEventListener(name,
        ()=>window.__settingsFocusEvents.push(name)));
    });
    await temperature.fill('26');
    assert.equal(await temperature.inputValue(),'26');
    assert.equal(await temperature.evaluate(el=>document.activeElement===el),true);
    assert.deepEqual(await page.evaluate(()=>window.__settingsFocusEvents),[]);
    await page.keyboard.press('Escape');
    await settings.waitFor({state:'hidden'});
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('aquarium_app_state_v1')||'{}')
      .aquariums?.[0]?.targetTemperature),'25',
      'testing settings must not save the draft');
    console.log('AQUA_AQUARIUM_SETTINGS_INPUT_STABILITY_PASS',
      JSON.stringify({width,typed:'26',blurEvents:0,persistedValue:'25',saved:false}));
    await context.close();
  }
  assert.deepEqual(errors,[]);
  console.log('AQUA_RESPONSIVE_SIDE_DRAWER_FOCUS_E2E_PASS');
}finally{await browser.close()}
