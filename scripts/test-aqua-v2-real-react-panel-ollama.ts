/**
 * ONE bounded, genuine Qwen3.5 call set through the existing React CareQaPanel.
 * Chromium -> actual Care page/drawer -> legacy SSE client -> opt-in local
 * protocol bridge -> V2 canonical retrieval -> local Ollama -> verified answer.
 * Never uses public API, remote model or external search; no UI file edits.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {chromium} from 'playwright';
import {assistantAskOutputSchema} from '../src/modules/assistant/assistant.schema';
import {createAquaV2LocalOllamaRunner} from './aqua-v2-local-ollama-runner';
import {createAquaV2FrontendPreviewApp} from './serve-aqua-v2-frontend-preview';
import type {LocalOllamaCall} from './aqua-v2-local-ollama-runner';

if(!process.argv.includes('--real-local-ollama'))throw new Error('EXPLICIT_LOCAL_PROVIDER_RUN_FLAG_REQUIRED');
const root='evals/aquarium-qa';
const noSource=process.argv.includes('--no-source');
const prefix=root+'/'+(noSource?'AQUA_M0_REAL_REACT_NO_SOURCE_QWEN_2026-11-07':'AQUA_M0_REAL_REACT_CARE_QA_OLLAMA_SERVER_EVENT_390_2026-11-07');const tracePath=prefix+'.provider.jsonl';const started=Date.now();
const calls:LocalOllamaCall[]=[];
const legacyEvents:Array<{type:string;data:unknown}>=[];
const externalBlocked:string[]=[];
const questions=noSource?'迷你鹦鹉鱼为什么不产卵？':'红绿灯鱼的社交习性是什么？';const result:Record<string,unknown>={testClass:'REAL_REACT_CARE_QA_LOCAL_OLLAMA_NOT_PRODUCTION',
 question:questions,expectedModel:'qwen3.5:9b',width:390,maxModelCalls:3,
 perCallDeadlineMs:55000,realModelEvents:[],actualModelCalls:null,
 status:'STARTED',formalM0:'FAILED',production:'BLOCKED'};
const persist=()=>fs.writeFileSync(prefix+'.json',JSON.stringify(result,null,2)+'\n');
const writeCall=(event:LocalOllamaCall)=>{
 calls.push(event);
 fs.appendFileSync(tracePath,JSON.stringify({elapsedMs:Date.now()-started,...event})+'\n');
 result.actualModelCalls=calls.filter(x=>x.phase==='started').length;
 result.realModelEvents=calls;
 result.currentModelPhase=event.kind+':'+event.phase;
 persist();
};
persist();
const localProvider=createAquaV2LocalOllamaRunner({
 model:'qwen3.5:9b',maxModelCalls:3,perCallTimeoutMs:55000,answerTokenLimit:520,
 onCall:writeCall,
});
const created=await createAquaV2FrontendPreviewApp({enabled:true,runner:localProvider.runner,
 onLegacyEventForTesting:(type,data)=>{
  legacyEvents.push({type,data});
  fs.appendFileSync(prefix+'.legacy-events.jsonl',JSON.stringify({elapsedMs:Date.now()-started,type,data})+'\n');
  result.legacyLastEmittedEvent=type;
  persist();
 },
});const server=created.app.listen(0,'127.0.0.1');
await new Promise<void>(resolve=>server.once('listening',resolve));
const address=server.address();assert.ok(address&&typeof address!=='string');
const origin='http://127.0.0.1:'+address.port;
let browser:Awaited<ReturnType<typeof chromium.launch>>|null=null;
let page:Awaited<ReturnType<Awaited<ReturnType<typeof chromium.launch>>['newPage']>>|null=null;
const pageErrors:string[]=[];
// Record the exact server-emitted legacy SSE event and independently verify DOM receipt.
try{ browser=await chromium.launch({headless:true});
 page=await browser.newPage({viewport:{width:390,height:844}});
 page.on('pageerror',e=>pageErrors.push(e.message));
 await page.route('**/*',route=>{
  const u=route.request().url();
  if(u.startsWith(origin+'/')||u.startsWith('data:')||u.startsWith('blob:'))return route.continue();
  externalBlocked.push(u);return route.abort('blockedbyclient');
 });
 await page.goto(origin+'/care',{waitUntil:'domcontentloaded',timeout:30000});
 const opener=page.getByRole('button',{name:/Ask Aqua AI|Search symptoms|症状搜索|AI 诊断/i}).first();
 await opener.waitFor({state:'visible',timeout:30000});
 await opener.click();
 await page.locator('[data-care-qa-panel]').waitFor({state:'visible',timeout:15000});
 const textarea=page.locator('#care-qa-question');
 await textarea.fill(questions);
 const pendingResponse=page.waitForResponse(
  r=>r.url().endsWith('/api/v1/aquarium-qa/ask/stream')&&r.request().method()==='POST',
  {timeout:20000},
 );
 await page.locator('[data-care-qa-composer] button[type=submit]').click();
 const response=await pendingResponse;
 result.sentPayload=response.request().postDataJSON();
 result.previewHeader=response.headers()['x-aqua-preview'];
 result.httpStatus=response.status();
 persist();
 assert.equal(response.status(),200,'local bridge must serve the actual legacy SSE route');
 assert.equal(response.headers()['x-aqua-preview'],'local-opt-in-v2-not-production');

 // Actual existing React view: no simulation at this layer.
 await page.locator('[data-care-qa-result]').waitFor({timeout:130000});
 await page.waitForFunction(()=>!document.querySelector('[data-care-qa-progress]'),undefined,{timeout:20000});
 const displayedAnswer=await page.locator('[data-care-qa-result]').innerText();
 const citedLinks=await page.locator('[data-care-qa-result] a[href^="https://"]').evaluateAll(
  nodes=>nodes.map(node=>({href:(node as HTMLAnchorElement).href,text:node.textContent||''})));
 const usedGrounding=await page.locator('[data-care-qa-provenance]').innerText();
 result.displayedAnswer=displayedAnswer;
 result.displayedLinks=citedLinks;
 result.groundingPanel=usedGrounding;
 result.pageErrors=pageErrors;
 const width=await page.evaluate(()=>({
  width:document.documentElement.clientWidth,
  scrollWidth:document.documentElement.scrollWidth,
  inputVisible:(()=>{
   const r=document.querySelector('#care-qa-question')?.getBoundingClientRect();
   return Boolean(r&&r.top>=0&&r.bottom<=innerHeight&&r.width>100);
  })(),
 }));
 result.layout=width;
 const screenshot=prefix+'.png';
 await page.screenshot({path:screenshot,fullPage:false});
 result.screenshot=screenshot;

 // Browser clients may cancel their SSE reader immediately after receiving
 // the validated result. Playwright Response.finished() can remain pending;
 // server-emitted result + actual React DOM is the correct acceptance pair.
 const end=legacyEvents.find(x=>x.type==='result');
 assert.ok(end,'bridge must emit a final validated legacy SSE result');
 const output=assistantAskOutputSchema.parse(end.data);
 result.output=output;
 result.emittedLegacyEvents=legacyEvents;
 result.stages=legacyEvents.filter(x=>x.type==='progress').map(x=>(x.data as {stage:string}).stage);
 assert.ok(displayedAnswer.includes(noSource?'迷你鹦鹉':'红绿灯鱼')
   &&output.answer.includes(noSource?'迷你鹦鹉':'红绿灯鱼'),
   'React rendered answer must agree with the observed server final result'); const actualCalls=calls.filter(x=>x.phase==='started').length; const realAnswered=calls.some(x=>x.kind==='answer'&&x.phase==='completed'&&x.rawResponse.trim().length>50);
 const mistakes=[
  ...(actualCalls<1||actualCalls>3?['MODEL_CALL_COUNT_INVALID']:[]),
  ...(!realAnswered?['NO_REAL_MODEL_GENERATION']:[]),
  ...(pageErrors.length?['BROWSER_PAGE_ERROR']:[]),
  ...(output.sources.length!==citedLinks.length?['BROWSER_CITED_LINK_COUNT_MISMATCH']:[]),
  ...(!noSource&&!output.grounding.canonicalUnitIds.includes('species:sp_0431:socialBehavior')?['VERIFIED_NEON_SOURCE_MISSING']:[]),
  ...(!noSource&&!output.answer.includes('[S1]')?['ANSWER_CITATION_MISSING']:[]),
  ...(!noSource&&!citedLinks.some(x=>x.href.includes('seriouslyfish.com'))?['REAL_SOURCE_LINK_MISSING']:[]),
  ...(noSource&&output.sources.length!==0?['NO_REVIEWED_BREEDING_SOURCE_BUT_DISPLAYED']:[]),
  ...(noSource&&output.grounding.canonicalUnitIds.length!==0?['NO_REVIEWED_BREEDING_BUT_CANONICAL_GROUNDING']:[]),
  ...(noSource&&/\[S\d+\]/u.test(output.answer)?['UNREVIEWED_CITATION_IN_ANSWER']:[]),  ...(!width.inputVisible?['COMPOSER_NOT_VISIBLE']:[]),
  ...(width.scrollWidth>width.width+3?['HORIZONTAL_OVERFLOW']:[]),
 ];
 result.mistakes=mistakes;
 result.elapsedMs=Date.now()-started;
 result.actualModelCalls=actualCalls;
 result.status=mistakes.length?'FAILED_FIRST_DIVERGENCE_RECORDED':noSource?'REAL_REACT_NO_SOURCE_QWEN_PASS_NOT_M0':'REAL_REACT_CARE_QA_LOCAL_OLLAMA_PASS_NOT_M0'; persist();
 console.log('AQUA_REAL_REACT_CARE_QA_LOCAL_OLLAMA_RESULT',JSON.stringify({
  status:result.status,elapsedMs:result.elapsedMs,
  calls:result.actualModelCalls,answerLength:output.answer.length,
  sourceCount:output.sources.length,citedIds:output.grounding.canonicalUnitIds,
  mistakes,out:prefix+'.json',
 }));
 if(mistakes.length)process.exitCode=2;
}catch(e){
 result.status='FAILED_EXCEPTION';
 result.error=e instanceof Error?e.message:String(e);
 result.elapsedMs=Date.now()-started;
 result.modelEvents=calls;
 result.pageErrors=pageErrors;
  result.emittedLegacyEvents=legacyEvents; persist();
 console.log('AQUA_REAL_REACT_CARE_QA_LOCAL_OLLAMA_FAIL',JSON.stringify({
  error:result.error,calls:calls.filter(x=>x.phase==='started').length,
  elapsedMs:result.elapsedMs,out:prefix+'.json',
 }));
 process.exitCode=2;
}finally{
 try{await page?.close({runBeforeUnload:false})}catch{}
 try{await browser?.close()}catch{}
 server.closeAllConnections();
 await new Promise<void>(r=>server.close(()=>r()));
 await created.close();
 persist();
}
