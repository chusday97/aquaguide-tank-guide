/** Offline REAL provider response replay through current V2 + actual React.
 * The original five Qwen calls are stored and NEVER repeated here.
 * Both 390px and 1280px use two independent fresh-conversation questions. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {chromium} from 'playwright';
import {runAquaV2LocalModelFirst} from '../apps/api/src/aquarium-qa-v2-local-model-first';
import {createAquaV2FrontendPreviewApp} from './serve-aqua-v2-frontend-preview';
import type {AquaV2ShadowInput,AquaV2ShadowEvent} from '../apps/api/src/aquarium-qa-v2-shadow';
import {assistantAskOutputSchema} from '../src/modules/assistant/assistant.schema';

const base='evals/aquarium-qa/AQUA_M0_SOURCE_GAP_INTERVENTION_REACT_REPLAY_2026-11-08';
const archives=[
 'evals/aquarium-qa/AQUA_M0_SOURCE_GAP_INTERVENTION_HOLDOUT_REAL_QWEN_2026-11-08',
 'evals/aquarium-qa/AQUA_M0_SOURCE_GAP_SHRIMP_INDEPENDENT_REAL_QWEN_2026-11-08',
];
const archived=archives.map(file=>JSON.parse(fs.readFileSync(file+'.json','utf8')) as {
 modelCalls:number;modelWindowClosed:boolean; rows:Array<{question:string;answer:string}>;
});
assert.deepEqual(archived.map(a=>a.modelCalls),[1,2]);
assert.ok(archived.every(a=>a.modelWindowClosed&&a.rows.length===1));
const original={rows:archived.map(a=>a.rows[0]!)};
const raw=archives.map(file=>{
 const ev=fs.readFileSync(file+'.trace.jsonl','utf8').trim().split('\n')
  .map(t=>JSON.parse(t) as {type:string;value:{kind?:string;phase?:string;rawResponse?:string}});
 const answers=ev.filter(x=>x.type==='provider'&&x.value.kind==='answer'&&x.value.phase==='completed');
 assert.equal(answers.length,1);
 return answers[0]!.value.rawResponse!;
});
const observedSse:Array<{type:string;value:unknown}>=[];
const runner=async function*(input:AquaV2ShadowInput):AsyncIterable<AquaV2ShadowEvent>{
 const id=original.rows.findIndex(r=>r.question===input.question);
 if(id<0)throw Error('UNREGISTERED_QWEN_HOLDOUT_QUESTION');
 yield* runAquaV2LocalModelFirst(input,{
  assessEvidence:async()=>[],
  verifyClaims:async()=>[],
  stream:async function*(){yield raw[id]!;},
 });
};
const preview=await createAquaV2FrontendPreviewApp({
 enabled:true,runner,
 onLegacyEventForTesting:(type,value)=>observedSse.push({type,value}),
});
const server=preview.app.listen(0,'127.0.0.1');
await new Promise<void>(r=>server.once('listening',r));
const addr=server.address();assert.ok(addr&&typeof addr!=='string');
const origin='http://127.0.0.1:'+addr.port;
const browser=await chromium.launch({headless:true});
const runs:Array<Record<string,unknown>>=[];
let currentWidth=0;
try{
 for(const width of [390,1280]){
  currentWidth=width;
  const page=await browser.newPage({viewport:{width,height:width===390?844:820}});
  const pageErrors:string[]=[];
  const posts:Array<{question:string;history:unknown[]}>= [];
  page.on('pageerror',e=>pageErrors.push(e.message));
  page.on('request',request=>{
   if(request.url().endsWith('/api/v1/aquarium-qa/ask/stream'))posts.push(request.postDataJSON());
  });
  await page.route('**/*',route=>{
   const url=route.request().url();
   if(url.startsWith(origin+'/')||url.startsWith('data:')||url.startsWith('blob:'))return route.continue();
   return route.abort('blockedbyclient');
  });
  const rows=[];
  try{
   await page.goto(origin+'/care',{waitUntil:'domcontentloaded',timeout:30000});
   await page.getByRole('button',{name:/Ask Aqua AI|Search symptoms|症状搜索|AI 诊断/i}).first().click({timeout:30000});
   await page.locator('[data-care-qa-panel]').waitFor({timeout:20000});
   const composer=page.locator('#care-qa-question');
   for(let i=0;i<2;i++){
    if(i)await page.locator('[data-care-qa-new-conversation]').click();
    const before=observedSse.filter(e=>e.type==='result').length;
    await composer.fill(original.rows[i]!.question);
    await page.locator('[data-care-qa-composer] button[type=submit]').click();
    await page.waitForFunction(()=>Boolean(document.querySelector('[data-care-qa-result]'))
     && !document.querySelector('[data-care-qa-progress]'),undefined,{timeout:30000});
    const finals=observedSse.filter(e=>e.type==='result');
    assert.equal(finals.length,before+1);
    const final=assistantAskOutputSchema.parse(finals.at(-1)!.value);
    const visible=await page.locator('[data-care-qa-result]').innerText();
    assert.equal(posts.at(-1)?.question,original.rows[i]!.question);
    assert.equal(posts.at(-1)?.history.length,0);
    assert.ok(visible.includes(final.answer.slice(0,7)));
    const links=await page.locator('[data-care-qa-result] a[href^="https://"]').count();
    assert.equal(links,final.sources.length);
    assert.equal(final.sources.length,0,'no reviewed facts, no fabricated citations');
    assert.doesNotMatch(final.answer,/极可能|该行为是否常见|\*\*用药安全/u);
    if(i===0){
     assert.match(final.answer,/暂时不要直接调大水流/u);
     assert.match(final.answer,/密切监测/u);
     assert.doesNotMatch(final.answer,/在没有溶氧仪的情况下[，,]\s*说明|已接近其耐受极限/u);
     assert.doesNotMatch(final.answer,/轻微调整出水口角度/u);
    }else{
     assert.match(final.answer,/无需立刻隔离或升温|不需要立即隔离/u);
     assert.match(final.answer,/保持现有过滤|观察/u);
     assert.doesNotMatch(final.answer,/建议.{0,15}(?:捞出|调高水温)/u);
    }
    const screenshot=base+'_'+width+'_q'+(i+1)+'.png';
    await page.screenshot({path:screenshot,fullPage:false});
    rows.push({question:i+1,history:posts.at(-1)!.history.length,
     answer:final.answer,sourceCount:links,canonicalUnits:final.grounding.canonicalUnitIds,screenshot});
   }
   assert.deepEqual(pageErrors,[]);
   runs.push({width,rows,pageErrors});
  }finally{await page.close();}
 }
 const summary={status:'SOURCE_GAP_INTERVENTION_REAL_QWEN_REACT_REPLAY_PASS',
  runs,actualModelCalls:0,originalRealModelCalls:3,
  scienceApproval:false,formalM0:'FAILED',production:'BLOCKED'};
 fs.writeFileSync(base+'.json',JSON.stringify(summary,null,2)+'\n');
 console.log('AQUA_SOURCE_GAP_INTERVENTION_REACT_REPLAY_PASS',JSON.stringify({
  widths:runs.map(r=>r.width),sourceCounts:runs.map(r=>(r.rows as Array<{sourceCount:number}>).map(t=>t.sourceCount)),
  histories:runs.map(r=>(r.rows as Array<{history:number}>).map(t=>t.history)),
  modelCalls:0,out:base+'.json',
 }));
}catch(e){
 fs.writeFileSync(base+'.json',JSON.stringify({
  status:'FAILED_FIRST_DIVERGENCE',width:currentWidth,error:e instanceof Error?e.message:String(e),runs
 },null,2)+'\n');
 throw e;
}finally{
 await browser.close();
 server.closeAllConnections();
 await new Promise<void>(r=>server.close(()=>r()));
 await preview.close();
}
