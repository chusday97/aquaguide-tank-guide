import assert from 'node:assert/strict';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
const first='鱼缸玻璃内侧出现很薄的绿色膜，但缸水仍然清澈，应该先怎么区分？';
const question='补充：绿色只附着在前玻璃上，水本身还是透明的，下一步重点观察什么？';
const values=['AQUA_M0_INTENT_FIRST_RAG_PILOT','AQUA_M0_FOCUS_COVERAGE_PILOT',
 'AQUA_M0_QUESTION_FOCUS_PILOT','AQUA_M0_GROUNDED_NATURAL_WRITER_PILOT'];
const prev=values.map(k=>process.env[k]);
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
process.env.AQUA_M0_FOCUS_COVERAGE_PILOT='1';
process.env.AQUA_M0_QUESTION_FOCUS_PILOT='1';
delete process.env.AQUA_M0_GROUNDED_NATURAL_WRITER_PILOT;
try{
 let modelCalls=0;
 const traces:any[]=[];
 let result:any=null;
 for await(const e of createAquaM0TypedRunner({
  onTrace:t=>traces.push(t),
  generate:async()=>{modelCalls++;throw Error('UNEXPECTED_MODEL_CALL')},
 })({question,history:[
  {role:'user',content:first},
  {role:'assistant',content:'请先区分附着在玻璃的绿膜还是整缸绿水'},
 ]})){
  if(e.type==='result'||e.type==='error'){result=e;break}
 }
 assert.equal(result?.type,'result',JSON.stringify(result));
 assert.equal(modelCalls,0,'confirmed source branch must not need model');
 assert.deepEqual(result.citedSourceIds,['S1']);
 assert.match(result.text,/你补充|根据你补充/u);
 assert.match(result.text,/附着藻|附着/u);
 assert.doesNotMatch(result.text,/整缸水体呈绿色且浑浊时/u,
  'confirmed attached branch must not repeat conflicting green-water alternative');
 assert.doesNotMatch(result.text,/你实际观察到的是哪一种情况/u,
  'do not ask the same already answered question');
 assert.match(result.text,/范围|变化/u);
 assert.equal(result.conditionalGuidance,undefined);
 assert.ok(traces.some(x=>x.stage==='checked_general_public_fact_selection'
  &&x.detail?.selectionMode==='user_confirmed_current_fact'));
 console.log('AQUA_G3_CONFIRMED_FOLLOWUP_REUSES_ONLY_ONE_SOURCE_PASS',JSON.stringify({
  sourceIds:result.citedSourceIds,text:result.text.slice(0,600),modelCalls,
 }));
}finally{
 values.forEach((k,i)=>prev[i]===undefined?delete process.env[k]:process.env[k]=prev[i]);
}
