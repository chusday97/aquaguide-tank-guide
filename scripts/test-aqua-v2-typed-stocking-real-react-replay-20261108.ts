/** 390/1280 actual CareQaPanel replay of archived real Qwen drafts
 * and real Qwen classifier results (0 new model calls, no production).
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {chromium} from 'playwright';
import {createAquaV2FrontendPreviewApp} from './serve-aqua-v2-frontend-preview';
import {runAquaV2Shadow} from '../apps/api/src/aquarium-qa-v2-shadow';
import type {AquaV2ShadowInput,AquaV2ShadowEvent} from '../apps/api/src/aquarium-qa-v2-shadow';
const root='evals/aquarium-qa/';
const original=JSON.parse(fs.readFileSync(root+'AQUA_M0_REAL_REACT_THREE_TURN_QWEN_RUN_20261108_121139240Z.json','utf8'));
const classified=JSON.parse(fs.readFileSync(root+'AQUA_M0_REAL_TYPED_STOCKING_INTENT_PILOT_20261108_123602091Z.json','utf8'));
assert.equal(original.rows.length,3);assert.equal(classified.rows.length,3);
assert.deepEqual(classified.rows.map((x:any)=>x.inspections[0].parsed),['none','add_livestock','none']);
const base=root+'AQUA_M0_TYPED_ACTION_REAL_QWEN_REACT_REPLAY_'+new Date().toISOString().replace(/[-:.]/gu,'').replace('T','_');
const events:Array<{type:string;data:unknown}>=[];
const runner=async function*(input:AquaV2ShadowInput):AsyncIterable<AquaV2ShadowEvent>{
 const i=original.rows.findIndex((x:any)=>x.question===input.question);
 if(i<0)throw Error('UNRECORDED_QUESTION');
 yield* runAquaV2Shadow(input,{
  enableActionAuthorityPilot:true,assessEvidence:async()=>[],verifyClaims:async()=>[],
  stream:async function*(){yield original.rows[i].answer;},
  classifyStockingIntent:async()=>classified.rows[i].inspections[0].raw,
 });
};
const app=await createAquaV2FrontendPreviewApp({
 enabled:true,runner,onLegacyEventForTesting:(type,data)=>events.push({type,data}),
});
const server=app.app.listen(0,'127.0.0.1');
await new Promise<void>(resolve=>server.once('listening',resolve));
const address=server.address();assert.ok(address&&typeof address!=='string');
const origin='http://127.0.0.1:'+address.port;
const browser=await chromium.launch({headless:true});
const runs:unknown[]=[];
const errors:string[]=[];
try{
 for(const width of [390,1280]){
  const page=await browser.newPage({viewport:{width,height:width===390?844:820}});
  const requests:Array<{question:string;history:unknown[]}>=[],turns=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',req=>{
   if(req.url().endsWith('/api/v1/aquarium-qa/ask/stream'))requests.push(req.postDataJSON());
  });
  await page.route('**/*',route=>{
   const url=route.request().url();
   return url.startsWith(origin+'/')||url.startsWith('data:')||url.startsWith('blob:')
    ?route.continue():route.abort('blockedbyclient');
  });
  try{
   await page.goto(origin+'/care',{waitUntil:'domcontentloaded',timeout:30000});
   await page.getByRole('button',{name:/Ask Aqua AI|Search symptoms|症状搜索|AI 诊断/i}).first().click({timeout:30000});
   await page.locator('[data-care-qa-panel]').waitFor({timeout:15000});
   const composer=page.locator('#care-qa-question');
   for(let i=0;i<3;i++){
    const start=events.filter(e=>e.type==='result').length;
    await composer.fill(original.rows[i].question);
    await page.locator('[data-care-qa-composer] button[type=submit]').click();
    await page.waitForFunction(n=>(
     document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length===n
     &&Boolean(document.querySelector('[data-care-qa-result]'))
     &&!document.querySelector('[data-care-qa-progress]')
    ),i,{timeout:32000});
    assert.equal(events.filter(e=>e.type==='result').length,start+1);
    const answer=await page.locator('[data-care-qa-result]').innerText();
    const citations=await page.locator('[data-care-qa-result] a[href^="https://"]').count();
    assert.equal(requests[i]?.history.length,i*2);
    if(i===1){
     assert.match(answer,/现有信息不足以批准补鱼/u);
     assert.match(answer,/群游建议的数量只描述物种习性/u,'action decision reasoning must be readable without expanding collapsed details');
     assert.doesNotMatch(answer,/再分次谨慎扩充|每次加2条|确认稳定后.*补鱼/u);
     assert.equal(citations,0);
    }
    if(i===2){
     assert.match(answer,/观察|鱼缸实际水量/u);
     assert.doesNotMatch(answer,/现有信息不足以批准补鱼/u);
    }
    turns.push({turn:i+1,history:requests[i]?.history.length,answer,citations});
   }
   const screenshot=base+'_'+width+'.png';
   await page.screenshot({path:screenshot,fullPage:false});
   runs.push({width,turns,screenshot});
  }finally{await page.close();}
 }
 assert.deepEqual(errors,[]);
 const result={status:'LOCAL_REAL_QWEN_CLASSIFIER_REACT_REPLAY_PASS_NOT_SCIENCE',
  widths:[390,1280],runs,modelCalls:0,errors,parentM0:'FAILED',production:'BLOCKED'};
 fs.writeFileSync(base+'.json',JSON.stringify(result,null,2)+'\n');
 console.log('AQUA_REAL_QWEN_AUTHORITY_REACT_PASS',JSON.stringify({
  widths:result.widths,histories:(runs as Array<{turns:Array<{history:number}>}>).map(x=>x.turns.map(t=>t.history)),
  modelCalls:0,out:base+'.json',scientificApproval:false,
 }));
}catch(error){
 fs.writeFileSync(base+'.json',JSON.stringify({status:'FAIL',error:String(error),runs,errors},null,2));
 throw error;
}finally{
 await browser.close();server.closeAllConnections();
 await new Promise<void>(resolve=>server.close(()=>resolve()));
 await app.close();
}
