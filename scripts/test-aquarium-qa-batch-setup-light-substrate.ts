import assert from 'node:assert/strict';
import {runAquariumKeywordBaseline} from '../src/modules/knowledge/retrieval/retrieval.baseline';
import {careGuideVersionManifest} from '../src/data/careGuideVersionManifest.generated';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumExternalEvidenceRuntime as evidence} from '../src/modules/knowledge/retrieval/external-evidence.runtime';

const ask=async(question:string)=>answerAquariumQuestion({question},{
 runtimeRunner:async q=>{const runtime=await evidence(q,async()=>[]);return{runtime,providerDiagnostics:{
 status:runtime.diagnostics.providerStatus,requiredTier:runtime.diagnostics.requiredTier,
 searchModel:null,extractionModel:null,discoveredCount:0,trustedCandidateCount:0,
 fetchedSourceCount:0,extractedItemCount:0,sourceFetches:[],errorCode:null,
 }};},generator:async()=>{throw Error('offline source audit')},knowledgeGapRecorder:async()=>undefined,
});
const known=[
 {q:'新缸只有过滤器能养鱼吗',id:'care_03',required:['summary','immediate:1','avoid:1'],focus:/新缸|生物过滤|硝化/,action:/氨|亚硝酸盐|除氯/},
 {q:'鱼缸底砂太脏要翻缸吗',id:'care_21',required:['summary','immediate:2'],focus:/底砂|底床|翻缸/,action:/吸|污物|残饵/},
 {q:'鱼缸一天开灯几个小时',id:'care_08',required:['summary','immediate:3'],focus:/开灯|光照|时长/,action:/记录|直射|水草/},
] as const;
for(const c of known){
 const b=runAquariumKeywordBaseline(c.q);
 assert.equal(b.route.domainDecision,'aquarium');
 assert.equal(b.canonicalHit,true,c.q+' must find deposited Guide');
 for(const part of c.required){
   const u=b.results.find(r=>r.unit.id==='care:'+c.id+':'+part);
   assert.ok(u&&u.score>=8,c.q+' '+part);
   assert.equal(u.unit.metadata.careGuideTextSha256,careGuideVersionManifest[c.id].textSha256);
   assert.equal(u.unit.metadata.authorityUse,'direct_answer');
   if(part.startsWith('immediate:'))assert.equal(u.unit.metadata.executionStatus,'executable');
 }
 const a=await ask(c.q);
 assert.equal(a.answerMode,'kb_answer',c.q);
 assert.ok(c.required.every(part=>a.grounding.canonicalUnitIds.includes('care:'+c.id+':'+part)),c.q);
 assert.match(a.answer,c.focus,c.q);
 assert.match(a.answer,/下一步：/u,c.q);
 assert.match(a.answer,c.action,c.q);
 assert.ok(a.suggestedActions.some(x=>x.type==='open_care'&&x.careGuideId===c.id),c.q);
 assert.doesNotMatch(a.answer,/请按当前养护指南的步骤|只要装了过滤器就能放鱼|固定三天开缸|一定要全缸翻砂|不看鱼种每天固定开灯六小时|全缸完全密封遮光/u);
 console.log('QA_BATCH_DECISION_PASS',c.q,a.answer.length);
}
for(const q of ['洗衣机底部有污物要翻缸吗','办公室有个过滤器可以养鱼吗','鱼缸水温突然升高了，鱼正浮头喘气']){
 const a=await ask(q);
 if(q.startsWith('洗衣机'))assert.equal(a.answerMode,'out_of_scope');
 if(q.includes('浮头'))assert.equal(a.risk,'high');
}
console.log('QA_BATCH_DECISION_TOTAL_PASS three positive and three controls');
