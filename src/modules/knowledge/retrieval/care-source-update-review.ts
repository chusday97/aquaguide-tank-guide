import { careTopicsData } from '../../../data/careTopicsData';
import { getCareActionEvidence } from '../../../data/careEvidence';
import { careGuideVersionManifest } from '../../../data/careGuideVersionManifest.generated';
import {
  resolveAquariumExternalSourceTrust,
  type AquariumNormalizedExternalEvidence,
} from './external-evidence.runtime';

// This is a REVIEW-ONLY bridge between an independently scoped source update
// and ONE exact canonical Care action. The external provider's 'contradicts'
// signal is relative to its query, NOT proof it refutes this Care action.
export type CareSourceUpdateCandidate = Readonly<{
  targetActionId: string;
  expectedGuideTextSha256: string;
  expectedActionText: string;
  assessedRelationToAction: 'possible_conflict' | 'supports' | 'unassessed';
  excerptVerification: 'server_fetched_exact_quote' | 'unverified';
  verifiedDocumentUrl: string;
  evidence: AquariumNormalizedExternalEvidence;
}>;

export type CareSourceUpdateStatus =
  | 'needs_human_review'
  | 'hold_invalid_target'
  | 'hold_stale_target'
  | 'hold_unassessed_relation'
  | 'hold_nonconflicting'
  | 'hold_unverified_excerpt'
  | 'hold_untrusted_source'
  | 'hold_unverified_publication_date';

const actions = new Map(careTopicsData.flatMap(topic => {
  const version = careGuideVersionManifest[topic.id as keyof typeof careGuideVersionManifest];
  if (!version) throw new Error('Missing current Guide version: ' + topic.id);
  return getCareActionEvidence(topic).map(action => [
    action.id, {
      guideId: topic.id,
      title: topic.title,
      guideSha: version.textSha256,
      action,
    },
  ] as const);
}));

const isVerifiedPageDate = (raw: string | undefined): raw is string => {
  if (!raw || !/^20\d{2}-\d{2}-\d{2}$/.test(raw)) return false;
  const millis = Date.parse(raw + 'T00:00:00Z');
  return Number.isFinite(millis)
    && new Date(millis).toISOString().slice(0, 10) === raw
    && millis <= Date.now();
};

const isBoundVerbatimCandidate = (item: CareSourceUpdateCandidate) => (
  item.excerptVerification === 'server_fetched_exact_quote'
  && item.verifiedDocumentUrl === item.evidence.source.url
  && item.evidence.sourceOrigin === 'external_ephemeral'
  && item.evidence.reviewStatus === 'unknown'
  && item.evidence.authorityUse === 'citation_only'
  && item.evidence.evidenceText.trim().length >= 20
  && item.evidence.source.id.trim().length > 0
  && item.evidence.source.title.trim().length > 0
  && item.evidence.claim.trim().length > 0
);

export const buildCareSourceUpdateReviewQueue = (
  candidates: readonly CareSourceUpdateCandidate[],
) => {
  const seen = new Set<string>();
  const entries = candidates.flatMap(item => {
    // Distinct target actions, source URLs, excerpts or provider assessments
    // remain independently reviewable. Exact duplicate batches are bounded.
    const key = JSON.stringify([
      item.targetActionId, item.evidence.source.url, item.evidence.evidenceText,
      item.assessedRelationToAction, item.excerptVerification, item.evidence.claimSupport,
    ]);
    if (seen.has(key)) return [];
    seen.add(key);

    const current = actions.get(item.targetActionId);
    const independentTrust = resolveAquariumExternalSourceTrust(item.evidence.source);
    const urlIsHttps = /^https:\/\//i.test(item.evidence.source.url);
    const sourceTier = urlIsHttps ? independentTrust.tier : 'untrusted';
    const publishedAtVerified = item.evidence.source.publicationDateEvidence === 'server_page_metadata'
      && isVerifiedPageDate(item.evidence.source.publishedAt);
    const target = {
      actionId: item.targetActionId,
      guideId: current?.guideId ?? null,
      guideTitle: current?.title ?? null,
      currentGuideTextSha256: current?.guideSha ?? null,
      actionText: current?.action.text ?? null,
      candidateSourceIds: current?.action.citations.map(citation => citation.id) ?? [],
    };
    // Sequence is intentional: an unanchored or stale review must never
    // acquire current-guide authority merely from a plausible source.
    const status: CareSourceUpdateStatus = !current
      ? 'hold_invalid_target'
      : item.expectedGuideTextSha256 !== current.guideSha
        || item.expectedActionText !== current.action.text
        ? 'hold_stale_target'
        : item.assessedRelationToAction === 'supports'
          ? 'hold_nonconflicting'
          : item.assessedRelationToAction !== 'possible_conflict'
            || item.evidence.queryRelevance !== 'direct'
            || item.evidence.claimSupport !== 'contradicts'
            ? 'hold_unassessed_relation'
            : !isBoundVerbatimCandidate(item)
              ? 'hold_unverified_excerpt'
              : sourceTier === 'untrusted'
                ? 'hold_untrusted_source'
                : !publishedAtVerified
                  ? 'hold_unverified_publication_date'
                  : 'needs_human_review';

    return [{
      status,
      target,
      currentActionExecutionStatus: current?.action.executionStatus ?? null,
      currentActionReviewStatus: current?.action.reviewStatus ?? null,
      external: {
        evidenceId: item.evidence.id,
        sourceId: item.evidence.source.id,
        sourceTitle: item.evidence.source.title,
        sourceUrl: item.evidence.source.url,
        sourceTier,
        sourcePublishedAt: publishedAtVerified ? item.evidence.source.publishedAt! : null,
        evidenceText: item.evidence.evidenceText,
        proposedRelationToAction: item.assessedRelationToAction,
        relationIsHumanVerified: false,
      },
      reviewerDecision: null,
      automaticContentChanges: false as const,
      externalEvidencePromoted: false as const,
    }];
  });
  return {
    schemaVersion: 1 as const,
    purpose: 'Candidate-only Care source update review. This file is not proof of conflict, approval or supersession.',
    summary: {
      inputCandidates: candidates.length,
      uniqueEntries: entries.length,
      readyForHumanReview: entries.filter(entry => entry.status === 'needs_human_review').length,
      held: entries.filter(entry => entry.status !== 'needs_human_review').length,
    },
    entries,
  };
};
