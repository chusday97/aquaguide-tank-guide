/** Actual user-facing 3135 React QA, NO mocked model or request routing.
 * Retrieved staged professional guide TOPICS remain non-authoritative.
 */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const endpoint='http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream';
const tests=[
 {id:'new-cloudy-water',question:'鱼缸水突然浑浊发白，可能有哪些原因？',
  follow:false,required:/水|浑浊|发白/u},
 {id:'cloudy-water-followup',question:'补充：这是一个刚开两天的鱼缸，只有水发白。接下来最重要的观察是什么？',
  follow:true,required:/刚开|两天|发白|水/u},
 {id:'new-clamped-fins',question:'鱼鳍夹紧不展开，但没有看到白点，怎么区分可能原因？',
  follow:false,required:/鳍|夹紧|展开/u},
 {id:'fin-red-first',question:'鱼鳍边缘发红，应该注意哪些变化？',
  follow:false,required:/鱼鳍|鳍缘|发红/u},
 {id:'fin-red-followup',question:'我观察到鱼鳍的红色没有扩大，游姿目前平稳。现在更应该注意什么？',
  follow:true,required:/红色没有扩大|游姿目前平稳/u},
] as const;
const browser=await chromium.launch({headless:true});const results=[];
try{
 const page=await browser.newPage({viewport:{width:390,height:844},locale:'zh-CN'});
 const appErrors:string[]=[];
 page.on('pageerror',e=>appErrors.push(e.message));
 await page.goto('http://127.0.0.1:3135/care?focus=ask',{waitUntil:'domcontentloaded',timeout:30000});
 if(!await page.locator('[data-care-qa-panel]').count())
  await page.getByRole('button',{name:/Ask Aqua AI|症状搜索|AI 诊断/i}).first().click();
 await page.locator('[data-care-qa-panel]').waitFor();
 for(const t of tests.filter(t=>!process.env.AQUA_ONLY_FISH||t.id==='new-clamped-fins')){
  if(!t.follow){
   const start=page.locator('[data-care-qa-new-conversation]');
   if(await start.count())await start.click();
   await page.waitForFunction(()=>document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length===0);
  }
  const previous=await page.locator('[data-care-qa-history] [data-care-qa-turn]').count();
  await page.locator('#care-qa-question').fill(t.question);
  const reqP=page.waitForRequest(r=>r.url()===endpoint&&r.method()==='POST');
  const respP=page.waitForResponse(r=>r.url()===endpoint&&r.request().method()==='POST');
  const start=Date.now();
  await page.locator('[data-care-qa-composer] button[type=submit]').click();
  const req=await reqP;const resp=await respP;
  let timeout=false;
  try{await page.waitForFunction((prev:number)=>
    !document.querySelector('[data-care-qa-progress]')
     &&(document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length>prev
       ||Boolean(document.querySelector('[data-care-qa-panel] [role="alert"]'))),
   previous,{timeout:62000});}catch{timeout=true;}
  const created=await page.locator('[data-care-qa-history] [data-care-qa-turn]').count()-previous;
  const answer=created>0?await page.locator('[data-care-qa-result]').last().innerText():'';
  const failure=await page.locator('[data-care-qa-panel] [role="alert"]').allTextContents();
  const sourceUrls=created>0?await page.locator('[data-care-qa-result]').last()
   .locator('[data-care-qa-cited-sources] a')
   .evaluateAll(xs=>xs.map(x=>x.getAttribute('href')??'')):[];
  const record={id:t.id,http:resp.status(),historyCount:req.postDataJSON()?.history?.length??null,
    durationMs:Date.now()-start,created,timeout,answer:answer.slice(0,1200),
    alert:failure.slice(0,2),sourceUrls,
    visibleObservationOptions:await page.locator('[data-care-qa-observation-next-option]').count()};
  results.push(record);console.log('AQUA_G3_BATCH_REAL3135',JSON.stringify(record));
  assert.equal(record.http,200);
  assert.equal(record.historyCount,t.follow?2:0);
  assert.ok(!timeout&&created===1,'Must finish ACTUAL user answer, not just HTTP200');
  assert.match(answer,t.required);
  assert.ok(sourceUrls.length>0,'Every claimed source must be a real clickable URL: '+t.id);
  assert.doesNotMatch(answer,/这次回答尚未覆盖你的全部问题|本次实验回答未完成|只提供部分观察信息/u,
   'The final user-visible answer must not quietly retain a product quality FAIL');
  assert.doesNotMatch(answer,/已经确诊|已确认本缸患病|已经证实本缸|立刻加药|直接下药|关闭过滤器|断电拆机/u);
  if(t.id==='new-cloudy-water')assert.doesNotMatch(answer,/当整缸水体呈绿色且浑浊时/u,
   'Verified green-water evidence contradicts the current report of WHITE water');
  if(t.id==='new-clamped-fins')assert.match(answer.slice(0,260),/夹鳍|夹紧|鳍不展开/u,
   'Answer must begin with user-reported FIN CLAMPING, not an explicitly absent white-spot disease');
  // A legitimate answer may state uncertainty but may not be *only* a
  // disclaimer. Test substantive reason + observation value.
  assert.ok(/可能|原因|因素|变化|区分|与.+有关|待核实的方向/u.test(answer),'Not a useful explanation');
  assert.ok(/下一步|先观察|优先|核对|留意|记录/u.test(answer),'Missing useful next step');
  if(t.follow)assert.equal(record.visibleObservationOptions,0);
 }
 assert.deepEqual(appErrors.filter(e=>e!=='WebSocket closed without opened.'),[]);
 console.log('AQUA_G3_BATCH_REAL3135_USER_VISIBLE_PASS',JSON.stringify({
  count:results.length,times:results.map(r=>r.durationMs),appErrors:0}));
}finally{await browser.close();}
