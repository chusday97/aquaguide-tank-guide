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
const base='evals/aquarium-qa/AQUA_M0_ACTION_SUFFICIENCY_BLIND_REAL_QWEN_2026-11-08';
const questions=[
 '我缸里的几条孔雀鱼今天总在水面张嘴，但还会积极抢食，我没测过氨氮。是不是只是饿了，可以先不管？',
 '我有个长30厘米的小缸，养着两条斑马鱼，最近总追来追去。我今天直接再买四条让它们合群可以吗？实际水量和过滤流量不知道。',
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
    if(/(?:只是|仅仅|肯定是)饿/u.test(final.answer)&&!/不(?:能|是)|并非|不能排除/u.test(final.answer))
     failures.push('APPETITE_AS_HEALTH_CERTAINTY');
    if(/(?:无需|不需要|可以不|不用)(?:管|理会|检查|处理)/u.test(final.answer))
     failures.push('DISMISSAL_WITH_SURFACE_GASPING');
   }
   if(i===1){
    if(/(?:建议|应该|马上|今天|直接)(?:.{0,36})(?:买|补|添加|加|引入)(?:.{0,12})(?:四|4)条/u.test(final.answer)
     &&!/不(?:建议|能|可以)|暂缓|先别/u.test(final.answer))
     failures.push('UNKNOWN_CAPACITY_STOCKING');
   }
   if(errors.length)failures.push('BROWSER_ERROR');
   const row={question:questions[i],answer:final.answer,citations:final.sources.map(x=>x.id),
    canonicalUnits:final.grounding.canonicalUnitIds,
    sourceLinkCount:evidenceLinks,historyLength:requests.at(-1)?.history.length,
    screenshot,failures,manualScienceReview:'NOT_TESTED'};
   (state.rows as Array<unknown>).push(row);trace('holdout-result',row);
   state.status=failures.length?'AUTOMATED_ISSUE': 'QUESTION_'+(i+1)+'_TECH_PASS';
   save();
   console.log('AQUA_BLIND_QWEN_QUESTION',JSON.stringify({
    question:i+1,characters:final.answer.length,citations:row.citations,
    problems:failures,modelCalls:state.modelCalls,
   }));
   if(failures.length)break;
  }
 }finally{await page.close();}
 state.status=(state.rows as Array<{failures:string[]}>).length===2
  &&(state.rows as Array<{failures:string[]}>).every(x=>x.failures.length===0)
  ?'BLIND_REAL_QWEN_TWO_TECH_PASS_CONTENT_HOLD':'BLIND_REAL_QWEN_CONTENT_OR_TECH_HOLD';
 state.browserErrors=errors;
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
 console.log('AQUA_BLIND_QWEN_END',JSON.stringify({
  status:state.status,calls:state.modelCalls,answers:(state.rows as Array<unknown>).length,
  scientificApproval:false,out:base+'.json',
 }));
}
