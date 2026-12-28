/** Contract test: the ordinary RAG answer MUST be Qwen-generated and audited. */
import assert from 'node:assert/strict';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
const beforeIntent=process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
const beforeDynamic=process.env.AQUA_M0_DYNAMIC_RAG_V1;
const beforeAtomic=process.env.AQUA_M0_ATOMIC_PROOF_V1;
// Archived one-model regression. The active G3 proof path uses an
// independent atomic reviewer and is checked separately.
process.env.AQUA_M0_ATOMIC_PROOF_V1='0';
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
process.env.AQUA_M0_DYNAMIC_RAG_V1='1';
const promptA='鱼缸气泵偶尔发出嗡嗡声，气泡数量基本正常，是什么原因？';
const promptB='我的鱼缸空气泵有时响但出气没有减少，可能是什么原因？';
const follow='补充：气泵还在嗡嗡作响，气泡依然正常，接下来重点观察什么？';
const raw=(unsafe:boolean,where:string)=>JSON.stringify({
 claims:[{factId:'public:jbl:airpump-external-vibration-cause',kind:'cause',
  text:unsafe?'气泵内部轴承已经损坏，必须立刻拆机处理':
   '如果气泵振动时接触柜体，噪声可能与泵体碰撞这些物体有关'}],
 nextCheck:unsafe?'立即断电拆泵维修':'观察气泵外壳是否与柜体接触，记录响声出现的时段',
});
const run=async(question:string,history:any[]=[],unsafe=false)=>{
 let calls=0;let injectedPrompt:any;const traces:any[]=[];const events:any[]=[];
 const runner=createAquaM0TypedRunner({onTrace:e=>traces.push(e),
  generate:async(messages)=>{
   calls++;assert.equal(messages[0].content.includes('水族问答助手'),true);
   injectedPrompt=JSON.parse(messages[1].content);
   assert.equal(injectedPrompt.actionPermission,false);
   assert.equal(injectedPrompt.facts.some((f:any)=>f.statementZh||f.boundedStatementZh),false,
    'Qwen may only receive source excerpts, never stored Chinese response sentences');
   return raw(unsafe,question);
  }});
 for await(const e of runner({question,history})){
  events.push(e);
  if(e.type==='result'||e.type==='error')break;
 }
 return{calls,prompt:injectedPrompt,traces,events,result:events.find(e=>e.type==='result'),
  error:events.find(e=>e.type==='error')};
};
try{
 const a=await run(promptA);
 assert.equal(a.calls,1,'RAG hit must use one real model generation, never 0-call canned output');
 assert.ok(a.result,JSON.stringify(a.error));
 assert.match(a.result.text,/如果气泵振动时接触柜体/u);
 assert.match(a.result.text,/\[S1\]/u);
 assert.ok(a.events.find(e=>e.type==='sources'));
 assert.equal(a.traces.some(x=>x.stage==='dynamic_grounded_writer'&&x.detail.outcome==='accepted'),true);
 assert.doesNotMatch(a.result.text,/JBL 的公开资料指出/u,'do not paste prewritten statementZh');
 const b=await run(promptB);
 assert.equal(b.calls,1);
 assert.ok(b.result,'paraphrased question should also trigger Qwen, not fixed answer');
 const h=await run(follow,[{role:'user',content:promptA},{role:'assistant',content:a.result.text}]);
 assert.equal(h.calls,1,'history2 may not return precomposed text');
 assert.ok(h.result,JSON.stringify(h.error));
 assert.ok(h.prompt.historyUser.includes(promptA));
 assert.equal(h.prompt.historyUser.includes(a.result.text),false,'do not treat assistant prose as confirmed user fact');
 const bad=await run(promptA,[],true);
 assert.equal(bad.calls,1);
 assert.ok(bad.error,'model-drafted unsafe claim must be rejected');
 assert.equal(bad.result,undefined,'no prewritten fallback should mask rejection');
 console.log('AQUA_G3_DYNAMIC_ONE_QWEN_ANSWER_NO_CANNED_FALLBACK_PASS');
}finally{
 if(beforeIntent===undefined)delete process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
 else process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT=beforeIntent;
 if(beforeAtomic===undefined)delete process.env.AQUA_M0_ATOMIC_PROOF_V1;
 else process.env.AQUA_M0_ATOMIC_PROOF_V1=beforeAtomic;
 if(beforeDynamic===undefined)delete process.env.AQUA_M0_DYNAMIC_RAG_V1;
 else process.env.AQUA_M0_DYNAMIC_RAG_V1=beforeDynamic;
}
