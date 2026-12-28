import assert from 'node:assert/strict';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {
  identifyFluvalNoFlowFilterModel,
  composeFilterNoFlowPreliminaryAdvice,
} from '../apps/api/src/aquarium-filter-no-flow-guidance';

const cases=[
 ['Fluval AC20 过滤器嗡嗡响但不出水','AC20','ac'],
 ['Fluval AC50 外挂过滤器没有水流','AC50','ac'],
 ['我用 Fluval AC110 过滤器不出水','AC110','ac'],
 ['Fluval 107 过滤器不出水','107','07'],
 ['Fluval 207 过滤器嗡嗡响但不出水','207','07'],
 ['Fluval 407 滤桶突然没有水流','407','07'],
] as const;
for(const [question,model,family] of cases){
 const identity=identifyFluvalNoFlowFilterModel(question);
 assert.equal(identity?.model,model,question);
 assert.equal(identity?.family,family);
 const response=await answerAquariumQuestion({question},{knowledgeGapRecorder:async()=>undefined,
  runtimeRunner:async()=>{throw Error('no unreviewed web/model calls for unsourced first action')}});
 assert.equal(response.answerMode,null,question);
 assert.deepEqual(response.sources,[],question);
 assert.deepEqual(response.grounding,{canonicalUnitIds:[],externalEvidenceIds:[]});
 assert.equal(response.risk,'medium');
 assert.match(response.answer,new RegExp('Fluval '+model));
 assert.match(response.answer,/先断开/u);
 assert.match(response.answer,family==='ac'?/外挂过滤器|外挂过滤系列/u:/桶滤/u);
 assert.doesNotMatch(response.answer,/按官方说明已经确认|故障已经查明|重新通电空转|清洗全部滤材/u);
}
for(const question of [
 '207 过滤器嗡嗡响但不出水',
 'Fluval AC50 和 Fluval 207 哪个过滤器不出水',
 '我不是Fluval AC50，过滤器不出水',
 'Fluval AC90 过滤器不出水',
 'Fluval 207 外挂过滤器不出水',
 'Fluval AC50 桶滤不出水',
 '我的咖啡机用 Fluval AC50 接口不出水',
]){
 assert.equal(identifyFluvalNoFlowFilterModel(question),null,question);
 const response=composeFilterNoFlowPreliminaryAdvice(question);
 if(response)assert.doesNotMatch(response.answer,/根据你提供的型号/u);
}
const electrical=await answerAquariumQuestion({
 question:'Fluval AC50 过滤器漏电不出水'},
 {knowledgeGapRecorder:async()=>undefined});
assert.equal(electrical.risk,'high');
assert.match(electrical.answer,/漏电|断路器|电气/u);
assert.doesNotMatch(electrical.answer,/根据你提供的型号.*外挂过滤系列/u);
console.log('FLUVAL_MODEL_SCOPE_PASS 6 exact models; 7 negative/ambiguous cases; high-risk electrical branch unchanged; all advice uncited');
