import assert from 'node:assert/strict';
import { answerAquariumQuestion } from '../apps/api/src/aquarium-qa-answer-service';
import { isAquariumSymptomTriageQuestion } from '../apps/api/src/aquarium-symptom-triage';
import { runAquariumExternalEvidenceRuntime } from '../src/modules/knowledge/retrieval/external-evidence.runtime';

const symptoms = [
  { query: '我的孔雀鱼尾巴烂了，还一直蹭缸怎么办', mustDescribe: /尾|蹭缸|鳍/ },
  { query: '鱼鳃发红一直蹭缸，要不要加药', mustDescribe: /鳃|蹭缸/ },
  { query: '新鱼缸昨天突然死了三条鱼，应该先干嘛', mustDescribe: /死亡|死因|死了/ },
] as const;

const runtimeRunner = async (query: string) => ({
  runtime: await runAquariumExternalEvidenceRuntime(query, async () => []),
  providerDiagnostics: {
    status: 'not_called' as const,
    requiredTier: 'trusted' as const,
    searchModel: null, extractionModel: null,
    discoveredCount: 0, trustedCandidateCount: 0,
    fetchedSourceCount: 0, extractedItemCount: 0,
    sourceFetches: [], errorCode: null,
  },
});

for (const { query, mustDescribe } of symptoms) {
  let generated = false;
  let queriedNetwork = false;
  const output = await answerAquariumQuestion({
    question: query,
    context: { selectedSpeciesIds: [], aquariumSummary: '没有保存鱼缸资料' },
  }, {
    runtimeRunner: async question => {
      queriedNetwork = true;
      return runtimeRunner(question);
    },
    generator: async () => {
      generated = true;
      return {
        conclusion: '已经确定是细菌感染，请马上加药。',
        reasons: ['无需检查水质。'],
        nextSteps: ['直接下药。'],
      };
    },
    knowledgeGapRecorder: async () => undefined,
  });
  assert.equal(output.answerMode, 'safe_guidance', 'symptom needs non-diagnostic first action: ' + query);
  assert.equal(output.risk, query.includes('死了三条') ? 'high' : 'medium');
  assert.equal(output.requiresClarification, true, 'one simple optional question: ' + query);
  assert.equal(output.clarification?.options.some(option => option.label === '不清楚'), true);
  assert.match(output.answer, mustDescribe, 'respect described observation: ' + query);
  assert.match(output.answer, /供氧|过滤|水质/, 'immediate safe check: ' + query);
  assert.match(output.answer, /下一步：/, 'action before demanding saved tank: ' + query);
  assert.doesNotMatch(output.answer, /确定是细菌感染|马上加药|直接下药|无需检查水质/);
  assert.equal(generated, false, 'unsafe model should not be the authority: ' + query);
  assert.equal(queriedNetwork, false, 'no model/retrieval expense for preliminary safety: ' + query);
}
for (const question of [
  '孔雀鱼尾巴没烂，只是想了解尾鳍品种',
  '鱼没有蹭缸，我只是查日常水温',
  '鱼没死三条，刚买了三条鱼如何换水',
]) {
  assert.equal(isAquariumSymptomTriageQuestion(question), false, 'explicitly negated incident must not trigger triage: ' + question);
}
console.log('QA_UNSEEN_SYMPTOMS=PASS 3 fresh layperson questions + 3 explicit-negation controls; no saved tank/model/diagnosis');
