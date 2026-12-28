import assert from 'node:assert/strict';
import{createAquaM0TypedRunner}from'./aqua-rag-m0-typed-runner';
const prev=process.env.AQUA_M0_ONEPASS_TASK_PILOT;
process.env.AQUA_M0_ONEPASS_TASK_PILOT='1';
const q='孔雀鱼拉长大便';
let calls=0;
const events:any[]=[],traces:any[]=[];
try{
 const runner=createAquaM0TypedRunner({
  generate:async messages=>{
   calls++;
   assert.match(messages[0].content,/你是Aqua鱼缸养护问答模型/);
   return JSON.stringify({task:'diagnosis',questionAnchor:q,
    directAnswer:'仅凭粪便变长无法确认消化不良。可能是食物纤维造成的暂时反应。',
    nextCheck:'核对近期排便外观和是否继续正常摄食。',
    followUp:null,evidence:[]});
  },
  onTrace:e=>traces.push(e),
 });
 for await(const e of runner({question:q,history:[]}))events.push(e);
 const result=events.find(e=>e.type==='result');
 assert.ok(result);
 assert.equal(calls,1,'task + retrieval evidence selection + answer in one actual model turn');
 assert.match(result.text,/仅凭粪便变长无法确认消化不良/);
 assert.match(result.text,/核对近期排便外观/);
 assert.doesNotMatch(result.text,/食物纤维|暂时反应|先看游动状态/);
 assert.deepEqual(result.citedSourceIds,[]);
 assert.ok(traces.some(t=>t.stage==='onepass_question_evidence_decision'
   &&t.detail.decision==='bounded_answer_without_claim_citations'));
 assert.ok(events.some(x=>x.type==='stage'&&x.stage==='verifying_claims'));
 assert.equal(events.filter(e=>e.type==='token').map(e=>e.text).join(''),result.text);
 console.log('ONEPASS_LOCAL_PILOT_SINGLE_MODEL_QUESTION_FIRST_SAFE_SALVAGE_PASS',{
  calls,answer:result.text,
 });
}finally{
 if(prev===undefined)delete process.env.AQUA_M0_ONEPASS_TASK_PILOT;
 else process.env.AQUA_M0_ONEPASS_TASK_PILOT=prev;
}
