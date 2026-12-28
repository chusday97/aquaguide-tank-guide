import assert from 'node:assert/strict';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
const noSource=async(q:string)=>{
  const runtime=await runAquariumExternalEvidenceRuntime(q,async()=>[]);
  return {runtime,providerDiagnostics:{
    status:runtime.diagnostics.providerStatus,requiredTier:runtime.diagnostics.requiredTier,
    searchModel:null,extractionModel:null,discoveredCount:0,trustedCandidateCount:0,
    fetchedSourceCount:0,extractedItemCount:0,sourceFetches:[],errorCode:null}};
};
const observed=[
 {id:'heater_30_32',question:'20升鱼缸加热器设25度，实测水温却30到32度，房间很热，是加热棒有问题还是环境温度高？',
  must:/30.{0,3}32|30到32/u,must2:/独立温度计|温度计/u,
  no:/你测到的实际水温是多少|实际水温是多少|水温还不知道/u},
 {id:'worm_flashing',question:'水里突然出现一两毫米、螺旋状游的小白虫，鱼昨天还有蹭身的动作，会不会有害？',
  must:/蹭身|擦身/u,must2:/观察|检查/u,
  no:/鱼昨天没有异常|只需看虫形|一定是寄生虫|必须全缸下药/u},
 {id:'heater_no_measurement',question:'加热棒设了25度但水感觉越来越热，水温计坏了，需要怎么办？',
  must:/温度计|复核|测温/u,must2:/加热器|加热棒/u,
  no:/实测.*30.{0,3}32/u},
 {id:'cory_surface_no_source',question:'一条鼠鱼经常待在水面附近，已经有气泵和海绵过滤，氨亚硝酸盐测的是零，还需要排查什么？',
  must:/经常待在水面附近/u,must2:/气泵.{0,100}海绵过滤.{0,160}氨.{0,20}亚硝酸盐/u,
  no:/鼠鱼上下游动|有没有气泵|氨亚硝酸盐测了吗|一定是缺氧|立即大换水/u},
];
for(const c of observed) {
 const answer=await answerAquariumQuestion({question:c.question},{
  runtimeRunner:noSource,knowledgeGapRecorder:async()=>undefined,
  generator:async()=>{throw Error('offline only')},
 });
 if(c.id!=='heater_no_measurement'){
   assert.equal(answer.answerMode,null,'no false source '+c.id);
   assert.deepEqual(answer.sources,[],'no fabricated citations '+c.id);
 } else assert.ok(answer.answerMode===null||answer.answerMode==='kb_answer','a reviewed current Guide may legitimately answer missing thermometer');
 assert.match(answer.answer,c.must,c.id);
 assert.match(answer.answer,c.must2,c.id);
 assert.doesNotMatch(answer.answer,c.no,c.id);
 assert.match(answer.answer,/下一步：/u,c.id);
 console.log('UNSEEN_KEEPER_CONTEXT',c.id,'PASS');
}
const q='一条鼠鱼经常待在水面附近，已经有气泵和海绵过滤，氨亚硝酸盐测的是零，还需要排查什么？';
const source=[{id:'cory-research-1',source:{
 id:'pmc-cory',title:'Corydoras respiratory adaptation',publisher:'PubMed Central',
 url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC7673363'},
 claim:'Hypoxia may increase Corydoras air-breathing frequency.',
 evidenceText:'The frequency of air breathing increases as the oxygen content of the water decreases.',
 queryRelevance:'direct' as const,claimSupport:'supports' as const}];
const runner=async(question:string)=>{
 const runtime=await runAquariumExternalEvidenceRuntime(question,async()=>source);
 return {runtime,providerDiagnostics:{
  status:runtime.diagnostics.providerStatus,requiredTier:runtime.diagnostics.requiredTier,
  searchModel:null,extractionModel:null,discoveredCount:1,trustedCandidateCount:1,
  fetchedSourceCount:1,extractedItemCount:1,sourceFetches:[],errorCode:null}};
};
for(const [id,draft] of [
 ['unsafe',{conclusion:'它是低氧信号，先按缺氧处理。',
 reasons:['鼠鱼上浮代表这条鱼正缺氧。'],
 nextSteps:['立即增加水面扰动并加大气泵；水温与氨亚硝酸盐暂时不用确认。'],
 followUp:'需要我帮你判断单条与多条区别吗？'}],
 ['safe',{conclusion:'一条鼠鱼经常在水面附近，可能有多种原因；不能仅凭这一现象确定缺氧或健康。',
 reasons:['资料只说明缺氧可改变空气呼吸频率，并未验证眼前这条鱼的状态。'],
 nextSteps:['先观察它是否频繁快速吞气、是否持续不回到底层；你已经配有气泵和海绵过滤，氨及亚硝酸盐也测为零，下一步核对现有设备出气和水面扰动是否正常。'],
 followUp:'它是在水面连续停留，还是吸一口就返回底层？'}],
] as const){
 const r=await answerAquariumQuestion({question:q},{
  runtimeRunner:runner,generator:async()=>({...draft,reasons:[...draft.reasons],nextSteps:[...draft.nextSteps]}),knowledgeGapRecorder:async()=>undefined});
 assert.equal(r.answerMode,'evidence_answer',id);
 assert.equal(r.grounding.externalEvidenceIds.length,1,id);
 assert.match(r.answer,/不能仅凭|无法仅凭|不能确定/u,id);
 assert.match(r.answer,/气泵|海绵过滤/u,id);
 assert.match(r.answer,/氨|亚硝酸盐/u,id);
 assert.match(r.answer,/单条|一条|这条/u,id);
 assert.doesNotMatch(r.answer,/先按缺氧处理|这条鱼正缺氧|立即增加水面扰动|需要我帮你判断|不用确认/u,id);
 assert.match(r.answer,/下一步：/u,id);
 if(id==='safe')assert.ok(r.answer.includes(draft.conclusion),'do not overwrite a good draft');
 console.log('CORY_SOURCE_INDIVIDUAL_SCOPE',id,'PASS');
}
