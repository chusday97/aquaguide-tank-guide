import assert from 'node:assert/strict';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {composeRoutineCurrentGuideFirstAnswer,isGuppyFryFoodQuestion} from '../apps/api/src/aquarium-qa-routine-guide-first-answer';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';

const ctx=['summary','immediate:1','immediate:2'].map(part=>{
 const u=canonicalAquariumRetrievalIndex.find(x=>x.id==='care:care_17:'+part);
 assert.ok(u);
 return{id:u.id,content:u.content,authorityUse:u.metadata.authorityUse,executionStatus:u.metadata.executionStatus};
});
const valid=['孔雀鱼产仔后小鱼吃啥','孔雀鱼苗怎么喂','刚出生的孔雀鱼苗吃什么','孔雀鱼母鱼产仔后小鱼吃啥'];
for(const question of valid){
 assert.ok(isGuppyFryFoodQuestion(question),question);
 const draft=composeRoutineCurrentGuideFirstAnswer(question,ctx);
 assert.ok(draft,question);
 assert.equal(draft.guideId,'care_17');
 assert.deepEqual(draft.usedUnitIds,ctx.map(x=>x.id));
 assert.match(draft.conclusion,/细碎.*饲料|丰年虾无节幼体/u);
 assert.ok(draft.nextSteps.length===2 && draft.nextSteps.every(x=>x.length<75),'short user-action steps');
}
for(const question of ['孔雀鱼产仔后母鱼吃什么','孔雀鱼还没生小鱼吃什么','孔雀鱼产仔后小鱼不吃食是什么病','孔雀鱼配对要喂什么','孔雀鱼成鱼吃什么']){
 assert.equal(isGuppyFryFoodQuestion(question),false,question);
 assert.equal(composeRoutineCurrentGuideFirstAnswer(question,ctx),null,question);
}
for(const part of ctx){
 const removed=ctx.filter(x=>x.id!==part.id);
 assert.equal(composeRoutineCurrentGuideFirstAnswer(valid[0],removed),null,'do not cite missing required guide claim '+part.id);
}
assert.equal(composeRoutineCurrentGuideFirstAnswer(valid[0],ctx.map((v,i)=>i===0?{...v,content:'stale'}:v)),null);
assert.equal(composeRoutineCurrentGuideFirstAnswer(valid[0],ctx.map((v,i)=>i===1?{...v,executionStatus:'draft'}:v)),null);
const ask=async(question:string)=>answerAquariumQuestion({question},{
 runtimeRunner:async q=>{
   const runtime=await runAquariumExternalEvidenceRuntime(q,async()=>[]);
   return{runtime,providerDiagnostics:{status:runtime.diagnostics.providerStatus,requiredTier:null,searchModel:null,extractionModel:null,discoveredCount:0,trustedCandidateCount:0,fetchedSourceCount:0,extractedItemCount:0,sourceFetches:[],errorCode:null}};
 },generator:async()=>{throw Error('offline generator')},knowledgeGapRecorder:async()=>undefined,
});
for(const question of valid.slice(0,3)){
 const response=await ask(question);
 assert.equal(response.answerMode,'kb_answer');
 assert.deepEqual(response.grounding.canonicalUnitIds,ctx.map(x=>x.id));
 assert.match(response.answer,/结论：.+(?:细碎|丰年虾无节幼体)/u);
 assert.doesNotMatch(response.answer,/交接器|公鱼更鲜艳|妊娠期|4–6 周/u);
 assert.ok(response.suggestedActions.some(x=>x.type==='open_care'&&x.careGuideId==='care_17'));
}
const mother=await ask('孔雀鱼产仔后母鱼吃什么');
assert.equal(mother.answerMode,null,'postpartum mother guide is not approved');
assert.deepEqual(mother.grounding.canonicalUnitIds,[]);
assert.match(mother.answer,/母孔雀鱼|母鱼/u);
assert.doesNotMatch(mother.answer,/交接器|鱼苗饲料可以喂|直接喂丰年虾无节幼体/u);
const breeding=await ask('迷你鹦鹉鱼的鱼苗突然不见了');
assert.match(breeding.answer,/已见鱼苗/u);
assert.match(breeding.answer,/过滤吸入口|躲藏处/u);
assert.doesNotMatch(breeding.answer,/没生出小鱼不等于不育/u);
console.log('FRY_FOOD_INTENT_GATE=PASS 3 guppy fry answers, mother exclusion, disappeared-fry observation, missing/stale source gates');
