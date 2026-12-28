import assert from 'node:assert/strict';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {isAquariumSymptomTriageQuestion} from '../apps/api/src/aquarium-symptom-triage';
const positives=['我养的灯鱼一直藏在水草里，怎么弄','灯鱼最近总躲在草里不出来','孔雀鱼突然老是藏起来，怎么办'];
for(const q of positives){
 assert.equal(isAquariumSymptomTriageQuestion(q),true,q);
 let invoked=false;
 const x=await answerAquariumQuestion({question:q,context:{selectedSpeciesIds:[],aquariumSummary:'没有保存鱼缸资料'}},{
   runtimeRunner:async()=>{invoked=true;throw Error('should not fetch network');},
   generator:async()=>{invoked=true;throw Error('should not use model');},
   knowledgeGapRecorder:async()=>undefined,
 });
 assert.equal(invoked,false,'low-information observation must receive low-cost safe response');
 assert.equal(x.answerMode,'safe_guidance',q);
 assert.equal(x.requiresClarification,true);
 assert.equal(x.clarification?.options.some(c=>c.label==='不清楚'),true);
 assert.match(x.answer,/躲|藏/u);
 assert.match(x.answer,/呼吸|供氧|过滤/u);
 assert.match(x.answer,/下一步：/u);
 assert.doesNotMatch(x.answer,/确诊|一定是寄生虫|必须下药|马上加药|水温调到30/u);
}
for(const q of ['灯鱼没有躲在水草里，只是想了解习性','我想给灯鱼布置躲藏的水草，怎么摆','灯鱼浮头大口喘气，躲在草里']){
 assert.equal(isAquariumSymptomTriageQuestion(q),false,'negated/planned/established urgent care must keep current routing: '+q);
}
console.log('QA_HIDING_OBSERVATION=PASS 3 behavioral observations and 3 non-triage controls, no required tank save or model');
