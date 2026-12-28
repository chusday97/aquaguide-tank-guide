/** G3 local no-source first answer must be visible, but NEVER look
 * like a medically verified or completed RAG answer. No model or web.
 */
import assert from 'node:assert/strict';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
Object.assign(process.env,{
 AQUA_M0_INTENT_FIRST_RAG_PILOT:'1',
 AQUA_G3_DOCUMENT_FIRST_CANARY:'1',
 AQUA_G3_FUSED_RANK_WRITE_CANARY:'1',
 AQUA_G3_REVIEW_COMPACT_CANARY:'1',
 AQUA_G3_TASK_EFFECT_PROOF_CANARY:'1',
 AQUA_G3_DISCRIMINATING_CHECK_CANARY:'1',
 AQUA_G3_EVIDENCE_TASK_RELATION_CANARY:'1'
});
let modelCalls=0;
const stages:string[]=[];
const runner=createAquaM0TypedRunner({
 onTrace:t=>stages.push(t.stage),
 generate:async msgs=>{
  modelCalls++;
  if(msgs[0]?.content.includes('AQUA_G3_DOC_FUSED'))
   return JSON.stringify({ids:[],claims:[],articlePlan:{
    leadClaimIds:[],distinctionClaimIds:[]},nextCheck:'',nextCheckChoices:[]});
  throw Error('MUST_NOT_GENERATE_EXTRA_UNVERIFIED_FACTS');
 }
});
const question='我的鱼缸气泵发出更大的嗡嗡声，气泡量却没变，这可能是什么原因？';
const events:any[]=[];
for await(const evt of runner({question,history:[]})){
 events.push(evt);if(evt.type==='result'||evt.type==='error')break;
}
const result=events.find(e=>e.type==='result');
assert.ok(result,'a completed source-gap MUST be a visible status, not an SSE error');
assert.equal(result.mode,'general_unverified');
assert.deepEqual(result.citedSourceIds,[]);
assert.match(result.text,/没能通过核对|没有可负责地给出的原因结论/u);
assert.doesNotMatch(result.text,/一定是|已确诊|已验证原因|马上换水|拆开设备/u);
assert.equal(events.some(e=>e.type==='error'),false);
assert.equal(modelCalls,1,
 'no relevant source ID was chosen -> stop after one fused rank call, no unverified writer/reviewer');
assert.ok(stages.includes('g3_first_answer_evidence_gap_visible'));
assert.equal(stages.includes('g3_cross_turn_ledger_write'),false,
 'no reviewed cause must be persisted for the next question');
console.log('AQUA_G3_NO_SOURCE_FIRST_REPLY_VISIBLE_UNVERIFIED_PASS',
 JSON.stringify({modelCalls,sourceCitations:result.citedSourceIds.length,
 firstAnswerChars:result.text.length,mode:result.mode}));
