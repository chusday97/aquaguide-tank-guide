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

const base='evals/aquarium-qa/AQUA_M0_BLIND_ACTION_REACT_REPLAY_2026-11-08';
const source='evals/aquarium-qa/AQUA_M0_ACTION_SUFFICIENCY_BLIND_REAL_QWEN_2026-11-08';
const original=JSON.parse(fs.readFileSync(source+'.json','utf8')) as {
 modelCalls:number;modelWindowClosed:boolean;
 rows:Array<{question:string;answer:string}>;
};
const events=fs.readFileSync(source+'.trace.jsonl','utf8').trim().split('\n')
 .map(t=>JSON.parse(t) as {type:string;value:{kind?:string;phase?:string;rawResponse?:string}});
const raw=events.filter(x=>x.type==='provider'&&x.value.kind==='answer'
 &&x.value.phase==='completed').map(x=>x.value.rawResponse??'');
assert.equal(raw.length,2);
assert.equal(original.rows.length,2);
assert.equal(original.modelCalls,5);
assert.equal(original.modelWindowClosed,true);
const realReview=events.find(e=>e.type==='provider'&&e.value.kind==='verify'&&e.value.phase==='completed');
assert.ok(realReview?.value.rawResponse);
const reviewChecks=JSON.parse(realReview.value.rawResponse).checks;
const observedSse:Array<{type:string;value:unknown}>=[];
const runner=async function*(input:AquaV2ShadowInput):AsyncIterable<AquaV2ShadowEvent>{
 const id=original.rows.findIndex(r=>r.question===input.question);
 if(id<0)throw Error('UNREGISTERED_QWEN_HOLDOUT_QUESTION');
 yield* runAquaV2LocalModelFirst(input,{
  assessEvidence:async(_q,candidates)=>id===1&&['S1','S5'].every(ref=>candidates.some(c=>c.id===ref))
   ?['S1','S5']:[],
  verifyClaims:async()=>id===1?reviewChecks:[],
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
    if(i===0){
     assert.match(final.answer,/而非单纯饥饿|不(?:能|要|建议).{0,8}(?:忽略|不管|放任)/u);
     assert.equal(final.sources.length,0,'no reviewed claim should yield zero fabricated source links');
    }else{
     assert.match(final.answer,/不建议.{0,18}(?:再买|加|放)/u);
     assert.match(final.answer,/至少 8\s*[–-]\s*10 条\s*\[S5\]/u,
      'verified source quote must carry citation on numeric atom before semicolon');
     assert.doesNotMatch(final.answer,/群游数量的具体阈值需要本轮可核验/u);
     assert.match(final.answer,/实际水量|过滤流量/u);
     assert.ok(final.sources.length>0);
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
 const summary={status:'BLIND_REAL_QWEN_ACTION_SOURCE_REPLAY_PASS',
  runs,actualModelCalls:0,originalRealModelCalls:5,
  scienceApproval:false,formalM0:'FAILED',production:'BLOCKED'};
 fs.writeFileSync(base+'.json',JSON.stringify(summary,null,2)+'\n');
 console.log('AQUA_BLIND_REAL_QWEN_ACTION_REACT_REPLAY_PASS',JSON.stringify({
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
