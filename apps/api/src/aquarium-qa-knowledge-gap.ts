import type { SupabaseClient } from '@supabase/supabase-js';
import type { AquariumQaNetworkRuntimeResult } from './aquarium-qa-external-evidence-provider';
import type { AquariumQaRisk } from '../../../src/modules/knowledge/retrieval/retrieval.types';
import { getAdminSupabase } from './supabase';
import { apiConfig } from './config';

export type AquariumKnowledgeGapRetrievalOutcome =
  | 'canonical_miss'
  | 'external_supported'
  | 'external_insufficient';

export type AquariumKnowledgeGapObservation = {
  normalizedTopic: string;
  sampleQuery: string;
  risk: AquariumQaRisk;
  retrievalOutcome: AquariumKnowledgeGapRetrievalOutcome;
  externalSourceUrls: string[];
};

export type AquariumKnowledgeGapRecordResult =
  | {
    persisted: true;
    gapId: string;
    occurrenceCount: number;
    promotionStatus: 'observed' | 'queued_for_review' | 'promoted' | 'held';
    priorityScore: number;
  }
  | {
    persisted: false;
    reason: 'disabled' | 'dependency_unavailable' | 'write_failed';
  };

export const normalizeAquariumQaKnowledgeGapTopic = (query: string) => query
  .normalize('NFKC')
  .toLowerCase()
  .replace(/[\p{P}\p{S}]+/gu, ' ')
  .replace(/[\s\u3000]+/g, ' ')
  .trim()
  .slice(0, 240);

export const buildAquariumQaKnowledgeGapObservation = (
  query: string,
  runtimeResult: AquariumQaNetworkRuntimeResult,
): AquariumKnowledgeGapObservation | null => {
  const decision = runtimeResult.runtime.resolved;
  if (!decision.shouldRecordKnowledgeGap) return null;

  const normalizedTopic = normalizeAquariumQaKnowledgeGapTopic(query);
  if (!normalizedTopic) return null;

  const status = decision.externalEvidence.status;
  const retrievalOutcome: AquariumKnowledgeGapRetrievalOutcome = status === 'supported'
    ? 'external_supported'
    : status === 'insufficient' || status === 'failed'
      ? 'external_insufficient'
      : 'canonical_miss';

  return {
    normalizedTopic,
    sampleQuery: query.trim().slice(0, 800),
    risk: decision.risk,
    retrievalOutcome,
    externalSourceUrls: [...new Set(
      runtimeResult.runtime.evidence
        .map(item => item.source.url)
        .filter(Boolean),
    )].slice(0, 8),
  };
};

type GapRpcClient = Pick<SupabaseClient, 'rpc'>;

export const recordAquariumQaKnowledgeGap = async (
  observation: AquariumKnowledgeGapObservation,
  options: Readonly<{
    enabled?: boolean;
    client?: GapRpcClient;
  }> = {},
): Promise<AquariumKnowledgeGapRecordResult> => {
  const enabled = options.enabled
    ?? apiConfig.aquariumQaKnowledgeGapPersistenceEnabled;
  if (!enabled) return { persisted: false, reason: 'disabled' };

  let client: GapRpcClient;
  try {
    client = options.client ?? getAdminSupabase();
  } catch {
    return { persisted: false, reason: 'dependency_unavailable' };
  }

  try {
    const { data, error } = await client.rpc('record_aquarium_qa_knowledge_gap', {
      p_normalized_topic: observation.normalizedTopic,
      p_sample_query: observation.sampleQuery,
      p_risk: observation.risk,
      p_retrieval_outcome: observation.retrievalOutcome,
      p_external_source_urls: observation.externalSourceUrls,
    });
    if (error) return { persisted: false, reason: 'write_failed' };

    const row = Array.isArray(data) ? data[0] : data;
    if (!row?.id) return { persisted: false, reason: 'write_failed' };

    return {
      persisted: true,
      gapId: String(row.id),
      occurrenceCount: Number(row.occurrence_count) || 1,
      promotionStatus: row.promotion_status,
      priorityScore: Number(row.priority_score) || 0,
    };
  } catch {
    return { persisted: false, reason: 'write_failed' };
  }
};

export const recordAquariumQaKnowledgeGapFromRuntime = async (
  query: string,
  runtimeResult: AquariumQaNetworkRuntimeResult,
  options: Parameters<typeof recordAquariumQaKnowledgeGap>[1] = {},
) => {
  const observation = buildAquariumQaKnowledgeGapObservation(query, runtimeResult);
  if (!observation) return { persisted: false as const, reason: 'disabled' as const };
  return recordAquariumQaKnowledgeGap(observation, options);
};
