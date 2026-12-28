/** Single bounded real model answer after domain/intent deduplication. */
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
const previous=process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
const prevOnepass=process.env.AQUA_M0_ONEPASS_TASK_PILOT;
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
delete process.env.AQUA_M0_ONEPASS_TASK_PILOT;
const question='关灯之后只剩一点环境光，这样让鱼过夜会不会有问题？';
const start=Date.now(),trace:any[]=[],events:any[]=[];
let failure='';
const abort=new AbortController();
const timer=setTimeout(()=>abort.abort(),70000);
try{
 const runner=createAquaM0TypedRunner({onTrace:row=>trace.push(row)});
 for await(const event of runner({question,history:[]},abort.signal)){
  events.push(event);
  if(event.type==='result'||event.type==='error')break;
 }
}catch(e){failure=String(e);}
finally{
 clearTimeout(timer);
 if(previous===undefined)delete process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
 else process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT=previous;
 if(prevOnepass===undefined)delete process.env.AQUA_M0_ONEPASS_TASK_PILOT;
 else process.env.AQUA_M0_ONEPASS_TASK_PILOT=prevOnepass;
}
const result=events.find(e=>e.type==='result')??null;
const error=events.find(e=>e.type==='error')??failure;
const report={at:new Date().toISOString(),question,elapsedMs:Date.now()-start,
 result,error,source:events.find(e=>e.type==='sources')??null,
 domainPlanner:trace.find(e=>e.stage==='intent_first_domain_plan')??null,
 sourcePlan:trace.find(e=>e.stage==='intent_first_retrieval')??null,
 redundantSemanticChecks:trace.filter(e=>e.stage==='semantic_scope_second_chance').length,
 draft:trace.find(e=>e.stage==='intent_first_model_draft_raw')??null,
 trace,independentExpertSignoff:false,licenseReview:'pending'};
writeFileSync('evals/aquarium-qa/AQUA_INTENT_FIRST_DOMAIN_REUSE_REAL_QWEN_20261110.json',JSON.stringify(report,null,2));
console.log('AQUA_DOMAIN_REUSE_REAL_QWEN',JSON.stringify({
 elapsedMs:report.elapsedMs,answer:result?.text,error,
 domainPlan:report.domainPlanner,unnecessarySemanticCalls:report.redundantSemanticChecks,
 citedSourceIds:result?.citedSourceIds}).slice(0,2800));
assert.equal(report.redundantSemanticChecks,0,'domain should use task intent, not a second semantic call');
assert.ok(result,'full local low-risk candidate answer');
assert.deepEqual(result.citedSourceIds,['S1']);
assert.doesNotMatch(result.text,/微弱的环境光通常不足以|长期如此可能影响/);
