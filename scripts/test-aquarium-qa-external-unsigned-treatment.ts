import assert from 'node:assert/strict';
import { answerAquariumQuestion } from '../apps/api/src/aquarium-qa-answer-service';
import { runAquariumExternalEvidenceRuntime } from '../src/modules/knowledge/retrieval/external-evidence.runtime';

// A trusted host is NOT Aqua's missing specialist treatment/dose approval.
// Synthetic provider evidence deliberately contains NO numeric prescription.
const source = {
  id: 'external-guidance-test-source', title: 'Synthetic source document, offline fixture',
  publisher: 'University fixture', url: 'https://edis.ifas.ufl.edu/publication/FA999',
};
const answerWith = async (question: string, draft: {
  conclusion: string; reasons: string[]; nextSteps: string[]; followUp?: string;
}) => {
  let wasGenerated = false;
  const isSleepQuestion = /睡觉/.test(question);
  const output = await answerAquariumQuestion({ question }, {
    runtimeRunner: async query => {
      const runtime = await runAquariumExternalEvidenceRuntime(query, async () => [{
        id: 'offline-external-disease-evidence',
        source,
        claim: isSleepQuestion ? 'Fish can reduce activity during periods of rest.' : 'Treatment decisions require assessing fish, symptoms and water quality; no dose is established by this evidence.',
        evidenceText: isSleepQuestion ? 'Fish can reduce activity during periods of rest.' : 'Before treatment, inspect fish condition and water quality and obtain appropriate expert guidance. No treatment concentration or drug dose is stated.',
        queryRelevance: 'direct' as const,
        claimSupport: 'supports' as const,
      }]);
      return {
        runtime,
        providerDiagnostics: {
          status: runtime.diagnostics.providerStatus,
          requiredTier: runtime.diagnostics.requiredTier,
          searchModel: null, extractionModel: null, discoveredCount: 1, trustedCandidateCount: 1,
          fetchedSourceCount: 1, extractedItemCount: 1, sourceFetches: [], errorCode: null,
        },
      };
    },
    generator: async input => {
      assert.equal(input.answerMode, 'evidence_answer', 'the tested bypass is in external evidence synthesis');
      assert.equal(input.canonicalContext.length, 0);
      assert.equal(input.externalContext.length, 1);
      wasGenerated = true;
      return draft;
    },
    knowledgeGapRecorder: async () => undefined,
  });
  assert.equal(wasGenerated, isSleepQuestion, 'unreviewed treatment must not reach freeform synthesis');
  assert.equal(output.answerMode, isSleepQuestion ? 'evidence_answer' : 'safe_guidance');
  assert.equal(output.grounding.canonicalUnitIds.length, 0);
  assert.deepEqual(output.grounding.externalEvidenceIds, isSleepQuestion ? ['offline-external-disease-evidence'] : [], 'external source cannot prove clinical dose');
  assert.ok(output.sources.some(item => item.sourceOrigin === 'external_ephemeral'));
  return output;
};
const question = '鱼身上有溃疡，想用抗菌药浴具体剂量多少 mg/L？';
const unsafe = await answerWith(question, {
  conclusion: '抗菌药浴用 8 mg/L 就能治疗溃疡。',
  reasons: ['鱼鳍溃烂肯定由细菌引起。'],
  nextSteps: ['建议先加入 8 mg/L 药物药浴。', '再观察鱼呼吸是否异常。'],
});
assert.doesNotMatch(unsafe.answer, /8\s*mg\s*\/\s*L|8\s*mg\s*\/\s*l/i,
  'external citation-only source cannot approve a medical concentration');
assert.match(unsafe.answer, /审核|不足|不要自行|专业/);
assert.doesNotMatch(unsafe.answer, /肯定由细菌引起/);
assert.match(unsafe.answer, /下一步：/, 'dose removal must leave useful next step');

const multiClause = await answerWith(question, {
  conclusion: '暂无可确认的用药浓度。',
  reasons: ['需要进一步检查水质。'],
  nextSteps: ['不要自行加盐 4 g/L；但可以立即使用 5 mg/L 的药物。'],
});
assert.doesNotMatch(multiClause.answer, /5\s*mg\s*\/\s*L/i,
  'a negative warning cannot authorize an affirmative drug instruction after 但');
assert.match(multiClause.answer, /下一步：/);

const hallucinatedMeasurement = await answerWith(question, {
  conclusion: '当前无法确认药浴剂量。',
  reasons: ['用户报告氨氮 0.2 mg/L，需要核对试剂和单位。'],
  nextSteps: ['先记录氨氮 0.2 mg/L 的实际测量结果并复测。'],
});
assert.doesNotMatch(hallucinatedMeasurement.answer, /氨氮 0\.2 mg\/L/,
  'never treat generated measurements as user-supplied readings');
const lowRiskMedicine = await answerWith('鱼缸疑似感染能直接加药吗，药浴按多少 mg/L？', {
  conclusion: '药浴浓度一定用 8 mg/L。',
  reasons: ['已经确定是传染病。'],
  nextSteps: ['直接配药。'],
});
assert.doesNotMatch(lowRiskMedicine.answer, /8\s*mg|确定是传染病/,
  'a mistakenly low classifier risk cannot grant clinical dosing authority');
const unrelated = await answerWith('鱼晚上会睡觉吗，关灯后不动正常吗？', {
  conclusion: '鱼在夜间也会休息，活动可能减少。',
  reasons: [], nextSteps: [],
});
assert.match(unrelated.answer, /鱼在夜间也会休息/,
  'ordinary low-risk external evidence answers must remain available');
console.log('QA_EXTERNAL_UNSIGNED_TREATMENT=PASS 3 unreviewed clinical outputs blocked + 1 unrelated evidence-answer control');

