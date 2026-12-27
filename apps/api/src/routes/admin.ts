import { createHash } from 'node:crypto';
import express, { Router } from 'express';
import sharp from 'sharp';
import {
  assetUploadQuerySchema,
  careArticleAdminInputSchema,
  careArticleAdminUpdateSchema,
  careSeoEditorialDraftMutationSchema,
  careSeoEditorialTransitionMutationSchema,
  careSeoAiAssistRequestSchema,
  supportedLocaleSchema,
  contentStatusMutationSchema,
  speciesAdminInputSchema,
  speciesAdminIdentityDraftInputSchema,
  speciesAdminUpdateSchema,
  uuidSchema,
} from '../../../../packages/contracts/src/index';
import { requireAdmin, requireAuth, type AuthenticatedRequest } from '../auth';
import {
  beginIdempotentWrite,
  camelize,
  deterministicUuid,
  finishIdempotentWrite,
  requireIdempotencyKey,
  snakeize,
  throwDatabaseError,
  throwMissingOrVersionConflict,
} from '../data-utils';
import { buildCurrentPublication, ensurePublishedSnapshotBeforeDraft } from '../content-publications';
import {
  approveCareSeoEditorial,
  getCareSeoEditorialWorkspace,
  getCareSeoHealthIndex,
  getCurrentCareSeoProjection,
  saveCareSeoEditorialDraft,
  submitCareSeoEditorialReview,
} from '../care-seo-editorial';
import { createCareSeoStagingHandoff } from '../care-seo-handoff';
import { createCareSeoAiAssist } from '../care-seo-ai';
import { ApiError, asyncRoute, sendData } from '../http';
import { getAdminSupabase } from '../supabase';
import { adminFeedbackRouter } from './feedback';
import { adminCompatibilityRouter } from './admin-compatibility';
import { adminReleasesRouter } from './admin-releases';
import { adminAquariumQaRouter } from './admin-aquarium-qa';

const auditedPublicationRpcUnavailable = (error: { code?: string; message?: string } | null) => (
  ['42883', 'PGRST202'].includes(String(error?.code || ''))
  || /publish_content_snapshot_audited|archive_content_snapshot_audited/i.test(String(error?.message || ''))
    && /not found|does not exist|schema cache|function/i.test(String(error?.message || ''))
);

const publicationStoreUnavailable = (error: { code?: string; message?: string } | null) => (
  ['42P01', 'PGRST205'].includes(String(error?.code || ''))
  || /content_publications/i.test(String(error?.message || ''))
    && /not found|does not exist|schema cache/i.test(String(error?.message || ''))
);

const supportedMimeTypes = new Set(['image/png', 'image/jpeg', 'image/webp']);
const originalExtension: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
};

const parseId = (value: string) => {
  const parsed = uuidSchema.safeParse(value);
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', '内容标识无效。');
  return parsed.data;
};

export const adminRouter = Router();
adminRouter.use(requireAuth, requireAdmin);
adminRouter.use((request, _response, next) => {
  if (request.method !== 'GET') requireIdempotencyKey(request);
  next();
});
adminRouter.use(adminFeedbackRouter);
adminRouter.use('/compatibility', adminCompatibilityRouter);
adminRouter.use('/releases', adminReleasesRouter);
adminRouter.use('/aquarium-qa', adminAquariumQaRouter);

adminRouter.get('/session', asyncRoute(async (request, response) => {
  const authenticated = request as AuthenticatedRequest;
  return sendData(request, response, { userId: authenticated.authUser.id, role: 'admin' as const });
}));

adminRouter.get('/species', asyncRoute(async (request, response) => {
  const client = getAdminSupabase();
  const { data, error } = await client.from('species').select('*,species_assets(*)').order('updated_at', { ascending: false }).limit(100);
  if (error) throwDatabaseError(error, '物种内容暂时无法加载。');
  return sendData(request, response, camelize(data || []));
}));

/** Identity-only draft live full-directory preflight.
 * Database UNIQUE constraints remain the final atomic key/taxon protection.
 */
const normalizeDraftTaxonToken = (value: string) =>
  value.normalize('NFKC').trim().toLocaleLowerCase('en').replace(/\s+/g, ' ');

const verifyNextCanonicalIdentityDraft = async (
  client: ReturnType<typeof getAdminSupabase>,
  proposal: { catalogKey: string; scientificName: string; searchTerms: string[] },
) => {
  const existing: Array<{ catalog_key: string; scientific_name: string; search_terms: string[] }> = [];
  const pageSize = 500;
  for (let offset = 0; offset < 100000; offset += pageSize) {
    const { data, error } = await client.from('species')
      .select('catalog_key,scientific_name,search_terms')
      .order('catalog_key', { ascending: true })
      .range(offset, offset + pageSize - 1);
    if (error || !data) {
      throw new ApiError(503, 'DEPENDENCY_UNAVAILABLE', '无法完整读取原物种目录，禁止分配身份编号。');
    }
    existing.push(...data.map(row => ({
      catalog_key: row.catalog_key,
      scientific_name: row.scientific_name,
      search_terms: row.search_terms || [],
    })));
    if (data.length < pageSize) break;
    if (offset + pageSize >= 100000) {
      throw new ApiError(503, 'DEPENDENCY_UNAVAILABLE', '物种目录超过安全核验上限。');
    }
  }
  if (!existing.length) throw new ApiError(503, 'DEPENDENCY_UNAVAILABLE', '物种目录为空，禁止自动占号。');
  const keys = new Set<string>();
  const allNames = new Set<string>();
  let highwater = 0;
  for (const row of existing) {
    const match = /^sp_([0-9]{4,})$/.exec(row.catalog_key);
    const serial = Number(match?.[1]);
    if (!match || !Number.isSafeInteger(serial) || serial < 1
      || keys.has(row.catalog_key) || !row.scientific_name?.trim()) {
      throw new ApiError(409, 'DUPLICATE_RESOURCE', '物种目录包含异常编号或空学名。');
    }
    keys.add(row.catalog_key);
    highwater = Math.max(highwater, serial);
    allNames.add(normalizeDraftTaxonToken(row.scientific_name));
    for (const alias of row.search_terms) {
      if (typeof alias === 'string' && alias.trim()) allNames.add(normalizeDraftTaxonToken(alias));
    }
  }
  const expectedKey = 'sp_' + String(highwater + 1).padStart(4, '0');
  if (proposal.catalogKey !== expectedKey) {
    throw new ApiError(409, 'VERSION_CONFLICT', '目录编号已更新，请重新计算。', {
      nextCatalogKey: expectedKey,
    });
  }
  if ([proposal.scientificName, ...proposal.searchTerms]
    .map(normalizeDraftTaxonToken).filter(Boolean)
    .some(term => allNames.has(term))) {
    throw new ApiError(409, 'DUPLICATE_RESOURCE', '已有学名或别名与草稿重复。');
  }
};

// An authenticated admin can register a species identity without fabricating
// unknown husbandry fields. This never grants Field Authority or publication.
adminRouter.post('/species/identity-draft', asyncRoute(async (request, response) => {
  const parsed = speciesAdminIdentityDraftInputSchema.safeParse(request.body);
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', '物种身份草稿无效。', parsed.error.flatten());
  const idempotency = await beginIdempotentWrite(request);
  const client = getAdminSupabase();
  if (idempotency.replay?.resourceId) {
    const { data, error } = await client.from('species').select('*').eq('id', idempotency.replay.resourceId).maybeSingle();
    if (error) throwDatabaseError(error, '暂时无法读取身份草稿。');
    if (data?.identity_only_draft === true && data?.status === 'draft')
      return sendData(request, response, camelize(data), idempotency.replay.responseStatus);
    if (data) throw new ApiError(409, 'DUPLICATE_RESOURCE', '原幂等回执指向的并非身份草稿。');
  }
  await verifyNextCanonicalIdentityDraft(client, parsed.data);
  const id = deterministicUuid(`catalog:species:${parsed.data.catalogKey}`);
  const { data, error } = await client.from('species')
    .insert({ id, ...snakeize(parsed.data), status: 'draft', identity_only_draft: true })
    .select('*').single();
  if (error || !data) throwDatabaseError(error, '物种身份草稿未保存，或已存在相同的 catalogKey。');
  await finishIdempotentWrite(request, idempotency, 'species', id, 201);
  return sendData(request, response, camelize(data), 201);
}));

adminRouter.post('/species', asyncRoute(async (request, response) => {
  const parsed = speciesAdminInputSchema.safeParse(request.body);
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', '物种内容无效。', parsed.error.flatten());
  const idempotency = await beginIdempotentWrite(request);
  const client = getAdminSupabase();
  if (idempotency.replay?.resourceId) {
    const { data, error } = await client.from('species').select('*').eq('id', idempotency.replay.resourceId).maybeSingle();
    if (error) throwDatabaseError(error, '暂时无法读取已保存的物种内容。');
    if (data) return sendData(request, response, camelize(data), idempotency.replay.responseStatus);
  }
  const id = deterministicUuid(`catalog:species:${parsed.data.catalogKey}`);
  const { data, error } = await client.from('species').insert({ id, ...snakeize(parsed.data), status: 'draft' }).select('*').single();
  if (error || !data) throwDatabaseError(error, '物种内容没有保存成功。');
  await finishIdempotentWrite(request, idempotency, 'species', id, 201);
  return sendData(request, response, camelize(data), 201);
}));

adminRouter.patch('/species/:id', asyncRoute(async (request, response) => {
  const id = parseId(request.params.id);
  const parsed = speciesAdminUpdateSchema.safeParse(request.body);
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', '物种更新内容无效。', parsed.error.flatten());
  const { version, ...updates } = parsed.data;
  const source = await ensurePublishedSnapshotBeforeDraft('species', id);
  const client = getAdminSupabase();
  const draftUpdates = { ...snakeize(updates), ...(source.status === 'published' ? { status: 'draft' } : {}) };
  const { data, error } = await client.from('species').update(draftUpdates).eq('id', id).eq('version', version).select('*').maybeSingle();
  if (error) throwDatabaseError(error, '物种内容没有更新成功。');
  if (!data) await throwMissingOrVersionConflict(client, 'species', id);
  return sendData(request, response, camelize(data));
}));

adminRouter.get('/care-articles', asyncRoute(async (request, response) => {
  const client = getAdminSupabase();
  const { data, error } = await client.from('care_articles').select('*,care_article_steps(*),care_article_assets(*)').order('updated_at', { ascending: false }).limit(100);
  if (error) throwDatabaseError(error, '养护内容暂时无法加载。');
  return sendData(request, response, camelize(data || []));
}));

adminRouter.get('/care-seo-health', asyncRoute(async (request, response) => {
  return sendData(request, response, await getCareSeoHealthIndex());
}));

adminRouter.post('/care-articles/:id/repair-publication-snapshot', asyncRoute(async (request, response) => {
  const id = parseId(request.params.id);
  const source = await ensurePublishedSnapshotBeforeDraft('care', id);
  if (source.status !== 'published') throw new ApiError(409, 'VERSION_CONFLICT', '只有当前已发布的 Care 内容可以补建 Published Snapshot。');
  return sendData(request, response, { repaired: true, resourceId: source.id, catalogKey: source.catalog_key, version: source.version });
}));


adminRouter.get('/care-articles/:id/seo-projection', asyncRoute(async (request, response) => {
  const id = parseId(request.params.id);
  const localeParsed = supportedLocaleSchema.safeParse(request.query.locale || 'zh-CN');
  if (!localeParsed.success) throw new ApiError(400, 'VALIDATION_ERROR', '语言参数无效。');
  return sendData(request, response, await getCurrentCareSeoProjection(id, localeParsed.data));
}));

adminRouter.get('/care-articles/:id/seo-editorial', asyncRoute(async (request, response) => {
  const id = parseId(request.params.id);
  const localeParsed = supportedLocaleSchema.safeParse(request.query.locale || 'zh-CN');
  if (!localeParsed.success) throw new ApiError(400, 'VALIDATION_ERROR', '语言参数无效。');
  return sendData(request, response, await getCareSeoEditorialWorkspace(id, localeParsed.data));
}));

adminRouter.post('/care-articles/:id/seo-editorial/ai-assist', asyncRoute(async (request, response) => {
  const id = parseId(request.params.id);
  const parsed = careSeoAiAssistRequestSchema.safeParse(request.body);
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', 'Care SEO AI 请求无效。', parsed.error.flatten());
  return sendData(request, response, await createCareSeoAiAssist(id, parsed.data));
}));

adminRouter.post('/care-articles/:id/seo-editorial/draft', asyncRoute(async (request, response) => {
  const id = parseId(request.params.id);
  const parsed = careSeoEditorialDraftMutationSchema.safeParse(request.body);
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', 'Care SEO Draft 内容无效。', parsed.error.flatten());
  const actorId = (request as AuthenticatedRequest).authUser.id;
  return sendData(request, response, await saveCareSeoEditorialDraft(id, parsed.data, actorId));
}));

adminRouter.post('/care-articles/:id/seo-editorial/submit-review', asyncRoute(async (request, response) => {
  const id = parseId(request.params.id);
  const parsed = careSeoEditorialTransitionMutationSchema.safeParse(request.body);
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', 'Care SEO Review 请求无效。', parsed.error.flatten());
  const actorId = (request as AuthenticatedRequest).authUser.id;
  return sendData(request, response, await submitCareSeoEditorialReview(id, parsed.data, actorId));
}));

adminRouter.post('/care-articles/:id/seo-editorial/approve', asyncRoute(async (request, response) => {
  const id = parseId(request.params.id);
  const parsed = careSeoEditorialTransitionMutationSchema.safeParse(request.body);
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', 'Care SEO Approve 请求无效。', parsed.error.flatten());
  const actorId = (request as AuthenticatedRequest).authUser.id;
  return sendData(request, response, await approveCareSeoEditorial(id, parsed.data, actorId));
}));

adminRouter.post('/care-articles/:id/seo-editorial/staging-handoff', asyncRoute(async (request, response) => {
  const id = parseId(request.params.id);
  const snapshot = await createCareSeoStagingHandoff(
    id,
    process.env.CARE_SEO_SOURCE_ENVIRONMENT,
    process.env.CARE_SEO_STAGING_SOURCE_LABEL,
  );
  return sendData(request, response, snapshot);
}));

adminRouter.post('/care-articles', asyncRoute(async (request, response) => {
  const parsed = careArticleAdminInputSchema.safeParse(request.body);
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', '养护内容无效。', parsed.error.flatten());
  const idempotency = await beginIdempotentWrite(request);
  const client = getAdminSupabase();
  if (idempotency.replay?.resourceId) {
    const { data, error } = await client.from('care_articles').select('*,care_article_steps(*)').eq('id', idempotency.replay.resourceId).maybeSingle();
    if (error) throwDatabaseError(error, '暂时无法读取已保存的养护文章。');
    if (data) return sendData(request, response, camelize(data), idempotency.replay.responseStatus);
  }
  const { steps, ...article } = parsed.data;
  const id = deterministicUuid(`catalog:care:${article.catalogKey}`);
  const { data, error } = await client.from('care_articles').insert({ id, ...snakeize(article), status: 'draft' }).select('*').single();
  if (error || !data) throwDatabaseError(error, '养护文章没有保存成功。');
  if (steps.length > 0) {
    const { error: stepError } = await client.from('care_article_steps').insert(steps.map((step, index) => ({
      id: deterministicUuid(`${id}:step:${index + 1}`),
      article_id: id,
      position: index + 1,
      instruction: step.instruction,
      duration_label: step.durationLabel,
      action_title: step.actionTitle,
      action_kind: step.actionKind,
    }))); 
    if (stepError) {
      await client.from('care_articles').delete().eq('id', id);
      throwDatabaseError(stepError, '养护文章的操作步骤没有保存成功。');
    }
  }
  await finishIdempotentWrite(request, idempotency, 'care_article', id, 201);
  return sendData(request, response, camelize(data), 201);
}));

adminRouter.patch('/care-articles/:id', asyncRoute(async (request, response) => {
  const id = parseId(request.params.id);
  const parsed = careArticleAdminUpdateSchema.safeParse(request.body);
  if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', '养护内容更新无效。', parsed.error.flatten());
  const { version, steps, ...updates } = parsed.data;
  const source = await ensurePublishedSnapshotBeforeDraft('care', id);
  const client = getAdminSupabase();
  const draftUpdates = { ...snakeize(updates), ...(source.status === 'published' ? { status: 'draft' } : {}) };
  const { data, error } = await client.from('care_articles').update(draftUpdates).eq('id', id).eq('version', version).select('*').maybeSingle();
  if (error) throwDatabaseError(error, '养护文章没有更新成功。');
  if (!data) await throwMissingOrVersionConflict(client, 'care_articles', id);
  if (steps) {
    const { data: existingSteps, error: existingStepsError } = await client
      .from('care_article_steps')
      .select('id,position')
      .eq('article_id', id)
      .is('deleted_at', null)
      .order('position');
    if (existingStepsError) throwDatabaseError(existingStepsError, '暂时无法读取文章步骤。');

    const retainedIds: string[] = [];
    for (const [index, step] of steps.entries()) {
      const existing = existingSteps?.[index];
      if (existing) {
        const { error: stepError } = await client.from('care_article_steps').update({
          position: index + 1,
          instruction: step.instruction,
          duration_label: step.durationLabel,
          action_title: step.actionTitle,
          action_kind: step.actionKind,
        }).eq('id', existing.id);
        if (stepError) throwDatabaseError(stepError, '文章步骤没有更新成功。');
        retainedIds.push(existing.id);
      } else {
        const stepId = deterministicUuid(`${id}:step:${index + 1}`);
        const { error: stepError } = await client.from('care_article_steps').insert({
          id: stepId,
          article_id: id,
          position: index + 1,
          instruction: step.instruction,
          duration_label: step.durationLabel,
          action_title: step.actionTitle,
          action_kind: step.actionKind,
        });
        if (stepError) throwDatabaseError(stepError, '文章步骤没有保存成功。');
        retainedIds.push(stepId);
      }
    }

    const removedIds = (existingSteps || []).map(step => step.id).filter(stepId => !retainedIds.includes(stepId));
    if (removedIds.length > 0) {
      const { data: linkedAssets, error: linkedAssetsError } = await client
        .from('care_article_assets')
        .select('id')
        .in('step_id', removedIds)
        .is('deleted_at', null)
        .limit(1);
      if (linkedAssetsError) throwDatabaseError(linkedAssetsError, '暂时无法核对步骤图片。');
      if ((linkedAssets || []).length > 0) {
        throw new ApiError(409, 'VERSION_CONFLICT', '需要删除的步骤仍有关联图片，请先替换或移除图片。');
      }
      const { error: deleteError } = await client.from('care_article_steps').delete().in('id', removedIds);
      if (deleteError) throwDatabaseError(deleteError, '多余的文章步骤没有清理成功。');
    }
  }
  return sendData(request, response, camelize(data));
}));

const registerStatusRoute = (action: 'publish' | 'archive') => {
  adminRouter.post(`/content/:type/:id/${action}`, asyncRoute(async (request, response) => {
    const id = parseId(request.params.id);
    if (!['species', 'care'].includes(request.params.type)) throw new ApiError(400, 'VALIDATION_ERROR', '内容类型无效。');
    const parsed = contentStatusMutationSchema.safeParse(request.body);
    if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', '内容版本无效。');
    const resourceType = request.params.type as 'species' | 'care';
    const table = resourceType === 'species' ? 'species' : 'care_articles';
    const client = getAdminSupabase();

    if (action === 'publish') {
      if (resourceType === 'species') {
        const { data: speciesRow, error: statusError } = await client.from('species')
          .select('identity_only_draft').eq('id', id).maybeSingle();
        if (statusError) throwDatabaseError(statusError, '无法核对鱼种身份草稿状态。');
        if (!speciesRow) throw new ApiError(404, 'NOT_FOUND', '物种不存在。');
        if (speciesRow.identity_only_draft) {
          throw new ApiError(409, 'VERSION_CONFLICT', '仅录入身份的草稿不得发布。请先完成养护资料与原 Reviewer／Field Authority 审核。');
        }
      }
      const { source, snapshot } = await buildCurrentPublication(resourceType, id);
      if (source.version !== parsed.data.version) {
        throw new ApiError(409, 'VERSION_CONFLICT', '内容已被更新，请刷新后再发布。');
      }
      const actorId = (request as AuthenticatedRequest).authUser.id;
      const { error: auditedPublishError } = await client.rpc('publish_content_snapshot_audited', {
        p_resource_type: resourceType,
        p_resource_id: id,
        p_expected_version: parsed.data.version,
        p_snapshot: snapshot,
        p_actor_id: actorId,
      });
      if (auditedPublishError && !auditedPublicationRpcUnavailable(auditedPublishError)) {
        throwDatabaseError(auditedPublishError, '内容发布没有完成。');
      }
      if (auditedPublishError) {
        const { error: publishError } = await client.rpc('publish_content_snapshot', {
          p_resource_type: resourceType,
          p_resource_id: id,
          p_expected_version: parsed.data.version,
          p_snapshot: snapshot,
        });
        if (publishError) throwDatabaseError(publishError, '内容发布没有完成。');
      }
    } else {
      const { data: current, error: currentError } = await client.from(table).select('id,version').eq('id', id).maybeSingle();
      if (currentError) throwDatabaseError(currentError, '暂时无法核对内容状态。');
      if (!current) throw new ApiError(404, 'NOT_FOUND', '没有找到需要归档的内容。');
      if (current.version !== parsed.data.version) throw new ApiError(409, 'VERSION_CONFLICT', '内容已被更新，请刷新后再归档。');
      const actorId = (request as AuthenticatedRequest).authUser.id;
      const { error: auditedArchiveError } = await client.rpc('archive_content_snapshot_audited', {
        p_resource_type: resourceType,
        p_resource_id: id,
        p_expected_version: parsed.data.version,
        p_actor_id: actorId,
      });
      if (auditedArchiveError && !auditedPublicationRpcUnavailable(auditedArchiveError)) {
        throwDatabaseError(auditedArchiveError, '内容归档没有完成。');
      }
      if (auditedArchiveError) {
        const { error: archiveError } = await client.rpc('archive_content_snapshot', {
          p_resource_type: resourceType,
          p_resource_id: id,
          p_expected_version: parsed.data.version,
        });
        if (archiveError) throwDatabaseError(archiveError, '内容归档没有完成。');
      }
    }

    const { data, error } = await client.from(table).select('*').eq('id', id).maybeSingle();
    if (error) throwDatabaseError(error, '内容状态已变更，但暂时无法读取最新版本。');
    if (!data) throw new ApiError(404, 'NOT_FOUND', '没有找到这条内容。');
    return sendData(request, response, camelize(data));
  }));
};

registerStatusRoute('publish');
registerStatusRoute('archive');

adminRouter.post(
  '/assets',
  express.raw({ type: ['image/png', 'image/jpeg', 'image/webp'], limit: '20mb' }),
  asyncRoute(async (request, response) => {
    const parsed = assetUploadQuerySchema.safeParse(request.query);
    if (!parsed.success) throw new ApiError(400, 'VALIDATION_ERROR', '图片上传参数无效。', parsed.error.flatten());
    const mimeType = request.header('content-type')?.split(';')[0].trim() || '';
    if (!supportedMimeTypes.has(mimeType)) throw new ApiError(400, 'VALIDATION_ERROR', '只支持 PNG、JPEG 和 WebP 图片。');
    if (!Buffer.isBuffer(request.body) || request.body.length === 0) throw new ApiError(400, 'VALIDATION_ERROR', '请选择需要上传的图片。');

    const idempotency = await beginIdempotentWrite(request);
    const client = getAdminSupabase();
    const contentTable = parsed.data.contentType === 'species' ? 'species' : 'care_articles';
    const { data: content, error: contentError } = await client.from(contentTable).select('id,catalog_key,status,version').eq('id', parsed.data.contentId).maybeSingle();
    if (contentError) throwDatabaseError(contentError, '暂时无法核对内容。');
    if (!content) throw new ApiError(404, 'NOT_FOUND', '没有找到需要绑定图片的内容。');
    await ensurePublishedSnapshotBeforeDraft(parsed.data.contentType, content.id);

    const assetTable = parsed.data.contentType === 'species' ? 'species_assets' : 'care_article_assets';
    const foreignKey = parsed.data.contentType === 'species' ? 'species_id' : 'article_id';
    if (idempotency.replay?.resourceId) {
      const { data, error } = await client.from(assetTable).select('*').eq('id', idempotency.replay.resourceId).maybeSingle();
      if (error) throwDatabaseError(error, '暂时无法读取已上传的图片。');
      if (data) return sendData(request, response, camelize([data]), idempotency.replay.responseStatus);
    }
    if (parsed.data.contentType === 'care' && parsed.data.stepId) {
      const { data: step, error: stepError } = await client
        .from('care_article_steps')
        .select('id')
        .eq('id', parsed.data.stepId)
        .eq('article_id', content.id)
        .is('deleted_at', null)
        .maybeSingle();
      if (stepError) throwDatabaseError(stepError, '暂时无法核对文章步骤。');
      if (!step) throw new ApiError(404, 'NOT_FOUND', '没有找到需要绑定图片的文章步骤。');
    }
    const { data: latestAssets, error: latestError } = await client.from(assetTable).select('asset_version').eq(foreignKey, content.id).order('asset_version', { ascending: false }).limit(1);
    if (latestError) throwDatabaseError(latestError, '暂时无法读取图片版本。');
    const assetVersion = Number(latestAssets?.[0]?.asset_version || 0) + 1;
    const prefix = `${parsed.data.contentType}/${content.catalog_key}/v${assetVersion}`;
    const uploads: Array<{ bucket: string; path: string; buffer: Buffer; mime: string; variant: string; width?: number; height?: number }> = [];
    const metadata = await sharp(request.body).metadata();
    uploads.push({
      bucket: 'catalog-originals',
      path: `${prefix}/original.${originalExtension[mimeType]}`,
      buffer: request.body,
      mime: mimeType,
      variant: 'original',
      width: metadata.width,
      height: metadata.height,
    });

    if (parsed.data.contentType === 'species') {
      for (const item of [
        { variant: 'thumbnail', width: 256, quality: 82 },
        { variant: 'detail', width: 768, quality: 88 },
        { variant: 'texture', width: 1024, quality: 88 },
      ]) {
        const buffer = await sharp(request.body).rotate().resize({ width: item.width, withoutEnlargement: true }).webp({ quality: item.quality, alphaQuality: 100 }).toBuffer();
        const info = await sharp(buffer).metadata();
        uploads.push({ bucket: 'catalog-public', path: `${prefix}/${item.variant}.webp`, buffer, mime: 'image/webp', variant: item.variant, width: info.width, height: info.height });
      }
    } else {
      const variant = parsed.data.stepId ? 'article_step' : 'article_main';
      const buffer = await sharp(request.body).rotate().resize({ width: 960, withoutEnlargement: true }).webp({ quality: 86 }).toBuffer();
      const info = await sharp(buffer).metadata();
      uploads.push({ bucket: 'catalog-public', path: `${prefix}/${variant}${parsed.data.stepId ? `-${parsed.data.stepId}` : ''}.webp`, buffer, mime: 'image/webp', variant, width: info.width, height: info.height });
    }

    const uploaded: Array<{ bucket: string; path: string }> = [];
    let insertedIds: string[] = [];
    let supersededIds: string[] = [];
    try {
      for (const upload of uploads) {
        const { error } = await client.storage.from(upload.bucket).upload(upload.path, upload.buffer, { contentType: upload.mime, upsert: false });
        if (error) throw new ApiError(503, 'DEPENDENCY_UNAVAILABLE', `图片 ${upload.variant} 上传失败。`);
        uploaded.push({ bucket: upload.bucket, path: upload.path });
      }

      const variants = uploads.map(upload => upload.variant);
      const { data: currentRows, error: currentRowsError } = await client
        .from(assetTable)
        .select('id')
        .eq(foreignKey, content.id)
        .in('variant', variants)
        .eq('is_current', true);
      if (currentRowsError) throwDatabaseError(currentRowsError, '暂时无法读取当前素材版本。');
      supersededIds = (currentRows || []).map(row => row.id);
      if (supersededIds.length > 0) {
        const { error: supersedeError } = await client.from(assetTable).update({ is_current: false }).in('id', supersededIds);
        if (supersedeError) throwDatabaseError(supersedeError, '旧素材版本没有正确停用。');
      }
      const rows = uploads.map(upload => ({
        id: deterministicUuid(`${assetTable}:${content.id}:${upload.variant}:${assetVersion}`),
        [foreignKey]: content.id,
        ...(parsed.data.contentType === 'care' ? { step_id: parsed.data.stepId } : {}),
        variant: upload.variant,
        storage_bucket: upload.bucket,
        storage_path: upload.path,
        mime_type: upload.mime,
        width: upload.width,
        height: upload.height,
        byte_size: upload.buffer.length,
        checksum_sha256: createHash('sha256').update(upload.buffer).digest('hex'),
        asset_version: assetVersion,
        is_current: true,
      }));
      const { data, error } = await client.from(assetTable).insert(rows).select('*');
      if (error || !data) throwDatabaseError(error, '图片已上传，但素材记录没有保存成功。');
      insertedIds = data.map(row => row.id);
      if (content.status === 'published') {
        const { error: draftError } = await client.from(contentTable).update({ status: 'draft' }).eq('id', content.id).eq('status', 'published');
        if (draftError) throwDatabaseError(draftError, '图片已保存，但内容没有正确切回 Draft。');
      }
      await finishIdempotentWrite(request, idempotency, 'content_asset', data[0].id, 201);
      return sendData(request, response, camelize(data), 201);
    } catch (error) {
      if (insertedIds.length > 0) await client.from(assetTable).delete().in('id', insertedIds);
      if (supersededIds.length > 0) await client.from(assetTable).update({ is_current: true }).in('id', supersededIds);
      for (const group of ['catalog-originals', 'catalog-public']) {
        const paths = uploaded.filter(item => item.bucket === group).map(item => item.path);
        if (paths.length > 0) await client.storage.from(group).remove(paths);
      }
      throw error;
    }
  }),
);
