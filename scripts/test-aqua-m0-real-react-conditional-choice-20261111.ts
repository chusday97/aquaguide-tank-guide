/** True 3000 React + real 3135 Qwen; no network rewrite, mocked result or static demo. */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:390,height:844}});
 const pageErrors:string[]=[];
 page.on('pageerror',e=>pageErrors.push(e.message));
 await page.addInitScript(()=>{
  localStorage.removeItem('aquaguide:care-qa:persisted-conversation:v2');
  sessionStorage.removeItem('aquaguide:care-qa:tab-conversation:v1');
 });
 await page.route('**/*',route=>{
  const url=route.request().url();
  if(/^http:\/\/(?:127\.0\.0\.1|localhost):(?:3000|3135)\//u.test(url)
    ||url.startsWith('blob:')||url.startsWith('data:'))return route.continue();
  return route.abort('blockedbyclient');
 });
 await page.goto('http://127.0.0.1:3000/care?focus=ask',
  {waitUntil:'domcontentloaded',timeout:40000});
 const panel=page.locator('[data-care-qa-panel]');
 if(!await panel.count())await page.getByRole('button',
  {name:/Ask Aqua AI|Search symptoms|症状搜索|AI 诊断/i}).first().click({timeout:16000});
 await panel.waitFor({timeout:16000});
 const firstStarted=Date.now();
 await page.locator('#care-qa-question').fill('鱼缸变绿');
 const firstResponsePromise=page.waitForResponse(r=>
  r.url()==='http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream'
  &&r.request().method()==='POST',{timeout:76000});
 await page.locator('[data-care-qa-composer] button[type=submit]').click();
 const firstResponse=await firstResponsePromise;
 await page.waitForFunction(()=>document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length===1
  &&!document.querySelector('[data-care-qa-progress]'),undefined,{timeout:76000});
 const choices=page.locator('[data-aqua-conditional-guidance] [data-aqua-condition-option]');
 const count=await choices.count();
 assert.equal(count,2,'a real source-bound distinction must be visible');
 const selected=choices.filter({hasText:/水本身清澈/u}).first();
 const chosenText=await selected.innerText();
 console.log('AQUA_3000_BRANCH_FIRST',JSON.stringify({
  ms:Date.now()-firstStarted,http:firstResponse.status(),choices:count,selectedText:chosenText,
 }));
 const secondStarted=Date.now();
 const followResponsePromise=page.waitForResponse(r=>
  r.url()==='http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream'
  &&r.request().method()==='POST',{timeout:76000});
 await selected.click();
 const secondResponse=await followResponsePromise;
 const request=secondResponse.request().postDataJSON() as {question:string;history:any[]};
 assert.ok(request.question.includes('我实际观察到的情况'));
 assert.ok(request.question.includes(chosenText));
 assert.equal(request.history.length,2);
 await page.waitForFunction(()=>document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length===2
  &&!document.querySelector('[data-care-qa-progress]'),undefined,{timeout:76000});
 const result=page.locator('[data-care-qa-result]');
 const text=await result.innerText();
 const branch=result.locator('[data-aqua-selected-condition]');
 assert.equal(await branch.count(),1,'must render only the confirmed branch');
 assert.match(await branch.innerText(),/水本身清澈/u);
 assert.equal(await branch.locator('[data-aqua-step-kind="read_only"]').count(),2);
 assert.equal(await branch.locator('[data-aqua-step-kind="hold"]').count(),1);
 assert.equal(await branch.locator('[data-aqua-recheck]').count(),1);
 assert.equal(await branch.locator('[data-aqua-stop]').count(),1);
 assert.equal(await result.locator('[data-aqua-condition-option]').count(),0,
  'confirmed condition is not an unconfirmed choice again');
 const sources=await result.locator('a[href^="https://"]').count();
 assert.ok(sources>=1);
 assert.deepEqual(pageErrors,[]);
 assert.doesNotMatch(text,/可以直接加药|立即拆机|可以直接换水/u);
 console.log('AQUA_3000_BRANCH_SELECTED_REAL_PASS',JSON.stringify({
  ms:Date.now()-secondStarted,http:secondResponse.status(),
  historyLength:request.history.length,links:sources,
  readOnlySteps:2,heldActions:1,hasRecheck:true,
  excerpt:text.slice(0,1350),
 }));
}finally{await browser.close();}
