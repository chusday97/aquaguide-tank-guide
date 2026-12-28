import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true});
try{
 for(const question of ['鱼鳍边缘发红','鱼鳍边缘破损']){
  const context=await browser.newContext({viewport:{width:390,height:844}});
  const page=await context.newPage(),errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>{
   const u=r.request().url();
   return /^http:\/\/(?:127\.0\.0\.1|localhost):(?:3000|3135)\//u.test(u)
    ||u.startsWith('data:')||u.startsWith('blob:')?r.continue():r.abort('blockedbyclient');
  });
  await page.goto('http://127.0.0.1:3000/care?focus=ask',{waitUntil:'domcontentloaded',timeout:35000});
  if(!await page.locator('[data-care-qa-panel]').count())
   await page.getByRole('button',{name:/Ask Aqua AI|症状搜索|AI 诊断/i}).first().click({timeout:18000});
  const started=Date.now();
  await page.locator('#care-qa-question').fill(question);
  const responsePromise=page.waitForResponse(x=>x.url()==='http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream'&&x.request().method()==='POST',{timeout:65000});
  await page.locator('[data-care-qa-composer] button[type=submit]').click();
  const resp=await responsePromise;
  await page.waitForFunction(()=>document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length===1
   &&!document.querySelector('[data-care-qa-progress]'),undefined,{timeout:65000});
  const result=page.locator('[data-care-qa-result]').last();
  const answer=await result.innerText();
  const cited=await result.locator('[data-care-qa-cited-sources] a').count();
  assert.equal(resp.status(),200);
  assert.ok(cited>=2,'must display public original page links in formal 3000 UI');
  assert.ok(await result.locator('[data-care-answer-hypotheses]').count()>=1);
  assert.match(answer,/下一步/u);
  assert.ok(await result.locator('[data-care-qa-source-verification-level]').count()===1);
  assert.match(answer,/原 HTML 指纹和独立专业审核待完成/u);
  assert.doesNotMatch(answer,/已经确诊|用药剂量|直接加药|操作限制：/u);
  assert.deepEqual(errors,[]);
  console.log('AQUA_GENERIC_CLINICAL_TRUE_3000_PASS',JSON.stringify({
   question,ms:Date.now()-started,http:resp.status(),cited,errors:errors.length,
   answer:answer.slice(0,1100)}));
  await context.close();
 }
}finally{await browser.close()}
