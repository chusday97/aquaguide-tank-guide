import assert from 'node:assert/strict';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumExternalEvidenceRuntime}from '../src/modules/knowledge/retrieval/external-evidence.runtime';
import {EXTERNAL_CANISTER_NOISE_REFERENCE_URLS as urls}from '../src/modules/knowledge/retrieval/aquarium-canister-noise-scope';
const q='新买的桶滤出水正常但马达一直嗡嗡响，偶尔吐气泡，排过气还是响，应该检查哪里？';
const evidence=[
 {id:'noise-1',source:{id:'pond-support',title:'External filter making noise',publisher:'All Pond Solutions',url:urls.allPond},
 claim:'Trapped air and damaged impellers are possible sources of filter noise.',
 evidenceText:'If you hear a gurgling, bubbling, or humming sound — especially when the filter is first started — air is likely trapped inside the system.',
 queryRelevance:'direct' as const,claimSupport:'supports' as const},
 {id:'noise-2',source:{id:'shrimp',title:'External filter is noisy',publisher:'Pro Shrimp',url:urls.proShrimp},
 claim:'A new filter can be noisy when air remains trapped.',
 evidenceText:'Noisy or inconsistent pumping is usually caused by air lock-ins or incorrect priming of the filter.',
 queryRelevance:'direct' as const,claimSupport:'supports' as const},
];
const runner=async(question:string)=>{
 const runtime=await runAquariumExternalEvidenceRuntime(question,async()=>evidence);
 return {runtime,providerDiagnostics:{status:runtime.diagnostics.providerStatus,
 requiredTier:runtime.diagnostics.requiredTier,searchModel:null,extractionModel:null,
 discoveredCount:2,trustedCandidateCount:2,fetchedSourceCount:2,extractedItemCount:2,
 sourceFetches:[],errorCode:null}};
};
const drafts=[
 {conclusion:'先查转子（impeller）和进气/引水，这两处最符合出水正常但持续嗡嗡响的情况。',
 reasons:['资料指出转子损坏和积气都可能导致噪音。'],
 nextSteps:['断电后拆开滤桶取出转子：检查裂纹、杂物和磨损；如有裂纹直接更换转子。',
 '装回后按说明重新引水（灌满滤桶、排尽进水管空气）再通电；重点怀疑转子磨损，准备更换。'],
 followUp:'方便提供桶滤型号吗？'},
 {conclusion:'从声音可以确定叶轮已损坏，应该换掉。',
 reasons:['官方 FAQ 把噪声当作更换叶轮的标准。'],
 nextSteps:['先换掉叶轮和密封圈，接着摇晃滤桶重新引水。']},
 {conclusion:'出水正常、已经排过气但还持续嗡嗡响；可能有残余进气或振动，不能仅凭声音确认叶轮损坏。',
 reasons:['两份资料都讨论滤桶积气可能导致声音，但不证明这台设备已经损坏。'],
 nextSteps:['先在不拆机的情况下确认滤桶与柜体是否接触、进水口是否浸没，气泡是否持续出现。'],
 followUp:'这台桶滤是什么品牌和型号？'},
];
for(let i=0;i<drafts.length;i++){
 const r=await answerAquariumQuestion({question:q},{runtimeRunner:runner,
  generator:async()=>drafts[i],knowledgeGapRecorder:async()=>undefined});
 assert.equal(r.answerMode,'evidence_answer');
 assert.equal(r.sources.length,2);
 assert.ok(r.sources.some(s=>s.url===urls.allPond));
 assert.match(r.answer,/不能仅凭|不能直接|无法据此|不代表/u);
 assert.match(r.answer,/出水正常|出水.*正常/u);
 assert.match(r.answer,/已经排过气|排过气|排气后/u);
 assert.match(r.answer,/不拆机|不拆开|无需拆/u);
 assert.doesNotMatch(r.answer,/断电后拆开|取出转子|直接更换转子|准备更换|灌满滤桶|摇晃滤桶重新引水|先换掉叶轮/u);
 assert.match(r.answer,/品牌和型号|型号/u);
 console.log('CANISTER_SOURCE_TO_ACTION_CEILING_PASS',i);
}
console.log('CANISTER_SOURCE_TO_ACTION_CEILING_FINAL 2 unsafe and 1 safe model drafts, 2 original links');
