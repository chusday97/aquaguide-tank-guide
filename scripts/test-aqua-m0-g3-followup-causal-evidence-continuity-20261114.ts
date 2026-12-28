import assert from 'node:assert/strict';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
const prior={intent:process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT,
 dynamic:process.env.AQUA_M0_DYNAMIC_RAG_V1,
 atomic:process.env.AQUA_M0_ATOMIC_PROOF_V1};
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
process.env.AQUA_M0_DYNAMIC_RAG_V1='1';
process.env.AQUA_M0_ATOMIC_PROOF_V1='1';
const first='过滤桶出水比以前明显减弱，但缸水还很清澈，可能有哪些原因？';
const follow='补充：过去一周出水逐渐变弱，缸水仍清澈，接下来优先核对什么？';
const history=[{role:'user' as const,content:first},
 {role:'assistant' as const,content:'过滤器积累杂质可能影响工作效率。'}];
let generated=0;let writerFacts:any[]=[];
try{
 const runner=createAquaM0TypedRunner({generate:async messages=>{
  generated++;
  const system=messages[0].content;
  if(system.includes('你是Aqua水族问答助手')){
   const data=JSON.parse(messages[1].content);writerFacts=data.facts;
   assert.deepEqual(data.historyUser,[first],
    'real USER history is preserved; assistant speculation is not evidence');
   const ids=new Set(data.facts.map((x:any)=>x.id));
   assert.ok(ids.has('public:aquariumcoop:filter-flow-observation'),
    'current observation must remain');
   assert.ok(ids.has('public:aquariumcoop:filter-efficiency-debris'),
    'already verified prior causal fact must survive nonempty follow-up search');
   return JSON.stringify({claims:[{
    factId:'public:aquariumcoop:filter-efficiency-debris',kind:'cause',
    text:'过滤器长期积累杂质可能降低工作效率。'
   }],nextCheck:'观察并记录过滤桶出水是否持续变弱'});
  }
  const payload=JSON.parse(messages[1].content);
  assert.ok(payload.evidence.some((f:any)=>f.id==='public:aquariumcoop:filter-efficiency-debris'));
  return JSON.stringify({decisions:payload.parts.map((p:any)=>{
   const e=payload.evidence.find((x:any)=>x.id===p.factId);
   return{claimIndex:p.claimIndex,partIndex:p.partIndex,text:p.text,
    support:'source',quoteSpan:e.quote,scopeSpan:e.boundedScope};
  })});
 }});
 const events=[] as any[];
 for await(const item of runner({question:follow,history})){
  events.push(item);if(item.type==='result'||item.type==='error')break;
 }
 assert.equal(generated,2,'Qwen writer plus independent source audit');
 assert.ok(events.some(x=>x.type==='result'),
  'same-subject history2 must not turn into an empty failed followup');
 assert.ok(events.some(x=>x.type==='sources'),
  'verified prior cause must stay cited');
 assert.match(events.find(x=>x.type==='result')!.text,/长期积累杂质/u);
 assert.ok(writerFacts.every((x:any)=>!x.statementZh&&!x.boundedZh),
  'the model sees knowledge atoms, not prewritten answers');
 const differentTopic='补充：我新买的水草叶片边缘半透明，接下来应该观察什么？';
 let isolatedFacts:any[]|null=null;
 const noCrossTopic=createAquaM0TypedRunner({generate:async messages=>{
  if(messages[0]?.content.includes('你是Aqua水族问答助手')){
   isolatedFacts=JSON.parse(messages[1].content).facts;
  }
  return '{}'; // Diagnostic-only: no fabricated answer or source authority.
 }});
 for await(const event of noCrossTopic({question:differentTopic,history})){
  if(event.type==='result'||event.type==='error')break;
 }
 assert.ok(isolatedFacts,'unrelated aquatic question must still enter retrieval');
 assert.equal(isolatedFacts!.some((x:any)=>x.id==='public:aquariumcoop:filter-efficiency-debris'),false,
  'a plant subject must never inherit a previous filter cause or its citation');
 console.log('AQUA_G3_REAL_HISTORY2_PRIOR_VERIFIED_CAUSE_CONTINUITY_PASS');
}finally{
 for(const [key,value] of [
  ['AQUA_M0_INTENT_FIRST_RAG_PILOT',prior.intent],
  ['AQUA_M0_DYNAMIC_RAG_V1',prior.dynamic],
  ['AQUA_M0_ATOMIC_PROOF_V1',prior.atomic]] as const){
  if(value===undefined)delete process.env[key];else process.env[key]=value;
 }
}
