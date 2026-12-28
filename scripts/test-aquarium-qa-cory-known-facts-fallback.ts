import assert from 'node:assert/strict';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
const fn=async (q:string)=>{
 const runtime=await runAquariumExternalEvidenceRuntime(q,async()=>[]);
 return {runtime,providerDiagnostics:{status:runtime.diagnostics.providerStatus,
 requiredTier:runtime.diagnostics.requiredTier,searchModel:null,extractionModel:null,
 discoveredCount:0,trustedCandidateCount:0,fetchedSourceCount:0,
 extractedItemCount:0,sourceFetches:[],errorCode:null}};
};
const cases=[
 {q:'鼠鱼只在晚上关灯后上水面吸气，白天状态健康，这算正常行为吗？',
  expected:/关灯后才到水面吸气/u,missing:/白天的游动/u},
 {q:'我的鼠鱼经常冲上水面吸气，白天状态不清楚，正常吗？',
  expected:/到水面吸气/u,missing:/白天状态正常/u},
];
for(const t of cases){
 const r=await answerAquariumQuestion({question:t.q},{
  runtimeRunner:fn,knowledgeGapRecorder:async()=>undefined,generator:async()=>{throw Error('provider offline')},
 });
 assert.equal(r.answerMode,null);
 assert.equal(r.sources.length,0);
 assert.match(r.answer,t.expected);
 assert.match(r.answer,/下一步：/u);
 assert.match(r.answer,/先观察|检查过滤/u);
 assert.match(r.answer,/不能确定|不能保证/u);
 assert.doesNotMatch(r.answer,/鼠鱼上下游动|肯定正常|就是缺氧|下药治疗/u);
 assert.doesNotMatch(r.answer,t.missing);
}
console.log('CORY_ORIGINAL_FACT_FALLBACK_PASS 2 original-observation/no-source contrasts');
