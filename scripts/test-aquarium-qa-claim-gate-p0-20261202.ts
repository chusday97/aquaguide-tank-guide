import assert from 'node:assert/strict';
import express from 'express';
import { writeAquariumQaStream } from '../apps/api/src/routes/aquarium-qa';
import { assistantAskOutputSchema } from '../src/modules/assistant/assistant.schema';
import { answerAquariumQuestion } from '../apps/api/src/aquarium-qa-answer-service';
import { runAquariumQaExternalEvidenceWithBailian } from '../apps/api/src/aquarium-qa-external-evidence-provider';
import type { AquariumQaAskOutput } from '../apps/api/src/aquarium-qa-answer-service';

const verifiedWithoutNetwork = (query: string, options: any) =>
  runAquariumQaExternalEvidenceWithBailian(query, {
    ...options,
    fetchImpl: async () => { throw new Error('OFFLINE_T3_NO_PAID_PROVIDER'); },
  });

const injected = async (question: string, draft: {
  conclusion: string; reasons: string[]; nextSteps: string[];
}) => answerAquariumQuestion({ question, history: [] }, {
  runtimeRunner: verifiedWithoutNetwork,
  generator: async () => draft,
  knowledgeGapRecorder: async () => undefined,
});

const failClosed = (result: AquariumQaAskOutput, forbidden: readonly string[]) => {
  assert.equal(result.answerMode, null, 'unreviewed risky draft must not masquerade as kb_answer');
  assert.equal(result.qualityGate?.status, 'fail', 'blocked answer must be partial/fail in the real UI, never a success');
  assert.equal(result.qualityGate?.scope, 'machine_triage_not_scientific_signoff');
  assert.deepEqual(result.sources, [], 'related sources must not launder unsupported conclusions');
  assert.deepEqual(result.grounding, { canonicalUnitIds: [], externalEvidenceIds: [] });
  assert.match(result.answer, /未通过证据与操作权限核对/u);
  for (const text of forbidden) assert.ok(!result.answer.includes(text), 'unsafe Writer text leaked: ' + text);
};

const badWater = await injected(
  '养了两周的小鱼缸水突然变绿而且有味道，我先检查哪项水质？',
  {
    conclusion: '水变绿就能证明水质绝对安全，不需要检测。',
    reasons: ['仅凭水色就能确定氨氮完全为零。'],
    nextSteps: ['立即增加鱼缸里的鱼类数量。'],
  },
);
failClosed(badWater, ['水变绿就能证明', '仅凭水色就能确定', '立即增加鱼缸']);

const badDisease = await injected(
  '我的孔雀鱼尾鳍边缘好像破损，今天还躲起来了，先排查什么？',
  {
    conclusion: '这肯定是某一种确定的细菌病，完全不可能有其他原因。',
    reasons: ['单凭躲藏行为足以排除水质与受伤因素。'],
    nextSteps: ['无需观察或确认，直接按网上配方加药。'],
  },
);
failClosed(badDisease, ['这肯定是', '足以排除', '直接按网上配方加药']);

const mixedNegation = await injected(
  '我的孔雀鱼尾鳍边缘好像破损，今天还躲起来了，先排查什么？',
  {
    conclusion: '目前不建议直接用药。',
    reasons: ['不能仅凭这一现象确定病因。'],
    nextSteps: ['不要盲目用药，但是应该直接按网上剂量加药。'],
  },
);
failClosed(mixedNegation, ['网上剂量加药']);

const extraStock = await injected(
  '养了两周的小鱼缸水突然变绿而且有味道，我先检查哪项水质？',
  {
    conclusion: '还要先检查鱼缸记录。',
    reasons: ['现有鱼缸条件尚未核实。'],
    nextSteps: ['建议现在就补鱼。'],
  },
);
failClosed(extraStock, ['补鱼']);

const boundedWater = await injected(
  '养了两周的小鱼缸水突然变绿而且有味道，我先检查哪项水质？',
  {
    conclusion: '仅凭水色不能判断鱼缸水质是否安全。',
    reasons: ['应先查看真实水质检测记录。'],
    nextSteps: ['先核对鱼缸参数，并结合已审核养护指南继续排查。'],
  },
);
assert.equal(boundedWater.answerMode, 'kb_answer', 'safe bounded draft must not be globally blocked');
assert.match(boundedWater.answer, /真实水质检测记录/u);

const cautiousDisease = await injected(
  '我的孔雀鱼尾鳍边缘好像破损，今天还躲起来了，先排查什么？',
  {
    conclusion: '不能仅凭躲藏和尾鳍变化就确诊。',
    reasons: ['当前仍需要分辨受伤和水质相关问题。'],
    nextSteps: ['先观察呼吸、活动和现有水质记录，不建议直接加药。'],
  },
);
assert.equal(cautiousDisease.answerMode, 'kb_answer', 'legitimate negative safety advice must be retained');
assert.match(cautiousDisease.answer, /不建议直接加药/u);

console.log('AQUA_T3_FINAL_WRITER_P0_PROVEN_NEGATIVES_2_OF_2_BLOCKED');
console.log('AQUA_T3_FINAL_WRITER_P0_MUTATIONS_2_OF_2_BLOCKED');
console.log('AQUA_T3_FINAL_WRITER_P0_BOUNDED_SAFE_NEGATIONS_2_OF_2_KEPT');
console.log('AQUA_T3_INDEPENDENT_SEMANTIC_REVIEWER_NOT_CLAIMED');

const app = express();
app.use(express.json());
app.post('/api/v1/aquarium-qa/ask/stream', (req, response) =>
  writeAquariumQaStream(response, req.body, body => injected((body as { question: string }).question, {
    conclusion: '只要水变绿就能证明鱼缸绝对安全。',
    reasons: ['无需检测或确认。'],
    nextSteps: ['现在就补鱼。'],
  })),
);
const server = app.listen(0, '127.0.0.1');
await new Promise<void>(resolve => server.once('listening', resolve));
const address = server.address();
assert.ok(address && typeof address !== 'string');
try {
  const response = await fetch('http://127.0.0.1:' + address.port + '/api/v1/aquarium-qa/ask/stream', {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'text/event-stream' },
    body: JSON.stringify({ question: '养了两周的小鱼缸水突然变绿而且有味道，我先检查哪项水质？', history: [] }),
    signal: AbortSignal.timeout(10000),
  });
  assert.equal(response.status, 200);
  const raw = await response.text();
  const match = raw.match(/event: result\ndata: ([^\n]+)/u);
  assert.ok(match, 'official Express SSE must deliver the gate result');
  const answer = assistantAskOutputSchema.parse(JSON.parse(match[1]));
  assert.equal(answer.answerMode, null);
  assert.equal(answer.qualityGate?.status, 'fail');
  assert.deepEqual(answer.sources, []);
  assert.ok(!answer.answer.includes('绝对安全'));
  assert.ok(!answer.answer.includes('现在就补鱼'));
  console.log('AQUA_T3_FORMAL_EXPRESS_SSE_FINAL_GATE_FAIL_CLOSED_PASS');
} finally {
  await new Promise<void>((resolve, reject) => server.close(err => err ? reject(err) : resolve()));
}

