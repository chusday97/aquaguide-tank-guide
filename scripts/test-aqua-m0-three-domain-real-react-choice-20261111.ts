/** Three domains: real Chromium 3000 -> real Qwen 3135, no response mocks. */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const cases=[
 {id:'plant',question:'水草叶片出现黄斑并且生长变慢，该怎么看？',pick:/水草整株黄化并且长势变慢/u,minBranches:2},
 {id:'filter',question:'过滤桶出水明显变小，应该先判断什么？',pick:/缸水仍然清澈/u,minBranches:2},
 {id:'breeding',question:'迷你鹦鹉鱼一直没有产卵，怎么判断是否有繁殖迹象？',pick:/持续成对活动/u,minBranches:2},
] as const;
const browser=await chromium.launch({headless:true});
try{
 for(const t of cases.filter(c=>!process.env.AQUA_E2E_TOPIC||process.env.AQUA_E2E_TOPIC===c.id)){
  const context=await browser.newContext({viewport:{width:390,height:844}});
  const page=await context.newPage(),errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
   const url=route.request().url();
   if(/^http:\/\/(?:127\.0\.0\.1|localhost):(?:3000|3135)\//u.test(url)
     ||url.startsWith('blob:')||url.startsWith('data:'))return route.continue();
   return route.abort('blockedbyclient');
  });
  const start=Date.now();
  try{
   await page.goto('http://127.0.0.1:3000/care?focus=ask',{waitUntil:'domcontentloaded',timeout:40000});
   if(!await page.locator('[data-care-qa-panel]').count())
    await page.getByRole('button',{name:/Ask Aqua AI|Search symptoms|症状搜索|AI 诊断/i}).first().click({timeout:16000});
   await page.locator('[data-care-qa-panel]').waitFor({timeout:20000});
   await page.locator('#care-qa-question').fill(t.question);
   const r1=page.waitForResponse(r=>r.url()==='http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream'
    &&r.request().method()==='POST',{timeout:75000});
   await page.locator('[data-care-qa-composer] button[type=submit]').click();
   const first=await r1;
   await page.waitForFunction(()=>document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length===1
    &&!document.querySelector('[data-care-qa-progress]'),undefined,{timeout:75000});
   const opts=page.locator('[data-aqua-condition-option]'),count=await opts.count();
   assert.ok(count>=t.minBranches,t.id+' insufficient independent visible branches');
   const option=opts.filter({hasText:t.pick}).first();
   await option.waitFor({timeout:11000});
   const chosen=await option.innerText(),mid=Date.now();
   const r2=page.waitForResponse(r=>r.url()==='http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream'
    &&r.request().method()==='POST',{timeout:75000});
   await option.click();
   const second=await r2,request=second.request().postDataJSON() as {question:string;history:any[]};
   assert.equal(request.history.length,2);
   assert.ok(request.question.includes(chosen));
   await page.waitForFunction(()=>document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length===2
    &&!document.querySelector('[data-care-qa-progress]'),undefined,{timeout:75000});
   const selected=page.locator('[data-care-qa-result] [data-aqua-selected-condition]');
   assert.equal(await selected.count(),1,'selected branch must display');
   const shown=await selected.innerText();
   assert.ok(shown.includes(chosen));
   assert.equal(await selected.locator('[data-aqua-step-kind="hold"]').count(),1);
   assert.equal(await selected.locator('[data-aqua-step-kind="read_only"]').count(),2);
   assert.equal(await selected.locator('[data-aqua-recheck]').count(),1);
   assert.equal(await selected.locator('[data-aqua-stop]').count(),1);
   const answer=await page.locator('[data-care-qa-result]').innerText();
   assert.doesNotMatch(answer,/可以直接加药|立即拆机|可按此进行治疗|孕斑|强烈的繁殖信号/u);
   const sourceLinks=await page.locator('[data-care-qa-result] a[href^="https://"]').count();
   assert.ok(sourceLinks>=1);
   assert.deepEqual(errors,[]);
   console.log('AQUA_3000_REAL_DOMAIN_CONDITION_PASS',JSON.stringify({
    id:t.id,firstMs:mid-start,secondMs:Date.now()-mid,
    branches:count,history:request.history.length,sourceLinks,
    chosen,steps:{readOnly:2,hold:1},answer:answer.slice(0,500),
   }));
  }finally{await context.close();}
 }
}finally{await browser.close();}
