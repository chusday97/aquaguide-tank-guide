/** Aqua G3 local two-call budget and ModelScope no-retry contract.
 * Pure clock and mock transport; no credentials, network or source facts. */
import assert from 'node:assert/strict';
import {
 createAquaG3ReviewedTwoCallBudget as budget,
 AQUA_G3_REVIEWED_TWO_CALL_TOTAL_MS as total,
 AQUA_G3_REVIEWED_WRITER_MAX_MS as writerMax,
 AQUA_G3_REVIEWED_REVIEWER_MAX_MS as reviewerMax,
 AQUA_G3_REVIEWED_REVIEWER_RESERVED_MS as reviewerReserve
} from './aqua-rag-m0-kimi-budget';
import {callAquaModelScope} from '../apps/api/src/aquarium-qa-modelscope-provider';
import {AQUA_G3_MULTI_REVIEWED_RELATION_WRITER as writer}
 from './aqua-g3-reviewed-multi-inference';

assert.equal(total,40_000);
assert.equal(writerMax,18_000);
assert.equal(reviewerMax,18_000);
assert.ok(reviewerReserve>=12_000,'Always reserve time for independent review');
let now=1000;
const q=budget(()=>now);
const a=q.forStage('writer');
assert.equal(a.limitMs,writerMax);
now+=writerMax;
const b=q.forStage('reviewer');
assert.equal(b.limitMs,reviewerMax);
assert.ok(a.signal!==b.signal);
assert.equal(q.remainingMs(),total-writerMax);
now+=reviewerMax;
const low=q.forStage('reviewer');
assert.ok(low.limitMs<=total-writerMax-reviewerMax);
now+=total-writerMax-reviewerMax;
assert.throws(()=>q.forStage('reviewer'),/AQUA_G3_REVIEWED_REVIEWER_BUDGET_EXHAUSTED/);
assert.throws(()=>q.forStage('writer'),/AQUA_G3_REVIEWED_WRITER_BUDGET_EXHAUSTED/);
const aborted=new AbortController();aborted.abort();
assert.equal(budget().forStage('writer',aborted.signal).signal.aborted,true);
const almost=budget(()=>now);
now+=total-reviewerReserve+1;
assert.throws(()=>almost.forStage('writer'),/WRITER_BUDGET_EXHAUSTED/,
 'Never start Writer if independent Reviewer cannot still run');

Object.assign(process.env,{
 AQUA_G3_ANSWER_PROVIDER:'modelscope',
 AQUA_G3_DOCUMENT_FIRST_CANARY:'1',
 AQUA_G3_MODELSCOPE_TRANSPORT_RETRY_CANARY:'1',
 AQUA_MODELSCOPE_TOKEN:'fixture-no-real-token',
 AQUA_MODELSCOPE_MODEL:'Qwen/Qwen3.5-35B-A3B',
 AQUA_MODELSCOPE_BASE_URL:'https://api-inference.modelscope.cn/v1'
});
let attempts=0;
const events:Array<{retrying:boolean;causeCode:string}>=[];
const fails:typeof fetch=async()=>{
 attempts++;
 const err=new TypeError('redacted');
 (err as TypeError&{cause?:{code:string}}).cause={code:'UND_ERR_CONNECT_TIMEOUT'};
 throw err;
};
const request=[{role:'system' as const,content:writer},
 {role:'user' as const,content:'{"question":"irrelevant fixture"}'}];
await assert.rejects(()=>callAquaModelScope(request,undefined,{
 fetcher:fails,allowTransportRetry:false,
 onTransportEvent:e=>events.push({retrying:e.retrying,causeCode:e.causeCode})
}),/AQUA_MODELSCOPE_TRANSPORT_FAILURE_UND_ERR_CONNECT_TIMEOUT/);
assert.equal(attempts,1,'No silent network retry for reviewed two-call pair');
assert.deepEqual(events,[{retrying:false,causeCode:'UND_ERR_CONNECT_TIMEOUT'}]);
let legacyAttempts=0;
const firstTransient:typeof fetch=async()=>{
 legacyAttempts++;
 if(legacyAttempts===1){
  const err=new TypeError('redacted');
  (err as TypeError&{cause?:{code:string}}).cause={code:'UND_ERR_CONNECT_TIMEOUT'};
  throw err;
 }
 return new Response(JSON.stringify({choices:[{message:{content:'{"claims":[]}'},
  finish_reason:'stop'}]}),{status:200});
};
const resumed=await callAquaModelScope(request,undefined,{
 fetcher:firstTransient,allowTransportRetry:true
});
assert.equal(resumed,'{"claims":[]}');
assert.equal(legacyAttempts,2,'Opt-in retry for unrelated legacy route remains');
console.log('AQUA_G3_REVIEWED_TWO_CALL_JOINT_DEADLINE_AND_NO_RETRY_PASS',{
 total,writerMax,reviewerMax,reviewerReserve,
 stageSignalsIndependent:true,networkRetriesOnCriticalPair:0,
 otherLegacyProviderRetryUnaffected:true,externalNetworkCalls:0
});
