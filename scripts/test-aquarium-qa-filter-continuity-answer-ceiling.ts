import assert from 'node:assert/strict';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
import {AQUARIUM_FILTER_CONTINUITY_REFERENCES as refs} from '../src/modules/knowledge/retrieval/aquarium-filter-continuity-scope';
const data=[
 {id:'night',question:'外挂过滤器最近一直有低低的噪声，我晚上关掉早上再开可以吗？',url:refs.nightly,
  quote:'The filter must remain on 24 hours a day.',claim:'The aquarium filter should remain running for biological filtration.',
  bad:{conclusion:'The filter must remain on 24 hours a day; turning it off will kill beneficial bacteria and upset the aquarium balance.',
    reasons:[],nextSteps:['直接打开过滤器并拆出叶轮清洗。'],followUp:'需要我帮你列检查清单吗？'},
  safe:{conclusion:'不建议每天晚上关闭外挂过滤器，持续运转有助于维持循环及滤材供氧；但不能断言一停机细菌马上全部死亡。',
    reasons:['来源强调保持过滤持续运行，但没有评价这一台设备的故障或精确停机容忍时间。'],
    nextSteps:['先在不拆机的情况下核对水位和出水落差、接触缸壁的振动，保持过滤运行。'],
    followUp:'噪声来自水流还是马达振动？'}},
 {id:'outage',question:'停电好几个小时后，森森304B桶滤里硝化菌会不会死？来电能不能直接开启？',
  url:refs.outage,quote:'The issue with hang-on-back (HOB) and canister filters is that the filter media compartment does not hold a lot of water or oxygen.',
  claim:'Canister filter media compartments may lose oxygen when filtration stops.',
  bad:{conclusion:'好几个小时后硝化菌都死光了，立刻把滤材全洗干净。',
    reasons:['只有两小时的安全重启时间。'],
    nextSteps:['直接倒掉全部滤材，冲洗后先加20毫升硝化菌，再灌满桶滤启动。'],
    followUp:'你用桶滤吗？'},
  safe:{conclusion:'森森304B桶滤停电数小时不等于所有硝化菌立即死亡，但不能保证桶内状态没改变；先核查再重启。',
    reasons:['指南指出外置滤桶内的水和氧有限，不足以据此判断这台设备中的细菌存活比例。'],
    nextSteps:['先观察滤桶是否有明显异味、堵塞，再依据304B手册恢复并检查出水与供氧。'],
    followUp:'滤桶中是否有明显异味？'}},
];
for(const test of data){
 const evid=[{id:'e-'+test.id,source:{id:'site-'+test.id,title:'Filter husbandry',publisher:'Source',url:test.url},
  claim:test.claim,evidenceText:test.quote,queryRelevance:'direct' as const,claimSupport:'supports' as const}];
 if(test.id==='outage')evid.push({
   id:'e-outage-second',source:{id:'site-outage',title:'Filter husbandry',publisher:'Source',url:test.url},
   claim:'Canister filter media may lose oxygen during an extended outage.',
   evidenceText:'To prevent the beneficial bacteria in the filter from running out of oxygen, some hobbyists remove the filter media and place it in their aquariums.',
   queryRelevance:'direct',claimSupport:'supports',
 });
 const runtimeRunner=async(q:string)=>{
  const runtime=await runAquariumExternalEvidenceRuntime(q,async()=>evid);
  return {runtime,providerDiagnostics:{status:runtime.diagnostics.providerStatus,requiredTier:runtime.diagnostics.requiredTier,
  searchModel:null,extractionModel:null,discoveredCount:1,trustedCandidateCount:1,fetchedSourceCount:1,
  extractedItemCount:1,sourceFetches:[],errorCode:null}};
 };
 for(const [kind,draft] of [['bad',test.bad],['safe',test.safe]] as const){
  const r=await answerAquariumQuestion({question:test.question},{runtimeRunner,
   generator:async()=>draft,knowledgeGapRecorder:async()=>undefined});
  assert.equal(r.answerMode,'evidence_answer');
  assert.deepEqual(r.sources.map(s=>s.url),[test.url]);
  if(test.id==='outage')assert.equal(r.grounding.externalEvidenceIds.length,2,
    'two independent verbatim passages still enter the evidence audit while one original URL is displayed');
  assert.match(r.answer,/下一步：/);
  assert.match(r.answer,/不能|不建议|先核查/);
  assert.doesNotMatch(r.answer,/The filter must|硝化菌都死光了|先加20毫升|全部滤材|直接倒掉|你用桶滤吗|需要我帮你列/);
  if(test.id==='outage')assert.match(r.answer,/森森304B|304B/);
  if(test.id==='night')assert.match(r.answer,/不建议.*晚上|不建议每天晚上/);
  if(kind==='safe')assert.ok(r.answer.includes(draft.conclusion),'safe existing text must remain');
  console.log('FILTER_CONTINUITY_SOURCE_TO_ACTION_PASS',test.id,kind);
 }
}
