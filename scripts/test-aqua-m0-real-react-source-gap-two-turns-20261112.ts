import assert from 'node:assert/strict';
import {chromium} from 'playwright';

const browser=await chromium.launch({headless:true});
try{
 const ctx=await browser.newContext({viewport:{width:390,height:844}});
 const page=await ctx.newPage(),errors:string[]=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.route('**/*',route=>{
  const url=route.request().url();
  if(/^http:\/\/(?:127\.0\.0\.1|localhost):(?:3000|3135)\//u.test(url)
   ||url.startsWith('data:')||url.startsWith('blob:'))return route.continue();
  return route.abort('blockedbyclient');
 });
 await page.goto('http://127.0.0.1:3000/care?focus=ask',
  {waitUntil:'domcontentloaded',timeout:40000});
 if(!await page.locator('[data-care-qa-panel]').count())
  await page.getByRole('button',{name:/Ask Aqua AI|症状搜索|AI 诊断/i}).first().click({timeout:17000});
 await page.locator('[data-care-qa-panel]').waitFor({timeout:17000});
 const endpoint='http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream';
 const original='鱼缸水泵出水处出现很多细小气泡，但水体清澈。可能有哪些情况？我先观察什么？';
 const started=Date.now();
 await page.locator('#care-qa-question').fill(original);
 const firstResp=page.waitForResponse(x=>x.url()===endpoint&&x.request().method()==='POST',{timeout:69000});
 await page.locator('[data-care-qa-composer] button[type=submit]').click();
 const first=await firstResp;
 await page.waitForFunction(()=>
  document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length>=1
  &&!document.querySelector('[data-care-qa-progress]'),undefined,{timeout:69000});
 const firstAnswer=await page.locator('[data-care-qa-result]').last().innerText();
 assert.ok(firstAnswer.length>80,'source gap should not be an empty error card');
 assert.match(firstAnswer,/尚无直接核验的来源|未获RAG来源核验|没有直接支持|一般假设/u);
 assert.equal(await page.locator('[data-care-qa-result] [data-care-qa-unverified-source]').count(),1);
 assert.ok((await page.locator('[data-care-qa-result] [data-care-answer-hypotheses]').count())>=1,
  'unverified possibilities need their own visible section, not one text pile');
 assert.doesNotMatch(firstAnswer,/停止增氧后|停泵后|关闭水泵后|保证安全|暂无污染风险/u);
 const firstMs=Date.now()-started;
 const followup='我观察到气泡只在出水口附近出现，水面没有持续泡沫。那现在重点看什么？';
 await page.locator('#care-qa-question').fill(followup);
 const secondResp=page.waitForResponse(x=>x.url()===endpoint&&x.request().method()==='POST',{timeout:69000});
 await page.locator('[data-care-qa-composer] button[type=submit]').click();
 const second=await secondResp;
 const post=second.request().postDataJSON() as {question:string;history:Array<{role:string;content:string}>};
 assert.equal(post.history.length,2,'must pass actual history into RAG');
 await page.waitForFunction(()=>
  document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length===2
  &&!document.querySelector('[data-care-qa-progress]'),undefined,{timeout:69000});
 const finalAnswer=await page.locator('[data-care-qa-result]').last().innerText();
 assert.ok(finalAnswer.length>70);
 assert.notEqual(finalAnswer,firstAnswer);
 assert.doesNotMatch(finalAnswer,/这是一个非水族养护的新话题/u);
 assert.match(finalAnswer,/气泡只在出水口附近/u,
  'second answer must acknowledge the current user-reported observation');
 assert.doesNotMatch(finalAnswer,/停泵后|停止增氧后|暂无污染风险|保证安全/u);
 assert.deepEqual(errors,[]);
 console.log('AQUA_TRUE_3000_NO_SOURCE_SINGLEPASS_TWO_TURNS',JSON.stringify({
  http1:first.status(),http2:second.status(),firstMs,secondMs:Date.now()-started-firstMs,
  history:post.history.length,firstAnswer:firstAnswer.slice(0,1150),
  secondAnswer:finalAnswer.slice(0,1150),errors:errors.length}));
 await ctx.close();
}finally{await browser.close()}
