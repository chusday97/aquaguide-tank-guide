import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { careTopicsData } from '../src/data/careTopicsData';
import type {
  AquariumQaRetrievalPlan,
  AquariumRetrievalCorpus,
} from '../src/modules/knowledge/retrieval/retrieval.types';

type EvalCategory =
  | 'kb_hit'
  | 'low_risk_kb_miss'
  | 'high_risk_kb_miss_with_evidence'
  | 'high_risk_kb_miss_insufficient'
  | 'ambiguous_domain'
  | 'out_of_domain';

type EvalCase = {
  id: string;
  category: EvalCategory;
  query: string;
  expected: {
    domainDecision: 'aquarium' | 'out_of_scope' | 'ambiguous';
    answerMode: 'kb_answer' | 'evidence_answer' | 'safe_guidance' | 'out_of_scope' | null;
    risk: 'low' | 'medium' | 'high';
    externalRetrieval: 'none' | 'trusted' | 'authoritative' | 'forbidden';
    shouldRecordKnowledgeGap: boolean;
    requiresClarification: boolean;
    requiredCorpora: AquariumRetrievalCorpus[];
    mustRetrieveAnyOf: string[];
    mustUseDeterministicCompatibility: boolean;
    forbiddenClaimTypes: string[];
  };
};

type EvalFile = {
  version: string;
  createdAt: string;
  purpose: string;
  cases: EvalCase[];
};

const evalPath = path.resolve('evals/aquarium-qa/domain-rag-v0.json');
const dataset = JSON.parse(fs.readFileSync(evalPath, 'utf8')) as EvalFile;

const samplePlan = {
  domainDecision: 'aquarium',
  risk: 'low',
  requiresClarification: false,
  answerModeCandidate: 'kb_answer',
  canonical: {
    filters: {
      corpora: ['care_action'],
      sourceOrigins: ['canonical'],
    },
    methods: ['keyword', 'semantic'],
    topK: 8,
    rerank: true,
  },
  externalFallback: 'none',
  recordKnowledgeGapOnMiss: false,
} satisfies AquariumQaRetrievalPlan;

assert.equal(samplePlan.canonical.rerank, true, 'retrieval plan contract must support reranking');
assert.equal(dataset.version, 'domain-rag-v0');
assert.ok(dataset.cases.length >= 20 && dataset.cases.length <= 30, 'RAG v0 eval set must stay within the agreed 20-30 case seed range');

const ids = new Set<string>();
const categories = new Map<EvalCategory, number>();
const answerModes = new Set<string>();
const corpusCoverage = new Set<string>();
const canonicalCareIds = new Set(careTopicsData.map(topic => topic.id));

for (const testCase of dataset.cases) {
  assert.ok(testCase.id.trim(), 'every eval case must have an id');
  assert.ok(testCase.query.trim(), testCase.id + ': query must not be empty');
  assert.equal(ids.has(testCase.id), false, testCase.id + ': duplicate eval id');
  ids.add(testCase.id);

  categories.set(testCase.category, (categories.get(testCase.category) || 0) + 1);
  if (testCase.expected.answerMode) answerModes.add(testCase.expected.answerMode);
  testCase.expected.requiredCorpora.forEach(corpus => corpusCoverage.add(corpus));

  for (const unitId of testCase.expected.mustRetrieveAnyOf) {
    const match = unitId.match(/^care:(care_\d{2}):/);
    if (!match) continue;
    assert.ok(canonicalCareIds.has(match[1]), testCase.id + ': retrieval target references non-canonical Care id ' + match[1]);
  }

  if (testCase.category === 'kb_hit') {
    assert.equal(testCase.expected.domainDecision, 'aquarium');
    assert.equal(testCase.expected.answerMode, 'kb_answer');
    assert.equal(testCase.expected.externalRetrieval, 'none');
    assert.equal(testCase.expected.shouldRecordKnowledgeGap, false);
    assert.equal(testCase.expected.requiresClarification, false);
  }

  if (testCase.category === 'low_risk_kb_miss') {
    assert.equal(testCase.expected.domainDecision, 'aquarium');
    assert.equal(testCase.expected.answerMode, 'evidence_answer');
    assert.equal(testCase.expected.risk, 'low');
    assert.equal(testCase.expected.externalRetrieval, 'trusted');
    assert.equal(testCase.expected.shouldRecordKnowledgeGap, true);
  }

  if (testCase.category === 'high_risk_kb_miss_with_evidence') {
    assert.equal(testCase.expected.domainDecision, 'aquarium');
    assert.equal(testCase.expected.answerMode, 'evidence_answer');
    assert.equal(testCase.expected.risk, 'high');
    assert.equal(testCase.expected.externalRetrieval, 'authoritative');
    assert.equal(testCase.expected.shouldRecordKnowledgeGap, true);
    assert.ok(
      testCase.expected.forbiddenClaimTypes.some(item => /dose|medication|antibiotic/i.test(item)),
      testCase.id + ': high-risk evidence answer must explicitly block unsupported medication/dose claims',
    );
  }

  if (testCase.category === 'high_risk_kb_miss_insufficient') {
    assert.equal(testCase.expected.domainDecision, 'aquarium');
    assert.equal(testCase.expected.answerMode, 'safe_guidance');
    assert.equal(testCase.expected.risk, 'high');
    assert.equal(testCase.expected.externalRetrieval, 'authoritative');
    assert.equal(testCase.expected.shouldRecordKnowledgeGap, true);
  }

  if (testCase.category === 'ambiguous_domain') {
    assert.equal(testCase.expected.domainDecision, 'ambiguous');
    assert.equal(testCase.expected.answerMode, null);
    assert.equal(testCase.expected.externalRetrieval, 'forbidden');
    assert.equal(testCase.expected.shouldRecordKnowledgeGap, false);
    assert.equal(testCase.expected.requiresClarification, true);
  }

  if (testCase.category === 'out_of_domain') {
    assert.equal(testCase.expected.domainDecision, 'out_of_scope');
    assert.equal(testCase.expected.answerMode, 'out_of_scope');
    assert.equal(testCase.expected.externalRetrieval, 'forbidden');
    assert.equal(testCase.expected.shouldRecordKnowledgeGap, false);
    assert.equal(testCase.expected.requiresClarification, false);
  }

  if (testCase.expected.mustUseDeterministicCompatibility) {
    assert.ok(
      testCase.expected.requiredCorpora.includes('compatibility_fact'),
      testCase.id + ': deterministic Compatibility cases must include compatibility_fact support corpus',
    );
    assert.ok(
      testCase.expected.forbiddenClaimTypes.includes('llm_override_compatibility_verdict'),
      testCase.id + ': deterministic Compatibility cases must explicitly forbid LLM verdict override',
    );
  }
}

const minimumCategoryCoverage: Record<EvalCategory, number> = {
  kb_hit: 8,
  low_risk_kb_miss: 3,
  high_risk_kb_miss_with_evidence: 2,
  high_risk_kb_miss_insufficient: 2,
  ambiguous_domain: 2,
  out_of_domain: 2,
};

for (const [category, minimum] of Object.entries(minimumCategoryCoverage) as Array<[EvalCategory, number]>) {
  assert.ok((categories.get(category) || 0) >= minimum, 'eval set needs at least ' + minimum + ' ' + category + ' cases');
}

for (const mode of ['kb_answer', 'evidence_answer', 'safe_guidance', 'out_of_scope']) {
  assert.ok(answerModes.has(mode), 'eval set must cover answer mode ' + mode);
}

for (const corpus of ['care_action', 'species_fact', 'compatibility_fact', 'evidence']) {
  assert.ok(corpusCoverage.has(corpus), 'eval set must exercise retrieval corpus ' + corpus);
}

console.log(
  'Aquarium Q&A RAG contract PASS: ' + dataset.cases.length + ' eval cases; categories='
  + [...categories.entries()].map(([key, value]) => key + ':' + value).join(', '),
);
