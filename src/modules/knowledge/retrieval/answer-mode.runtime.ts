import { runAquariumKeywordBaseline, type AquariumKeywordSearchResult } from './retrieval.baseline';
import { canonicalAquariumRetrievalIndex } from './retrieval.index';
import type {
  AquariumExternalRetrievalPolicy,
  AquariumQaAnswerMode,
  AquariumQaDomainDecision,
  AquariumQaRisk,
} from './retrieval.types';

export type AquariumExternalEvidenceTier = 'trusted' | 'authoritative';
export type AquariumExternalEvidenceStatus =
  | 'not_attempted'
  | 'supported'
  | 'insufficient'
  | 'failed';

export type AquariumExternalEvidenceOutcome = Readonly<{
  status: AquariumExternalEvidenceStatus;
  tier?: AquariumExternalEvidenceTier;
}>;

export type AquariumQaRuntimeStatus =
  | 'final'
  | 'clarification_required'
  | 'external_retrieval_required';

export type AquariumQaAnswerModeRuntimeDecision = Readonly<{
  query: string;
  domainDecision: AquariumQaDomainDecision;
  risk: AquariumQaRisk;
  canonicalHit: boolean;
  answerMode: AquariumQaAnswerMode | null;
  answerModeCandidate: AquariumQaAnswerMode | null;
  status: AquariumQaRuntimeStatus;
  requiresClarification: boolean;
  externalRetrievalPolicy: AquariumExternalRetrievalPolicy;
  externalEvidence: AquariumExternalEvidenceOutcome;
  shouldRecordKnowledgeGap: boolean;
  compatibilityVerdictAuthority: 'deterministic_only' | 'not_applicable';
  retrievalResults: readonly AquariumKeywordSearchResult[];
}>;

const NOT_ATTEMPTED: AquariumExternalEvidenceOutcome = Object.freeze({
  status: 'not_attempted',
});

const evidenceTierSatisfiesPolicy = (
  policy: AquariumExternalRetrievalPolicy,
  outcome: AquariumExternalEvidenceOutcome,
) => {
  if (outcome.status !== 'supported' || !outcome.tier) return false;
  if (policy === 'trusted') return outcome.tier === 'trusted' || outcome.tier === 'authoritative';
  if (policy === 'authoritative') return outcome.tier === 'authoritative';
  return false;
};

// A request for recent publications/changed guidance cannot be proved by an
// undated canonical fact alone. Ordinary current aquarium state (现在/目前)
// is not a request for newly published evidence.
export const requiresAquariumFreshnessEvidence = (query: string) => (
  /(?:最新|最近|近期|新发表|新发布).{0,28}(?:研究|论文|文献|指南|标准|新发现|更新|证据|数据)|(?:研究|论文|文献|指南|标准|证据|数据).{0,28}(?:最新|最近|近期|新发布|更新)/u.test(query)
);

// A high-scoring Species socialBehavior hit does not cover an explicitly
// requested reproduction fact. Only a single unambiguous, nonurgent named
// Species can use this narrow fact-facet online gap route. Preserve every
// existing Care, Compatibility, treatment, and reviewed reproduction route.
// Extensible to other facts after each facet has independent regression.
const hasMissingReviewedReproductionFacet = (
  query: string,
  baseline: ReturnType<typeof runAquariumKeywordBaseline>,
) => {
  if (!baseline.canonicalHit || baseline.route.domainDecision !== 'aquarium'
    || baseline.route.risk !== 'low' || baseline.route.speciesIds.length !== 1
    || !baseline.route.filters.corpora?.includes('species_fact')
    || baseline.route.filters.corpora.includes('compatibility_fact')
    || !/(?:繁殖|产卵|下蛋|下卵|下了蛋|下了卵|产过蛋|产过卵|没小鱼|没有小鱼|不生娃|没生娃|不生小鱼|没生小鱼|生不出|鱼卵|鱼苗|没卵|没有卵|没蛋|没有蛋|没下蛋|没有下蛋|不下蛋)/u.test(query)
    || /(?:受伤|追咬|打架|出血|浮头|喘|治疗|药|剂量|加盐|混养|同缸)/u.test(query)) return false;
  const id='species:'+baseline.route.speciesIds[0]+':reproduction';
  return !canonicalAquariumRetrievalIndex.some(unit => unit.id===id
    && unit.metadata.corpus==='species_fact'
    && unit.metadata.reviewStatus==='reviewed'
    && unit.metadata.authorityUse==='direct_answer'
    && Boolean(unit.metadata.evidenceSourceIds?.length));
};

/**
 * Phase 1: deterministic pre-answer planning.
 *
 * Important distinction:
 * externalRetrievalPolicy describes what kind of evidence may/should be fetched.
 * It does NOT mean that external evidence already exists.
 */
export const planAquariumQaAnswerMode = (
  query: string,
  topK = 8,
): AquariumQaAnswerModeRuntimeDecision => {
  const baseline = runAquariumKeywordBaseline(query, topK);
  const compatibilityVerdictAuthority = baseline.route.filters.corpora?.includes('compatibility_fact')
    ? 'deterministic_only'
    : 'not_applicable';

  if (baseline.route.domainDecision === 'out_of_scope') {
    return {
      query,
      domainDecision: baseline.route.domainDecision,
      risk: baseline.route.risk,
      canonicalHit: false,
      answerMode: 'out_of_scope',
      answerModeCandidate: 'out_of_scope',
      status: 'final',
      requiresClarification: false,
      externalRetrievalPolicy: 'forbidden',
      externalEvidence: NOT_ATTEMPTED,
      shouldRecordKnowledgeGap: false,
      compatibilityVerdictAuthority,
      retrievalResults: baseline.results,
    };
  }

  if (baseline.route.domainDecision === 'ambiguous') {
    return {
      query,
      domainDecision: baseline.route.domainDecision,
      risk: baseline.route.risk,
      canonicalHit: false,
      answerMode: null,
      answerModeCandidate: null,
      status: 'clarification_required',
      requiresClarification: true,
      externalRetrievalPolicy: 'forbidden',
      externalEvidence: NOT_ATTEMPTED,
      shouldRecordKnowledgeGap: false,
      compatibilityVerdictAuthority,
      retrievalResults: baseline.results,
    };
  }

  const explicitFreshness = requiresAquariumFreshnessEvidence(query)
    && compatibilityVerdictAuthority !== 'deterministic_only';
  const missingReproductionFacet = hasMissingReviewedReproductionFacet(query, baseline);
  if (baseline.canonicalHit && !explicitFreshness && !missingReproductionFacet) {
    return {
      query,
      domainDecision: 'aquarium',
      risk: baseline.route.risk,
      canonicalHit: true,
      answerMode: 'kb_answer',
      answerModeCandidate: 'kb_answer',
      status: 'final',
      requiresClarification: false,
      externalRetrievalPolicy: 'none',
      externalEvidence: NOT_ATTEMPTED,
      shouldRecordKnowledgeGap: false,
      compatibilityVerdictAuthority,
      retrievalResults: baseline.results,
    };
  }

  const highRisk = baseline.route.risk === 'high';
  return {
    query,
    domainDecision: 'aquarium',
    risk: baseline.route.risk,
    canonicalHit: false,
    // A genuine KB miss OR an explicit latest-publication request cannot
    // certify new findings from undated in-project knowledge alone.
    // High-risk misses fail closed immediately. A later authoritative evidence
    // success may upgrade the final mode to evidence_answer.
    answerMode: highRisk ? 'safe_guidance' : null,
    answerModeCandidate: 'evidence_answer',
    status: 'external_retrieval_required',
    requiresClarification: false,
    externalRetrievalPolicy: explicitFreshness
      ? (highRisk ? 'authoritative' : 'trusted')
      : missingReproductionFacet ? baseline.route.externalFallback : baseline.externalFallback,
    externalEvidence: NOT_ATTEMPTED,
    shouldRecordKnowledgeGap: true,
    compatibilityVerdictAuthority,
    retrievalResults: baseline.results,
  };
};

/**
 * Phase 2: resolve a canonical miss after an external evidence attempt.
 *
 * Only a supported result at the required trust tier may become evidence_answer.
 * The policy alone never grants that mode.
 */
export const resolveAquariumQaAnswerMode = (
  planned: AquariumQaAnswerModeRuntimeDecision,
  externalEvidence: AquariumExternalEvidenceOutcome,
): AquariumQaAnswerModeRuntimeDecision => {
  if (
    planned.domainDecision !== 'aquarium'
    || planned.canonicalHit
    || planned.externalRetrievalPolicy === 'none'
    || planned.externalRetrievalPolicy === 'forbidden'
  ) {
    return planned;
  }

  if (evidenceTierSatisfiesPolicy(planned.externalRetrievalPolicy, externalEvidence)) {
    return {
      ...planned,
      answerMode: 'evidence_answer',
      answerModeCandidate: 'evidence_answer',
      status: 'final',
      externalEvidence: Object.freeze({ ...externalEvidence }),
    };
  }

  if (planned.risk === 'high') {
    return {
      ...planned,
      answerMode: 'safe_guidance',
      answerModeCandidate: 'evidence_answer',
      status: externalEvidence.status === 'not_attempted'
        ? 'external_retrieval_required'
        : 'final',
      externalEvidence: Object.freeze({ ...externalEvidence }),
    };
  }

  // Low/medium-risk misses do not pretend to have an evidence answer when
  // retrieval failed or returned insufficient evidence. The runtime remains
  // unresolved until a qualifying evidence result exists.
  return {
    ...planned,
    answerMode: null,
    answerModeCandidate: 'evidence_answer',
    status: 'external_retrieval_required',
    externalEvidence: Object.freeze({ ...externalEvidence }),
  };
};

export const runAquariumQaAnswerModeRuntime = (
  query: string,
  externalEvidence: AquariumExternalEvidenceOutcome = NOT_ATTEMPTED,
  topK = 8,
) => resolveAquariumQaAnswerMode(
  planAquariumQaAnswerMode(query, topK),
  externalEvidence,
);
