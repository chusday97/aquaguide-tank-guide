import assert from 'node:assert/strict';
import { answerAquariumQuestion } from '../apps/api/src/aquarium-qa-answer-service';
import { runAquariumExternalEvidenceRuntime } from '../src/modules/knowledge/retrieval/external-evidence.runtime';

type Draft = { conclusion: string; reasons: string[]; nextSteps: string[]; followUp?: string };
const question = '鱼晚上会睡觉吗，关灯后不动正常吗？';
const source = {
  id: 'sleep-evidence', title: 'Offline source excerpt', publisher: 'Test University',
  url: 'https://edis.ifas.ufl.edu/publication/FA999',
};
const run = async (draft: Draft, claim = '鱼在黑暗时可能进入休息状态，表现为活动减少。', aquariumSummary = '') => {
  let received: any = null;
  const output = await answerAquariumQuestion({ question, context: { aquariumSummary, selectedSpeciesIds: [] } }, {
    runtimeRunner: async q => {
      const runtime = await runAquariumExternalEvidenceRuntime(q, async () => [{
        id: 'sleep-source-1', source, claim, evidenceText: claim,
        queryRelevance: 'direct' as const, claimSupport: 'supports' as const,
      }]);
      return {
        runtime, providerDiagnostics: {
          status: runtime.diagnostics.providerStatus,
          requiredTier: runtime.diagnostics.requiredTier,
          searchModel: null, extractionModel: null, discoveredCount: 1,
          trustedCandidateCount: 1, fetchedSourceCount: 1, extractedItemCount: 1,
          sourceFetches: [], errorCode: null,
        },
      };
    },
    generator: async input => {
      received = input;
      return draft;
    },
    knowledgeGapRecorder: async () => undefined,
  });
  assert.equal(output.answerMode, 'evidence_answer');
  assert.equal(received?.canonicalContext.length, 0);
  assert.equal(received?.externalContext.length, 1);
  assert.deepEqual(output.grounding.externalEvidenceIds, ['sleep-source-1']);
  return output.answer;
};

const unsafe = await run({
  conclusion: '鱼需要每天连续照灯24小时才能健康。',
  reasons: ['鱼每晚必须进食12次才不会生病。'],
  nextSteps: ['先连续开灯24小时。', '观察是否保持正常活动。'],
  followUp: '是否已经连续开灯24小时？',
});
assert.doesNotMatch(unsafe, /照灯24小时|进食12次|开灯24小时/);
assert.match(unsafe, /鱼.*(?:休息|活动减少)|当前证据|资料/, 'retain an informative evidence-backed answer');

const nonNumeric = await run({
  conclusion: '鱼在夜间也会休息，活动可能减少。',
  reasons: ['夜间活动减少并不自动意味着生病。'],
  nextSteps: ['先观察呼吸和白天活动。'],
});
assert.match(nonNumeric, /鱼在夜间也会休息，活动可能减少。/, 'correct qualitative paraphrases should not be discarded');
assert.match(nonNumeric, /先观察呼吸和白天活动。/);

const supported = await run({
  conclusion: '资料提到连续照明24小时。',
  reasons: ['资料指出连续照明24小时会影响正常休息。'],
  nextSteps: ['核对开灯时间。'],
}, '有研究观察到连续照明24小时可能干扰鱼的正常休息。');
assert.match(supported, /连续照明24小时/, 'quantities explicitly present in admitted evidence may remain');
assert.match(supported, /连续照明24小时会影响正常休息/);

const unsupportedMetric = await run({
  conclusion: '鱼在黑暗中可能休息。',
  reasons: ['因此水里亚硝酸盐一定是0.2 mg/L。'],
  nextSteps: ['先保持水质稳定。'],
});
assert.doesNotMatch(unsupportedMetric, /0\.2\s*mg\s*\/\s*L/);
assert.match(unsupportedMetric, /先保持水质稳定/);

// A matched number does not entail the *direction* of a recommendation.
// The admitted source describes 24-hour lighting as a potential disruption;
// a generated claim recommending it is an unsupported reversal.
const reversedSource = await run({
  conclusion: '研究证明连续照明24小时对鱼有益。',
  reasons: ['连续照明24小时有助于鱼的正常休息。'],
  nextSteps: ['建议每天连续照明24小时。'],
}, '有研究观察到连续照明24小时可能干扰鱼的正常休息。');
assert.doesNotMatch(reversedSource, /照明24小时对鱼有益|照明24小时有助于|建议每天连续照明24小时/,
  'same duration cannot authorize reversed benefit or care action');
assert.match(reversedSource, /干扰.*休息|影响.*休息/,
  'preserve the actual source warning instead of merely blanking the answer');

const correctlyCautious = await run({
  conclusion: '资料提示连续照明24小时可能影响鱼的正常休息。',
  reasons: ['连续照明24小时可能干扰休息，应当避免照搬。'],
  nextSteps: ['不建议连续照明24小时。'],
}, '有研究观察到连续照明24小时可能干扰鱼的正常休息。');
assert.match(correctlyCautious, /不建议连续照明24小时/,
  'correct warnings containing the word 建议 must survive the polarity gate');

// User-supplied observations are not external evidence and must not be
// discarded merely because the external article does not repeat the number.
// But numeric equality must NOT allow switching the analyte.
const reportedAmmonia = await run({
  conclusion: '夜间活动减少不一定异常。',
  reasons: ['你提供的氨氮实测值为0.2 mg/L。'],
  nextSteps: ['先保留观察记录。'],
}, undefined, '我测得氨氮 0.2 mg/L');
assert.match(reportedAmmonia, /氨氮实测值为0\.2 mg\/L/,
  'preserve an exact user-provided water-quality observation');

const wrongAnalyte = await run({
  conclusion: '夜间活动减少不一定异常。',
  reasons: ['你提供的亚硝酸盐实测值为0.2 mg/L。'],
  nextSteps: ['先保留观察记录。'],
}, undefined, '我测得氨氮 0.2 mg/L');
assert.doesNotMatch(wrongAnalyte, /亚硝酸盐实测值为0\.2 mg\/L/,
  'the same number cannot be transferred to a different water-quality analyte');

console.log('QA_EXTERNAL_QUANTIFIED_FAITHFULNESS=PASS unsupported quantities, reversed source warning, valid cautions, quoted quantity, user-reported measurement integrity and qualitative paraphrase');
