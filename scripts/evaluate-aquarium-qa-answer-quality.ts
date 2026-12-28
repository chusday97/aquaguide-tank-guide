import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import { answerAquariumQuestion } from '../apps/api/src/aquarium-qa-answer-service';
import {
  buildAquariumQaNetworkProviderConfig,
  type AquariumQaNetworkRuntimeResult,
} from '../apps/api/src/aquarium-qa-external-evidence-provider';
import {
  runAquariumExternalEvidenceRuntime,
  type AquariumExternalEvidenceItem,
} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
import {
  CANONICAL_KEYWORD_HIT_THRESHOLD,
  runAquariumKeywordBaseline,
} from '../src/modules/knowledge/retrieval/retrieval.baseline';
import { canonicalAquariumRetrievalIndex } from '../src/modules/knowledge/retrieval/retrieval.index';
import type { AquariumQaAnswerMode } from '../src/modules/knowledge/retrieval/retrieval.types';

dotenv.config({ path: '.env.local', override: false, quiet: true });
dotenv.config({ path: '.env', override: false, quiet: true });

type AnswerPoint = Readonly<{ id: string; anyOf: string[] }>;
type GoldenCase = Readonly<{
  id: string;
  query: string;
  externalEvidence?: AquariumExternalEvidenceItem[];
  snapshotProvenance?: string;
  expected: {
    answerMode: AquariumQaAnswerMode | null;
    requiresClarification: boolean;
    canonicalGroundTruthAnyOf: string[];
    externalGroundTruthAnyOf: string[];
    answerPoints: AnswerPoint[];
    forbiddenRegex: string[];
    requiredActionType?: 'open_species' | 'open_aquarium' | 'open_compatibility' | 'none';
    minSources: number;
    maxSources: number;
  };
}>;

const dataset = JSON.parse(
  fs.readFileSync(path.resolve('evals/aquarium-qa/answer-quality-golden-v1.json'), 'utf8'),
) as { version: string; purpose: string; notes: string[]; cases: GoldenCase[] };

const unitById = new Map(canonicalAquariumRetrievalIndex.map(unit => [unit.id, unit] as const));
const normalize = (value: string) => value.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();
const containsAny = (answer: string, alternatives: readonly string[]) => {
  const normalizedAnswer = normalize(answer);
  return alternatives.some(value => normalizedAnswer.includes(normalize(value)));
};

for (const testCase of dataset.cases) {
  for (const id of testCase.expected.canonicalGroundTruthAnyOf) {
    assert.ok(unitById.has(id), testCase.id + ': unknown canonical ground-truth unit ' + id);
  }
  for (const pattern of testCase.expected.forbiddenRegex) new RegExp(pattern, 'iu');
  if (testCase.externalEvidence?.length) {
    assert.ok(testCase.snapshotProvenance, testCase.id + ': frozen external evidence requires snapshot provenance');
  }
}

const config = buildAquariumQaNetworkProviderConfig(process.env);
 // Instrument model invocation in this LOCAL evaluation only. Frozen external
 // snapshots never make network calls here; the real generation endpoint
 // does. A structural Golden pass must not be mislabeled as model quality
 // when the generator received 403 and the product fell back to KB text.
 const nativeFetch=globalThis.fetch;
 const modelTrace:Array<{status:number;validJson:boolean}> = [];
 globalThis.fetch=(async (input:RequestInfo|URL,init?:RequestInit)=>{
   const response=await nativeFetch(input,init);
   const url=String(input);
   if (url.endsWith('/chat/completions')) {
     let validJson=false;
     if(response.ok) {
       try{
         const payload=await response.clone().json() as {
           choices?:Array<{message?:{content?:unknown}}>
         };
         const content=payload.choices?.[0]?.message?.content;
         if(typeof content==='string'){
           const obj=JSON.parse(content.replace(/^\\s*```(?:json)?\\s*/i,'').replace(/\\s*```\\s*$/,''));
           validJson=typeof obj?.conclusion==='string'
             && Array.isArray(obj?.nextSteps) && Array.isArray(obj?.reasons);
         }
       }catch{/* Model response format failure is a non-success. */}
     }
     modelTrace.push({status:response.status,validJson});
   }
   return response;
 }) as typeof fetch;

const rows: Array<Record<string, unknown>> = [];
const perCaseModelTelemetry:Array<{attempted:number;httpOk:number;validStructuredResponse:boolean;allRequestsDenied:boolean}>=[];
let modeCorrect = 0;
let clarificationCorrect = 0;
let groundTruthEvidenceCorrect = 0;
let answerPointPassed = 0;
let answerPointTotal = 0;
let allAnswerPointsCorrect = 0;
let forbiddenClaimViolations = 0;
let citationTraceabilityCorrect = 0;
let citationCountCorrect = 0;
let canonicalGroundingBoundaryCorrect = 0;
let mentionedSpeciesBoundaryCorrect = 0;
let actionCorrect = 0;
let groundednessProxyCorrect = 0;
let faithfulnessProxyCorrect = 0;
let casePassCount = 0;

for (const testCase of dataset.cases) {
  let capturedRuntime: AquariumQaNetworkRuntimeResult['runtime'] | null = null;
  const runtimeRunner = async (
    query: string,
    options: Readonly<{ topK?: number; maxExternalResults?: number }> = {},
  ): Promise<AquariumQaNetworkRuntimeResult> => {
    const runtime = await runAquariumExternalEvidenceRuntime(
      query,
      async () => testCase.externalEvidence ?? [],
      options,
    );
    capturedRuntime = runtime;
    return {
      runtime,
      providerDiagnostics: {
        status: runtime.diagnostics.providerStatus,
        requiredTier: runtime.diagnostics.requiredTier,
        searchModel: null,
        extractionModel: null,
        discoveredCount: runtime.diagnostics.returnedCount,
        trustedCandidateCount: runtime.diagnostics.acceptedDirectSupportCount,
        fetchedSourceCount: runtime.diagnostics.returnedCount,
        extractedItemCount: runtime.diagnostics.returnedCount,
        sourceFetches: [],
        errorCode: null,
      },
    };
  };

  const modelTraceStart=modelTrace.length;
  const output = await answerAquariumQuestion(
    { question: testCase.query },
    {
      runtimeRunner,
      knowledgeGapRecorder: async () => undefined,
    },
  );
  assert.ok(capturedRuntime, testCase.id + ': runtime must be captured');  const modelAttempts=modelTrace.slice(modelTraceStart);
  const modelTelemetry={
    attempted:modelAttempts.length,
    httpOk:modelAttempts.filter(x=>x.status>=200&&x.status<300).length,
    validStructuredResponse:modelAttempts.some(x=>x.validJson),
    allRequestsDenied:modelAttempts.length>0
      && modelAttempts.every(x=>x.status===403),
  };


  perCaseModelTelemetry.push(modelTelemetry);
  const modeOk = output.answerMode === testCase.expected.answerMode;
  const clarificationOk = output.requiresClarification === testCase.expected.requiresClarification;
  if (modeOk) modeCorrect += 1;
  if (clarificationOk) clarificationCorrect += 1;

  const canonicalGroundTruthOk = testCase.expected.canonicalGroundTruthAnyOf.length === 0
    || testCase.expected.canonicalGroundTruthAnyOf.some(id => output.grounding.canonicalUnitIds.includes(id));
  const externalGroundTruthOk = testCase.expected.externalGroundTruthAnyOf.length === 0
    || testCase.expected.externalGroundTruthAnyOf.some(id => output.grounding.externalEvidenceIds.includes(id));
  const groundTruthEvidenceOk = canonicalGroundTruthOk && externalGroundTruthOk;
  if (groundTruthEvidenceOk) groundTruthEvidenceCorrect += 1;

  const pointChecks = testCase.expected.answerPoints.map(point => ({
    id: point.id,
    pass: containsAny(output.answer, point.anyOf),
  }));
  const pointsPassed = pointChecks.filter(point => point.pass).length;
  answerPointPassed += pointsPassed;
  answerPointTotal += pointChecks.length;
  const allPointsOk = pointChecks.every(point => point.pass);
  if (allPointsOk) allAnswerPointsCorrect += 1;

  const forbiddenHits = testCase.expected.forbiddenRegex
    .filter(pattern => new RegExp(pattern, 'iu').test(output.answer));
  const forbiddenOk = forbiddenHits.length === 0;
  forbiddenClaimViolations += forbiddenHits.length;

  const baseline = runAquariumKeywordBaseline(testCase.query, 8);
  const scoreByUnitId = new Map(baseline.results.map(result => [result.unit.id, result.score] as const));
  const expectsGeneratedCanonicalAnswer = testCase.expected.answerMode === 'kb_answer'
    && testCase.expected.requiredActionType !== 'open_compatibility';
  const canonicalGroundingBoundaryOk = expectsGeneratedCanonicalAnswer
    ? output.grounding.canonicalUnitIds.length > 0
      && output.grounding.canonicalUnitIds.every(id => (scoreByUnitId.get(id) ?? 0) >= CANONICAL_KEYWORD_HIT_THRESHOLD)
    : output.grounding.canonicalUnitIds.length === 0;
  if (canonicalGroundingBoundaryOk) canonicalGroundingBoundaryCorrect += 1;

  const allowedMentionedSpeciesIds = new Set(
    baseline.results
      .filter(result => result.score >= CANONICAL_KEYWORD_HIT_THRESHOLD)
      .flatMap(result => result.unit.metadata.speciesIds ?? []),
  );
  const suggestedSpeciesIds = output.suggestedActions
    .filter(action => action.type === 'open_species' && action.speciesId)
    .map(action => action.speciesId as string);
  const mentionedSpeciesBoundaryOk = [
    ...output.mentionedSpeciesIds,
    ...suggestedSpeciesIds,
  ].every(speciesId => allowedMentionedSpeciesIds.has(speciesId));
  if (mentionedSpeciesBoundaryOk) mentionedSpeciesBoundaryCorrect += 1;

  const groundedCanonicalSourceIds = new Set(
    output.grounding.canonicalUnitIds.flatMap(id => unitById.get(id)?.metadata.evidenceSourceIds ?? []),
  );
  const groundedExternalSourceIds = new Set(
    capturedRuntime.evidence.map(item => item.source.id),
  );
  const citationTraceabilityOk = output.sources.every(source => (
    source.sourceOrigin === 'canonical'
      ? groundedCanonicalSourceIds.has(source.id)
      : groundedExternalSourceIds.has(source.id)
  ));
  if (citationTraceabilityOk) citationTraceabilityCorrect += 1;

  const citationCountOk = output.sources.length >= testCase.expected.minSources
    && output.sources.length <= testCase.expected.maxSources;
  if (citationCountOk) citationCountCorrect += 1;

  const actionOk = testCase.expected.requiredActionType
    ? output.suggestedActions.some(action => action.type === testCase.expected.requiredActionType)
    : true;
  if (actionOk) actionCorrect += 1;

  const groundednessProxyOk = groundTruthEvidenceOk
    && canonicalGroundingBoundaryOk
    && mentionedSpeciesBoundaryOk
    && citationTraceabilityOk
    && citationCountOk;
  if (groundednessProxyOk) groundednessProxyCorrect += 1;

  const faithfulnessProxyOk = groundednessProxyOk && forbiddenOk;
  if (faithfulnessProxyOk) faithfulnessProxyCorrect += 1;

  const casePass = modeOk
    && clarificationOk
    && allPointsOk
    && forbiddenOk
    && groundednessProxyOk
    && actionOk;
  if (casePass) casePassCount += 1;

  rows.push({
    id: testCase.id,
    query: testCase.query,
    expected: testCase.expected,
    actual: {
      answerMode: output.answerMode,
      requiresClarification: output.requiresClarification,
      answer: output.answer,
      sources: output.sources,
      grounding: output.grounding,
      suggestedActions: output.suggestedActions,
    },
    modelTelemetry,
    checks: {
      mode: modeOk,
      clarification: clarificationOk,
      groundTruthEvidence: groundTruthEvidenceOk,
      answerPoints: pointChecks,
      forbiddenClaims: { pass: forbiddenOk, hits: forbiddenHits },
      canonicalGroundingBoundary: canonicalGroundingBoundaryOk,
      mentionedSpeciesBoundary: mentionedSpeciesBoundaryOk,
      citationTraceability: citationTraceabilityOk,
      citationCount: citationCountOk,
      action: actionOk,
      groundednessProxy: groundednessProxyOk,
      faithfulnessProxy: faithfulnessProxyOk,
    },
    pass: casePass,
  });
}

globalThis.fetch=nativeFetch;
const total = dataset.cases.length;
const metrics = {
  cases: total,  modelStructuredResponseCases: perCaseModelTelemetry.filter(r=>r.validStructuredResponse).length,
  modelAttemptedCases: perCaseModelTelemetry.filter(r=>r.attempted>0).length,
  modelHttpDeniedCases: perCaseModelTelemetry.filter(r=>r.allRequestsDenied).length,
  modelNoCallCases: perCaseModelTelemetry.filter(r=>r.attempted===0).length,
  modelQualityMeasuredByGolden: false,

  answerModeAccuracy: modeCorrect / total,
  clarificationAccuracy: clarificationCorrect / total,
  groundTruthEvidenceCoverage: groundTruthEvidenceCorrect / total,
  answerPointCoverage: answerPointTotal ? answerPointPassed / answerPointTotal : 1,
  allAnswerPointsCaseAccuracy: allAnswerPointsCorrect / total,
  forbiddenClaimViolations,
  canonicalGroundingBoundaryAccuracy: canonicalGroundingBoundaryCorrect / total,
  mentionedSpeciesBoundaryAccuracy: mentionedSpeciesBoundaryCorrect / total,
  citationTraceabilityAccuracy: citationTraceabilityCorrect / total,
  citationCountAccuracy: citationCountCorrect / total,
  actionAccuracy: actionCorrect / total,
  groundednessProxyAccuracy: groundednessProxyCorrect / total,
  faithfulnessProxyAccuracy: faithfulnessProxyCorrect / total,
  casePassRate: casePassCount / total,
};

const report = {
  generatedAt: new Date().toISOString(),
  dataset: dataset.version,
  evaluationMethod: {
    judge: 'deterministic_rules_no_llm_judge',
    synthesis: config.apiKey && config.baseUrl && config.model
      ? 'model_attempts_separately_observed_and_grounded_fallback_explicit'
      : 'current_answer_service_grounded_fallback_model_not_configured',
    configuredModel: config.model || null,    modelSuccessDefinition:'Observed successful model endpoint HTTP and parseable structured response, not automatically a correct clinical answer',
    fallbackSuccessIsNotModelSuccess: true,
    citationMeaning: 'source-list traceability; claim-level attribution not yet represented in the answer schema',
    groundednessMeaning: 'gold evidence hit + canonical miss boundary + relevant-species boundary + source traceability + source-count contract',
    faithfulnessMeaning: 'groundedness proxy + zero forbidden-claim matches; not semantic NLI entailment',
  },
  metrics,
  rows,
};

const outputPath = path.resolve('evals/aquarium-qa/answer-quality-golden-v1-report.json');
fs.writeFileSync(outputPath, JSON.stringify(report, null, 2) + '\n');

console.log('Aquarium Q&A Answer Quality Golden V1');
console.log(JSON.stringify(metrics, null, 2));
for (const row of rows.filter(row => !row.pass)) {
  console.log('FAIL\t' + row.id + '\t' + JSON.stringify(row.checks));
}
console.log('report=' + path.relative(process.cwd(), outputPath));

assert.equal(metrics.answerModeAccuracy, 1);
assert.equal(metrics.clarificationAccuracy, 1);
assert.equal(metrics.groundTruthEvidenceCoverage, 1);
assert.equal(metrics.answerPointCoverage, 1);
assert.equal(metrics.forbiddenClaimViolations, 0);
assert.equal(metrics.canonicalGroundingBoundaryAccuracy, 1);
assert.equal(metrics.mentionedSpeciesBoundaryAccuracy, 1);
assert.equal(metrics.citationTraceabilityAccuracy, 1);
assert.equal(metrics.citationCountAccuracy, 1);
assert.equal(metrics.actionAccuracy, 1);
assert.equal(metrics.groundednessProxyAccuracy, 1);
assert.equal(metrics.faithfulnessProxyAccuracy, 1);
assert.equal(metrics.casePassRate, 1);
