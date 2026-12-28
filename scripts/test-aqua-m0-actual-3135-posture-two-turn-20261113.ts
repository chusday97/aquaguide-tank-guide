/** Independent acceptance of the USER'S live local 3135 service.
 * No mock runner, no HTTP interception, no Vite/API URL remap.
 * 3135 must have been explicitly restarted to reload the tested candidate.
 */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const url='http://127.0.0.1:3135/care?focus=ask';
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},locale:'zh-CN'});
 const jsErrors:string[]=[];
 page.on('pageerror',error=>jsErrors.push(error.message));
 await page.goto(url,{waitUntil:'domcontentloaded',timeout:35000});
 if(!await page.locator('[data-care-qa-panel]').count())
  await page.getByRole('button',{name:/Ask Aqua AI|症状搜索|AI 诊断/i})
   .first().click({timeout:15000});
 await page.locator('[data-care-qa-panel]').waitFor({timeout:20000});
 const questions=[
  {id:'short',question:'鱼翻肚皮'},
  {id:'confirmed-followup',question:'补充：这条鱼一直肚皮朝上，无法自行翻正，接下来先观察什么？'},
 ] as const;
 const rows=[] as Array<Record<string,unknown>>;
 for(let i=0;i<questions.length;i++){
  const test=questions[i],previous=await page.locator('[data-care-qa-history] [data-care-qa-turn]').count();
  await page.locator('#care-qa-question').fill(test.question);
  const reqPromise=page.waitForRequest(req=>req.url().includes('/api/v1/aquarium-qa/ask/stream')
   &&req.method()==='POST',{timeout:28000});
  const respPromise=page.waitForResponse(resp=>resp.url().includes('/api/v1/aquarium-qa/ask/stream')
   &&resp.request().method()==='POST',{timeout:28000});
  const start=Date.now();
  await page.locator('[data-care-qa-composer] button[type=submit]').click();
  const request=await reqPromise,response=await respPromise;
  await page.waitForFunction((previousCount:number)=>
   !document.querySelector('[data-care-qa-progress]')
   &&document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length>previousCount,
   previous,{timeout:60000});
  const text=await page.locator('[data-care-qa-result]').last().innerText();
   // Chromium does not expose getResponseBody on a consumed fetch/SSE
   // response. Judge the ACTUAL rendered CareQa result here; the live
   // endpoint's independent qualityGate is asserted in the curl replay.
   const row={id:test.id,http:response.status(),requestUrl:request.url(),
    historyCount:request.postDataJSON()?.history?.length??null,
    durationMs:Date.now()-start,answer:text.slice(0,1450)};
  rows.push(row);
  assert.equal(row.http,200);
  assert.equal(row.requestUrl,'http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream');
  assert.equal(row.historyCount,i*2,'Actual browser must carry real conversation history');
   assert.ok(!text.includes('这次回答尚未覆盖你的全部问题'),'Visible answer cannot be marked as incomplete');
  if(i===0){
   assert.match(text,/翻肚|翻正/u);
   assert.match(text,/呼吸|呼吸明显费力/u);
   assert.doesNotMatch(text,/且伴有白点|身上已有白点/u);
  }else{
   assert.match(text,/已确认|已报告/u);
   assert.match(text,/持续.{0,25}无法自行翻正/u);
   assert.match(text,/呼吸|鳃盖/u);
   assert.doesNotMatch(text,/不能直接批准新增鱼只|不能批准新增鱼只|要区分短暂翻转后恢复/u);
  }
  console.log('AQUA_ACTUAL_3135_BROWSER_TURN',JSON.stringify(row));
 }
 const appErrors=jsErrors.filter(x=>x!=='WebSocket closed without opened.');
 assert.deepEqual(appErrors,[],'live React page must have zero application JS errors');
 console.log('AQUA_ACTUAL_3135_LIVE_BROWSER_2_TURN_PASS',JSON.stringify({
  url,turns:rows.length,histories:rows.map(r=>r.historyCount),
  applicationJsErrors:appErrors.length,devOnlyHmrWarnings:jsErrors.length-appErrors.length,
  verifiedSameLive3135:true,
 }));}finally{
 await browser.close();
}
