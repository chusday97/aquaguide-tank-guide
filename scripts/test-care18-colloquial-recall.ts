import assert from 'node:assert/strict';
import { runAquariumKeywordBaseline } from '../src/modules/knowledge/retrieval/retrieval.baseline';
import { careTopicsData } from '../src/data/careTopicsData';
import { getCareActionEvidence } from '../src/data/careEvidence';
import { answerAquariumQuestion } from '../apps/api/src/aquarium-qa-answer-service';
import { runAquariumQaExternalEvidenceWithBailian } from '../apps/api/src/aquarium-qa-external-evidence-provider';

const positives = [
  '新鱼一直追着啄老鱼，已经掉鳞了，怎么隔开？',
  '新鱼互啄老鱼，老鱼掉鳞了，怎么隔开？',
  '新鱼追着咬老鱼，掉鳞了，想先隔开它们',
];
for (const question of positives) {
  const result = runAquariumKeywordBaseline(question, 8);
  const ids = result.results.map(r => r.unit.id);
  assert.equal(result.route.domainDecision, 'aquarium', question);
  assert.equal(result.route.risk, 'medium', question);
  assert.equal(result.canonicalHit, true, question);
  assert.equal(result.externalFallback, 'none', question);
  assert.ok(ids.includes('care:care_18:summary'), 'Care18 summary must survive five sibling actions: '+question);
  assert.ok(ids.includes('care:care_18:immediate:1'), 'safe first step must not be lost: '+question);
  assert.ok(ids.length<=8);
  assert.ok(result.results.every(r =>
    r.unit.metadata.executionStatus !== 'review_required' || r.unit.metadata.authorityUse !== 'direct_answer'));
}
for (const question of [
  '新鱼没有追着啄老鱼，只想了解鱼种混养',
  '鱼没有打架，没有掉鳞，只想了解混养',
  '新鱼没互啄也没有掉鳞，想看入缸建议',
]) {
  const result = runAquariumKeywordBaseline(question,8);
  const ids = result.results.map(r=>r.unit.id);
  assert.equal(result.route.domainDecision,'aquarium',question);
  assert.ok(!ids.includes('care:care_18:summary'), 'negated aggression must not promote fight guide: '+question);
  assert.ok(!ids.includes('care:care_18:immediate:1'), 'negated aggression must not suggest emergency separation: '+question);
}
for (const question of [
  '新鱼之前没有打架，现在开始追着啄老鱼，老鱼已经掉鳞',
  '老鱼没有打架，但新鱼正在追着啄它，怎么隔开',
]) {
  const ids=runAquariumKeywordBaseline(question,8).results.map(r=>r.unit.id);
  assert.ok(ids.includes('care:care_18:summary'), 'the negation of a prior event cannot erase a current positive attack');
  assert.ok(ids.includes('care:care_18:immediate:1'));
}
// A Top8 hit isn't enough: verify the genuine answer service still receives
// the Guide summary + first safe action and offers the actual Guide entry.
let contextIds: string[] = [];
const response = await answerAquariumQuestion(
  { question: positives[0] },
  {
    runtimeRunner: query => runAquariumQaExternalEvidenceWithBailian(query, {
      fetchImpl: async () => { throw new Error('canonical hit must not invoke external research'); },
    }),
    generator: async input => {
      contextIds = input.canonicalContext.map(unit => unit.id);
      return { conclusion: '持续啄咬并伴随鳞片损伤，应安全分开并观察伤情。', reasons: [], nextSteps: [] };
    },
    knowledgeGapRecorder: async () => undefined,
  },
);
assert.equal(response.answerMode, 'kb_answer');
assert.ok(contextIds.includes('care:care_18:summary'));
assert.ok(contextIds.includes('care:care_18:immediate:1'));
assert.ok(contextIds.length <= 6);
assert.ok(response.suggestedActions.some(a => a.type === 'open_care' && a.careGuideId === 'care_18'));
assert.ok(response.grounding.canonicalUnitIds.includes('care:care_18:summary'));
const all=careTopicsData.flatMap(g=>getCareActionEvidence(g));
assert.equal(all.length,203);
assert.equal(all.filter(a=>a.reviewStatus==='reviewed').length,0);
console.log('CARE18_COLLOQUIAL_RECALL=PASS 3 positive + 3 negated + 2 contrast cases, answer-context and open-Guide navigation, no authority promotion');
