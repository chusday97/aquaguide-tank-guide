/** UI-only regression. Controlled local SSE model stub checks an ephemeral
 * composer-attached status in ACTUAL React at 390px and 1280px. It never
 * claims to validate science or replace the real ModelScope/NLI G3 gates.
 */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createAquaV2FrontendPreviewApp} from './serve-aqua-v2-frontend-preview';
import type {AquaV2ShadowEvent,AquaV2ShadowInput}
 from '../apps/api/src/aquarium-qa-v2-shadow';
process.env.DISABLE_HMR='true';
const sleep=(ms:number)=>new Promise<void>(resolve=>setTimeout(resolve,ms));
const question='水草旧叶变透明而新芽还在长，这是什么原因？';
const runner=async function*(input:AquaV2ShadowInput):
 AsyncGenerator<AquaV2ShadowEvent>{
 assert.equal(input.question,question);
 yield{type:'stage',stage:'retrieving'};
 await sleep(750);
 yield{type:'stage',stage:'checking_sources'};
 yield{type:'sources',sources:[]};
 await sleep(700);
 yield{type:'stage',stage:'generating'};
 await sleep(700);
 yield{type:'stage',stage:'reviewing_response'};
 await sleep(500);
 yield{type:'stage',stage:'completed'};
 yield{type:'result',mode:'general_unverified',
  text:'直接回答：目前只有半透明叶片这一现象，缺少能够直接证明具体原因的可信原文。\n下一步：观察变透明的范围是否继续扩大，记录实际变化。',citedSourceIds:[]};
};
const preview=await createAquaV2FrontendPreviewApp({
 enabled:true,runner,withVite:true,maxPreviewRequests:4});
const server=preview.app.listen(3136,'127.0.0.1');
const browser=await chromium.launch({headless:true,
 executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const rows:unknown[]=[];
try{
 for(const width of [390,1280]){
  const page=await browser.newPage({viewport:{width,height:844},locale:'zh-CN'});
  const errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:3136/care?focus=ask',
   {waitUntil:'domcontentloaded',timeout:32000});
  if(!await page.locator('[data-care-qa-panel]').count())
   await page.getByRole('button',{name:/Ask Aqua AI|症状搜索|AI 诊断/i})
    .first().click({timeout:16000});
  await page.locator('#care-qa-question').fill(question);
  const composer=page.locator('[data-care-qa-composer]');
  await composer.locator('button[type=submit]').click();
  const dock=page.locator('[data-care-qa-progress]');
  await dock.waitFor({state:'visible',timeout:10000});
  assert.equal(await page.locator('[data-care-qa-output] [data-care-qa-progress]').count(),
   0,'analysis must not consume chat message space');
  assert.equal(await composer.locator('[data-care-qa-status-docked]').count(),1);
  assert.equal(await page.locator('[data-care-qa-history] [data-care-qa-turn]').count(),0,
   'pending status must not be persisted as an assistant answer');
  assert.equal(await composer.locator('[data-care-qa-real-execution]').count(),0,
   'verbose stage timeline may only be inspected after a reply');
  const during=await page.evaluate(()=>{
   const out=document.querySelector('[data-care-qa-output]')!.getBoundingClientRect();
   const dock=document.querySelector('[data-care-qa-status-docked]')!.getBoundingClientRect();
   const compose=document.querySelector('[data-care-qa-composer]')!.getBoundingClientRect();
   return{dockTop:dock.top,composerTop:compose.top,outputTop:out.top,
    outputBottom:out.bottom,stage:document.querySelector('[data-care-qa-stage-live]')?.textContent?.trim()};
  });
  assert.ok(during.dockTop<=during.composerTop+1,
   'dock must sit on composer upper edge, outside message flow');
  assert.ok(during.stage);
  await dock.waitFor({state:'detached',timeout:20000});
  await page.locator('[data-care-qa-result]').waitFor({state:'visible',timeout:12000});
  assert.equal(await page.locator('[data-care-qa-history] [data-care-qa-turn]').count(),1);
  assert.equal(await page.locator('[data-care-qa-output] [data-care-qa-status-docked]').count(),0);
  const result=await page.locator('[data-care-qa-result]').innerText();
  assert.match(result,/直接回答/u);
  assert.ok(!errors.filter(x=>x!=='WebSocket closed without opened.').length,
   'no real page error');
  rows.push({width,during,
   finalTurnCount:await page.locator('[data-care-qa-history] [data-care-qa-turn]').count(),
   noStatusBubble:true,resultPreview:result.slice(0,185)});
  console.log('AQUA_UI_COMPOSER_PROGRESS_TEST',JSON.stringify(rows.at(-1)));
  await page.close();
 }
 assert.equal(rows.length,2);
}finally{
 await browser.close();
 await new Promise<void>(resolve=>server.close(()=>resolve()));
 await preview.close();
}
