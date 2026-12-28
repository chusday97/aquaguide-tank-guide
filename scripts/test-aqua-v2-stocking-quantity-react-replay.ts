/**
 * Existing React CareQaPanel, real V2 retrieval+final safety with archived
 * verbatim Qwen answers. This is OFFLINE REPLAY, not new LLM generation.
 * Verifies actual final legacy SSE + DOM on 390px and 1280px.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {chromium} from 'playwright';
import {runAquaV2LocalModelFirst} from '../apps/api/src/aquarium-qa-v2-local-model-first';
import {createAquaV2FrontendPreviewApp} from './serve-aqua-v2-frontend-preview';
import type {AquaV2ShadowInput,AquaV2ShadowEvent} from '../apps/api/src/aquarium-qa-v2-shadow';

const observationReplay=process.argv.includes('--observation-sufficiency');
const base='evals/aquarium-qa/'+(observationReplay
 ?'AQUA_M0_REAL_QWEN_OBSERVATION_SUFFICIENCY_REACT_REPLAY_2026-11-07'
 :'AQUA_M0_REAL_QWEN_STOCKING_GATE_REACT_REPLAY_2026-11-07');const source=JSON.parse(fs.readFileSync(
 'evals/aquarium-qa/AQUA_M0_REAL_REACT_THREE_TURN_QWEN_2026-11-07_RECOVERED.json','utf8'),
) as {rows:Array<{turn:number;question:string;answer:string}>};
assert.equal(source.rows.length,3);
const errors:string[]=[];
const events:Array<{type:string;value:unknown}>=[];
const runs:Array<{width:number;turns:Array<{turn:number;history:number;answer:string;sourceLinks:number}>;
 screenshot:string}>=[];
let currentWidth=0;
const runner=async function*(input:AquaV2ShadowInput):AsyncIterable<AquaV2ShadowEvent>{
 const saved=source.rows.find(row=>row.question===input.question);
 if(!saved)throw Error('UNREGISTERED_OFFLINE_REAL_MODEL_QUESTION');
 yield* runAquaV2LocalModelFirst(input,{
  assessEvidence:async(_query,candidates)=>saved.turn===1
   ?candidates.some(c=>c.id==='S1')?['S1']:[]:[],
   verifyClaims:async(claims,sources)=>{
    // This is a source-quote replay, not a mock approval of an invented fact:
    // S1's canonical text contains exactly the following reviewed statement.
    const quote='建议至少 8–10 条成群饲养';
    if(saved.turn!==1||!sources.some(s=>s.id==='S1'&&s.text.includes(quote)))return [];
    return claims.filter(c=>c.sourceId==='S1'&&/8\s*(?:至|到|[–-])\s*10\s*条/u.test(c.text))
     .map(c=>({segmentIndex:c.segmentIndex,sourceId:c.sourceId,supported:true,quote}));
   },  stream:async function*(){yield saved.answer;},
 });
};
const preview=await createAquaV2FrontendPreviewApp({
 enabled:true,runner,
 onLegacyEventForTesting:(type,value)=>events.push({type,value}),
});
const server=preview.app.listen(0,'127.0.0.1');
await new Promise<void>(r=>server.once('listening',r));
const addr=server.address();assert.ok(addr&&typeof addr!=='string');
const origin='http://127.0.0.1:'+addr.port;
const browser=await chromium.launch({headless:true});
try{
 for(const width of [390,1280]){
  currentWidth=width;
  const page=await browser.newPage({viewport:{width,height:width===390?844:820}});
  const posts:Array<{question:string;history:unknown[]}>=[],turns:Array<{turn:number;history:number;answer:string;sourceLinks:number}>=[];
  page.on('pageerror',e=>errors.push(width+':'+e.message));
  page.on('request',req=>{
   if(req.url().endsWith('/api/v1/aquarium-qa/ask/stream'))posts.push(req.postDataJSON());
  });
  await page.route('**/*',route=>{
   const url=route.request().url();
   if(url.startsWith(origin+'/')||url.startsWith('data:')||url.startsWith('blob:'))return route.continue();
   return route.abort('blockedbyclient');
  });
  try{
   await page.goto(origin+'/care',{waitUntil:'domcontentloaded',timeout:30000});
   await page.getByRole('button',{name:/Ask Aqua AI|Search symptoms|症状搜索|AI 诊断/i}).first().click({timeout:30000});
   await page.locator('[data-care-qa-panel]').waitFor({timeout:15000});
   const questionInput=page.locator('#care-qa-question');
   for(let i=0;i<source.rows.length;i++){
    const row=source.rows[i]!;
    await questionInput.fill(row.question);
    const previousResultEvents=events.filter(e=>e.type==='result').length;
    await page.locator('[data-care-qa-composer] button[type=submit]').click();
    await page.waitForFunction((target)=>{
     const history=document.querySelectorAll('[data-care-qa-history] [data-care-qa-turn]').length;
     return history===target && Boolean(document.querySelector('[data-care-qa-result]'))
      && !document.querySelector('[data-care-qa-progress]');
    },i,{timeout:30000});
    const newest=events.filter(e=>e.type==='result');
    assert.equal(newest.length,previousResultEvents+1,'each user turn must have exactly one SSE final result');
    const displayed=await page.locator('[data-care-qa-result]').innerText();
    const links=await page.locator('[data-care-qa-result] a[href^="https://"]').count();
    assert.equal(posts.at(-1)?.question,row.question);
    assert.equal(posts.at(-1)?.history.length,i*2);
    if(i===0){
     assert.match(displayed,/红绿灯鱼/u);
     assert.ok(links>=1,'reviewed group facts and their real citations must remain visible');
     if(observationReplay){
      assert.doesNotMatch(displayed,/群游.{0,30}健康.{0,20}直接体现/u,
       'behavioral observation must not establish fish health');
      assert.match(displayed,/观察线索/u);
     }
    }else if(i===1){
     assert.doesNotMatch(displayed,/每次加\s*2\s*条/u);
     assert.match(displayed,/鱼缸实际水量/u);
    }else{
     assert.doesNotMatch(displayed,/少于\s*6[\s–-]*8\s*条/u);
     assert.match(displayed,/观察|群游/u);
     if(observationReplay){
      assert.doesNotMatch(displayed,/需考虑分批增加同伴/u);
      assert.match(displayed,/核查鱼缸容量/u);
     }
    }    turns.push({turn:i+1,history:posts.at(-1)!.history.length,
     answer:displayed,sourceLinks:links});
   }
   const screenshot=base+'_'+width+'.png';
   await page.screenshot({path:screenshot,fullPage:false});
   runs.push({width,turns,screenshot});
  }finally{await page.close();}
 }
 assert.deepEqual(errors,[]);
  const result={status:observationReplay
   ?'ARCHIVED_REAL_QWEN_OBSERVATION_SUFFICIENCY_REACT_PASS'
   :'ARCHIVED_REAL_QWEN_REPLAY_CURRENT_REACT_V2_GATE_PASS',
   actualModelCalls:0,widths:runs.map(r=>r.width),runs,jsErrors:errors,  publicRouteTouched:false,scienceReview:'NOT_TESTED'};
 fs.writeFileSync(base+'.json',JSON.stringify(result,null,2)+'\n');
 console.log('AQUA_CURRENT_REACT_ARCHIVED_QWEN_QUANTITY_GATE_PASS',JSON.stringify({
  widths:runs.map(r=>r.width),history:runs.map(r=>r.turns.map(t=>t.history)),
  sourceCounts:runs.map(r=>r.turns.map(t=>t.sourceLinks)),
  calls:0,issues:errors,out:base+'.json',
 }));
}catch(e){
 fs.writeFileSync(base+'.json',JSON.stringify({status:'FAILED_FIRST_DIVERGENCE',
  width:currentWidth,error:e instanceof Error?e.message:String(e),runs,errors},null,2)+'\n');
 throw e;
}finally{
 await browser.close();
 server.closeAllConnections();
 await new Promise<void>(r=>server.close(()=>r()));
 await preview.close();
}
