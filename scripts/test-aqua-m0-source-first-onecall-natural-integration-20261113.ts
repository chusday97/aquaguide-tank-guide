import assert from 'node:assert/strict';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';

const question='迷你鹦鹉鱼一直不产卵，我应该先观察哪些繁殖迹象？';
const original=process.env.AQUA_M0_GROUNDED_NATURAL_WRITER_PILOT;
const intentOriginal=process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
const dynamicOriginal=process.env.AQUA_M0_DYNAMIC_RAG_V1;
// This historical regression explicitly checks the opt-out legacy path.
// Active G3 acceptance is the separate model-first no-template suite.
process.env.AQUA_M0_DYNAMIC_RAG_V1='0';
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
const run=async(pilot:boolean,mode:'good'|'bad')=>{
 if(pilot)process.env.AQUA_M0_GROUNDED_NATURAL_WRITER_PILOT='1';
 else delete process.env.AQUA_M0_GROUNDED_NATURAL_WRITER_PILOT;
 let modelCalls=0;const trace:any[]=[];const events:any[]=[];
 const runner=createAquaM0TypedRunner({onTrace:e=>trace.push(e),generate:async(messages)=>{
  modelCalls++;
  assert.ok(messages[0].content.includes('通俗中文编辑'));
  const src=JSON.parse(messages[1].content);
  assert.equal(src.actionPermission,false);
  const a=src.facts.find((f:any)=>f.statement.includes('个别鱼缸是否已产卵'));
  const b=src.facts.find((f:any)=>f.statement.includes('单独追逐不能证明'));
  assert.ok(a&&b);
  const correct=JSON.stringify({answers:[{index:0,
   answer:'个别鱼缸是否已产卵仍需看到实际卵。单独追逐不能证明已完成配对或即将产卵。',
   factIds:[a.id,b.id]}],readOnlyNext:''});
  if(mode==='good')return correct;
  return JSON.stringify({answers:[{index:0,
   answer:'个别鱼缸是否已产卵仍需看到实际卵。鱼已经感染了细菌，需要马上用药。',
   factIds:[a.id,b.id]}],readOnlyNext:''});
 }});
 for await(const e of runner({question,history:[]})){
  events.push(e);
  if(e.type==='result'||e.type==='error')break;
 }
 const result=events.find(e=>e.type==='result');
 assert.ok(result,'result must survive even when writer rejected: '+JSON.stringify(events.filter(e=>e.type==='error')));
 assert.equal(events.filter(e=>e.type==='error').length,0);
 assert.equal(result.mode,'retrieved_context_plus_general');
 assert.equal(result.citedSourceIds.length,2);
 assert.ok(events.find(e=>e.type==='sources'));
 return{result,modelCalls,trace};
};
try{
 const baseline=await run(false,'good');
 assert.equal(baseline.modelCalls,0,'existing source-first should stay zero-call with pilot OFF');
 const good=await run(true,'good');
 assert.equal(good.modelCalls,1,'one grounded wording call, no intent or repair call');
 assert.ok(good.trace.some(x=>x.stage==='source_first_grounded_natural_writer'&&x.detail.accepted===true));
 assert.ok(good.result.text.length<baseline.result.text.length,'a sourced natural answer must be materially shorter');
 assert.match(good.result.text,/结论：个别鱼缸是否已产卵仍需看到实际卵/u);
 assert.match(good.result.text,/单独追逐不能证明/u);
 assert.ok(!/FishBase|大学收录的研究表明/u.test(good.result.text),'answer must not open with source names');
 const bad=await run(true,'bad');
 assert.equal(bad.modelCalls,1,'rejected draft must not trigger a second model call');
 assert.ok(bad.trace.some(x=>x.stage==='source_first_grounded_natural_writer'&&x.detail.accepted===false));
 assert.equal(bad.result.text,baseline.result.text,'invalid wording must revert to the already source-checked answer');
 console.log('AQUA_SOURCE_FIRST_ONE_QWEN_SUMMARY_MOCK_PASS',JSON.stringify({
  baselineModelCalls:baseline.modelCalls,goodModelCalls:good.modelCalls,
  badModelCalls:bad.modelCalls,sourceCount:good.result.citedSourceIds.length,
  originalChars:baseline.result.text.length,summarizedChars:good.result.text.length,
  excerpt:good.result.text.slice(0,180),
 }));
}finally{
 if(original===undefined)delete process.env.AQUA_M0_GROUNDED_NATURAL_WRITER_PILOT;
 else process.env.AQUA_M0_GROUNDED_NATURAL_WRITER_PILOT=original;
 if(intentOriginal===undefined)delete process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
 else process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT=intentOriginal;
 if(dynamicOriginal===undefined)delete process.env.AQUA_M0_DYNAMIC_RAG_V1;
 else process.env.AQUA_M0_DYNAMIC_RAG_V1=dynamicOriginal;
}
