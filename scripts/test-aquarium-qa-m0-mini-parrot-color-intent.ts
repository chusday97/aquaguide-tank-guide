import assert from 'node:assert/strict';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {buildAquariumSymptomTriage} from '../apps/api/src/aquarium-symptom-triage';

const cases=[
 ['迷你鹦鹉鱼变红了',/整体|全身|局部/u],
 ['迷你鹦鹉鱼突然出现一块红斑',/红斑|局部|皮肤/u],
 ['迷你鹦鹉鱼红了但是吃食正常',/吃食|进食|食欲/u],
 ['孔雀鱼身上突然发红',/局部|全身|红斑/u],
] as const;
for(const [question,required] of cases){
 const fast=buildAquariumSymptomTriage({question,history:[]});
 assert.ok(fast,'body-color report must not be answered by unrelated species behavior fact: '+question);
 assert.equal(fast.answerMode,'safe_guidance');
 assert.equal(fast.requiresClarification,true);
 assert.match(fast.answer,required);
 assert.match(fast.answer,/呼吸|进食|食欲/u);
 assert.match(fast.answer,/全身|局部/u);
 assert.ok(fast.answer.includes(String.fromCharCode(10)),'answer must contain real line breaks');
 assert.ok(!fast.answer.includes('\\n'),'never render escaped newlines as literal text');
 assert.doesNotMatch(fast.answer,/发情|护巢|守洞|已配对|繁殖失败|产卵/u,'do not invent breeding intent');
 assert.deepEqual(fast.sources,[]);
 assert.deepEqual(fast.grounding,{canonicalUnitIds:[],externalEvidenceIds:[]});
 let invoked=false;
 const actual=await answerAquariumQuestion({question,history:[]},{
  runtimeRunner:async()=>{invoked=true;throw Error('should triage before unrelated retrieval')},
  generator:async()=>{throw Error('do not invoke synthesis for unsupported color diagnosis')},
  knowledgeGapRecorder:async()=>undefined,
 });
 assert.equal(invoked,false,'safety-first triage should not await unrelated species retrieval');
 assert.equal(actual.answer,fast.answer);
}
for(const question of ['迷你鹦鹉鱼为什么不产卵','迷你鹦鹉鱼变红不产卵','迷你鹦鹉鱼变红了，是发情吗？','怎么让迷你鹦鹉鱼变红','迷你鹦鹉鱼没有变红',
 '虾变红了','迷你鹦鹉鱼的缸水变红了']){
 assert.equal(buildAquariumSymptomTriage({question,history:[]}),null,'must not hijack unrelated or breeding query: '+question);
}
const gill=buildAquariumSymptomTriage({question:'迷你鹦鹉鱼鳃部发红',history:[]});
assert.ok(gill);
assert.match(gill.answer,/鳃部发红|鳃部问题|鳃/u,'gill irritation must retain the established care symptom route');
assert.doesNotMatch(gill.answer,/红色是全身均匀/u);
const acute=buildAquariumSymptomTriage({question:'迷你鹦鹉鱼身上变红，而且呼吸急促',history:[]});
assert.ok(acute);
assert.equal(acute.risk,'high');
assert.match(acute.answer,/增氧|供氧/u);
console.log('M0_MINI_PARROT_COLOR_INTENT=PASS four nonbreeding color questions direct first reply, separate breeding/negative/intent exclusions and acute safety');
