import { Router } from 'express';
import { z } from 'zod';
import type { AuthenticatedRequest } from '../auth';
import { ApiError, asyncRoute, sendData } from '../http';
import { getAdminSupabase } from '../supabase';

const knowledgeGapStatusSchema = z.enum(['observed', 'queued_for_review', 'promoted', 'held']);

const updateKnowledgeGapSchema = z.object({
  promotionStatus: z.enum(['queued_for_review', 'promoted', 'held']),
  reviewNote: z.string().trim().min(1).max(2000),
  promotionReference: z.string().trim().min(1).max(500).optional(),
}).strict();

const allowedTransitions: Record<string, ReadonlySet<string>> = {
  observed: new Set(['queued_for_review', 'held']),
  queued_for_review: new Set(['held', 'promoted']),
  held: new Set(['queued_for_review']),
  promoted: new Set(),
};

export const adminAquariumQaRouter = Router();

adminAquariumQaRouter.get('/knowledge-gaps', asyncRoute(async (request, response) => {
  const limit = Math.max(1, Math.min(200, Number(request.query.limit) || 100));
  const parsedStatus = request.query.status
    ? knowledgeGapStatusSchema.safeParse(request.query.status)
    : null;
  if (parsedStatus && !parsedStatus.success) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Knowledge Gap 状态无效。');
  }

  const client = getAdminSupabase();
  let query = client
    .from('aquarium_qa_knowledge_gaps')
    .select('id,normalized_topic,sample_query,risk,first_seen_at,last_seen_at,occurrence_count,retrieval_outcome,promotion_status,priority_score,external_source_urls,review_note,promotion_reference,reviewed_by,reviewed_at')
    .order('priority_score', { ascending: false })
    .order('last_seen_at', { ascending: false })
    .limit(limit);

  if (parsedStatus?.success) query = query.eq('promotion_status', parsedStatus.data);
  const { data, error } = await query;
  if (error) throw new ApiError(503, 'DEPENDENCY_UNAVAILABLE', 'Knowledge Gap 队列暂时无法读取。');

  return sendData(request, response, data || []);
}));

adminAquariumQaRouter.patch('/knowledge-gaps/:id', asyncRoute(async (request, response) => {
  const parsed = updateKnowledgeGapSchema.safeParse(request.body);
  if (!parsed.success || !/^[0-9a-f-]{36}$/i.test(request.params.id)) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Knowledge Gap 审核内容无效。', parsed.success ? undefined : parsed.error.flatten());
  }
  if (parsed.data.promotionStatus === 'promoted' && !parsed.data.promotionReference) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Promoted 必须提供 canonical promotion reference。');
  }

  const authenticated = request as AuthenticatedRequest;
  const client = getAdminSupabase();
  const { data: existing, error: readError } = await client
    .from('aquarium_qa_knowledge_gaps')
    .select('id,promotion_status')
    .eq('id', request.params.id)
    .maybeSingle();
  if (readError) throw new ApiError(503, 'DEPENDENCY_UNAVAILABLE', 'Knowledge Gap 队列暂时无法读取。');
  if (!existing) throw new ApiError(404, 'NOT_FOUND', '未找到这条 Knowledge Gap。');

  const allowed = allowedTransitions[String(existing.promotion_status)] || new Set<string>();
  if (!allowed.has(parsed.data.promotionStatus)) {
    throw new ApiError(409, 'VERSION_CONFLICT', 'Knowledge Gap 状态不能按当前方向转换。');
  }

  const now = new Date().toISOString();
  const { data, error } = await client
    .from('aquarium_qa_knowledge_gaps')
    .update({
      promotion_status: parsed.data.promotionStatus,
      review_note: parsed.data.reviewNote,
      promotion_reference: parsed.data.promotionStatus === 'promoted'
        ? parsed.data.promotionReference
        : null,
      reviewed_by: authenticated.authUser.id,
      reviewed_at: now,
      updated_at: now,
    })
    .eq('id', request.params.id)
    .eq('promotion_status', existing.promotion_status)
    .select('id,promotion_status,review_note,promotion_reference,reviewed_by,reviewed_at')
    .maybeSingle();

  if (error) throw new ApiError(503, 'DEPENDENCY_UNAVAILABLE', 'Knowledge Gap 审核状态暂时无法保存。');
  if (!data) throw new ApiError(409, 'VERSION_CONFLICT', 'Knowledge Gap 已被其他审核操作更新，请刷新后重试。');

  return sendData(request, response, data);
}));
