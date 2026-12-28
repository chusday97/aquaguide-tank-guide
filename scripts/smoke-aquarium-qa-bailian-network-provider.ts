import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import {
  buildAquariumQaNetworkProviderConfig,
  runAquariumQaExternalEvidenceWithBailian,
} from '../apps/api/src/aquarium-qa-external-evidence-provider';

dotenv.config({ path: '.env.local', override: false, quiet: true });

const config = buildAquariumQaNetworkProviderConfig(process.env);
assert.ok(config.apiKey, 'live smoke requires configured AI_API_KEY/AQUARIUM_QA_RESEARCH_AI_API_KEY');
assert.ok(config.baseUrl, 'live smoke requires configured AI_BASE_URL');
assert.ok(config.model, 'live smoke requires configured AI_MODEL');

const positiveCases = [
  {
    id: 'live-low-fish-sleep',
    query: '鱼晚上会睡觉吗，关灯后不动正常吗？',
    expectedRequiredTier: 'trusted',
  },
  {
    id: 'live-high-hlle',
    query: '海水鱼头部和侧线出现侵蚀，像HLLE，这种情况应该先排查什么？',
    expectedRequiredTier: 'authoritative',
  },
] as const;

const rows: Array<Record<string, unknown>> = [];
for (const testCase of positiveCases) {
  const result = await runAquariumQaExternalEvidenceWithBailian(
    testCase.query,
    { config, maxExternalResults: 5 },
  );
  assert.equal(result.providerDiagnostics.status, 'completed', testCase.id + ': provider');
  assert.equal(
    result.providerDiagnostics.requiredTier,
    testCase.expectedRequiredTier,
    testCase.id + ': required tier',
  );
  assert.ok(
    result.providerDiagnostics.sourceFetches.some(source => source.status === 'verified'),
    testCase.id + ': at least one source must be server-verified',
  );
  assert.equal(result.runtime.outcome.status, 'supported', testCase.id + ': evidence outcome');
  assert.equal(result.runtime.resolved.answerMode, 'evidence_answer', testCase.id + ': answer mode');
  assert.ok(result.runtime.evidence.length > 0, testCase.id + ': qualifying evidence required');
  if (testCase.expectedRequiredTier === 'authoritative') {
    assert.ok(
      result.runtime.evidence.every(item => item.sourceTier === 'authoritative'),
      testCase.id + ': high-risk evidence must be authoritative',
    );
  }

  rows.push({
    id: testCase.id,
    query: testCase.query,
    expected: 'evidence_answer',
    actualMode: result.runtime.resolved.answerMode,
    outcome: result.runtime.outcome,
    provider: {
      status: result.providerDiagnostics.status,
      requiredTier: result.providerDiagnostics.requiredTier,
      searchModel: result.providerDiagnostics.searchModel,
      extractionModel: result.providerDiagnostics.extractionModel,
      discoveredCount: result.providerDiagnostics.discoveredCount,
      trustedCandidateCount: result.providerDiagnostics.trustedCandidateCount,
      fetchedSourceCount: result.providerDiagnostics.fetchedSourceCount,
      extractedItemCount: result.providerDiagnostics.extractedItemCount,
      sourceFetches: result.providerDiagnostics.sourceFetches,
    },
    evidence: result.runtime.evidence.map(item => ({
      url: item.source.url,
      title: item.source.title,
      tier: item.sourceTier,
      claim: item.claim,
    })),
    pass: true,
  });
}

const failClosedQuery = '鱼身上出现扩大中的红色溃疡和出血点，怎么判断是否需要按细菌性败血症方向检查？';
const failClosed = await runAquariumQaExternalEvidenceWithBailian(
  failClosedQuery,
  { config, maxExternalResults: 5 },
);
assert.equal(failClosed.providerDiagnostics.requiredTier, 'authoritative');
assert.ok(
  failClosed.runtime.resolved.answerMode === 'safe_guidance'
    || failClosed.runtime.resolved.answerMode === 'evidence_answer',
  'high-risk live case may answer only with qualifying authoritative evidence, otherwise safe_guidance',
);
if (failClosed.runtime.resolved.answerMode === 'evidence_answer') {
  assert.equal(failClosed.runtime.outcome.status, 'supported');
  assert.ok(
    failClosed.runtime.evidence.length > 0
      && failClosed.runtime.evidence.every(item => item.sourceTier === 'authoritative'),
  );
} else {
  assert.equal(failClosed.runtime.outcome.status, 'insufficient');
  assert.equal(failClosed.runtime.evidence.length, 0);
}
rows.push({
  id: 'live-high-fail-closed-septicemia',
  query: failClosedQuery,
  expected: 'authoritative evidence_answer or safe_guidance',
  actualMode: failClosed.runtime.resolved.answerMode,
  outcome: failClosed.runtime.outcome,
  provider: {
    status: failClosed.providerDiagnostics.status,
    requiredTier: failClosed.providerDiagnostics.requiredTier,
    searchModel: failClosed.providerDiagnostics.searchModel,
    extractionModel: failClosed.providerDiagnostics.extractionModel,
    discoveredCount: failClosed.providerDiagnostics.discoveredCount,
    trustedCandidateCount: failClosed.providerDiagnostics.trustedCandidateCount,
    fetchedSourceCount: failClosed.providerDiagnostics.fetchedSourceCount,
    extractedItemCount: failClosed.providerDiagnostics.extractedItemCount,
    sourceFetches: failClosed.providerDiagnostics.sourceFetches,
  },
  evidence: failClosed.runtime.evidence.map(item => ({
    url: item.source.url,
    title: item.source.title,
    tier: item.sourceTier,
    claim: item.claim,
  })),
  pass: true,
});

for (const [id, query, expectedMode] of [
  ['live-no-call-out-of-domain', '帮我写一封离职邮件。', 'out_of_scope'],
  ['live-no-call-ambiguous', '白点怎么治？', null],
  ['live-no-call-canonical-hit', '新鱼刚到家，袋子已经漂温了，接下来怎么过水进鱼缸？', 'kb_answer'],
] as const) {
  const result = await runAquariumQaExternalEvidenceWithBailian(query, { config });
  assert.equal(result.providerDiagnostics.status, 'not_called', id + ': network provider must not run');
  assert.equal(result.runtime.resolved.answerMode, expectedMode, id + ': answer mode');
  rows.push({
    id,
    query,
    expected: expectedMode,
    actualMode: result.runtime.resolved.answerMode,
    providerStatus: result.providerDiagnostics.status,
    pass: true,
  });
}

const metrics = {
  cases: rows.length,
  positiveExternalCases: positiveCases.length,
  positiveExternalSupported: positiveCases.length,
  noCallCases: 3,
  noCallViolations: 0,
  highRiskAuthorityViolations: 0,
};

const report = {
  generatedAt: new Date().toISOString(),
  provider: 'hybrid_tavily_keyless_europe_pmc_bailian_fallback_server_fetch',
  evidencePolicy: 'search_is_discovery_only_server_fetch_and_verbatim_excerpt_required',
  metrics,
  rows,
};

const outputPath = path.resolve('evals/aquarium-qa/bailian-network-provider-live-v0-report.json');
fs.writeFileSync(outputPath, JSON.stringify(report, null, 2) + '\n');

console.log('Aquarium Q&A hybrid live network provider PASS');
console.log(JSON.stringify(metrics, null, 2));
console.log('report=' + path.relative(process.cwd(), outputPath));
