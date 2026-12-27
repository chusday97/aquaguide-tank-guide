import { Router } from 'express';
import { z } from 'zod';
// Server-only original Reviewer batch. Never import this artifact in a browser page.
import originalM2FieldReviewBatch from '../../../../src/data/generated/aqua-m2-95-field-review-batch-20261128.json';
import {
  compatibilityPairRuleRevisionInputSchema,
  compatibilityPairRuleRevisionStatusMutationSchema,
  compatibilityPairRuleRevisionUpdateSchema,
  compatibilityProfileRevisionInputSchema,
  compatibilityProfileRevisionStatusMutationSchema,
  compatibilityProfileRevisionUpdateSchema,
  compatibilityRevisionReviewMutationSchema,
  catalogEvidenceSourceSchema,
  speciesAdminInputSchema,
  type ReviewedCompatibilityProfileDto,
  uuidSchema,
} from '../../../../packages/contracts/src/index';
import type { AuthenticatedRequest } from '../auth';
import {
  beginIdempotentWrite,
  deterministicUuid,
  camelize,
  finishIdempotentWrite,
  snakeize,
  throwDatabaseError,
  userClientFor,
} from '../data-utils';
import {
  buildPairRuleRevisionRegression,
  buildProfileRevisionRegression,
  isCompatibilityRegressionReportFresh,
  loadStableCompatibilityRegressionContext,
} from '../compatibility-authority';
import { ApiError, asyncRoute, sendData } from '../http';
import { getAdminSupabase } from '../supabase';
import {
  compatibilitySpeciesResearchProvider,
  getCompatibilitySpeciesResearchProviderReadiness,
  researchCompatibilityGenusAuthority,
} from '../compatibility-species-research-provider';
import { createGbifSpeciesIdentityResolver } from '../../../../src/services/compatibility/gbif-species-identity.service';
import { fishData as approvedCatalogFish } from '../../../../src/data/fishData';
import { getPublicLatestReviewedFieldDecision } from '../../../../src/data/catalogReviewedPublicProjection';
import {
  assessCompatibilitySpeciesResearchPacket,
  buildReviewedCompatibilityFieldAuthority,
  runCompatibilityFieldAuthorityOnboardingPipeline,
} from '../../../../src/services/compatibility/species-onboarding-research.service';
import { buildCompatibilityOnboardingReviewPacket, buildCompatibilityOnboardingReviewWorkItem } from '../../../../src/services/compatibility/onboarding-review-packet.service';
import { runCompatibilityResearchBatchPreview } from '../compatibility-research-batch';
import { readCompatibilityFieldReviewInbox } from '../compatibility-field-review-inbox';


const activeRevisionStatuses = ['draft', 'pending_review', 'approved'];
const reviewedCitationsOnly = (citations: Array<{ reviewStatus: string }>) => (
  citations.length > 0 && citations.every(source => source.reviewStatus === 'reviewed')
);


type CompatibilityCitationSnapshot = {
  sourceKey: string;
  title: string;
  publisher: string;
  url: string;
  sourceType: string;
  reviewStatus: string;
};
const resolveReviewedEvidenceSnapshots = async (citations: CompatibilityCitationSnapshot[]) => {
  if (!reviewedCitationsOnly(citations)) throw new ApiError(409, 'MIGRATION_REJECTED', '提交审核前必须保留至少一项 reviewed evidence。');
  const sourceKeys = citations.map(source => source.sourceKey);
  if (new Set(sourceKeys).size !== sourceKeys.length) throw new ApiError(409, 'MIGRATION_REJECTED', 'Evidence sourceKey 不能重复。');
  const client = getAdminSupabase();
  const { data, error } = await client.from('evidence_sources')
    .select('id,source_key,title,publisher,url,source_type,review_status,version')
    .in('source_key', sourceKeys).eq('review_status', 'reviewed').is('deleted_at', null);
  if (error) throwDatabaseError(error, 'Reviewed Evidence 暂时无法解析。');
  const byKey = new Map((data || []).map(source => [source.source_key, source]));
  if (byKey.size !== sourceKeys.length) throw new ApiError(409, 'MIGRATION_REJECTED', '存在尚未映射到 canonical evidence_sources 的 sourceKey。');
  return citations.map(snapshot => {
    const source = byKey.get(snapshot.sourceKey);
    if (!source || source.title !== snapshot.title || source.publisher !== snapshot.publisher || source.url !== snapshot.url || source.source_type !== snapshot.sourceType) {
      throw new ApiError(409, 'MIGRATION_REJECTED', `Evidence ${snapshot.sourceKey} 已变化，请刷新 reviewed evidence 后重新提交。`);
    }
    return { sourceKey: snapshot.sourceKey, sourceId: source.id, version: source.version };
  });
};
const hasCanonicalEvidenceResolution = (revision: Record<string, any>) => {
  const citations = revision.citation_snapshots || revision.citationSnapshots || [];
  const resolution = revision.evidence_resolution || revision.evidenceResolution || [];
  if (!Array.isArray(citations) || !Array.isArray(resolution) || citations.length === 0 || citations.length !== resolution.length) return false;
  const citationKeys = [...citations.map((item: any) => item.sourceKey)].sort();
  const resolvedKeys = [...resolution.map((item: any) => item.sourceKey)].sort();
  return citationKeys.every((key, index) => key === resolvedKeys[index]) && resolution.every((item: any) => item.sourceId && Number(item.version) > 0);
};
const reviewedStageRiskCitationsOnly = (rules: Array<{ citations?: CompatibilityCitationSnapshot[] }>) => (
  rules.every(rule => Array.isArray(rule.citations) && reviewedCitationsOnly(rule.citations))
);
const resolveReviewedStageRiskEvidence = async (rules: Array<{ ruleKey: string; citations: CompatibilityCitationSnapshot[] }>) => {
  const ruleKeys = rules.map(rule => rule.ruleKey);
  if (new Set(ruleKeys).size !== ruleKeys.length) throw new ApiError(409, 'MIGRATION_REJECTED', 'Stage Risk ruleKey 不能重复。');
  const entries = await Promise.all(rules.map(async rule => [rule.ruleKey, await resolveReviewedEvidenceSnapshots(rule.citations)] as const));
  return Object.fromEntries(entries);
};
const hasCanonicalStageRiskEvidenceResolution = (revision: Record<string, any>) => {
  const rules = revision.stage_risk_rules || revision.stageRiskRules || [];
  const resolution = revision.stage_risk_evidence_resolution || revision.stageRiskEvidenceResolution || {};
  if (!Array.isArray(rules) || !resolution || typeof resolution !== 'object' || Array.isArray(resolution)) return false;
  return rules.every((rule: any) => {
    const citations = Array.isArray(rule.citations) ? rule.citations : [];
    const resolved = Array.isArray(resolution[rule.ruleKey]) ? resolution[rule.ruleKey] : [];
    if (!citations.length || citations.length !== resolved.length) return false;
    const citationKeys = citations.map((item: any) => item.sourceKey).sort();
    const resolvedKeys = resolved.map((item: any) => item.sourceKey).sort();
    return citationKeys.every((key: string, index: number) => key === resolvedKeys[index])
      && resolved.every((item: any) => item.sourceId && Number(item.version) > 0);
  });
};
const stageRiskDraftFromReviewed = (profile: ReviewedCompatibilityProfileDto) => profile.stageRiskRules.map(rule => ({
  ruleKey: rule.ruleKey,
  youngerStages: [...rule.youngerStages],
  olderStages: [...rule.olderStages],
  verdict: rule.verdict,
  riskType: rule.riskType,
  reason: rule.reason,
  mitigation: [...rule.mitigation],
  basis: rule.basis,
  confidence: rule.confidence,
  citations: rule.citations.map(source => ({
    sourceKey: source.id, title: source.title, publisher: source.publisher, url: source.url,
    sourceType: source.sourceType, reviewStatus: source.reviewStatus,
  })),
}));
const throwCompatibilityPublishError = (error: { code?: string; message?: string } | null, fallback: string): never => {
  const message = String(error?.message || '');
  if (message.includes('FORBIDDEN')) throw new ApiError(403, 'FORBIDDEN', '没有 Compatibility 发布权限。');
  if (message.includes('NOT_FOUND')) throw new ApiError(404, 'NOT_FOUND', '没有找到要发布的 Compatibility revision。');
  if (message.includes('VERSION_CONFLICT')) throw new ApiError(409, 'VERSION_CONFLICT', 'Compatibility baseline、revision 或 Evidence 已发生变化，请重新审核后再发布。');
  if (message.includes('PUBLISH_GATE_REJECTED')) throw new ApiError(409, 'MIGRATION_REJECTED', 'Compatibility revision 尚未满足发布门槛。');
  return throwDatabaseError(error, fallback);
};

const sameValue = (left: unknown, right: unknown) => JSON.stringify(left ?? null) === JSON.stringify(right ?? null);
const buildImpactReport = (
  kind: 'profile' | 'pair_rule',
  baselineVersion: number,
  draft: Record<string, any>,
  baseline: Record<string, any>,
  fields: string[],
) => {
  const changes = fields.flatMap(field => sameValue(draft[field], baseline[field]) ? [] : [{ field, before: baseline[field] ?? null, after: draft[field] ?? null }]);
  return { kind, baselineVersion, changedFields: changes.map(change => change.field), changes };
};
const hasImpactChanges = (report: unknown) => Boolean(
  report && typeof report === 'object' && Array.isArray((report as { changedFields?: unknown[] }).changedFields) && (report as { changedFields: unknown[] }).changedFields.length > 0,
);
const hasRegressionReport = (report: unknown) => Boolean(
  report && typeof report === 'object'
  && Number((report as { evaluatedScenarios?: unknown }).evaluatedScenarios) > 0
  && Number((report as { authoritySequence?: unknown }).authoritySequence) > 0,
);

const parseRevisionId = (value: string) => {
  const parsed = uuidSchema.safeParse(value);
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', 'Compatibility revision 标识无效。');
  return parsed.data;
};

const loadRevision = async (id: string) => {
  const client = getAdminSupabase();
  const { data, error } = await client
    .from('species_compatibility_profile_revisions')
    .select('*,species!inner(catalog_key,name,scientific_name)')
    .eq('id', id)
    .maybeSingle();
  if (error) throwDatabaseError(error, 'Compatibility revision 暂时无法读取。');
  if (!data) throw new ApiError(404, 'NOT_FOUND', '没有找到 Compatibility revision。');
  return data;
};

const assertProfileRegressionFresh = async (revision: Record<string, any>) => {
  const context = await loadStableCompatibilityRegressionContext(getAdminSupabase());
  const citations = Array.isArray(revision.citation_snapshots) ? revision.citation_snapshots : [];
  const fresh = buildProfileRevisionRegression({
    authority: context.authority,
    fish: context.fish,
    authoritySequence: context.authoritySequence,
    catalogKey: revision.species.catalog_key,
    baselineVersion: revision.base_profile_version,
    behaviorTraits: revision.behavior_traits || [],
    minimumGroupSize: revision.minimum_group_size,
    predationTargets: revision.predation_targets || [],
    confidence: revision.confidence,
    requiredFacts: revision.required_facts || [], stockingGuidance: revision.stocking_guidance || undefined, stageRiskRules: revision.stage_risk_rules || [],
    sourceKeys: citations.map((source: CompatibilityCitationSnapshot) => source.sourceKey),
  });
  if (!isCompatibilityRegressionReportFresh(revision.regression_report, fresh)) {
    throw new ApiError(409, 'VERSION_CONFLICT', 'Compatibility regression 已过期，请重新提交审核。');
  }
  return fresh;
};

export const adminCompatibilityRouter = Router();

// Existing /admin/compatibility mount already applies requireAuth + requireAdmin.
// Keep the complete historical 95-row Reviewer batch PRIVATE on the API side.
adminCompatibilityRouter.get('/field-review-batch-95', asyncRoute(async (request, response) => {
  if (originalM2FieldReviewBatch.rows.length !== 95 ||
      originalM2FieldReviewBatch.summary.directGapSlots !== 95) {
    throw new ApiError(503, 'DEPENDENCY_UNAVAILABLE', '原始95项审核批次校验失败，不得替代为默认批准数据。');
  }
  response.setHeader('Cache-Control', 'private, no-store');
  response.setHeader('Vary', 'Authorization');
  return sendData(request, response, originalM2FieldReviewBatch);
}));

// Read-only projection of the EXISTING field-review task; admin.ts enforces requireAuth + requireAdmin.
adminCompatibilityRouter.get('/research-field-review', asyncRoute(async (request, response) => {
  let workItem: ReturnType<typeof readCompatibilityFieldReviewInbox>;
  try { workItem = readCompatibilityFieldReviewInbox(); }
  catch { throw new ApiError(503, 'DEPENDENCY_UNAVAILABLE', '原始字段审核任务暂不可读取；不得假定审核已经完成。'); }
  return sendData(request, response, workItem);
}));


const compatibilityResearchPreviewInputSchema = z.object({
  catalogKey: z.string().trim().min(1).max(160).regex(/^[\\w.-]+$/),
  scientificName: z.string().trim().min(3).max(180),
  commonName: z.string().trim().min(1).max(180).optional(),
}).strict();

const compatibilityOnboardingFieldSchema = z.enum([
  'water',
  'temperature',
  'ph',
  'adult_size',
  'tank_size',
  'social_behavior',
  'territoriality',
  'predation',
]);

const compatibilityResearchPacketSchema = z.object({
  packetId: z.string().trim().min(1).max(220),
  providerId: z.string().trim().min(1).max(220),
  catalogKey: z.string().trim().min(1).max(160),
  commonName: z.string().trim().min(1).max(200),
  scientificName: z.string().trim().min(1).max(220),
  identityStatus: z.enum(['verified', 'ambiguous', 'unresolved']),
  sources: z.array(catalogEvidenceSourceSchema.extend({
    sourceType: z.enum(['government', 'peer_reviewed', 'university', 'professional_association', 'curated_husbandry']),
    contentVerified: z.boolean(),
  })).max(32),
  claims: z.array(z.object({
    field: compatibilityOnboardingFieldSchema,
    proposedValue: z.unknown(),
    sourceId: z.string().trim().min(1).max(220),
    evidenceKind: z.enum(['direct', 'contextual']),
    confidence: z.enum(['high', 'medium', 'low', 'unknown']),
    note: z.string().max(4000).optional(),
  }).strict()).max(128),
  diagnostics: z.object({
    extractionStatus: z.enum(['ok', 'not_attempted', 'partial_transport_unavailable', 'transport_unavailable']),
    verifiedSourceCount: z.number().int().min(0),
    transportErrorCode: z.literal('retryable_network_error').optional(),
  }).strict().optional(),
}).strict();

const compatibilityFieldAuthorityApprovalSchema = z.object({
  species: speciesAdminInputSchema,
  packet: compatibilityResearchPacketSchema,
  approvedFields: z.array(compatibilityOnboardingFieldSchema).min(1).max(8),
}).strict();

const compatibilityResearchBatchPreviewInputSchema = z.object({
  offset: z.number().int().min(0).default(0),
  limit: z.number().int().min(1).max(4).default(4),
  concurrency: z.number().int().min(1).max(2).default(2),
  queueMode: z.enum(['plan', 'active_completion']).default('plan'),
  researchKeys: z.array(z.string().trim().min(1).max(180)).min(1).max(32).optional(),
}).strict();

adminCompatibilityRouter.get('/research-readiness', asyncRoute(async (request, response) => sendData(request, response, {
  identityProvider: {
    id: 'gbif-species-match-v1',
    configured: true,
  },
  researchProvider: getCompatibilitySpeciesResearchProviderReadiness(),
  writesAuthority: false,
})));

adminCompatibilityRouter.post('/research-preview', asyncRoute(async (request, response) => {
  const parsed = compatibilityResearchPreviewInputSchema.safeParse(request.body);
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', 'Compatibility research 输入无效。', parsed.error.flatten());

  try {
    const routed = await runCompatibilityFieldAuthorityOnboardingPipeline(
      createGbifSpeciesIdentityResolver(),
      compatibilitySpeciesResearchProvider,
      {
        id: 'bailian-genus-authority-v1',
        research: researchCompatibilityGenusAuthority,
      },
      parsed.data,
    );

    if (routed.status === 'identity_hold') {
      return sendData(request, response, {
        status: 'identity_hold' as const,
        routingMode: 'field_authority' as const,
        identity: routed.identity,
        acquisitionPlan: routed.acquisitionPlan,
        genusResearch: routed.genusResearch,
        speciesResearch: null,
        packet: null,
        assessment: null,
        reviewPacket: null,
        reviewWorkItem: null,
        writesAuthority: false,
      });
    }

    const assessment = routed.assessment;
    const reviewPacket = assessment ? buildCompatibilityOnboardingReviewPacket(assessment) : null;
    const reviewWorkItem = reviewPacket
      ? buildCompatibilityOnboardingReviewWorkItem(reviewPacket, parsed.data.commonName || parsed.data.scientificName)
      : null;

    return sendData(request, response, {
      status: 'research_assessed' as const,
      routingMode: 'field_authority' as const,
      identity: routed.identity,
      acquisitionPlan: routed.acquisitionPlan,
      genusResearch: routed.genusResearch,
      speciesResearch: routed.speciesResearch,
      packet: routed.speciesResearch?.packet ?? null,
      assessment,
      reviewPacket,
      reviewWorkItem,
      writesAuthority: false,
    });
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'compatibility_research_failed';
    throw new ApiError(503, 'DEPENDENCY_UNAVAILABLE', 'Compatibility research 暂时不可用。', { reason });
  }
}));

adminCompatibilityRouter.post('/research-batch-preview', asyncRoute(async (request, response) => {}));

adminCompatibilityRouter.post('/onboarding/approve-fields', asyncRoute(async (request, response) => {
  const parsed = compatibilityFieldAuthorityApprovalSchema.safeParse(request.body);
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', 'Compatibility 字段审核输入无效。', parsed.error.flatten());
  const { species, packet } = parsed.data;
  const approvedFields = [...new Set(parsed.data.approvedFields)];
  if (packet.catalogKey !== species.catalogKey || packet.scientificName !== species.scientificName) {
    throw new ApiError(409, 'VERSION_CONFLICT', 'Research packet 与当前 Product species 身份不一致，请重新 Research。');
  }
  if (packet.identityStatus !== 'verified') {
    throw new ApiError(409, 'MIGRATION_REJECTED', '物种身份尚未完成 verified review，不能批准 Compatibility 字段。');
  }

  // GBIF taxonomy matching and client-provided identityStatus are not an
  // independent identity approval. Require an existing, exact catalog object
  // with ORIGINAL reviewed Field Authority before any write or replay reply.
  // Newly approved identities must enter the verified public projection via
  // the original T1 Reviewer; this gate does not create/sign a review receipt.
  const originalIdentity = getPublicLatestReviewedFieldDecision(species.catalogKey, 'identity');
  const originalValue = originalIdentity?.proposedValue as { scientificName?: unknown } | null | undefined;
  const exactCatalogObject = approvedCatalogFish.find(fish => fish.id === species.catalogKey);
  const independentlyReviewedObject = originalIdentity?.status === 'reviewed'
    && originalIdentity.resolution === 'supported'
    && originalIdentity.provenance === 'direct'
    && typeof originalIdentity.reviewedAt === 'string'
    && originalIdentity.citationIds.length > 0
    && typeof originalValue?.scientificName === 'string'
    && originalValue.scientificName.trim().length > 0
    && exactCatalogObject?.scientificName === species.scientificName;
  if (!independentlyReviewedObject) {
    throw new ApiError(409, 'MIGRATION_REJECTED', '当前物种缺少原审核系统批准的精确目录身份，不能批准 Compatibility 字段。');
  }

  const idempotency = await beginIdempotentWrite(request);
  const speciesId = deterministicUuid(`catalog:species:${species.catalogKey}`);
  if (idempotency.replay && (
    idempotency.replay.resourceType !== 'compatibility_field_authority'
    || idempotency.replay.resourceId !== speciesId
    || idempotency.replay.responseStatus !== 200
  )) {
    throw new ApiError(409, 'VERSION_CONFLICT', '幂等记录与当前审核对象或操作不一致。');
  }
  if (idempotency.replay?.resourceId) {
    return sendData(request, response, {
      status: 'field_authority_persisted' as const,
      speciesId: idempotency.replay.resourceId,
      replay: true,
      writesPairRules: false,
      publishesSpecies: false,
    }, idempotency.replay.responseStatus);
  }

  const identity = await createGbifSpeciesIdentityResolver().resolve(species.scientificName);
  if (identity.status !== 'verified' || !identity.canonicalName || !identity.externalId || !identity.sourceUrl) {
    throw new ApiError(409, 'MIGRATION_REJECTED', '当前 scientificName 无法重新通过 reviewed identity gate，请重新 Research。', {
      reasonCode: identity.reasonCode,
    });
  }

  const assessment = assessCompatibilitySpeciesResearchPacket(packet);
  const approvedAt = new Date().toISOString();
  const draftByField = new Map(assessment.draftFieldReviews.map(review => [review.field, review]));
  const reviewedFieldReviews = approvedFields.map(field => {
    const review = draftByField.get(field);
    if (!review) throw new ApiError(409, 'MIGRATION_REJECTED', `字段 ${field} 没有可批准的 direct supported evidence。`);
    return {
      ...review,
      status: 'reviewed' as const,
      resolution: 'supported' as const,
      reviewedAt: approvedAt,
    };
  });

  const authority = buildReviewedCompatibilityFieldAuthority(assessment, {
    fieldReviews: reviewedFieldReviews,
    reviewedSourceIds: [...new Set(reviewedFieldReviews.flatMap(review => review.citationIds))],
    approvedAt,
  });
  const usedSourceIds = new Set(authority.reviewedSourceIds);
  const sources = assessment.sources.filter(source => usedSourceIds.has(source.id));
  if (sources.length !== usedSourceIds.size) {
    throw new ApiError(409, 'MIGRATION_REJECTED', '已批准字段存在无法解析的 verified evidence source。');
  }

  const actorId = (request as AuthenticatedRequest).authUser.id;
  const client = getAdminSupabase();
  const { data, error } = await client.rpc('persist_species_compatibility_field_authority', {
    p_species_id: speciesId,
    p_species: snakeize(species),
    p_identity: {
      provider_id: 'gbif-species-match-v1',
      external_id: identity.externalId,
      source_url: identity.sourceUrl,
      canonical_name: identity.canonicalName,
      queried_scientific_name: identity.queriedScientificName,
      confidence: identity.confidence,
      reason_code: identity.reasonCode,
    },
    p_field_reviews: authority.reviewedFieldReviews.map(review => ({
      field: review.field,
      proposed_value: review.proposedValue,
      confidence: review.confidence,
      source_ids: review.citationIds,
    })),
    p_sources: sources.map(source => ({
      source_key: source.id,
      title: source.title,
      publisher: source.publisher,
      url: source.url,
      source_type: source.sourceType,
    })),
    p_actor_id: actorId,
  });
  if (error) throwDatabaseError(error, 'Compatibility 字段 authority 暂时无法持久化。');

  await finishIdempotentWrite(request, idempotency, 'compatibility_field_authority', speciesId, 200);
  return sendData(request, response, {
    status: 'field_authority_persisted' as const,
    ...camelize<Record<string, unknown>>(data || {}),
    approvedFields: authority.approvedFields,
    decisionReady: authority.decisionReady,
    fullAuthorityReady: authority.fullAuthorityReady,
    writesPairRules: false,
    publishesSpecies: false,
  });
}));

adminCompatibilityRouter.post('/research-batch-preview', asyncRoute(async (request, response) => {
  const parsed = compatibilityResearchBatchPreviewInputSchema.safeParse(request.body || {});
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', 'Compatibility batch research 输入无效。', parsed.error.flatten());

  const result = await runCompatibilityResearchBatchPreview(parsed.data);
  if (result.status === 'provider_unavailable') {
    throw new ApiError(503, 'DEPENDENCY_UNAVAILABLE', 'Compatibility research provider 尚未配置。', {
      providerId: result.provider.providerId,
      host: result.provider.host,
      model: result.provider.model,
    });
  }

  return sendData(request, response, result);
}));

adminCompatibilityRouter.get('/profile-revisions', asyncRoute(async (request, response) => {
  const client = getAdminSupabase();
  const [revisionResult, baselineResult] = await Promise.all([
    client.from('species_compatibility_profile_revisions')
      .select('*,species!inner(catalog_key,name,scientific_name)')
      .order('updated_at', { ascending: false })
      .limit(100),
    client.from('species_compatibility_profiles')
      .select('species!inner(catalog_key)')
      .eq('review_status', 'reviewed')
      .is('deleted_at', null),
  ]);
  if (revisionResult.error) throwDatabaseError(revisionResult.error, 'Compatibility Draft revisions 暂时无法加载。');
  if (baselineResult.error) throwDatabaseError(baselineResult.error, 'Compatibility reviewed DB baseline 暂时无法核对。');
  const writableCatalogKeys = (baselineResult.data || []).map(row => (row.species as unknown as { catalog_key: string }).catalog_key);
  return sendData(request, response, { revisions: camelize(revisionResult.data || []), writableCatalogKeys });
}));

adminCompatibilityRouter.post('/profile-revisions', asyncRoute(async (request, response) => {
  const parsed = compatibilityProfileRevisionInputSchema.safeParse(request.body);
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', 'Compatibility Profile Draft 无效。', parsed.error.flatten());
  if (!reviewedCitationsOnly(parsed.data.citations) || !reviewedStageRiskCitationsOnly(parsed.data.stageRiskRules)) {
    throw new ApiError(400, 'VALIDATION_ERROR', '第一轮 Compatibility Draft 只能继承已审核 Profile / Stage Risk 证据。');
  }
  const idempotency = await beginIdempotentWrite(request);
  if (idempotency.replay?.resourceId) {
    const replay = await loadRevision(idempotency.replay.resourceId);
    return sendData(request, response, camelize(replay), idempotency.replay.responseStatus);
  }

  const client = getAdminSupabase();
  const { data: species, error: speciesError } = await client
    .from('species')
    .select('id,catalog_key,name,scientific_name')
    .eq('catalog_key', parsed.data.catalogKey)
    .is('deleted_at', null)
    .maybeSingle();
  if (speciesError) throwDatabaseError(speciesError, '暂时无法解析物种身份。');
  if (!species) throw new ApiError(404, 'NOT_FOUND', '没有找到对应的 Product species。');

  const { data: baseline, error: baselineError } = await client
    .from('species_compatibility_profiles')
    .select('id,version,review_status')
    .eq('species_id', species.id)
    .eq('review_status', 'reviewed')
    .is('deleted_at', null)
    .maybeSingle();
  if (baselineError) throwDatabaseError(baselineError, '暂时无法读取 reviewed Compatibility Profile。');
  if (!baseline) {
    throw new ApiError(409, 'MIGRATION_REJECTED', '当前物种尚无 reviewed Compatibility Profile，不能直接创建 revision。');
  }

  const { data: active, error: activeError } = await client
    .from('species_compatibility_profile_revisions')
    .select('id,status,version')
    .eq('species_id', species.id)
    .in('status', activeRevisionStatuses)
    .maybeSingle();
  if (activeError) throwDatabaseError(activeError, '暂时无法核对现有 Compatibility Draft。');
  if (active) throw new ApiError(409, 'DUPLICATE_RESOURCE', '这个物种已经有进行中的 Compatibility revision。', { revisionId: active.id, status: active.status });

  const { data: latest, error: latestError } = await client
    .from('species_compatibility_profile_revisions')
    .select('revision_number')
    .eq('species_id', species.id)
    .order('revision_number', { ascending: false })
    .limit(1);
  if (latestError) throwDatabaseError(latestError, '暂时无法计算 Compatibility revision 版本。');
  const revisionNumber = Number(latest?.[0]?.revision_number || 0) + 1;

  const actor = (request as AuthenticatedRequest).authUser.id;
  const { catalogKey: _catalogKey, citations, ...draft } = parsed.data;
  const { data, error } = await client
    .from('species_compatibility_profile_revisions')
    .insert({
      species_id: species.id,
      revision_number: revisionNumber,
      base_profile_version: baseline.version,
      ...snakeize(draft),
      citation_snapshots: citations,
      status: 'draft',
      created_by: actor,
    })
    .select('*,species!inner(catalog_key,name,scientific_name)')
    .single();
  if (error || !data) throwDatabaseError(error, 'Compatibility Profile Draft 没有保存成功。');
  await finishIdempotentWrite(request, idempotency, 'compatibility_profile_revision', data.id, 201);
  return sendData(request, response, camelize(data), 201);
}));

adminCompatibilityRouter.patch('/profile-revisions/:id', asyncRoute(async (request, response) => {
  const id = parseRevisionId(request.params.id);
  const parsed = compatibilityProfileRevisionUpdateSchema.safeParse(request.body);
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', 'Compatibility Profile Draft 更新无效。', parsed.error.flatten());
  if ((parsed.data.citations && !reviewedCitationsOnly(parsed.data.citations))
    || (parsed.data.stageRiskRules && !reviewedStageRiskCitationsOnly(parsed.data.stageRiskRules))) {
    throw new ApiError(400, 'VALIDATION_ERROR', '第一轮 Compatibility Draft 只能继承已审核 Profile / Stage Risk 证据。');
  }

  const current = await loadRevision(id);
  if (current.status !== 'draft') {
    throw new ApiError(409, 'VERSION_CONFLICT', '只有 Draft Compatibility revision 可以继续编辑。', { status: current.status });
  }
  if (current.version !== parsed.data.version) {
    throw new ApiError(409, 'VERSION_CONFLICT', '这条 Compatibility Draft 已在其他位置更新。', { currentVersion: current.version });
  }

  const { version, citations, ...updates } = parsed.data;
  const client = getAdminSupabase();
  const payload = {
    ...snakeize(updates),
    ...(citations ? { citation_snapshots: citations } : {}),
  };
  const { data, error } = await client
    .from('species_compatibility_profile_revisions')
    .update(payload)
    .eq('id', id)
    .eq('version', version)
    .eq('status', 'draft')
    .select('*,species!inner(catalog_key,name,scientific_name)')
    .maybeSingle();
  if (error) throwDatabaseError(error, 'Compatibility Profile Draft 没有更新成功。');
  if (!data) throw new ApiError(409, 'VERSION_CONFLICT', 'Compatibility Draft 已发生变化，请刷新后重试。');
  return sendData(request, response, camelize(data));
}));

adminCompatibilityRouter.post('/profile-revisions/:id/submit', asyncRoute(async (request, response) => {
  const id = parseRevisionId(request.params.id);
  const parsed = compatibilityProfileRevisionStatusMutationSchema.safeParse(request.body);
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', 'Compatibility revision 版本无效。');
  const current = await loadRevision(id);
  if (current.status !== 'draft') {
    throw new ApiError(409, 'VERSION_CONFLICT', '只有 Draft Compatibility revision 可以提交审核。', { status: current.status });
  }
  if (current.version !== parsed.data.version) {
    throw new ApiError(409, 'VERSION_CONFLICT', '这条 Compatibility Draft 已在其他位置更新。', { currentVersion: current.version });
  }
  const citations = Array.isArray(current.citation_snapshots) ? current.citation_snapshots : [];
  if (!reviewedCitationsOnly(citations)) {
    throw new ApiError(409, 'MIGRATION_REJECTED', '提交审核前必须保留至少一项 reviewed evidence。');
  }

  const stageRiskRules = Array.isArray(current.stage_risk_rules) ? current.stage_risk_rules : [];
  if (!reviewedStageRiskCitationsOnly(stageRiskRules)) throw new ApiError(409, 'MIGRATION_REJECTED', '提交审核前 Stage Risk 必须保留 reviewed evidence。');
  const [evidenceResolution, stageRiskEvidenceResolution] = await Promise.all([
    resolveReviewedEvidenceSnapshots(citations as CompatibilityCitationSnapshot[]),
    resolveReviewedStageRiskEvidence(stageRiskRules),
  ]);
  const client = getAdminSupabase();
  const { data: baseline, error: baselineError } = await client
    .from('species_compatibility_profiles')
    .select('version,behavior_traits,minimum_group_size,predation_targets,required_facts,stocking_guidance,confidence')
    .eq('species_id', current.species_id)
    .eq('review_status', 'reviewed')
    .is('deleted_at', null)
    .maybeSingle();
  if (baselineError) throwDatabaseError(baselineError, '暂时无法读取 reviewed Compatibility Profile impact baseline。');
  if (!baseline) throw new ApiError(409, 'MIGRATION_REJECTED', 'Reviewed Compatibility Profile baseline 已不存在，不能提交审核。');
  const regressionContext = await loadStableCompatibilityRegressionContext(client);
  const reviewedBaseline = regressionContext.authority.profiles.find(profile => profile.catalogKey === current.species.catalog_key);
  if (!reviewedBaseline) throw new ApiError(409, 'MIGRATION_REJECTED', 'Reviewed Compatibility v3 Profile baseline 不完整。');
  const impactReport = buildImpactReport('profile', baseline.version,
    { behavior_traits: current.behavior_traits || [], minimum_group_size: current.minimum_group_size, predation_targets: current.predation_targets || [], confidence: current.confidence, required_facts: current.required_facts || [], stocking_guidance: current.stocking_guidance ?? null, stage_risk_rules: stageRiskRules },
    { behavior_traits: reviewedBaseline.behaviorTraits, minimum_group_size: reviewedBaseline.minimumGroupSize ?? null, predation_targets: reviewedBaseline.predationTargets, confidence: reviewedBaseline.confidence, required_facts: reviewedBaseline.requiredFacts, stocking_guidance: reviewedBaseline.stockingGuidance ?? null, stage_risk_rules: stageRiskDraftFromReviewed(reviewedBaseline) },
    ['behavior_traits', 'minimum_group_size', 'predation_targets', 'confidence', 'required_facts', 'stocking_guidance', 'stage_risk_rules']);
  if (!hasImpactChanges(impactReport)) throw new ApiError(409, 'MIGRATION_REJECTED', 'Compatibility Profile Draft 与 reviewed baseline 没有变化。');
  const regressionReport = buildProfileRevisionRegression({
    authority: regressionContext.authority,
    fish: regressionContext.fish,
    authoritySequence: regressionContext.authoritySequence,
    catalogKey: current.species.catalog_key,
    baselineVersion: baseline.version,
    behaviorTraits: current.behavior_traits || [],
    minimumGroupSize: current.minimum_group_size,
    predationTargets: current.predation_targets || [],
    confidence: current.confidence,
    requiredFacts: current.required_facts || [], stockingGuidance: current.stocking_guidance || undefined, stageRiskRules: current.stage_risk_rules || [],
    sourceKeys: citations.map((source: CompatibilityCitationSnapshot) => source.sourceKey),
  });
  const { data, error } = await client
    .from('species_compatibility_profile_revisions')
    .update({ status: 'pending_review', impact_report: impactReport, impact_checked_at: new Date().toISOString(), evidence_resolution: evidenceResolution, stage_risk_evidence_resolution: stageRiskEvidenceResolution, regression_report: regressionReport })
    .eq('id', id)
    .eq('version', parsed.data.version)
    .eq('status', 'draft')
    .select('*,species!inner(catalog_key,name,scientific_name)')
    .maybeSingle();
  if (error) throwDatabaseError(error, 'Compatibility revision 没有成功提交审核。');
  if (!data) throw new ApiError(409, 'VERSION_CONFLICT', 'Compatibility Draft 已发生变化，请刷新后重试。');
  return sendData(request, response, camelize(data));
}));

adminCompatibilityRouter.post('/profile-revisions/:id/repair-checks', asyncRoute(async (request, response) => {
  const id = parseRevisionId(request.params.id);
  const parsed = compatibilityProfileRevisionStatusMutationSchema.safeParse(request.body);
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', 'Compatibility revision 版本无效。');
  const current = await loadRevision(id);
  if (!['pending_review', 'approved'].includes(current.status)) {
    throw new ApiError(409, 'VERSION_CONFLICT', '只有待审核或已批准的 Compatibility Profile revision 可以重新生成发布前检查。', { status: current.status });
  }
  if (current.version !== parsed.data.version) throw new ApiError(409, 'VERSION_CONFLICT', '这条 Compatibility Profile revision 已发生变化。', { currentVersion: current.version });
  const citations = Array.isArray(current.citation_snapshots) ? current.citation_snapshots : [];
  if (!reviewedCitationsOnly(citations)) throw new ApiError(409, 'MIGRATION_REJECTED', '重新生成检查前必须保留至少一项 reviewed evidence。');
  const stageRiskRules = Array.isArray(current.stage_risk_rules) ? current.stage_risk_rules : [];
  if (!reviewedStageRiskCitationsOnly(stageRiskRules)) throw new ApiError(409, 'MIGRATION_REJECTED', '重新生成检查前 Stage Risk 必须保留 reviewed evidence。');
  const [evidenceResolution, stageRiskEvidenceResolution] = await Promise.all([
    resolveReviewedEvidenceSnapshots(citations as CompatibilityCitationSnapshot[]),
    resolveReviewedStageRiskEvidence(stageRiskRules),
  ]);
  const client = getAdminSupabase();
  const { data: baseline, error: baselineError } = await client
    .from('species_compatibility_profiles')
    .select('version,behavior_traits,minimum_group_size,predation_targets,required_facts,stocking_guidance,confidence')
    .eq('species_id', current.species_id)
    .eq('review_status', 'reviewed')
    .is('deleted_at', null)
    .maybeSingle();
  if (baselineError) throwDatabaseError(baselineError, '暂时无法读取 reviewed Compatibility Profile impact baseline。');
  if (!baseline) throw new ApiError(409, 'MIGRATION_REJECTED', 'Reviewed Compatibility Profile baseline 已不存在，不能重新生成发布前检查。');
  const regressionContext = await loadStableCompatibilityRegressionContext(client);
  const reviewedBaseline = regressionContext.authority.profiles.find(profile => profile.catalogKey === current.species.catalog_key);
  if (!reviewedBaseline) throw new ApiError(409, 'MIGRATION_REJECTED', 'Reviewed Compatibility v3 Profile baseline 不完整。');
  const impactReport = buildImpactReport('profile', baseline.version,
    { behavior_traits: current.behavior_traits || [], minimum_group_size: current.minimum_group_size, predation_targets: current.predation_targets || [], confidence: current.confidence, required_facts: current.required_facts || [], stocking_guidance: current.stocking_guidance ?? null, stage_risk_rules: stageRiskRules },
    { behavior_traits: reviewedBaseline.behaviorTraits, minimum_group_size: reviewedBaseline.minimumGroupSize ?? null, predation_targets: reviewedBaseline.predationTargets, confidence: reviewedBaseline.confidence, required_facts: reviewedBaseline.requiredFacts, stocking_guidance: reviewedBaseline.stockingGuidance ?? null, stage_risk_rules: stageRiskDraftFromReviewed(reviewedBaseline) },
    ['behavior_traits', 'minimum_group_size', 'predation_targets', 'confidence', 'required_facts', 'stocking_guidance', 'stage_risk_rules']);
  if (!hasImpactChanges(impactReport)) throw new ApiError(409, 'MIGRATION_REJECTED', 'Compatibility Profile revision 与 reviewed baseline 没有变化。');
  const regressionReport = buildProfileRevisionRegression({
    authority: regressionContext.authority, fish: regressionContext.fish, authoritySequence: regressionContext.authoritySequence,
    catalogKey: current.species.catalog_key, baselineVersion: baseline.version, behaviorTraits: current.behavior_traits || [],
    minimumGroupSize: current.minimum_group_size, predationTargets: current.predation_targets || [], confidence: current.confidence,
    requiredFacts: current.required_facts || [], stockingGuidance: current.stocking_guidance || undefined, stageRiskRules: current.stage_risk_rules || [],
    sourceKeys: citations.map((source: CompatibilityCitationSnapshot) => source.sourceKey),
  });
  const { data, error } = await client.from('species_compatibility_profile_revisions').update({
    status: 'pending_review', impact_report: impactReport, impact_checked_at: new Date().toISOString(),
    evidence_resolution: evidenceResolution, stage_risk_evidence_resolution: stageRiskEvidenceResolution, regression_report: regressionReport,
    reviewed_by: null, reviewed_at: null, review_note: null,
  }).eq('id', id).eq('version', parsed.data.version).in('status', ['pending_review', 'approved'])
    .select('*,species!inner(catalog_key,name,scientific_name)').maybeSingle();
  if (error) throwDatabaseError(error, 'Compatibility Profile 发布前检查没有重新生成成功。');
  if (!data) throw new ApiError(409, 'VERSION_CONFLICT', 'Compatibility Profile revision 已发生变化，请刷新后重试。');
  return sendData(request, response, camelize(data));
}));

adminCompatibilityRouter.post('/profile-revisions/:id/review', asyncRoute(async (request, response) => {
  const id = parseRevisionId(request.params.id);
  const parsed = compatibilityRevisionReviewMutationSchema.safeParse(request.body);
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', 'Compatibility Profile 审核操作无效。', parsed.error.flatten());
  const current = await loadRevision(id);
  if (current.status !== 'pending_review') throw new ApiError(409, 'VERSION_CONFLICT', '只有待审核的 Compatibility Profile revision 可以审核。', { status: current.status });
  if (current.version !== parsed.data.version) throw new ApiError(409, 'VERSION_CONFLICT', '这条 Compatibility Profile revision 已发生变化。', { currentVersion: current.version });
  if (!hasImpactChanges(current.impact_report)) throw new ApiError(409, 'MIGRATION_REJECTED', '缺少有效 impact report，不能完成审核。');
  if (parsed.data.decision === 'approve' && !hasRegressionReport(current.regression_report)) throw new ApiError(409, 'MIGRATION_REJECTED', 'Compatibility regression 尚未完成，不能批准。');
  if (parsed.data.decision === 'approve' && (!hasCanonicalEvidenceResolution(current) || !hasCanonicalStageRiskEvidenceResolution(current))) throw new ApiError(409, 'MIGRATION_REJECTED', 'Canonical Profile / Stage Risk Evidence 尚未解析完成，不能批准。');
  if (parsed.data.decision === 'approve') await assertProfileRegressionFresh(current);
  const actor = (request as AuthenticatedRequest).authUser.id;
  const client = getAdminSupabase();
  const { data, error } = await client.from('species_compatibility_profile_revisions').update({
    status: parsed.data.decision === 'approve' ? 'approved' : 'rejected', reviewed_by: actor,
    reviewed_at: new Date().toISOString(), review_note: parsed.data.note?.trim() || null,
  }).eq('id', id).eq('version', parsed.data.version).eq('status', 'pending_review')
    .select('*,species!inner(catalog_key,name,scientific_name)').maybeSingle();
  if (error) throwDatabaseError(error, 'Compatibility Profile revision 审核没有完成。');
  if (!data) throw new ApiError(409, 'VERSION_CONFLICT', 'Compatibility Profile revision 已发生变化，请刷新后重试。');
  return sendData(request, response, camelize(data));
}));

adminCompatibilityRouter.post('/profile-revisions/:id/publish', asyncRoute(async (request, response) => {
  const id = parseRevisionId(request.params.id);
  const parsed = compatibilityProfileRevisionStatusMutationSchema.safeParse(request.body);
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', 'Compatibility Profile 发布版本无效。');
  const idempotency = await beginIdempotentWrite(request);
  if (idempotency.replay?.resourceId) return sendData(request, response, camelize(await loadRevision(idempotency.replay.resourceId)), idempotency.replay.responseStatus);
  const current = await loadRevision(id);
  if (current.status !== 'approved' || current.version !== parsed.data.version) throw new ApiError(409, 'VERSION_CONFLICT', 'Compatibility Profile revision 状态已变化，请刷新。');
  if (!hasImpactChanges(current.impact_report)) throw new ApiError(409, 'MIGRATION_REJECTED', '缺少有效 impact report，不能发布。');
  if (!hasRegressionReport(current.regression_report)) throw new ApiError(409, 'MIGRATION_REJECTED', 'Compatibility regression 尚未完成，不能发布。');
  if (!hasCanonicalEvidenceResolution(current) || !hasCanonicalStageRiskEvidenceResolution(current)) throw new ApiError(409, 'MIGRATION_REJECTED', 'Canonical Profile / Stage Risk Evidence 尚未解析完成，不能发布。');
  await assertProfileRegressionFresh(current);
  const client = userClientFor(request);
  const { error } = await client.rpc('publish_compatibility_profile_revision', { p_revision_id: id, p_expected_revision_version: parsed.data.version });
  if (error) throwCompatibilityPublishError(error, 'Compatibility Profile versioned publish 没有完成。');
  await finishIdempotentWrite(request, idempotency, 'compatibility_profile_revision', id, 200);
  return sendData(request, response, camelize(await loadRevision(id)));
}));

const pairKey = (left: string, right: string) => [left, right].sort().join('__');
const mapPairRevision = (
  row: Record<string, any>,
  speciesById: Map<string, Record<string, any>>,
): Record<string, any> => ({
  ...camelize<Record<string, any>>(row),
  speciesA: camelize<Record<string, any>>(speciesById.get(row.species_a_id) || {}),
  speciesB: camelize<Record<string, any>>(speciesById.get(row.species_b_id) || {}),
});

const loadPairRevision = async (id: string) => {
  const client = getAdminSupabase();
  const { data, error } = await client.from('species_pair_compatibility_rule_revisions').select('*').eq('id', id).maybeSingle();
  if (error) throwDatabaseError(error, 'Compatibility Pair Rule revision 暂时无法读取。');
  if (!data) throw new ApiError(404, 'NOT_FOUND', '没有找到 Compatibility Pair Rule revision。');
  const { data: species, error: speciesError } = await client.from('species').select('id,catalog_key,name,scientific_name').in('id', [data.species_a_id, data.species_b_id]);
  if (speciesError) throwDatabaseError(speciesError, '暂时无法读取 Pair Rule 物种身份。');
  return mapPairRevision(data, new Map((species || []).map(item => [item.id, item])));
};

const assertPairRegressionFresh = async (revision: Record<string, any>) => {
  const context = await loadStableCompatibilityRegressionContext(getAdminSupabase());
  const citations = Array.isArray(revision.citationSnapshots) ? revision.citationSnapshots : [];
  const fresh = buildPairRuleRevisionRegression({
    authority: context.authority,
    fish: context.fish,
    authoritySequence: context.authoritySequence,
    catalogKeys: [revision.speciesA.catalogKey, revision.speciesB.catalogKey],
    baselineVersion: revision.baseRuleVersion,
    verdict: revision.verdict,
    riskType: revision.riskType,
    reason: revision.reason,
    mitigation: revision.mitigation || [],
    basis: revision.basis,
    confidence: revision.confidence,
    sourceKeys: citations.map((source: CompatibilityCitationSnapshot) => source.sourceKey),
  });
  if (!isCompatibilityRegressionReportFresh(revision.regressionReport, fresh)) {
    throw new ApiError(409, 'VERSION_CONFLICT', 'Compatibility Pair regression 已过期，请重新提交审核。');
  }
  return fresh;
};

adminCompatibilityRouter.get('/pair-rule-revisions', asyncRoute(async (request, response) => {
  const client = getAdminSupabase();
  const [revisionResult, baselineResult] = await Promise.all([
    client.from('species_pair_compatibility_rule_revisions').select('*').order('updated_at', { ascending: false }).limit(100),
    client.from('species_pair_compatibility_rules')
      .select('species_a_id,species_b_id')
      .eq('review_status', 'reviewed')
      .is('deleted_at', null),
  ]);
  if (revisionResult.error) throwDatabaseError(revisionResult.error, 'Pair Rule Draft revisions 暂时无法加载。');
  if (baselineResult.error) throwDatabaseError(baselineResult.error, 'Reviewed Pair Rule DB baseline 暂时无法核对。');
  const speciesIds = Array.from(new Set([
    ...(revisionResult.data || []).flatMap(row => [row.species_a_id, row.species_b_id]),
    ...(baselineResult.data || []).flatMap(row => [row.species_a_id, row.species_b_id]),
  ]));
  const speciesResult = speciesIds.length
    ? await client.from('species').select('id,catalog_key,name,scientific_name').in('id', speciesIds)
    : { data: [], error: null };
  if (speciesResult.error) throwDatabaseError(speciesResult.error, 'Pair Rule 物种身份暂时无法加载。');
  const speciesById = new Map((speciesResult.data || []).map(item => [item.id, item]));
  const writablePairKeys = (baselineResult.data || []).flatMap(row => {
    const left = speciesById.get(row.species_a_id)?.catalog_key;
    const right = speciesById.get(row.species_b_id)?.catalog_key;
    return left && right ? [pairKey(left, right)] : [];
  });
  return sendData(request, response, {
    revisions: (revisionResult.data || []).map(row => mapPairRevision(row, speciesById)),
    writablePairKeys,
  });
}));

adminCompatibilityRouter.post('/pair-rule-revisions', asyncRoute(async (request, response) => {
  const parsed = compatibilityPairRuleRevisionInputSchema.safeParse(request.body);
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', 'Compatibility Pair Rule Draft 无效。', parsed.error.flatten());
  if (!reviewedCitationsOnly(parsed.data.citations)) {
    throw new ApiError(400, 'VALIDATION_ERROR', '第一轮 Pair Rule Draft 只能继承已审核证据。');
  }
  const idempotency = await beginIdempotentWrite(request);
  if (idempotency.replay?.resourceId) {
    const replay = await loadPairRevision(idempotency.replay.resourceId);
    return sendData(request, response, replay, idempotency.replay.responseStatus);
  }

  const client = getAdminSupabase();
  const { data: species, error: speciesError } = await client
    .from('species')
    .select('id,catalog_key,name,scientific_name')
    .in('catalog_key', [parsed.data.catalogKeyA, parsed.data.catalogKeyB])
    .is('deleted_at', null);
  if (speciesError) throwDatabaseError(speciesError, '暂时无法解析 Pair Rule 物种身份。');
  if ((species || []).length !== 2) throw new ApiError(404, 'NOT_FOUND', 'Pair Rule 中至少一个物种不存在。');
  const orderedSpecies = [...(species || [])].sort((left, right) => left.id.localeCompare(right.id));
  const [speciesA, speciesB] = orderedSpecies;

  const { data: baseline, error: baselineError } = await client
    .from('species_pair_compatibility_rules')
    .select('id,version,review_status')
    .eq('species_a_id', speciesA.id)
    .eq('species_b_id', speciesB.id)
    .eq('review_status', 'reviewed')
    .is('deleted_at', null)
    .maybeSingle();
  if (baselineError) throwDatabaseError(baselineError, '暂时无法读取 reviewed Pair Rule。');
  if (!baseline) {
    throw new ApiError(409, 'MIGRATION_REJECTED', '当前配对尚无 reviewed DB Pair Rule，不能直接创建 revision。');
  }

  const { data: active, error: activeError } = await client
    .from('species_pair_compatibility_rule_revisions')
    .select('id,status,version')
    .eq('species_a_id', speciesA.id)
    .eq('species_b_id', speciesB.id)
    .in('status', activeRevisionStatuses)
    .maybeSingle();
  if (activeError) throwDatabaseError(activeError, '暂时无法核对现有 Pair Rule Draft。');
  if (active) throw new ApiError(409, 'DUPLICATE_RESOURCE', '这组物种已经有进行中的 Pair Rule revision。', { revisionId: active.id, status: active.status });

  const { data: latest, error: latestError } = await client
    .from('species_pair_compatibility_rule_revisions')
    .select('revision_number')
    .eq('species_a_id', speciesA.id)
    .eq('species_b_id', speciesB.id)
    .order('revision_number', { ascending: false })
    .limit(1);
  if (latestError) throwDatabaseError(latestError, '暂时无法计算 Pair Rule revision 版本。');
  const revisionNumber = Number(latest?.[0]?.revision_number || 0) + 1;
  const actor = (request as AuthenticatedRequest).authUser.id;
  const { catalogKeyA: _catalogKeyA, catalogKeyB: _catalogKeyB, citations, ...draft } = parsed.data;
  const { data, error } = await client
    .from('species_pair_compatibility_rule_revisions')
    .insert({
      species_a_id: speciesA.id,
      species_b_id: speciesB.id,
      revision_number: revisionNumber,
      base_rule_version: baseline.version,
      ...snakeize(draft),
      citation_snapshots: citations,
      status: 'draft',
      created_by: actor,
    })
    .select('*')
    .single();
  if (error || !data) throwDatabaseError(error, 'Compatibility Pair Rule Draft 没有保存成功。');
  await finishIdempotentWrite(request, idempotency, 'compatibility_pair_rule_revision', data.id, 201);
  return sendData(request, response, mapPairRevision(data, new Map(orderedSpecies.map(item => [item.id, item]))), 201);
}));

adminCompatibilityRouter.patch('/pair-rule-revisions/:id', asyncRoute(async (request, response) => {
  const id = parseRevisionId(request.params.id);
  const parsed = compatibilityPairRuleRevisionUpdateSchema.safeParse(request.body);
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', 'Compatibility Pair Rule Draft 更新无效。', parsed.error.flatten());
  if (parsed.data.citations && !reviewedCitationsOnly(parsed.data.citations)) {
    throw new ApiError(400, 'VALIDATION_ERROR', '第一轮 Pair Rule Draft 只能继承已审核证据。');
  }
  const current = await loadPairRevision(id);
  if (current.status !== 'draft') throw new ApiError(409, 'VERSION_CONFLICT', '只有 Draft Pair Rule revision 可以继续编辑。', { status: current.status });
  if (current.version !== parsed.data.version) throw new ApiError(409, 'VERSION_CONFLICT', '这条 Pair Rule Draft 已在其他位置更新。', { currentVersion: current.version });

  const { version, citations, ...updates } = parsed.data;
  const client = getAdminSupabase();
  const payload = { ...snakeize(updates), ...(citations ? { citation_snapshots: citations } : {}) };
  const { data, error } = await client
    .from('species_pair_compatibility_rule_revisions')
    .update(payload)
    .eq('id', id)
    .eq('version', version)
    .eq('status', 'draft')
    .select('*')
    .maybeSingle();
  if (error) throwDatabaseError(error, 'Compatibility Pair Rule Draft 没有更新成功。');
  if (!data) throw new ApiError(409, 'VERSION_CONFLICT', 'Pair Rule Draft 已发生变化，请刷新后重试。');
  return sendData(request, response, await loadPairRevision(id));
}));

adminCompatibilityRouter.post('/pair-rule-revisions/:id/submit', asyncRoute(async (request, response) => {
  const id = parseRevisionId(request.params.id);
  const parsed = compatibilityPairRuleRevisionStatusMutationSchema.safeParse(request.body);
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', 'Compatibility Pair Rule revision 版本无效。');
  const current = await loadPairRevision(id);
  if (current.status !== 'draft') throw new ApiError(409, 'VERSION_CONFLICT', '只有 Draft Pair Rule revision 可以提交审核。', { status: current.status });
  if (current.version !== parsed.data.version) throw new ApiError(409, 'VERSION_CONFLICT', '这条 Pair Rule Draft 已在其他位置更新。', { currentVersion: current.version });
  const citations = Array.isArray(current.citationSnapshots) ? current.citationSnapshots : [];
  if (!reviewedCitationsOnly(citations)) {
    throw new ApiError(409, 'MIGRATION_REJECTED', '提交审核前必须保留至少一项 reviewed evidence。');
  }

  const evidenceResolution = await resolveReviewedEvidenceSnapshots(citations as CompatibilityCitationSnapshot[]);
  const client = getAdminSupabase();
  const { data: baseline, error: baselineError } = await client.from('species_pair_compatibility_rules')
    .select('version,verdict,risk_type,reason,mitigation,basis,confidence')
    .eq('species_a_id', current.speciesAId).eq('species_b_id', current.speciesBId)
    .eq('review_status', 'reviewed').is('deleted_at', null).maybeSingle();
  if (baselineError) throwDatabaseError(baselineError, '暂时无法读取 reviewed Pair Rule impact baseline。');
  if (!baseline) throw new ApiError(409, 'MIGRATION_REJECTED', 'Reviewed Pair Rule baseline 已不存在，不能提交审核。');
  const draftForImpact = {
    verdict: current.verdict, risk_type: current.riskType, reason: current.reason, mitigation: current.mitigation,
    basis: current.basis, confidence: current.confidence,
  };
  const impactReport = buildImpactReport('pair_rule', baseline.version, draftForImpact, baseline, ['verdict', 'risk_type', 'reason', 'mitigation', 'basis', 'confidence']);
  if (!hasImpactChanges(impactReport)) throw new ApiError(409, 'MIGRATION_REJECTED', 'Pair Rule Draft 与 reviewed baseline 没有变化。');
  const regressionContext = await loadStableCompatibilityRegressionContext(client);
  const regressionReport = buildPairRuleRevisionRegression({
    authority: regressionContext.authority,
    fish: regressionContext.fish,
    authoritySequence: regressionContext.authoritySequence,
    catalogKeys: [current.speciesA.catalogKey, current.speciesB.catalogKey],
    baselineVersion: baseline.version,
    verdict: current.verdict,
    riskType: current.riskType,
    reason: current.reason,
    mitigation: current.mitigation || [],
    basis: current.basis,
    confidence: current.confidence,
    sourceKeys: citations.map((source: CompatibilityCitationSnapshot) => source.sourceKey),
  });
  const { data, error } = await client
    .from('species_pair_compatibility_rule_revisions')
    .update({ status: 'pending_review', impact_report: impactReport, impact_checked_at: new Date().toISOString(), evidence_resolution: evidenceResolution, regression_report: regressionReport })
    .eq('id', id)
    .eq('version', parsed.data.version)
    .eq('status', 'draft')
    .select('id')
    .maybeSingle();
  if (error) throwDatabaseError(error, 'Compatibility Pair Rule revision 没有成功提交审核。');
  if (!data) throw new ApiError(409, 'VERSION_CONFLICT', 'Pair Rule Draft 已发生变化，请刷新后重试。');
  return sendData(request, response, await loadPairRevision(id));
}));

adminCompatibilityRouter.post('/pair-rule-revisions/:id/repair-checks', asyncRoute(async (request, response) => {
  const id = parseRevisionId(request.params.id);
  const parsed = compatibilityPairRuleRevisionStatusMutationSchema.safeParse(request.body);
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', 'Compatibility Pair Rule revision 版本无效。');
  const current = await loadPairRevision(id);
  if (!['pending_review', 'approved'].includes(current.status)) {
    throw new ApiError(409, 'VERSION_CONFLICT', '只有待审核或已批准的 Pair Rule revision 可以重新生成发布前检查。', { status: current.status });
  }
  if (current.version !== parsed.data.version) throw new ApiError(409, 'VERSION_CONFLICT', '这条 Pair Rule revision 已发生变化。', { currentVersion: current.version });
  const citations = Array.isArray(current.citationSnapshots) ? current.citationSnapshots : [];
  if (!reviewedCitationsOnly(citations)) throw new ApiError(409, 'MIGRATION_REJECTED', '重新生成检查前必须保留至少一项 reviewed evidence。');
  const evidenceResolution = await resolveReviewedEvidenceSnapshots(citations as CompatibilityCitationSnapshot[]);
  const client = getAdminSupabase();
  const { data: baseline, error: baselineError } = await client.from('species_pair_compatibility_rules')
    .select('version,verdict,risk_type,reason,mitigation,basis,confidence')
    .eq('species_a_id', current.speciesAId).eq('species_b_id', current.speciesBId)
    .eq('review_status', 'reviewed').is('deleted_at', null).maybeSingle();
  if (baselineError) throwDatabaseError(baselineError, '暂时无法读取 reviewed Pair Rule impact baseline。');
  if (!baseline) throw new ApiError(409, 'MIGRATION_REJECTED', 'Reviewed Pair Rule baseline 已不存在，不能重新生成发布前检查。');
  const draftForImpact = {
    verdict: current.verdict, risk_type: current.riskType, reason: current.reason, mitigation: current.mitigation,
    basis: current.basis, confidence: current.confidence,
  };
  const impactReport = buildImpactReport('pair_rule', baseline.version, draftForImpact, baseline, ['verdict', 'risk_type', 'reason', 'mitigation', 'basis', 'confidence']);
  if (!hasImpactChanges(impactReport)) throw new ApiError(409, 'MIGRATION_REJECTED', 'Pair Rule revision 与 reviewed baseline 没有变化。');
  const regressionContext = await loadStableCompatibilityRegressionContext(client);
  const regressionReport = buildPairRuleRevisionRegression({
    authority: regressionContext.authority, fish: regressionContext.fish, authoritySequence: regressionContext.authoritySequence,
    catalogKeys: [current.speciesA.catalogKey, current.speciesB.catalogKey], baselineVersion: baseline.version,
    verdict: current.verdict, riskType: current.riskType, reason: current.reason, mitigation: current.mitigation || [],
    basis: current.basis, confidence: current.confidence, sourceKeys: citations.map((source: CompatibilityCitationSnapshot) => source.sourceKey),
  });
  const { data, error } = await client.from('species_pair_compatibility_rule_revisions').update({
    status: 'pending_review', impact_report: impactReport, impact_checked_at: new Date().toISOString(),
    evidence_resolution: evidenceResolution, regression_report: regressionReport,
    reviewed_by: null, reviewed_at: null, review_note: null,
  }).eq('id', id).eq('version', parsed.data.version).in('status', ['pending_review', 'approved']).select('id').maybeSingle();
  if (error) throwDatabaseError(error, 'Compatibility Pair Rule 发布前检查没有重新生成成功。');
  if (!data) throw new ApiError(409, 'VERSION_CONFLICT', 'Pair Rule revision 已发生变化，请刷新后重试。');
  return sendData(request, response, await loadPairRevision(id));
}));

adminCompatibilityRouter.post('/pair-rule-revisions/:id/review', asyncRoute(async (request, response) => {
  const id = parseRevisionId(request.params.id);
  const parsed = compatibilityRevisionReviewMutationSchema.safeParse(request.body);
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', 'Compatibility Pair Rule 审核操作无效。', parsed.error.flatten());
  const current = await loadPairRevision(id);
  if (current.status !== 'pending_review') throw new ApiError(409, 'VERSION_CONFLICT', '只有待审核的 Pair Rule revision 可以审核。', { status: current.status });
  if (current.version !== parsed.data.version) throw new ApiError(409, 'VERSION_CONFLICT', '这条 Pair Rule revision 已发生变化。', { currentVersion: current.version });
  if (!hasImpactChanges(current.impactReport)) throw new ApiError(409, 'MIGRATION_REJECTED', '缺少有效 impact report，不能完成审核。');
  if (parsed.data.decision === 'approve' && !hasRegressionReport(current.regressionReport)) throw new ApiError(409, 'MIGRATION_REJECTED', 'Compatibility regression 尚未完成，不能批准。');
  if (parsed.data.decision === 'approve' && !hasCanonicalEvidenceResolution(current)) throw new ApiError(409, 'MIGRATION_REJECTED', 'Canonical Evidence 尚未解析完成，不能批准。');
  if (parsed.data.decision === 'approve') await assertPairRegressionFresh(current);
  const actor = (request as AuthenticatedRequest).authUser.id;
  const client = getAdminSupabase();
  const { data, error } = await client.from('species_pair_compatibility_rule_revisions').update({
    status: parsed.data.decision === 'approve' ? 'approved' : 'rejected', reviewed_by: actor,
    reviewed_at: new Date().toISOString(), review_note: parsed.data.note?.trim() || null,
  }).eq('id', id).eq('version', parsed.data.version).eq('status', 'pending_review').select('id').maybeSingle();
  if (error) throwDatabaseError(error, 'Compatibility Pair Rule revision 审核没有完成。');
  if (!data) throw new ApiError(409, 'VERSION_CONFLICT', 'Pair Rule revision 已发生变化，请刷新后重试。');
  return sendData(request, response, await loadPairRevision(id));
}));

adminCompatibilityRouter.post('/pair-rule-revisions/:id/publish', asyncRoute(async (request, response) => {
  const id = parseRevisionId(request.params.id);
  const parsed = compatibilityPairRuleRevisionStatusMutationSchema.safeParse(request.body);
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', 'Compatibility Pair Rule 发布版本无效。');
  const idempotency = await beginIdempotentWrite(request);
  if (idempotency.replay?.resourceId) return sendData(request, response, await loadPairRevision(idempotency.replay.resourceId), idempotency.replay.responseStatus);
  const current = await loadPairRevision(id);
  if (current.status !== 'approved' || current.version !== parsed.data.version) throw new ApiError(409, 'VERSION_CONFLICT', 'Compatibility Pair Rule revision 状态已变化，请刷新。');
  await assertPairRegressionFresh(current);
  const client = userClientFor(request);
  const { error } = await client.rpc('publish_compatibility_pair_rule_revision', { p_revision_id: id, p_expected_revision_version: parsed.data.version });
  if (error) throwCompatibilityPublishError(error, 'Compatibility Pair Rule versioned publish 没有完成。');
  await finishIdempotentWrite(request, idempotency, 'compatibility_pair_rule_revision', id, 200);
  return sendData(request, response, await loadPairRevision(id));
}));
