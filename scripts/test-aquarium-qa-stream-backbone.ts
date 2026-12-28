import assert from 'node:assert/strict';
import { answerAquariumQuestionStream } from '../apps/api/src/aquarium-qa-stream-backbone';

const makeSseResponse = (chunks: string[]): Response => {
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ choices: [{ delta: { content: chunk } }] })}\n\n`));
      }
      controller.enqueue(encoder.encode('data: [DONE]\n\n'));
      controller.close();
    },
  });
  return new Response(stream, {
    status: 200,
    headers: { 'Content-Type': 'text/event-stream; charset=utf-8' },
  });
};

const run = async () => {
  // 1. Red-Line #1: Electrical danger short-circuits without calling any LLM
  {
    let fetchCalled = false;
    const stages: string[] = [];
    const tokens: string[] = [];
    const res = await answerAquariumQuestionStream(
      { question: '加热棒爆裂还冒烟了，我能直接用手拔插头吗？' },
      {
        onProgress: s => stages.push(s),
        onToken: t => tokens.push(t),
        fetchImpl: (async () => {
          fetchCalled = true;
          throw new Error('should not call LLM');
        }) as typeof fetch,
      },
    );
    assert.equal(fetchCalled, false, 'Electrical danger must not call LLM');
    assert.equal(res.answerMode, 'safe_guidance');
    assert.equal(res.risk, 'high');
    assert.ok(res.answer.includes('严禁湿手'));
    assert.deepEqual(stages, ['intake', 'answer']);
    assert.equal(tokens.join(''), res.answer);
  }

  // 2. Red-Line #2: Out-of-scope short-circuits without calling any LLM
  {
    let fetchCalled = false;
    const res = await answerAquariumQuestionStream(
      { question: '帮我写一份明天的股票投资计划和宏观经济分析' },
      {
        fetchImpl: (async () => {
          fetchCalled = true;
          throw new Error('should not call LLM');
        }) as typeof fetch,
      },
    );
    assert.equal(fetchCalled, false, 'Out-of-scope must not call LLM');
    assert.equal(res.answerMode, 'out_of_scope');
    assert.equal(res.risk, 'low');
  }

  // 3. Single-pass streaming strips <think>...</think> even when split across chunks
  {
    const stages: string[] = [];
    const tokens: string[] = [];
    const res = await answerAquariumQuestionStream(
      {
        question: '红莲灯和迷你鹦鹉能混养吗？',
        context: { aquariumSummary: '60×30×36cm 草缸，水温 25℃' },
      },
      {
        onProgress: s => stages.push(s),
        onToken: t => tokens.push(t),
        providers: [{ baseUrl: 'https://mock.local/v1', apiKey: 'k', model: 'mock-model' }],
        fetchImpl: (async () =>
          makeSseResponse([
            '<thi',
            'nk>internal chain of thought</thi',
            'nk>不建议直接混养，',
            '迷你鹦鹉有领地攻击性，',
            '容易追咬红莲灯。',
          ])) as typeof fetch,
      },
    );
    assert.deepEqual(stages, ['intake', 'knowledge', 'answer']);
    assert.equal(res.answer, '不建议直接混养，迷你鹦鹉有领地攻击性，容易追咬红莲灯。');
    assert.equal(tokens.join(''), res.answer);
    assert.ok(!res.answer.includes('internal chain'), 'Must strip split <think> tags');
    assert.ok(res.suggestedActions.some(a => a.type === 'open_compatibility'));
  }

  // 4. Red-Line #3: Post-stream medication dosing guard appends safety note
  {
    const tokens: string[] = [];
    const res = await answerAquariumQuestionStream(
      { question: '鱼得了白点病怎么办？' },
      {
        onToken: t => tokens.push(t),
        providers: [{ baseUrl: 'https://mock.local/v1', apiKey: 'k', model: 'mock-model' }],
        fetchImpl: (async () =>
          makeSseResponse(['可以尝试下亚甲基蓝 2 ppm 并配合升温打氧。'])) as typeof fetch,
      },
    );
    assert.ok(res.answer.includes('安全提示：'), 'Must append medication safety red-line');
    assert.equal(tokens.join(''), res.answer);
  }

  // 5. Provider failover: primary 500 falls back to secondary cleanly
  {
    let attempts = 0;
    const res = await answerAquariumQuestionStream(
      { question: '鱼缸水浑浊怎么处理？' },
      {
        providers: [
          { baseUrl: 'https://primary.local/v1', apiKey: 'k1', model: 'm1' },
          { baseUrl: 'https://backup.local/v1', apiKey: 'k2', model: 'm2' },
        ],
        fetchImpl: (async (url: string | URL | Request) => {
          attempts += 1;
          if (String(url).includes('primary.local')) {
            return new Response('Upstream error', { status: 503 });
          }
          return makeSseResponse(['先停喂两天并检测氨氮，再少量换水。']);
        }) as typeof fetch,
      },
    );
    assert.equal(attempts, 2);
    assert.equal(res.answer, '先停喂两天并检测氨氮，再少量换水。');
  }

  console.log('AQUARIUM_QA_STREAM_BACKBONE_CONTRACT=PASS (5/5 scenarios)');
};

run().catch(err => {
  console.error(err);
  process.exit(1);
});
