import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true});
try{
 const ctx=await browser.newContext({viewport:{width:390,height:844}});
 const page=await ctx.newPage(),jsErrors:string[]=[];
 page.on('pageerror',e=>jsErrors.push(e.message));
 await page.route('**/*',route=>{
  const url=route.request().url();
  if(/^http:\/\/(?:localhost|127\.0\.0\.1):(?:3000|3135)\//u.test(url)
   ||url.startsWith('data:')||url.startsWith('blob:'))return route.continue();
  return route.abort('blockedbyclient');
 });
 await page.goto('http://127.0.0.1:3000/care?focus=ask',{waitUntil:'domcontentloaded',timeout:40000});
 if(!await page.locator('[data-care-qa-panel]').count())
  await page.getByRole('button',{name:/Ask Aqua AI|Search symptoms|症状搜索|AI 诊断/i}).first().click({timeout:20000});
 await page.locator('[data-care-qa-panel]').waitFor({timeout:17000});
 const q='新买的水草叶片上有小螺和卵团，怎么处理？';
 const start=Date.now();
 await page.locator('#care-qa-question').fill(q);
 const api='http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream';
 const first=page.waitForResponse(r=>r.url()===api&&r.request().method()==='POST',{timeout:70000});
 await page.locator('[data-care-qa-composer] button[type=submit]').click();
 const firstResponse=await first;
 await page.waitForFunction(()=>document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length===1
  &&!document.querySelector('[data-care-qa-progress]'),undefined,{timeout:70000});
 const choices=page.locator('[data-aqua-condition-option]');
 const count=await choices.count();
 assert.equal(count,2,'new plant two scientifically scoped conditions');
 const visible=choices.filter({hasText:/能看到小螺或卵团/u}).first();
 const chosen=await visible.innerText();
 const midpoint=Date.now();
 const second=page.waitForResponse(r=>r.url()===api&&r.request().method()==='POST',{timeout:70000});
 await visible.click();
 const secondResponse=await second;
 const request=secondResponse.request().postDataJSON() as {question:string;history:any[]};
 assert.equal(request.history.length,2);
 assert.ok(request.question.includes(chosen));
 await page.waitForFunction(()=>document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length===2
  &&!document.querySelector('[data-care-qa-progress]'),undefined,{timeout:70000});
 const latest=page.locator('[data-care-qa-result]');
 const action=latest.locator('[data-aqua-selected-condition] [data-aqua-step-kind="approved_action"]');
 assert.equal(await action.count(),1);
 assert.match(await action.innerText(),/手工移除|手动移除/u);
 assert.match(await action.innerText(),/低风险独立规则准入/u);
 assert.equal(await latest.locator('[data-aqua-lowrisk-authority="care02:manual-hitchhiker-removal"]').count(),1);
 assert.equal(await latest.locator('[data-aqua-step-kind="hold"]').count(),1);
 assert.match(await latest.locator('[data-aqua-recheck]').innerText(),/小螺|卵团/u);
 assert.equal(await latest.locator('[data-aqua-recheck-outcome]').count(),3);
 const urls=await latest.locator('a[href^="https://"]').evaluateAll(
  nodes=>nodes.map(el=>(el as HTMLAnchorElement).href));
 assert.ok(urls.some(x=>x.includes('/do-your-aquarium-plants-come-with-snails')));
 assert.deepEqual(jsErrors,[]);
 console.log('AQUA_CARE02_REAL_3000_LOW_RISK_ACTION_PASS',JSON.stringify({
  firstMs:midpoint-start,secondMs:Date.now()-midpoint,
  firstStatus:firstResponse.status(),secondStatus:secondResponse.status(),
  branches:count,history:request.history.length,selected:chosen,
  action:await action.innerText(),sourceUrls:urls,
 }));
}finally{await browser.close()}
