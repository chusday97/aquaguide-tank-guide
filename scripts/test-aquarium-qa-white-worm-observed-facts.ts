import assert from 'node:assert/strict';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
const runner=async(question:string)=>{
 const runtime=await runAquariumExternalEvidenceRuntime(question,async()=>[]);
 return {runtime,providerDiagnostics:{status:runtime.diagnostics.providerStatus,
 requiredTier:runtime.diagnostics.requiredTier,searchModel:null,extractionModel:null,
 discoveredCount:0,trustedCandidateCount:0,fetchedSourceCount:0,extractedItemCount:0,
 sourceFetches:[],errorCode:null}};
};
const cases=[
 {q:'还没放斗鱼的淡水缸玻璃上有白色小虫在爬，放斗鱼前需要处理吗？',want:/已经观察到.*玻璃|玻璃上活动|玻璃上移动/u,avoid:/它们主要在水里游动、贴玻璃，还是在鱼身上|观察鱼的呼吸和游姿|一律无害|马上用药/u,ask:/线状|扁平|形状/u},
 {q:'新开的草缸才一周，玻璃上开始出现一堆小白虫，这会影响后面入鱼吗？',want:/已经观察到.*玻璃|玻璃上活动|玻璃上移动/u,avoid:/它们主要在水里游动、贴玻璃，还是在鱼身上/u,ask:/线状|扁平|形状/u},
 {q:'水里突然出现一两毫米、螺旋状游的小白虫，鱼昨天还有蹭身的动作，会不会有害？',want:/水里|游动/u,avoid:/已知.*玻璃/u,ask:/鱼身|呼吸|虫子/u},
 {q:'缸壁上有些白色细线会随着水流摆动，我刚发现还有小白虫，缸里的螺会有危险吗？',want:/缸壁|玻璃/u,avoid:/已经确认是|必须下药/u,ask:/形状|附着|虫/u},
];
for(const row of cases){
 const r=await answerAquariumQuestion({question:row.q},{runtimeRunner:runner,knowledgeGapRecorder:async()=>undefined,generator:async()=>{throw Error('offline')}});
 assert.equal(r.answerMode,null);
 assert.deepEqual(r.sources,[]);
 assert.match(r.answer,row.want);
 if(/螺会有危险吗/u.test(row.q)){
   assert.match(r.answer,/^结论：.{0,85}螺/u,'reply must directly answer whether existing snails are at risk');
   assert.match(r.answer,/下一步：[\s\S]*(?:观察|留意).{0,16}螺/u,'snail first action must be relevant');
   assert.doesNotMatch(r.answer,/保证.*螺.{0,8}无害|确认.*螺.{0,8}无害|马上.*(?:下药|用药)/u);
 } else {
   assert.doesNotMatch(r.answer,/^结论：[^\n]*螺(?:已经|目前|正受到)/u,'no extra snail-specific decision in unrelated worm questions');
 }
 assert.doesNotMatch(r.answer,row.avoid);
 assert.match(r.answer,row.ask);
 assert.match(r.answer,/下一步：/);
 console.log('WHITE_WORM_FACT_RETENTION_PASS',row.q.slice(0,20));
}
