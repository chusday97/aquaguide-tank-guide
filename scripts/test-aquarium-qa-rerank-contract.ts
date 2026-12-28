import assert from 'node:assert/strict';
import {
  buildAquariumBaselineRoute,
  runAquariumKeywordBaseline,
  searchCanonicalAquariumKnowledge,
} from '../src/modules/knowledge/retrieval/retrieval.baseline';
import { rerankAquariumCandidatesBounded } from '../src/modules/knowledge/retrieval/retrieval.rerank';

const query = '鱼缸的陶瓷环积满黑泥了，应该怎么洗？';
const route = buildAquariumBaselineRoute(query);
const candidates = searchCanonicalAquariumKnowledge(query, route.filters, 8);
assert.equal(candidates.length, 8, 'fixture should expose an 8-candidate deterministic set');

const originalIds = candidates.map(item => item.unit.id);
const originalAuthority = candidates.map(item => ({
  id: item.unit.id,
  corpus: item.unit.metadata.corpus,
  risk: item.unit.metadata.risk,
  reviewStatus: item.unit.metadata.reviewStatus,
  executionStatus: item.unit.metadata.executionStatus,
  authorityUse: item.unit.metadata.authorityUse,
}));

let providerSawFrozenCandidates = false;
const reordered = await rerankAquariumCandidatesBounded(query, candidates, async request => {
  providerSawFrozenCandidates = Object.isFrozen(request.candidates)
    && request.candidates.every(candidate => Object.isFrozen(candidate) && Object.isFrozen(candidate.speciesIds));
  return [
    originalIds[3],
    'invented:unit',
    originalIds[3],
    originalIds[0],
  ];
});

assert.equal(providerSawFrozenCandidates, true, 'provider receives frozen projection candidates, not mutable retrieval units');
assert.equal(reordered.diagnostics.providerStatus, 'applied');
assert.equal(reordered.diagnostics.unknownIdCount, 1);
assert.equal(reordered.diagnostics.duplicateIdCount, 1);
assert.equal(reordered.diagnostics.omittedIdCount, 6);
assert.deepEqual(
  new Set(reordered.results.map(item => item.unit.id)),
  new Set(originalIds),
  'rerank cannot insert or delete deterministic candidates',
);
assert.deepEqual(
  reordered.results.map(item => item.unit.id),
  [originalIds[3], originalIds[0], ...originalIds.filter(id => ![originalIds[3], originalIds[0]].includes(id))],
  'omitted IDs return in original deterministic order',
);
assert.deepEqual(
  reordered.results.map(item => ({
    id: item.unit.id,
    corpus: item.unit.metadata.corpus,
    risk: item.unit.metadata.risk,
    reviewStatus: item.unit.metadata.reviewStatus,
    executionStatus: item.unit.metadata.executionStatus,
    authorityUse: item.unit.metadata.authorityUse,
  })).sort((a,b) => a.id.localeCompare(b.id)),
  [...originalAuthority].sort((a,b) => a.id.localeCompare(b.id)),
  'rerank cannot mutate authority metadata',
);

const providerFailure = await rerankAquariumCandidatesBounded(query, candidates, async () => {
  throw new Error('synthetic provider outage');
});
assert.equal(providerFailure.diagnostics.providerStatus, 'fallback');
assert.equal(providerFailure.diagnostics.fallbackReason, 'provider_error');
assert.deepEqual(providerFailure.results.map(item => item.unit.id), originalIds);

const invalidOnly = await rerankAquariumCandidatesBounded(query, candidates, async () => [
  'invented:one',
  'invented:two',
]);
assert.equal(invalidOnly.diagnostics.providerStatus, 'fallback');
assert.equal(invalidOnly.diagnostics.fallbackReason, 'no_valid_ids');
assert.deepEqual(invalidOnly.results.map(item => item.unit.id), originalIds);

const highRiskQuery = '白点病想加盐，鱼缸60升到底要放几克？';
const before = runAquariumKeywordBaseline(highRiskQuery, 8);
const highRiskReranked = await rerankAquariumCandidatesBounded(
  highRiskQuery,
  before.results,
  async request => [...request.candidates].reverse().map(candidate => candidate.id),
);
const afterRoute = buildAquariumBaselineRoute(highRiskQuery);
assert.equal(before.route.risk, 'high');
assert.equal(afterRoute.risk, 'high');
assert.equal(before.externalFallback, 'authoritative');
assert.equal(before.canonicalHit, false, 'exact treatment request remains fail-closed before rerank');
assert.deepEqual(
  new Set(highRiskReranked.results.map(item => item.unit.id)),
  new Set(before.results.map(item => item.unit.id)),
  'high-risk rerank cannot introduce a treatment authority candidate',
);
assert.equal(
  highRiskReranked.results.some(item => (
    item.unit.metadata.corpus === 'care_action'
    && item.unit.metadata.reviewStatus === 'review_required'
    && item.unit.metadata.authorityUse === 'direct_answer'
  )),
  false,
  'review_required Care units cannot become direct-answer authority through rerank',
);

const compatibilityQuery = '红绿灯和神仙鱼能同缸吗？';
const compatibility = runAquariumKeywordBaseline(compatibilityQuery, 8);
const compatibilityReranked = await rerankAquariumCandidatesBounded(
  compatibilityQuery,
  compatibility.results,
  async request => [...request.candidates].reverse().map(candidate => candidate.id),
);
assert.equal(compatibility.route.risk, 'medium');
assert.ok(
  compatibilityReranked.results
    .filter(item => item.unit.metadata.corpus === 'compatibility_fact')
    .every(item => item.unit.metadata.authorityUse === 'supporting_only'
      && item.unit.metadata.compatibilityVerdictAuthority === 'deterministic_only'),
  'Compatibility rerank stays explanation-only and deterministic-verdict-only',
);

console.log('Aquarium bounded rerank contract PASS: immutable candidate set, authority metadata preserved, provider failure fallback, high-risk/Compatibility gates unchanged');
