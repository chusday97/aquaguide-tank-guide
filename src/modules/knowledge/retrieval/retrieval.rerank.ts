import type { AquariumKeywordSearchResult } from './retrieval.baseline';
import type { AquariumRetrievalUnit } from './retrieval.types';

export type AquariumRerankCandidate = Readonly<{
  id: string;
  originalRank: number;
  title: string;
  content: string;
  corpus: AquariumRetrievalUnit['metadata']['corpus'];
  risk: AquariumRetrievalUnit['metadata']['risk'];
  reviewStatus: AquariumRetrievalUnit['metadata']['reviewStatus'];
  executionStatus: AquariumRetrievalUnit['metadata']['executionStatus'];
  authorityUse: AquariumRetrievalUnit['metadata']['authorityUse'];
  speciesIds: readonly string[];
}>;

export type AquariumRerankRequest = Readonly<{
  query: string;
  candidates: readonly AquariumRerankCandidate[];
}>;

export type AquariumRerankProvider = (
  request: AquariumRerankRequest,
) => Promise<readonly string[]>;

export type AquariumBoundedRerankDiagnostics = Readonly<{
  providerStatus: 'applied' | 'fallback';
  fallbackReason: 'provider_error' | 'no_valid_ids' | null;
  originalCount: number;
  returnedCount: number;
  acceptedCount: number;
  unknownIdCount: number;
  duplicateIdCount: number;
  omittedIdCount: number;
}>;

export type AquariumBoundedRerankResult = Readonly<{
  results: readonly AquariumKeywordSearchResult[];
  diagnostics: AquariumBoundedRerankDiagnostics;
}>;

const freezeCandidate = (
  result: AquariumKeywordSearchResult,
  originalRank: number,
): AquariumRerankCandidate => Object.freeze({
  id: result.unit.id,
  originalRank,
  title: result.unit.title,
  content: result.unit.content,
  corpus: result.unit.metadata.corpus,
  risk: result.unit.metadata.risk,
  reviewStatus: result.unit.metadata.reviewStatus,
  executionStatus: result.unit.metadata.executionStatus,
  authorityUse: result.unit.metadata.authorityUse,
  speciesIds: Object.freeze([...(result.unit.metadata.speciesIds || [])]),
});

const fallbackResult = (
  candidates: readonly AquariumKeywordSearchResult[],
  reason: AquariumBoundedRerankDiagnostics['fallbackReason'],
  returnedCount = 0,
): AquariumBoundedRerankResult => ({
  results: [...candidates],
  diagnostics: {
    providerStatus: 'fallback',
    fallbackReason: reason,
    originalCount: candidates.length,
    returnedCount,
    acceptedCount: 0,
    unknownIdCount: 0,
    duplicateIdCount: 0,
    omittedIdCount: 0,
  },
});

/**
 * Ordering-only RAG boundary.
 *
 * The provider never receives authority to add knowledge, drop deterministic
 * candidates, change review/execution metadata, decide canonical hit/miss, or
 * alter Compatibility verdicts. Provider failures degrade to the original
 * deterministic keyword order.
 */
export const rerankAquariumCandidatesBounded = async (
  query: string,
  candidates: readonly AquariumKeywordSearchResult[],
  provider: AquariumRerankProvider,
): Promise<AquariumBoundedRerankResult> => {
  if (candidates.length === 0) return fallbackResult(candidates, 'no_valid_ids');

  const originalIds = candidates.map(result => result.unit.id);
  const allowedIds = new Set(originalIds);
  const byId = new Map(candidates.map(result => [result.unit.id, result]));
  const providerCandidates = Object.freeze(
    candidates.map((result, index) => freezeCandidate(result, index + 1)),
  );

  let returnedIds: readonly string[];
  try {
    returnedIds = await provider(Object.freeze({
      query,
      candidates: providerCandidates,
    }));
  } catch {
    return fallbackResult(candidates, 'provider_error');
  }

  const seen = new Set<string>();
  const accepted: string[] = [];
  let unknownIdCount = 0;
  let duplicateIdCount = 0;

  for (const id of Array.isArray(returnedIds) ? returnedIds : []) {
    if (!allowedIds.has(id)) {
      unknownIdCount += 1;
      continue;
    }
    if (seen.has(id)) {
      duplicateIdCount += 1;
      continue;
    }
    seen.add(id);
    accepted.push(id);
  }

  if (accepted.length === 0) {
    return {
      ...fallbackResult(candidates, 'no_valid_ids', Array.isArray(returnedIds) ? returnedIds.length : 0),
      diagnostics: {
        providerStatus: 'fallback',
        fallbackReason: 'no_valid_ids',
        originalCount: candidates.length,
        returnedCount: Array.isArray(returnedIds) ? returnedIds.length : 0,
        acceptedCount: 0,
        unknownIdCount,
        duplicateIdCount,
        omittedIdCount: candidates.length,
      },
    };
  }

  const omitted = originalIds.filter(id => !seen.has(id));
  const normalizedIds = [...accepted, ...omitted];
  const results = normalizedIds.map(id => byId.get(id)!);

  return {
    results,
    diagnostics: {
      providerStatus: 'applied',
      fallbackReason: null,
      originalCount: candidates.length,
      returnedCount: Array.isArray(returnedIds) ? returnedIds.length : 0,
      acceptedCount: accepted.length,
      unknownIdCount,
      duplicateIdCount,
      omittedIdCount: omitted.length,
    },
  };
};
