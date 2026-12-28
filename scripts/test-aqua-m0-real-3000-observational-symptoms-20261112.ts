import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:390,height:844}}),errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>{
  const u=r.request().url();
  return /^http:\/\/(?:127\.0\.0\.1|localhost):(?:3000|3135)\//u.test(u)
   ||u.startsWith('data:')||u.startsWith('blob:')?r.continue():r.abort('blockedbyclient');
 });
 await page.goto('http://127.0.0.1:3000/care?focus=ask',{waitUntil:'domcontentloaded',timeout:40000});
 if(!await page.locator('[data-care-qa-panel]').count())
  await page.getByRole('button',{name:/Ask Aqua AI|症状搜索|AI 诊断/i}).first().click({timeout:16000});
 await page.locator('[data-care-qa-panel]').waitFor({timeout:17000});
 const api='http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream';
 const ask=async(question:string,count:number)=>{
  const start=Date.now();
  await page.locator('#care-qa-question').fill(question);
  const response=page.waitForResponse(x=>x.url()===api&&x.request().method()==='POST',{timeout:65000});
  await page.locator('[data-care-qa-composer] button[type=submit]').click();
  const http=await response;
  await page.waitForFunction(n=>document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length===n
   &&!document.querySelector('[data-care-qa-progress]'),count,{timeout:65000});
  return{http,ms:Date.now()-start,answer:await page.locator('[data-care-qa-result]').last().innerText()};
 };
 const first=await ask('鱼身上有白点',1);
 const card=page.locator('[data-care-qa-result]').last();
 assert.equal(first.http.status(),200);
 assert.equal(await card.locator('[data-care-qa-unverified-source]').count(),1);
 assert.equal(await card.locator('[data-care-answer-hypotheses]').count(),1);
 assert.match(await card.locator('[data-care-answer-hypotheses]').innerText(),/怎么区分 · 不是确诊/u);
 assert.equal(await card.locator('[data-care-answer-urgent-signs]').count(),1);
 assert.equal(await card.locator('[data-care-answer-steps] li').count(),1,
  'urgent warning must not be a second numbered next step');
 assert.equal(await card.locator('[data-care-answer-permission]').count(),0);
 assert.match(first.answer,/呼吸困难|失衡/u);
 assert.doesNotMatch(first.answer,/小瓜虫感染|尾鳍发白腐烂伴充血发红|操作权限：/u);
 const second=await ask('我看到鱼身上的白点像分散的小颗粒，鱼现在呼吸平稳。下一步重点看什么？',2);
 const request=second.http.request().postDataJSON() as {history:any[]};
 assert.equal(request.history.length,2);
 assert.notEqual(first.answer,second.answer);
 assert.match(second.answer,/你刚补充的|呼吸平稳/u,
  'user observation must be explicitly acknowledged');
 assert.doesNotMatch(second.answer,/这是一个非水族养护的新话题|已确诊/u);
 assert.deepEqual(errors,[]);
 console.log('AQUA_TRUE_3000_FISH_SYMPTOM_TWO_TURN',JSON.stringify({
  firstMs:first.ms,secondMs:second.ms,
  http1:first.http.status(),http2:second.http.status(),history:request.history.length,
  first:first.answer.slice(0,1300),second:second.answer.slice(0,1300),errors:errors.length,
 }));
}finally{await browser.close()}
