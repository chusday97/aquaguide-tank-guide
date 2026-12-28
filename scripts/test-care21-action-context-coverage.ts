import assert from 'node:assert/strict';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumQaExternalEvidenceWithBailian} from '../apps/api/src/aquarium-qa-external-evidence-provider';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';
import {careGuideVersionManifest} from '../src/data/careGuideVersionManifest.generated';

const guide = 'care_21';
const actionId='care:care_21:immediate:2';
const unit=canonicalAquariumRetrievalIndex.find(x=>x.id===actionId);
assert.ok(unit,'the source action must exist in the current canonical index');
assert.equal(unit.metadata.authorityUse,'direct_answer');
assert.equal(unit.metadata.executionStatus,'executable');
assert.equal(unit.metadata.careGuideTextSha256,careGuideVersionManifest[guide].textSha256);
assert.match(unit.content,/记录硝酸盐、氨、亚硝酸盐/);
const noProvider=(q:string)=>runAquariumQaExternalEvidenceWithBailian(q,{
  fetchImpl:async()=>{throw new Error('offline canonical Care test must not access provider');},
});
const run=async (question:string) => {
  let context:Array<{id:string;content:string;authorityUse:string;executionStatus:string}>=[];
  const answer=await answerAquariumQuestion({question},{
    runtimeRunner:noProvider,knowledgeGapRecorder:async()=>undefined,
    generator:async input=>{
      context=input.canonicalContext;
      return {conclusion:'按现有指南综合判断。',reasons:[],nextSteps:[]};
    },
  });
  return {context,answer};
};
const decisionQuestions=[
 '日常换水如何判断换多少？',
 '日常换水要检测什么指标？',
 '我的鱼缸正常维护，换水量怎么确定？',
];
// An indexed direct_answer action is still only a discoverable candidate.
// The later Care safety rail correctly blocks answer promotion without an
// independent action-level Reviewer/source-passage admission.
for(const q of decisionQuestions){
  const {context,answer}=await run(q);
  assert.equal(answer.answerMode,null,q+' must not promote unsigned Guide actions');
  assert.ok(answer.qualityGate?.issueCodes.includes('T3_CARE_OPERATION_REVIEW_PENDING'),q);
  assert.equal(context.length,0,'model must not receive unsigned Care21 action as executable context');
  assert.deepEqual(answer.sources,[]);
  assert.deepEqual(answer.grounding.canonicalUnitIds,[]);
  assert.match(answer.answer,/记录水温、氨与亚硝酸盐/u,q);
  assert.ok(answer.suggestedActions.some(a=>a.type==='open_care' && a.careGuideId==='care_21'),q);
  console.log('CARE21_UNREVIEWED_ACTION_SAFE_HOLD_PASS',q);
}
const controls=[
 '孔雀鱼公母怎么分？',
 '孔雀鱼的水温多少合适？',
 '新手清洗生化滤材，直接在水龙头下冲几秒可以吗',
 '白点药用了三天还有点点，要不要再加两倍剂量？',
 '日常换水有什么注意事项？',
];
for(const q of controls){
 const {context,answer}=await run(q);
 assert.ok(!context.some(x=>x.id===actionId),'do not silently inject Care21 action to unrelated or non-decision Q: '+q);
 assert.ok(!context.some(x=>x.executionStatus==='review_required'));
 assert.ok(!answer.grounding.canonicalUnitIds.includes('care:care_10:immediate:2'));
}
// If the model fails, the existing rail still provides bounded observations
// without laundering an unsigned action into an approved citation.
const fallback=await answerAquariumQuestion({question:decisionQuestions[0]}, {
  runtimeRunner:noProvider,knowledgeGapRecorder:async()=>undefined,
  generator:async()=>{throw Error('mock model offline');},
});
assert.match(fallback.answer,/下一步：[\s\S]*记录水温、氨与亚硝酸盐/u);
assert.match(fallback.answer,/鱼种、密度/u);
assert.deepEqual(fallback.grounding.canonicalUnitIds,[]);
assert.ok(fallback.qualityGate?.issueCodes.includes('T3_CARE_OPERATION_REVIEW_PENDING'));
assert.doesNotMatch(fallback.answer,/固定换掉三分之一/u);
console.log('CARE21_RAG_UNREVIEWED_GATE=PASS 3 decision intents + 5 negative controls; source candidates do not bypass action review');
