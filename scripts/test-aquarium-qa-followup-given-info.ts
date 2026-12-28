import assert from 'node:assert/strict';
import { answerAquariumQuestion } from '../apps/api/src/aquarium-qa-answer-service';
import { runAquariumQaExternalEvidenceWithBailian } from '../apps/api/src/aquarium-qa-external-evidence-provider';

const noFetch = (query:string) => runAquariumQaExternalEvidenceWithBailian(query, {
  fetchImpl: async()=>{throw new Error('Canonical Care answer must not call web provider');},
});
const ask = (question:string, context?:{aquariumSummary?:string;selectedSpeciesIds?:string[]}, followUp?:string) =>
 answerAquariumQuestion({question,context}, {
  runtimeRunner:noFetch,knowledgeGapRecorder:async()=>undefined,
  generator:async()=>({conclusion:'请先按安全步骤处理。',reasons:[],nextSteps:[], ...(followUp?{followUp}:{})}),
 });
const blank = '新鱼一直追着啄老鱼，已经掉鳞了，怎么隔开？';
const blankAnswer=await ask(blank);
assert.match(blankAnswer.answer,/追问：.*双方鱼种和鱼缸尺寸/);
assert.match(blankAnswer.answer,/下一步：.*先安全隔开/s);

const fullSpecies=await ask(blank,{aquariumSummary:'目前的60L鱼缸已有6条红绿灯和2条神仙鱼',selectedSpeciesIds:['sp_0431','sp_0446']});
assert.doesNotMatch(fullSpecies.answer,/追问：.*双方鱼种和鱼缸尺寸/,
  'both known from user context: no double request');
assert.match(fullSpecies.answer,/下一步：.*先安全隔开/s);

const explicitNamedQuestion=await ask('我的60L缸有神仙鱼和红绿灯，新来的神仙鱼一直追着啄红绿灯，掉鳞了，怎么隔开？');
assert.doesNotMatch(explicitNamedQuestion.answer,/追问：.*(?:双方鱼种|鱼缸尺寸)/,
  'natural-language named fish and tank volume must count even without selected IDs');
const bodyLengthNotTank=await ask(blank,{aquariumSummary:'神仙鱼成体15厘米，红绿灯3厘米',selectedSpeciesIds:['sp_0431','sp_0446']});
assert.match(bodyLengthNotTank.answer,/追问：.*鱼缸尺寸/,
  'fish body length is not the aquarium size');
const partialSpecies=await ask(blank,{aquariumSummary:'已有红绿灯和神仙鱼',selectedSpeciesIds:['sp_0431','sp_0446']});
assert.match(partialSpecies.answer,/追问：.*(?:缸体大小|鱼缸尺寸)/);
assert.doesNotMatch(partialSpecies.answer,/追问：.*双方鱼种/);

const tankOnly=await ask(blank,{aquariumSummary:'鱼缸60L'});
assert.match(tankOnly.answer,/追问：.*双方鱼种/);
assert.doesNotMatch(tankOnly.answer,/追问：.*鱼缸尺寸/);

const gasping='缸水变白，鱼都挤在水面喘';
const completeWater=await ask(gasping,{aquariumSummary:'水温25°C，氨0 mg/L、亚硝酸盐0 mg/L'});
assert.doesNotMatch(completeWater.answer,/追问：.*(?:氨、亚硝酸盐和水温|氨|亚硝酸盐|水温)/,
  'water measurements already supplied in user context');
assert.match(completeWater.answer,/下一步：.*先检查鱼的呼吸/s);

const partialWater=await ask(gasping,{aquariumSummary:'水温25°C'});
assert.match(partialWater.answer,/追问：.*氨/);
assert.match(partialWater.answer,/追问：.*亚硝酸盐/);
assert.doesNotMatch(partialWater.answer,/追问：.*水温/);
assert.match(partialWater.answer,/先检查供氧/);

const questionWater=await ask('水温25°C，氨和亚硝酸盐都测到0，缸水变白鱼又在水面喘，该怎么处理？');
assert.doesNotMatch(questionWater.answer,/追问：.*(?:氨|亚硝酸盐|水温)/,
  'explicit values in user question must also count');

// Even model-provided followups must not ask for measurements already supplied.
const modelRepeats=await ask(gasping,{aquariumSummary:'水温25°C，氨0 mg/L、亚硝酸盐0 mg/L'},
 '请补充氨、亚硝酸盐和水温。');
assert.doesNotMatch(modelRepeats.answer,/追问：.*氨/);
assert.match(modelRepeats.answer,/下一步：.*先检查鱼的呼吸/s);

const unmeasuredWater=await ask(gasping,{aquariumSummary:'氨未测，亚硝酸盐不清楚，水温不知道'});
assert.match(unmeasuredWater.answer,/追问：.*氨、亚硝酸盐和水温/,
  'unmeasured/unknown quantities must NOT be marked as supplied');
const noMetrics=await ask(gasping);
assert.match(noMetrics.answer,/追问：.*氨/);
assert.match(noMetrics.answer,/没有测试工具也请先检查供氧/);

const compatibility=await ask('60L缸里神仙鱼和红绿灯能不能混养？',
 {aquariumSummary:'60L有红绿灯和神仙鱼',selectedSpeciesIds:['sp_0431','sp_0446']});
assert.equal(compatibility.suggestedActions[0]?.type,'open_compatibility');
assert.deepEqual(compatibility.grounding.canonicalUnitIds,[]);
assert.doesNotMatch(compatibility.answer,/结论：(?:可以混养|不建议混养|条件混养)/);

console.log('QA_FOLLOWUP_GIVEN_INFO=PASS full/partial fish and water context, model redundant followup and deterministic compatibility');
