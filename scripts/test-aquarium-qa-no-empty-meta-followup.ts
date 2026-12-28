import assert from 'node:assert/strict';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
const q='鱼缸水三个月一直像牛奶一样白，测氨氮都正常';
const noop=async(question:string)=>{
 const runtime=await runAquariumExternalEvidenceRuntime(question,async()=>[]);
 return{runtime,providerDiagnostics:{status:runtime.diagnostics.providerStatus,
 requiredTier:runtime.diagnostics.requiredTier,searchModel:null,extractionModel:null,
 discoveredCount:0,trustedCandidateCount:0,fetchedSourceCount:0,extractedItemCount:0,
 sourceFetches:[],errorCode:null}};
};
for(const followUp of [
 '需要我帮你按先查供氧再查颗粒来源的顺序列一份排查清单吗？',
 '是否需要我帮你整理一个简单的检查清单？',
 '鱼目前有浮头或呼吸明显急促吗？',
]){
 const result=await answerAquariumQuestion({question:q},{
  runtimeRunner:noop,
  generator:async()=>({
   conclusion:'水持续发白但氨氮正常，不能据此认定硝化系统崩溃。',
   reasons:['白浊可能有多种原因，氨氮正常不代表过滤状态已经确定。'],
   nextSteps:['先查看过滤是否正常出水，观察鱼的呼吸。','观察残饵和悬浮物情况，不直接大洗滤材。'],
   followUp,
  }),
  knowledgeGapRecorder:async()=>undefined,
 });
 assert.equal(result.answerMode,'kb_answer');
 assert.match(result.answer,/结论：/);
 assert.match(result.answer,/下一步：/);
 if(/帮你|需要我帮/u.test(followUp)){
  assert.doesNotMatch(result.answer,/需要我帮|是否需要我帮|列一份排查清单/u,
   'never spend the optional follow-up offering to produce guidance that belongs in the current answer');
 }else assert.match(result.answer,/追问：鱼目前有浮头或呼吸明显急促吗？/u,
   'a real fact-discriminating follow-up is useful and must survive');
 console.log('QA_NO_EMPTY_META_OFFER_PASS',followUp);
}
