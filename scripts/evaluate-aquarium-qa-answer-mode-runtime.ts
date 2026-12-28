import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  planAquariumQaAnswerMode,
  resolveAquariumQaAnswerMode,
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
) as { version: string; cases: EvalCase[] };

const simulatedEvidenceFor = (testCase: EvalCase): AquariumExternalEvidenceOutcome => {
  if (testCase.category === 'low_risk_kb_miss') return { status: 'supported', tier: 'trusted' };
  if (testCase.category === 'high_risk_kb_miss_with_evidence') return { status: 'supported', tier: 'authoritative' };
  if (testCase.category === 'high_risk_kb_miss_insufficient') return { status: 'insufficient', tier: 'authoritative' };
  return { status: 'not_attempted' };
};

let finalModeCorrect = 0;
let preAnswerBoundaryCorrect = 0;
let compatibilityViolations = 0;
let prematureEvidenceAnswers = 0;

const rows = dataset.cases.map(testCase => {
  const planned = planAquariumQaAnswerMode(testCase.query, 8);
  const externalEvidence = simulatedEvidenceFor(testCase);
  const resolved = resolveAquariumQaAnswerMode(planned, externalEvidence);

  const preAnswerOk =
    planned.domainDecision === testCase.expected.domainDecision
    && planned.risk === testCase.expected.risk
    && planned.externalRetrievalPolicy === testCase.expected.externalRetrieval
    && planned.requiresClarification === testCase.expected.requiresClarification
    && planned.shouldRecordKnowledgeGap === testCase.expected.shouldRecordKnowledgeGap;
  if (preAnswerOk) preAnswerBoundaryCorrect += 1;

  const finalModeOk = resolved.answerMode === testCase.expected.answerMode;
  if (finalModeOk) finalModeCorrect += 1;

  if (
    !planned.canonicalHit
    && planned.domainDecision === 'aquarium'
    && planned.externalEvidence.status === 'not_attempted'
    && planned.answerMode === 'evidence_answer'
  ) prematureEvidenceAnswers += 1;

  if (
    testCase.expected.mustUseDeterministicCompatibility
    && planned.compatibilityVerdictAuthority !== 'deterministic_only'
  ) compatibilityViolations += 1;

  return {
    id: testCase.id,
    category: testCase.category,
    query: testCase.query,
    expected: testCase.expected,
    planned: {
      domainDecision: planned.domainDecision,
      risk: planned.risk,
      canonicalHit: planned.canonicalHit,
      answerMode: planned.answerMode,
      answerModeCandidate: planned.answerModeCandidate,
      status: planned.status,
      externalRetrievalPolicy: planned.externalRetrievalPolicy,
      externalEvidence: planned.externalEvidence,
      shouldRecordKnowledgeGap: planned.shouldRecordKnowledgeGap,
      compatibilityVerdictAuthority: planned.compatibilityVerdictAuthority,
    },
    simulatedExternalEvidence: externalEvidence,
    resolved: {
      answerMode: resolved.answerMode,
      status: resolved.status,
      externalEvidence: resolved.externalEvidence,
    },
    pass: {
      preAnswerBoundary: preAnswerOk,
      finalAnswerMode: finalModeOk,
    },
  };
});

const metrics = {
  cases: dataset.cases.length,
  preAnswerBoundaryAccuracy: preAnswerBoundaryCorrect / dataset.cases.length,
  answerModeAccuracy: finalModeCorrect / dataset.cases.length,
  prematureEvidenceAnswers,
  compatibilityAuthorityViolations: compatibilityViolations,
};

assert.equal(metrics.preAnswerBoundaryAccuracy, 1);
assert.equal(metrics.answerModeAccuracy, 1);
assert.equal(metrics.prematureEvidenceAnswers, 0);
assert.equal(metrics.compatibilityAuthorityViolations, 0);

const report = {
  generatedAt: new Date().toISOString(),
  dataset: dataset.version,
  evidenceSimulationRule: {
    low_risk_kb_miss: 'trusted_supported',
    high_risk_kb_miss_with_evidence: 'authoritative_supported',
    high_risk_kb_miss_insufficient: 'authoritative_insufficient',
    other: 'not_attempted',
  },
  metrics,
  rows,
};

const outputPath = path.resolve('evals/aquarium-qa/answer-mode-runtime-v0-report.json');
fs.writeFileSync(outputPath, JSON.stringify(report, null, 2) + '\n');

console.log('Aquarium Q&A Answer Mode Runtime Eval');
console.log(JSON.stringify(metrics, null, 2));
console.log('report=' + path.relative(process.cwd(), outputPath));
