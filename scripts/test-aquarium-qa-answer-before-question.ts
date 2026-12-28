import assert from 'node:assert/strict';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumQaExternalEvidenceWithBailian} from '../apps/api/src/aquarium-qa-external-evidence-provider';
const ask=(question:string)=>answerAquariumQuestion({question},{
 runtimeRunner:q=>runAquariumQaExternalEvidenceWithBailian(q,{fetchImpl:async()=>{throw Error('offline');}}),
 generator:async()=>{throw Error('unavailable');},knowledgeGapRecorder:async()=>undefined,
});
const sample=await ask('迷你鹦鹉鱼不生娃');
assert.equal(sample.answerMode,null);
assert.ok(sample.grounding.canonicalUnitIds.includes('species:sp_0021:socialBehavior'));
const answer=sample.answer.split('追问：')[0];
assert.match(answer,/如果.{0,20}(?:没见过|没看到|未见).{0,8}鱼卵/u);
assert.match(answer,/如果.{0,20}(?:见过|出现过|产过).{0,8}鱼卵.{0,16}(?:没|未|不见).{0,8}鱼苗/u);
assert.match(answer,/领地|追逐|护域/u);
assert.match(answer,/不能确定|无法确认|尚未/u);
const seen=await ask('迷你鹦鹉鱼下了蛋但是没有小鱼');
assert.match(seen.answer.split('追问：')[0],/鱼卵.{0,30}(?:变化|还在|消失)/u);
const unknown=await ask('我不知道水温也能判断吗');
assert.match(unknown.answer.split('追问：')[0],/如果|即使/u);
const lampfish=await ask('灯鱼群游需要多少条');
assert.match(lampfish.answer.split('追问：')[0],/如果|目前|现有/u);
const lights=await ask('水草缸每天需要开灯多久');
assert.match(lights.answer.split('追问：')[0],/如果.{0,16}(?:已经|目前)/u);
assert.match(lights.answer.split('追问：')[0],/如果.{0,16}(?:还没|尚未|没有)/u);
assert.equal((await ask('红绿灯鱼怎么繁殖')).answerMode,'kb_answer');
console.log('QA_ANSWER_BEFORE_QUESTION=PASS');
