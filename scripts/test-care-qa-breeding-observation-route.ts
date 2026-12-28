import assert from 'node:assert/strict';
import {getBreedingObservationChoices} from '../src/components/care/care-observation-choices';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumQaExternalEvidenceWithBailian} from '../apps/api/src/aquarium-qa-external-evidence-provider';
const query='迷你鹦鹉鱼为什么不产卵';
const choices=getBreedingObservationChoices(query);
assert.deepEqual(choices.map(x=>x.id),['nest','chasing','eggs','unknown']);
for(const known of ['迷你鹦鹉鱼两条一起守着陶罐，但不生娃','迷你鹦鹉鱼见过鱼卵但还没小鱼','迷你鹦鹉鱼互相追咬受伤不生娃']){
 assert.equal(getBreedingObservationChoices(known).length,0,'known evidence or urgent harm must not be re-asked');
}
for(const notTarget of ['孔雀鱼为什么不产卵','迷你鹦鹉鱼吃什么','鱼浮头喘气怎么办']){
 assert.equal(getBreedingObservationChoices(notTarget).length,0,'no one-size-fits-all quiz');
}
const replies=[];
for(const choice of choices){
 const answer=await answerAquariumQuestion({question:choice.question},{
  runtimeRunner:q=>runAquariumQaExternalEvidenceWithBailian(q,{fetchImpl:async()=>{throw Error('offline-test-only');}}),
  generator:async()=>{throw Error('offline-test-only');},
  knowledgeGapRecorder:async()=>undefined,
 });
 assert.ok(answer.answer.includes('结论：')&&answer.answer.includes('下一步：'),choice.id);
 assert.ok(answer.grounding.canonicalUnitIds.includes('species:sp_0021:socialBehavior'),choice.id);
 assert.equal(answer.answerMode,null,'do not fake reviewed reproduction authority '+choice.id);
 assert.doesNotMatch(answer.answer,/必须升温|一定不育|马上用药|肯定已配对成功/u,choice.id);
 replies.push({id:choice.id,answer:answer.answer});
}
assert.notEqual(replies[0].answer,replies[1].answer,'observation must affect answer content');
assert.notEqual(replies[0].answer,replies[2].answer,'eggs must change the question answered');
assert.match(replies[1].answer,/追|赶|躲/u,'one-sided chasing must drive stress check');
assert.match(replies[2].answer,/已经.{0,12}(?:产卵|鱼卵)|看到鱼卵/u,'seeing eggs must not be called no spawning');
console.log('BREEDING_OBSERVATION_REAL_ROUTE=PASS 4 guided reruns, 3 exclusion guards, no unreviewed breeding claim');
