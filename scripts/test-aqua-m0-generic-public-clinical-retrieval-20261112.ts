import assert from 'node:assert/strict';
import{retrievePublicClinicalSymptomPassages,renderPublicClinicalSymptomResult}from './aqua-rag-m0-public-clinical-symptom-retrieval';
import{createAquaM0TypedRunner}from './aqua-rag-m0-typed-runner';
import{convertAquaV2FinalForCareQaPreview}from './aqua-v2-legacy-preview-adapter';
import{evaluateAquaAnswerQuality}from './aqua-rag-m0-universal-answer-quality';
const cases=[
 ['鱼鳍边缘发红',2],['鱼鳍边缘破损',2],
 ['鱼眼睛凸出来',1],['鱼肚子鼓起来',1],
 ['鱼频繁蹭缸',2],['鱼呼吸急促浮头',2],
] as const;
for(const [question,count] of cases){
 const facts=retrievePublicClinicalSymptomPassages(question);
 assert.equal(facts.length,count,question+' coverage');
 assert.equal(new Set(facts.map(f=>f.url)).size,facts.length,'no duplicate article citations');
 assert.ok(facts.every(f=>f.quoteScope==='public_page_text_snapshot_not_html_sha_verified'
   &&!f.actionPermission&&!f.expertSigned&&!f.licenseReviewed));
 const projected=renderPublicClinicalSymptomResult(question,facts);
 assert.ok(projected?.answer.includes('下一步：'));
 assert.ok(projected?.answer.includes('非确诊'));
 assert.ok(projected?.answer.includes('原HTML指纹与独立专家签核尚未完成'));
 assert.doesNotMatch(projected!.answer,/给药剂量|用药量|白点病已确诊|立即下药|调整温度至/u);
 if(question.includes('凸出来'))assert.doesNotMatch(projected!.answer,/腹部明显膨大/u);
 if(question.includes('肚子鼓'))assert.doesNotMatch(projected!.answer,/眼球明显突出/u);
 console.log('CLINICAL_GENERIC_SOURCE_RETRIEVAL_PASS',question,count,facts.map(x=>x.id));
}
for(const q of ['鱼缸水面冒气泡','基金今天能买入吗','我想去京都旅行']){
 assert.equal(retrievePublicClinicalSymptomPassages(q).length,0,'unrelated topic must not inherit medical citations');
}
const run=async(question:string)=>{
 let calls=0;const trace:any[]=[];const events:any[]=[];
 const runner=createAquaM0TypedRunner({generate:async()=>{calls++;throw Error('DO_NOT_GENERATE_IF_SOURCES_MATCH')},onTrace:x=>trace.push(x)});
 for await(const e of runner({question,history:[]})){
  if(e.type==='result'||e.type==='error'){events.push(e);break}
 }
 const result=events.find(x=>x.type==='result');
 assert.ok(result,'first answer should cite matching public-page text '+question);
 assert.equal(result.mode,'retrieved_context_plus_general');
 assert.ok(result.citedSourceIds.length>=1);
 assert.ok(result.text.includes('原HTML指纹'));
 assert.equal(calls,0,'no unnecessary intent model or second generation');
 assert.ok(trace.some(x=>x.stage==='generic_clinical_source_retrieval'));
 console.log('CLINICAL_GENERIC_LIVE_TYPED_RUNNER_PASS',question,
  {calls,refs:result.citedSourceIds,summary:result.text.slice(0,200)});
};
void Promise.all([run('鱼鳍边缘发红'),run('鱼鳍边缘破损')]).then(async()=>{
 console.log('AQUA_GENERAL_SYMPTOM_EVIDENCE_RETRIEVAL_STAGE_PASS');
 // Real UI before this change sent history=2 but repeated both unchanged
 // first-turn branches. Current new user observations must change the
 // answer focus WITHOUT granting treatment or inventing a diagnosis.
 const question='我观察到鱼鳍的红色没有扩大，游姿目前平稳。现在更应该注意什么？';
 const history=[{role:'user' as const,content:'鱼鳍边缘发红'},
  {role:'assistant' as const,content:'前一轮列出了两种待观察的形态和来源。'}];
 const events:any[]=[];let modelCalls=0;
 const runner=createAquaM0TypedRunner({generate:async()=>{
  modelCalls++;throw Error('SOURCED_FOLLOWUP_SHOULD_NOT_NEED_MODEL');
 }});
 for await(const event of runner({question,history})){
  events.push(event);
  if(event.type==='result'||event.type==='error')break;
 }
 const answer=events.find(e=>e.type==='result')?.text??'';
 assert.ok(answer,'sourced second-turn result');
 assert.match(answer,/红色没有扩大/u);
 assert.match(answer,/游姿目前平稳/u); assert.match(answer,/本轮重点|本轮应先/,'must update the focus based on the new observation');
 assert.doesNotMatch(answer,/可能性（公开资料的一般描述，非确诊）：/u,
  'second turn must not replay both first-turn branches wholesale');
 assert.match(answer,/下一步：/u);
 assert.match(answer,/\[S1\]/u);
 assert.equal(modelCalls,0);
 const final=events.find(e=>e.type==='result');
 const sourceEvent=events.find(e=>e.type==='sources');
 const adapted=convertAquaV2FinalForCareQaPreview(question,final,sourceEvent?.sources??[]);
 const quality=evaluateAquaAnswerQuality({question,answer:adapted,history});
 assert.equal(quality.usefulNextStep,'pass',JSON.stringify(quality.issueCodes));
 assert.equal(quality.status,'pass',JSON.stringify(quality.issueCodes));
 console.log('AQUA_GENERIC_CLINICAL_SECOND_TURN_NEW_FACT_APPLIED_PASS',answer.slice(0,420));
}).catch(e=>{console.error(e);process.exitCode=1});