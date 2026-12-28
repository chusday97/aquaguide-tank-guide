import assert from 'node:assert/strict';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {classifyAquariumQaDomain} from '../src/modules/knowledge/retrieval/retrieval.baseline';
import {runAquariumQaExternalEvidenceWithBailian} from '../apps/api/src/aquarium-qa-external-evidence-provider';

const ask = (question:string,context?:{aquariumSummary?:string})=>answerAquariumQuestion({question,context},{
  runtimeRunner:q=>runAquariumQaExternalEvidenceWithBailian(q,{fetchImpl:async()=>{throw Error('OFFLINE no external authority');}}),
  generator:async()=>{throw Error('generator unavailable');},
  knowledgeGapRecorder:async()=>undefined,
});
for(const question of [
  '我不知道水温也能判断吗',
  '我只有缸大小没有水温能判断吗',
  '没有温度计，不知道水温可以先判断吗',
]){
  assert.equal(classifyAquariumQaDomain(question),'aquarium','aquarium intent even with no tank profile: '+question);
  const x=await ask(question);
  assert.equal(x.answerMode,null,question+' missing reading is not certified fish compatibility');
  assert.equal(x.requiresClarification,true,question);
  assert.match(x.answer,/水温|温度/u);
  assert.match(x.answer,/可以先|先做|先看/u);
  assert.match(x.answer,/仍需|不能|无法|不足/u);
  assert.match(x.answer,/下一步：/u);
  assert.match(x.answer,/追问：/u);
  assert.doesNotMatch(x.answer,/一定可以混养|直接加鱼|默认水温|水温就是\s*2[45678]|\d+\s*°C/u);
  assert.deepEqual(x.grounding.canonicalUnitIds,[]);
}
for(const question of [
  '灯鱼群游需要多少条',
  '灯鱼是不是一定要十条',
  '灯鱼一般要养几只才好',
]){
  const x=await ask(question);
  assert.equal(x.answerMode,null,question);
  assert.equal(x.requiresClarification,true,question);
  assert.match(x.answer,/具体|哪种|哪一/u);
  assert.match(x.answer,/群|灯鱼/u);
  assert.match(x.answer,/下一步：/u);
  assert.match(x.answer,/追问：/u);
  assert.doesNotMatch(x.answer,/至少\s*\d+|\d+\s*[–-]\s*\d+\s*条|一律\s*\d+|必须\s*\d+\s*条/u);
  assert.deepEqual(x.grounding.canonicalUnitIds,[]);
}
for(const question of [
  '水草缸每天需要开灯多久',
  '水草缸开灯几个小时合适',
  '水草缸灯照12小时可以吗',
]){
  const x=await ask(question);
  assert.equal(x.answerMode,null,question);
  assert.equal(x.requiresClarification,true,question);
  assert.match(x.answer,/光照|开灯/u);
  assert.match(x.answer,/光照时长|藻类|水草状态/u);
  assert.match(x.answer,/下一步：/u);
  assert.match(x.answer,/追问：/u);
  assert.doesNotMatch(x.answer,/(?:建议|必须|统一|固定|设为|调到)\s*(?:每天)?\s*(?:6|7|8|9|10|12)\s*小时/u);
  assert.deepEqual(x.grounding.canonicalUnitIds,[]);
}
// Clear species names can give distinct source-backed quantities; an unknown
// category must not poison reviewed exact species facts or grant Compatibility.
for(const question of ['红绿灯鱼群游需要多少条','宝莲灯鱼群游需要多少条']){
  const x=await ask(question);
  assert.equal(x.answerMode,'kb_answer',question);
  assert.match(x.answer,/8[–-]10\s*条/u);
  assert.ok(x.grounding.canonicalUnitIds.some(id=>id.endsWith(':socialBehavior')),question);
}
const compatibility=await ask('没有水温可以判断混养吗');
assert.ok(compatibility.suggestedActions.some(x=>x.type==='open_compatibility'));
assert.doesNotMatch(compatibility.answer,/一定可以混养/u);
const emergency=await ask('灯鱼浮头大口喘气，水温也不知道怎么办');
assert.equal(emergency.answerMode,'safe_guidance');
assert.match(emergency.answer,/专业兽医|不要自行加药/u);
assert.doesNotMatch(emergency.answer,/你现在主要想判断混养|你指的是红绿灯鱼/u);
for(const question of ['游泳池水温不知道怎么判断','今天股价怎么判断','做饭不知道水温能判断吗']){
  const x=await ask(question);
  assert.equal(x.answerMode,'out_of_scope',question);
}
console.log('QA_SPARSE_CONTEXT_NEXT_STEP=PASS nine no-source context questions, two named Species, compatibility/emergency and out-of-domain controls');
