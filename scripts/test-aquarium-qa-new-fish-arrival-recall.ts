import assert from 'node:assert/strict';
import { runAquariumKeywordBaseline, CANONICAL_KEYWORD_HIT_THRESHOLD } from '../src/modules/knowledge/retrieval/retrieval.baseline';
import { answerAquariumQuestion } from '../apps/api/src/aquarium-qa-answer-service';
import { runAquariumQaExternalEvidenceWithBailian } from '../apps/api/src/aquarium-qa-external-evidence-provider';

// Local real-service acceptance: new arrival acclimation is NOT a fighting
// incident merely because an unrelated Care18 action mentions '新鱼入缸变化'.
// No live provider, no model tokens, no rewrite of reviewed Guide facts.
const arrivalQuestions=[
  '新鱼入缸需要做什么？',
  '新鱼刚入缸需要注意什么？',
  '新鱼要入缸前有什么准备？',
  '新鱼入缸后该做什么？',
];
const offline={
  runtimeRunner:(q:string)=>runAquariumQaExternalEvidenceWithBailian(q,{
    fetchImpl:async()=>{throw new Error('offline acceptance: provider must not be needed');},
  }),
  generator:async()=>{throw new Error('injected model unavailable');},
  knowledgeGapRecorder:async()=>undefined,
};
for(const question of arrivalQuestions){
  const retrieval=runAquariumKeywordBaseline(question,8);
  assert.equal(retrieval.route.domainDecision,'aquarium',question);
  assert.equal(retrieval.canonicalHit,true,'reviewed Care01 should be enough without external evidence: '+question);
  const first=retrieval.results.find(x=>x.score>=CANONICAL_KEYWORD_HIT_THRESHOLD);
  assert.ok(first?.unit.id.startsWith('care:care_01:'),
    'arrival without injury must not promote an incidental Care18 action: '+question);
  assert.ok(retrieval.results.some(x=>x.unit.id==='care:care_01:summary'));
  assert.ok(retrieval.results.some(x=>x.unit.id==='care:care_01:immediate:1'));
  const output=await answerAquariumQuestion({question},offline);
  assert.equal(output.answerMode,'kb_answer');
  assert.ok(output.grounding.canonicalUnitIds.some(id=>id.startsWith('care:care_01:')),
    'correct Guide must enter answer context');
  assert.match(output.answer,/隔离缸|过水|水温|运输袋/u,
    'user gets actual acclimation or preparation guidance');
  assert.doesNotMatch(output.answer,/攻击原因|先安全隔开打架|领地争斗|长期分缸|不直接放回试运气/u,
    'do not give aggression response to a normal new-fish arrival');
  assert.ok(output.suggestedActions.some(x=>x.type==='open_care'&&x.careGuideId==='care_01'),
    'link opens correct complete arrival Guide');
}
for(const question of [
  '新鱼入缸后老鱼一直追着咬怎么办',
  '新鱼入缸后和老鱼打架掉鳞了怎么处理',
]){
  const result=runAquariumKeywordBaseline(question,8);
  assert.equal(result.canonicalHit,true);
  assert.ok(result.results.some(x=>x.unit.id==='care:care_18:summary'),
    'a real aggression incident must retain the Care18 summary');
  assert.ok(result.results.some(x=>x.unit.id==='care:care_18:immediate:1'),
    'a real aggression incident must retain the safe immediate separation');
  assert.ok(result.results[0].unit.id.startsWith('care:care_18:'),
    'do not allow acclimation intent to mask observed harm');
}
console.log('QA_NEW_FISH_ARRIVAL_RECALL=PASS four arrival queries and two real aggression controls, actual offline answer service');
