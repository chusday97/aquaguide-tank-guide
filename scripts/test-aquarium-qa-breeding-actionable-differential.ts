import assert from 'node:assert/strict';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumQaExternalEvidenceWithBailian as external} from '../apps/api/src/aquarium-qa-external-evidence-provider';

const ask=(question:string)=>answerAquariumQuestion({question},{
 runtimeRunner:q=>external(q,{fetchImpl:async()=>{throw Error('offline source');}}),
 generator:async()=>{throw Error('offline model');},
 knowledgeGapRecorder:async()=>undefined,
});
const common=await ask('迷你鹦鹉鱼不生娃');
const chasing=await ask('两条迷你鹦鹉鱼一直互相追逐不生娃');
const nest=await ask('迷你鹦鹉鱼两条一起守着陶罐，但不生娃');
const eggs=await ask('迷你鹦鹉鱼下了蛋但没有小鱼');
const fry=await ask('迷你鹦鹉鱼出现过鱼苗却不见了');
for(const [label,value] of [['common',common],['chasing',chasing],['nest',nest],['eggs',eggs],['fry',fry]] as const){
 assert.ok(value.answer.length<1100,label+' too long for mobile first response');
 assert.equal(value.answerMode,null,label+' should not pretend reviewed reproduction authority');
 assert.deepEqual(value.grounding.externalEvidenceIds,[],label+' provider unavailable');
 assert.ok(value.grounding.canonicalUnitIds.includes('species:sp_0021:socialBehavior'),label);
 assert.doesNotMatch(value.answer,/一定不育|肯定是公母配错|立即下药|必须升温|绝对没有受精/u,label);
 assert.match(value.answer,/下一步：/u,label);
}
assert.match(common.answer,/清理.{0,10}(?:洞|巢|产卵)|(?:洞|巢).{0,10}清理/u,'how to recognize preparation');
assert.match(common.answer,/共同|一起/u);
assert.match(common.answer,/追赶|追逐|驱赶/u);
assert.match(common.answer,/受伤|拒食|不敢进食/u,'distinguish distress from normal courtship');
assert.match(common.answer,/卵|鱼苗/u);
assert.match(chasing.answer,/一条.{0,15}(?:追|赶).{0,15}另一条|持续.{0,15}追/u,'user-reported chase must alter priority');
assert.match(chasing.answer,/躲|不敢吃|拒食|受伤/u,'action on defensive imbalance');
assert.notEqual(chasing.answer.split('追问：')[0],common.answer.split('追问：')[0],'no generic copy-paste');
assert.match(nest.answer,/陶罐|洞|守/u);
assert.match(nest.answer,/清理|鱼卵/u);
assert.notEqual(nest.answer.split('追问：')[0],common.answer.split('追问：')[0]);
assert.match(eggs.answer,/已经.{0,12}(?:产卵|鱼卵)|看到鱼卵/u);
assert.doesNotMatch(eggs.answer,/如果没见过鱼卵|先判断有没有繁殖迹象/u);
assert.match(eggs.answer,/卵.{0,28}(?:变化|消失|还在)|(?:变化|消失|还在).{0,18}卵/u);
assert.match(fry.answer,/鱼苗/u);
assert.doesNotMatch(fry.answer,/如果没见过鱼卵|先判断有没有繁殖迹象/u);
assert.match(fry.answer,/后续|存活|活动位置/u);
// Real keeper shorthand: matching social behavior must not suppress the
// unreviewed reproduction facet or collapse into a generic no-answer.
for(const [question,required] of [
  ['两条迷你鹦鹉鱼共同守罐但没卵',/共同守|陶罐/u],
  ['迷你鹦鹉鱼守洞一直没下蛋',/洞|清理/u],
  ['迷你鹦鹉鱼为什么没有蛋',/繁殖迹象|鱼卵/u],
] as const){
  const reply=await ask(question);
  assert.equal(reply.answerMode,null,question);
  assert.match(reply.answer,/结论：/u,question);
  assert.match(reply.answer,/下一步：/u,question);
  assert.match(reply.answer,required,question);
  assert.equal(reply.requiresClarification,true,question);
  assert.deepEqual(reply.grounding.externalEvidenceIds,[],question);
  assert.ok(reply.grounding.canonicalUnitIds.includes('species:sp_0021:socialBehavior'),question);
  assert.doesNotMatch(reply.answer,/当前没有拿到足够可靠的资料形成答案|必须升温|肯定不育/u,question);
}
const reviewed=await ask('红绿灯鱼怎么繁殖');
assert.equal(reviewed.answerMode,'kb_answer');
const urgent=await ask('迷你鹦鹉鱼互相追咬受伤不生娃');
assert.match(urgent.answer,/立即制止|先安全隔开|持续追咬/u);
assert.match(urgent.answer,/受伤|伤情/u);
assert.doesNotMatch(urgent.answer,/先判断繁殖迹象|查看鱼卵|催产/u);
console.log('BREEDING_ACTIONABLE_DIFFERENTIAL=PASS five stage-dependent, concrete, no unsupported breeding numbers; reviewed/urgent preserved');
