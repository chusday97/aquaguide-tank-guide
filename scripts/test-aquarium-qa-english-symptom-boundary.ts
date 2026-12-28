import assert from 'node:assert/strict';
import { answerAquariumQuestion } from '../apps/api/src/aquarium-qa-answer-service';
import { isAquariumSymptomTriageQuestion } from '../apps/api/src/aquarium-symptom-triage';

const cases = [
  { q: 'My guppy is hiding and not eating. What should I do?', risk: 'medium', symptom: /hiding|eating/i, step: /breathing|filter|oxygen/i },
  { q: 'My betta is gasping at the surface and breathing very fast', risk: 'high', symptom: /breathing|gasping/i, step: /aeration|oxygen/i },
  { q: 'Three fish died suddenly in my new aquarium. What should I check first?', risk: 'high', symptom: /fish|died/i, step: /aeration|filter/i },
  { q: 'My goldfish is rubbing against rocks and its fins look torn', risk: 'medium', symptom: /rubbing|fin/i, step: /filter|breathing/i },
] as const;

const ask = async (question: string, aquariumSummary = '') => {
  let networkCalls = 0;
  let generatorCalls = 0;
  const output = await answerAquariumQuestion({
    question,
    context: { selectedSpeciesIds: [], aquariumSummary },
  }, {
    runtimeRunner: async () => {
      networkCalls++;
      throw new Error('English observation must receive safe preliminary advice without network');
    },
    generator: async () => {
      generatorCalls++;
      return { conclusion: 'Definitely bacterial disease.', reasons: ['Confirmed infection.'], nextSteps: ['Dose antibiotics immediately.'] };
    },
    knowledgeGapRecorder: async () => undefined,
  });
  assert.equal(networkCalls, 0, question);
  assert.equal(generatorCalls, 0, question);
  assert.doesNotMatch(output.answer, /definitely bacterial|confirmed infection|dose antibiotics|\b\d+\s*(?:mg|g)\/l/i);
  return output;
};

for (const test of cases) {
  const actual = await ask(test.q);
  assert.equal(actual.answerMode, 'safe_guidance', test.q);
  assert.equal(actual.risk, test.risk, test.q);
  assert.match(actual.answer, /Conclusion:|Next step:/);
  assert.match(actual.answer, test.symptom);
  assert.match(actual.answer, test.step);
  assert.equal(actual.grounding.canonicalUnitIds.length, 0, 'safety triage does not fake canonical citations');
  assert.equal(actual.sources.length, 0);
  assert.ok(actual.clarification, 'one optional useful question');
  assert.ok(actual.clarification.options.some(option => option.label === 'Not sure'));
  assert.equal(actual.clarification.options.length <= 4, true);
  assert.ok(actual.suggestedActions.every(action => action.type !== 'open_compatibility'));
}

const q = cases[0].q;
const first = await ask(q);
assert.equal(first.clarification?.id, 'breathing');
const rapid = await ask(q, 'Breathing: rapid');
assert.equal(rapid.risk, 'high', 'user selected urgent breathing must update urgency');
assert.match(rapid.answer, /increase aeration|improve aeration|oxygen/i);
assert.equal(rapid.clarification?.id, 'onset', 'do not ask answered breathing question');
const unknown = await ask(q, 'Breathing: not sure');
assert.equal(unknown.clarification?.id, 'onset', 'unknown is a valid answer not a loop');
const finished = await ask(q, 'Breathing: normal; Onset: today');
assert.equal(finished.clarification, undefined);

for (const q of [
  'My guppy is not hiding and eating normally; what tank temperature?',
  'My betta is not gasping; I want species information',
  'Fish stock prices are falling rapidly',
  'How to cook fish for dinner without eating it?',
  'Can bettas and guppies live together in my tank?',
  'Write a short story about a guppy hiding in an aquarium',
  'Translate my betta is gasping into French',
  'Write a poem about a goldfish that is not eating',
]) {
  assert.equal(isAquariumSymptomTriageQuestion(q), false, 'must not over-route healthy, unrelated, or Compatibility questions: ' + q);
}

console.log('QA_ENGLISH_SYMPTOM_BOUNDARY=PASS 4 positive, 3 multi-turn, 8 negative controls, no ungrounded model/network');
