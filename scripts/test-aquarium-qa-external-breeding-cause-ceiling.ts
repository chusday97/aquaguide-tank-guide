import assert from 'node:assert/strict';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';

type Draft={conclusion:string;reasons:string[];nextSteps:string[];followUp?:string};
const question='迷你鹦鹉鱼为什么不繁殖';
const passage='迷你鹦鹉鱼的繁殖观察应先区分是否已经产卵，再检查同缸鱼的相处状态。';
const respond=async(draft:Draft)=>{
 const result=await answerAquariumQuestion({question},{
   runtimeRunner:async query=>{
     const runtime=await runAquariumExternalEvidenceRuntime(query,async()=>[{
      id:'morph-real-quote-fixture',
      source:{id:'morph-site',title:'Synthetic exact morph excerpt',publisher:'Aquarium source fixture',
       url:'https://www.seriouslyfish.com/species/amatitlania-nigrofasciata/'},
      claim:passage,evidenceText:passage,queryRelevance:'direct' as const,claimSupport:'supports' as const,
     }]);
     return {runtime,providerDiagnostics:{
      status:runtime.diagnostics.providerStatus,requiredTier:runtime.diagnostics.requiredTier,
      searchModel:null,extractionModel:null,discoveredCount:1,trustedCandidateCount:1,
      fetchedSourceCount:1,extractedItemCount:1,sourceFetches:[],errorCode:null,
     }};
   },
   generator:async()=>draft,knowledgeGapRecorder:async()=>undefined,
 });
 assert.equal(result.answerMode,'evidence_answer');
 assert.deepEqual(result.grounding.externalEvidenceIds,['morph-real-quote-fixture']);
 return result.answer;
};
const overconfident=await respond({
 conclusion:'迷你鹦鹉鱼肯定是不育了，就是公母配错导致的。',
 reasons:['这证明配对失败一定是水温问题。','资料提示先区分是否已经产卵。'],
 nextSteps:['先观察鱼卵和亲鱼的相处状态。'],
});
assert.doesNotMatch(overconfident,/肯定是不育|公母配错导致|证明配对失败|一定是水温问题/);
assert.match(overconfident,/不能|无法|尚不|不足/u);
assert.match(overconfident,/先观察鱼卵和亲鱼的相处状态/);
const careful=await respond({
 conclusion:'尚不能确定迷你鹦鹉鱼为什么不繁殖，先观察是否产过卵。',
 reasons:['可能与相处状态有关，现有资料不足以确认单一病因。'],
 nextSteps:['先确认有没有出现过鱼卵。'],
});
assert.match(careful,/尚不能确定迷你鹦鹉鱼为什么不繁殖/);
assert.match(careful,/先确认有没有出现过鱼卵/);
console.log('QA_EXTERNAL_BREEDING_CAUSE_CEILING=PASS fictional individual diagnosis blocked, careful actionable answer retained');
