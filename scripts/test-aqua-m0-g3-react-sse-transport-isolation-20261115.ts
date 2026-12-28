/** Isolate actual React -> POST -> SSE progress/result -> React completion.
 * A deterministic runner is a transport test fixture, NOT a production
 * generated answer or a source-fact authority. Model calls: zero.
 */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createAquaV2FrontendPreviewApp} from './serve-aqua-v2-frontend-preview';
import type {AquaV2ShadowEvent} from '../apps/api/src/aquarium-qa-v2-shadow';
const events:{name:string;ms:number}[]=[];
const start=Date.now();
const fixture=async function*():AsyncGenerator<AquaV2ShadowEvent>{
 yield{type:'stage',stage:'retrieving'};
 await new Promise<void>(r=>setTimeout(r,150));
 yield{type:'sources',sources:[{
  id:'S1',knowledgeId:'species:sp_0431:socialBehavior',
  title:'传输链路验证资料',sourceIds:['transport-fixture-only'],
  reviewStatus:'reviewed',sourceOrigin:'canonical',sourceLinks:[]
 }]};
 yield{type:'stage',stage:'verifying_claims'};
 yield{type:'result',mode:'retrieved_context_plus_general',
  text:'这是一条只用于校验浏览器SSE展示状态的受控测试结果 [S1]。',
  citedSourceIds:['S1']};
};
const preview=await createAquaV2FrontendPreviewApp({
 enabled:true,withVite:true,maxPreviewRequests:2,runner:fixture,
 onLegacyEventForTesting:(name)=>events.push({name,ms:Date.now()-start})
});
const server=preview.app.listen(3143,'127.0.0.1');
const browser=await chromium.launch({headless:true,
 executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},locale:'zh-CN'});
 const pageErrors:string[]=[];
 page.on('pageerror',e=>pageErrors.push(e.message));
 await page.route('**/*',route=>{
  const url=route.request().url();
  if(url.endsWith('/api/v1/aquarium-qa/ask/stream')&&route.request().method()==='POST')
   return route.continue({url:'http://127.0.0.1:3143/api/v1/aquarium-qa/ask/stream'});
  if(/^http:\/\/(?:localhost|127\.0\.0\.1):(?:3000|3135|3136|3143)\//u.test(url)
   ||url.startsWith('data:')||url.startsWith('blob:'))return route.continue();
  return route.abort('blockedbyclient');
 });
 await page.goto('http://127.0.0.1:3143/care?focus=ask',
  {waitUntil:'domcontentloaded',timeout:30000});
 if(!await page.locator('[data-care-qa-panel]').count())
  await page.getByRole('button',{name:/Ask Aqua AI|症状搜索|AI 诊断/i})
   .first().click({timeout:14000});
 await page.locator('[data-care-qa-panel]').waitFor({timeout:16000});
 await page.locator('#care-qa-question').fill('这个是浏览器传输测试，不参与专业评测吗？');
 const resultP=page.waitForResponse(x=>x.url().endsWith('/api/v1/aquarium-qa/ask/stream')
  &&x.request().method()==='POST',{timeout:13000});
 await page.locator('[data-care-qa-composer] button[type=submit]').click();
 const response=await resultP;
 await page.waitForFunction(()=>!document.querySelector('[data-care-qa-progress]')
  &&document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length===1,
  undefined,{timeout:14000});
 const answer=await page.locator('[data-care-qa-result]').innerText();
 const diagnostic={http:response.status(),durationMs:Date.now()-start,
  eventNames:events.map(e=>e.name),pageErrors,hasRenderedAnswer:answer.includes('受控测试结果'),
  errorVisible:await page.locator('[data-care-qa-panel] [role=alert]').count()>0,
  progressGone:await page.locator('[data-care-qa-progress]').count()===0,
  turnCount:await page.locator('[data-care-qa-turn]').count()};
 console.log('AQUA_G3_REACT_SSE_TRANSPORT_FAST_FIXTURE',JSON.stringify(diagnostic));
 assert.equal(diagnostic.http,200);
 assert.ok(events.some(e=>e.name==='result'));
 assert.equal(diagnostic.hasRenderedAnswer,true);
 assert.equal(diagnostic.progressGone,true);
 assert.equal(diagnostic.turnCount,1);
 assert.equal(diagnostic.errorVisible,false);
 assert.deepEqual(pageErrors.filter(e=>e!=='WebSocket closed without opened.'),[],
  'development-only Vite HMR socket conflict is not an SSE rendering failure');
}finally{
 await browser.close();
 await new Promise<void>(r=>server.close(()=>r()));
 await preview.close();
}
