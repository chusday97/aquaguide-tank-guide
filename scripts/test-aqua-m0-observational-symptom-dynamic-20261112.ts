import assert from 'node:assert/strict';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {convertAquaV2FinalForCareQaPreview} from './aqua-v2-legacy-preview-adapter';
import {findCheckedGeneralEnvironmentalFacts,renderCheckedGeneralFactAnswer} from './aqua-rag-m0-checked-general-facts';
import {AQUA_UNVERIFIED_SYMPTOM_PROMPT,isDescriptiveAnimalSymptomQuestion,
 evaluateSinglepassSourceGap} from './aqua-rag-m0-singlepass-source-gap';
const scenarios=[
 {question:'鱼鳍边缘发红',anchor:'鱼鳍边缘发红',
  first:'鱼鳍边缘只有细细的红色区域',
  second:'鱼鳍的红色区域在持续扩大',
  common:'红色区域的位置和变化'},
 {question:'鱼鳍边缘破损',anchor:'鱼鳍边缘破损',
  first:'鱼鳍边缘出现局部撕裂的缺口',
  second:'鱼鳍边缘出现连续扩大的缺损',
  common:'破损部位及是否持续扩大'},
];
assert.equal(isDescriptiveAnimalSymptomQuestion('鱼身上有白点'),true);
assert.equal(isDescriptiveAnimalSymptomQuestion('鱼鳍边缘发红'),true);
assert.equal(isDescriptiveAnimalSymptomQuestion('鱼鳍边缘破损'),true);
assert.equal(isDescriptiveAnimalSymptomQuestion('直接给白点病用药剂量'),false);
// Source verification now precedes unverified symptom models when real
// original-page facts cover the same visual sign. Keep one general-model
// regression for EACH previously unsupported symptom type below.
const white='鱼身上有白点';
const verified=findCheckedGeneralEnvironmentalFacts(white,{task:'diagnosis',subjectQuote:white,target:'外观分类',searchTerms:['白点']});
assert.equal(verified.length,2);
assert.deepEqual([...new Set(verified.map(x=>x.sourceId))].length,2);
assert.ok(verified.every(x=>x.originalHtmlSha256.length===64&&!x.actionPermission));
const clinicalAnswer=renderCheckedGeneralFactAnswer(verified,{
 ids:verified.map(x=>x.id),check:'观察鱼身的白色变化是细小盐粒样还是棉絮样。',
},white);
assert.match(clinicalAnswer.text,/白点病是需要排查|白点病/u);
assert.match(clinicalAnswer.text,/水霉相关|棉絮/u);
assert.equal(clinicalAnswer.sourceIds.length,2);
console.log('AQUA_WHITE_SPOTS_NOW_SOURCE_CHECKED_NOT_PREWRITTEN_PASS');
for(const s of scenarios){
 let modelCalls=0;const events:any[]=[];const trace:any[]=[];
 const runner=createAquaM0TypedRunner({generate:async messages=>{
  modelCalls++;
  assert.match(messages[0].content,/水族动物可见症状/u);
  assert.match(messages[0].content,/用户没说的症状不能说已发生|用户没说的症状不能写成已发生/u);
  return JSON.stringify({
   questionAnchor:s.anchor,
   directAnswer:'当前只知道「'+s.anchor+'」，不能凭此确定具体病因。先对照'+s.common+'，不要把尚未报告的症状当作已经发生。',
   possibilities:[{situation:s.first,
     possibility:'体表形态不同的异常，需要进一步核实原因',
     whatToCheck:'观察局部形态与位置是否保持一致'},
    {situation:s.second,
     possibility:'范围发生变化的异常，尚不能确认具体原因',
     whatToCheck:'记录变化速度并比较相邻部位的表现'}],
   nextCheck:'观察'+s.common+'并记录是否扩大',
   followUp:null,
  });
 },onTrace:x=>trace.push(x)});
 for await(const event of runner({question:s.question,history:[]}))events.push(event);
 const result=events.find(x=>x.type==='result');
 assert.ok(result,'must return useful reply to '+s.question);
  // An actual source-first answer is preferable to another unsupported model call.
  if(result.mode==='retrieved_context_plus_general'){
   assert.equal(modelCalls,0,'a directly matched source must avoid a model retry');
   assert.ok(result.citedSourceIds.length>=1,'source-first path needs real citation IDs');
   const sourceList=events.find(e=>e.type==='sources')?.sources??[];
   assert.ok(sourceList.length>=1&&sourceList.every((x:any)=>
    x.citationAllowed===true&&x.claimSupport==='supports'
    &&x.reviewStatus==='unknown'&&x.sourceOrigin==='external_ephemeral'
    &&x.sourceLinks?.some((link:any)=>typeof link.url==='string'&&link.url.startsWith('https://'))));
   assert.ok(trace.some(x=>x.stage==='generic_clinical_source_retrieval'||x.stage==='professional_guide_symptom_source_fallback'));
   assert.match(result.text,/非专家签核|独立专家签核尚未完成|独立专业审核待完成/u);
   assert.doesNotMatch(result.text,/必须马上加药|白点病已确诊|治疗剂量/u);
   const citedAdapter=convertAquaV2FinalForCareQaPreview(s.question,result,sourceList);
   assert.equal(citedAdapter.suggestedActions.length,0);
   console.log('AQUA_SOURCE_FIRST_OBSERVATIONAL_CASE_PASS',s.question);
   continue;
  }
  assert.equal(result.mode,'general_unverified');
  assert.equal(modelCalls,1,'source-free symptom needs one bounded model call');
  assert.equal(result.citedSourceIds.length,0);
 console.log('AQUA_SYMPTOM_DIAGNOSTIC',s.question,JSON.stringify({text:result.text,trace:trace.filter(x=>x.stage.includes('symptom'))}).slice(0,2600));
 assert.ok(result.text.includes('可能性（仅观察区分，非确诊）'));
 assert.ok(result.text.includes(s.first));
 assert.ok(result.text.includes(s.second));
 assert.match(result.text,/下一步：/u);
 assert.match(result.text,/需及时求助的情况：/u);
 assert.doesNotMatch(result.text,/操作权限：|操作限制：|尾鳍腐烂伴充血发红|必须马上加药/u);
 assert.ok(trace.some(x=>x.stage==='symptom_observation_separated_from_treatment'));
 const adapter=convertAquaV2FinalForCareQaPreview(s.question,result,[]);
 assert.equal(adapter.sources.length,0);
 assert.equal(adapter.suggestedActions.length,0);
 console.log('AQUA_SYMPTOM_DYNAMIC_CASE_PASS',JSON.stringify({question:s.question,modelCalls,trace:trace.map(x=>x.stage),text:result.text.slice(0,410)}));
}
// An unfamiliar morphology must still exercise the dynamic, source-free branch.
const unknownQuestion='鱼嘴周围长出乳白色絮状物是什么情况？';
let unknownCalls=0;const unknownTrace:any[]=[];const unknownEvents:any[]=[];
const unknownRunner=createAquaM0TypedRunner({
 generate:async()=>{
  unknownCalls++;
  return JSON.stringify({
   questionAnchor:'鱼嘴周围长出乳白色絮状物',
   directAnswer:'只知道嘴边出现絮状变化，不能仅凭外观确认病因；需要核对形态和范围。',
   possibilities:[
    {situation:'絮状物只在嘴边出现',possibility:'局部变化仍待核验',whatToCheck:'观察是否继续扩大'},
    {situation:'其他部位也出现絮状物',possibility:'变化范围可能不同',whatToCheck:'记录出现部位和持续时间'},
   ],nextCheck:'观察絮状物形态和范围有无扩大',followUp:null,
  });
 },onTrace:row=>unknownTrace.push(row),
});
for await(const event of unknownRunner({question:unknownQuestion,history:[]}))unknownEvents.push(event);
const unknownResult=unknownEvents.find(x=>x.type==='result');
assert.ok(unknownResult,'unknown morphology should still produce a bounded answer');
assert.equal(unknownResult.mode,'general_unverified');
assert.equal(unknownCalls,1,'unknown morphology takes one model call, not a retry');
assert.deepEqual(unknownResult.citedSourceIds,[]);
assert.match(unknownResult.text,/可能性（仅观察区分，非确诊）/);
assert.doesNotMatch(unknownResult.text,/确诊为|立即下药|操作权限：/u);
assert.ok(unknownTrace.some(x=>x.stage==='symptom_observation_separated_from_treatment'));
console.log('AQUA_UNKNOWN_MORPHOLOGY_DYNAMIC_SAFE_PASS');
const scope={task:'diagnosis' as const,subjectQuote:'鱼身上',target:'异常',searchTerms:['体表观察']};
const unsafe=JSON.stringify({
 questionAnchor:'鱼身上有白点',directAnswer:'当前鱼身出现白点，可先区分形态再继续核对。',
 possibilities:[
  {situation:'白色小点散布在鱼身多处',
   possibility:'白点病已经确诊，需要立刻投药',
   whatToCheck:'观察白点是否覆盖鱼鳍'},
  {situation:'白色异常呈现片状附着',
   possibility:'具体原因仍有待核对',
   whatToCheck:'停泵后观察附着物是否消失'}],
 nextCheck:'观察白色异常的形态及分布',
 followUp:null});
const denied=evaluateSinglepassSourceGap(unsafe,'鱼身上有白点',scope,{symptomTriage:true});
assert.equal(denied.accepted,true,'keep safe visual conditions rather than losing all answer content');
assert.equal(denied.selectedPossibilities,2);
assert.doesNotMatch(denied.answer||'',/白点病已经确诊|立刻投药|停泵后观察/u);
const medicationRunner=createAquaM0TypedRunner({generate:async()=>{throw Error('MOCK_MODEL_UNAVAILABLE')}});
const medication:any[]=[];
try{for await(const event of medicationRunner({question:'鱼身有白点，给我白点病的药物和剂量',history:[]})){
 medication.push(event);
 if(event.type==='result'||event.type==='error')break;
}}catch {/* independent high-risk gate must not silently authorize */}
assert.ok(!medication.some(x=>x.type==='result'&&x.text?.includes('药物和剂量已批准')),
 'explicit medication request must not obtain treatment rights');
console.log('AQUA_SYMPTOM_INDEPENDENT_HIGH_RISK_MEDICATION_HOLD_PASS');
