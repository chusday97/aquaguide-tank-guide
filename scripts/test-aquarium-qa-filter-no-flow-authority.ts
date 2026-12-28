import assert from 'node:assert/strict';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';

const ask=async(question:string)=>{
 const output=await answerAquariumQuestion({question},{
  runtimeRunner:async query=>{
   const runtime=await runAquariumExternalEvidenceRuntime(query,async()=>[]);
   return {runtime,providerDiagnostics:{status:runtime.diagnostics.providerStatus,requiredTier:null,searchModel:null,extractionModel:null,discoveredCount:0,trustedCandidateCount:0,fetchedSourceCount:0,extractedItemCount:0,sourceFetches:[],errorCode:null}};
  },generator:async()=>{throw Error('offline-model')},knowledgeGapRecorder:async()=>undefined,
 });
 return output;
};
const positives=[
 '过滤器嗡嗡响但不出水','过滤器嗡嗡响但是不出水怎么办',
 '鱼缸过滤器突然不出水，但电机还有声音',
 '过滤器不出水还发热怎么办','停电后过滤器不出水',
 '我的外挂过滤器有声音但是没有出水',
 '桶滤运转有声音但没水流','内置过滤器嗡响但完全没有出水',
 '鱼缸过滤器没有漏电但嗡嗡响不出水',
];
for(const q of positives){
 const r=await ask(q);
 assert.equal(r.answerMode,null,q+' unsourced equipment advice should not become KB verified');
 assert.equal(r.grounding.canonicalUnitIds.length,0,q+' unrelated Care19 not a source');
 assert.match(r.answer,/^(?:结论：)/u,q);
 assert.match(r.answer,/先.*(?:断电|拔掉|停用)|(?:断电|拔掉).{0,10}(?:电源|设备)/u,q);
 assert.match(r.answer,/水位|进水口|叶轮|排气/u,q);
 assert.doesNotMatch(r.answer,/水质稳定|硝化细菌全军覆没|清洗过滤器滤材|必须立即更换滤材/u,q);
 assert.doesNotMatch(r.answer,/(?:建议|可以|请|先)(?:再|继续|反复)?通电|保持通电空转/u,q);
 console.log('PASS no-flow safety first',q);
}
for(const q of ['外挂过滤器嗡嗡响，但出水正常','过滤器出水变弱了怎么办','我家的洗衣机过滤器嗡嗡响但不出水','鱼缸过滤器不响但正常出水','鱼缸过滤器漏电不出水']){
 const r=await ask(q);
 if(/漏电/u.test(q))assert.match(r.answer,/漏电|断电|安全|专业/u,q);
 else assert.ok(!r.answer.includes('目前过滤器没有形成正常出水'),q+' no no-flow misroute');
}
const open=await ask('我的外挂过滤器有声音但是没有出水');
const canister=await ask('桶滤运转有声音但没水流');
const internal=await ask('内置过滤器嗡响但完全没有出水');
assert.match(open.answer,/外挂|挂滤/u);
assert.match(canister.answer,/桶滤|滤桶/u);
assert.match(internal.answer,/内置/u);
assert.notEqual(open.answer,canister.answer);
assert.notEqual(canister.answer,internal.answer);
console.log('FILTER_NO_FLOW_AUTHORITY_GATE=PASS explicit no-flow prioritized, 3 equipment types, negative neighbors');
