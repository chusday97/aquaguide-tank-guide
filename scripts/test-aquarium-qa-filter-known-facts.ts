import assert from 'node:assert/strict';
import {answerAquariumQuestion}from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumExternalEvidenceRuntime}from '../src/modules/knowledge/retrieval/external-evidence.runtime';
const runner=async(q:string)=>{const runtime=await runAquariumExternalEvidenceRuntime(q,async()=>[]);
 return {runtime,providerDiagnostics:{status:runtime.diagnostics.providerStatus,
 requiredTier:runtime.diagnostics.requiredTier,searchModel:null,extractionModel:null,
 discoveredCount:0,trustedCandidateCount:0,fetchedSourceCount:0,extractedItemCount:0,
 sourceFetches:[],errorCode:null}};
};
const cases=[
 {q:'新买的桶滤出水正常但马达一直嗡嗡响，偶尔吐气泡，排过气还是响，应该检查哪里？',
  keep:/已知.*出水正常|出水正常/u,avoid:/声音突然变大|出水量有没有同时变小|先观察出水是否正常/u,ask:/摆放|共振|叶轮|型号/u},
 {q:'过滤器嗡嗡响，偶尔还吐气泡，出水也越来越弱，先检查什么？',
  keep:/出水.*变弱|出水也.*弱/u,avoid:/已知.*出水正常/u,ask:/排气|叶轮|异物|位置/u},
 {q:'新买的桶滤出水正常，排过气还是一直嗡嗡响，这说明叶轮坏了吗？',
  keep:/出水正常/u,avoid:/叶轮.*一定坏|必然.*换叶轮|声音突然变大/u,ask:/位置|共振|型号|叶轮/u},
];
for(const t of cases){
 const r=await answerAquariumQuestion({question:t.q},{runtimeRunner:runner,
 knowledgeGapRecorder:async()=>undefined,generator:async()=>{throw Error('network-off')}});
 assert.equal(r.answerMode,null);
 assert.deepEqual(r.sources,[]);
 assert.match(r.answer,t.keep);
 assert.doesNotMatch(r.answer,t.avoid);
 assert.match(r.answer,t.ask);
 assert.match(r.answer,/下一步：/u);
 console.log('FILTER_KNOWN_FACTS_PASS',t.q.slice(0,18));
}
