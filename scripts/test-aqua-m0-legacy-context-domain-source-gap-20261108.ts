/** The semantic domain retry fixes wrong-domain early return; it does NOT
 * solve Legacy's source-gap fallback nor medically review generated drafts.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {runAquariumQaExternalEvidenceWithBailian}
 from '../apps/api/src/aquarium-qa-external-evidence-provider';

const root='evals/aquarium-qa/';
const dry=JSON.parse(fs.readFileSync(root+'AQUA_M0_LEGACY_CONTEXT_DOMAIN_SERVICE_REPLAY_20261108.json','utf8')) as {
 requests:Array<{id:string;optIn:boolean;received:string[];mode:string|null}>;
};
const answerFile='AQUA_M0_LEGACY_CONTEXT_REAL_ANSWER_QWEN_20261108_145348059Z.json';
const real=JSON.parse(fs.readFileSync(root+answerFile,'utf8')) as {
 rows:Array<{id:string;modelCalled:boolean;answer:string;answerMode:string|null;citations:string[]}>;
 calls:number;status:string;
};
assert.equal(real.calls,2);
assert.equal(real.status,'DOMAIN_PASS_REAL_ANSWER_CONTENT_HOLD');
assert.equal(real.rows.length,3);
assert.deepEqual(real.rows.map(x=>x.modelCalled),[true,false,true]);
const expected={
 g2_t2:'kb_answer',
 g3_t2:null,
 g3_t3:'kb_answer',
} as const;
for(const [id,mode] of Object.entries(expected)){
 const replay=dry.requests.find(x=>x.id===id&&x.optIn);
 assert.ok(replay&&replay.received.length===2);
 const result=await runAquariumQaExternalEvidenceWithBailian(replay.received[1]!,{
  topK:8,maxExternalResults:5,
  fetchImpl:async()=>{throw Error('NO_EXTERNAL_FETCH');},
 });
 assert.equal(result.runtime.resolved.domainDecision,'aquarium');
 assert.equal(result.runtime.resolved.answerMode,mode);
 if(id==='g3_t2'){
  assert.equal(result.runtime.resolved.status,'external_retrieval_required');
  assert.equal(result.runtime.evidence.length,0);
  assert.match(real.rows.find(x=>x.id===id)!.answer,/没有拿到足够可靠的资料/);
 }else{
  assert.equal(result.runtime.resolved.status,'final');
  assert.ok(real.rows.find(x=>x.id===id)!.answer.length>50);
 }
}
assert.match(real.rows.find(x=>x.id==='g3_t3')!.answer,/现在不能直接购买并加入两只吃藻螺/);
assert.equal(real.rows.find(x=>x.id==='g3_t3')!.answerMode,'kb_answer');
console.log('AQUA_LEGACY_SEMANTIC_DOMAIN_ROUTING_DISTINCT_FROM_SOURCE_GAP_PASS',JSON.stringify({
 routeRecovered:3,naturalAnswerFromLocalQwen:2,unchangedSourceGap:1,
 archivedRealLocalModelCalls:2,noModelCallsAdded:0,independentClinicalReview:false,
 parentM0:'FAILED',production:'BLOCKED',
}));
