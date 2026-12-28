import assert from 'node:assert/strict';
import { runAquariumKeywordBaseline } from '../src/modules/knowledge/retrieval/retrieval.baseline';
import { answerAquariumQuestion } from '../apps/api/src/aquarium-qa-answer-service';
import { runAquariumQaExternalEvidenceWithBailian } from '../apps/api/src/aquarium-qa-external-evidence-provider';

// Independent spoken-language variants: an omitted 气 must not erase an
// explicitly observed fish-at-surface breathing problem or hallucinate a
// symptom when the keeper explicitly negates it.
const positives = [
  '缸水像牛奶一样，鱼又在水面喘',
  '水像牛奶一样，鱼在水面上喘',
  '缸水变白，鱼都挤在水面喘',
];
for (const question of positives) {
  const result = runAquariumKeywordBaseline(question, 8);
  const topIds = result.results.map(item => item.unit.id);
  assert.equal(result.route.domainDecision, 'aquarium', question);
  assert.equal(result.route.risk, 'high', question);
  assert.ok(result.canonicalHit, question);
  assert.ok(topIds.some(id => id.startsWith('care:care_04:')), question + ' must preserve cloudy-water content');
  if (question.includes('牛奶')) {
    assert.ok(topIds.slice(0, 3).includes('care:care_09:summary'), question + ' must surface breathing urgency in Top3');
  }
  assert.ok(topIds.includes('care:care_09:immediate:1'), question + ' must retrieve the first breathing-action step within Top8');
  assert.ok(result.results.every(item => item.unit.metadata.executionStatus !== 'review_required'
    || item.unit.metadata.authorityUse !== 'direct_answer'), 'unreviewed treatment never promoted');
}
for (const question of [
  '缸水像牛奶一样，鱼在水面没有喘',
  '缸水像牛奶一样，鱼在水面不喘',
  '缸水像牛奶一样，鱼没有在水面喘',
  '缸水像牛奶一样，鱼在水面没有喘气',
  '缸水像牛奶一样，鱼在水面不喘气',
  '缸水像牛奶一样，鱼没有在水面喘气',
]) {
  const result = runAquariumKeywordBaseline(question, 8);
  const topIds = result.results.map(item => item.unit.id);
  assert.equal(result.route.domainDecision, 'aquarium', question);
  assert.equal(topIds[0], 'care:care_04:summary', 'explicitly absent breathing symptom must not replace the real water issue');
  assert.ok(!topIds.slice(0,3).includes('care:care_09:summary'), 'negated surface gasping must not be upgraded to an urgent breathing match');
  assert.ok(!topIds.includes('care:care_09:immediate:1'), 'negated symptom must not pull in gasping action as a positive instruction');
}
// Keep the original Top8 and negation checks above. Current household content
// is unsigned: urgent two-intent reports must get safe first guidance, not
// an LLM-written or cited KB answer. Both reported observations must survive.
for (const question of positives) {
  let contextIds: string[] = [];
  const answer = await answerAquariumQuestion(
    { question },
    {
      runtimeRunner: query => runAquariumQaExternalEvidenceWithBailian(query, {
        fetchImpl: async () => { throw new Error('external provider must not run for canonical hit'); },
      }),
      generator: async input => {
        contextIds = input.canonicalContext.map(unit => unit.id);
        assert.ok(input.canonicalContext.every(unit => unit.executionStatus !== 'review_required'));
        return { conclusion: '检索到两类需要检查的鱼缸问题。', reasons: [], nextSteps: [] };
      },
      knowledgeGapRecorder: async () => undefined,
    },
  );
  assert.equal(answer.answerMode, 'safe_guidance', question);
  assert.equal(answer.risk,'high');
  assert.equal(contextIds.length,0,'urgent guidance must not wait for synthesis');
  assert.match(answer.answer,/下一步：\n• 先.{0,10}(?:供氧|增氧|打氧)/u,question+' oxygen first');
  assert.match(answer.answer,/水发白|浑浊|奶白/u,question+' preserve the cloudy-water observation');
  assert.match(answer.answer,/过滤|水质/u);
  assert.match(answer.answer,/不能|无法/u);
  assert.deepEqual(answer.grounding,{canonicalUnitIds:[],externalEvidenceIds:[]});
  assert.deepEqual(answer.sources,[]);
}
console.log('CARE_SURFACE_GASPING_COLLOQUIAL=PASS: 3 positive two-intent variants, 6 negated controls, oxygen-first response preserves both observations without source promotion');
