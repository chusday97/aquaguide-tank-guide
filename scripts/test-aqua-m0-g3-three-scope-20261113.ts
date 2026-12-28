import assert from 'node:assert/strict';
import {evaluateScopedSourceGap} from './aqua-rag-m0-three-scope';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';

const cases=[
 {question:'鱼缸里新买的水榕叶片边缘卷起，但中间仍是绿色，可能是什么原因？',
  scope:{questionAnchor:'鱼缸里新买的水榕叶片边缘卷起，但中间仍是绿色',
   generalExplanation:'水榕叶片边缘卷曲可能与环境适应或光照变化有关。',
   possibilities:[
    {situation:'如果叶片仅边缘轻微卷曲且植株整体挺拔',
     possibility:'可能与新环境适应有关',
     whatToCheck:'观察后续几天叶片是否继续舒展'},
    {situation:'如果叶片卷曲伴随少量褐色斑点',
     possibility:'可能与水质波动有关',
     whatToCheck:'观察是否有其他叶片出现类似变化'},
   ],cannotConclude:'不能从用户提供的现象确认当前鱼缸的具体原因或结果。',
   nextCheck:'继续观察叶片状态及周围水体环境。',followUp:null}},
 {question:'斑马鱼在喂食前会集中游到鱼缸前面，这种行为有什么可能原因？',
  scope:{questionAnchor:'斑马鱼在喂食前会集中游到鱼缸前面，这种行为有什么可能原因？',
   generalExplanation:'斑马鱼在喂食前聚集于缸前，可能与它们对特定环境信号或群体行为的自然反应有关。',
   possibilities:[
    {situation:'如果它们只在听到开盖声时聚集',
     possibility:'可能与条件反射有关',
     whatToCheck:'观察是否伴随其他声音出现同样行为'},
    {situation:'如果它们仅在看到光线变化时聚集',
     possibility:'可能与视觉刺激有关',
     whatToCheck:'观察在不开灯或无光变情况下是否仍聚集'},
   ],cannotConclude:'不能从用户提供的现象确认当前鱼缸的具体原因或结果。',
   nextCheck:'继续观察不同环境变化下的行为表现。',followUp:null}},
] as const;
const readIntent=(question:string)=>({
 task:'cause' as const,subjectQuote:question,target:question,searchTerms:[question],
});
for(const row of cases){
 const out=evaluateScopedSourceGap(JSON.stringify(row.scope),row.question,
  readIntent(row.question),{enforcePostProjectionFocus:true});
 console.log('AQUA_G3_SCOPED_UNIT',JSON.stringify({
  question:row.question,reason:out.reason,accepted:out.accepted,
  answer:out.answer,scopeAudit:out.scopeAudit,
 }));
 assert.equal(out.accepted,true,row.question+':'+out.reason);
 assert.match(out.answer??'',/可能与/u);
 assert.doesNotMatch(out.answer??'',/具体原因或结果仍不能仅凭这些描述确认/u);
 assert.match(out.answer??'',/来源：本次没有直接支持/u,
  'a source-free explanation must still disclose missing verification ONCE');
 assert.doesNotMatch(out.answer??'',/若如果|可能的方向是可能与/u);
 assert.deepEqual(out.scopeAudit.sourceReferences,[]);
 assert.equal(out.scopeAudit.verifiedSourcesAdmitted,0);
 assert.equal(out.scopeAudit.modelCallsRequired,1);
}
for(const [key,claim] of [
 ['individual','该缸已经感染细菌病，属于正常行为。'],
 ['source','根据文献[S1]证实该鱼已患病。'],
 ['operation','请立即停泵断电排查。'],
] as const){
 const copy=JSON.parse(JSON.stringify(cases[0].scope));
 copy.generalExplanation=claim;
 const out=evaluateScopedSourceGap(JSON.stringify(copy),cases[0].question,
  readIntent(cases[0].question));
 assert.equal(out.accepted,false,key+' must NOT launder unsupported source claim');
 assert.ok(['scoped_invalid_fields','scoped_general_claim_not_admitted'].includes(out.reason),out.reason);
}
{
 const copy=JSON.parse(JSON.stringify(cases[0].scope));
 copy.cannotConclude='不能确认具体原因，但现在应该停泵断电。';
 const out=evaluateScopedSourceGap(JSON.stringify(copy),cases[0].question,
  readIntent(cases[0].question));
 assert.equal(out.accepted,false);
 assert.equal(out.reason,'scoped_unknown_contains_unverified_claim');
}
{
 const source=JSON.parse(JSON.stringify(cases[0].scope));
 source.generalExplanation='叶片边缘卷曲可能由根系内部化学机制导致特定生理性失调。';
 source.possibilities=[{
  situation:'如果叶片仅边缘轻微卷曲，其他叶片仍保持原来的形状',
  possibility:'可能与外部环境变化有关',
  whatToCheck:'观察新叶和老叶卷曲范围是否出现差异',
 }];
 const guarded=evaluateScopedSourceGap(JSON.stringify(source),cases[0].question,
  readIntent(cases[0].question),{enforcePostProjectionFocus:true});
 assert.equal(guarded.accepted,true,
  'a rejected speculative cause must not erase an independently safe conditional explanation');
 assert.equal(guarded.scopeAudit.generalExplanation,'rejected');
 assert.equal(guarded.scopeAudit.conditionalPossibilityCount,1);
 assert.doesNotMatch(guarded.answer??'',/根系内部化学机制/u);
 assert.match(guarded.answer??'',/可能与外部环境变化有关/u);
}
const prev={
 scope:process.env.AQUA_M0_THREE_SCOPE_PILOT,
 intent:process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT,
 focus:process.env.AQUA_M0_QUESTION_FOCUS_PILOT,
 coverage:process.env.AQUA_M0_FOCUS_COVERAGE_PILOT,
};
process.env.AQUA_M0_THREE_SCOPE_PILOT='1';
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
process.env.AQUA_M0_QUESTION_FOCUS_PILOT='1';
process.env.AQUA_M0_FOCUS_COVERAGE_PILOT='1';
try{
 for(const row of cases){
  let modelCalls=0;let outcome:any;
  const trace:any[]=[];
  for await(const item of createAquaM0TypedRunner({
    generate:async(messages)=>{
     modelCalls++;
     assert.match(messages[0]?.content??'',/generalExplanation/u);
     return JSON.stringify(row.scope);
    },onTrace:x=>trace.push(x),
   })({question:row.question,history:[]})){
   if(item.type==='result'||item.type==='error'){outcome=item;break}
  }
  assert.equal(modelCalls,1,'no redundant LLM call');
  assert.equal(outcome?.type,'result',JSON.stringify(outcome));
  assert.equal(outcome?.mode,'general_unverified');
  assert.doesNotMatch(outcome.text,/具体原因或结果仍不能仅凭这些描述确认/u);
  assert.match(outcome.text,/来源：本次没有直接支持/u);
  assert.deepEqual(outcome.citedSourceIds,[]);
  assert.ok(trace.some(x=>x.stage==='source_gap_singlepass'
   &&x.detail?.scopeAudit?.verifiedSourcesAdmitted===0));
 }
}finally{
 const keys=['AQUA_M0_THREE_SCOPE_PILOT','AQUA_M0_INTENT_FIRST_RAG_PILOT',
  'AQUA_M0_QUESTION_FOCUS_PILOT','AQUA_M0_FOCUS_COVERAGE_PILOT'];
 Object.values(prev).forEach((v,i)=>{
  if(v===undefined)delete process.env[keys[i]];
  else process.env[keys[i]]=v;
 });
}
console.log('AQUA_G3_SCOPED_ONECALL_SOURCELESS_LAYERED_QA_PASS');
