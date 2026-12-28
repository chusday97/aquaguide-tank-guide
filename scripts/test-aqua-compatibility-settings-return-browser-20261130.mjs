/** Isolated browser preview: update an existing tank's real parameters,
 * save and return to the exact fish pairing and aquarium. No livestock added.
 */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const base=process.env.AQUA_PREVIEW_URL||'http://127.0.0.1:3135';
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const errors=[];
try{
 const context=await browser.newContext({viewport:{width:1280,height:900},locale:'zh-CN'});
 const page=await context.newPage();
 page.setDefaultTimeout(25000);
 page.on('pageerror',e=>errors.push(e.message));
 // Only the isolated preview repository is used; never create a production tank.
 const url=base+'/compatibility?preview=interactive&source=tank-settings-return&tank=interactive-preview-tank&species=sp_0017,sp_0021';
 await page.goto(url,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>Boolean(localStorage.getItem('aquarium_app_state_v1')));
 await page.evaluate(()=>{
  const raw=localStorage.getItem('aquarium_app_state_v1');
  if(!raw)throw Error('missing isolated preview state');
  const state=JSON.parse(raw);
  if(state.aquariums?.[0]?.id!=='interactive-preview-tank')throw Error('not the isolated preview tank');
  state.aquariums[0].fishes=[];
  state.currentAquariumId='interactive-preview-tank';
  localStorage.setItem('aquarium_app_state_v1',JSON.stringify(state));
 });
 await page.reload({waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.querySelectorAll('[data-ui-block="compatibility-species-basic-card"]').length===2);
 const initial=await page.locator('[data-ui-block="compatibility-species-basic-card"]').evaluateAll(items=>items.map(el=>el.getAttribute('data-species-id')));
 assert.deepEqual(initial,['sp_0017','sp_0021'],'URL return parameters must restore exact species IDs');
 const water=page.locator('[data-action-id="compatibility.edit-tank-water"]');
 await water.waitFor({state:'visible'});
 await water.click();
 await page.waitForURL(u=>u.pathname==='/aquarium'&&u.hash==='#settings-parameters');
 let settingsUrl=new URL(page.url());
 const tank=settingsUrl.searchParams.get('tank'),returnTo=settingsUrl.searchParams.get('returnTo');
 assert.equal(tank,'interactive-preview-tank');
 assert.ok(returnTo?.includes('species=sp_0017%2Csp_0021'));
 assert.ok(returnTo?.includes('tank='+tank));
 await page.locator('[data-action-id="aquarium.direct-settings-open"]').click();
 const panel=page.locator('[data-surface="aquarium-right-settings"]');
 await panel.waitFor({state:'visible'});
 await panel.getByRole('button',{name:'26°C',exact:true}).click();
 await panel.getByRole('button',{name:'保存设置'}).click();
 await page.waitForURL(u=>u.pathname==='/encyclopedia'&&u.searchParams.get('source')==='tank-settings-return',{timeout:28000});
 await page.waitForFunction(()=>document.querySelectorAll('[data-ui-block="compatibility-species-basic-card"]').length===2);
 const restored=await page.locator('[data-ui-block="compatibility-species-basic-card"]').evaluateAll(items=>items.map(el=>el.getAttribute('data-species-id')));
 assert.deepEqual(restored,['sp_0017','sp_0021'],'same pair after saved tank conditions');
 const state=JSON.parse(await page.evaluate(()=>localStorage.getItem('aquarium_app_state_v1')||'{}'));
 const savedTank=(state.aquariums||[]).find(a=>a.id===tank);
 assert.ok(savedTank,'preview tank must exist after settings');
 assert.equal(String(savedTank.targetTemperature),'26','actual saved temperature must be reread');
 assert.equal((savedTank.fishes||[]).length,0,'no fish automatically added');
 await page.locator('[data-action-id="compatibility.edit-tank-size"]').click();
 await page.waitForURL(u=>u.pathname==='/aquarium'&&u.hash==='#settings-size');
 settingsUrl=new URL(page.url());
 assert.equal(settingsUrl.searchParams.get('tank'),tank,'size editor must target same tank');
 assert.deepEqual(errors,[]);
 console.log('AQUA_TANK_SETTINGS_SAVE_RETURN_RECOMPUTE_PASS '+JSON.stringify({tank:'isolated-preview-only',temperature:'26',speciesIds:restored,exactReturn:true,stockWrites:0,errors:0}));
 await context.close();
}finally{await browser.close();}
