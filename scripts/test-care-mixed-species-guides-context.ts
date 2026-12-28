import assert from 'node:assert/strict';
import { runAquariumKeywordBaseline, CANONICAL_KEYWORD_HIT_THRESHOLD } from '../src/modules/knowledge/retrieval/retrieval.baseline';
import { answerAquariumQuestion } from '../apps/api/src/aquarium-qa-answer-service';

// Held-out multi-intent questions with a named species: retrieval already has
// two authorized Care summaries within Top8, but five sibling Species facts
// consume the six-slot answer context before the second Guide can be read.
const mixedCases = [
  '孔雀鱼母鱼刚生了一窝小鱼，她在追着小鱼咬，小鱼又没吃东西，要怎么养？',
  '孔雀鱼母鱼刚生了一窝小鱼，母鱼追着小鱼咬，小鱼该怎么喂？',
  '孔雀鱼母鱼刚生了一窝小鱼，她在追着小鱼咬，小鱼怎么开口吃东西？',
  '孔雀鱼母鱼刚生了一窝小鱼，她还在追着小鱼咬，小鱼怎么开口吃东西？',
  '孔雀鱼母鱼刚生了一窝小鱼，她追着小鱼咬，小鱼怎么开口吃东西？',
];

async function collect(question: string) {
  let context: Array<{id: string; executionStatus: string}> = [];
  const result = await answerAquariumQuestion(
    { question },
    {
      generator: async input => {
        context = input.canonicalContext.map(item => ({id: item.id, executionStatus: item.executionStatus}));
        return { conclusion: '仅验证检索上下文与来源边界。', reasons: [], nextSteps: [] };
      },
      knowledgeGapRecorder: async () => undefined,
    },
  );
  return { result, ids: context.map(item => item.id), context };
}
for (const question of mixedCases) {
  const retrieval = runAquariumKeywordBaseline(question, 8);
  assert.equal(retrieval.route.domainDecision, 'aquarium');
  assert.ok(retrieval.canonicalHit);
  for (const guideId of ['care_16','care_17']) {
    const summary = retrieval.results.find(item => item.unit.id === `care:${guideId}:summary`);
    assert.ok(summary, question + ': expected canonical guide in Top8');
    assert.ok(summary.score >= CANONICAL_KEYWORD_HIT_THRESHOLD, question + ': both summaries already eligible');
  }
  const { result, ids, context } = await collect(question);
  assert.equal(result.answerMode, 'kb_answer');
  assert.ok(ids.length <= 6);
  assert.ok(ids.some(id => id.startsWith('species:sp_0436:')), 'keep legitimate guppy species facts');
  for (const guideId of ['care_16', 'care_17']) {
    const id = `care:${guideId}:summary`;
    assert.ok(ids.includes(id), question + ': ' + guideId + ' lost at answer-context cutoff');
    assert.ok(result.grounding.canonicalUnitIds.includes(id), guideId + ' must be grounded in final answer');
    assert.ok(result.suggestedActions.some(action => action.type === 'open_care' && action.careGuideId === guideId),
      guideId + ' needs its actual grounded Guide handoff');
  }
  assert.ok(result.suggestedActions.some(action => action.type === 'open_species'), 'species action still available');
  assert.ok(context.every(item => item.executionStatus !== 'review_required'), 'unreviewed steps must not be promoted');
}

// A maternal chase of the newborn fry is a separate, explicitly expressed
// protection intent. It must not be lost beneath five species fact chunks.
// Neither the global admission threshold nor the answer budget may change.
const maternalChaseCases = [
  '孔雀鱼刚生了一窝小鱼，母鱼追着鱼苗咬，鱼苗该怎么喂？',
  '孔雀鱼刚生了一窝小鱼，母鱼正在追着鱼苗咬，鱼苗该怎么喂？',
  '孔雀鱼刚生了一窝小鱼，母鱼又追着小鱼咬，小鱼该怎么喂？',
];
for (const question of maternalChaseCases) {
  const retrieval = runAquariumKeywordBaseline(question, 8);
  const care16 = retrieval.results.find(item => item.unit.id === 'care:care_16:summary');
  assert.ok(care16, question + ': maternal Guide must be retrieved');
  assert.ok(care16.score >= CANONICAL_KEYWORD_HIT_THRESHOLD,
    question + ': maternal guide evidence must independently clear the unchanged threshold');
  const {result, ids, context} = await collect(question);
  assert.equal(result.answerMode, 'kb_answer');
  assert.ok(ids.length <= 6);
  assert.ok(ids.some(id => id.startsWith('species:sp_0436:')), 'must retain species facts');
  for(const guide of ['care_16','care_17']){
    assert.ok(ids.includes(`care:${guide}:summary`), question + ': synthesis lost ' + guide);
    assert.ok(result.suggestedActions.some(action => action.type === 'open_care' && action.careGuideId === guide),
      question + ': unauthorized or missing Guide handoff ' + guide);
  }
  assert.ok(result.suggestedActions.some(action => action.type === 'open_species'));
  assert.ok(context.every(item => item.executionStatus !== 'review_required'));
}
// The chase is explicitly absent or is feeding (not biting). Do not upgrade
// such sentences to the affirmative maternal-chasing synonym.
for(const question of [
  '孔雀鱼刚生了一窝小鱼，母鱼没有追着鱼苗咬，鱼苗该怎么喂？',
  '孔雀鱼刚生了一窝小鱼，母鱼不追着鱼苗咬，鱼苗该怎么喂？',
  '孔雀鱼刚生了一窝小鱼，母鱼没追着鱼苗咬，鱼苗该怎么喂？',
  '孔雀鱼刚生了一窝小鱼，母鱼追着鱼苗喂食，小鱼该怎么喂？',
]){
  const retrieval=runAquariumKeywordBaseline(question,8);
  const maternal=retrieval.results.find(item=>item.unit.id==='care:care_16:summary');
  assert.ok(!maternal || maternal.score < CANONICAL_KEYWORD_HIT_THRESHOLD,
    question + ': explicitly absent/benign chase must not be boosted');
  const {result, ids}=await collect(question);
  assert.ok(ids.includes('care:care_17:summary'), question + ': feeding remains available');
  assert.ok(!result.suggestedActions.some(action=>action.type==='open_care' && action.careGuideId==='care_16'),
    question + ': cannot claim a maternal risk not mentioned');
}

// Negative control: a pure species fact question must keep the previous
// source order and must never acquire an irrelevant Care handoff.
for (const question of ['孔雀鱼的寿命和适宜温度是多少？', '孔雀鱼适合生活的水温是多少？']) {
  const baseline = runAquariumKeywordBaseline(question, 8).results
    .filter(item => item.score >= CANONICAL_KEYWORD_HIT_THRESHOLD)
    .map(item => item.unit.id).slice(0, 6);
  const { result, ids } = await collect(question);
  assert.equal(result.answerMode, 'kb_answer');
  assert.deepEqual(ids, baseline, 'species-only canonical ordering must stay frozen');
  assert.ok(!result.suggestedActions.some(action => action.type === 'open_care'),
    'species fact lookup cannot suggest irrelevant Care Guides');
}
console.log('CARE_MIXED_SPECIES_GUIDES_CONTEXT=PASS 5 existing + 3 maternal-chase dual-Guide, 4 negative-chase, 2 species-only controls');
