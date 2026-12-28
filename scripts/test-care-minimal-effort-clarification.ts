import assert from 'node:assert/strict';
import { answerAquariumQuestion } from '../apps/api/src/aquarium-qa-answer-service';

const ask=(question:string,context='')=>answerAquariumQuestion({question,context:{aquariumSummary:context,selectedSpeciesIds:[]}});
const first=await ask('孔雀鱼头变大，不活跃');
assert.equal(first.answerMode,'safe_guidance');
assert.match(first.answer,/先做|下一步：/);
assert.equal(first.clarification?.id,'swelling_location','ask the highest information-gain question first');
assert.ok(first.clarification.options.length>=3);
assert.ok(first.clarification.options.some(o=>o.label==='不清楚'));
assert.equal(first.answer.match(/追问：/g)?.length,1);
assert.ok((first.answer.split('追问：')[1]||'').length<70,'do not ask 5-6 questions at once');

const eye=await ask('孔雀鱼头变大，不活跃','症状位置：眼睛旁边肿');
assert.notEqual(eye.clarification?.id,'swelling_location');
assert.equal(eye.clarification?.id,'breathing');
assert.match(eye.answer,/眼周|眼睛附近/);
const breath=await ask('孔雀鱼头变大，不活跃','症状位置：眼睛旁边肿；呼吸情况：呼吸急促');
assert.match(breath.answer,/供氧|增氧|气泵/);
assert.equal(breath.clarification?.id,'onset');
const unknown=await ask('孔雀鱼头变大，不活跃','症状位置：不清楚');
assert.notEqual(unknown.clarification?.id,'swelling_location','unknown response must advance, not loop');

const complete=await ask('孔雀鱼头变大，不活跃','症状位置：眼睛旁边肿；呼吸情况：呼吸正常；持续时间：昨天开始');
assert.equal(complete.clarification,undefined);
assert.equal(complete.requiresClarification,false);
assert.doesNotMatch(complete.answer,/追问：/);
assert.match(complete.answer,/眼周|眼睛附近/);

const originalSpecific=await ask('孔雀鱼眼睛旁边肿，呼吸正常，昨天开始不活跃');
assert.notEqual(originalSpecific.clarification?.id,'swelling_location');
assert.notEqual(originalSpecific.clarification?.id,'breathing');
assert.notEqual(originalSpecific.clarification?.id,'onset');
console.log('MINIMUM_INPUT_TRIAGE=PASS no data needed + one quick question at a time + meaningful next advice + no redundant loops');
