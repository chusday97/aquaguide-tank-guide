import assert from 'node:assert/strict';
import fs from 'node:fs';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';

const cases=[
 {id:'B01',question:'迷你鹦鹉鱼为什么不产卵',count:2,first:/记录两条鱼是否共同守洞/u},
 {id:'B02',question:'两条迷你鹦鹉鱼共同守罐但没卵',count:2,first:/不能确认正在准备产卵/u},
 {id:'B03',question:'迷你鹦鹉鱼两条总追来追去不下蛋',count:2,first:/持续追逐/u},
 {id:'B04',question:'迷你鹦鹉鱼下了蛋但是没有小鱼',count:1,first:/鱼卵后来是否变化/u},
 {id:'B05',question:'迷你鹦鹉鱼的鱼苗突然不见了',count:1,first:/既然已经见过鱼苗/u},
 {id:'K01',question:'红绿灯鱼群游需要多少条',count:1,first:/群游数量建议不是混养许可/u},
] as const;
const answers=[];
for(const row of cases){
 const r=await answerAquariumQuestion({question:row.question},{
  runtimeRunner:async q=>{
   const runtime=await runAquariumExternalEvidenceRuntime(q,async()=>[]);
   return {runtime,providerDiagnostics:{
    status:runtime.diagnostics.providerStatus,requiredTier:null,searchModel:null,
    extractionModel:null,discoveredCount:0,trustedCandidateCount:0,
    fetchedSourceCount:0,extractedItemCount:0,sourceFetches:[],errorCode:null,
   }};
  },generator:async()=>{throw Error('offline-only')},
  knowledgeGapRecorder:async()=>undefined,
 });
 const steps=(r.answer.split('下一步：')[1]??'').split('追问：')[0].split('\n')
   .map(x=>x.trim()).filter(x=>x.startsWith('• ')).map(x=>x.slice(2).trim());
 assert.equal(steps.length,row.count,'Stage-dependent step count must stay stable: '+row.id);
 assert.match(steps[0],row.first,row.id+' first step must match the observed stage');
 if(row.id!=='K01'){
  assert.equal(r.answerMode,null,'Breeding is not verified from behavior alone');
  assert.deepEqual(r.grounding.canonicalUnitIds,['species:sp_0021:socialBehavior']);
  assert.match(r.answer,/已审核的仅是领地和护域习性/u,'Clearly scope reviewed species fact');
  assert.match(r.answer,/观察建议，不是已核验的配对、产卵或鱼苗消失原因/u,
   'Do not imply breeding steps are supported by socialBehavior citation');
  assert.doesNotMatch(r.answer,/可能在准备巢位|守洞.*提示可能配对|共同守陶罐可能是繁殖迹象/u);
  assert.doesNotMatch(r.answer,/肯定不育|公母配错了|必定未受精|鱼苗一定被吃/u);
 }else{
  assert.equal(r.answerMode,'kb_answer','K01 is a reviewed species profile, not a reproduction investigation');
  assert.match(r.answer,/群游数量建议不是混养许可/u,'Species facts do not override frozen Compatibility');
  assert.deepEqual(r.grounding.canonicalUnitIds,['species:sp_0431:socialBehavior','species:sp_0431:spaceAndGrowth'],'K01 must not cite sex or reproduction fact for group size');
  assert.ok(r.grounding.canonicalUnitIds.includes('species:sp_0431:socialBehavior'));
  assert.doesNotMatch(r.answer,/因此可以直接混养|保证兼容|确定单养许可/u);
 }
 const sourceIds=r.grounding.canonicalUnitIds;
 assert.ok(sourceIds.length>0,'Preserve real species-fact provenance');
 for(const id of sourceIds){
  const source=canonicalAquariumRetrievalIndex.find(u=>u.id===id);
  assert.ok(source,'Current index must actually contain every cited unit');
  assert.ok(source.metadata.authorityUse==='direct_answer');
 }
 for(const [i,action] of steps.entries()){
  answers.push({
   questionId:row.id,
   question:row.question,
   actionIndex:i+1,
   action,
   reviewedSpeciesFacts:sourceIds,
   provenanceBoundary:row.id==='K01'?'species_behavior_fact_and_compatibility_warning'
     :'reviewed_territoriality_only_not_breeding_or_fry_outcome',
   actionRole:row.id==='K01'?'limits_of_species_fact_not_a_care_prescription'
     :'conditional_keeper_observation_or_safety_triage',
   claimStatus:'not_species_reproduction_proven',
   professionalCareReview:'pending',
  });
 }
}
assert.equal(answers.length,9);
assert.equal(answers.filter(x=>x.actionRole==='conditional_keeper_observation_or_safety_triage').length,8);
assert.equal(answers.filter(x=>x.actionRole==='limits_of_species_fact_not_a_care_prescription').length,1);
const file='evaluation/product/aquarium-qa-species-action9-local.v1.json';
fs.writeFileSync(file,JSON.stringify({
 date:'2026-11-01',status:'source_scope_and_observation_intent_test_only',
 methodology:"Real offline Aqua answer service. Reviewed species facts do not authorize inferred breeding causes or prescribed care actions; professional validation remains pending.",
 rows:answers,
},null,2)+'\n');
console.log('SPECIES_ACTION9_SCOPE_GATE=PASS 8 conditional breeding observations + 1 species fact scope warning; professional validation remains pending');
console.log('REPORT='+file);
