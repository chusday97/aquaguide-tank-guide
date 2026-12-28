/** Regression: a semantic domain classifier PASS is not the same as
 * an actual relevant answer. Read the archived REAL Qwen response.
 */
import {readFileSync}from'node:fs';
const file='evals/aquarium-qa/AQUA_M0_STANDALONE_SEMANTIC_DOMAIN_REAL_20261110.json';
const data=JSON.parse(readFileSync(file,'utf8')) as {
 out:Array<{question:string;semanticScope?:{result?:boolean};
  answer:string;elapsedMs:number;taskPilotRan:boolean}>;
};
const real=data.out.find(x=>x.question.includes('凌晨一点半'));
if(!real||real.semanticScope?.result!==true)
 throw Error('MISSING_REAL_SEMANTIC_RESCUE_EVIDENCE');
const nonDiseaseTopic=/关灯|环境光|过夜/.test(real.question);
const offTopicDiseaseAnswer=/先看呼吸与浮头|还不能确定具体病因|持续浮头/.test(real.answer);
const severeLatency=real.elapsedMs>20000;
const output={scopeResolved:real.semanticScope.result,
 topic:'routine_lighting_question',offTopicDiseaseAnswer,severeLatency,
 reason:'Semantic domain recovery succeeded but a generic disease observation still failed the actual lighting question',
 gate:nonDiseaseTopic&&(offTopicDiseaseAnswer||severeLatency)?'RED':'PRELIMINARY_ONLY'};
console.log('AQUA_SEMANTIC_SCOPE_NOT_ANSWER_QUALITY',JSON.stringify(output));
if(output.gate==='RED')process.exitCode=2;
