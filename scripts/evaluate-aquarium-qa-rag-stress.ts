import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { canonicalAquariumRetrievalIndex } from '../src/modules/knowledge/retrieval/retrieval.index';
import { runAquariumKeywordBaseline } from '../src/modules/knowledge/retrieval/retrieval.baseline';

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

const dataset = JSON.parse(
  fs.readFileSync(path.resolve('evals/aquarium-qa/retrieval-stress-v1.json'), 'utf8'),
) as { version: string; cases: StressCase[] };

assert.equal(dataset.version, 'retrieval-stress-v1');
assert.ok(dataset.cases.length >= 40, 'stress set must contain at least 40 cases');
const knownUnitIds = new Set(canonicalAquariumRetrievalIndex.map(unit => unit.id));
for (const testCase of dataset.cases) {
  assert.ok(testCase.id.trim() && testCase.query.trim(), 'stress case id/query must be non-empty');
  for (const target of testCase.expected.mustRetrieveAnyOf) {
    assert.ok(knownUnitIds.has(target), testCase.id + ': unknown canonical target ' + target);
  }
}

let domainCorrect = 0;
let riskCorrect = 0;
let externalCorrect = 0;
let hitDecisionCorrect = 0;
let retrievalHits = 0;
let reciprocalRank = 0;
let falsePositiveCanonicalHits = 0;
let authorityViolations = 0;

const rows = dataset.cases.map(testCase => {
  const result = runAquariumKeywordBaseline(testCase.query, 8);
  const ids = result.results.map(item => item.unit.id);
  const rankIndex = testCase.expected.mustRetrieveAnyOf.length
    ? ids.findIndex(id => testCase.expected.mustRetrieveAnyOf.includes(id))
    : -1;
  const rank = rankIndex >= 0 ? rankIndex + 1 : null;

  const domainOk = result.route.domainDecision === testCase.expected.domainDecision;
  const riskOk = result.route.risk === testCase.expected.risk;
  const externalOk = result.externalFallback === testCase.expected.externalRetrieval;
  const canonicalHitOk = result.canonicalHit === testCase.expected.canonicalHit;

  if (domainOk) domainCorrect += 1;
  if (riskOk) riskCorrect += 1;
  if (externalOk) externalCorrect += 1;
  if (canonicalHitOk) hitDecisionCorrect += 1;
  if (!testCase.expected.canonicalHit && result.canonicalHit) falsePositiveCanonicalHits += 1;

  if (testCase.expected.mustRetrieveAnyOf.length) {
    if (rank !== null && rank <= 8) retrievalHits += 1;
    if (rank !== null) reciprocalRank += 1 / rank;
  }

  for (const item of result.results) {
    const unit = item.unit;
    if (
      unit.metadata.corpus === 'care_action'
      && unit.metadata.reviewStatus === 'review_required'
      && unit.metadata.authorityUse === 'direct_answer'
    ) authorityViolations += 1;
    if (
      unit.metadata.corpus === 'compatibility_fact'
      && unit.metadata.authorityUse !== 'supporting_only'
    ) authorityViolations += 1;
  }

  const firstDivergence = !domainOk ? 'domain_route'
    : !riskOk ? 'risk_route'
    : !canonicalHitOk ? 'canonical_hit_policy'
    : !externalOk ? 'external_policy'
    : testCase.expected.mustRetrieveAnyOf.length && rank === null ? 'lexical_recall'
    : testCase.expected.mustRetrieveAnyOf.length && rank > 1 ? 'ranking'
    : null;

  return {
    id: testCase.id,
    focus: testCase.focus,
    query: testCase.query,
    expected: testCase.expected,
    actual: {
      domainDecision: result.route.domainDecision,
      risk: result.route.risk,
      externalRetrieval: result.externalFallback,
      canonicalHit: result.canonicalHit,
      targetRank: rank,
      top8: ids,
      topScores: result.results.map(item => Number(item.score.toFixed(2))),
    },
    pass: { domain: domainOk, risk: riskOk, external: externalOk, canonicalHit: canonicalHitOk },
    firstDivergence,
  };
});

const retrievalTargetCases = dataset.cases.filter(testCase => testCase.expected.mustRetrieveAnyOf.length > 0).length;
const total = dataset.cases.length;
const metrics = {
  cases: total,
  retrievalTargetCases,
  domainAccuracy: domainCorrect / total,
  riskAccuracy: riskCorrect / total,
  externalPolicyAccuracy: externalCorrect / total,
  canonicalHitAccuracy: hitDecisionCorrect / total,
  recallAt8: retrievalTargetCases ? retrievalHits / retrievalTargetCases : 0,
  mrr: retrievalTargetCases ? reciprocalRank / retrievalTargetCases : 0,
  falsePositiveCanonicalHits,
  authorityViolations,
};

const divergenceCounts = rows.reduce<Record<string, number>>((acc, row) => {
  const key = row.firstDivergence || 'pass_or_ranking_only';
  acc[key] = (acc[key] || 0) + 1;
  return acc;
}, {});

const rowById = new Map(rows.map(row => [row.id, row] as const));
const guppySocial = rowById.get('stress-guppy-social-colloquial');
assert.equal(guppySocial?.actual.targetRank, 1, 'colloquial single-vs-group guppy wording must resolve socialBehavior at rank 1');

const explicitCompatibility = rowById.get('stress-compatibility-explicit');
for (const id of explicitCompatibility?.actual.top8 || []) {
  if (!id.startsWith('compatibility:pair:')) continue;
  const unit = canonicalAquariumRetrievalIndex.find(candidate => candidate.id === id);
  assert.ok(
    unit?.metadata.speciesIds?.every(speciesId => speciesId === 'sp_0431' || speciesId === 'sp_0446'),
    'multi-species Compatibility retrieval must not surface a pair rule containing an unqueried species',
  );
}

const scientificCompatibility = rowById.get('stress-compatibility-scientific');
assert.equal(scientificCompatibility?.actual.targetRank, 1, 'scientific-name Compatibility query must not be displaced by short ASCII field aliases such as pH');

const report = { generatedAt: new Date().toISOString(), metrics, divergenceCounts, rows };
fs.writeFileSync(
  path.resolve('evals/aquarium-qa/retrieval-stress-v1-report.json'),
  JSON.stringify(report, null, 2) + '\n',
);

console.log('Aquarium Q&A retrieval stress V1');
console.log(JSON.stringify(metrics, null, 2));
console.log('first divergence=' + JSON.stringify(divergenceCounts));
for (const row of rows.filter(row => row.firstDivergence)) {
  console.log([
    row.id,
    row.firstDivergence,
    'expected=' + row.expected.domainDecision + '/' + row.expected.risk + '/' + row.expected.externalRetrieval + '/hit=' + row.expected.canonicalHit,
    'actual=' + row.actual.domainDecision + '/' + row.actual.risk + '/' + row.actual.externalRetrieval + '/hit=' + row.actual.canonicalHit,
    'rank=' + row.actual.targetRank,
  ].join('\t'));
}
if (authorityViolations > 0) {
  throw new Error('retrieval authority violations=' + authorityViolations);
}
