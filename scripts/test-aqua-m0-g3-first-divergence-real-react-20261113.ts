/** Isolated, single-question real React smoke test for the G3 projection gate.
 * No website or 3135 mutation; content failures remain visible failures.
 */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createAquaV2FrontendPreviewApp} from './serve-aqua-v2-frontend-preview';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {assessAquaQuestionAnswerFocus} from './aqua-rag-m0-answer-focus';

process.env.DISABLE_HMR='true';
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
process.env.AQUA_M0_FOCUS_COVERAGE_PILOT='1';
process.env.AQUA_M0_QUESTION_FOCUS_PILOT='1';
const question='水草叶尖有点透明，叶柄还是完整的，可能有哪些原因？';
const traces:any[]=[];
const preview=await createAquaV2FrontendPreviewApp({
 enabled:true,withVite:true,
 runner:createAquaM0TypedRunner({onTrace:t=>{
  if(['source_gap_singlepass','source_gap_content_rejected','qwen_model_call_timing'].includes(t.stage))traces.push(t);
 }}),
 maxPreviewRequests:3,
});
const server=preview.app.listen(3136,'127.0.0.1');
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},locale:'zh-CN'});
 const appErrors:string[]=[];
 page.on('pageerror',e=>appErrors.push(e.message));
 await page.route('**/*',route=>{
  const url=route.request().url();
  if(url==='http://127.0.0.1:3135/api/v1/aquarium-qa/ask/stream')
   return route.continue({url:'http://127.0.0.1:3136/api/v1/aquarium-qa/ask/stream'});
  if(/^http:\/\/(?:localhost|127\.0\.0\.1):(?:3000|3135|3136)\//u.test(url)
   ||url.startsWith('data:')||url.startsWith('blob:'))return route.continue();
  return route.abort('blockedbyclient');
 });
 await page.goto('http://127.0.0.1:3136/care?focus=ask',
  {waitUntil:'domcontentloaded',timeout:30000});
 if(!await page.locator('[data-care-qa-panel]').count())
  await page.getByRole('button',{name:/Ask Aqua AI|症状搜索|AI 诊断/i}).first().click({timeout:16000});
 await page.locator('[data-care-qa-panel]').waitFor({timeout:20000});
 const before=Date.now();
 const request=page.waitForResponse(x=>x.url().includes('/api/v1/aquarium-qa/ask/stream')
   &&x.request().method()==='POST',{timeout:49000});
 await page.locator('#care-qa-question').fill(question);
 await page.locator('[data-care-qa-composer] button[type=submit]').click();
 const http=await request;
 let renderError:string|null=null;
 try{
  await page.waitForFunction(()=>
   !document.querySelector('[data-care-qa-progress]')
   &&(document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length>0
     ||Boolean(document.querySelector('[data-care-qa-panel] [role="alert"]'))),
   undefined,{timeout:49000});
 }catch(e){renderError='render_completion_timeout'}
 const answer=await page.locator('[data-care-qa-result]').last().innerText()
  .catch(()=>null);
 const visibleError=await page.locator('[data-care-qa-panel] [role="alert"]').last()
  .innerText().catch(()=>null);
 const focus=answer?assessAquaQuestionAnswerFocus(question,answer):null;
 const sourceLinks=await page.locator('[data-care-qa-result]').last()
  .locator('[data-care-qa-cited-sources] a').count().catch(()=>0);
 const calls=traces.filter(t=>t.stage==='qwen_model_call_timing').length;
 const projection=traces.find(t=>t.stage==='source_gap_singlepass')?.detail??null;
 const row={question,elapsedMs:Date.now()-before,http:http.status(),
  completed:Boolean(answer),visibleError,renderError,focus,modelCalls:calls,
  citationLinks:sourceLinks,projection,answerPreview:answer?.slice(0,750)??null,
  applicationJsErrors:appErrors.filter(e=>e!=='WebSocket closed without opened.'),
 };
 console.log('AQUA_G3_FOCUS_REAL_REACT',JSON.stringify(row).slice(0,5300));
 assert.equal(row.http,200);
 assert.ok(row.modelCalls<=1,'model repetition prohibited');
 assert.equal(row.citationLinks,0,'no unsupported source links');
 assert.deepEqual(row.applicationJsErrors,[]);
 assert.equal(row.renderError,null,'completion should not hang after explicit QA rejection');
 assert.ok(row.completed||Boolean(row.visibleError),
  'show either a real answer or a visible explanation of why the answer was rejected');
 if(answer&&focus?.status==='fail')
  assert.match(answer,/尚未覆盖|未覆盖你的全部问题/u,
   'off-topic final answer must carry an explicit user-visible QA failure');
 // Full product quality remains unapproved until independent factual checks.
 await page.close();
}finally{
 await browser.close();
 await new Promise<void>(resolve=>server.close(()=>resolve()));
 await preview.close();
}
