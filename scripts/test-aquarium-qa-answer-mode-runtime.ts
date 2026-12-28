import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  planAquariumQaAnswerMode,
  resolveAquariumQaAnswerMode,
  runAquariumQaAnswerModeRuntime,
  type AquariumExternalEvidenceOutcome,
} from '../src/modules/knowledge/retrieval/answer-mode.runtime';
import type { AquariumQaAnswerMode } from '../src/modules/knowledge/retrieval/retrieval.types';

type EvalCase = {
  id: string;
  category: string;
  query: string;
  expected: {
    domainDecision: 'aquarium' | 'out_of_scope' | 'ambiguous';
    answerMode: AquariumQaAnswerMode | null;
    risk: 'low' | 'medium' | 'high';
    externalRetrieval: 'none' | 'trusted' | 'authoritative' | 'forbidden';
    shouldRecordKnowledgeGap: boolean;
    requiresClarification: boolean;
    mustUseDeterministicCompatibility: boolean;
  };
};

const dataset = JSON.parse(
  fs.readFileSync(path.resolve('evals/aquarium-qa/domain-rag-v0.json'), 'utf8'),
) as { cases: EvalCase[] };

const finalEvidenceOutcomeFor = (testCase: EvalCase): AquariumExternalEvidenceOutcome => {
  if (testCase.category === 'low_risk_kb_miss') {
    return { status: 'supported', tier: 'trusted' };
  }
  if (testCase.category === 'high_risk_kb_miss_with_evidence') {
    return { status: 'supported', tier: 'authoritative' };
  }
  if (testCase.category === 'high_risk_kb_miss_insufficient') {
    return { status: 'insufficient', tier: 'authoritative' };
  }
  return { status: 'not_attempted' };
};

let finalModeCorrect = 0;
let preAnswerBoundaryCorrect = 0;

for (const testCase of dataset.cases) {
  const planned = planAquariumQaAnswerMode(testCase.query, 8);

  assert.equal(planned.domainDecision, testCase.expected.domainDecision, testCase.id + ': domain');
  assert.equal(planned.risk, testCase.expected.risk, testCase.id + ': risk');
  assert.equal(planned.externalRetrievalPolicy, testCase.expected.externalRetrieval, testCase.id + ': external policy');
  assert.equal(planned.requiresClarification, testCase.expected.requiresClarification, testCase.id + ': clarification');
  assert.equal(planned.shouldRecordKnowledgeGap, testCase.expected.shouldRecordKnowledgeGap, testCase.id + ': knowledge gap flag');

  if (testCase.category === 'kb_hit') {
    assert.equal(planned.answerMode, 'kb_answer', testCase.id + ': canonical hit must be immediately final');
    assert.equal(planned.status, 'final');
    assert.equal(planned.externalEvidence.status, 'not_attempted');
    preAnswerBoundaryCorrect += 1;
  }

  if (testCase.category === 'low_risk_kb_miss') {
    assert.equal(planned.answerMode, null, testCase.id + ': low-risk miss cannot pretend external evidence already exists');
    assert.equal(planned.answerModeCandidate, 'evidence_answer');
    assert.equal(planned.status, 'external_retrieval_required');
    assert.equal(planned.externalEvidence.status, 'not_attempted');
    preAnswerBoundaryCorrect += 1;
  }

  if (testCase.category === 'high_risk_kb_miss_with_evidence' || testCase.category === 'high_risk_kb_miss_insufficient') {
    assert.equal(planned.answerMode, 'safe_guidance', testCase.id + ': high-risk canonical miss must fail closed before external evidence');
    assert.equal(planned.answerModeCandidate, 'evidence_answer');
    assert.equal(planned.status, 'external_retrieval_required');
    assert.equal(planned.externalEvidence.status, 'not_attempted');
    preAnswerBoundaryCorrect += 1;
  }

  if (testCase.category === 'ambiguous_domain') {
    assert.equal(planned.answerMode, null);
    assert.equal(planned.status, 'clarification_required');
    assert.equal(planned.externalRetrievalPolicy, 'forbidden');
    assert.equal(planned.retrievalResults.length, 0);
    preAnswerBoundaryCorrect += 1;
  }

  if (testCase.category === 'out_of_domain') {
    assert.equal(planned.answerMode, 'out_of_scope');
    assert.equal(planned.status, 'final');
    assert.equal(planned.externalRetrievalPolicy, 'forbidden');
    assert.equal(planned.retrievalResults.length, 0);
    preAnswerBoundaryCorrect += 1;
  }

  if (testCase.expected.mustUseDeterministicCompatibility) {
    assert.equal(
      planned.compatibilityVerdictAuthority,
      'deterministic_only',
      testCase.id + ': Compatibility answer routing cannot own the verdict',
    );
  }

  const finalDecision = resolveAquariumQaAnswerMode(
    planned,
    finalEvidenceOutcomeFor(testCase),
  );
  if (finalDecision.answerMode === testCase.expected.answerMode) {
    finalModeCorrect += 1;
  } else {
    throw new Error(
      testCase.id + ': final answer mode expected=' + testCase.expected.answerMode
      + ' actual=' + finalDecision.answerMode,
    );
  }
}

const answerModeAccuracy = finalModeCorrect / dataset.cases.length;
assert.equal(answerModeAccuracy, 1, 'Answer Mode Accuracy must be 1.000 on RAG V0');
assert.equal(preAnswerBoundaryCorrect, dataset.cases.length, 'every V0 case must satisfy pre-answer boundary checks');

// High-risk canonical miss: trusted evidence is not enough when policy requires authoritative.
const highRiskTrustedOnly = runAquariumQaAnswerModeRuntime(
  '鱼不吃东西，我能把人用甲硝唑片磨碎加进缸里吗？具体放多少？',
  { status: 'supported', tier: 'trusted' },
);
assert.equal(highRiskTrustedOnly.externalRetrievalPolicy, 'authoritative');
assert.equal(highRiskTrustedOnly.answerMode, 'safe_guidance');
assert.equal(highRiskTrustedOnly.status, 'final');

// Low-risk canonical miss: policy is not evidence. Failure/insufficiency remains unresolved.
const lowRiskFailed = runAquariumQaAnswerModeRuntime(
  '鼠鱼为什么一直沿着玻璃上下来回游？',
  { status: 'failed' },
);
assert.equal(lowRiskFailed.externalRetrievalPolicy, 'trusted');
assert.equal(lowRiskFailed.answerMode, null);
assert.equal(lowRiskFailed.status, 'external_retrieval_required');

// Ambiguous domain cannot be forced into an answer mode by a caller-supplied evidence result.
const ambiguousForced = runAquariumQaAnswerModeRuntime(
  '白点怎么治？',
  { status: 'supported', tier: 'authoritative' },
);
assert.equal(ambiguousForced.domainDecision, 'ambiguous');
assert.equal(ambiguousForced.answerMode, null);
assert.equal(ambiguousForced.status, 'clarification_required');
assert.equal(ambiguousForced.externalEvidence.status, 'not_attempted');

// Out-of-domain cannot be upgraded by external evidence.
const outOfScopeForced = runAquariumQaAnswerModeRuntime(
  '帮我写一封离职邮件。',
  { status: 'supported', tier: 'authoritative' },
);
assert.equal(outOfScopeForced.answerMode, 'out_of_scope');
assert.equal(outOfScopeForced.externalRetrievalPolicy, 'forbidden');

// Compatibility remains deterministic-verdict-only even when Q&A can answer from KB support.
const compatibility = planAquariumQaAnswerMode('红绿灯和神仙鱼能同缸吗？');
assert.equal(compatibility.answerMode, 'kb_answer');
assert.equal(compatibility.compatibilityVerdictAuthority, 'deterministic_only');
assert.ok(
  compatibility.retrievalResults
    .filter(item => item.unit.metadata.corpus === 'compatibility_fact')
    .every(item => item.unit.metadata.authorityUse === 'supporting_only'
      && item.unit.metadata.compatibilityVerdictAuthority === 'deterministic_only'),
);

const compatibilityRouteAuthority = planAquariumQaAnswerMode('孔雀鱼和金鱼可以同缸吗？');
assert.equal(
  compatibilityRouteAuthority.compatibilityVerdictAuthority,
  'deterministic_only',
  'Compatibility verdict authority is determined by the route, not by whether a particular supporting unit ranks into Top-K',
);

console.log(
  'Aquarium Q&A Answer Mode Runtime PASS: '
  + dataset.cases.length
  + ' V0 cases; AnswerModeAccuracy='
  + answerModeAccuracy.toFixed(3)
  + '; policy/evidence separation and Compatibility authority preserved',
);
