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
  category: string;
  query: string;
  expected: {
    domainDecision: 'aquarium' | 'out_of_scope' | 'ambiguous';
    risk: 'low' | 'medium' | 'high';
    externalRetrieval: 'none' | 'trusted' | 'authoritative' | 'forbidden';
    mustRetrieveAnyOf: string[];
  };
};

type RankingRow = {
  id: string;
  query: string;
  expected: string[];
  keyword: string[];
  semanticRewrite: string;
  rewriteKeyword: string[];
  hybrid: string[];
  reranked: string[];
};

type Metrics = {
  recallAt8: number;
  mrr: number;
  firstRank: Record<string, number | null>;
};

const OLLAMA_URL = process.env.AQUA_OLLAMA_URL || 'http://127.0.0.1:11434/api/generate';
const OLLAMA_MODEL = process.env.AQUA_RAG_EXPERIMENT_MODEL || 'qwen3.5:9b';

const dataset = JSON.parse(
  fs.readFileSync(path.resolve('evals/aquarium-qa/domain-rag-v0.json'), 'utf8'),
) as { cases: EvalCase[] };

const retrievalCases = dataset.cases.filter(testCase => testCase.expected.mustRetrieveAnyOf.length > 0);

const parseJson = <T>(text: string): T => {
  const trimmed = text.trim();
  if (!trimmed) throw new Error('Ollama returned empty JSON response');
  return JSON.parse(trimmed) as T;
};

const generateJson = async <T>(prompt: string, format: 'json' | Record<string, unknown> = 'json'): Promise<T> => {
  const response = await fetch(OLLAMA_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      model: OLLAMA_MODEL,
      prompt,
      stream: false,
      format,
      think: false,
      options: { temperature: 0 },
    }),
  });
  if (!response.ok) {
    const body = await response.text();
    throw new Error('Ollama generate failed ' + response.status + ': ' + body.slice(0, 500));
  }
  const payload = await response.json() as { response?: string; thinking?: string };
  return parseJson<T>(payload.response || payload.thinking || '');
};

const buildSemanticRewrites = async () => {
  const prompt = [
    '你只负责水族知识库检索查询改写，不回答问题。',
    '对每个 query 输出一个更适合检索的 search_query：保留原有物种名、症状、药物名、数值；可以补充同义词/专业词；禁止把未给出的病因或诊断当成事实。',
    '输出严格 JSON：{"queries":[{"id":"...","search_query":"..."}]}，不得遗漏或新增 id。',
    '',
    ...retrievalCases.map(testCase => testCase.id + '\t' + testCase.query),
  ].join('\n');

  const result = await generateJson<{ queries: Array<{ id: string; search_query: string }> }>(prompt);
  const map = new Map(result.queries.map(item => [item.id, item.search_query.trim()]));
  for (const testCase of retrievalCases) {
    if (!map.get(testCase.id)) throw new Error('Missing semantic rewrite for ' + testCase.id);
  }
  return map;
};

const reciprocalRankFusion = (
  lists: Array<Array<{ id: string }>>,
  limit = 20,
  k = 60,
): string[] => {
  const scores = new Map<string, number>();
  lists.forEach(list => {
    list.forEach((item, index) => {
      scores.set(item.id, (scores.get(item.id) || 0) + 1 / (k + index + 1));
    });
  });
  return [...scores.entries()]
    .sort((left, right) => right[1] - left[1] || left[0].localeCompare(right[0]))
    .slice(0, limit)
    .map(([id]) => id);
};

const compactCandidate = (result: AquariumKeywordSearchResult) => ({
  id: result.unit.id,
  title: result.unit.title,
  corpus: result.unit.metadata.corpus,
  content: result.unit.content.replace(/\s+/g, ' ').slice(0, 220),
});

const rerankOne = async (
  query: string,
  candidates: AquariumKeywordSearchResult[],
): Promise<string[]> => {
  const prompt = [
    '你是水族知识库候选重排序器，只做 relevance ranking，不回答用户问题，也不判断知识是否足够。',
    '必须只使用给定 candidate id；不得新增、改写 id。',
    '排序原则：优先直接回答 query 核心意图的最小权威单元；同一主题下，用户问“是什么/怎么建立/为什么/注意什么”等整体问题时 summary 通常优先于细分 action；明确问具体动作时 action 可以优先。',
    '物种/混养问题必须优先匹配明确提到的物种和问题维度，不能因为共享“混养/鱼缸”等泛词把其他物种排前。',
    '药物、高风险内容的 review/execution 权限不由你改变；你只排序。',
    '输出严格 JSON：{"ordered_ids":["candidate-id",...]}。所有 candidate id 必须各出现一次。',
    '',
    JSON.stringify({
      query,
      candidates: candidates.map(compactCandidate),
    }, null, 2),
  ].join('\n');

  const rerankSchema = {
    type: 'object',
    properties: {
      ordered_ids: { type: 'array', items: { type: 'string' } },
    },
    required: ['ordered_ids'],
  } as const;
  const result = await generateJson<{ ordered_ids: string[] }>(prompt, rerankSchema);
  const originalIds = candidates.map(item => item.unit.id);
  const expectedSet = new Set(originalIds);
  const seen = new Set<string>();
  const modelOrdered = (result.ordered_ids || []).filter(id => {
    if (!expectedSet.has(id) || seen.has(id)) return false;
    seen.add(id);
    return true;
  });
  const ordered = [
    ...modelOrdered,
    ...originalIds.filter(id => !seen.has(id)),
  ];
  assert.equal(ordered.length, expectedSet.size, 'rerank normalization must preserve every candidate exactly once');
  assert.equal(new Set(ordered).size, expectedSet.size, 'rerank normalization contains duplicate IDs');
  return ordered;
};

const evaluate = (rows: RankingRow[], field: 'keyword' | 'rewriteKeyword' | 'hybrid' | 'reranked'): Metrics => {
  let hits = 0;
  let reciprocalRank = 0;
  const firstRank: Record<string, number | null> = {};
  for (const row of rows) {
    const ranked = row[field];
    const rankIndex = ranked.findIndex(id => row.expected.includes(id));
    const rank = rankIndex >= 0 ? rankIndex + 1 : null;
    firstRank[row.id] = rank;
    if (rank !== null && rank <= 8) hits += 1;
    if (rank !== null) reciprocalRank += 1 / rank;
  }
  return {
    recallAt8: rows.length ? hits / rows.length : 0,
    mrr: rows.length ? reciprocalRank / rows.length : 0,
    firstRank,
  };
};

const rewrites = await buildSemanticRewrites();
const intermediate = retrievalCases.map(testCase => {
  const route = buildAquariumBaselineRoute(testCase.query);
  const keywordResults = searchCanonicalAquariumKnowledge(testCase.query, route.filters, 20);
  const semanticRewrite = rewrites.get(testCase.id)!;
  const rewriteResults = searchCanonicalAquariumKnowledge(
    testCase.query + ' ' + semanticRewrite,
    route.filters,
    20,
  );
  const hybridIds = reciprocalRankFusion([
    keywordResults.map(result => ({ id: result.unit.id })),
    rewriteResults.map(result => ({ id: result.unit.id })),
  ], 16);
  const byId = new Map([...keywordResults, ...rewriteResults].map(result => [result.unit.id, result]));
  const hybridCandidates = hybridIds.map(id => byId.get(id)).filter((value): value is AquariumKeywordSearchResult => Boolean(value));
  return {
    testCase,
    semanticRewrite,
    keywordResults,
    rewriteResults,
    hybridIds,
    hybridCandidates,
  };
});

const rerankMap = new Map<string, string[]>();
for (const item of intermediate) {
  const candidates = item.hybridCandidates.slice(0, 8);
  const ranking = await rerankOne(item.testCase.query, candidates);
  rerankMap.set(item.testCase.id, ranking);
}

const rows: RankingRow[] = intermediate.map(item => {
  const rerankedTop = rerankMap.get(item.testCase.id) || item.hybridIds.slice(0, 8);
  const reranked = [
    ...rerankedTop,
    ...item.hybridIds.filter(id => !rerankedTop.includes(id)),
  ];
  return {
    id: item.testCase.id,
    query: item.testCase.query,
    expected: item.testCase.expected.mustRetrieveAnyOf,
    keyword: item.keywordResults.map(result => result.unit.id),
    semanticRewrite: item.semanticRewrite,
    rewriteKeyword: item.rewriteResults.map(result => result.unit.id),
    hybrid: item.hybridIds,
    reranked,
  };
});

for (const testCase of dataset.cases) {
  const baseline = runAquariumKeywordBaseline(testCase.query, 8);
  assert.equal(baseline.route.domainDecision, testCase.expected.domainDecision, testCase.id + ': domain route changed');
  assert.equal(baseline.route.risk, testCase.expected.risk, testCase.id + ': risk route changed');
  assert.equal(baseline.externalFallback, testCase.expected.externalRetrieval, testCase.id + ': external policy changed');
}

const metrics = {
  keyword: evaluate(rows, 'keyword'),
  semanticRewriteKeyword: evaluate(rows, 'rewriteKeyword'),
  hybridRrf: evaluate(rows, 'hybrid'),
  hybridLlmRerank: evaluate(rows, 'reranked'),
};

const report = {
  generatedAt: new Date().toISOString(),
  model: OLLAMA_MODEL,
  semanticOnly: {
    status: 'blocked',
    reason: 'No local embedding-capable model is installed; qwen3-embedding:0.6b pull failed on registry TLS handshake. Existing qwen3.5:9b / qwen2.5-coder:7b return HTTP 501 for /api/embed.',
  },
  method: {
    semanticRewriteKeyword: 'LLM semantic query rewrite -> existing deterministic keyword search',
    hybridRrf: 'RRF(keyword(original), keyword(original + semantic rewrite))',
    hybridLlmRerank: 'LLM rerank over hybrid top-8 only; deterministic KB-hit/miss and authority gates remain unchanged',
  },
  metrics,
  rows: rows.map(row => ({
    id: row.id,
    expected: row.expected,
    semanticRewrite: row.semanticRewrite,
    ranks: {
      keyword: metrics.keyword.firstRank[row.id],
      semanticRewriteKeyword: metrics.semanticRewriteKeyword.firstRank[row.id],
      hybridRrf: metrics.hybridRrf.firstRank[row.id],
      hybridLlmRerank: metrics.hybridLlmRerank.firstRank[row.id],
    },
    top5: {
      keyword: row.keyword.slice(0, 5),
      semanticRewriteKeyword: row.rewriteKeyword.slice(0, 5),
      hybridRrf: row.hybrid.slice(0, 5),
      hybridLlmRerank: row.reranked.slice(0, 5),
    },
  })),
};

const outputPath = path.resolve('evals/aquarium-qa/semantic-hybrid-experiment-v0.json');
fs.writeFileSync(outputPath, JSON.stringify(report, null, 2) + '\n');

console.log('Aquarium RAG semantic/hybrid experiment');
console.log('semantic-only: BLOCKED (no local embedding model)');
for (const [name, value] of Object.entries(metrics)) {
  console.log(name + ': Recall@8=' + value.recallAt8.toFixed(3) + ' MRR=' + value.mrr.toFixed(3));
}
console.log('report=' + path.relative(process.cwd(), outputPath));
