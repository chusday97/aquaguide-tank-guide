/** True 3000 React + 3135 Qwen, zero network interception of SSE results. */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true});
try{
 const ctx=await browser.newContext({viewport:{width:390,height:844}});
 const page=await ctx.newPage(),exceptions:string[]=[];
 page.on('pageerror',e=>exceptions.push(e.message));
 await page.route('**/*',route=>{
  const u=route.request().url();
  if(/^http:\/\/(?:localhost|127\.0\.0\.1):(?:3000|3135)\//u.test(u)
    ||u.startsWith('blob:')||u.startsWith('data:'))return route.continue();
  return route.abort('blockedbyclient');
 });
 await page.goto('http://127.0.0.1:3000/care?focus=ask',{waitUntil:'domcontentloaded',timeout:40000});
 if(!(await page.locator('[data-care-qa-panel]').count()))
  await page.getByRole('button',{name:/Ask Aqua AI|Search symptoms|症状搜索|AI 诊断/i}).first().click({timeout:18000});
 await page.locator('[data-care-qa-panel]').waitFor({timeout:20000});
 const start=Date.now();
 await page.locator('#care-qa-question').fill('鱼缸变绿');
 const r1=page.waitForResponse(r=>r.url()==='http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream'
  &&r.request().method()==='POST',{timeout:75000});
 await page.locator('[data-care-qa-composer] button[type=submit]').click();
 const res1=await r1;
 await page.waitForFunction(()=>document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length===1
  &&!document.querySelector('[data-care-qa-progress]'),undefined,{timeout:75000});
 const choices=page.locator('[data-aqua-condition-option]');
 assert.equal(await choices.count(),2);
 assert.equal(await page.locator('[data-aqua-approved-action]').count(),0,
  'no physical action before selecting a confirmed observable fact');
 const selection=choices.filter({hasText:/水本身清澈/u}).first();
 const chosen=await selection.innerText();const midpoint=Date.now();
 const r2=page.waitForResponse(r=>r.url()==='http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream'
  &&r.request().method()==='POST',{timeout:75000});
 await selection.click();
 const res2=await r2;
 const posted=res2.request().postDataJSON() as {question:string;history:any[]};
 assert.ok(posted.question.includes(chosen));
 assert.equal(posted.history.length,2);
 await page.waitForFunction(()=>document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length===2
  &&!document.querySelector('[data-care-qa-progress]'),undefined,{timeout:75000});
 const latest=page.locator('[data-care-qa-result]'),branch=latest.locator('[data-aqua-selected-condition]');
 assert.equal(await branch.count(),1);
 assert.equal(await branch.locator('[data-aqua-step-kind="read_only"]').count(),2);
 assert.equal(await branch.locator('[data-aqua-step-kind="approved_action"]').count(),1);
 assert.equal(await branch.locator('[data-aqua-step-kind="hold"]').count(),1);
 const approved=await branch.locator('[data-aqua-step-kind="approved_action"]').innerText();
 assert.match(approved,/软质|藻擦|玻璃/u);
 assert.match(approved,/没有砂粒/u);
 assert.match(approved,/独立规则准入/u);
 assert.equal(await branch.locator('[data-aqua-lowrisk-authority="care08:soft-pad-film"]').count(),1);
 const sourceUrls=await latest.locator('a[href^="https://"]').evaluateAll(
  nodes=>nodes.map(a=>(a as HTMLAnchorElement).href));
 assert.ok(sourceUrls.some(u=>u.includes('aquariumcoop.com/blogs/aquarium/algae-removal')));
 assert.ok(sourceUrls.some(u=>u.includes('seachem.zendesk.com')));
 assert.match(await branch.locator('[data-aqua-recheck]').innerText(),/划痕|藻膜/u);
 assert.match(await branch.locator('[data-aqua-stop]').innerText(),/停止/u);
 assert.deepEqual(exceptions,[]);
 const recheckControl=branch.locator('[data-aqua-recheck-feedback]');
 assert.equal(await recheckControl.count(),1);
 assert.equal(await recheckControl.locator('[data-aqua-recheck-outcome]').count(),3);
 const feedbackStart=Date.now();
 const r3=page.waitForResponse(r=>r.url()==='http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream'
  &&r.request().method()==='POST',{timeout:76000});
 await recheckControl.locator('[data-aqua-recheck-outcome="improved"]').click();
 const res3=await r3;
 const p3=res3.request().postDataJSON() as {question:string;history:any[]};
 assert.equal(p3.history.length,4);
 assert.match(p3.question,/复查结果：已经按适用条件复查：可见问题有所改善/u);
 await page.waitForFunction(()=>document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length===3
  &&!document.querySelector('[data-care-qa-progress]'),undefined,{timeout:76000});
 const latest3=await page.locator('[data-care-qa-result]').innerText();
 assert.match(latest3,/直接回答/u);
 assert.match(latest3,/你反馈可见问题有所改善/u);
 assert.match(latest3,/不代表已经彻底解决/u);
 assert.doesNotMatch(latest3,/满足条件后可做/u);
 assert.equal(await page.locator('[data-care-qa-result] [data-aqua-selected-condition]').count(),0,
  'reported improvement must not reissue the original action as if no result was received');
 assert.doesNotMatch(latest3,/直接加药|已批准拆机/u);
 console.log('AQUA_REAL_3000_CARE08_RECHECK_RESULT_SUBMITTED_PASS',JSON.stringify({
  ms:Date.now()-feedbackStart,http:res3.status(),history:p3.history.length,
  userOutcome:p3.question.match(/复查结果：(.{0,65})/u)?.[1],
  answer:latest3.slice(0,720),
 }));
 console.log('AQUA_REAL_3000_CARE08_APPROVED_NARROW_ACTION_PASS',JSON.stringify({
  firstMs:midpoint-start,selectedMs:Date.now()-midpoint,
  firstHttp:res1.status(),secondHttp:res2.status(),history:posted.history.length,
  selected:chosen,step:approved,sources:sourceUrls,jsErrors:exceptions.length,
 }));
}finally{await browser.close();}
