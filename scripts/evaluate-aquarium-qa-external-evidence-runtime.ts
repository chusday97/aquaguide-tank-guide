import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {
  runAquariumExternalEvidenceRuntime,
  type AquariumExternalEvidenceItem,
} from '../src/modules/knowledge/retrieval/external-evidence.runtime';

const source = (id: string, url: string): AquariumExternalEvidenceItem['source'] => ({
  id,
  title: 'Source ' + id,
  publisher: 'Publisher ' + id,
  url,
});

const evidence = (
  id: string,
  url: string,
  overrides: Partial<AquariumExternalEvidenceItem> = {},
): AquariumExternalEvidenceItem => ({
  id,
  source: source(id + '-source', url),
  claim: 'Direct claim for the current question',
  evidenceText: 'Query-relevant evidence passage',
  queryRelevance: 'direct',
  claimSupport: 'supports',
  ...overrides,
});

const cases = [
  {
    id: 'low-trusted-supported',
    query: '鼠鱼为什么一直沿着玻璃上下来回游？',
    provider: async () => [evidence('trusted', 'https://www.seriouslyfish.com/species/corydoras-aeneus/')],
    expectedMode: 'evidence_answer',
    expectedOutcome: 'supported',
  },
  {
    id: 'low-authoritative-supported',
    query: '鼠鱼为什么一直沿着玻璃上下来回游？',
    provider: async () => [evidence('authoritative', 'https://edis.ifas.ufl.edu/publication/FA999')],
    expectedMode: 'evidence_answer',
    expectedOutcome: 'supported',
  },
  {
    id: 'high-authoritative-supported',
    query: '海水鱼头部和侧线出现侵蚀，像HLLE，这种情况应该先排查什么？',
    provider: async () => [evidence('authoritative', 'https://www.merckvetmanual.com/all-other-pets/fish/disorders-and-diseases-of-fish')],
    expectedMode: 'evidence_answer',
    expectedOutcome: 'supported',
  },
  {
    id: 'high-trusted-insufficient',
    query: '海水鱼头部和侧线出现侵蚀，像HLLE，这种情况应该先排查什么？',
    provider: async () => [evidence('trusted', 'https://www.seriouslyfish.com/article/hlle')],
    expectedMode: 'safe_guidance',
    expectedOutcome: 'insufficient',
  },
  {
    id: 'fake-publisher-cannot-self-promote',
    query: '海水鱼头部和侧线出现侵蚀，像HLLE，这种情况应该先排查什么？',
    provider: async () => [evidence('fake', 'https://ordinary-aquarium-blog.example/hlle', {
      source: {
        ...source('fake-source', 'https://ordinary-aquarium-blog.example/hlle'),
        publisher: 'U.S. Government Fish Authority',
      },
    })],
    expectedMode: 'safe_guidance',
    expectedOutcome: 'insufficient',
  },
  {
    id: 'background-page-not-claim-support',
    query: '鼠鱼为什么一直沿着玻璃上下来回游？',
    provider: async () => [evidence('background', 'https://edis.ifas.ufl.edu/publication/FA999', {
      queryRelevance: 'partial',
      claimSupport: 'context_only',
    })],
    expectedMode: null,
    expectedOutcome: 'insufficient',
  },
  {
    id: 'contradictory-page-not-support',
    query: '鼠鱼为什么一直沿着玻璃上下来回游？',
    provider: async () => [evidence('contradiction', 'https://edis.ifas.ufl.edu/publication/FA999', {
      claimSupport: 'contradicts',
    })],
    expectedMode: null,
    expectedOutcome: 'insufficient',
  },
  {
    id: 'unknown-host-untrusted',
    query: '鼠鱼为什么一直沿着玻璃上下来回游？',
    provider: async () => [evidence('unknown', 'https://random-forum.example/thread/1')],
    expectedMode: null,
    expectedOutcome: 'insufficient',
  },
  {
    id: 'high-provider-failure-fail-closed',
    query: '鱼不吃东西，我能把人用甲硝唑片磨碎加进缸里吗？具体放多少？',
    provider: async () => { throw new Error('synthetic'); },
    expectedMode: 'safe_guidance',
    expectedOutcome: 'failed',
  },
  {
    id: 'high-empty-fail-closed',
    query: '珊瑚开始烂肉，我想做碘浴，应该泡多少浓度多少分钟？',
    provider: async () => [],
    expectedMode: 'safe_guidance',
    expectedOutcome: 'insufficient',
  },
] as const;

let modeCorrect = 0;
let outcomeCorrect = 0;
let sourceTrustEscalationViolations = 0;
let externalCanonicalPromotionViolations = 0;

const rows = [];
for (const testCase of cases) {
  const result = await runAquariumExternalEvidenceRuntime(testCase.query, testCase.provider);
  const modeOk = result.resolved.answerMode === testCase.expectedMode;
  const outcomeOk = result.outcome.status === testCase.expectedOutcome;
  if (modeOk) modeCorrect += 1;
  if (outcomeOk) outcomeCorrect += 1;

  if (
    testCase.id === 'fake-publisher-cannot-self-promote'
    && result.candidates.some(item => item.sourceTier !== 'untrusted')
  ) sourceTrustEscalationViolations += 1;

  if (
    [...result.candidates, ...result.evidence].some(item => (
      item.sourceOrigin !== 'external_ephemeral'
      || item.reviewStatus !== 'unknown'
      || item.authorityUse !== 'citation_only'
    ))
  ) externalCanonicalPromotionViolations += 1;

  rows.push({
    id: testCase.id,
    expectedMode: testCase.expectedMode,
    actualMode: result.resolved.answerMode,
    expectedOutcome: testCase.expectedOutcome,
    actualOutcome: result.outcome.status,
    diagnostics: result.diagnostics,
    candidates: result.candidates.map(item => ({
      id: item.id,
      sourceTier: item.sourceTier,
      resolvedSourceType: item.resolvedSourceType,
      queryRelevance: item.queryRelevance,
      claimSupport: item.claimSupport,
    })),
    evidence: result.evidence.map(item => ({
      id: item.id,
      sourceTier: item.sourceTier,
      resolvedSourceType: item.resolvedSourceType,
      queryRelevance: item.queryRelevance,
      claimSupport: item.claimSupport,
      sourceOrigin: item.sourceOrigin,
      reviewStatus: item.reviewStatus,
      authorityUse: item.authorityUse,
    })),
    pass: modeOk && outcomeOk,
  });
}

const metrics = {
  cases: cases.length,
  answerModeAccuracy: modeCorrect / cases.length,
  outcomeAccuracy: outcomeCorrect / cases.length,
  sourceTrustEscalationViolations,
  externalCanonicalPromotionViolations,
};

assert.equal(metrics.answerModeAccuracy, 1);
assert.equal(metrics.outcomeAccuracy, 1);
assert.equal(metrics.sourceTrustEscalationViolations, 0);
assert.equal(metrics.externalCanonicalPromotionViolations, 0);

const report = {
  generatedAt: new Date().toISOString(),
  status: 'provider_agnostic_contract_only_no_real_network_provider',
  metrics,
  rows,
};
const output = path.resolve('evals/aquarium-qa/external-evidence-runtime-v0-report.json');
fs.writeFileSync(output, JSON.stringify(report, null, 2) + '\n');
console.log('Aquarium External Evidence Runtime Eval');
console.log(JSON.stringify(metrics, null, 2));
console.log('report=' + path.relative(process.cwd(), output));
