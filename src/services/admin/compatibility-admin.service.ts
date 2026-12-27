import type {
  CompatibilityCitationSnapshot,
  CompatibilityPairRuleRevisionInput,
  CompatibilityProfileRevisionInput,
  CompatibilityProfileRevisionStatus,
  CompatibilityRevisionReviewMutation,
} from '../../../packages/contracts/src';
import { apiRequest, createIdempotencyKey } from '../api/api-client';
import { isLocalBusinessAdminMode } from './local-business-admin.store';
import { localCompatibilityAdminStore } from './local-compatibility-admin.store';
import type { CompatibilitySpeciesOnboardingAssessment, CompatibilitySpeciesIdentityResolution } from '../compatibility/species-onboarding-research.service';
import type { CompatibilityOnboardingReviewPacket, CompatibilityOnboardingReviewWorkItem } from '../compatibility/onboarding-review-packet.service';

export type CompatibilityRevisionImpactReport = {
  kind: 'profile' | 'pair_rule';
  baselineVersion: number;
  changedFields: string[];
  changes: Array<{ field: string; before: unknown; after: unknown }>;
};

export type CompatibilityRegressionDecision = {
  status: 'compatible' | 'caution' | 'not_recommended' | 'insufficient_data';
  riskLevel: 'none' | 'low' | 'medium' | 'high' | 'unknown';
  blocking: string[];
  warning: string[];
  missing: string[];
};
export type CompatibilityRegressionReport = {
  kind: 'profile' | 'pair_rule';
  targetKey: string;
  baselineVersion: number;
  authoritySequence: number;
  engineVersion: string;
  catalogFingerprint: string;
  regressionDigest: string;
  evaluatedScenarios: number;
  changedScenarios: number;
  changes: Array<{ scenario: string; species: [string, string]; before: CompatibilityRegressionDecision; after: CompatibilityRegressionDecision }>;
  generatedAt: string;
};

export type AdminCompatibilityProfileRevision = {
  id: string;
  speciesId: string;
  revisionNumber: number;
  baseProfileVersion?: number;
  behaviorTraits: string[];
  minimumGroupSize?: number | null;
  predationTargets: string[];
  confidence: CompatibilityProfileRevisionInput['confidence'];
  requiredFacts: CompatibilityProfileRevisionInput['requiredFacts'];
  stockingGuidance?: CompatibilityProfileRevisionInput['stockingGuidance'];
  stageRiskRules: CompatibilityProfileRevisionInput['stageRiskRules'];
  stageRiskEvidenceResolution?: Record<string, Array<{ sourceKey: string; sourceId: string; version: number }>>;
  status: CompatibilityProfileRevisionStatus;
  citationSnapshots: CompatibilityCitationSnapshot[];
  evidenceResolution?: Array<{ sourceKey: string; sourceId: string; version: number }>;
  impactReport?: CompatibilityRevisionImpactReport;
  regressionReport?: CompatibilityRegressionReport;
  impactCheckedAt?: string;
  reviewNote?: string | null;
  version: number;
  species: { catalogKey: string; name: string; scientificName: string };
};

export type CompatibilityProfileDraftInput = CompatibilityProfileRevisionInput;

export type CompatibilityFieldReviewInbox = {
  taskId: string;
  speciesId: 'sp_0458';
  scientificName: 'Kryptopterus vitreolus';
  field: 'social_behavior';
  queue: 'field_review';
  proposedValue: { mode: 'group'; minimumGroupSize: null };
  sources: Array<{ id: string; title: string; publisher: string; url: string; contentSha256: string }>;
  scientificSignoff: 'pending';
  rightsSignoff: 'pending';
  evidenceScope: 'conspecific_schooling_only';
  sourceState: 'local_review_manifest_not_live_db_approval';
  approvalEnabled: false;
  writesAuthority: false;
  writesPairRules: false;
};

/** Admin-authenticated, read-only view of the ORIGINAL 95-field Reviewer batch.
 * This type carries no browser import of the private source JSON. */
export type CompatibilityM2FieldReviewBatch = {
  schemaVersion: number;
  kind: string;
  summary: {
    reviewed: number;
    unready: number;
    directGapSlots: number;
    [key: string]: unknown;
  };
  rows: Array<{
    speciesId: string;
    commonName: string;
    scientificName: string;
    field: string;
    lane: 'draft' | 'reviewed_unknown' | 'no_review';
    priorityCohort20: boolean;
    nextStep: string;
    reviewAction: string;
    originalCitations: unknown[];
    sourceLinks: Array<{ id: string; title: string; url: string }>;
    unmappedOldCitationCount: number;
    openCommercialSourceClaims: number;
    [key: string]: unknown;
  }>;
  sourceInputSHA256: Record<string, string>;
};

export type AdminCompatibilityProfileRevisionWorkspace = { revisions: AdminCompatibilityProfileRevision[]; writableCatalogKeys: string[] };



export type AdminCompatibilityPairRuleRevision = {
  id: string;
  speciesAId: string;
  speciesBId: string;
  revisionNumber: number;
  baseRuleVersion?: number;
  verdict: CompatibilityPairRuleRevisionInput['verdict'];
  riskType: string;
  reason: string;
  mitigation: string[];
  basis: CompatibilityPairRuleRevisionInput['basis'];
  confidence: CompatibilityPairRuleRevisionInput['confidence'];
  status: CompatibilityProfileRevisionStatus;
  citationSnapshots: CompatibilityCitationSnapshot[];
  evidenceResolution?: Array<{ sourceKey: string; sourceId: string; version: number }>;
  impactReport?: CompatibilityRevisionImpactReport;
  regressionReport?: CompatibilityRegressionReport;
  impactCheckedAt?: string;
  reviewNote?: string | null;
  version: number;
  speciesA: { catalogKey: string; name: string; scientificName: string };
  speciesB: { catalogKey: string; name: string; scientificName: string };
};

export type AdminCompatibilityPairRuleRevisionWorkspace = { revisions: AdminCompatibilityPairRuleRevision[]; writablePairKeys: string[] };

export type CompatibilityOnboardingResearchPreview = {
  status: 'identity_hold' | 'research_assessed';
  identity: CompatibilitySpeciesIdentityResolution;
  assessment: CompatibilitySpeciesOnboardingAssessment | null;
  reviewPacket?: CompatibilityOnboardingReviewPacket;
  reviewWorkItem?: CompatibilityOnboardingReviewWorkItem;
  writesAuthority: false;
};

export const compatibilityAdminService = {
  // The optional private research-review inbox is not part of this release's
  // server API or approved publication source list. Fail locally, without an
  // HTTP call to the absent HEAD endpoint; the existing page displays pending.
  // Restore only after T1 record rights and T6 server+client SHA QA are accepted.
  getFieldReviewInbox: (): Promise<CompatibilityFieldReviewInbox> => Promise.reject(new Error('RESEARCH_REVIEW_INBOX_NOT_RELEASED')),
  getM2FieldReviewBatch: () => apiRequest<CompatibilityM2FieldReviewBatch>('/admin/compatibility/field-review-batch-95'),

  researchOnboardingPreview: (input: { catalogKey: string; scientificName: string; commonName?: string }) => apiRequest<CompatibilityOnboardingResearchPreview>('/admin/compatibility/research-preview', {
    method: 'POST',
    body: input,
  }),
  listProfileRevisions: () => isLocalBusinessAdminMode ? localCompatibilityAdminStore.listProfileRevisions() : apiRequest<AdminCompatibilityProfileRevisionWorkspace>('/admin/compatibility/profile-revisions'),
  listPairRuleRevisions: () => isLocalBusinessAdminMode ? localCompatibilityAdminStore.listPairRuleRevisions() : apiRequest<AdminCompatibilityPairRuleRevisionWorkspace>('/admin/compatibility/pair-rule-revisions'),

  createPairRuleRevision: (input: CompatibilityPairRuleRevisionInput) => isLocalBusinessAdminMode ? localCompatibilityAdminStore.createPairRuleRevision(input) : apiRequest<AdminCompatibilityPairRuleRevision>('/admin/compatibility/pair-rule-revisions', {
    method: 'POST', body: input, idempotencyKey: createIdempotencyKey('compatibility-pair-rule-revision-create'),
  }),

  updatePairRuleRevision: (id: string, version: number, input: Partial<CompatibilityPairRuleRevisionInput>) => isLocalBusinessAdminMode ? localCompatibilityAdminStore.updatePairRuleRevision(id, version, input) : apiRequest<AdminCompatibilityPairRuleRevision>(`/admin/compatibility/pair-rule-revisions/${id}`, {
    method: 'PATCH', body: { ...input, version }, idempotencyKey: createIdempotencyKey('compatibility-pair-rule-revision-update'),
  }),

  submitPairRuleRevision: (id: string, version: number) => isLocalBusinessAdminMode ? localCompatibilityAdminStore.submitPairRuleRevision(id, version) : apiRequest<AdminCompatibilityPairRuleRevision>(`/admin/compatibility/pair-rule-revisions/${id}/submit`, {
    method: 'POST', body: { version }, idempotencyKey: createIdempotencyKey('compatibility-pair-rule-revision-submit'),
  }),

  repairPairRuleReviewChecks: (id: string, version: number) => isLocalBusinessAdminMode ? localCompatibilityAdminStore.repairPairRuleReviewChecks(id, version) : apiRequest<AdminCompatibilityPairRuleRevision>(`/admin/compatibility/pair-rule-revisions/${id}/repair-checks`, {
    method: 'POST', body: { version }, idempotencyKey: createIdempotencyKey('compatibility-pair-rule-review-check-repair'),
  }),

  reviewPairRuleRevision: (id: string, input: CompatibilityRevisionReviewMutation) => isLocalBusinessAdminMode ? localCompatibilityAdminStore.reviewPairRuleRevision(id, input) : apiRequest<AdminCompatibilityPairRuleRevision>(`/admin/compatibility/pair-rule-revisions/${id}/review`, {
    method: 'POST', body: input, idempotencyKey: createIdempotencyKey('compatibility-pair-rule-revision-review'),
  }),

  publishPairRuleRevision: (id: string, version: number) => isLocalBusinessAdminMode ? localCompatibilityAdminStore.publishPairRuleRevision(id, version) : apiRequest<AdminCompatibilityPairRuleRevision>(`/admin/compatibility/pair-rule-revisions/${id}/publish`, {
    method: 'POST', body: { version }, idempotencyKey: createIdempotencyKey('compatibility-pair-rule-revision-publish'),
  }),

  createProfileRevision: (input: CompatibilityProfileDraftInput) => isLocalBusinessAdminMode ? localCompatibilityAdminStore.createProfileRevision(input) : apiRequest<AdminCompatibilityProfileRevision>('/admin/compatibility/profile-revisions', {
    method: 'POST',
    body: input,
    idempotencyKey: createIdempotencyKey('compatibility-profile-revision-create'),
  }),

  updateProfileRevision: (id: string, version: number, input: Partial<CompatibilityProfileDraftInput>) => isLocalBusinessAdminMode ? localCompatibilityAdminStore.updateProfileRevision(id, version, input) : apiRequest<AdminCompatibilityProfileRevision>(`/admin/compatibility/profile-revisions/${id}`, {
    method: 'PATCH',
    body: { ...input, version },
    idempotencyKey: createIdempotencyKey('compatibility-profile-revision-update'),
  }),

  submitProfileRevision: (id: string, version: number) => isLocalBusinessAdminMode ? localCompatibilityAdminStore.submitProfileRevision(id, version) : apiRequest<AdminCompatibilityProfileRevision>(`/admin/compatibility/profile-revisions/${id}/submit`, {
    method: 'POST',
    body: { version },
    idempotencyKey: createIdempotencyKey('compatibility-profile-revision-submit'),
  }),

  repairProfileReviewChecks: (id: string, version: number) => isLocalBusinessAdminMode ? localCompatibilityAdminStore.repairProfileReviewChecks(id, version) : apiRequest<AdminCompatibilityProfileRevision>(`/admin/compatibility/profile-revisions/${id}/repair-checks`, {
    method: 'POST',
    body: { version },
    idempotencyKey: createIdempotencyKey('compatibility-profile-review-check-repair'),
  }),

  reviewProfileRevision: (id: string, input: CompatibilityRevisionReviewMutation) => isLocalBusinessAdminMode ? localCompatibilityAdminStore.reviewProfileRevision(id, input) : apiRequest<AdminCompatibilityProfileRevision>(`/admin/compatibility/profile-revisions/${id}/review`, {
    method: 'POST', body: input, idempotencyKey: createIdempotencyKey('compatibility-profile-revision-review'),
  }),

  publishProfileRevision: (id: string, version: number) => isLocalBusinessAdminMode ? localCompatibilityAdminStore.publishProfileRevision(id, version) : apiRequest<AdminCompatibilityProfileRevision>(`/admin/compatibility/profile-revisions/${id}/publish`, {
    method: 'POST', body: { version }, idempotencyKey: createIdempotencyKey('compatibility-profile-revision-publish'),
  }),
};
