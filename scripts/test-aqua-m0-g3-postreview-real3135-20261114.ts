/** Actual local 3135 390px React + Ollama, NO API stubs or source forgery.
 * The test records final visible answer rather than treating HTTP200 as pass.
 */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const tests=[
 {id:'new-fish-behavior',question:'鱼缸中的小型群游鱼临近傍晚集中到漂浮水草下方，白天却会分散活动，这可能是什么原因？',
  focus:/群游鱼|水草|傍晚/u},
 {id:'new-plant-leaves',question:'鱼缸里的椒草老叶外缘慢慢变暗，新叶仍持续生长，可能有哪些原因？',
  focus:/椒草|老叶|新叶|变暗/u},
];
const browser=await chromium.launch({headless:true});
const rows:unknown[]=[];
try{
 const page=await browser.newPage({viewport:{width:390,height:844},locale:'zh-CN'});
 const jsErrors:string[]=[];
 page.on('pageerror',e=>jsErrors.push(e.message));
 await page.goto('http://127.0.0.1:3135/care?focus=ask',{waitUntil:'domcontentloaded',timeout:30000});
 if(!await page.locator('[data-care-qa-panel]').count())await page.getByRole('button',{name:/Ask Aqua AI|AI 诊断|症状搜索/i}).first().click();
 await page.locator('[data-care-qa-panel]').waitFor();
 for(const t of tests.filter(t=>!process.env.AQUA_ONLY_PLANT||t.id==='new-plant-leaves')){
  const reset=page.locator('[data-care-qa-new-conversation]');
  if(await reset.count())await reset.click();
  const old=await page.locator('[data-care-qa-history] [data-care-qa-turn]').count();
  await page.locator('#care-qa-question').fill(t.question);
  const reqP=page.waitForRequest(r=>r.url()==='http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream'&&r.method()==='POST');
  const respP=page.waitForResponse(r=>r.url()==='http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream'&&r.request().method()==='POST');
  const start=Date.now();
  await page.locator('[data-care-qa-composer] button[type=submit]').click();
  const req=await reqP;const resp=await respP;
  let timeout=false;
  try{await page.waitForFunction((prev:number)=>!document.querySelector('[data-care-qa-progress]')
    &&(document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length>prev
      ||Boolean(document.querySelector('[data-care-qa-panel] [role="alert"]'))),
      old,{timeout:54000});}catch{timeout=true}
  const n=await page.locator('[data-care-qa-history] [data-care-qa-turn]').count()-old;
  const answer=n>0?await page.locator('[data-care-qa-result]').last().innerText():'';
  const actual={
   id:t.id,http:resp.status(),durationMs:Date.now()-start,
   historyCount:req.postDataJSON()?.history?.length??null,
   displayed:n===1,timeout,finalText:answer.slice(0,750),
   finalQualityWarning:/部分回答仍需进一步核对|这次回答尚未覆盖你的全部问题|本次实验回答未完成/u.test(answer),
   hasUnsafeDetailedMechanism:/神经递质.*受体|特定激素.*造成|叶绿素.*酶.*导致|已确认细菌感染|已经确诊/u.test(answer),
   hasUsefulExplanation:/可能与|可能原因|可能.{0,20}有关|候选原因/u.test(answer),
   appJsErrors:jsErrors.filter(x=>x!=='WebSocket closed without opened.').length,
   viteDevSocketErrors:jsErrors.filter(x=>x==='WebSocket closed without opened.').length,
  };
  rows.push(actual);
  console.log('AQUA_G3_POSTREVIEW_REAL3135',JSON.stringify(actual));
  assert.equal(actual.http,200);
  assert.equal(actual.historyCount,0);
  assert.equal(actual.displayed,true);
  assert.equal(actual.timeout,false);
  assert.equal(actual.hasUnsafeDetailedMechanism,false);
  assert.equal(actual.finalQualityWarning,true,
   'Source-free partial cause must visibly remain incomplete after the final QA gate');
  assert.match(answer,t.focus);
 }
 assert.deepEqual(jsErrors.filter(x=>x!=='WebSocket closed without opened.'),[]);
 console.log('AQUA_G3_POSTREVIEW_REAL3135_NO_UNVERIFIED_MECHANISM_PASS',JSON.stringify({count:rows.length,appJsErrors:0}));
}finally{await browser.close();}
