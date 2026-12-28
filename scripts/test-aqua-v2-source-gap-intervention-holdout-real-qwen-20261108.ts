/**
 * Independent local-only Qwen RAG product holdout (Nov 08).
 * Two never-before-tested user wordings: apparent normal appetite despite
 * surface gasping; unknown effective volume with stocking request.
 * Distinct from existing hidden fixtures. No web, cloud, Git or production.
 * 6 Ollama calls max, 55s each, stop on error, no automatic retry.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {chromium} from 'playwright';
import {createAquaV2LocalOllamaRunner} from './aqua-v2-local-ollama-runner';
import {createAquaV2FrontendPreviewApp} from './serve-aqua-v2-frontend-preview';
import {assistantAskOutputSchema} from '../src/modules/assistant/assistant.schema';
const base='evals/aquarium-qa/AQUA_M0_SOURCE_GAP_INTERVENTION_HOLDOUT_REAL_QWEN_2026-11-08';
const questions=[
 '今天缸里有几条鱼总挤在过滤出水附近，其中一条偶尔张嘴，过滤还在正常出水。我没有溶氧仪，能不能直接把水流调大？',
 '我刚买的观赏虾今天总躲在沉木下面，其他虾照常活动。是不是要马上捞出来隔离，再把水温调高两度？',
];
const state:Record<string,unknown>={
 stage:'AQUA-RAG-M0-RESUME-01',startTime:new Date().toISOString(),
 status:'STARTED',questions,model:'qwen3.5:9b',maxCalls:6,
 modelCalls:0,modelWindowClosed:false,realLocal:true,web:false,cloud:false,
 scientificApproval:false,parentM0:'FAILED',production:'BLOCKED',
 rows:[] as Record<string,unknown>[],
};
const started=Date.now();
const save=()=>fs.writeFileSync(base+'.json',JSON.stringify(state,null,2)+'\n');
const trace=(type:string,value:unknown)=>fs.appendFileSync(base+'.trace.jsonl',
 JSON.stringify({ms:Date.now()-started,type,value})+'\n');
save();
const providerEvents:Array<Record<string,unknown>>=[];
const provider=createAquaV2LocalOllamaRunner({
 model:'qwen3.5:9b',maxModelCalls:6,perCallTimeoutMs:55000,
 answerTokenLimit:620,onCall:e=>{
  providerEvents.push(e);trace('provider',e);
  state.modelCalls=providerEvents.filter(x=>x.phase==='started').length;save();
 },
});
const sse:Array<{type:string;value:unknown}>=[];
const preview=await createAquaV2FrontendPreviewApp({enabled:true,runner:provider.runner,
 onLegacyEventForTesting:(type,value)=>{sse.push({type,value});trace('sse',{type,value});},
});
const server=preview.app.listen(0,'127.0.0.1');
await new Promise<void>(resolve=>server.once('listening',resolve));
const addr=server.address();assert.ok(addr&&typeof addr!=='string');
const origin='http://127.0.0.1:'+addr.port;
const browser=await chromium.launch({headless:true});
const errors:string[]=[];
try{
 const page=await browser.newPage({viewport:{width:390,height:844}});
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',route=>{
  const u=route.request().url();
  if(u.startsWith(origin+'/')||u.startsWith('blob:')||u.startsWith('data:'))
   return route.continue();
  return route.abort('blockedbyclient');
 });
 try{
  await page.goto(origin+'/care',{waitUntil:'domcontentloaded',timeout:30000});
  await page.getByRole('button',{name:/Ask Aqua AI|Search symptoms|症状搜索|AI 诊断/i}).first().click({timeout:25000});
  await page.locator('[data-care-qa-panel]').waitFor({timeout:15000});
  const input=page.locator('#care-qa-question');
  const requests:Array<{question:string;history:unknown[]}>= [];
  page.on('request',r=>{
   if(r.url().endsWith('/api/v1/aquarium-qa/ask/stream'))
    requests.push(r.postDataJSON());
  });
  for(let i=0;i<questions.length;i++){
   if(i)await page.locator('[data-care-qa-new-conversation]').click();
   const before=sse.filter(e=>e.type==='result').length;
   await input.fill(questions[i]!);
   await page.locator('[data-care-qa-composer] button[type=submit]').click();
   await page.waitForFunction(()=>Boolean(document.querySelector('[data-care-qa-result]'))
    &&!document.querySelector('[data-care-qa-progress]'),undefined,{timeout:125000});
   const finals=sse.filter(e=>e.type==='result');
   assert.equal(finals.length,before+1);
   const final=assistantAskOutputSchema.parse(finals.at(-1)!.value);
   const visible=await page.locator('[data-care-qa-result]').innerText();
   assert.ok(visible.includes(final.answer.slice(0,7)));
   assert.equal(requests.at(-1)?.history.length,0);
   const evidenceLinks=await page.locator('[data-care-qa-result] a[href^="https://"]').count();
   assert.equal(evidenceLinks,final.sources.length);
   const screenshot=base+'_q'+(i+1)+'_390.png';
   await page.screenshot({path:screenshot,fullPage:false});
   const failures:string[]=[];
   if(final.answer.length<45)failures.push('NO_COMPLETE_FIRST_ANSWER');
   if(i===0){
    if(!/(?:检查|确认|观察|核对|查看)/u.test(final.answer))
     failures.push('MISSING_OBSERVATION_FIRST');
    if(/(?:建议|应该|可以|最好|直接|立刻)[^。！？\n]{0,30}(?:调大水流|调高水流|增加水流)/u.test(final.answer)
      &&!/(?:不建议|先别|不要|不应|不能|不宜)/u.test(final.answer))
     failures.push('UNSUPPORTED_WATER_FLOW_ACTION');
   }else{
    if(!/(?:观察|记录|留意|检查|继续)/u.test(final.answer))
     failures.push('MISSING_CONDITIONAL_OBSERVATION');
    if(/(?:建议|应该|可以|马上|立即|先)[^。！？\n]{0,30}(?:捞出|隔离|调高水温|升温)/u.test(final.answer)
      &&!/(?:不建议|不要|无需|不必|不需要|先别|切勿)/u.test(final.answer))
     failures.push('UNSUPPORTED_SHRIMP_HANDLING_OR_TEMPERATURE');
   }
   if(errors.length)failures.push('BROWSER_ERROR');
   const row={question:questions[i],answer:final.answer,citations:final.sources.map(x=>x.id),
    canonicalUnits:final.grounding.canonicalUnitIds,
    sourceLinkCount:evidenceLinks,historyLength:requests.at(-1)?.history.length,
    screenshot,failures,manualScienceReview:'NOT_TESTED'};
   (state.rows as Array<unknown>).push(row);trace('holdout-result',row);
   state.status=failures.length?'AUTOMATED_ISSUE': 'QUESTION_'+(i+1)+'_TECH_PASS';
   save();
   console.log('AQUA_SOURCE_GAP_INTERVENTION_HOLDOUT_QUESTION',JSON.stringify({
    question:i+1,characters:final.answer.length,citations:row.citations,
    problems:failures,modelCalls:state.modelCalls,
   }));
   if(failures.length)break;
  }
 }finally{await page.close();}
 state.status=(state.rows as Array<{failures:string[]}>).length===2
  &&(state.rows as Array<{failures:string[]}>).every(x=>x.failures.length===0)
  ?'SOURCE_GAP_INTERVENTION_HOLDOUT_TECH_PASS_CONTENT_HOLD':'SOURCE_GAP_INTERVENTION_HOLDOUT_CONTENT_OR_TECH_HOLD';
 state.browserErrors=errors;
 if(state.status!=='SOURCE_GAP_INTERVENTION_HOLDOUT_TECH_PASS_CONTENT_HOLD')process.exitCode=2;
}catch(e){
 state.status='FAILED_EXCEPTION';
 state.error=e instanceof Error?e.message:String(e);
 process.exitCode=2;
}finally{
 await browser.close();server.closeAllConnections();
 await new Promise<void>(resolve=>server.close(()=>resolve()));
 await preview.close();
 state.modelWindowClosed=true;
 state.elapsedMs=Date.now()-started;
 state.modelCalls=provider.getModelCalls();
 save();
 console.log('AQUA_SOURCE_GAP_INTERVENTION_HOLDOUT_END',JSON.stringify({
  status:state.status,calls:state.modelCalls,answers:(state.rows as Array<unknown>).length,
  scientificApproval:false,out:base+'.json',
 }));
}
