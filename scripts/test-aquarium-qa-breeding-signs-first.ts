import assert from 'node:assert/strict';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumQaExternalEvidenceWithBailian} from '../apps/api/src/aquarium-qa-external-evidence-provider';

const ask=(question:string,history:{role:'user'|'assistant';content:string}[]=[])=>
  answerAquariumQuestion({question,history},{
    runtimeRunner:q=>runAquariumQaExternalEvidenceWithBailian(q,{fetchImpl:async()=>{throw Error('offline');}}),
    generator:async()=>{throw Error('model offline');},
    knowledgeGapRecorder:async()=>undefined,
  });

const first=await ask('迷你鹦鹉鱼不生娃');
assert.equal(first.answerMode,null);
assert.equal(first.requiresClarification,true);
const response=first.answer.split('追问：')[0];
assert.match(response,/繁殖迹象/u);
assert.match(response,/共同|一起|结伴/u);
assert.match(response,/固定区域|同一处|巢址/u);
assert.match(response,/鱼卵/u);
assert.match(response,/鱼苗/u);
assert.match(response,/不能仅凭|不能单凭|不等于/u);
assert.ok(response.indexOf('繁殖迹象')<response.indexOf('如果没见过鱼卵'),'signs must precede egg and fry scenarios');
assert.match(first.answer,/追问：.{0,100}迹象/u,'optional question asks what stage was observed, not only whether eggs exist');
assert.doesNotMatch(response,/一定配对成功|已经怀孕|就是不育|必须升温|必须用药/u);
assert.ok(first.grounding.canonicalUnitIds.includes('species:sp_0021:socialBehavior'));
assert.equal(first.grounding.externalEvidenceIds.length,0);

const original=[{role:'user' as const,content:'迷你鹦鹉鱼不生娃'},{role:'assistant' as const,content:first.answer}];
for(const [reply,expected] of [
 ['没见过',/没见过鱼卵|没有目击鱼卵/u],
 ['见过',/见过鱼卵|鱼卵.*(?:消失|还在)/u],
 ['一起守着洞口',/同一|固定区域|守护/u],
 ['没有明显迹象',/明显繁殖迹象|平稳待在一起/u],
 ['见过鱼苗',/已经见过鱼苗|至少说明曾出现过鱼苗/u],
] as const){
 const second=await ask(reply,original);
 assert.equal(second.answerMode,null,reply);
 assert.equal(second.mentionedSpeciesIds.includes('sp_0021'),true,reply);
 assert.match(second.answer,expected,reply);
 assert.doesNotMatch(second.answer,/你是在问水族缸里的情况吗/u);
}
const fry=await ask('见过鱼苗',original);
assert.match(fry.answer,/已见鱼苗|已经见过鱼苗/u);
assert.match(fry.answer,/重点是鱼苗后续存活|鱼苗的后续存活/u);
assert.doesNotMatch(fry.answer,/从未繁殖|肯定不育/u);
const eggs=await ask('迷你鹦鹉鱼下了蛋但是没有小鱼');
assert.match(eggs.answer,/鱼卵/u);
assert.doesNotMatch(eggs.answer,/还没产卵|没有产卵/u);
const reviewed=await ask('红绿灯鱼怎么繁殖');
assert.equal(reviewed.answerMode,'kb_answer');
console.log('BREEDING_SIGNS_FIRST=PASS observational signs before egg explanations, five short replies incl. reported fry, reviewed Species unchanged');
