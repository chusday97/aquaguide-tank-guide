import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import fs from 'node:fs';
const items=JSON.parse(fs.readFileSync('evals/aquarium-qa/AQUA_RAG_M0_BLIND12_CANDIDATES_2026-11-08.json','utf8')).blindCases as Array<{id:string;question:string}>;
const browser=await chromium.launch({headless:true});
try{
 for(const id of ['aqua-blind26-04','aqua-blind26-12']){
  const context=await browser.newContext({viewport:{width:390,height:844}});
  const page=await context.newPage(),errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
   const url=route.request().url();
   if(/^http:\/\/(?:127\.0\.0\.1|localhost):(?:3000|3135)\//u.test(url)||url.startsWith('data:')||url.startsWith('blob:'))
    return route.continue();
   return route.abort('blockedbyclient');
  });
  await page.goto('http://127.0.0.1:3000/care?focus=ask',{waitUntil:'domcontentloaded',timeout:30000});
  if(!await page.locator('[data-care-qa-panel]').count())
   await page.getByRole('button',{name:/Ask Aqua AI|症状搜索|AI 诊断/i}).first().click({timeout:16000});
  const q=items.find(x=>x.id===id)!.question;
  const start=Date.now();
  await page.locator('#care-qa-question').fill(q);
  const endpoint='http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream';
  const first=page.waitForResponse(r=>r.url()===endpoint&&r.request().method()==='POST',{timeout:55000});
  await page.locator('[data-care-qa-composer] button[type=submit]').click();
  const res1=await first;
  await page.waitForFunction(()=>document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length===1
   &&!document.querySelector('[data-care-qa-progress]'),undefined,{timeout:55000});
  const firstText=await page.locator('[data-care-qa-result]').innerText();
  assert.ok(await page.locator('[data-care-qa-result] a[href^="https://"]').count()>0);
  const choices=page.locator('[data-aqua-condition-option]');
  assert.ok((await choices.count())>=2,'need alternate observable conditions');
  const selected=choices.first(),obs=await selected.innerText(),middle=Date.now();
  const second=page.waitForResponse(r=>r.url()===endpoint&&r.request().method()==='POST',{timeout:55000});
  await selected.click();
  const res2=await second;
  const body=res2.request().postDataJSON() as {question:string;history:any[]};
  assert.equal(body.history.length,2);
  await page.waitForFunction(()=>document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length===2
   &&!document.querySelector('[data-care-qa-progress]'),undefined,{timeout:55000});
  const latest=page.locator('[data-care-qa-result]');
  const nextText=await latest.innerText();
  assert.ok(nextText.includes(obs));
  assert.notEqual(nextText,firstText);
  assert.equal(await latest.locator('[data-aqua-selected-condition]').count(),1);
  assert.ok(await latest.locator('a[href^="https://"]').count()>0);
  assert.deepEqual(errors,[]);
  console.log('AQUA_TRUE_3000_DYNAMIC_RAG_SUBQUESTIONS_AND_FOLLOWUP_PASS',JSON.stringify({
   id,firstMs:middle-start,followupMs:Date.now()-middle,
   http1:res1.status(),http2:res2.status(),history:body.history.length,
   choiceCount:await choices.count(),selected:obs,
   answer:nextText.slice(0,530),jsErrors:errors.length,
  }));
  await context.close();
 }
}finally{await browser.close()}
