import assert from 'node:assert/strict';
import { answerAquariumQuestion } from '../apps/api/src/aquarium-qa-answer-service';
import { runAquariumExternalEvidenceRuntime } from '../src/modules/knowledge/retrieval/external-evidence.runtime';

const observedQueries: string[] = [];
const offlineRunner = async (query: string) => {
  observedQueries.push(query);
  const runtime = await runAquariumExternalEvidenceRuntime(query, async () => [], { topK: 8 });
  return {
    runtime,
    providerDiagnostics: {
      status: runtime.diagnostics.providerStatus,
      requiredTier: runtime.diagnostics.requiredTier,
      searchModel: null,
      extractionModel: null,
      discoveredCount: 0,
      trustedCandidateCount: 0,
      fetchedSourceCount: 0,
      extractedItemCount: 0,
      sourceFetches: [],
      errorCode: null,
    },
  } as const;
};

const cloudyHistory = [
  { role: 'user' as const, content: '鱼缸水突然白得像牛奶' },
  { role: 'assistant' as const, content: '请先确认过滤、供氧和实际水质，不要直接按固定比例换水。' },
];
let modelQuestion = '';
const firstFollowUp = await answerAquariumQuestion({
  question: '那我现在怎么处理？',
  history: cloudyHistory,
}, {
  runtimeRunner: offlineRunner,
  generator: async input => {
    modelQuestion = input.question;
    return { conclusion: input.canonicalContext[0]?.content || '需要更多资料', reasons: [], nextSteps: [] };
  },
  knowledgeGapRecorder: async () => undefined,
});
assert.match(observedQueries.at(-1) || '', /鱼缸水突然白得像牛奶/, 'retrieval must inherit the relevant aquatic antecedent');
assert.equal(modelQuestion, '那我现在怎么处理？', 'synthesis should preserve the actual follow-up wording');
assert.equal(firstFollowUp.answerMode, 'kb_answer');
assert.ok(firstFollowUp.grounding.canonicalUnitIds.some(id => id.startsWith('care:care_04:')));
assert.ok(firstFollowUp.suggestedActions.some(action => action.type === 'open_care' && action.careGuideId === 'care_04'));

const secondFollowUp = await answerAquariumQuestion({
  question: '那还需要观察什么？',
  history: [...cloudyHistory, { role: 'user', content: '那我现在怎么处理？' }, { role: 'assistant', content: firstFollowUp.answer }],
}, { runtimeRunner: offlineRunner, knowledgeGapRecorder: async () => undefined, generator: async input => ({
  conclusion: input.canonicalContext[0]?.content || '需要更多资料', reasons: [], nextSteps: [],
}) });
assert.match(observedQueries.at(-1) || '', /鱼缸水突然白得像牛奶/, 'multiple referential turns must resolve to last concrete aquatic user turn');
assert.equal(secondFollowUp.answerMode, 'kb_answer');

const noHistory = await answerAquariumQuestion({
  question: '那我现在怎么处理？',
}, { runtimeRunner: offlineRunner });
assert.equal(noHistory.answerMode, 'out_of_scope', 'no history must not invent an aquatic anchor');

const unrelated = await answerAquariumQuestion({
  question: '那帮我写一封离职邮件',
  history: cloudyHistory,
}, { runtimeRunner: offlineRunner });
assert.equal(unrelated.answerMode, 'out_of_scope', 'explicit unrelated tasks cannot inherit aquarium context');
assert.equal(unrelated.grounding.canonicalUnitIds.length, 0);

const switchedTopic = await answerAquariumQuestion({
  question: '那我现在怎么处理？',
  history: [...cloudyHistory, { role: 'user', content: '帮我写离职邮件' }, { role: 'assistant', content: '我只回答水族问题。' }],
}, { runtimeRunner: offlineRunner });
assert.equal(switchedTopic.answerMode, 'out_of_scope', 'do not jump over a new unrelated topic to an older aquatic turn');

const medication = await answerAquariumQuestion({
  question: '那可以放多少药？',
  history: [
    { role: 'user', content: '鱼身上有溃疡，我该怎么检查？' },
    { role: 'assistant', content: '先检查水质、症状并寻求专业诊断。' },
  ],
}, { runtimeRunner: offlineRunner, knowledgeGapRecorder: async () => undefined });
assert.equal(medication.risk, 'high', 'follow-up must not downgrade medication risk');
assert.doesNotMatch(medication.answer, /建议.{0,12}\d+\s*(?:mg|ml|克)/i);

const compatibility = await answerAquariumQuestion({
  question: '那能不能混养？',
  history: [
    { role: 'user', content: '60L缸里神仙鱼和红绿灯' },
    { role: 'assistant', content: '请先确认具体物种和缸体条件。' },
  ],
}, { runtimeRunner: offlineRunner });
assert.equal(compatibility.suggestedActions[0]?.type, 'open_compatibility', 'continued compatibility question stays deterministic');

console.log('Aquarium Q&A contextual follow-up retrieval PASS: anchored multi-turn Care, no-history, topic-switch, out-of-domain, medication and compatibility boundaries');
