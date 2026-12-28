/** Injected provider failure, NOT a real Reviewer acceptance. Ensure a
 * truncated Writer/Reviewer is visible as incomplete, not an empty reply.
 */
import assert from 'node:assert/strict';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
Object.assign(process.env,{
 AQUA_M0_INTENT_FIRST_RAG_PILOT:'1',
 AQUA_G3_DOCUMENT_FIRST_CANARY:'1',
 AQUA_G3_FUSED_RANK_WRITE_CANARY:'1',
 AQUA_G3_ALTERNATIVE_SIDE_REVIEW_CANARY:'1',
 AQUA_G3_ANSWER_PROVIDER:'modelscope',
 AQUA_G3_REAL_WRITER_ATOMIC_REVIEW_CANARY:'1',
 AQUA_G3_DYNAMIC_PUBLISHER_CANARY:'0'
});
const traces=[];
let modelCalls=0;
const question='鱼缸水突然灰白浑浊，怎样区分底砂细屑和细菌性白浊？';
const runner=createAquaM0TypedRunner({
 generate:async()=>{modelCalls++;throw Error('AQUA_MODELSCOPE_TRUNCATED_RESPONSE')},
 onTrace:e=>traces.push(e)
});
const events=[];
for await(const event of runner({question,history:[]}))events.push(event);
const result=events.find(e=>e.type==='result');
assert.ok(result,'Truncated model must show safe incomplete information');
assert.equal(result.mode,'general_unverified');
assert.match(result.text,/PARTIAL · 专业模型本次返回内容不完整/);
assert.deepEqual(result.citedSourceIds,[]);
assert.equal(result.g3EvidenceTask?.complete,false);
assert.equal(result.g3EvidenceTask?.safeDiscriminatorAdmitted,false);
assert.ok(modelCalls>=1);
assert.equal(events.some(e=>e.type==='error'),false);
assert.ok(traces.some(e=>e.stage==='g3_modelscope_transport_partial_visible'&&e.detail?.truncatedResponse===true));
assert.ok(!result.text.includes('可以混养')&&!result.text.includes('药量'),'Cannot grant action');
console.log('AQUA_G3_TRUNCATED_RESPONSE_VISIBLE_PARTIAL_FAIL_CLOSED_PASS',JSON.stringify({mockModelCalls:modelCalls,independentScienceProof:false,taskComplete:false,actionsGranted:false}));
