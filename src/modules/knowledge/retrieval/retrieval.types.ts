export type AquariumQaDomainDecision = 'aquarium' | 'out_of_scope' | 'ambiguous';

export type AquariumQaAnswerMode =
  | 'kb_answer'
  | 'evidence_answer'
  | 'safe_guidance'
  | 'out_of_scope';

export type AquariumQaRisk = 'low' | 'medium' | 'high';

export type AquariumRetrievalCorpus =
  | 'care_guide_summary'
  | 'care_action'
  | 'species_fact'
  | 'compatibility_fact'
  | 'evidence';

export type AquariumRetrievalMethod = 'keyword' | 'semantic';

export type AquariumRetrievalSourceOrigin = 'canonical' | 'external_ephemeral';

export type AquariumRetrievalReviewStatus =
  | 'reviewed'
  | 'pending'
  | 'draft'
  | 'review_required'
  | 'unknown';

export type AquariumRetrievalExecutionStatus =
  | 'executable'
  | 'review_required'
  | 'not_applicable';

export type AquariumRetrievalAuthorityUse =
  | 'direct_answer'
  | 'supporting_only'
  | 'citation_only';

export type AquariumRetrievalWaterType =
  | 'freshwater'
  | 'saltwater'
  | 'brackish'
  | 'unknown';

export type AquariumCareActionKind =
  | 'immediate'
  | 'avoid'
  | 'observe'
  | 'recheck'
  | 'next';

/**
 * Smallest auditable knowledge unit exposed to future retrieval infrastructure.
 *
 * Important:
 * - this is not an embedding/vector schema;
 * - one unit should preserve the source authority and execution boundary of the
 *   underlying Care action / Species fact / Compatibility fact / Evidence item;
 * - deterministic Compatibility verdicts are never stored as retrievable truth.
 */
export type AquariumRetrievalUnit = {
  id: string;
  parentId?: string;
  title: string;
  content: string;
  searchText: string;
  aliases?: string[];
  metadata: {
    domain: 'aquarium';
    corpus: AquariumRetrievalCorpus;
    locale: 'zh-CN' | 'en';
    topicTags: string[];
    risk: AquariumQaRisk;
    sourceOrigin: AquariumRetrievalSourceOrigin;
    reviewStatus: AquariumRetrievalReviewStatus;
    /** Original field-level human review date/time (not source publication or freshness expiry). */
    reviewedAt?: string;
    authorityUse: AquariumRetrievalAuthorityUse;
    executionStatus: AquariumRetrievalExecutionStatus;
    speciesIds?: string[];
    scientificNames?: string[];
    waterTypes?: AquariumRetrievalWaterType[];
    careGuideId?: string;
    /** Exact current Care guide text fingerprint; NOT a reviewed/approved source claim. */
    careGuideTextSha256?: string;
    careActionKind?: AquariumCareActionKind;
    compatibilityRuleCodes?: string[];
    evidenceSourceIds?: string[];
    compatibilityVerdictAuthority?: 'deterministic_only' | 'not_applicable';
  };
};

export type AquariumRetrievalFilter = {
  corpora?: AquariumRetrievalCorpus[];
  locales?: Array<'zh-CN' | 'en'>;
  topicTagsAny?: string[];
  riskLevels?: AquariumQaRisk[];
  sourceOrigins?: AquariumRetrievalSourceOrigin[];
  reviewStatuses?: AquariumRetrievalReviewStatus[];
  executionStatuses?: AquariumRetrievalExecutionStatus[];
  speciesIdsAny?: string[];
  speciesIdsSubsetOf?: string[];
  scientificNamesAny?: string[];
  waterTypesAny?: AquariumRetrievalWaterType[];
  careGuideIds?: string[];
  careActionKinds?: AquariumCareActionKind[];
  compatibilityRuleCodesAny?: string[];
  evidenceSourceIdsAny?: string[];
};

export type AquariumExternalRetrievalPolicy =
  | 'none'
  | 'trusted'
  | 'authoritative'
  | 'forbidden';

export type AquariumQaRetrievalPlan = {
  domainDecision: AquariumQaDomainDecision;
  risk: AquariumQaRisk;
  requiresClarification: boolean;
  answerModeCandidate?: AquariumQaAnswerMode;
  canonical: {
    filters: AquariumRetrievalFilter;
    methods: AquariumRetrievalMethod[];
    topK: number;
    rerank: boolean;
  };
  externalFallback: AquariumExternalRetrievalPolicy;
  recordKnowledgeGapOnMiss: boolean;
};

export type AquariumKnowledgeGap = {
  id: string;
  normalizedTopic: string;
  sampleQuery: string;
  risk: AquariumQaRisk;
  firstSeenAt: string;
  lastSeenAt: string;
  occurrenceCount: number;
  retrievalOutcome:
    | 'canonical_miss'
    | 'external_supported'
    | 'external_insufficient'
    | 'clarification_needed';
  promotionStatus: 'observed' | 'queued_for_review' | 'promoted' | 'held';
};
