import assert from 'node:assert/strict';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
import {getBreedingObservationChoices} from '../src/components/care/care-observation-choices';

type History=Array<{role:'user'|'assistant';content:string}>;
const ask=async(question:string,history:History=[])=>{
 const retrieval:string[]=[];
 const response=await answerAquariumQuestion({question,history},{runtimeRunner:async q=>{
  retrieval.push(q);
  const runtime=await runAquariumExternalEvidenceRuntime(q,async()=>[]);
  return {runtime,providerDiagnostics:{
   status:runtime.diagnostics.providerStatus,requiredTier:runtime.diagnostics.requiredTier,
   searchModel:null,extractionModel:null,discoveredCount:0,trustedCandidateCount:0,
   fetchedSourceCount:0,extractedItemCount:0,sourceFetches:[],errorCode:null,
  }};
 },generator:async()=>{throw new Error('No external model in bounded screenshot regression')},
 knowledgeGapRecorder:async()=>undefined});
 return {response,retrieval};
};
const original='迷你鹦鹉鱼变红不产卵';
const first=await ask(original);
assert.match(first.response.answer,/变红|体色|颜色/u,'must not ignore original red-color observation');
const choices=getBreedingObservationChoices(original);
const unknown=choices.find(x=>x.id==='unknown');assert.ok(unknown);
assert.equal(unknown.labelZh,'暂时没有明显迹象');
assert.match(unknown.question,/变红/u,'quick choice must preserve previously supplied fish-color observation');
const history:History=[{role:'user',content:original},{role:'assistant',content:first.response.answer}];
const next=await ask(unknown.question,history);
assert.equal(next.response.answerMode,null,'real KB path must retain safe preliminary classification');
assert.ok(next.response.grounding.canonicalUnitIds.includes('species:sp_0021:socialBehavior'));
assert.deepEqual(next.response.grounding.externalEvidenceIds,[],'no invented reproduction citations');
assert.ok(next.retrieval.length>=1);
assert.match(next.response.answer,/没有观察到|尚未观察到|未发现|没有明显/u,'acknowledge new observation');
assert.match(next.response.answer,/成体|成年|成熟/u,'new concrete checkpoint missing from initial reply');
assert.match(next.response.answer,/性别|公母/u,'new concrete checkpoint missing from initial reply');
assert.match(next.response.answer,/变红|体色|颜色/u,'color clue must survive the follow-up');
assert.match(next.response.answer,/整体|局部|红斑/u,'give a specific visible next distinction');
assert.doesNotMatch(next.response.answer,/变红(?:一定|就是|说明)已配对|红色代表肯定产卵/u);
assert.match(next.response.answer,/维持|保持/u,'safe action should not require buying equipment');
assert.doesNotMatch(next.response.answer,/如果没见过鱼卵|如果见过鱼卵却没见鱼苗|你目前观察到哪种繁殖迹象/u,'no repeated question after user answered it');
assert.doesNotMatch(next.response.answer,/已经配对|确定不育|必须升温|加药促产|一定是公母不对/u);
const firstCore=first.response.answer.split('追问：')[0];
const secondCore=next.response.answer.split('追问：')[0];
assert.notEqual(secondCore,firstCore,'new turn must materially change answer');
assert.ok(next.response.answer.length<700,'keep user-visible followup concise');
for(const alternate of ['没有明显迹象','暂未观察到明显繁殖迹象']){
 const q='迷你鹦鹉鱼'+alternate+'，不生娃';
 const result=await ask(q,history);
 assert.match(result.response.answer,/成体|成年|成熟/u,alternate);
 assert.doesNotMatch(result.response.answer,/你目前观察到哪种繁殖迹象/u,alternate);
}
console.log('M0_BREEDING_NO_SIGNS_SCREENSHOT=PASS actual choice, current local KB, 2 variants; new checkpoint & no repeated stage question');
