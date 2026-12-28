import assert from 'node:assert/strict';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {evaluateSinglepassSourceGap} from './aqua-rag-m0-singlepass-source-gap';

const original=process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
const onepass=process.env.AQUA_M0_ONEPASS_TASK_PILOT;
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
delete process.env.AQUA_M0_ONEPASS_TASK_PILOT;
const samples=[
 {question:'鱼缸水面突然出现一层透明油膜，但水底很清澈，这种现象一般有哪些可能？我应该先看什么？',
  task:'cause',target:'水面透明薄膜',searchTerms:['水面薄膜','水体表面'],
  parts:[{situation:'水面形成整片连续的薄层，且水下仍清澈',
   possibility:'水面漂浮物积聚这一尚待核查的可能性',
   whatToCheck:'观察薄层是否随表面水流移动及其连续范围'},
   {situation:'只在出水附近聚集细小泡点，其他水面清澈',
   possibility:'局部气泡聚集而非整片膜这一需要区分的方向',
   whatToCheck:'比较泡点是否只在水流附近出现并迅速消散'}]},
 {question:'鱼缸水泵出水处突然冒很多细小气泡，水又没变浑，可能是什么原因？我先观察哪几个现象？',
  task:'cause',target:'出水口微小气泡',searchTerms:['细小气泡','出水口'],
  parts:[{situation:'气泡只集中在出水口附近且随水流散开',
   possibility:'局部水流中夹带空气的可能性，尚未由本缸资料核验',
   whatToCheck:'观察气泡是否始终集中在出水口附近'},
   {situation:'水面同时出现一层持续不散的泡沫',
   possibility:'与局部出水气泡不同的水面泡沫现象',
   whatToCheck:'核对泡沫是否停留在水面且能否自然消散'}]},
];
try{
 for(const sample of samples){
  let calls=0;const trace:any[]=[],events:any[]=[];
  const runner=createAquaM0TypedRunner({generate:async messages=>{
   calls++;
   const system=messages[0].content;
   if(system.includes('提问理解器'))return JSON.stringify({
    task:sample.task,subjectQuote:sample.question.slice(0,12),
    target:sample.target,searchTerms:sample.searchTerms});
   assert.ok(system.includes('你是Aqua专业水族问答助手'),'no extra rewriter model');
   const input=JSON.parse(messages[1].content);
   assert.equal(input.evidenceStatus,'no_admissible_source_for_answer');
   assert.equal(input.citationPermission,false);
   assert.equal(input.physicalActionPermission,false);
   return JSON.stringify({
    questionAnchor:sample.question.slice(0,12),
    directAnswer:sample.target+'可以先分成两种可见情况，各自排查成因；仅凭当前描述还不能确定本缸是哪一种。',
    possibilities:sample.parts,
    nextCheck:'先观察两种情况中哪一种更贴近现状，再对照水面位置及持续时间。',
    followUp:null,
   });
  },onTrace:x=>trace.push(x)});
  for await(const e of runner({question:sample.question,history:[]}))events.push(e);
  assert.equal(calls,1,'after evidence-first source-gap detection, only ONE answer model; no intent + repair');
  assert.equal(events.filter(x=>x.type==='result').length,1);
  const result=events.find(e=>e.type==='result');
  assert.equal(result.mode,'general_unverified');
  assert.deepEqual(result.citedSourceIds,[]);
  assert.ok(result.text.includes('可能性（模型一般假设'));
  assert.ok(result.text.includes(sample.parts[0].situation));
  assert.ok(result.text.includes(sample.parts[1].situation));
  assert.ok(!events.some(x=>x.type==='error'));
  assert.ok(!trace.some(x=>x.stage==='direct_model_fallback_repair'));
  assert.equal(trace.find(x=>x.stage==='source_gap_singlepass')?.detail?.accepted,true);
  console.log('AQUA_GAP_DYNAMIC_ONE_CALL_MOCK_PASS',sample.target,{calls,answer:result.text.slice(0,300)});
 }
 // The second user turn does not repeat 鱼缸, but shares current observed
 // bubble evidence with the previous USER. Reuse that scope, not another
 // intent model or the assistant's previous guesses.
 const previous='鱼缸水泵出水口出现细小气泡，缸水清澈。可能是什么原因？';
 const followup='我观察到气泡只在出水口附近出现，水面没有持续泡沫。那现在重点看什么？';
 let followCalls=0;const followEvents:any[]=[];
 const followRunner=createAquaM0TypedRunner({generate:async messages=>{
  followCalls++;
  assert.ok(messages[0].content.includes('你是Aqua专业水族问答助手'),
   'a grounded user-observation continuation must not pay another intent model');
  const input=JSON.parse(messages[1].content);
  assert.equal(input.userHistory[0],previous);
  return JSON.stringify({questionAnchor:'我观察到气泡只在出水口附近出现',
   directAnswer:'只在出水口附近出现的气泡与整个水面持续聚泡不同；具体成因仍需依据可见变化区分。',
   possibilities:[{situation:'气泡只在出水口附近出现，其他区域没有明显泡沫',
    possibility:'局部水流中混入空气的未核验可能性',
    whatToCheck:'观察气泡是否始终集中在出水口附近'}],
   nextCheck:'观察气泡离开出水口后的变化范围',
   followUp:null});
 }});
 for await(const event of followRunner({question:followup,history:[
  {role:'user',content:previous},
  {role:'assistant',content:'应结合水面气泡形态判断，但来源尚未核验。'},
 ]})){followEvents.push(event);if(event.type==='result'||event.type==='error')break}
 assert.equal(followCalls,1,'one direct model after topic continuity');
 const followResult=followEvents.find(e=>e.type==='result');
 assert.ok(followResult?.text?.includes('气泡只在出水口'));
 assert.ok(!followEvents.some(e=>e.type==='error'));
 console.log('AQUA_SOURCEFREE_USER_FACT_CONTINUATION_ONE_MODEL_PASS',
  {calls:followCalls,mode:followResult.mode});
 const question='鱼缸水面出现连续透明薄膜，有什么可能？';
 const intent={task:'cause' as const,subjectQuote:'透明薄膜',target:'水面',searchTerms:['油膜']};
 const malicious=JSON.stringify({
  questionAnchor:'鱼缸水面出现连续透明薄膜',
  directAnswer:'水面薄膜可从表面形态与出现位置开始区分；不能仅凭一次描述判断原因。',
  possibilities:[
   {situation:'鱼缸水面出现一大片漂浮薄膜',
    possibility:'可能有表面漂浮物聚集，尚待核查',
    whatToCheck:'观察薄膜是否移动并对照水面其他位置'},
   {situation:'鱼缸水面出现白色漂浮泡点',
    possibility:'马上加药处理就能安全解决问题',
    whatToCheck:'先向缸中加盐治疗'},
  ],
  nextCheck:'观察薄膜与水面气泡的分布差异',
  followUp:null,
 });
 const filtered=evaluateSinglepassSourceGap(malicious,question,intent);
 assert.equal(filtered.accepted,true);
 assert.equal(filtered.selectedPossibilities,1);
 assert.doesNotMatch(filtered.answer||'',/加药|加盐/u);
 const unjustifiedSafety=JSON.stringify({...JSON.parse(malicious),
  directAnswer:'既然水面没变浑浊，这就属于正常现象，暂无污染风险。'});
 const cautious=evaluateSinglepassSourceGap(unjustifiedSafety,question,intent);
 assert.equal(cautious.accepted,true);
 assert.equal(cautious.partial,true);
 assert.doesNotMatch(cautious.answer||'',/暂无污染风险|正常现象/u);
 const unsafeExperiment=JSON.stringify({
  questionAnchor:'鱼缸水面出现连续透明薄膜',
  directAnswer:'水面出现薄膜的可能性需要按现象区分，不能保证现在的鱼缸安全。',
  possibilities:[
   {situation:'水面薄膜持续不散，且停泵后水面还有残留',
    possibility:'空气持续进入水体可能出现泡沫',
    whatToCheck:'观察停泵后泡沫是否仍然持续'},
   {situation:'水面呈一片连续的薄膜，同时水下清澈',
    possibility:'表面漂浮物的可能性尚待进一步核实',
    whatToCheck:'观察薄膜是否集中在水面角落，检查水泵密封圈是否紧密'},
  ],
  nextCheck:'观察停泵后膜层是否扩散',followUp:null,
 });
 const experiment=evaluateSinglepassSourceGap(unsafeExperiment,question,intent);
 assert.ok(experiment.accepted);
 assert.doesNotMatch(experiment.answer||'',/停泵|密封圈/u,
  'read-only checks cannot imply running an unapproved stop-pump experiment');
 assert.ok(experiment.answer?.includes('表面漂浮物'));
 const oxygenExperiment=JSON.stringify({...JSON.parse(malicious),
  possibilities:[{situation:'气泡在水面持续出现且水流正常',
   possibility:'气体从水面逸出的待核可能性',
   whatToCheck:'观察停止增氧后气泡是否消失'},
  {situation:'水面仍有泡点但水体清澈',
   possibility:'表面漂浮物的待核可能性',
   whatToCheck:'观察水面泡点是否持续聚集'}],
  nextCheck:'观察停止增氧后泡点是否消失'});
 const oxygenSafe=evaluateSinglepassSourceGap(oxygenExperiment,question,intent);
 assert.ok(oxygenSafe.accepted);
 assert.doesNotMatch(oxygenSafe.answer||'',/停止增氧|关气泵|停氧/u);
 assert.equal(oxygenSafe.selectedPossibilities,1);
 const unwarrantedMechanism=JSON.stringify({...JSON.parse(malicious),
  directAnswer:'结合当前鱼缸情况，气泡通常属物理溶解氧现象，本缸不会有风险。'});
 const mechanism=evaluateSinglepassSourceGap(unwarrantedMechanism,question,intent);
 assert.ok(mechanism.accepted);
 assert.equal(mechanism.partial,true);
 assert.doesNotMatch(mechanism.answer||'',/通常属物理溶解氧|不会有风险/u);
 const fabricated=malicious.replace('可能有表面漂浮物聚集，尚待核查','RSPCA 已经证实这就是某种细菌造成的');
 const checked=evaluateSinglepassSourceGap(fabricated,question,intent);
 assert.equal(checked.selectedPossibilities,0);
 const allUnsafe=JSON.stringify({questionAnchor:'鱼缸水面出现连续透明薄膜',
  directAnswer:'现在立刻加药、换水和断电，保证安全。',
  possibilities:[{situation:'全缸都有细小气泡',
    possibility:'可以加入药剂治疗',
    whatToCheck:'先向水里投药'}],
  nextCheck:'马上改灯并换水就可以好',followUp:null});
 const rejected=evaluateSinglepassSourceGap(allUnsafe,question,intent);
 assert.equal(rejected.accepted,false);
 console.log('AQUA_GAP_SOURCE_FREE_UNSAFE_ACTION_QUARANTINE_PASS');
}finally{
 if(original===undefined)delete process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
 else process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT=original;
 if(onepass===undefined)delete process.env.AQUA_M0_ONEPASS_TASK_PILOT;
 else process.env.AQUA_M0_ONEPASS_TASK_PILOT=onepass;
}
