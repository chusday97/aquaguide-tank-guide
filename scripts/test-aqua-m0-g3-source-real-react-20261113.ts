/** Local real React+Qwen one-question G3 source rewrite test.
 * A local browser proof, NOT scientific signoff or production release.
 */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createAquaV2FrontendPreviewApp} from './serve-aqua-v2-frontend-preview';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
process.env.DISABLE_HMR='true';
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
process.env.AQUA_M0_GROUNDED_NATURAL_WRITER_PILOT='1';
const trace:any[]=[];
const preview=await createAquaV2FrontendPreviewApp({
 enabled:true,withVite:true,runner:createAquaM0TypedRunner({onTrace:e=>trace.push(e)}),
 maxPreviewRequests:2,
});
const server=preview.app.listen(3136,'127.0.0.1');
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},locale:'zh-CN'});
 const errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',route=>{
  const u=route.request().url();
  if(u==='http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream')
   return route.continue({url:'http://127.0.0.1:3136/api/v1/aquarium-qa/ask/stream'});
  if(/^http:\/\/(?:127\.0\.0\.1|localhost):(?:3000|3135|3136)\//u.test(u)
   ||u.startsWith('data:')||u.startsWith('blob:'))return route.continue();
  return route.abort('blockedbyclient');
 });
 await page.goto('http://127.0.0.1:3136/care?focus=ask',{waitUntil:'domcontentloaded',timeout:40000});
 if(!await page.locator('[data-care-qa-panel]').count())
  await page.getByRole('button',{name:/Ask Aqua AI|症状搜索|AI 诊断/i}).first().click({timeout:15000});
 await page.locator('[data-care-qa-panel]').waitFor({timeout:19000});
 const question='迷你鹦鹉鱼一直不产卵，我应该先观察哪些繁殖迹象？';
 await page.locator('#care-qa-question').fill(question);
 const responseP=page.waitForResponse(x=>
  x.url().includes('/api/v1/aquarium-qa/ask/stream')&&x.request().method()==='POST',{timeout:45000});
 await page.locator('[data-care-qa-composer] button[type=submit]').click();
 const response=await responseP;
 try{await page.waitForFunction(()=>
  !document.querySelector('[data-care-qa-progress]') &&
  (document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length>0
   ||Boolean(document.querySelector('[data-care-qa-panel] [role="alert"]'))),
   undefined,{timeout:45000});}catch{}
 const answer=await page.locator('[data-care-qa-result]').last().innerText().catch(()=>'');
 const alert=await page.locator('[data-care-qa-panel] [role="alert"]').last().innerText().catch(()=>'');
 const sources=await page.locator('[data-care-qa-result]').last()
  .locator('[data-care-qa-cited-sources] a').count();
 const events=trace.filter(x=>x.stage==='source_first_grounded_natural_writer')
  .map(x=>x.detail);
 const row={http:response.status(),answer:answer.slice(0,1200),alert,
  sourceLinks:sources,writerEvents:events,
  pageJsErrors:errors.filter(x=>x!=='WebSocket closed without opened.')};
 console.log('AQUA_G3_SOURCE_REAL_REACT',JSON.stringify(row));
 assert.equal(response.status(),200);
 assert.equal(alert,'');
 assert.ok(answer.length>45);
 assert.match(answer,/产卵|鱼卵|配对|巢位/u);
 assert.ok(sources>=1);
 assert.equal(row.pageJsErrors.length,0);
 assert.equal(events.length,1,'source writer pilot should be attempted once');
}finally{
 await browser.close();
 await new Promise<void>(resolve=>server.close(()=>resolve()));
 await preview.close();
}
