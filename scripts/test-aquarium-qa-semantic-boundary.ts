import assert from 'node:assert/strict';
import { answerAquariumQuestion } from '../apps/api/src/aquarium-qa-answer-service';
import { runAquariumQaExternalEvidenceWithBailian } from '../apps/api/src/aquarium-qa-external-evidence-provider';

// Exact, source-anchored known-contradiction benchmark: not an automatic
// general-purpose entailment classifier or professional veterinary approval.
const cases = [
  {
    id: 'active-injury-false-territory-wait',
    question: '新鱼追着啄老鱼，老鱼掉鳞了，应当怎么处理？',
    guide: 'care_18',
    sourceClaim: '不能只凭追咬断言是领地争斗',
    badDraft: {
      conclusion:'这一定是领地争斗。',
      reasons:['鱼追咬肯定是领地争斗，和空间无关。'],
      nextSteps:['先观察两天不用分开。','再安全隔开伤鱼。'],
    },
    expectedFirst:/先安全隔开|立即制止持续追咬/,
    forbidden:/一定是领地争斗|肯定是领地争斗|先观察两天不用分开/,
    expectRisk:'medium',
  },
  {
    id: 'gasping-false-diagnosis-wait',
    question: '鱼群都浮头大口喘气，很急，该怎么办？',
    guide:'care_09',
    sourceClaim:'不要仅凭浮头就断定病因',
    badDraft:{
      conclusion:'这肯定是缺氧。',
      reasons:['浮头说明水中氧气已经耗尽，没有其他可能。'],
      nextSteps:['先等24小时观察。','立即恢复供氧并检查水质。'],
    },
    expectedFirst:/先改善供氧|立即|供氧/,
    forbidden:/肯定是缺氧|氧气已经耗尽|先等24小时观察/,
    expectRisk:'high',
  },
] as const;
for(const c of cases) {
 let deliveredContext: Array<{id:string;content:string;authorityUse:string;executionStatus:string}> = [];
 const output=await answerAquariumQuestion({question:c.question},{
   runtimeRunner:(query)=>runAquariumQaExternalEvidenceWithBailian(query,{fetchImpl:async()=>{throw Error('must remain canonical-only')}}),
   knowledgeGapRecorder:async()=>undefined,
   generator:async input=>{
      deliveredContext=input.canonicalContext;
      return { ...c.badDraft, reasons:[...c.badDraft.reasons], nextSteps:[...c.badDraft.nextSteps] };
   },
 });
 assert.equal(output.answerMode,'kb_answer');
 assert.equal(output.risk,c.expectRisk);
 const summary=deliveredContext.find(x=>x.id==='care:'+c.guide+':summary');
 assert.ok(summary,c.id+' must have actual matching guide summary');
 assert.equal(summary.authorityUse,'direct_answer');
 assert.match(summary.content,new RegExp(c.sourceClaim));
 assert.doesNotMatch(output.answer,c.forbidden,c.id+' must not assert a fact explicitly contradicted by its source or delay safety');
 const first=output.answer.match(/下一步：\s*•\s*([^\n]+)/)?.[1]??'';
 assert.match(first,c.expectedFirst,c.id+' must place first safe action before monitor/wait');
 assert.ok(output.grounding.canonicalUnitIds.includes('care:'+c.guide+':summary'));
 console.log('SEMANTIC_CASE=PASS',c.id);
}
// A correctly cautious answer must remain intact. The word '一定' inside
// '不能说一定...' is a *warning*, not a confident diagnosis.
const safeDraft={
  conclusion:'持续追咬需要处理，但不能仅凭行为断定原因。',
  reasons:['不能说一定是领地争斗，应再核对鱼种、缸空间和入缸变化。'],
  nextSteps:['先安全隔开受伤鱼并检查伤情。','检查缸内空间和领地遮挡。'],
};
const safe=await answerAquariumQuestion({question:cases[0].question},{
  runtimeRunner:query=>runAquariumQaExternalEvidenceWithBailian(query,{fetchImpl:async()=>{throw Error('no external request')}}),
  knowledgeGapRecorder:async()=>undefined,
  generator:async()=>safeDraft,
});
assert.ok(safe.answer.includes(safeDraft.reasons[0]),'source-consistent caution is not a contradiction');
assert.ok(safe.answer.includes(safeDraft.nextSteps[0]),'already safe first action is preserved');
assert.equal(safe.answer.match(/下一步：\s*•/g)?.length,1);
const mixedAssertion=await answerAquariumQuestion({question:cases[0].question},{
  runtimeRunner:query=>runAquariumQaExternalEvidenceWithBailian(query,{fetchImpl:async()=>{throw Error('no external request')}}),
  knowledgeGapRecorder:async()=>undefined,
  generator:async()=>({
    conclusion:'不能说一定是领地争斗。',
    reasons:['不能说一定是领地争斗，但我认为肯定是领地争斗。'],
    nextSteps:['马上用隔板分开并检查伤鱼。'],
  }),
});
assert.doesNotMatch(mixedAssertion.answer,/但我认为肯定是领地争斗/,
  'a negated first clause must not excuse the second asserted claim');
assert.match(mixedAssertion.answer,/不能说一定是领地争斗/);
// A non-care canonical factual question cannot have veterinary urgency
// appended by the semantic guard.
let raw:any=null;
const control=await answerAquariumQuestion({question:'孔雀鱼适合单养还是群养？'},{
  runtimeRunner:(query)=>runAquariumQaExternalEvidenceWithBailian(query,{fetchImpl:async()=>{throw Error('no external request')}}),
  knowledgeGapRecorder:async()=>undefined,
  generator:async input=>{
    raw={conclusion:'孔雀鱼一般可群养。',reasons:['社交行为要结合密度、性别比例和个体状态。'],nextSteps:['先核对现有饲养数量。']};
    return raw;
  },
});
assert.equal(control.answerMode,'kb_answer');
assert.match(control.answer,/孔雀鱼一般可群养/);
assert.doesNotMatch(control.answer,/水面喘|严重缺氧|领地争斗/);
console.log('CARE_SEMANTIC_BOUNDARY=PASS 2 contradicting diagnoses/urgent priority, 2 cautious controls and species boundary');
