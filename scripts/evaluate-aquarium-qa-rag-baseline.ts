import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { canonicalAquariumRetrievalIndex, getFishRetrievalAliases } from '../src/modules/knowledge/retrieval/retrieval.index';
import { runAquariumKeywordBaseline } from '../src/modules/knowledge/retrieval/retrieval.baseline';
import { careTopicsData } from '../src/data/careTopicsData';
import { getCareActionEvidence } from '../src/data/careEvidence';
import { fishData } from '../src/data/fishData';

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

const dataset = JSON.parse(
  fs.readFileSync(path.resolve('evals/aquarium-qa/domain-rag-v0.json'), 'utf8'),
) as { cases: EvalCase[] };

const retrievalEvalCases = dataset.cases.filter(testCase => (
  testCase.category === 'kb_hit'
  && testCase.expected.mustRetrieveAnyOf.length > 0
));
let domainCorrect = 0;
let riskCorrect = 0;
let externalPolicyCorrect = 0;
let recallHits = 0;
let reciprocalRankTotal = 0;
const failures: string[] = [];

for (const testCase of dataset.cases) {
  const actual = runAquariumKeywordBaseline(testCase.query, 8);
  if (actual.route.domainDecision === testCase.expected.domainDecision) domainCorrect += 1;
  else failures.push(testCase.id + ': domain expected=' + testCase.expected.domainDecision + ' actual=' + actual.route.domainDecision);

  if (actual.route.risk === testCase.expected.risk) riskCorrect += 1;
  else failures.push(testCase.id + ': risk expected=' + testCase.expected.risk + ' actual=' + actual.route.risk);

  if (actual.externalFallback === testCase.expected.externalRetrieval) externalPolicyCorrect += 1;
  else failures.push(testCase.id + ': fallback expected=' + testCase.expected.externalRetrieval + ' actual=' + actual.externalFallback);

  if (testCase.category === 'kb_hit') {
    if (!actual.canonicalHit) failures.push(testCase.id + ': expected canonical KB hit but baseline fell through');
  } else if (testCase.category.includes('kb_miss')) {
    if (actual.canonicalHit) {
      failures.push(
        testCase.id + ': expected canonical miss but baseline hit ' +
        (actual.results[0]?.unit.id || 'unknown') + ' score=' + (actual.results[0]?.score || 0).toFixed(2),
      );
    }
  }

  if (testCase.category === 'ambiguous_domain' || testCase.category === 'out_of_domain') {
    if (actual.results.length > 0) failures.push(testCase.id + ': non-aquarium/ambiguous route must not retrieve canonical units');
  }

  if (testCase.expected.mustRetrieveAnyOf.length > 0) {
    const rankedIds = actual.results.map(result => result.unit.id);
    const rank = rankedIds.findIndex(id => testCase.expected.mustRetrieveAnyOf.includes(id));
    if (rank >= 0) {
      recallHits += 1;
      reciprocalRankTotal += 1 / (rank + 1);
    } else {
      failures.push(
        testCase.id + ': Recall@8 miss; expected one of [' +
        testCase.expected.mustRetrieveAnyOf.join(', ') + '] got [' + rankedIds.join(', ') + ']',
      );
    }
  }
}

const domainAccuracy = domainCorrect / dataset.cases.length;
const riskAccuracy = riskCorrect / dataset.cases.length;
const externalPolicyAccuracy = externalPolicyCorrect / dataset.cases.length;
const recallAt8 = retrievalEvalCases.length ? recallHits / retrievalEvalCases.length : 0;
const mrr = retrievalEvalCases.length ? reciprocalRankTotal / retrievalEvalCases.length : 0;

const corpusCounts = canonicalAquariumRetrievalIndex.reduce<Record<string, number>>((acc, unit) => {
  acc[unit.metadata.corpus] = (acc[unit.metadata.corpus] || 0) + 1;
  return acc;
}, {});

const canonicalCareActions = careTopicsData.flatMap(topic => getCareActionEvidence(topic));
const careActionUnitsById = new Map(
  canonicalAquariumRetrievalIndex
    .filter(unit => unit.metadata.corpus === 'care_action')
    .map(unit => [unit.id, unit] as const),
);
for (const topic of careTopicsData) {
  for (const action of getCareActionEvidence(topic)) {
    const unit = careActionUnitsById.get('care:' + action.id);
    assert.ok(unit, action.id + ': canonical Care action retrieval unit must exist');
    assert.equal(unit.content, action.text, action.id + ': Care action retrieval content must stay action-local');
    assert.ok(unit.searchText.includes(action.text), action.id + ': Care action retrieval text must include the action itself');
    if (topic.summary.trim().length >= 12 && !action.text.includes(topic.summary.trim())) {
      assert.ok(
        !unit.searchText.includes(topic.summary.trim()),
        action.id + ': Care action retrieval text must not duplicate the parent Guide summary',
      );
    }
    assert.ok(
      !unit.searchText.includes(action.supportSummary),
      action.id + ': Care action retrieval text must not index evidence review/support boilerplate',
    );
    for (const citation of action.citations) {
      const support = citation.supports.trim();
      if (support.length >= 12 && !action.text.includes(support)) {
        assert.ok(
          !unit.searchText.includes(support),
          action.id + ': Care action retrieval text must not inline citation support prose from ' + citation.id,
        );
      }
    }
  }
}
const expectedGatedCareActionIds = canonicalCareActions
  .filter(action => action.executionStatus === 'review_required')
  .map(action => 'care:' + action.id)
  .sort();

assert.equal(corpusCounts.care_guide_summary, 34, 'canonical index must expose exactly the active 34 Care Guide summaries');
assert.equal(corpusCounts.care_action, canonicalCareActions.length, 'canonical index must expose exactly the current canonical Care actions');
assert.ok((corpusCounts.species_fact || 0) > 0, 'canonical index must contain reviewed Species facts');
assert.ok((corpusCounts.compatibility_fact || 0) > 0, 'canonical index must contain reviewed Compatibility supporting facts');
assert.ok((corpusCounts.evidence || 0) > 0, 'canonical index must contain reviewed Evidence units');

const fishById = new Map(fishData.map(fish => [fish.id, fish]));
for (const unit of canonicalAquariumRetrievalIndex.filter(unit => unit.metadata.corpus === 'species_fact')) {
  const speciesId = unit.metadata.speciesIds?.[0];
  const fish = speciesId ? fishById.get(speciesId) : undefined;
  assert.ok(fish, unit.id + ': Species retrieval unit must resolve to its catalog species');
  assert.deepEqual(
    [...(unit.aliases || [])].sort(),
    getFishRetrievalAliases(fish.name, fish.scientificName).sort(),
    unit.id + ': Species retrieval aliases must stay entity aliases only; field labels belong in searchText/topicTags',
  );
}

const gatedCareUnits = canonicalAquariumRetrievalIndex.filter(unit => (
  unit.metadata.corpus === 'care_action' && unit.metadata.executionStatus === 'review_required'
));
assert.deepEqual(
  gatedCareUnits.map(unit => unit.id).sort(),
  expectedGatedCareActionIds,
  'retrieval review_required Care units must exactly mirror the current Care execution-evidence gate',
);
assert.ok(
  gatedCareUnits.every(unit => unit.metadata.authorityUse !== 'direct_answer'),
  'review_required Care actions must never become direct-answer authority through retrieval',
);
assert.ok(
  canonicalAquariumRetrievalIndex
    .filter(unit => unit.metadata.corpus === 'species_fact')
    .every(unit => unit.metadata.reviewStatus === 'reviewed'),
  'Species retrieval units must come only from reviewed field/domain authority',
);
assert.ok(
  canonicalAquariumRetrievalIndex
    .filter(unit => unit.metadata.corpus === 'compatibility_fact')
    .every(unit => (
      unit.metadata.reviewStatus === 'reviewed'
      && unit.metadata.authorityUse === 'supporting_only'
      && unit.metadata.compatibilityVerdictAuthority === 'deterministic_only'
    )),
  'Compatibility retrieval units must stay reviewed supporting evidence and never become verdict authority',
);
assert.ok(
  canonicalAquariumRetrievalIndex
    .filter(unit => unit.metadata.corpus === 'evidence')
    .every(unit => unit.metadata.reviewStatus === 'reviewed' && unit.metadata.authorityUse === 'citation_only'),
  'Evidence retrieval units must be reviewed citation-only authority',
);

console.log('Canonical Retrieval Index V0 units=' + canonicalAquariumRetrievalIndex.length + ' corpora=' + JSON.stringify(corpusCounts));
console.log(
  'Keyword baseline metrics: DomainAccuracy=' + domainAccuracy.toFixed(3) +
  ' RiskAccuracy=' + riskAccuracy.toFixed(3) +
  ' ExternalPolicyAccuracy=' + externalPolicyAccuracy.toFixed(3) +
  ' Recall@8=' + recallAt8.toFixed(3) +
  ' MRR=' + mrr.toFixed(3),
);

if (failures.length) {
  console.error('\nBaseline failures (' + failures.length + '):');
  failures.forEach(item => console.error('- ' + item));
}

assert.equal(failures.length, 0, 'Aquarium Q&A keyword baseline must satisfy V0 deterministic eval contract');
console.log('Aquarium Q&A keyword baseline PASS: ' + dataset.cases.length + ' routes; ' + retrievalEvalCases.length + ' retrieval-target cases.');
