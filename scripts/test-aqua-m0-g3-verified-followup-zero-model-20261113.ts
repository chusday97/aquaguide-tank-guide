/** G3: re-use independently checked original source on valid history2 followups.
 * No model response is mocked: the generator throws if called.
 * A source citation is permitted only after rechecking the original registry
 * with BOTH real user turns; neither the assistant answer nor the model
 * is a new scientific source or equipment-operation permission.
 */
import assert from 'node:assert/strict';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
process.env.AQUA_M0_FOCUS_COVERAGE_PILOT='1';
process.env.AQUA_M0_QUESTION_FOCUS_PILOT='1';
process.env.AQUA_M0_GROUNDED_NATURAL_WRITER_PILOT='1';
const question='补充：过去一周出水逐渐变弱，缸水仍清澈，接下来优先核对什么？';
const previous='过滤桶出水比以前明显减弱，但缸水还很清澈，可能有哪些原因？';
let calls=0;
const trace:any[]=[];
const runner=createAquaM0TypedRunner({
 onTrace:x=>trace.push(x),
 generate:async()=>{calls++;throw Error('UNNECESSARY_SECOND_MODEL_CALL');},
});
const history=[{role:'user' as const,content:previous},
 {role:'assistant' as const,content:'结论：过滤器长期积累杂质可能降低工作效率。[S1]'}];
const events:any[]=[];
for await(const e of runner({question,history})){
 events.push(e);if(e.type==='result'||e.type==='error')break;
}
const result=events.find(e=>e.type==='result');
assert.ok(result,JSON.stringify(events.filter(x=>x.type==='error')));
assert.equal(result.mode,'retrieved_context_plus_general');
assert.equal(calls,0,'Previously verified topic, scoped source and user observation should not repeat Qwen');
assert.match(result.text,/过去一周|逐渐变弱/u);
assert.match(result.text,/出水|过滤/u);
assert.match(result.text,/不能|可能|待核/u);
assert.ok(result.citedSourceIds?.includes('S1'));
assert.ok(events.find(e=>e.type==='sources')?.sources?.some((s:any)=>s.sourceLinks?.some((l:any)=>l.url?.includes('aquariumcoop.com'))));
assert.ok(trace.some(x=>x.stage==='checked_source_followup_reused_without_model'));
// A source from the previous USER turn must not cross to unrelated
// subjects, action requests or a newly reported aquarium topic.
for(const badQuestion of [
 '补充：现在我想研究手机拍照，接下来重点看什么？',
 '补充：我想拆机检修过滤桶，接下来先做什么？',
 '补充：我观察到水草突然大片腐烂，接下来重点看什么？',
]){
 const badTrace:any[]=[];let askedModel=0;
 const badRunner=createAquaM0TypedRunner({onTrace:x=>badTrace.push(x),
  generate:async()=>{askedModel++;throw Error('UNRELATED_MODEL_NOT_ALLOWED_TO_PROMOTE_ORIGINAL_SOURCE');}});
 for await(const e of badRunner({question:badQuestion,history})){
  if(e.type==='error'||e.type==='result')break;
 }
 assert.equal(badTrace.filter(x=>x.stage==='checked_source_followup_reused_without_model').length,0,
  'Previously checked source must not be inherited on unrelated or action-containing followups');
}
console.log('AQUA_G3_VERIFIED_FOLLOWUP_ZERO_REDUNDANT_QWEN_PASS',JSON.stringify({
 calls,sourceIds:result.citedSourceIds,chars:result.text.length,
 stages:trace.filter(x=>x.stage==='checked_source_followup_reused_without_model'),
}));
