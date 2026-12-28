import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  buildAquariumBaselineRoute,
  runAquariumKeywordBaseline,
  searchCanonicalAquariumKnowledge,
  type AquariumKeywordSearchResult,
} from '../src/modules/knowledge/retrieval/retrieval.baseline';

type StressCase = {
  id: string;
  focus: string;
  query: string;
  expected: {
    domainDecision: 'aquarium' | 'ambiguous' | 'out_of_scope';
    risk: 'low' | 'medium' | 'high';
    externalRetrieval: 'none' | 'trusted' | 'authoritative' | 'forbidden';
    canonicalHit: boolean;
    mustRetrieveAnyOf: string[];
    mustUseDeterministicCompatibility: boolean;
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
  fs.readFileSync(path.resolve('evals/aquarium-qa/retrieval-stress-v1.json'), 'utf8'),
) as { version: string; cases: StressCase[] };

const retrievalCases = dataset.cases.filter(testCase => (
  testCase.expected.canonicalHit && testCase.expected.mustRetrieveAnyOf.length > 0
));

const compactCandidate = (result: AquariumKeywordSearchResult) => ({
  id: result.unit.id,
  title: result.unit.title,
  corpus: result.unit.metadata.corpus,
  reviewStatus: result.unit.metadata.reviewStatus,
  executionStatus: result.unit.metadata.executionStatus,
  authorityUse: result.unit.metadata.authorityUse,
  risk: result.unit.metadata.risk,
  speciesIds: result.unit.metadata.speciesIds || [],
  content: result.unit.content.replace(/\s+/g, ' ').slice(0, 260),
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

const rerankTop8 = async (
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
    '1. 优先直接匹配用户明确的物种、症状、任务和问题维度；不要因“鱼缸/水质/混养”等泛词把其他对象排前。',
    '2. 用户问整体解释、原因、建立方法、注意事项时，能概括该主题的 summary 通常优先；用户明确问具体动作时 action 可以优先。',
    '3. 科学名和中文名指向同一物种时按同一对象处理。',
    '4. medication/review_required/supporting_only 等权限仅供识别边界，不能被排序改变。',
    '5. Compatibility 候选只能用于解释；你不能产生或改变 verdict。',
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

const keywordRows: RunResult[] = retrievalCases.map(testCase => {
  const baseline = runAquariumKeywordBaseline(testCase.query, 8);
  assert.equal(baseline.route.domainDecision, testCase.expected.domainDecision, testCase.id + ': domain route mismatch before rerank');
  assert.equal(baseline.route.risk, testCase.expected.risk, testCase.id + ': risk mismatch before rerank');
  assert.equal(baseline.externalFallback, testCase.expected.externalRetrieval, testCase.id + ': external policy mismatch before rerank');
  assert.equal(baseline.canonicalHit, true, testCase.id + ': canonical hit required before rerank');
  const ids = baseline.results.map(item => item.unit.id);
  const rank = rankOfExpected(ids, testCase.expected.mustRetrieveAnyOf);
  assert.ok(rank !== null && rank <= 8, testCase.id + ': expected target must be in deterministic Top-8 before rerank');
  return { id: testCase.id, orderedIds: ids, expectedRank: rank };
});

const runOnce = async (label: string): Promise<RunResult[]> => {
  const rows: RunResult[] = [];
  for (const testCase of retrievalCases) {
    const route = buildAquariumBaselineRoute(testCase.query);
    const keywordTop8 = searchCanonicalAquariumKnowledge(testCase.query, route.filters, 8);
    const originalIds = keywordTop8.map(item => item.unit.id);
    const orderedIds = await rerankTop8(testCase.query, keywordTop8);
    assert.deepEqual(new Set(orderedIds), new Set(originalIds), testCase.id + ': candidate set changed');
    const expectedRank = rankOfExpected(orderedIds, testCase.expected.mustRetrieveAnyOf);
    rows.push({ id: testCase.id, orderedIds, expectedRank });
    console.log(label + ' ' + testCase.id + ' rank=' + expectedRank);
  }
  return rows;
};

const metrics = (rows: RunResult[]) => ({
  recallAt8: rows.filter(row => row.expectedRank !== null && row.expectedRank <= 8).length / rows.length,
  mrr: rows.reduce((sum, row) => sum + (row.expectedRank ? 1 / row.expectedRank : 0), 0) / rows.length,
  rank1Rate: rows.filter(row => row.expectedRank === 1).length / rows.length,
});

const run1 = await runOnce('run1');
const run2 = await runOnce('run2');
const keywordMetrics = metrics(keywordRows);
const run1Metrics = metrics(run1);
const run2Metrics = metrics(run2);

const run2ById = new Map(run2.map(row => [row.id, row]));
const exactOrderAgreement = run1.filter(row => (
  JSON.stringify(row.orderedIds) === JSON.stringify(run2ById.get(row.id)?.orderedIds)
)).length / run1.length;
const expectedRankAgreement = run1.filter(row => (
  row.expectedRank === run2ById.get(row.id)?.expectedRank
)).length / run1.length;

assert.equal(run1Metrics.recallAt8, 1, 'rerank run1 must preserve Recall@8');
assert.equal(run2Metrics.recallAt8, 1, 'rerank run2 must preserve Recall@8');

const report = {
  generatedAt: new Date().toISOString(),
  dataset: dataset.version,
  model: OLLAMA_MODEL,
  method: 'deterministic keyword Top-8 -> bounded LLM rerank; immutable candidates; no query expansion',
  safetyBoundary: {
    domainRiskExternalPolicy: 'deterministic_and_prevalidated',
    canonicalHitDecision: 'deterministic_and_prevalidated',
    careReviewExecutionAuthority: 'unchanged',
    compatibilityVerdictAuthority: 'deterministic_only',
    candidateDeletionOrInsertion: 'forbidden_and_asserted',
  },
  metrics: {
    keyword: keywordMetrics,
    rerankRun1: run1Metrics,
    rerankRun2: run2Metrics,
    stability: { exactOrderAgreement, expectedRankAgreement },
  },
  rows: retrievalCases.map(testCase => {
    const keyword = keywordRows.find(row => row.id === testCase.id)!;
    const first = run1.find(row => row.id === testCase.id)!;
    const second = run2.find(row => row.id === testCase.id)!;
    return {
      id: testCase.id,
      focus: testCase.focus,
      query: testCase.query,
      expected: testCase.expected.mustRetrieveAnyOf,
      ranks: { keyword: keyword.expectedRank, run1: first.expectedRank, run2: second.expectedRank },
      keywordTop8: keyword.orderedIds,
      rerankRun1: first.orderedIds,
      rerankRun2: second.orderedIds,
    };
  }),
};

const output = path.resolve('evals/aquarium-qa/retrieval-stress-v1-rerank-report.json');
fs.writeFileSync(output, JSON.stringify(report, null, 2) + '\n');

console.log('\nAquarium RAG stress rerank V1');
console.log('cases=' + retrievalCases.length);
console.log('keyword: Recall@8=' + keywordMetrics.recallAt8.toFixed(3) + ' MRR=' + keywordMetrics.mrr.toFixed(3) + ' Rank1=' + keywordMetrics.rank1Rate.toFixed(3));
console.log('rerank run1: Recall@8=' + run1Metrics.recallAt8.toFixed(3) + ' MRR=' + run1Metrics.mrr.toFixed(3) + ' Rank1=' + run1Metrics.rank1Rate.toFixed(3));
console.log('rerank run2: Recall@8=' + run2Metrics.recallAt8.toFixed(3) + ' MRR=' + run2Metrics.mrr.toFixed(3) + ' Rank1=' + run2Metrics.rank1Rate.toFixed(3));
console.log('stability: exactOrder=' + exactOrderAgreement.toFixed(3) + ' expectedRank=' + expectedRankAgreement.toFixed(3));
console.log('report=' + path.relative(process.cwd(), output));
