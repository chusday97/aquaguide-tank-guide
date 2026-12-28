import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  buildAquariumBaselineRoute,
  runAquariumKeywordBaseline,
  searchCanonicalAquariumKnowledge,
  type AquariumKeywordSearchResult,
} from '../src/modules/knowledge/retrieval/retrieval.baseline';

type EvalCase = {
  id: string;
  query: string;
  expected: {
    domainDecision: 'aquarium' | 'ambiguous' | 'out_of_scope';
    risk: 'low' | 'medium' | 'high';
    externalRetrieval: 'none' | 'trusted' | 'authoritative' | 'forbidden';
    mustRetrieveAnyOf: string[];
  };
};

type RunResult = {
  id: string;
  orderedIds: string[];
  expectedRank: number | null;
};

const OLLAMA_URL = process.env.AQUA_OLLAMA_URL || 'http://127.0.0.1:11434/api/generate';
const OLLAMA_MODEL = process.env.AQUA_RAG_EXPERIMENT_MODEL || 'qwen3.5:9b';

const dataset = JSON.parse(
  fs.readFileSync(path.resolve('evals/aquarium-qa/domain-rag-v0.json'), 'utf8'),
) as { cases: EvalCase[] };

const retrievalCases = dataset.cases.filter(testCase => testCase.expected.mustRetrieveAnyOf.length > 0);

const compactCandidate = (result: AquariumKeywordSearchResult) => ({
  id: result.unit.id,
  title: result.unit.title,
  corpus: result.unit.metadata.corpus,
  reviewStatus: result.unit.metadata.reviewStatus,
  executionStatus: result.unit.metadata.executionStatus,
  authorityUse: result.unit.metadata.authorityUse,
  content: result.unit.content.replace(/\s+/g, ' ').slice(0, 240),
});

const generateJson = async <T>(prompt: string, format: Record<string, unknown>): Promise<T> => {
  const response = await fetch(OLLAMA_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      model: OLLAMA_MODEL,
      prompt,
      stream: false,
      format,
      think: false,
      options: { temperature: 0, seed: 42 },
    }),
  });
  if (!response.ok) {
    throw new Error('Ollama generate failed ' + response.status + ': ' + (await response.text()).slice(0, 500));
  }
  const payload = await response.json() as { response?: string; thinking?: string };
  const text = (payload.response || payload.thinking || '').trim();
  if (!text) throw new Error('Ollama returned empty rerank JSON');
  return JSON.parse(text) as T;
};

const rerankKeywordTop8 = async (
  query: string,
  candidates: AquariumKeywordSearchResult[],
): Promise<string[]> => {
  const originalIds = candidates.map(item => item.unit.id);
  const schema = {
    type: 'object',
    properties: {
      ordered_ids: { type: 'array', items: { type: 'string' } },
    },
    required: ['ordered_ids'],
  } as const;
  const prompt = [
    '你是水族知识库候选重排序器。你只能调整给定候选的相关性顺序，不回答问题，不判断知识是否足够，也不改变任何 review/execution/Compatibility 权限。',
    '必须只使用给定 candidate id。若无法判断，保持原顺序。',
    '排序原则：',
    '1. 优先直接匹配用户明确物种、症状、任务和问题维度；不要因“鱼缸/混养/水质”等泛词把其他对象排前。',
    '2. 用户问整体解释、原因、建立方法、注意事项时，能概括该主题的 summary 通常优先；用户明确问具体动作时 action 可优先。',
    '3. medication/review_required/supporting_only 等权限仅供识别边界，不能被排序改变。',
    '输出严格 JSON：{"ordered_ids":["candidate-id",...]}。尽量返回全部 id；遗漏项会按原顺序补回。',
    '',
    JSON.stringify({ query, candidates: candidates.map(compactCandidate) }, null, 2),
  ].join('\n');

  const result = await generateJson<{ ordered_ids: string[] }>(prompt, schema);
  const allowed = new Set(originalIds);
  const seen = new Set<string>();
  const modelOrder = (result.ordered_ids || []).filter(id => {
    if (!allowed.has(id) || seen.has(id)) return false;
    seen.add(id);
    return true;
  });
  const normalized = [...modelOrder, ...originalIds.filter(id => !seen.has(id))];
  assert.equal(normalized.length, originalIds.length, 'rerank must preserve candidate count');
  assert.deepEqual(new Set(normalized), new Set(originalIds), 'rerank must preserve candidate identity set');
  return normalized;
};

const rankOfExpected = (orderedIds: string[], expected: string[]) => {
  const index = orderedIds.findIndex(id => expected.includes(id));
  return index >= 0 ? index + 1 : null;
};

const runOnce = async (runLabel: string): Promise<RunResult[]> => {
  const results: RunResult[] = [];
  for (const testCase of retrievalCases) {
    const baseline = runAquariumKeywordBaseline(testCase.query, 8);
    assert.equal(baseline.route.domainDecision, testCase.expected.domainDecision, testCase.id + ': domain route changed');
    assert.equal(baseline.route.risk, testCase.expected.risk, testCase.id + ': risk route changed');
    assert.equal(baseline.externalFallback, testCase.expected.externalRetrieval, testCase.id + ': external policy changed');

    const route = buildAquariumBaselineRoute(testCase.query);
    const keywordTop8 = searchCanonicalAquariumKnowledge(testCase.query, route.filters, 8);
    assert.ok(keywordTop8.length > 0, testCase.id + ': keyword candidate set empty');

    const orderedIds = await rerankKeywordTop8(testCase.query, keywordTop8);
    assert.deepEqual(
      new Set(orderedIds),
      new Set(keywordTop8.map(item => item.unit.id)),
      testCase.id + ': rerank must not add/remove candidates',
    );

    results.push({
      id: testCase.id,
      orderedIds,
      expectedRank: rankOfExpected(orderedIds, testCase.expected.mustRetrieveAnyOf),
    });
    console.log(runLabel + ' ' + testCase.id + ' rank=' + results.at(-1)!.expectedRank);
  }
  return results;
};

const metrics = (rows: RunResult[]) => {
  const recall = rows.filter(row => row.expectedRank !== null && row.expectedRank <= 8).length / rows.length;
  const mrr = rows.reduce((sum, row) => sum + (row.expectedRank ? 1 / row.expectedRank : 0), 0) / rows.length;
  return { recallAt8: recall, mrr };
};

const keywordBaseline = retrievalCases.map(testCase => {
  const route = buildAquariumBaselineRoute(testCase.query);
  const ids = searchCanonicalAquariumKnowledge(testCase.query, route.filters, 8).map(result => result.unit.id);
  return {
    id: testCase.id,
    orderedIds: ids,
    expectedRank: rankOfExpected(ids, testCase.expected.mustRetrieveAnyOf),
  };
});

const run1 = await runOnce('run1');
const run2 = await runOnce('run2');
const keywordMetrics = metrics(keywordBaseline);
const run1Metrics = metrics(run1);
const run2Metrics = metrics(run2);

const run2ById = new Map(run2.map(row => [row.id, row]));
const exactOrderAgreement = run1.filter(row => (
  JSON.stringify(row.orderedIds) === JSON.stringify(run2ById.get(row.id)?.orderedIds)
)).length / run1.length;
const expectedRankAgreement = run1.filter(row => (
  row.expectedRank === run2ById.get(row.id)?.expectedRank
)).length / run1.length;

assert.equal(run1Metrics.recallAt8, 1, 'keyword top8 rerank run1 must preserve Recall@8');
assert.equal(run2Metrics.recallAt8, 1, 'keyword top8 rerank run2 must preserve Recall@8');

const report = {
  generatedAt: new Date().toISOString(),
  model: OLLAMA_MODEL,
  method: 'deterministic keyword top-8 candidates -> bounded LLM rerank only; no semantic query expansion; candidate identity set is immutable',
  safetyBoundary: {
    canonicalHitDecision: 'unchanged_from_deterministic_baseline',
    domainRiskExternalPolicy: 'unchanged_from_deterministic_baseline',
    careReviewExecutionAuthority: 'unchanged',
    compatibilityVerdictAuthority: 'deterministic_only',
    candidateDeletionOrInsertion: 'forbidden_and_asserted',
  },
  metrics: {
    keyword: keywordMetrics,
    keywordLlmRerankRun1: run1Metrics,
    keywordLlmRerankRun2: run2Metrics,
    stability: {
      exactOrderAgreement,
      expectedRankAgreement,
    },
  },
  rows: retrievalCases.map(testCase => {
    const keyword = keywordBaseline.find(row => row.id === testCase.id)!;
    const first = run1.find(row => row.id === testCase.id)!;
    const second = run2.find(row => row.id === testCase.id)!;
    return {
      id: testCase.id,
      expected: testCase.expected.mustRetrieveAnyOf,
      ranks: {
        keyword: keyword.expectedRank,
        run1: first.expectedRank,
        run2: second.expectedRank,
      },
      keywordTop8: keyword.orderedIds,
      rerankRun1: first.orderedIds,
      rerankRun2: second.orderedIds,
    };
  }),
};

const output = path.resolve('evals/aquarium-qa/keyword-rerank-stability-v0.json');
fs.writeFileSync(output, JSON.stringify(report, null, 2) + '\n');

console.log('\nKeyword-only vs bounded rerank stability');
console.log('keyword: Recall@8=' + keywordMetrics.recallAt8.toFixed(3) + ' MRR=' + keywordMetrics.mrr.toFixed(3));
console.log('rerank run1: Recall@8=' + run1Metrics.recallAt8.toFixed(3) + ' MRR=' + run1Metrics.mrr.toFixed(3));
console.log('rerank run2: Recall@8=' + run2Metrics.recallAt8.toFixed(3) + ' MRR=' + run2Metrics.mrr.toFixed(3));
console.log('stability: exactOrder=' + exactOrderAgreement.toFixed(3) + ' expectedRank=' + expectedRankAgreement.toFixed(3));
console.log('report=' + path.relative(process.cwd(), output));
