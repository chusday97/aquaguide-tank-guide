import assert from 'node:assert/strict';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';

const old=process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
const question='为什么有些鱼会躲在水草后面？';
try{
 let calls=0;const events:any[]=[],traces:any[]=[];
 const runner=createAquaM0TypedRunner({
  generate:async messages=>{
   calls++;
   const system=messages[0]?.content??'';
   if(system.includes('提问理解器'))return JSON.stringify({
    task:'cause',subjectQuote:question,target:'鱼躲藏的行为原因',searchTerms:['鱼','躲藏'],
   });
   assert.ok(system.includes('你是Aqua专业水族问答助手'),
    'one natural Qwen answer should suffice when existing knowledge cannot answer the why question');
   return JSON.stringify({
    questionAnchor:'为什么有些鱼会躲在水草后面',
    directAnswer:'这是一种需要结合场景理解的躲藏行为；仅凭这件事不能判断鱼的健康状况。',
    possibilities:[{
     situation:'如果只在有人靠近鱼缸时出现躲藏',
     possibility:'受外部动静影响的待核实行为差异',
     whatToCheck:'观察无人靠近时是否还在同一处持续躲藏',
    }],
    nextCheck:'观察不受打扰时是否持续躲藏',
    followUp:null,
   });
  },
  onTrace:x=>traces.push(x),
 });
 for await(const e of runner({question,history:[]})){
  events.push(e);
  if(e.type==='result'||e.type==='error')break;
 }
 const terminal=[...events].reverse().find(e=>e.type==='result'||e.type==='error');
 assert.equal(terminal?.type,'result','do not replace first answer with a missing-contract error');
 assert.equal(calls,1,'unambiguous low-risk keeper why question does not need a separate Qwen intent call');
 assert.ok(traces.some(x=>x.stage==='source_gap_evidence_first_no_planner'));
 assert.equal(terminal.citedSourceIds.length,0);
 console.log('AQUA_GENERIC_FISH_BEHAVIOR_ONE_MODEL_CALL_PASS');
}finally{
 if(old===undefined)delete process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
 else process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT=old;
}
