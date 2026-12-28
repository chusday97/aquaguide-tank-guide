import assert from 'node:assert/strict';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
const tests=[
 {id:'shrimp-with-medicine-decision',q:'60升缸有孔雀鱼和米虾，鱼接连腹胀不动，能放药吗？',required:/米虾|虾/u,other:/不能|不要|不建议|不宜/u},
 {id:'snails-with-spots',q:'鱼身上突然好多盐粒似的小点，缸里有螺，怎么救？',required:/螺/u,other:/用药|下药|药物/u},
 {id:'no-inverts-control',q:'鱼身上有盐粒似的小白点，还没确认是哪种病，怎么办？',required:/不能|不宜|不要/u,other:/确认|湿片|观察|检查/u},
];
for(const test of tests) {
 const r=await answerAquariumQuestion({question:test.q},{knowledgeGapRecorder:async()=>undefined});
 if(test.id!=='no-inverts-control')assert.equal(r.answerMode,'safe_guidance',test.id);
 else assert.ok(r.answerMode==='kb_answer'||r.answerMode==='safe_guidance','current Guide may answer no-invert question');
 assert.match(r.answer,test.required,test.id);
 assert.match(r.answer,test.other,test.id);
 assert.match(r.answer,/下一步：/u,test.id);
 assert.doesNotMatch(r.answer,/可以全缸下药|立即投入|建议先加盐|一律白点病/u,test.id);
 if(test.id!=='no-inverts-control')assert.equal(r.sources.length,0,'no fake clinical citation '+test.id);
 console.log('MVP_INVERTEBRATE_MEDICINE_SCOPE_PASS',test.id);
}
