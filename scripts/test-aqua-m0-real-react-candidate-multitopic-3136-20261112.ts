import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createAquaV2FrontendPreviewApp} from './serve-aqua-v2-frontend-preview';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';

// Standalone Vite must not inherit the project-wide HMR WebSocket port.
process.env.DISABLE_HMR='true';
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
const port=3136;
const trace:any[]=[];
const app=await createAquaV2FrontendPreviewApp({
 enabled:true,withVite:true, runner:createAquaM0TypedRunner({onTrace:e=>{if(e.stage==='qwen_model_call_timing')trace.push(e.detail)}}),
 maxPreviewRequests:9,
});
const server=app.app.listen(port,'127.0.0.1');
const browser=await chromium.launch({headless:true});
const results:any[]=[];
try{
 const context=await browser.newContext({viewport:{width:390,height:844},locale:'zh-CN'});
 const page=await context.newPage(),pageErrors:string[]=[];
 page.on('pageerror',e=>pageErrors.push(e.message));
 await page.route('**/*',route=>{
  const u=route.request().url();
  if(u==='http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream')
   return route.continue({url:'http://127.0.0.1:3136/api/v1/aquarium-qa/ask/stream'});
  if(/^http:\/\/(?:127\.0\.0\.1|localhost):(?:3000|3136|3135)\//u.test(u)
   ||u.startsWith('data:')||u.startsWith('blob:'))return route.continue();
  return route.abort('blockedbyclient');
 });
 await page.goto('http://127.0.0.1:3136/care?focus=ask',
  {waitUntil:'domcontentloaded',timeout:40000});
 if(!await page.locator('[data-care-qa-panel]').count())
  await page.getByRole('button',{name:/Ask Aqua AI|症状搜索|AI 诊断/i}).first().click({timeout:17000});
 await page.locator('[data-care-qa-panel]').waitFor({timeout:20000});
 const ask=async(question:string,expectedTurns:number)=>{
  const before=trace.length,start=Date.now();
  await page.locator('#care-qa-question').fill(question);
  const req=page.waitForRequest(x=>x.url().includes('/api/v1/aquarium-qa/ask/stream')&&x.method()==='POST',{timeout:70000});
  const resp=page.waitForResponse(x=>x.url().includes('/api/v1/aquarium-qa/ask/stream')&&x.request().method()==='POST',{timeout:70000});
  await page.locator('[data-care-qa-composer] button[type=submit]').click();
  const request=await req,response=await resp;
  await page.waitForFunction((turns:number)=>
   document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length===turns
   &&!document.querySelector('[data-care-qa-progress]'),expectedTurns,{timeout:70000});
  const answer=await page.locator('[data-care-qa-result]').last().innerText();
  const citations=await page.locator('[data-care-qa-result]').last().locator('[data-care-qa-cited-sources] a').count();
  const row={
   question,ms:Date.now()-start,http:response.status(),historyCount:request.postDataJSON()?.history?.length??null,
   answer:answer.slice(0,1400),citations,modelCalls:trace.length-before,modelTiming:trace.slice(before),
   unknownAnswerReject:/回答未覆盖你的全部问题|无法提供回答|未能生成|请重试/u.test(answer),
  };
  results.push(row);
  console.log('AQUA_REACT_3136_SCENARIO',JSON.stringify(row));
  assert.equal(response.status(),200);
  assert.ok(answer.length>55,'empty or failed user answer for '+question);
  assert.doesNotMatch(answer,/智能急诊处方|已匹配急救方案|即时处置抢救方案|核心诊断结论/u,
   'ordinary question must use concise assistant presentation, not clinical treatment UI');
  if(citations===0) assert.doesNotMatch(answer,/伴(?:随)?氨氮高|意味着亚硝酸盐超标/u,
   'unreferenced appearance cannot imply an unmeasured chemical test');
  assert.equal(row.unknownAnswerReject,false);
  return row;
 };
 // General knowledge gap, then a real additional user observation.
 await ask('鱼缸水面有一层透明薄膜，通常要从哪些方向区分？',1);
 const follow=await ask('补充：薄膜只在缸角出现，其他区域暂时没看到。下一步重点观察什么？',2);
 assert.equal(follow.historyCount,2,'real user history must reach runner');
 assert.match(follow.answer,/缸角|角落|该区域/u,
  'response must refer to the user newly identified corner/area rather than generic tank advice'); // A normal husbandry knowledge question and a species-specific question.
 for(const q of [
  '为什么有些鱼会躲在水草后面？',
  '迷你鹦鹉鱼一直不产卵，我应该先观察哪些繁殖迹象？',
 ]){
  await page.locator('[data-care-qa-new-conversation]').click();
  await page.waitForFunction(()=>
   document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length===0,
   undefined,{timeout:12000});
  await ask(q,1);
 }
 const devSocketWarnings=pageErrors.filter(e=>e==='WebSocket closed without opened.');
 const applicationErrors=pageErrors.filter(e=>e!=='WebSocket closed without opened.');
 assert.deepEqual(applicationErrors,[],'no application JavaScript errors'); assert.equal(results.length,4);
 console.log('AQUA_REACT_3136_MULTITOPIC_E2E',JSON.stringify({
  questions:results.length,errors:applicationErrors.length,devSocketWarnings:devSocketWarnings.length,allHttp200:results.every(x=>x.http===200),  durations:results.map(x=>x.ms),modelCalls:results.map(x=>x.modelCalls),
  citations:results.map(x=>x.citations),
 }));
 await context.close();
}finally{
 await browser.close();
 await new Promise<void>(resolve=>server.close(()=>resolve()));
 await app.close();
}
