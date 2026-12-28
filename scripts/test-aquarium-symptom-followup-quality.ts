import assert from 'node:assert/strict';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumQaExternalEvidenceWithBailian} from '../apps/api/src/aquarium-qa-external-evidence-provider';

const original='孔雀鱼头变大，不活跃';
const ask=(question:string,aquariumSummary:string)=>answerAquariumQuestion({
  question,context:{aquariumSummary,selectedSpeciesIds:[]},
},{
  runtimeRunner:q=>runAquariumQaExternalEvidenceWithBailian(q,{
    fetchImpl:async()=>{throw Error('No remote lookup in user dialogue contract test');},
  }),
  generator:async()=>{throw Error('nonspecific symptom must not prompt freeform clinical diagnosis');},
  knowledgeGapRecorder:async()=>undefined,
});
const first=await ask(original,'还没有当前鱼缸数据，先显示通用养护推荐');
assert.equal(first.answerMode,'safe_guidance');
assert.equal(first.requiresClarification,true);
assert.equal(first.clarification?.id,'swelling_location');
assert.equal(first.answer.match(/追问：/g)?.length,1);
assert.ok((first.answer.split('追问：')[1] ?? '').length < 65,'only one relevant question');
assert.doesNotMatch(first.answer,/细菌感染|确定是.+病/);

const supplemented=await ask(original,
  '还没有当前鱼缸数据；用户补充鱼种：孔雀鱼；鱼缸大小：60L；水温与水质：25℃，氨0 mg/L，亚硝酸盐0 mg/L；症状细节和持续时间：单侧眼睛旁边肿，昨天开始，呼吸正常');
assert.equal(supplemented.answerMode,'safe_guidance');
assert.match(supplemented.answer,/眼周|眼睛旁|眼球|局部眼部/,
  'user-supplied exact swelling location must change the substantive cause/next steps, not just hide a followup');
assert.equal(supplemented.clarification,undefined,'no re-ask of known symptoms, breathing or onset');
assert.equal(supplemented.requiresClarification,false);
assert.doesNotMatch(supplemented.answer,/如果能检测，请核对氨、亚硝酸盐和水温/,
  'a completed three-measurement background must not receive the original generic measurement task');
assert.notEqual(supplemented.answer,first.answer,
  'reasking with background must change the answer, not just the missing slot count');
assert.doesNotMatch(supplemented.answer,/确诊|建议下药|直接加盐/);

const targetOnly=await ask(original,'60L · 目标水温25°C（非实测） · 淡水 · 已有1种生物');
assert.match(targetOnly.answer,/尚不清楚的水质指标/,
  'target/setpoint temperature must not be treated as a completed water test');

const positiveReading=await ask(original,
  '鱼缸大小：60L；水温与水质：25°C，氨1 mg/L，亚硝酸盐0 mg/L；症状细节和持续时间：局部肿，今天开始');
assert.match(positiveReading.answer,/氨.{0,22}(?:非零|检出|异常|核验)/,
  'user-provided nonzero ammonia should affect the actual action priorities');
assert.doesNotMatch(positiveReading.answer,/氨1.+(?:导致|证明|确诊).+病/);
assert.doesNotMatch(positiveReading.answer,/建议.{0,14}(?:加药|用药)|立即加盐/);

const unknown=await ask(original,'鱼缸大小：60L；水温与水质：氨未测，亚硝酸盐不知道，目标25°C');
assert.match(unknown.answer,/尚不清楚的水质指标/,
  'unknown measurement still prompts optional testing, not invented 0');
assert.equal(unknown.clarification?.id,'swelling_location',
  'highest-value symptom detail comes before optional laboratory questionnaire');

console.log('SYMPTOM_FOLLOWUP_QUALITY_PASS=5 contexts, latest user details drive cause/action, target not measurement, no repeated questions');
