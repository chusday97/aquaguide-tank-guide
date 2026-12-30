/**
 * Local Dense Vector Index & Hybrid Retrieval for AquaGuide Knowledge Units.
 *
 * Uses local Ollama qwen3-embedding:0.6b (1024-dim dense vectors).
 * Reads precomputed embeddings from .cache/canonical_embeddings_qwen3_0.6b.json.
 * If Ollama is offline or vector search fails, degrades cleanly to lexical BM25 baseline.
 *
 * ZERO new facts or hallucinations: candidates always bind strictly to
 * canonicalAquariumRetrievalIndex units with preserved metadata and reviewStatus.
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import { canonicalAquariumRetrievalIndex } from './retrieval.index';
import {
  runAquariumKeywordBaseline,
  searchCanonicalAquariumKnowledge,
  CANONICAL_KEYWORD_HIT_THRESHOLD,
  type AquariumKeywordSearchResult,
} from './retrieval.baseline';
import type { AquariumRetrievalFilter, AquariumRetrievalUnit } from './retrieval.types';

export const AQUA_LOCAL_EMBED_MODEL = 'qwen3-embedding:0.6b';
const OLLAMA_ORIGIN = process.env.AQUA_OLLAMA_ORIGIN || 'http://127.0.0.1:11434';

export type DenseVectorHit = Readonly<{
  unit: AquariumRetrievalUnit;
  similarity: number;
  rank: number;
}>;

export type HybridSearchResult = Readonly<{
  unit: AquariumRetrievalUnit;
  score: number;
  lexicalScore: number;
  vectorSimilarity: number;
  matchedTerms: readonly string[];
}>;

// In-memory vector cache
let loadedVectors: Map<string, Float32Array> | null = null;
let unitMap: Map<string, AquariumRetrievalUnit> | null = null;

const getUnitMap = (): Map<string, AquariumRetrievalUnit> => {
  if (!unitMap) {
    unitMap = new Map<string, AquariumRetrievalUnit>();
    for (const u of canonicalAquariumRetrievalIndex) {
      unitMap.set(u.id, u);
    }
  }
  return unitMap;
};

export const loadPrecomputedVectors = (): Map<string, Float32Array> | null => {
  if (loadedVectors) return loadedVectors;
  try {
    const configuredPath = process.env.AQUA_VECTOR_CACHE_PATH?.trim();
    const cachePath = configuredPath
      ? path.resolve(configuredPath)
      : path.resolve(process.cwd(), '.cache/canonical_embeddings_qwen3_0.6b.json');
    if (!fs.existsSync(cachePath)) {
      return null;
    }
    const raw = fs.readFileSync(cachePath, 'utf8');
    const data = JSON.parse(raw) as {
      model?: string;
      total?: number;
      dim?: number;
      vectors: Array<{ id: string; vector: number[] }>;
    };
    const expectedModel = process.env.AQUA_EMBED_MODEL?.trim() || AQUA_LOCAL_EMBED_MODEL;
    if ((data.model && data.model !== expectedModel && data.model !== AQUA_LOCAL_EMBED_MODEL) || !Array.isArray(data.vectors)) {
      return null;
    }
    const map = new Map<string, Float32Array>();
    for (const item of data.vectors) {
      if (item.id && Array.isArray(item.vector)) {
        map.set(item.id, new Float32Array(item.vector));
      }
    }
    loadedVectors = map;
    return loadedVectors;
  } catch (err) {
    console.warn('[AquaVector] Failed to load cached embeddings:', err);
    return null;
  }
};

export const cosineSimilarity = (a: Float32Array | number[], b: Float32Array | number[]): number => {
  if (a.length !== b.length || a.length === 0) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    const valA = a[i];
    const valB = b[i];
    dot += valA * valB;
    normA += valA * valA;
    normB += valB * valB;
  }
  if (normA <= 0 || normB <= 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
};

export const embedQueryWithOpenAiCompatible = async (
  query: string,
  options: { timeoutMs?: number; baseUrl?: string; apiKey?: string; model?: string } = {},
): Promise<Float32Array | null> => {
  const apiKey = (options.apiKey ?? process.env.AQUA_EMBED_API_KEY ?? process.env.AI_API_KEY ?? '').trim();
  const baseUrl = (options.baseUrl ?? process.env.AQUA_EMBED_BASE_URL ?? process.env.AI_BASE_URL ?? '').trim().replace(/\/$/, '');
  const model = (options.model ?? process.env.AQUA_EMBED_MODEL ?? 'text-embedding-v3').trim();
  if (!apiKey || !baseUrl || !model) return null;
  const timeoutMs = options.timeoutMs ?? 2500;
  try {
    const response = await fetch(`${baseUrl}/embeddings`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        input: query.trim(),
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!response.ok) return null;
    const json = (await response.json()) as { data?: Array<{ embedding?: number[] }> };
    const embedding = json.data?.[0]?.embedding;
    if (!Array.isArray(embedding) || embedding.length === 0) return null;
    return new Float32Array(embedding);
  } catch {
    return null;
  }
};

export const embedQueryWithOllama = async (
  query: string,
  options: { timeoutMs?: number; origin?: string } = {},
): Promise<Float32Array | null> => {
  const timeoutMs = options.timeoutMs ?? 2500;
  const origin = options.origin ?? OLLAMA_ORIGIN;
  try {
    const response = await fetch(`${origin}/api/embed`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        model: AQUA_LOCAL_EMBED_MODEL,
        input: [query.trim()],
        truncate: false,
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!response.ok) return null;
    const json = (await response.json()) as { embeddings?: number[][] };
    if (!json.embeddings?.[0] || !Array.isArray(json.embeddings[0])) return null;
    return new Float32Array(json.embeddings[0]);
  } catch {
    return null;
  }
};

/**
 * Searches precomputed vectors against the user's query vector.
 */
export const searchCanonicalAquariumVectors = (
  queryVector: Float32Array,
  filter: AquariumRetrievalFilter = {},
  topK = 16,
): DenseVectorHit[] => {
  const vectors = loadPrecomputedVectors();
  if (!vectors) return [];
  const units = getUnitMap();

  const candidates: Array<{ unit: AquariumRetrievalUnit; similarity: number }> = [];

  for (const [id, vec] of vectors.entries()) {
    const u = units.get(id);
    if (!u) continue;

    // Apply corpus/risk/status filters if present
    if (filter.corpora && !filter.corpora.includes(u.metadata.corpus)) continue;
    if (filter.reviewStatuses && !filter.reviewStatuses.includes(u.metadata.reviewStatus)) continue;
    if (filter.riskLevels && !filter.riskLevels.includes(u.metadata.risk)) continue;
    if (filter.executionStatuses && !filter.executionStatuses.includes(u.metadata.executionStatus)) continue;

    const sim = cosineSimilarity(queryVector, vec);
    if (sim > 0.35) {
      candidates.push({ unit: u, similarity: sim });
    }
  }

  candidates.sort((a, b) => b.similarity - a.similarity);
  return candidates.slice(0, topK).map((item, idx) => ({
    unit: item.unit,
    similarity: item.similarity,
    rank: idx + 1,
  }));
};

/**
 * Reciprocal Rank Fusion (RRF) combining Lexical BM25 and Dense Vector Similarity.
 *
 * Formula: RRF(d) = 1 / (k + rank_bm25) + 1 / (k + rank_dense)
 * where k = 60 (standard IR parameter).
 *
 * Guaranteed fail-safe: if Ollama is unreachable, returns pure lexical results.
 */
export const runAquariumHybridRetrieval = async (
  query: string,
  options: {
    topK?: number;
    filter?: AquariumRetrievalFilter;
    timeoutMs?: number;
  } = {},
): Promise<{
  results: AquariumKeywordSearchResult[];
  mode: 'hybrid_dense_and_lexical' | 'lexical_fallback';
  vectorHitsCount: number;
}> => {
  const topK = options.topK ?? 10;
  const lexicalCandidates = searchCanonicalAquariumKnowledge(
    query,
    options.filter ?? {},
    Math.max(topK, topK * 3),
  );

  const preferred = (process.env.AQUA_EMBED_PROVIDER || '').trim().toLowerCase();
  let queryVector: Float32Array | null = null;
  if (preferred === 'openai' || (preferred !== 'ollama' && (process.env.AQUA_EMBED_API_KEY || process.env.AI_API_KEY))) {
    queryVector = await embedQueryWithOpenAiCompatible(query, {
      timeoutMs: options.timeoutMs ?? 2000,
    });
  }
  if (!queryVector && preferred !== 'openai') {
    queryVector = await embedQueryWithOllama(query, {
      timeoutMs: options.timeoutMs ?? 2000,
    });
  }

  if (!queryVector) {
    return {
      results: lexicalCandidates.slice(0, topK),
      mode: 'lexical_fallback',
      vectorHitsCount: 0,
    };
  }

  const vectorHits = searchCanonicalAquariumVectors(
    queryVector,
    options.filter ?? {},
    Math.max(topK, topK * 3),
  );

  if (vectorHits.length === 0) {
    return {
      results: lexicalCandidates.slice(0, topK),
      mode: 'lexical_fallback',
      vectorHitsCount: 0,
    };
  }

  const k = 60;
  const combined = new Map<
    string,
    {
      unit: AquariumRetrievalUnit;
      lexicalScore: number;
      vectorSimilarity: number;
      rrfScore: number;
      matchedTerms: readonly string[];
    }
  >();

  // Add lexical scores (weight: 1.0)
  for (let i = 0; i < lexicalCandidates.length; i++) {
    const item = lexicalCandidates[i];
    const rank = i + 1;
    const rrf = 1 / (k + rank);
    combined.set(item.unit.id, {
      unit: item.unit,
      lexicalScore: item.score,
      vectorSimilarity: 0,
      rrfScore: rrf,
      matchedTerms: item.matchedTerms,
    });
  }

  // Merge vector scores (weight: 1.5x to let high semantic relevance pull top facts above incidental stopword matches)
  const vectorWeight = 1.5;
  for (let i = 0; i < vectorHits.length; i++) {
    const item = vectorHits[i];
    const rank = i + 1;
    // Scale by semantic similarity quality: high sim (>0.6) boosts weight significantly
    const qualityMultiplier = item.similarity > 0.65 ? 2.0 : item.similarity > 0.5 ? 1.5 : 1.0;
    const rrf = (vectorWeight * qualityMultiplier) / (k + rank);
    const existing = combined.get(item.unit.id);
    if (existing) {
      existing.vectorSimilarity = item.similarity;
      existing.rrfScore += rrf;
    } else {
      combined.set(item.unit.id, {
        unit: item.unit,
        lexicalScore: 0,
        vectorSimilarity: item.similarity,
        rrfScore: rrf,
        matchedTerms: [],
      });
    }
  }

  // Sort by combined RRF score
  const sorted = [...combined.values()].sort((a, b) => b.rrfScore - a.rrfScore);

  const finalResults: AquariumKeywordSearchResult[] = sorted.slice(0, topK).map(item => {
    // Produce a unified score reflecting both lexical match and semantic closeness
    const effectiveScore =
      item.lexicalScore > 0
        ? item.lexicalScore + item.vectorSimilarity * 20
        : item.vectorSimilarity * 40;

    return {
      unit: item.unit,
      score: effectiveScore,
      matchedTerms: [...item.matchedTerms],
    };
  });

  return {
    results: finalResults,
    mode: 'hybrid_dense_and_lexical',
    vectorHitsCount: vectorHits.length,
  };
};
