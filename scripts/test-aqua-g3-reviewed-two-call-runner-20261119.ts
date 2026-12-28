/** Zero-network runner integration: joint-stage deadline, independent review
 * and conservative fallback. Fake decisions are CONTRACT fixtures only,
 * never asserted as real expert science or real-product quality. */
import assert from 'node:assert/strict';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
Object.assign(process.env,{
 AQUA_M0_INTENT_FIRST_RAG_PILOT:'1',
 AQUA_G3_DOCUMENT_FIRST_CANARY:'1',
 AQUA_G3_MULTI_REVIEWED_EXPLANATION_CANARY:'1',
 AQUA_G3_DYNAMIC_PUBLISHER_CANARY:'0',
 AQUA_G3_UNIFIED_REVIEWED_FACT_CANARY:'1'
});
const question='鱼缸里两条鱼短暂追咬后停止，这能够证明鱼缸拥挤吗？专业资料里的持续攻击和短暂追逐怎样区分？';
const cases=['success','reviewer_transport_failure','invalid_writer','cancelled_writer'] as const;
for(const mode of cases){
 const traces:Array<{stage:string;detail?:any}>=[];
 const calls:string[]=[];
 const userAbort=new AbortController();
 if(mode==='cancelled_writer')userAbort.abort('user');
 const gen=async(msgs:Array<{role:string;content:string}>,signal?:AbortSignal)=>{
  const system=msgs[0].content;
  assert.ok(signal,'Each call must carry bounded AbortSignal');
  if(system.includes('AQUA_G3_MULTI_REVIEWED_RELATION_WRITER')){
   calls.push('writer');
   if(mode==='cancelled_writer'){
    assert.equal(signal.aborted,true,'Upstream cancellation propagates');
    throw Error('AbortError');
   }
   if(mode==='invalid_writer')return '{"claims":[]}';
   const facts=JSON.parse(msgs[1].content).alreadyReviewedFacts as Array<{id:string;statement:string}>;
   const merck=facts.find(x=>x.statement.includes('隔板'));
   const aqueon=facts.find(x=>x.statement.includes('拥挤'));
   assert.ok(merck&&aqueon);
   return JSON.stringify({claims:[
    {text:'根据当前已审专业事实，短暂追逐后停止不满足持续攻击的条件，不能由此批准实际隔板或隔离操作。',
     factIds:[merck.id],role:'explanation'},
    {text:'专业资料说明拥挤可能增加争斗概率，但一次短暂追逐不足以证实这缸必然拥挤。',
     factIds:[aqueon.id],role:'explanation'}
   ]});
  }
  if(system.includes('AQUA_G3_MULTI_REVIEWED_NOVEL_CLAIM_REVIEW')){
   calls.push('independent_reviewer');
   const input=JSON.parse(msgs[1].content);
   assert.equal(input.priorScientificFactReviewNotRequested,true);
   assert.equal(input.onlyReviewNewRelationships,true);
   if(mode==='reviewer_transport_failure')
    throw Error('AQUA_MODELSCOPE_TRANSPORT_FAILURE_UND_ERR_CONNECT_TIMEOUT');
   return JSON.stringify({decisions:input.newClaims.map((c:{factIds:string[]},i:number)=>({
    index:i,status:'supported',factIds:c.factIds,reasonCode:'entailed_relation'
   }))});
  }
  throw Error('UNEXPECTED_THIRD_MODEL_CALL');
 };
 const runner=createAquaM0TypedRunner({generate:gen,onTrace:t=>traces.push(t)});
 const events:Array<any>=[];
 for await(const event of runner({question,history:[]},userAbort.signal)){
  events.push(event);
  if(event.type==='result'||event.type==='error')break;
 }
 assert.equal(events.at(-1)?.type,'result',JSON.stringify(events.at(-1)));
 const result=events.at(-1);
 assert.equal(events.some(x=>x.type==='sources'),true);
 assert.ok(result.text.includes('已审核事实'),'Reviewed source content retained');
 assert.ok(result.text.includes('不批准分隔鱼只'),'Physical action remains blocked');
 const stageBudgets=traces.filter(t=>t.stage==='g3_multi_reviewed_call_budget');
 assert.equal(stageBudgets[0]?.detail?.limitMs,18000);
 if(mode==='success'){
  assert.deepEqual(calls,['writer','independent_reviewer']);
  assert.equal(stageBudgets.length,2);
  assert.equal(stageBudgets[1].detail.limitMs,18000);
  assert.equal(traces.find(x=>x.stage==='g3_multi_reviewed_independent_new_claim_audit')
   ?.detail?.approved,2);
  assert.ok(result.text.startsWith('结论：'));
 }else{
  assert.ok(result.text.startsWith('PARTIAL'));
  assert.equal(calls.includes('independent_reviewer'),mode==='reviewer_transport_failure');
  if(mode==='reviewer_transport_failure')
   assert.equal(traces.find(t=>t.stage==='g3_multi_reviewed_model_failure')
    ?.detail?.failedStage,'reviewer');
  else
   assert.equal(stageBudgets.length,1,'Cancelled signal must still have recorded a bounded Writer stage');
 }
}
console.log('AQUA_G3_REVIEWED_TWO_CALL_RUNNER_SUCCESS_AND_FAILURE_HOLD_PASS',{
 cases:cases.length,realCloudCalls:0,
 preservedReviewedSources:true,
 noIndependentReviewBypass:true,
 physicalActionAuthorized:false
});
