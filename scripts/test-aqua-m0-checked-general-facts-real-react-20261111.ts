import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const questions=['鱼缸变绿','那如果我看到的只是玻璃上的绿色薄膜，水还是清澈的呢？',
 '水草叶片出现黄斑，可能是什么原因？'];
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:390,height:844}});
 const errors:string[]=[];const requests:any[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('request',req=>{
  if(req.url()==='http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream'
   &&req.method()==='POST'){
   const d=req.postDataJSON() as {question:string;history:any[]};
   requests.push({question:d.question,historyLength:d.history?.length??-1,
    history:d.history?.map((h:any)=>({role:h.role,content:h.content.slice(0,100)}))});
  }
 });
 await page.goto('http://127.0.0.1:3000/care?focus=ask',
  {waitUntil:'domcontentloaded',timeout:45000});
 const qa=page.locator('[data-care-qa-panel]');
 if(!(await qa.count()))await page.getByRole('button',
  {name:/Ask Aqua AI|Search symptoms|症状搜索|AI 诊断/i}).first().click({timeout:18000});
 await qa.waitFor({timeout:15000});
 for(let i=0;i<questions.length;i++){
  const q=questions[i];const started=Date.now();
  await page.locator('#care-qa-question').fill(q);
  await page.locator('[data-care-qa-composer] button[type=submit]').click();
  await page.waitForFunction(count=>
   document.querySelectorAll('[data-care-qa-turn]').length===count
   &&!document.querySelector('[data-care-qa-progress]'),
    i+1,{timeout:93000});
  const card=page.locator('[data-care-qa-turn]').last();
  const answer=await card.locator('[data-care-answer-key-point]').innerText();
  const text=await card.locator('[data-care-qa-result]').innerText();
  const links=await card.locator('a[href^="https://"]').evaluateAll(els=>
   els.map(el=>(el as HTMLAnchorElement).href));
  const entry={turn:i+1,ms:Date.now()-started,question:q,
   answer:answer.slice(0,330),text:text.slice(0,820),links,request:requests.at(-1),
   errorCount:errors.length};
  console.log('AQUA_REAL_REACT_CHECKED_PUBLIC',JSON.stringify(entry));
  assert.equal(requests.at(-1)?.historyLength,i*2);
  if(i<2)assert.match(answer,/绿水|附着藻|水体|玻璃|附着/u);
  else{
   assert.match(answer,/水草|黄化|叶片/u);
   assert.doesNotMatch(answer,/整缸水体呈绿色|悬浮在水中的绿水藻/u,
    'a new plants topic may not inherit old green-water claims');
   assert.ok(links.some(link=>link.includes('aquariumcoop.com')),
    'topic switch must cite aquatic plant source');
   assert.ok(!links.some(link=>link.includes('aqueon.com')),
    'previous algae causes must not leak into plant claims');
  }
  assert.doesNotMatch(answer,/仅凭.*不能确定具体原因或批准处理方式/u);
  assert.ok(!errors.some(e=>!/WebSocket closed without opened/u.test(e)));
  assert.ok(links.length>0,'source-backed responses must show real clickable links');
 }
 console.log('AQUA_REAL_3000_REACT_CHECKED_GENERAL_MULTITURN_PASS');
}finally{await browser.close();}
