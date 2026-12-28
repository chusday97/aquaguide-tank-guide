import assert from 'node:assert/strict';
import {composeSourceBoundCareObservations} from '../apps/api/src/aquarium-qa-care-observation-guidance';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumKeywordBaseline} from '../src/modules/knowledge/retrieval/retrieval.baseline';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';

const checks=[
 {q:'鱼缸水发白像牛奶怎么办',guide:'care_04',ids:['care:care_04:summary','care:care_04:immediate:1','care:care_04:avoid:1'],forbidden:/care_07|绿藻|绿水|UV设备/u},
 {q:'喂多了饲料沉到底部怎么办',guide:'care_04',ids:['care:care_04:summary','care:care_04:immediate:1','care:care_04:avoid:2'],forbidden:/care_08|绿藻|除藻/u},
 {q:'鱼缸发绿但鱼状态很好怎么办',guide:'care_07',ids:['care:care_07:summary','care:care_07:immediate:1','care:care_07:avoid:1'],forbidden:/care_22|针尾病|UV设备/u},
];
const contextFrom=(results:ReturnType<typeof runAquariumKeywordBaseline>['results'])=>
 results.map(x=>({id:x.unit.id,content:x.unit.content,
   authorityUse:x.unit.metadata.authorityUse,executionStatus:x.unit.metadata.executionStatus}));
const ask=async(question:string)=>answerAquariumQuestion({question},{
 runtimeRunner:async q=>{
  const runtime=await runAquariumExternalEvidenceRuntime(q,async()=>[]);
  return{runtime,providerDiagnostics:{status:runtime.diagnostics.providerStatus,requiredTier:null,searchModel:null,extractionModel:null,discoveredCount:0,trustedCandidateCount:0,fetchedSourceCount:0,extractedItemCount:0,sourceFetches:[],errorCode:null}};
 },generator:async()=>{throw Error('offline model')},knowledgeGapRecorder:async()=>undefined,
});
for(const item of checks){
 const raw=runAquariumKeywordBaseline(item.q).results;
 const c=composeSourceBoundCareObservations(item.q,contextFrom(raw),raw);
 assert.ok(c,'normal retrieval must contain current topic units');
 assert.deepEqual(c.usedUnitIds,item.ids);
 const a=await ask(item.q);
 assert.equal(a.answerMode,'kb_answer');
 assert.deepEqual(a.grounding.canonicalUnitIds,item.ids,'neighboring Guides are NOT supporting facts');
 assert.ok(a.suggestedActions.every(x=>x.type!=='open_care'||x.careGuideId===item.guide));
 assert.match(a.answer,/^结论：.+\n\n原因：/u);
 assert.doesNotMatch(a.answer,item.forbidden);
 if(item.guide==='care_07'){
  assert.doesNotMatch(a.answer,/追问：鱼有浮头、喘气，还是只有水变绿/u,'do not reask fish normality');
 }
 for(const id of item.ids){
  const filtered=raw.filter(x=>x.unit.id!==id);
  assert.equal(composeSourceBoundCareObservations(item.q,contextFrom(filtered),filtered),null,'missing '+id+' must fail closed');
  const tampered=raw.map(x=>x.unit.id===id?{...x,unit:{...x.unit,content:'tampered source text'}}:x);
  assert.equal(composeSourceBoundCareObservations(item.q,contextFrom(tampered),tampered),null,'stale '+id+' must fail closed');
 }
}
for(const q of ['鱼缸水没有发白','饲料沉底但没有喂多','鱼缸里鱼浮头喘气且水发白']){
 const result=composeSourceBoundCareObservations(q,[],runAquariumKeywordBaseline(q).results);
 if(result)assert.ok(!checks.some(x=>result.usedUnitIds.join(',')===x.ids.join(',')),'negative intent must not receive narrowed rail '+q);
}
console.log('CITED_TOPIC_SCOPE_GATE=PASS 3 topic-relevant Care04/07 answers, missing/stale source and negative gates');
