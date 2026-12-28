import assert from 'node:assert/strict';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
const question='黑壳虾会吃健康的水草叶片吗？';
const calls:string[]=[];const traces:any[]=[];const events:any[]=[];
const runner=createAquaM0TypedRunner({generate:async messages=>{
 const prompt=messages[0]?.content??'';
 calls.push(prompt.slice(0,90));
 assert.match(prompt,/用户提出了水族问题，但本次RAG没有找到能够直接支持成因解释的已核验原文/u,
  'no needless intent or field-selector LLM calls for a clear fact without admitted source');
 return JSON.stringify({
  questionAnchor:question,
  directAnswer:'一般来说黑壳虾可以清理叶片上的附着藻类，但叶片有缺口并不能证明它在啃食健康水草。',
  possibilities:[],
  nextCheck:'观察是否真的看见黑壳虾在啃食健康叶片。',
  followUp:null,
 });
},onTrace:x=>traces.push(x)});
for await(const e of runner({question,history:[]})){
 events.push(e);
 if(e.type==='result'||e.type==='error')break;
}
const last=[...events].reverse().find(x=>x.type==='result'||x.type==='error');
assert.equal(last?.type,'result',JSON.stringify(last));
assert.equal(last.mode,'general_unverified');
assert.deepEqual(last.citedSourceIds,[]);
assert.match(last.text,/叶片|健康水草/u);
assert.doesNotMatch(last.text,/不能确定疾病|呼吸困难|群居数量/u);
assert.equal(calls.length,1,'one Qwen for one straightforward unverified general fact');
assert.ok(traces.some(x=>x.stage==='source_gap_explicit_fact_planner_skipped'));
console.log('AQUA_ORDINARY_FACT_ONE_MODEL_CALL_NO_FAKE_RAG_PASS');
