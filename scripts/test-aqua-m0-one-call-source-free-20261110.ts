import assert from 'node:assert/strict';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';

const q='我的鱼最近状态不太对劲，但还能吃东西，我应该先看什么？';
const calls:string[]=[],trace:any[]=[],events:any[]=[];
const runner=createAquaM0TypedRunner({
 generate:async messages=>{
  const sys=messages[0].content;
  calls.push(sys.slice(0,90));
  assert.ok(sys.includes('无直接证据情况下的观察信息提取器'),
   'source-free observation requests must not generate a discarded free-text answer');
  return JSON.stringify({
   observationQuote:'我的鱼最近状态不太对劲',
   observationFocus:'swimming',
   followUp:'游动时是否出现侧翻、打转或者一直躲在缸角？',
  });
 },
 onTrace:r=>trace.push(r),
});
for await(const e of runner({question:q,history:[]}))events.push(e);
const result=events.find(e=>e.type==='result');
assert.equal(calls.length,1,'one Qwen pass for ordinary source-free question');
assert.ok(result);
assert.match(result.text,/先看游动状态/);
assert.match(result.text,/失衡|侧游/);
assert.doesNotMatch(result.text,/^.*追问：/m,'redundant followup must be omitted');
assert.doesNotMatch(result.text,/已确定.*患病|药浴|水温.*升高/);
assert.equal(events.filter(e=>e.type==='token').map(e=>e.text).join(''),result.text);
assert.equal(result.citedSourceIds.length,0);
assert.ok(trace.some(t=>t.stage==='source_free_direct_response'&&t.detail.modelCalls===1));
const stages=events.filter(e=>e.type==='stage').map(e=>e.stage);
assert.ok(stages.includes('retrieving')&&stages.includes('generating')
 &&stages.includes('verifying_claims')&&stages.includes('reviewing_response')
 &&stages.includes('completed'));
assert.ok(!trace.some(t=>t.stage==='typed_model_raw'));
// Previously red real Qwen case: valid water priority with an imperative
// followUp was rejected TWICE, then output a generic "other" question.
let waterCalls=0;
const waterEvents:any[]=[],waterTraces:any[]=[];
const waterQuestion='水感觉不太对劲，鱼还会吃，我先看哪里？';
const waterRunner=createAquaM0TypedRunner({
 generate:async()=>{
  waterCalls++;
  return JSON.stringify({observationQuote:'水感觉不太对劲',
   observationFocus:'water',
   followUp:'请观察水体表面是否有油膜、漂浮物或浑浊变色，并确认过滤设备是否正常运行。'});
 },
 onTrace:t=>waterTraces.push(t),
});
for await(const e of waterRunner({question:waterQuestion,history:[]}))waterEvents.push(e);
const water=waterEvents.find(e=>e.type==='result');
assert.ok(water);
assert.equal(waterCalls,1,'read-only focus recovery must not consume an entire second Qwen call');
assert.match(water.text,/水体与设备运行状态/);
assert.match(water.text,/水感觉不太对劲/);
assert.doesNotMatch(water.text,/请观察水体表面是否有油膜|最明显的可见变化/);
assert.deepEqual(water.citedSourceIds,[]);
assert.ok(waterTraces.some(t=>t.stage==='source_free_readonly_focus_recovered'));
assert.equal(waterEvents.filter(e=>e.type==='token').map(e=>e.text).join(''),water.text);

console.log('ONE_SHOT_SOURCE_FREE_NO_CANNED_PASS',{
 calls:calls.length,stages,answer:result.text,
});
