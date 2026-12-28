import assert from 'node:assert/strict';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
import {composeMissingEvidenceNextStep} from '../apps/api/src/aquarium-qa-missing-evidence-next-step';

const sleep='鱼晚上会睡觉吗，关灯后不动正常吗？';
const offline=async(question:string,failed=false)=>{
 const stages:string[]=[];
 const result=await answerAquariumQuestion({question,history:[]},{
  onProgress:stage=>stages.push(stage),
  runtimeRunner:async(query,options)=>{
   const runtime=await runAquariumExternalEvidenceRuntime(query,
    async()=>failed?Promise.reject(new Error('fixture_network_unavailable')):[]);
   const failedProvider=runtime.diagnostics.providerStatus==='failed';
   return{runtime,providerDiagnostics:{
    status:failedProvider?'failed' as const:'completed' as const,
    requiredTier:runtime.diagnostics.requiredTier,
    searchModel:null,extractionModel:null,discoveredCount:0,
    trustedCandidateCount:0,fetchedSourceCount:0,extractedItemCount:0,
    sourceFetches:[],errorCode:failedProvider?'fixture_network_unavailable':null,
   }};
  },
  knowledgeGapRecorder:async()=>undefined,
  generator:async()=>{throw new Error('must not call live generation when unsupported');},
 });
 return{result,stages};
};
for(const failed of [false,true]){
 const{result,stages}=await offline(sleep,failed);
 assert.equal(result.answerMode,null);
 assert.equal(result.risk,'low');
 assert.equal(result.requiresClarification,true);
 assert.deepEqual(result.grounding,{canonicalUnitIds:[],externalEvidenceIds:[]},
  'nonqualifying external material must not become citations');
 assert.equal(result.sources.length,0);
 assert.match(result.answer,/结论：.*关灯后.*正常休息/u);
 assert.match(result.answer,/下一步：.*呼吸.*身体姿态/u);
 assert.match(result.answer,/补充信息（可选）：.*白天/u);
 assert.doesNotMatch(result.answer,/结论：正常[。！]|结论：关灯后不动属于正常睡眠|就是睡着了|无需理会|需要我帮你/u);
 assert.ok(stages.includes('knowledge')&&stages.includes('answer'));
}
for(const q of [
 '鱼关灯后不动还侧翻，是在睡觉吗？',
 '鱼晚上一直不动而且急促喘气怎么办',
 '鼠鱼关灯后不动一定是睡觉吗',
 '鱼关灯后不动已经连续几天，白天也不吃东西',
 '鱼关灯后不动，可以直接加药吗？',
 '鱼没有关灯却躺着不动',
]){
 assert.equal(composeMissingEvidenceNextStep(q)?.actionLabel==='先观察姿态、呼吸和白天活动',
  false,'never redirect species-specific, distress, medication or day-time cases to routine rest');
}
console.log('AQUARIUM_SLEEP_REAL_FAILURE_FALLBACK_PASS no evidence, failed provider, 6 negative scenarios, zero false citations');
