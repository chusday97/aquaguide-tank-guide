import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true});
try{
 const context=await browser.newContext({viewport:{width:390,height:844}});
 const page=await context.newPage(),errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',route=>{
  const url=route.request().url();
  if(/^http:\/\/(?:127\.0\.0\.1|localhost):(?:3000|3135)\//u.test(url)
   ||url.startsWith('data:')||url.startsWith('blob:'))return route.continue();
  return route.abort('blockedbyclient');
 });
 await page.goto('http://127.0.0.1:3000/care?focus=ask',{waitUntil:'domcontentloaded',timeout:40000});
 if(!await page.locator('[data-care-qa-panel]').count())
  await page.getByRole('button',{name:/Ask Aqua AI|Search symptoms|症状搜索|AI 诊断/i}).first().click({timeout:16000});
 await page.locator('[data-care-qa-panel]').waitFor({timeout:20000});
 const question='我的椒草先出现黄斑，之后叶片变薄破洞，缸里有底床和肥料。能直接断定缺某种元素并补肥吗？';
 const start=Date.now();
 await page.locator('#care-qa-question').fill(question);
 const api='http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream';
 const responsePromise=page.waitForResponse(r=>r.url()===api&&r.request().method()==='POST',{timeout:76000});
 await page.locator('[data-care-qa-composer] button[type=submit]').click();
 const response=await responsePromise;
 await page.waitForFunction(()=>document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length===1
  &&!document.querySelector('[data-care-qa-progress]'),undefined,{timeout:76000});
 const final=page.locator('[data-care-qa-result]');
 const qa=final.locator('[data-care-qa-quality-status]');
 await qa.waitFor({timeout:5000});
 const status=await qa.getAttribute('data-care-qa-quality-status');
 assert.ok(status==='fail'||status==='review','weak, unsourced plant diagnosis must not claim PASS');
 assert.match(await qa.innerText(),/待核实|仍需|尚未|直接来源/u);
 const answer=await final.locator('[data-care-answer-key-point]').innerText();
 assert.ok(answer.length>=15,'partial answer must remain visible, not blank');
 assert.deepEqual(errors,[]);
 console.log('AQUA_3000_LIVE_QUALITY_GATE_UNFINISHED_ANSWER_EXPLICIT',JSON.stringify({
  status,http:response.status(),ms:Date.now()-start,qualityNotice:await qa.innerText(),
  answer:answer.slice(0,360),jsErrors:errors.length,
 }));
}finally{await browser.close()}
