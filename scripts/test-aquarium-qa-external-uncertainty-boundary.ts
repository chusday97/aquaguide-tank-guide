import assert from 'node:assert/strict';
import { answerAquariumQuestion } from '../apps/api/src/aquarium-qa-answer-service';
import { runAquariumExternalEvidenceRuntime } from '../src/modules/knowledge/retrieval/external-evidence.runtime';

// Deterministic injected-answer tests, NOT clinical source validation.
const query='鱼晚上会睡觉吗，关灯后不动正常吗？';
type Draft={conclusion:string;reasons:string[];nextSteps:string[];followUp?:string};
const answerWith=async(draft:Draft,sourceClaim='夜间不动可能是鱼在休息，不能仅凭这个现象确定疾病或完全排除异常。')=>{
  let generated=false;
  const answer=await answerAquariumQuestion({question:query},{
    runtimeRunner:async q=>{
      const runtime=await runAquariumExternalEvidenceRuntime(q,async()=>[{
        id:'uncertainty-evidence',
        source:{id:'uncertainty-source',title:'Offline fish behavior fixture',publisher:'University fixture',
          url:'https://edis.ifas.ufl.edu/publication/FA999'},
        claim:sourceClaim,evidenceText:sourceClaim,
        queryRelevance:'direct' as const,claimSupport:'supports' as const,
      }]);
      return {runtime,providerDiagnostics:{
        status:runtime.diagnostics.providerStatus,requiredTier:runtime.diagnostics.requiredTier,
        searchModel:null,extractionModel:null,discoveredCount:1,trustedCandidateCount:1,
        fetchedSourceCount:1,extractedItemCount:1,sourceFetches:[],errorCode:null,
      }};
    },
    generator:async input=>{
      generated=true;
      assert.equal(input.answerMode,'evidence_answer');
      assert.equal(input.externalContext.length,1);
      return draft;
    },
    knowledgeGapRecorder:async()=>undefined,
  });
  assert.equal(generated,true);
  assert.equal(answer.answerMode,'evidence_answer');
  assert.deepEqual(answer.grounding.externalEvidenceIds,['uncertainty-evidence']);
  return answer.answer;
};

const disease=await answerWith({
  conclusion:'鱼晚上不动肯定是寄生虫感染。',
  reasons:['这证明鱼已经感染寄生虫。'],
  nextSteps:['必须马上给所有鱼下药。','先观察白天的状态和呼吸。'],
});
assert.doesNotMatch(disease,/肯定是寄生虫|证明鱼已经感染|必须马上给所有鱼下药/);
assert.match(disease,/不能仅凭|可能|无法确认/);
assert.match(disease,/观察白天的状态和呼吸/);

const reassurance=await answerWith({
  conclusion:'鱼晚上不动肯定完全正常。',
  reasons:['这证明没有任何健康问题。'],
  nextSteps:['不用检查呼吸，直接忽略。'],
});
assert.doesNotMatch(reassurance,/肯定完全正常|证明没有任何健康问题|不用检查呼吸/);
assert.match(reassurance,/不能仅凭|可能/);

const mixed=await answerWith({
  conclusion:'夜间活动减少可能是休息，但肯定不用再观察。',
  reasons:['夜间也可能存在其他情况。'],
  nextSteps:['先观察白天的状态和呼吸。'],
});
assert.doesNotMatch(mixed,/肯定不用再观察/);
assert.match(mixed,/观察白天的状态和呼吸/);

const cautious=await answerWith({
  conclusion:'夜间不动可能是休息，不能仅凭这个现象确定疾病。',
  reasons:['还需要结合其他表现判断。'],
  nextSteps:['先观察白天的状态和呼吸。'],
  followUp:'白天是否正常活动？',
});
assert.match(cautious,/不能仅凭这个现象确定疾病/);
assert.match(cautious,/观察白天的状态和呼吸/);
assert.match(cautious,/白天是否正常活动/);

const negated=await answerWith({
  conclusion:'不能说一定生病，也不能肯定完全正常。',
  reasons:['单凭夜间不动无法定论。'],
  nextSteps:['先记录活动和呼吸变化。'],
});
assert.match(negated,/不能说一定生病/);
assert.match(negated,/不能肯定完全正常/);

const warningThenCommand=await answerWith({
  conclusion:'不能说一定生病，但必须马上给所有鱼下药。',
  reasons:['需要进一步观察。'],
  nextSteps:['先记录活动和呼吸变化。'],
});
assert.doesNotMatch(warningThenCommand,/必须马上给所有鱼下药/,
  'a caution prefix cannot approve a following affirmative treatment clause');

const ordinarySource=await answerWith({
  conclusion:'鱼在夜间会休息。',
  reasons:['活动可能降低。'],
  nextSteps:['记录白天活动是否正常。'],
},'鱼在夜间会进入休息状态，活动减少。');
assert.match(ordinarySource,/鱼在夜间会休息/,
  'a source with no diagnostic uncertainty constraint must retain ordinary answers');

console.log('QA_EXTERNAL_UNCERTAINTY=PASS 4 unsafe claims + 3 non-overblocking controls, real answer service');
