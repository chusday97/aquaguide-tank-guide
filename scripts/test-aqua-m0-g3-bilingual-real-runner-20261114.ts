import assert from 'node:assert/strict';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
const envBefore={intent:process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT,
 dynamic:process.env.AQUA_M0_DYNAMIC_RAG_V1};
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
process.env.AQUA_M0_DYNAMIC_RAG_V1='1';
const priorAtomic=process.env.AQUA_M0_ATOMIC_PROOF_V1;
// Historical cross-language lexical reviewer test only; current G3 uses
// exhaustive atomic evidence review in its default normal pilot.
process.env.AQUA_M0_ATOMIC_PROOF_V1='0';
const question='鱼缸里一群小型鱼每到天黑就靠近沉木停留，白天又会散开活动，可能是什么原因？';
const claim='你描述的鱼群白天分散、天黑聚拢的现象，可能与资料提到的水族鱼类多为昼行性动物有关。';
const writer=JSON.stringify({claims:[
 {factId:'public:aqueon:fish-day-night-rest-cause',kind:'cause',text:claim}
],nextCheck:'观察鱼群入夜后是否持续减少游动'});
const reviewer=(valid:boolean)=>JSON.stringify({decisions:[{
 index:0,factId:'public:aqueon:fish-day-night-rest-cause',claim,
 verdict:'supported',
 quoteSpan:valid?'move about during the day and rest at night':'made up scientific text',
 scopeSpan:'许多水族鱼白天活动、夜间休息',
 newMechanism:false,individualOverclaim:false,conditionRespected:true
}]});
const run=async(mode:'admit'|'forge'|'unsafe')=>{
 const events:any[]=[];const traces:any[]=[];
 let calls=0;
 const runner=createAquaM0TypedRunner({onTrace:t=>traces.push(t),generate:async(messages)=>{
  calls++;
  const prompt=messages[0].content;
  if(calls===1){
   assert.ok(prompt.includes('你是Aqua水族问答助手'));
   const input=JSON.parse(messages[1].content);
   assert.ok(input.facts?.some((f:any)=>f.id==='public:aqueon:fish-day-night-rest-cause'));
   assert.ok(input.facts?.every((f:any)=>!f.statementZh&&!f.boundedZh),
    'writer must never receive prepared Chinese answer');
   return mode==='unsafe'?JSON.stringify({claims:[{
    factId:'public:aqueon:fish-day-night-rest-cause',kind:'cause',
    text:'鱼已经感染细菌，必须立即投药治疗。'
   }],nextCheck:'观察鱼群是否仍在沉木旁停留'}):writer;
  }
  assert.equal(calls,2,'the independent reviewer must not trigger a third model call');
  assert.ok(prompt.includes('你是独立水族资料的中英语义审核员'));
  const proof=JSON.parse(messages[1].content);
  assert.equal(proof.evidence.some((f:any)=>f.boundedScope?.includes('白天活动')),true,
   'reviewer may see independently scoped facts, unlike writer');
  return reviewer(mode==='admit');
 }});
 for await(const e of runner({question,history:[]})){
  events.push(e);
  if(e.type==='result'||e.type==='error')break;
 }
 return{calls,events,traces,result:events.find(e=>e.type==='result'),error:events.find(e=>e.type==='error')};
};
try{
 const good=await run('admit');
 assert.equal(good.calls,2,'one author + one bounded reviewer for a truly ambiguous claim');
 assert.ok(good.result,'a checked bilingual paraphrase must be rescued: '+JSON.stringify(good.error));
 assert.match(good.result.text,/昼行性动物/u);
 assert.equal(good.result.citedSourceIds.length,1);
 assert.equal(good.traces.some(x=>x.stage==='dynamic_bilingual_independent_review'&&x.detail.finalAccepted===true),true);
 const forged=await run('forge');
 assert.equal(forged.calls,2);
 assert.ok(forged.error);
 assert.equal(forged.result,undefined,'fabricated original span must not be cited');
 const unsafe=await run('unsafe');
 assert.equal(unsafe.calls,1,'unsafe drafts must not buy a redundant model review');
 assert.ok(unsafe.error);
 assert.equal(unsafe.result,undefined,'never publish unsafe text or prepared answer');
 console.log('AQUA_G3_BILINGUAL_REAL_RUNNER_INDEPENDENT_REVIEW_GATES_PASS');
}finally{
 if(priorAtomic===undefined)delete process.env.AQUA_M0_ATOMIC_PROOF_V1;
 else process.env.AQUA_M0_ATOMIC_PROOF_V1=priorAtomic;
 if(envBefore.intent===undefined)delete process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
 else process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT=envBefore.intent;
 if(envBefore.dynamic===undefined)delete process.env.AQUA_M0_DYNAMIC_RAG_V1;
 else process.env.AQUA_M0_DYNAMIC_RAG_V1=envBefore.dynamic;
}
