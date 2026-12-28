/** G3 direct live 3135 React acceptance: original quote–cause guard.
 * No test model, no fetch interception or 3136 redirection.
 * The source-specific facts are asserted as citations, NOT as individual
 * diagnosis, prevalence, expert signoff or physical-action authorization.
 */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const url='http://127.0.0.1:3135/care?focus=ask';
const tests=[
 {id:'filter-cause',question:'过滤桶出水比以前明显减弱，但缸水还很清澈，可能有哪些原因？',
  follow:false,source:'aquariumcoop.com',must:/过滤器|滤桶|出水/u},
 {id:'filter-followup',question:'补充：过去一周出水逐渐变弱，缸水仍清澈，接下来优先核对什么？',
  follow:true,source:'aquariumcoop.com',must:/过去一周|出水逐渐变弱/u},
 {id:'shrimp-cause',question:'鱼缸里的米虾看到较大的鱼靠近就钻进石缝，但平时会出来觅食，可能为什么？',
  follow:false,source:'aqueon.com',must:/大鱼|较大鱼类|捕食|虾/u},
 {id:'plant-cause',question:'刚买的水草叶片边缘透明，根部还在长，可能是什么原因？',
  follow:false,source:'buceplant.com',must:/融叶|半透明/u},
 {id:'pump-cause',question:'鱼缸气泵间歇发出哒哒声，气泡量却没有明显变化，这是什么原因？',
  follow:false,source:'jbl.de',must:/振动|柜体|碰到/u},
] as const;
const browser=await chromium.launch({headless:true});
const rows:Array<Record<string,unknown>>=[];
try{
 const page=await browser.newPage({viewport:{width:390,height:844},locale:'zh-CN'});
 const errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url,{waitUntil:'domcontentloaded',timeout:35000});
 if(!await page.locator('[data-care-qa-panel]').count()){
  await page.getByRole('button',{name:/Ask Aqua AI|症状搜索|AI 诊断/i})
   .first().click({timeout:15000});
 }
 await page.locator('[data-care-qa-panel]').waitFor({timeout:20000});
 for(const entry of tests){
  if(!entry.follow){
   const clear=page.locator('[data-care-qa-new-conversation]');
   if(await clear.count())await clear.click();
   await page.waitForFunction(()=>document.querySelectorAll(
    '[data-care-qa-history] [data-care-qa-turn]').length===0);
  }
  const previous=await page.locator('[data-care-qa-history] [data-care-qa-turn]').count();
  await page.locator('#care-qa-question').fill(entry.question);
  const reqP=page.waitForRequest(r=>r.url()==='http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream'
   &&r.method()==='POST',{timeout:30000});
  const resP=page.waitForResponse(r=>r.url()==='http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream'
   &&r.request().method()==='POST',{timeout:30000});
  const started=Date.now();
  await page.locator('[data-care-qa-composer] button[type=submit]').click();
  const req=await reqP;const res=await resP;
  await page.waitForFunction((oldCount:number)=>
   !document.querySelector('[data-care-qa-progress]')
   &&(document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length>oldCount
    ||Boolean(document.querySelector('[data-care-qa-panel] [role="alert"]'))),
    previous,{timeout:62000});
  const created=await page.locator('[data-care-qa-history] [data-care-qa-turn]').count()-previous;
  const answer=created>0?(await page.locator('[data-care-qa-result]').last().innerText()):'';
  const urls=created>0?await page.locator('[data-care-qa-result]').last()
   .locator('[data-care-qa-cited-sources] a')
   .evaluateAll(links=>links.map(a=>a.getAttribute('href')??'')):[];
  const row={id:entry.id,http:res.status(),history:req.postDataJSON()?.history?.length??null,
   created,sourceUrls:urls,elapsedMs:Date.now()-started,
   answer:answer.slice(0,900)};
  rows.push(row);console.log('AQUA_G3_ACTUAL3135_CAUSE',JSON.stringify(row));
  assert.equal(row.http,200,entry.id);
  assert.equal(row.history,entry.follow?2:0);
  assert.equal(created,1,'Visible result required: '+entry.id);
  assert.match(answer,entry.must);
  assert.ok(urls.some(link=>link.includes(entry.source)),
   'The cited original URL must survive UI rendering: '+entry.id);
  assert.doesNotMatch(answer,/内部线圈损坏|确诊|已经证明.*本缸/u);
 }
 const appErrors=errors.filter(x=>x!=='WebSocket closed without opened.');
 assert.deepEqual(appErrors,[]);
 console.log('AQUA_G3_ACTUAL3135_VERIFIED_SOURCE_AND_FOLLOWUP_PASS',
  JSON.stringify({n:rows.length,histories:rows.map(x=>x.history),
   withSource:rows.map(x=>(x.sourceUrls as string[]).length),appErrors:0}));
}finally{await browser.close();}
