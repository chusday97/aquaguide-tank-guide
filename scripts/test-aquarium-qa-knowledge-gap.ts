import assert from 'node:assert/strict';
import {
  buildAquariumQaKnowledgeGapObservation,
  normalizeAquariumQaKnowledgeGapTopic,
  recordAquariumQaKnowledgeGap,
} from '../apps/api/src/aquarium-qa-knowledge-gap';
import { runAquariumQaExternalEvidenceWithBailian } from '../apps/api/src/aquarium-qa-external-evidence-provider';
import { answerAquariumQuestion } from '../apps/api/src/aquarium-qa-answer-service';
import { buildApiConfig } from '../apps/api/src/config';

assert.equal(normalizeAquariumQaKnowledgeGapTopic('  鼠鱼「玻璃冲浪」？  '), '鼠鱼 玻璃冲浪');
assert.equal(normalizeAquariumQaKnowledgeGapTopic('HLLE: Marine Fish!'), 'hlle marine fish');
assert.equal(buildApiConfig({ AQUARIUM_QA_KNOWLEDGE_GAP_PERSISTENCE: 'enabled' } as NodeJS.ProcessEnv).aquariumQaKnowledgeGapPersistenceEnabled, true);
assert.equal(buildApiConfig({ AQUARIUM_QA_KNOWLEDGE_GAP_PERSISTENCE: 'disabled' } as NodeJS.ProcessEnv).aquariumQaKnowledgeGapPersistenceEnabled, false);
assert.equal(buildApiConfig({} as NodeJS.ProcessEnv).aquariumQaKnowledgeGapPersistenceEnabled, false);

const canonical = await runAquariumQaExternalEvidenceWithBailian(
  '孔雀鱼适合单养还是群养？',
  { fetchImpl: async () => { throw new Error('network must not run'); } },
);
assert.equal(buildAquariumQaKnowledgeGapObservation('孔雀鱼适合单养还是群养？', canonical), null);

const highMiss = await runAquariumQaExternalEvidenceWithBailian(
  '鱼身上有扩大中的溃疡和出血点，能不能直接按细菌性败血症下药？',
  { fetchImpl: async () => { throw new Error('synthetic network unavailable'); } },
);
const observation = buildAquariumQaKnowledgeGapObservation(
  '鱼身上有扩大中的溃疡和出血点，能不能直接按细菌性败血症下药？',
  highMiss,
);
assert.ok(observation);
assert.equal(observation.risk, 'high');
assert.equal(observation.retrievalOutcome, 'external_insufficient');

const rpcCalls: Array<{ name: string; args: Record<string, unknown> }> = [];
const persisted = await recordAquariumQaKnowledgeGap(observation, {
  enabled: true,
  client: {
    rpc: async (name: string, args: Record<string, unknown>) => {
      rpcCalls.push({ name, args });
      return {
        data: [{
          id: '11111111-1111-4111-8111-111111111111',
          occurrence_count: 3,
          promotion_status: 'queued_for_review',
          priority_score: 135,
        }],
        error: null,
      } as any;
    },
  } as any,
});
assert.equal(persisted.persisted, true);
assert.equal(rpcCalls.length, 1);
assert.equal(rpcCalls[0].name, 'record_aquarium_qa_knowledge_gap');
assert.equal(rpcCalls[0].args.p_risk, 'high');
assert.equal(rpcCalls[0].args.p_retrieval_outcome, 'external_insufficient');

const disabled = await recordAquariumQaKnowledgeGap(observation, {
  enabled: false,
  client: { rpc: async () => { throw new Error('must not call'); } } as any,
});
assert.deepEqual(disabled, { persisted: false, reason: 'disabled' });

const failed = await recordAquariumQaKnowledgeGap(observation, {
  enabled: true,
  client: { rpc: async () => ({ data: null, error: { message: 'missing migration' } } as any) } as any,
});
assert.deepEqual(failed, { persisted: false, reason: 'write_failed' });

let canonicalRecordCalls = 0;
await answerAquariumQuestion(
  { question: '孔雀鱼适合单养还是群养？' },
  {
    runtimeRunner: async () => canonical,
    knowledgeGapRecorder: async () => {
      canonicalRecordCalls += 1;
    },
    generator: async () => ({
      conclusion: '孔雀鱼有可用的 reviewed 社交行为资料。',
      reasons: [],
      nextSteps: [],
    }),
  },
);
assert.equal(canonicalRecordCalls, 0);

let missRecordCalls = 0;
const failClosedAnswer = await answerAquariumQuestion(
  { question: '鱼身上有扩大中的溃疡和出血点，能不能直接按细菌性败血症下药？' },
  {
    runtimeRunner: async () => highMiss,
    knowledgeGapRecorder: async () => {
      missRecordCalls += 1;
      throw new Error('synthetic persistence failure');
    },
  },
);
assert.equal(missRecordCalls, 1);
assert.equal(failClosedAnswer.answerMode, 'safe_guidance');
assert.ok(failClosedAnswer.answer.includes('当前没有足够的权威证据'));

console.log('Aquarium Q&A Knowledge Gap runtime PASS: deterministic normalization, canonical-hit no-record, miss outcome mapping, atomic RPC contract, and best-effort failure isolation preserved');
