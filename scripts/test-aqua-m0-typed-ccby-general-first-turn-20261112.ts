import assert from 'node:assert/strict';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
for(const question of [
 '鱼嘴红肿是什么情况？',
 '鱼鳞一片片翘起来是什么情况',
 '鱼腹侧有紫色斑块需要考虑哪些方向',
]){
 let calls=0;let result:any=null;
 const runner=createAquaM0TypedRunner({generate:async()=>{calls++;throw Error('SOURCED_BODY_SYMPTOM_MUST_NOT_USE_MODEL')}});
 for await(const event of runner({question,history:[]})){
  if(event.type==='result'||event.type==='error'){result=event;break}
 }
 assert.equal(result?.mode,'retrieved_context_plus_general',question);
 assert.deepEqual(result.citedSourceIds,['S1','S2'],question);
 assert.equal(calls,0,question+' should not burn multiple LLM calls');
 assert.match(result.text,/物理、化学或生物性压力/u,question);
 assert.match(result.text,/下一步：/u,question);
 assert.doesNotMatch(result.text,/已经确诊|立即下药|换水.{0,3}\d+%|停泵/u);
}
console.log('AQUA_TYPED_CC_BY_GENERAL_FIRST_TURN_PASS');
