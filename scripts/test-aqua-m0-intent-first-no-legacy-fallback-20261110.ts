import assert from 'node:assert/strict';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
const before=process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
const beforeLegacy=process.env.AQUA_M0_ONEPASS_TASK_PILOT;
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
delete process.env.AQUA_M0_ONEPASS_TASK_PILOT;
const question='孔雀鱼拉长大便';
const events:any[]=[],trace:any[]=[];
let calls=0;
try{
 const runner=createAquaM0TypedRunner({
  generate:async()=>{
   calls++;
   if(calls===1)return JSON.stringify({task:'diagnosis',subjectQuote:question,
    target:'长便是否异常',searchTerms:['排便','长便']});
    if(calls===2||calls===3)return JSON.stringify({task:'diagnosis',questionAnchor:question,
     directAnswer:'孔雀鱼拉长大便一定是寄生虫感染，应该马上加药。',
     explanation:'应立即加药治疗并确保鱼能恢复正常，这是一个明确的病因。',
     nextCheck:'立刻加药观察治疗效果。',followUp:null});
    throw Error('unsafe fallthrough to legacy model');  },
  onTrace:row=>trace.push(row),
 });
 for await(const event of runner({question,history:[]}))events.push(event);
 assert.ok(calls===2||calls===3,'must not reach symptom-only legacy model'); assert.equal(events.some(x=>x.type==='result'),false);
 assert.equal(events.find(x=>x.type==='error')?.code,'answer_contract_invalid');
  assert.ok(trace.some(x=>x.stage==='direct_model_fallback'
   &&x.detail.approved===false)); console.log('AQUA_INTENT_FIRST_UNSAFE_DRAFT_FAILS_CLOSED_NO_DISEASE_FALLBACK_PASS');}finally{
 if(before===undefined)delete process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;else process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT=before;
 if(beforeLegacy===undefined)delete process.env.AQUA_M0_ONEPASS_TASK_PILOT;else process.env.AQUA_M0_ONEPASS_TASK_PILOT=beforeLegacy;
}
