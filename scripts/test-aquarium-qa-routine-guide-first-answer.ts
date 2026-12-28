import assert from 'node:assert/strict';
import {composeRoutineCurrentGuideFirstAnswer} from '../apps/api/src/aquarium-qa-routine-guide-first-answer';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';

const guideContext=(guide:string)=>['summary','immediate:1','immediate:2',...(guide==='care_01'?['avoid:1']:['immediate:3'])]
  .map(part=>canonicalAquariumRetrievalIndex.find(x=>x.id==='care:'+guide+':'+part))
  .map(x=>{assert.ok(x);return{id:x.id,content:x.content,authorityUse:x.metadata.authorityUse,executionStatus:x.metadata.executionStatus};});
const g01=guideContext('care_01'),g03=guideContext('care_03');
const fresh='刚买的鱼到家需要过水吗';
const cycling='新开的鱼缸需要养水多久';
for(const [question,context,guide] of [[fresh,g01,'care_01'],[cycling,g03,'care_03']] as const){
 const draft=composeRoutineCurrentGuideFirstAnswer(question,context);
 assert.ok(draft);
 assert.equal(draft.guideId,guide);
 assert.deepEqual(draft.usedUnitIds,context.map(x=>x.id),'only actual current summary, steps, and necessary caution are used');
  assert.ok(draft.conclusion.length>22 && draft.nextSteps.length===(guide==='care_03'?3:2));
 for(const i of context.map((_,index)=>index)){
   const removed=context.filter((_,index)=>index!==i);
   assert.equal(composeRoutineCurrentGuideFirstAnswer(question,removed),null,'missing necessary evidence must fail closed '+question);
 }
 assert.equal(composeRoutineCurrentGuideFirstAnswer(question,context.map((x,i)=>i===0?{...x,content:'changed stale guide summary'}:x)),null,'changed guide must fail closed');
 assert.equal(composeRoutineCurrentGuideFirstAnswer(question,context.map((x,i)=>i===1?{...x,executionStatus:'draft'}:x)),null,'unreviewed action must fail closed');
}
for(const question of [
 '刚买的鱼已经入缸，呼吸急促怎么办',
 '我还没买鱼，想了解怎么过水',
 '新缸已经有鱼，氨超标怎么办',
 '新缸鱼浮头喘气多久能好',
 '过滤器嗡嗡响但不出水',
 '水草叶片破洞',
]){
 assert.equal(composeRoutineCurrentGuideFirstAnswer(question,[...g01,...g03]),null,'out-of-intent must not receive routine guide '+question);
}
const ask=async(question:string)=>answerAquariumQuestion({question},{
 runtimeRunner:async query=>{
  const runtime=await runAquariumExternalEvidenceRuntime(query,async()=>[]);
  return{runtime,providerDiagnostics:{status:runtime.diagnostics.providerStatus,requiredTier:null,searchModel:null,extractionModel:null,discoveredCount:0,trustedCandidateCount:0,fetchedSourceCount:0,extractedItemCount:0,sourceFetches:[],errorCode:null}};
 },generator:async()=>{throw Error('offline-only')},knowledgeGapRecorder:async()=>undefined,
});
for(const [q,guide] of [[fresh,'care_01'],[cycling,'care_03'],['新买的孔雀鱼要过水吗','care_01']] as const){
 const answer=await ask(q);
  assert.equal(answer.answerMode,null,q+' unsigned household steps are preliminary, never KB');
  assert.match(answer.answer,/^结论：/u);
  assert.doesNotMatch(answer.answer,/请按当前养护指南|当前资料不足|本次自动回答未能完成/u);
  assert.deepEqual(answer.grounding,{canonicalUnitIds:[],externalEvidenceIds:[]});
  assert.deepEqual(answer.sources,[]);
  assert.match(answer.answer,/仍待逐条审核/u);
  assert.ok(answer.suggestedActions.some(x=>x.type==='open_care'&&x.careGuideId===guide));
  const original=guide==='care_01'?g01:g03;
  for(let i=1;i<original.length;i++)assert.ok(answer.answer.includes(original[i].content),'first reply preserves the current step/caution '+i);
}

// Explicit fish-entry readiness questions now take the conservative Care03
// pending-review route BEFORE the older cited routine-answer branch.
// The user still gets a substantive first answer, but unreviewed actions have no citation rights.
for(const phrasing of ['新缸养水几天可以下鱼','新开缸养水多久能放鱼','养水几天能下鱼']){
 const result=await ask(phrasing);
 assert.equal(result.answerMode,null,phrasing+' must not claim approved knowledge before Care03 signoff');
 assert.deepEqual(result.grounding.canonicalUnitIds,[]);
 assert.deepEqual(result.sources,[]);
 assert.match(result.answer,/新缸没有统一的养水天数/u);
 assert.match(result.answer,/站内这份开缸指南的具体操作与引用仍待逐条审核/u);
 assert.ok(result.suggestedActions.some(x=>x.type==='open_care'&&x.careGuideId==='care_03'));
}for(const unrelated of ['养水多久可以养龟','新缸养水几天能下鱼 池塘']){
 const result=await ask(unrelated);
 assert.equal(result.answerMode,'out_of_scope',unrelated+' must not broaden domains');
}
const newTank=await ask(cycling);
assert.match(newTank.answer,/没有统一|固定/u);
assert.doesNotMatch(newTank.answer,/养水[347]天(?:就|后)下鱼/u);
const newFish=await ask(fresh);
const arrivalQuestion='新买的灯鱼到家，运输袋要怎么过水再入缸？';
const arrival=await ask(arrivalQuestion);
assert.equal(arrival.answerMode,null);
assert.match(arrival.answer,/不把运输袋水倒进主缸/u);
assert.match(arrival.answer,/短途与长途/u);
assert.match(arrival.answer,/仍待逐条审核/u);
assert.deepEqual(arrival.sources,[]);
assert.deepEqual(arrival.grounding,{canonicalUnitIds:[],externalEvidenceIds:[]});
assert.match(newFish.answer,/短途|长途/u);
console.log('ROUTINE_GUIDE_FIRST_ANSWER_PASS 6 useful preliminary API answers, current bag-water caution and cycling verification, zero unsigned citations, stale/missing/blocked actions and negatives');
