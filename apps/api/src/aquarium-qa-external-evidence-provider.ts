import { createHash } from 'node:crypto';
import { isIP } from 'node:net';
import { z } from 'zod';
import {
  resolveAquariumExternalSourceTrust,
  runAquariumExternalEvidenceRuntime,
  type AquariumExternalEvidenceItem,
  type AquariumExternalEvidenceProvider,
  type AquariumExternalEvidenceRequest,
  type AquariumExternalEvidenceRuntimeResult,
  type AquariumExternalSourceContext,
  type AquariumExternalSource,
} from '../../../src/modules/knowledge/retrieval/external-evidence.runtime';
import type { AquariumExternalEvidenceTier } from '../../../src/modules/knowledge/retrieval/answer-mode.runtime';
import {extractAquariumSpeciesIds} from '../../../src/modules/knowledge/retrieval/retrieval.baseline';
import {AQUARIUM_PLANT_REFERENCE_URLS,isObservedPlantLeafHoles,isPlantGrazerVersusNutrition,isGenericPlantYellowHolesQuestion} from '../../../src/modules/knowledge/retrieval/aquarium-plant-reference-scope';
import {isExactAquariumPlantReference} from '../../../src/modules/knowledge/retrieval/aquarium-plant-reference-scope';
import {AQUARIUM_WHITE_WORM_GLASS_FAQ_URL,isOrdinaryWhiteWormGlassObservation} from '../../../src/modules/knowledge/retrieval/aquarium-white-worm-reference-scope';
import {CORYDORAS_AIR_GULP_REVIEW_URL,CORYDORAS_AIR_GULP_EXACT_MEDIA_URL,isRoutineCorySurfaceAirGulp} from '../../../src/modules/knowledge/retrieval/aquarium-cory-air-gulp-scope';
import {EXTERNAL_CANISTER_NOISE_REFERENCE_URLS,isOrdinaryCanisterNoiseObservation} from '../../../src/modules/knowledge/retrieval/aquarium-canister-noise-scope';
import {AQUARIUM_FILTER_CONTINUITY_REFERENCES,isAquariumFilterNightShutdownIntent,isAquariumCanisterOutageIntent} from '../../../src/modules/knowledge/retrieval/aquarium-filter-continuity-scope';
import {isExactAquariumFilterContinuityReference} from '../../../src/modules/knowledge/retrieval/aquarium-filter-continuity-scope';

type FetchLike = typeof fetch;

export type AquariumQaNetworkProviderConfig = Readonly<{
  apiKey: string;
  baseUrl: string;
  model: string;
  fallbackModels: readonly string[];
  timeoutMs: number;
  searchTimeoutMs: number;
  fetchTimeoutMs: number;
  maxSearchCandidates: number;
  maxFetchedSources: number;
  maxSourceChars: number;
  searchStrategy: 'turbo' | 'max' | 'clinical_index';
  /** Local G3 only: use actual Europe PMC candidates without an extra serial
   * /responses+legacy model search when the primary keyless source stalls.
   * Not source authority; full original fetch/quote/independent NLI remains. */
  preferAcademicFastPath?: boolean;
  /** Only a local G3 CANDIDATE: recover unique literal span from independently fetched text.
   * Never affect V2 or bypass the independent G3 four-axis review. */
  exactOriginalAnchorRecoveryForG3?: boolean;


}>;

export type AquariumQaSourceFetchDiagnostic = Readonly<{
  requestedUrl: string;
  finalUrl: string | null;
  status:
    | 'verified'
    | 'invalid_or_untrusted_url'
    | 'network_error'
    | 'redirect_missing_location'
    | 'unsafe_redirect'
    | 'http_error'
    | 'unsupported_content_type'
    | 'content_too_short'
    | 'source_evidence_not_verified'
    | 'redirect_limit';
  httpStatus: number | null;
  reason: string | null;
  usedNcbiHydration: boolean;
  /** Raw full-text representation fingerprint, not a landing-page HTML hash. */
  sourceContentSha256?: string;
  sourceDocumentFormat?: 'ncbi_pmc_fulltext_xml' | 'europe_pmc_fulltext_xml';
  sourceRepresentationUrl?: string;
  /** Time spent obtaining/checking this source (not total RAG time). */
  elapsedMs?: number;
}>;


export type AquariumQaNetworkProviderDiagnostics = Readonly<{
  status: 'not_called' | 'completed' | 'failed';
  requiredTier: AquariumExternalEvidenceTier | null;
  searchModel: string | null;
  extractionModel: string | null;
  discoveredCount: number;
  trustedCandidateCount: number;
  fetchedSourceCount: number;
  extractedItemCount: number;
  /** Counts only, no raw source text, provider payload, or credential. */
  extractionAudit?: Readonly<{
    proposedCount: number;
    unknownSourceCount: number;
    quoteMismatchCount: number;
    /** Aggregate comparison reasons, no user query or source text. */
    quoteMismatchClasses?: Readonly<Record<string,number>>;

    acceptedCount: number;
  }>;
  sourceFetches: readonly AquariumQaSourceFetchDiagnostic[];
  errorCode: string | null;
}>;

export type AquariumQaNetworkRuntimeResult = Readonly<{
  runtime: AquariumExternalEvidenceRuntimeResult;
  providerDiagnostics: AquariumQaNetworkProviderDiagnostics;
}>;

type VerifiedExternalDocument = Readonly<{
  url: string;
  title: string;
  publisher: string;
  text: string;
  publishedAt?: string;
  /** Only official PMC full-text XML with independently checked CC-BY-4.0. */
  sourceContext?: AquariumExternalSourceContext;
}>;

const searchOutputSchema = z.object({
  candidates: z.array(z.object({
    url: z.string().url(),
    findTerms: z.array(z.string().trim().min(2).max(80)).max(8).optional(),
  }).strict()).max(12),
  academicQueries: z.array(z.string().trim().min(3).max(160)).max(3).optional(),
}).strict();

const extractionOutputSchema = z.object({
  items: z.array(z.object({
    sourceUrl: z.string().url(),
    claim: z.string().trim().min(1).max(600),
    evidenceText: z.string().trim().min(20).max(1400),
    queryRelevance: z.enum(['direct', 'partial', 'none']),
    claimSupport: z.enum(['supports', 'context_only', 'contradicts']),
  }).strict()).max(8),
}).strict();

const searchQueryOutputSchema = z.object({
  query: z.string().trim().min(3).max(180),
}).strict();

const parseModelList = (value?: string) => [...new Set(
  (value || '').split(',').map(item => item.trim()).filter(Boolean),
)];

export const buildAquariumQaNetworkProviderConfig = (
  env: NodeJS.ProcessEnv = process.env,
): AquariumQaNetworkProviderConfig => {
  // Aqua Q&A has its own plan and should not silently inherit stale
  // Compatibility model IDs. The user-provided 2026-10-31 Alibaba MaaS
  // free-plan roster was independently tested against the CURRENT endpoint:
  // deepseek-v4.1-flash-1017 and deepseek-v4-pro-0813 returned valid JSON.
  // Apply only to the exact legacy Q&A inheritance on Alibaba MaaS.
  // Explicit Aqua Q&A env always wins; other providers/models are unaffected.
  const base = (
    env.AQUARIUM_QA_RESEARCH_AI_BASE_URL
    || env.COMPATIBILITY_RESEARCH_AI_BASE_URL
    || env.AI_BASE_URL
    || ''
  ).replace(/\/$/, '');
  let modelHost = '';
  try { modelHost = new URL(base).hostname.toLowerCase(); } catch {/* no provider */}
  const inheritedModel = env.COMPATIBILITY_RESEARCH_AI_MODEL
    || env.COMPATIBILITY_AI_MODEL || env.AI_MODEL || '';
  const verifiedAquaFreeModelProfile = !env.AQUARIUM_QA_RESEARCH_AI_MODEL
    && !env.COMPATIBILITY_RESEARCH_AI_MODEL
    && inheritedModel === 'qwen3.7-flash-2026-07-15'
    && /(?:^|\.)maas\.aliyuncs\.com$/.test(modelHost);
  const timeoutMs = Math.max(1_000, Number(
    env.AQUARIUM_QA_RESEARCH_TIMEOUT_MS
    || env.COMPATIBILITY_RESEARCH_TIMEOUT_MS
    || env.AI_TIMEOUT_MS
    || 20_000,
  ));
  return Object.freeze({
    apiKey: env.AQUARIUM_QA_RESEARCH_AI_API_KEY
      || env.COMPATIBILITY_RESEARCH_AI_API_KEY
      || env.AI_API_KEY
      || '',
    baseUrl: base,
    model: env.AQUARIUM_QA_RESEARCH_AI_MODEL
      || (verifiedAquaFreeModelProfile ? 'deepseek-v4.1-flash-1017' : inheritedModel),
    fallbackModels: parseModelList(
      env.AQUARIUM_QA_RESEARCH_AI_FALLBACK_MODELS
      || (verifiedAquaFreeModelProfile ? 'deepseek-v4-pro-0813' : '')
      || env.COMPATIBILITY_RESEARCH_AI_FALLBACK_MODELS
      || env.COMPATIBILITY_AI_FALLBACK_MODELS,
    ),
    timeoutMs,
    searchTimeoutMs: Math.max(5_000, Math.min(60_000, Number(
      env.AQUARIUM_QA_RESEARCH_SEARCH_TIMEOUT_MS
      || env.COMPATIBILITY_RESEARCH_SEARCH_TIMEOUT_MS
      || Math.max(timeoutMs, 15_000),
    ))),
    fetchTimeoutMs: Math.max(5_000, Math.min(30_000, Number(
      env.AQUARIUM_QA_RESEARCH_FETCH_TIMEOUT_MS || Math.max(timeoutMs, 20_000),
    ))),
    maxSearchCandidates: Math.max(1, Math.min(10, Number(
      env.AQUARIUM_QA_RESEARCH_MAX_SEARCH_CANDIDATES || 6,
    ))),
    maxFetchedSources: Math.max(1, Math.min(5, Number(
      env.AQUARIUM_QA_RESEARCH_MAX_FETCHED_SOURCES || 3,
    ))),
    maxSourceChars: Math.max(2_000, Math.min(12_000, Number(
      env.AQUARIUM_QA_RESEARCH_MAX_SOURCE_CHARS || 7_000,
    ))),
    searchStrategy: env.AQUARIUM_QA_RESEARCH_SEARCH_STRATEGY === 'max' ? 'max' : 'turbo',
  });
};

const modelPool = (config: AquariumQaNetworkProviderConfig) => (
  [...new Set([config.model, ...config.fallbackModels].map(item => item.trim()).filter(Boolean))]
);

const cleanJsonText = (raw: string) => {
  const trimmed = raw.trim()
    .replace(/^\`\`\`(?:json)?\s*/i, '')
    .replace(/\s*\`\`\`$/, '');
  const firstObject = trimmed.indexOf('{');
  const lastObject = trimmed.lastIndexOf('}');
  return firstObject >= 0 && lastObject > firstObject
    ? trimmed.slice(firstObject, lastObject + 1)
    : trimmed;
};

// Explicit account/quota denial is not transient and cannot be repaired by
// switching among the same configured provider's model pool. Do not expose
// provider bodies, credential material, or arbitrary error messages.
const QUOTA_EXHAUSTED = 'aquarium_qa_provider_quota_exhausted';
const isQuotaExhausted = (error: unknown) =>
  error instanceof Error && error.message === QUOTA_EXHAUSTED;
const throwIfProviderQuotaExhausted = async (response: Response) => {
  if (response.status !== 403 && response.status !== 429) return;
  let payload: { error?: { code?: unknown; message?: unknown }; code?: unknown; message?: unknown };
  try { payload = await response.clone().json(); } catch { return; }
  const code = String(payload?.error?.code ?? payload?.code ?? '').toLowerCase();
  const message = String(payload?.error?.message ?? payload?.message ?? '');
  if (code === 'insufficient_quota'
    || ((code === 'permission_denied' || response.status === 403)
      && /insufficient.quota|quota.{0,30}(?:exhaust|insufficient|exceed)|insufficient.balance|额度不足|额度已用完|余额不足|欠费/u.test(message.toLowerCase()))) {
    throw new Error(QUOTA_EXHAUSTED);
  }
};

const isRetryableStatus = (status: number) => (
  status === 403
  || status === 408
  || status === 409
  || status === 429
  || status >= 500
);

const isRetryableNetworkError = (error: unknown) => {
  if (!(error instanceof Error)) return false;
  if (error.name === 'AbortError' || error.name === 'TimeoutError') return true;
  const cause = (error as Error & { cause?: unknown }).cause;
  const causeMessage = cause instanceof Error ? cause.message : '';
  const message = (error.message + ' ' + causeMessage).toLowerCase();
  return message.includes('fetch failed')
    || message.includes('socket disconnected')
    || message.includes('econnreset')
    || message.includes('etimedout')
    || message.includes('network');
};

// Provider diagnostics must never include raw proxy configuration,
// remote addresses or free-form exception messages. Node's fetch wraps
// transport errors in TypeError; the inner cause.code distinguishes failures.
export const classifyAquariumQaSourceNetworkFailure = (error:unknown):string => {
  if(!(error instanceof Error))return 'network_error';
  if(error.name==='TimeoutError'||error.name==='AbortError')return 'source_timeout';
  const cause=(error as Error & {cause?:unknown}).cause;
  const code=cause && typeof cause==='object' && 'code' in cause
    ? (cause as {code?:unknown}).code:null;
  const detail=cause instanceof Error?cause.message.toLowerCase():'';
  if(code==='ECONNRESET'){
    return detail.includes('before secure tls connection was established')
      ?'tls_pre_handshake_reset':'connection_reset';
  }
  if(code==='ENOTFOUND'||code==='EAI_AGAIN')return 'dns_resolution_failure';
  if(code==='ETIMEDOUT')return 'transport_timeout';
  if(code==='ECONNREFUSED')return 'connection_refused';
  if(code==='CERT_HAS_EXPIRED'||code==='UNABLE_TO_VERIFY_LEAF_SIGNATURE')
    return 'certificate_failure';
  return 'network_error';
};

const fetchWithRetry = async (
  fetchImpl: FetchLike,
  input: Parameters<FetchLike>[0],
  init: Omit<NonNullable<Parameters<FetchLike>[1]>, 'signal'>,
  timeoutMs: number,
  maxAttempts = 2,
) => {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      return await fetchImpl(input, {
        ...init,
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (error) {
      lastError = error;
      if (!isRetryableNetworkError(error) || attempt >= maxAttempts) throw error;
    }
  }
  throw lastError;
};

// Exact same-host Alibaba MaaS handshake failure: two pre-HTTP resets
// are enough to establish that changing model IDs at that same endpoint
// will not help this *request*. Keep quota/status fallbacks unaffected.
const isRepeatedMaaSConnectionReset=(
  config:AquariumQaNetworkProviderConfig,error:unknown,consecutiveResets:number,
)=>{
  if(consecutiveResets!==2 || !(error instanceof Error))return false;
  let host='';
  try{host=new URL(config.baseUrl).hostname.toLowerCase();}catch{return false;}
  if(!/(?:^|\.)maas\.aliyuncs\.com$/.test(host))return false;
  const cause=(error as Error & {cause?:{code?:unknown}}).cause;
  return cause?.code==='ECONNRESET';
};

const postModelJson = async <T>(
  schema: z.ZodType<T>,
  config: AquariumQaNetworkProviderConfig,
  fetchImpl: FetchLike,
  body: Record<string, unknown>,
  timeoutMs: number,
): Promise<{ data: T; model: string }> => {
  if (!config.apiKey || !config.baseUrl || !config.model) {
    throw new Error('aquarium_qa_network_provider_not_configured');
  }
  const models = modelPool(config);
  let lastError: unknown = new Error('aquarium_qa_network_provider_no_model');

  for (let index = 0; index < models.length; index += 1) {
    const model = models[index]!;
    let consecutiveResets=0;
    // An Ollama completion that exhausted its local timeout must not be
    // sent a second time. Two 8-second attempts caused unnecessary long
    // no-source responses; retain remote provider retry behavior unchanged.
    const localOllamaQwen=(()=>{
      try {
        const parsed=new URL(config.baseUrl);
        return ['127.0.0.1','localhost'].includes(parsed.hostname)
          && (parsed.pathname.endsWith('/v1') || parsed.pathname.endsWith('/v1/'))
          && model.toLowerCase().startsWith('qwen3.5:');
      } catch {return false;}
    })();
    const maxAttempts=localOllamaQwen
     ||config.exactOriginalAnchorRecoveryForG3===true?1:2;
    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      try {        const response = await fetchImpl(config.baseUrl + '/chat/completions', {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            authorization: 'Bearer ' + config.apiKey,
          },
          body: JSON.stringify({
            model, ...body,
            ...(localOllamaQwen ? { reasoning_effort:'none' } : {}),
          }),
          signal: AbortSignal.timeout(timeoutMs),
        });
        if (!response.ok) {
          const error = new Error('aquarium_qa_model_http_' + response.status);
          await throwIfProviderQuotaExhausted(response);
          if (response.status === 401 || !isRetryableStatus(response.status)) throw error;
          lastError = error;
          if (attempt < maxAttempts) {            await new Promise(resolve => setTimeout(resolve, 150 * attempt));
            continue;
          }
          break;
        }
        const payload = await response.json() as {
          choices?: Array<{ message?: { content?: unknown } }>;
        };
        const content = payload.choices?.[0]?.message?.content;
        if (typeof content !== 'string' || !content.trim()) {
          throw new Error('aquarium_qa_model_empty_response');
        }
        const parsed = JSON.parse(cleanJsonText(content));
        const validated = schema.safeParse(parsed);
        if (!validated.success) {
          throw new Error('aquarium_qa_model_invalid_schema');
        }
        return { data: validated.data, model };
      } catch (error) {
        lastError = error;
        const cause=(error as Error & {cause?:{code?:unknown}}).cause;
        if (isQuotaExhausted(error)) throw error;
        consecutiveResets=cause?.code==='ECONNRESET'?consecutiveResets+1:0;
        if (isRetryableNetworkError(error) && attempt < maxAttempts) {          await new Promise(resolve => setTimeout(resolve, 150 * attempt));
          continue;
        }
        if (isRepeatedMaaSConnectionReset(config,error,consecutiveResets)) {
          throw new Error('aquarium_qa_maas_connection_reset_before_http');
        }
        break;
      }
    }
  }

  throw lastError;
};

const canonicalUrl = (raw: string): string | null => {
  // NCBI's legacy /pmc/ route is a redirect shim that can be slower than
  // the public PMC canonical host. Normalize it before the bounded server fetch
  // without changing source trust or evidence authority.
  try {
    const url = new URL(raw);
    if (url.protocol !== 'https:') return null;
    if (url.username || url.password || isIP(url.hostname)) return null;
    const hostname = url.hostname.toLowerCase().replace(/\.$/, '');
    if (
      hostname === 'localhost'
      || hostname.endsWith('.local')
      || hostname.endsWith('.internal')
    ) return null;
    if (
      (hostname === 'www.ncbi.nlm.nih.gov' || hostname === 'ncbi.nlm.nih.gov')
      && url.pathname.startsWith('/pmc/articles/')
    ) {
      url.hostname = 'pmc.ncbi.nlm.nih.gov';
      url.pathname = url.pathname.replace(/^\/pmc/, '');
    }
    url.hash = '';
    return url.toString();
  } catch {
    return null;
  }
};

const sourceForTrustCheck = (url: string): AquariumExternalSource => ({
  id: 'trust-check',
  title: 'trust-check',
  publisher: 'trust-check',
  url,
});

const tierSatisfies = (
  requiredTier: AquariumExternalEvidenceTier,
  sourceUrl: string,
) => {
  const trust = resolveAquariumExternalSourceTrust(sourceForTrustCheck(sourceUrl));
  if (requiredTier === 'authoritative') return trust.tier === 'authoritative';
  return trust.tier === 'trusted' || trust.tier === 'authoritative';
};

const discoveryPrompt = (request: AquariumExternalEvidenceRequest) => {
  const sourceGuidance = request.requiredTier === 'authoritative'
    ? [
      'Return only likely authoritative public evidence sources.',
      'Prioritize veterinary references, government/regulatory/extension pages, university pages, and public biomedical repositories.',
      'Useful domains include merckvetmanual.com, fda.gov, ncbi.nlm.nih.gov, edis.ifas.ufl.edu, *.gov, *.edu, and *.ac.<country>.',
      'Do not return forums, shops, social media, personal blogs, manufacturer marketing, or generic aquarium advice sites.',
    ]
    : [
      'Prefer authoritative sources first, then established professional/curated aquarium references.',
      'Useful domains include merckvetmanual.com, *.gov, *.edu, *.ac.<country>, rspca.org.uk, seriouslyfish.com, and fishbase.se.',
      'Do not return forums, shops, social media, anonymous blogs, or product listings.',
    ];

  return [
    'Find public sources that could directly answer this aquarium question.',
    'Question: ' + request.query,
    'Required source tier: ' + request.requiredTier,
    ...sourceGuidance,
    'Return candidate URLs plus a few short English findTerms likely to occur verbatim in the relevant passage on that page.',
    'findTerms are only navigation hints for server-side passage location; they are not evidence and must not contain conclusions not supported by the search result.',
    'Also return up to 3 academicQueries when the topic has a biological, behavioral, disease, parasitology, or veterinary literature angle. Each academicQueries item must contain only 2–5 discriminative English terms, ordered most important first, with no Boolean operators or field syntax. Otherwise return an empty array.',
    'Do not answer the question and do not invent URLs.',
    'JSON shape: {"candidates":[{"url":"https://...","findTerms":["term 1","term 2"]}],"academicQueries":["short English scholarly query"]}',
  ].join('\n');
};

const SEARCH_TERM_STOPWORDS = new Set([
  'and', 'or', 'the', 'a', 'an', 'of', 'for', 'in', 'on', 'with', 'to', 'from',
  'what', 'why', 'how', 'when', 'where', 'which', 'who', 'does', 'should',
  'is', 'it', 'are', 'be', 'do', 'at', 'them', 'they', 'their',
  'normal', 'still', 'after', 'before', 'check', 'first', 'condition', 'aquarium',
]);

const discriminativeSearchTerms = (query: string, maxTerms = 8) => [...new Set(
  query
    .replace(/[^A-Za-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .map(term => term.trim())
    .filter(term => term.length >= 3)
    .filter(term => !SEARCH_TERM_STOPWORDS.has(term.toLowerCase())),
)].slice(0, maxTerms);

const AQUATIC_SEARCH_RESULT_ANCHORS = [
  'aquarium',
  'aquatic',
  'fish',
  'fishes',
  'corydoras',
  'zebrafish',
  'teleost',
  'ornamental',
  'freshwater',
  'marine fish',
  'saltwater fish',
  'fishkeeping',
];

const looksAquaticSearchResult = (title: string, content: string) => {
  const haystack = (title + ' ' + content).toLowerCase();
  return AQUATIC_SEARCH_RESULT_ANCHORS.some(anchor => haystack.includes(anchor));
};

const europePmcTitleAbstractQuery = (rawQuery: string) => {
  const terms = discriminativeSearchTerms(rawQuery, 3)
    .filter(term => term.toLowerCase() !== 'disease');
  if (terms.length === 0) return null;
  return terms.map(term => 'TITLE_ABS:"' + term.replace(/"/g, '') + '"').join(' AND ');
};

const academicFindTerms = (query: string) => discriminativeSearchTerms(query, 6);

const discoverEuropePmcCandidates = async (
  queries: readonly string[],
  config: AquariumQaNetworkProviderConfig,
  fetchImpl: FetchLike,
) => {
  const queryResults = await Promise.all(queries.slice(0, 3).map(async query => {
    const constrainedQuery = europePmcTitleAbstractQuery(query);
    if (!constrainedQuery) return [] as Array<{ url: string; findTerms: string[] }>;
    const url = 'https://www.ebi.ac.uk/europepmc/webservices/rest/search?format=json&pageSize=4&query='
      + encodeURIComponent(constrainedQuery);
    try {
      const response = await fetchWithRetry(
        fetchImpl,
        url,
        {
          method: 'GET',
          headers: {
            accept: 'application/json',
            'user-agent': 'AquaGuide-QAResearch/1.0',
          },
        },
        Math.min(config.fetchTimeoutMs, 12_000),
      );
      if (!response.ok) return [] as Array<{ url: string; findTerms: string[] }>;
      const payload = await response.json() as {
        resultList?: { result?: Array<{ pmid?: unknown; pmcid?: unknown }> };
      };
      const candidates: Array<{ url: string; findTerms: string[] }> = [];
      for (const item of payload.resultList?.result || []) {
        const pmid = typeof item.pmid === 'string' && /^\d+$/.test(item.pmid)
          ? item.pmid
          : null;
        const pmcid = typeof item.pmcid === 'string' && /^PMC\d+$/i.test(item.pmcid)
          ? item.pmcid.toUpperCase()
          : null;
        for (const rawUrl of [
          ...(pmcid ? [`https://pmc.ncbi.nlm.nih.gov/articles/${pmcid}/`] : []),
          ...(pmid ? [`https://pubmed.ncbi.nlm.nih.gov/${pmid}/`] : []),
        ]) {
          const normalized = canonicalUrl(rawUrl);
          if (!normalized || candidates.some(candidate => candidate.url === normalized)) continue;
          candidates.push({
            url: normalized,
            findTerms: academicFindTerms(query),
          });
        }
      }
      return candidates;
    } catch {
      return [] as Array<{ url: string; findTerms: string[] }>;
    }
  }));

  const merged: Array<{ url: string; findTerms: string[] }> = [];
  for (const candidate of queryResults.flat()) {
    if (merged.some(existing => existing.url === candidate.url)) continue;
    merged.push(candidate);
    if (merged.length >= config.maxSearchCandidates) break;
  }
  return merged;
};

const SEARCH_QUERY_SENSITIVE_CONCEPTS: readonly (readonly string[])[] = [
  ['salt', 'sodium chloride', 'nacl', '盐', '氯化钠'],
  ['copper', 'cupramine', '铜'],
  ['metronidazole', '甲硝唑'],
  ['erythromycin', '红霉素'],
  ['nitrofurazone', '呋喃'],
  ['methylene blue', '亚甲蓝'],
  ['malachite green', '孔雀石绿'],
  ['ichthyophthirius', 'ich', 'white spot', '白点'],
  ['dose', 'dosage', 'mg/l', 'g/l', 'ppm', '剂量', '浓度'],
  ['medicated bath', 'treatment bath', '药浴'],
];

const containsAny = (value: string, terms: readonly string[]) => {
  const lower = value.toLowerCase();
  return terms.some(term => lower.includes(term.toLowerCase()));
};

const hasUnsafeSearchQueryExpansion = (original: string, normalized: string) => (
  SEARCH_QUERY_SENSITIVE_CONCEPTS.some(concept => (
    containsAny(normalized, concept) && !containsAny(original, concept)
  ))
);

// Observed first divergence in live RAG (2026-10-31):
// For a *general fish sleep + immobility* question, literal "fish sleep night"
// ranked studies on artificial light pollution above primary sleep-behavior
// references. A bounded behavioral-intent query found a directly relevant
// NOAA source which then passed the exact-quote/source-tier gates.
// This is search navigation ONLY, not evidence, a sleep diagnosis or a
// relaxation of the existing source-admission standard.
const isGeneralFishSleepObservation = (original: string, translated: string) => (
  /鱼.{0,16}(?:睡觉|睡眠|休息)|(?:睡觉|睡眠|休息).{0,16}鱼/u.test(original)
  && /不动|不游动|不游|静止|一动不动|活动.{0,4}(?:少|减少|降低)/u.test(original)
  && !/鼠鱼|斗鱼|孔雀鱼|神仙鱼|金鱼|锦鲤|斑马鱼|灯鱼|迷你鹦鹉|短鲷|corydoras|guppy/iu.test(original)
  && !/受伤|伤口|出血|溃疡|白点|生病|病了|疾病|治疗|下药|用药|死亡|死鱼|死了|侧翻|翻肚|肚子朝上|浮头|喘气|呼吸急|拒食/u.test(original)
  && /\bfish(?:es)?\b/iu.test(translated)
  && /\b(?:sleep|rest)\b/iu.test(translated)
);

export const normalizeAquariumQaExternalSearchQuery = async (
  request: AquariumExternalEvidenceRequest,
  config: AquariumQaNetworkProviderConfig,
  fetchImpl: FetchLike,
) => {
  const original = request.query.trim();
  const mostlyAscii = original.length > 0
    && [...original].filter(char => char.charCodeAt(0) <= 127).length / [...original].length >= 0.85;
  if (mostlyAscii) return original;

  const result = await postModelJson(
    searchQueryOutputSchema,
    config,
    fetchImpl,
    {
      stream: false,
      temperature: 0,
      max_tokens: 160,
      enable_thinking: false,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: [
            'Translate the aquarium question into one concise English web-search query.',
            'Preserve only concepts explicitly present in the original question.',
            'Do not add diagnoses, causes, treatments, drugs, dosages, thresholds, or taxa that are not explicitly stated or directly translated.',
            'Return strict JSON only: {"query":"..."}',
          ].join(' '),
        },
        { role: 'user', content: original },
      ],
    },
    Math.min(config.timeoutMs, 20_000),
  );
  const normalized = result.data.query.trim();
  if (hasUnsafeSearchQueryExpansion(original, normalized)) {
    throw new Error('aquarium_qa_search_query_unsafe_expansion');
  }
  if(request.requiredTier==='trusted'&&isObservedPlantLeafHoles(original)){
    // Original explicitly asks about leaf holes, not treatment. A real
    // DeepSeek normalization returned Chinese again; use only the two
    // user-stated competing observations to find relevant husbandry pages.
    return isPlantGrazerVersusNutrition(original)
      ? 'aquarium plant leaf holes fish grazing nutrient deficiency'
      : 'aquarium plant leaves pinholes';
  }
  return isGeneralFishSleepObservation(original, normalized)
    ? 'fish sleep behavior' : normalized;
};

const tavilyDomainsForTier = (tier: AquariumExternalEvidenceTier) => (
  tier === 'authoritative'
    ? ['merckvetmanual.com', 'nih.gov', 'fda.gov', 'ufl.edu', 'usgs.gov', 'noaa.gov']
    : [
      'seriouslyfish.com',
      'fishbase.se',
      'rspca.org.uk',
      'merckvetmanual.com',
      'nih.gov',
      'fda.gov',
      'ufl.edu',
      'usgs.gov',
      'noaa.gov',
    ]
);

// Search scope is discovery only: the existing trust resolver and original
// quote/claim checks still determine whether a source can enter an answer.
const isLowRiskTechnicalMechanism = (request: AquariumExternalEvidenceRequest) =>
  request.risk === 'low' && request.requiredTier === 'trusted'
  && /(?:为什么|为何|原理|机制|如何|怎么|会发生什么|会怎样|有什么影响|what happens|why|mechanism|how)/iu.test(request.query)
  && /(?:硝化|碱度|碳酸盐|KH|根茎|底砂|水草|水榕|过滤泵|水泵|软管|流量|nitrification|alkalinity|rhizome|substrate|pump|hose|flow rate)/iu.test(request.query);

const technicalDiscoveryDomains = [
  'oregonstate.edu','tamu.edu','ncsu.edu','cornell.edu','purdue.edu',
  'umn.edu','psu.edu','uky.edu','missouri.edu','usda.gov','energy.gov','usbr.gov',
];

const discoverTavilyKeylessCandidates = async (
  request: AquariumExternalEvidenceRequest,
  searchQuery: string,
  config: AquariumQaNetworkProviderConfig,
  fetchImpl: FetchLike,
) => {
  const response = await fetchWithRetry(
    fetchImpl,
    'https://api.tavily.com/search',
    {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'X-Tavily-Access-Mode': 'keyless',
        'X-Client-Source': 'aquaguide-rag',
      },
      body: JSON.stringify({
        query: searchQuery,
        search_depth: 'fast',
        max_results: config.maxSearchCandidates,
        include_answer: false,
        include_raw_content: false,
        include_domains: isLowRiskTechnicalMechanism(request)
          ? [...new Set([...tavilyDomainsForTier(request.requiredTier), ...technicalDiscoveryDomains])]
          : tavilyDomainsForTier(request.requiredTier),
      }),
    },
    Math.min(config.searchTimeoutMs, 15_000),
    2,
  );
  if (!response.ok) {
    throw new Error('aquarium_qa_tavily_http_' + response.status);
  }
  const payload = await response.json() as {
    results?: Array<{
      url?: unknown;
      title?: unknown;
      content?: unknown;
      score?: unknown;
    }>;
  };
  const findTerms = academicFindTerms(searchQuery);
  const candidates: Array<{ url: string; findTerms: string[] }> = [];
  for (const item of payload.results ?? []) {
    if (typeof item.url !== 'string') continue;
    const title = typeof item.title === 'string' ? item.title : '';
    const content = typeof item.content === 'string' ? item.content : '';
    const normalized = canonicalUrl(item.url);
    if (!normalized || !tierSatisfies(request.requiredTier, normalized)
      || candidates.some(candidate => candidate.url === normalized)) continue;
    const haystack=(title+' '+content).toLowerCase();
    const technicalTerms=findTerms.map(t=>t.toLowerCase()).filter(t=>!AQUATIC_SEARCH_RESULT_ANCHORS.includes(t));
    const mechanismRelevant=isLowRiskTechnicalMechanism(request)
      && technicalTerms.filter(t=>haystack.includes(t)).length>=2;
    if (!looksAquaticSearchResult(title, content) && !mechanismRelevant) continue;
    candidates.push({ url: normalized, findTerms });
    if (candidates.length >= config.maxSearchCandidates) break;
  }
  if (candidates.length === 0) {
    throw new Error('aquarium_qa_tavily_no_candidates');
  }
  return {
    candidates,
    model: 'tavily-keyless',
  };
};

const discoverResponsesWebSearchSources = async (
  request: AquariumExternalEvidenceRequest,
  config: AquariumQaNetworkProviderConfig,
  fetchImpl: FetchLike,
) => {
  if (!config.apiKey || !config.baseUrl || !config.model) {
    throw new Error('aquarium_qa_network_provider_not_configured');
  }

  let lastError: unknown = new Error('aquarium_qa_responses_search_no_model');
  for (const model of modelPool(config)) {
    try {
      const response = await fetchImpl(config.baseUrl + '/responses', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: 'Bearer ' + config.apiKey,
        },
        body: JSON.stringify({
          model,
          input: [
            'Use web search to find public sources for this aquarium question.',
            'Question: ' + request.query,
            'Required source tier: ' + request.requiredTier,
            request.requiredTier === 'authoritative'
              ? 'Prefer veterinary references, government/regulatory/extension pages, universities, and biomedical repositories.'
              : 'Prefer authoritative sources first, then established professional aquarium references.',
            'Do not invent source URLs.',
          ].join('\n'),
          tools: [{ type: 'web_search' }],
          enable_thinking: false,
        }),
        signal: AbortSignal.timeout(config.searchTimeoutMs),
      });

      if (!response.ok) {
        const error = new Error('aquarium_qa_responses_http_' + response.status);
        await throwIfProviderQuotaExhausted(response);
        lastError = error;
        if (response.status === 401) throw error;
        continue;
      }

      const payload = await response.json() as {
        output?: Array<{
          type?: unknown;
          action?: {
            sources?: Array<{ url?: unknown }>;
          };
          content?: Array<{
            annotations?: Array<{ type?: unknown; url?: unknown }>;
          }>;
        }>;
      };

      const candidates: Array<{ url: string; findTerms: string[] }> = [];
      const addUrl = (value: unknown) => {
        if (typeof value !== 'string') return;
        const normalized = canonicalUrl(value);
        if (!normalized || candidates.some(candidate => candidate.url === normalized)) return;
        candidates.push({ url: normalized, findTerms: [] });
      };

      for (const item of payload.output ?? []) {
        if (item?.type === 'web_search_call') {
          for (const source of item.action?.sources ?? []) addUrl(source?.url);
        }
        for (const part of item?.content ?? []) {
          for (const annotation of part.annotations ?? []) {
            if (annotation?.type === 'url_citation') addUrl(annotation.url);
          }
        }
      }

      if (candidates.length > 0) {
        return {
          candidates: candidates.slice(0, config.maxSearchCandidates),
          model,
        };
      }
      lastError = new Error('aquarium_qa_responses_search_no_sources');
    } catch (error) {
      lastError = error;
      if (isQuotaExhausted(error) || (error instanceof Error && error.message === 'aquarium_qa_responses_http_401')) throw error;
    }
  }

  throw lastError;
};

// Two independently inspected original public sources: NOAA's fish-rest
// FAQ and a full PMC scientific review. These are navigation suggestions
// for the *generic low-risk rest-behavior* intent ONLY. Each user request
// must still fetch the original, validate exact passage and direct relevance.
// In particular, a species/disease complaint cannot inherit a generic
// behavioral normality claim from this shortcut.
export const isOrdinaryFishSleepSourceNavigation=(query:string)=>
  /鱼/u.test(query)
  && /晚上|夜间|关灯|熄灯|灯关|灯灭/u.test(query)
  && /睡觉|睡眠|睡着|休息/u.test(query)
  && /不动|不游动|不游|静止|一动不动|活动.{0,4}(?:少|减少|降低)/u.test(query)
  && extractAquariumSpeciesIds(query).length===0
  && !/鼠鱼|斗鱼|孔雀鱼|神仙鱼|金鱼|锦鲤|斑马鱼|灯鱼|迷你鹦鹉|短鲷|corydoras|guppy/iu.test(query)
  && !/没有关灯|没关灯|灯还亮|开着灯/u.test(query)
  && !/受伤|伤口|出血|溃疡|白点|生病|病了|疾病|治疗|下药|用药|加盐|死亡|死鱼|死了|侧翻|翻肚|肚子朝上|浮头|喘气|呼吸急|拒食|不吃|连续几天|好几天|一直不动/u.test(query);

export const FISH_SLEEP_SOURCE_NAVIGATION_URLS=Object.freeze({
  noaa:'https://oceanservice.noaa.gov/facts/fish-sleep.html',
  review:'https://pmc.ncbi.nlm.nih.gov/articles/PMC11213526/',
});

/** Preserve V2 primary-source search semantics by DEFAULT.
 * Only explicit local G3 fast path may stop redundant remote searches
 * when Europe PMC has yielded actual candidate URLs. Those URLs still
 * need trusted-host, fresh original fetch, verbatim quote and G3 four axes.
 */
export const shouldAquaTryBroadModelSourceSearch=(
 modelCandidates:number,curatedCandidates:number,
 academicCandidates:number,preferAcademicFastPath=false,
)=>modelCandidates===0&&curatedCandidates===0
 &&!(preferAcademicFastPath&&academicCandidates>0);

const discoverAquariumQaExternalUrls = async (
  request: AquariumExternalEvidenceRequest,
  config: AquariumQaNetworkProviderConfig = buildAquariumQaNetworkProviderConfig(),
  fetchImpl: FetchLike = fetch,
) => {
  // Opt-in clinical navigation over two broad, independently published
  // veterinary fish-health documents. Both are *candidates only*:
  // each request must refetch the original and verify a relevant,
  // contiguous quotation. No derived diagnosis or treatment permission.
  const visibleFishSymptom=/(?:鱼|鳃|鳍|观赏鱼|水族动物)/u.test(request.query)
    &&/(?:红肿|发红|肿胀|肿|突出|竖起|斑|发紫|破损|出血|溃疡|擦伤|体表|呼吸|浮头|病|异常|变化|烂鳍|掉鳞)/u.test(request.query);
  if(config.searchStrategy==='clinical_index'&&visibleFishSymptom){
    const candidates=[
      {
        url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC9656208/',
        findTerms:['physical, chemical, and biological stresses',
          'infectious and non-infectious','surface damage'],
      },
      {
        url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC12029747/',
        findTerms:['skin ulcers','fin rot','ornamental fish',
          'Pathogenic microorganisms'],
      },
    ];
    return{candidates,urls:candidates.map(x=>x.url),model:'clinical-index-original-page-navigation'};  }
  let modelCandidates: Array<{ url: string; findTerms: string[] }> = [];
  let academicQueries: string[] = [];
  let searchModel: string | null = null;
  // Verified first divergence: generic nighttime rest took 27–33s to
  // translate/search/visit an often broken page, then returned no answer.
  // Use already inspected *exact URLs* as a navigation fast path. Source
  // fetch failures still fail closed; discovery alone grants NO citations.
  // The previously verified NOAA navigation is a question/risk/source
  // decision, not an Alibaba-model feature. Keep the exact narrow intent,
  // source-tier and emergency exclusions regardless of inference provider.
  // The current-request original still must be fetched and its literal
  // evidence admitted before it can ever be cited.
  if(request.risk==='low'
    && request.requiredTier==='trusted'
    && isOrdinaryFishSleepSourceNavigation(request.query)){
    const candidates=[
      {url:FISH_SLEEP_SOURCE_NAVIGATION_URLS.noaa,
       findTerms:['most fish rest','reduce their activity','remain alert']},
      {url:FISH_SLEEP_SOURCE_NAVIGATION_URLS.review,
       findTerms:['behavioural sleep','fish sleep','periods of quiescence']},
    ];
    return{candidates,urls:candidates.map(x=>x.url),
      model:'verified-fish-sleep-source-navigation'};
  }

  // A manually verified, exact-page white-worm FAQ directly answers how to
  // observe *glass-crawling* white organisms. On this narrow low-risk intent,
  // use the source-first lane instead of spending ~15s discovering irrelevant
  // NCBI papers. The source is NOT evidence until the same downstream
  // server-fetch/verbatim/claim-support gate accepts its original passage.
  if (request.risk==='low' && request.requiredTier==='trusted'
    && isOrdinaryWhiteWormGlassObservation(request.query)) {
    const candidate={url:AQUARIUM_WHITE_WORM_GLASS_FAQ_URL,
      findTerms:['Creeping worms','Turbellaria','Oligochaetes']};
    return {candidates:[candidate],urls:[candidate.url],model:'verified-original-source-navigation'};
  }


  // Corydoras generic air gulping: a single already-opened PMC husbandry
  // review explains the anatomy. This is NOT proof that a particular fish
  // is healthy, nor a source for nighttime frequency or a diagnosed species.
  // Higher-risk respiratory conditions stay on the general strict pathway.
  if(request.risk==='low' && request.requiredTier==='trusted'
    && isRoutineCorySurfaceAirGulp(request.query)){
    const candidates=[
      {url:CORYDORAS_AIR_GULP_EXACT_MEDIA_URL,findTerms:['all oxygen concentrations','posterior intestine','surface']},
      {url:CORYDORAS_AIR_GULP_REVIEW_URL,findTerms:['gulp and extract oxygen','Corydoras species','atmospheric air']},
    ];
    return {candidates,urls:candidates.map(x=>x.url),model:'verified-cory-review-navigation'};
  }

  // Source-first for two verified original low-risk filter-continuity
  // questions. These are navigation hints, NEVER evidence until the
  // downstream HTTP fetch and verbatim-quote admission gates accept them.
  if(request.risk==='low' && request.requiredTier==='trusted'
    && isAquariumFilterNightShutdownIntent(request.query)){
    const candidate={url:AQUARIUM_FILTER_CONTINUITY_REFERENCES.nightly,
      findTerms:['filter must remain on 24 hours','turn off the filter at night','beneficial bacteria']};
    return {candidates:[candidate],urls:[candidate.url],model:'verified-filter-night-navigation'};
  }
  if(request.risk==='low' && request.requiredTier==='trusted'
    && isAquariumCanisterOutageIntent(request.query)){
    const candidate={url:AQUARIUM_FILTER_CONTINUITY_REFERENCES.outage,
      findTerms:['filter media compartment','after the power comes on','remove the filter media']};
    return {candidates:[candidate],urls:[candidate.url],model:'verified-filter-outage-navigation'};
  }

  // This ordinary external-canister noise observation has two original
  // fetchable support pages; the blocked manufacturer FAQ is NOT cited.
  // Exact URL routing navigates only. Read/fact-verification still follows.
  if(request.risk==='low'&&request.requiredTier==='trusted'
    &&isOrdinaryCanisterNoiseObservation(request.query)) {
    const candidates=[
      {url:EXTERNAL_CANISTER_NOISE_REFERENCE_URLS.allPond,
        findTerms:['Check for Air Trapped in the System','humming','air leak']},
      {url:EXTERNAL_CANISTER_NOISE_REFERENCE_URLS.proShrimp,
        findTerms:['Air lock-ins','Noisy or inconsistent pumping']},
    ];
    return {candidates,urls:candidates.map(x=>x.url),model:'verified-canister-support-navigation'};
  }

  // P01 real upstream 2026-11-01: legacy discovery 25.6s, both actual
  // original pages unreachable, zero evidence. This exact alternate
  // original returned local HTTP 200 and has a relevant old-leaf/pinhole
  // explanation. Allow it as candidate ONLY for undifferentiated LOW risk
  // yellowing+holes. Source fetch and quote-support check still mandatory.
  if(request.risk==='low' && request.requiredTier==='trusted'
    &&isGenericPlantYellowHolesQuestion(request.query)){
    const candidate={url:AQUARIUM_PLANT_REFERENCE_URLS.yellowHolesOriginal,
      findTerms:['Holes','older leaves','Potassium','yellow']};
    return{candidates:[candidate],urls:[candidate.url],
      model:'verified-plant-yellow-holes-original-navigation'};
  }

  // Per-page, read-only candidate navigation for verified plant care FAQs.
  // Actual source access, original-text quote validation, model relevance
  // and permission to cite still happen downstream on each user request.
  const curatedPlantCandidates = request.requiredTier==='trusted'
    && isObservedPlantLeafHoles(request.query)
    ? [
      {url:AQUARIUM_PLANT_REFERENCE_URLS.leafNutrients,
       findTerms:['pinholes']},
      ...(isPlantGrazerVersusNutrition(request.query)
        ? [{url:AQUARIUM_PLANT_REFERENCE_URLS.grazerContext,
            findTerms:['eat plants']}] : []),
    ] : [];
  let normalizedSearchQuery: string | null = null;
  let directAcademicCandidates: Array<{ url: string; findTerms: string[] }> = [];
  // Local Ollama is a text model, not a provider-hosted web search API.
  // Keep real Tavily/academic discovery and do not ask it to invent URLs.
  const localOllamaDiscovery = (() => {
    try { return ['127.0.0.1','localhost'].includes(new URL(config.baseUrl).hostname)
      && config.model.toLowerCase().startsWith('qwen3.5:'); }
    catch { return false; }
  })();

  try {
    normalizedSearchQuery = await normalizeAquariumQaExternalSearchQuery(
      request,
      config,
      fetchImpl,
    );
    // Local low-risk questions: use the existing real search first. A
    // trusted candidate still needs original-page fetch and evidence checks.
    // Do not wait for a second discovery service merely to fill spare slots.
    const localPrimaryFirst = request.risk === 'low' && localOllamaDiscovery;
    const tavilyTask = discoverTavilyKeylessCandidates(request, normalizedSearchQuery, config, fetchImpl);
    const [tavilyResult, academicResult] = localPrimaryFirst
      ? await (async () => {
          const [primary] = await Promise.allSettled([tavilyTask]);
          const hasTrustedCandidate = primary.status === 'fulfilled'
            && primary.value.candidates.some(candidate => tierSatisfies(request.requiredTier,candidate.url));
          const [academic] = await Promise.allSettled([hasTrustedCandidate
            ? Promise.resolve([])
            : discoverEuropePmcCandidates([normalizedSearchQuery!],config,fetchImpl)]);
          return [primary,academic] as const;
        })()
      : await Promise.allSettled([tavilyTask,discoverEuropePmcCandidates([normalizedSearchQuery],config,fetchImpl)]);

    if (tavilyResult.status === 'fulfilled') {
      modelCandidates = [...tavilyResult.value.candidates];
      searchModel = tavilyResult.value.model;
    }
    if (academicResult.status === 'fulfilled') {
      directAcademicCandidates = [...academicResult.value];
      if (!searchModel && directAcademicCandidates.length > 0) searchModel = 'europe-pmc';
    }
  } catch (error) {
    // The same MaaS host has already reset both connection attempts before
    // HTTP; a second search-model phase at that host cannot recover this
    // request. Continue to the existing useful uncited answer immediately.
    if (isQuotaExhausted(error) || (error instanceof Error
      && error.message === 'aquarium_qa_maas_connection_reset_before_http')) throw error;
    normalizedSearchQuery = null;
  }

  // Europe PMC is a secondary candidate lane, not proof that primary discovery succeeded.
  // Keep it for the final merge below; do not let an unrelated paper suppress
  // Responses/legacy search fallback after the primary search provider fails.
  if (!localOllamaDiscovery && shouldAquaTryBroadModelSourceSearch(
    modelCandidates.length,curatedPlantCandidates.length,
    directAcademicCandidates.length,config.preferAcademicFastPath===true)) {
    // Proven on the current free-tier Alibaba MaaS model pair: two /responses
    // calls each timed out at 20 s on an actual keeper question before the
    // existing legacy web-search API was used successfully. Skip ONLY this
    // exact provider/model combination; preserve /responses for others.
    const skipUnresponsiveResponsesRoute = (() => {
      let host='';
      try { host=new URL(config.baseUrl).hostname.toLowerCase(); } catch {}
      const models=modelPool(config);
      return /(?:^|\.)maas\.aliyuncs\.com$/.test(host)
        && models.length>=1
        && models.every(model=>['deepseek-v4.1-flash-1017','deepseek-v4-pro-0813'].includes(model));
    })();
    try {
      if(skipUnresponsiveResponsesRoute) {
        throw new Error('aquarium_qa_known_unresponsive_responses_model_route');
      }
      const responsesSearch = await discoverResponsesWebSearchSources(request, config, fetchImpl);
      modelCandidates = [...responsesSearch.candidates];
      searchModel = responsesSearch.model;
    } catch (error) {
      if (isQuotaExhausted(error)) throw error;
      // Compatibility fallback for search-provider failure. URLs emitted here
      // remain discovery-only and cannot become evidence until Aqua's trust
      // filter, server fetch and verbatim evidence validation all pass.
      const legacy = await postModelJson(
      searchOutputSchema,
      config,
      fetchImpl,
      {
        stream: false,
        temperature: 0,
        max_tokens: 900,
        enable_thinking: false,
        enable_search: true,
        search_options: {
          forced_search: true,
          search_strategy: config.searchStrategy,
        },
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content: 'You are AquaGuide source discovery. Web search is mandatory. Return strict JSON candidate URLs, passage-location findTerms, and optional scholarly metadata queries only.',
          },
          {
            role: 'user',
            content: discoveryPrompt(request),
          },
        ],
      },
      config.searchTimeoutMs,
    );
      searchModel = legacy.model;
      academicQueries = legacy.data.academicQueries ?? [];
      for (const candidate of legacy.data.candidates) {
        const normalized = canonicalUrl(candidate.url);
        if (!normalized || modelCandidates.some(existing => existing.url === normalized)) continue;
        modelCandidates.push({
          url: normalized,
          findTerms: [...new Set((candidate.findTerms ?? []).map(term => term.trim()).filter(Boolean))].slice(0, 8),
        });
      }
    }
  }

  const academicCandidates = await discoverEuropePmcCandidates(
    academicQueries,
    config,
    fetchImpl,
  );
  const candidates: Array<{ url: string; findTerms: string[] }> = [];
  // Real search sources are primary. Europe PMC is a bounded fallback that
  // only fills remaining slots and cannot starve primary sources.
  for (const candidate of [
    ...curatedPlantCandidates,
    ...modelCandidates,
    ...directAcademicCandidates,
    ...academicCandidates,
  ]) {
    if (candidates.some(existing => existing.url === candidate.url)) continue;
    candidates.push(candidate);
    if (candidates.length >= config.maxSearchCandidates) break;
  }
  return {
    candidates,
    urls: candidates.map(candidate => candidate.url),
    model: searchModel,
  };
};

const decodeEntities = (value: string) => value
  .replace(/&nbsp;/gi, ' ')
  .replace(/&amp;/gi, '&')
  .replace(/&quot;/gi, '"')
  .replace(/&#39;/gi, "'")
  .replace(/&lt;/gi, '<')
  .replace(/&gt;/gi, '>');

const htmlToText = (html: string) => decodeEntities(
  html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<!--([\s\S]*?)-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim(),
);

const htmlTitle = (html: string) => {
  const match = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return decodeEntities((match?.[1] || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
};

const ncbiMachineReadableHydrationUrl = (sourceUrl: string) => {
  const source = new URL(sourceUrl);
  const host = source.hostname.toLowerCase();
  const pubmed = host === 'pubmed.ncbi.nlm.nih.gov'
    ? source.pathname.match(/^\/(\d+)\/?$/)
    : null;
  if (pubmed?.[1]) {
    return 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&id='
      + encodeURIComponent(pubmed[1])
      + '&rettype=abstract&retmode=text';
  }
  const pmc = host === 'pmc.ncbi.nlm.nih.gov'
    ? source.pathname.match(/^\/articles\/(PMC\d+)\/?$/i)
    : null;
  if (pmc?.[1]) {
    return 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pmc&id='
      + encodeURIComponent(pmc[1].toUpperCase())
      + '&retmode=xml';
  }
  return null;
};

const hydrateNcbiText = async (
  sourceUrl: string,
  config: AquariumQaNetworkProviderConfig,
  fetchImpl: FetchLike,
) => {
  const hydrationUrl = ncbiMachineReadableHydrationUrl(sourceUrl);
  if (!hydrationUrl) return null;
  try {
    const response = await fetchWithRetry(
      fetchImpl,
      hydrationUrl,
      {
        method: 'GET',
        redirect: 'error',
        headers: {
          accept: 'text/plain,application/xml,text/xml;q=0.9',
          'user-agent': 'AquaGuide-QAResearch/1.0',
        },
      },
      Math.min(config.fetchTimeoutMs, 15_000),
    );
    if (!response.ok) return null;
    const raw = (await response.text()).slice(0, 300_000);
    if (!raw.trim()) return null;
    const contentType = (response.headers.get('content-type') || '').toLowerCase();
    const text = contentType.includes('xml')
      ? htmlToText(raw)
      : raw.replace(/\s+/g, ' ').trim();
    return text.length >= 100 ? text : null;
  } catch {
    return null;
  }
};

const hasFindTerm = (text: string, findTerms: readonly string[]) => {
  if (findTerms.length === 0) return true;
  const lower = text.toLowerCase();
  return findTerms.some(term => {
    const normalized = term.trim().toLowerCase();
    return normalized.length >= 2 && lower.includes(normalized);
  });
};

const queryFocusedExcerpt = (
 text:string,findTerms:readonly string[],maxChars:number,
)=>queryFocusedContextWindows(text,findTerms,maxChars)
 .map(window=>window.text).join(' … ').slice(0,maxChars);

/**
 * Preserve several contiguous parent-context windows from a verified full
 * text source. These windows are context for retrieval/review, not new claims.
 * Every window is a literal slice of the same normalized full-text body.
 */
export function queryFocusedContextWindows(
 text:string,findTerms:readonly string[],maxChars:number,
):AquariumExternalSourceContext['windows']{
 const windowLimit=Math.max(1,Math.min(3,Math.floor(maxChars/900)));
 const windowSize=Math.max(600,Math.min(1800,
  Math.floor((maxChars-(windowLimit-1)*3)/windowLimit)-320));
 if(text.length<=windowSize){
  return[{text,start:0,end:text.length,
   textSha256:createHash('sha256').update(text).digest('hex')}];
 }
 const lower=text.toLowerCase();
 const terms=[...new Set(findTerms.map(term=>term.trim().toLowerCase())
  .filter(term=>term.length>=2))].sort((a,b)=>b.length-a.length);
 // Specific multiword concepts outrank broad single-word matches such as
 // "night", "fish" or "water", which otherwise pull windows to unrelated
 // early paragraphs and can separate the returned quote from its context.
 const phraseTerms=terms.filter(term=>term.split(/\s+/u).length>=2||term.length>=12);
 const prioritizedTerms=phraseTerms.length?phraseTerms:terms;
 const centers:number[]=[];
 for(const term of prioritizedTerms){
  let from=0;
  for(let count=0;count<2;count++){
   const at=lower.indexOf(term,from);if(at<0)break;
   const center=at+Math.floor(term.length/2);
   if(centers.every(existing=>Math.abs(existing-center)>=240))centers.push(center);
   from=at+term.length;
   if(centers.length>=windowLimit)break;
  }
  if(centers.length>=windowLimit)break;
 }
 const orderedCenters=centers.sort((a,b)=>a-b);
 const windows=orderedCenters.length?orderedCenters.map(center=>{
  let start=Math.max(0,center-Math.floor(windowSize/2));
  let end=Math.min(text.length,start+windowSize);
  if(end-start<windowSize)start=Math.max(0,end-windowSize);
  const left=Math.max(...['.','!','?','。','！','？']
   .map(mark=>text.lastIndexOf(mark,start)));
  if(left>=0&&start-left<=160)start=left+1;
  const rightCandidates=['.','!','?','。','！','？']
   .map(mark=>text.indexOf(mark,end)).filter(at=>at>=0);
  const right=rightCandidates.length?Math.min(...rightCandidates):-1;
  if(right>=0&&right-end<=160)end=right+1;
  return{text:text.slice(start,end),start,end};
 }):[{text:text.slice(0,Math.min(text.length,windowSize)),start:0,
   end:Math.min(text.length,windowSize)}];
 return windows.filter(w=>w.text.length>=200).map(w=>({...w,
  textSha256:createHash('sha256').update(w.text).digest('hex')}));
}

// Only trust publication dates parsed from the server-fetched original HTML.
// A crawl timestamp and model-supplied date are NOT publication dates.
export const extractAquariumQaHtmlPublicationDate = (html: string): string | undefined => {
  for (const tag of html.match(/<meta\b[^>]*>/gi) || []) {
    const attrs = new Map<string, string>();
    for (const match of tag.matchAll(/([\w:-]+)\s*=\s*(["'])(.*?)\2/g)) {
      attrs.set(match[1]!.toLowerCase(), match[3]!);
    }
    const key = (attrs.get('property') || attrs.get('name') || '').toLowerCase();
    if (!['article:published_time', 'citation_publication_date', 'dc.date.issued'].includes(key)) continue;
    const rawDate = attrs.get('content') || '';
    const match = rawDate.match(/^(20\d{2})-(\d{2})-(\d{2})(?:T|$)/);
    if (!match) continue;
    const date = `${match[1]}-${match[2]}-${match[3]}`;
    const timestamp = Date.parse(date + 'T00:00:00Z');
    if (Number.isFinite(timestamp) && timestamp <= Date.now() && new Date(timestamp).toISOString().slice(0,10) === date) return date;
  }
  return undefined;
};

/** Explicit clinical pilot: admit only official NCBI JATS XML for the
 * matching PMC article, with CC BY permission and a SHA of RAW XML bytes.
 * The XML hash is NOT a fingerprint of the HTML landing page.
 */
type ClinicalPmcXmlProof =
 | {ok:true;text:string;sha256:string;representationUrl:string;
    httpStatus:number;elapsedMs:number}
 | {ok:false;reasonCode:string;network:boolean;
    httpStatus:number|null;elapsedMs:number};
const fetchClinicalPmcFulltextXml=async(
 originalUrl:string,
 config:AquariumQaNetworkProviderConfig,
 fetchImpl:FetchLike,
):Promise<ClinicalPmcXmlProof>=>{
 const at=Date.now();
 const failed=(reasonCode:string,network=false,httpStatus:number|null=null):ClinicalPmcXmlProof=>
  ({ok:false,reasonCode,network,httpStatus,elapsedMs:Date.now()-at});
 const original=new URL(originalUrl);
 const id=original.hostname==='pmc.ncbi.nlm.nih.gov'
  ?original.pathname.match(/^\/articles\/(PMC(\d+))\/?$/iu):null;
 if(!id)return failed('pmc_original_url_identity_invalid');
 const representationUrl=ncbiMachineReadableHydrationUrl(originalUrl);
 if(!representationUrl)return failed('pmc_machine_readable_endpoint_not_available');
 try{
  const response=await fetchWithRetry(fetchImpl,representationUrl,{
   method:'GET',redirect:'error',headers:{
    accept:'application/xml,text/xml;q=0.9',
    'user-agent':'AquaGuide-QAResearch/1.0',
   },
  },Math.min(config.fetchTimeoutMs,10000),1);
  if(!response.ok)return failed('pmc_machine_readable_http_error',false,response.status);
  if(!/(?:text|application)\/xml/iu.test(response.headers.get('content-type')||''))
   return failed('pmc_machine_readable_not_xml',false,response.status);
  const raw=await response.text();
  if(raw.length<200||raw.length>2_000_000
   ||!/<(?:pmc-articleset|article)\b/iu.test(raw))
   return failed('pmc_machine_readable_xml_invalid',false,response.status);
  // The real efetch article-id uses pub-id-type="pmcid", not "pmc".
  const articleIds=[...raw.matchAll(/<article-id\b[^>]*pub-id-type=["']pmcid["'][^>]*>\s*PMC(\d+)(?:\.\d+)?\s*<\/article-id>/giu)]
   .map(match=>match[1]);
  if(!articleIds.includes(id[2]))
   return failed('pmc_machine_readable_article_id_mismatch',false,response.status);
  const license=raw.match(/<license\b[^>]*>[\s\S]{0,4000}?<\/license>/iu)?.[0]||'';
  if(!/(?:creativecommons\.org\/licenses\/by\/4\.0|creative\s+commons\s+attribution\s+4\.0|cc\s+by\s+4\.0)/iu.test(license)
   ||/(?:creativecommons\.org\/licenses\/by-nc|non-?commercial)/iu.test(license))
   return failed('pmc_machine_readable_ccby_license_not_verified',false,response.status);
  const text=htmlToText(raw);
  if(text.length<200)return failed('pmc_machine_readable_text_empty',false,response.status);
  return{ok:true,text,sha256:createHash('sha256').update(raw).digest('hex'),
   representationUrl,httpStatus:response.status,elapsedMs:Date.now()-at};
 }catch(error){
  return failed('pmc_machine_readable_'+classifyAquariumQaSourceNetworkFailure(error),true);
 }
};


/** G3-only official Europe PMC full-text original, never a search snippet.
 * Validates PMC article identity, JATS body, explicit CC BY 4.0 licence,
 * and SHA of the raw XML representation; reviewer remains independent.
 */
export const fetchAquaG3EuropePmcVerifiedOriginal=async(
 originalUrl:string,fetchImpl:FetchLike=fetch,timeoutMs=10500,
):Promise<ClinicalPmcXmlProof>=>{
 const at=Date.now();
 const fail=(reasonCode:string,network=false,httpStatus:number|null=null)
  :ClinicalPmcXmlProof=>({ok:false,reasonCode,network,httpStatus,elapsedMs:Date.now()-at});
 let pmcid:string|null=null;
 try{
  const u=new URL(originalUrl);
  if(u.hostname==='pmc.ncbi.nlm.nih.gov')
   pmcid=u.pathname.match(/^\/articles\/(PMC\d+)\/?$/iu)?.[1]?.toUpperCase()??null;
 }catch{return fail('europe_pmc_original_url_invalid');}
 if(!pmcid)return fail('europe_pmc_original_identity_invalid');
 const representationUrl='https://www.ebi.ac.uk/europepmc/webservices/rest/'+pmcid+'/fullTextXML';
 try{
  const response=await fetchImpl(representationUrl,{
   method:'GET',redirect:'error',
   headers:{accept:'application/xml,text/xml;q=0.9','user-agent':'AquaGuide-QAResearch/1.0'},
   signal:AbortSignal.timeout(Math.max(1000,Math.min(12000,timeoutMs)))
  });
   // HTTP 203 can be an intermediate gateway representation. Only 200 is
   // a successful original XML response, even if response.ok is true.
   if(response.status!==200)return fail('europe_pmc_original_http_'+response.status,false,response.status);
  if(!/(?:text|application)\/xml/iu.test(response.headers.get('content-type')??''))
   return fail('europe_pmc_original_not_xml',false,response.status);
  const raw=await response.text();
  if(raw.length<500||raw.length>2_000_000||!/<article\b/iu.test(raw)
    ||!/<body\b/iu.test(raw))
   return fail('europe_pmc_original_xml_invalid',false,response.status);
  const ids=[...raw.matchAll(/<article-id\b[^>]*pub-id-type=["']pmcid["'][^>]*>\s*(PMC\d+)(?:\.\d+)?\s*<\/article-id>/giu)]
   .map(x=>x[1]?.toUpperCase());
   if(ids.length!==1||ids[0]!==pmcid)
    return fail('europe_pmc_original_article_id_mismatch',false,response.status);
  const license=raw.match(/<license\b[^>]*>[\s\S]{0,4000}?<\/license>/iu)?.[0]??'';
  if(!/(?:creativecommons\.org\/licenses\/by\/4\.0|creative\s+commons\s+attribution\s+4\.0|cc\s+by\s+4\.0)/iu.test(license)
   ||/(?:creativecommons\.org\/licenses\/by-nc|non-?commercial)/iu.test(license))
   return fail('europe_pmc_original_license_not_ccby4',false,response.status);
  const text=htmlToText(raw);
  if(text.length<200)return fail('europe_pmc_original_text_empty',false,response.status);
  return{ok:true,text,sha256:createHash('sha256').update(raw).digest('hex'),
   representationUrl,httpStatus:response.status,elapsedMs:Date.now()-at};
 }catch(e){return fail('europe_pmc_original_'+classifyAquariumQaSourceNetworkFailure(e),true);}
};

/** Read-only original fetch helper. Never grants scientific or action authority. */
// Local, text-layer-only PDF retrieval. Original HTTPS URL/tier/HTTP checks
// precede this reader. No OCR, embedded actions, password bypass or metadata
// date inference. Keep a single relevant page so quotes do not bridge pages.
const readBoundedOriginalPdf = async (response:Response,findTerms:readonly string[]) => {
  const maxBytes=5*1024*1024;
  const declared=Number(response.headers.get('content-length')??0);
  if(declared>maxBytes || !response.body) throw new Error('pdf_size_or_body_rejected');
  const reader=response.body.getReader();
  const chunks:Uint8Array[]=[];let total=0;
  try{
    while(true){
      const {done,value}=await reader.read();
      if(done)break;
      if(!value)continue;
      total+=value.byteLength;
      if(total>maxBytes)throw new Error('pdf_size_or_body_rejected');
      chunks.push(value);
    }
  }finally{await reader.cancel().catch(()=>{});reader.releaseLock();}
  const bytes=new Uint8Array(total);let offset=0;
  for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength;}
  if(total<5 || new TextDecoder().decode(bytes.slice(0,5))!=='%PDF-')
    throw new Error('pdf_signature_rejected');
  const {getDocument}=await import('pdfjs-dist/legacy/build/pdf.mjs');
  const loading=getDocument({data:bytes,disableFontFace:true,useSystemFonts:false});
  let timer:ReturnType<typeof setTimeout>|undefined;
  try{
    return await Promise.race([
      (async()=>{
        const pdf=await loading.promise;
        if(pdf.numPages<1||pdf.numPages>20)throw new Error('pdf_page_count_rejected');
        let best={text:'',score:-1,page:0};
        const terms=[...new Set(findTerms.map(t=>t.toLowerCase().trim()).filter(Boolean))];
        for(let i=1;i<=pdf.numPages;i++){
          const page=await pdf.getPage(i);
          const content=await page.getTextContent();
          const text=content.items.filter(item=>'str' in item).map(item=>'str' in item?item.str:'').join(' ').replace(/\s+/gu,' ').trim();
          if(text.length<200||text.length>100000)continue;
          const lower=text.toLowerCase(),score=terms.filter(t=>lower.includes(t)).length;
          if(score>best.score){best={text,score,page:i};}
        }
        if(best.text.length<200||(terms.length>0&&best.score===0))
          throw new Error('pdf_relevant_text_missing');
        return best;
      })(),
      new Promise<never>((_,reject)=>{timer=setTimeout(()=>reject(new Error('pdf_parse_timeout')),8000);}),
    ]);
  }finally{
    if(timer)clearTimeout(timer);
    await loading.destroy().catch(()=>{});
  }
};

// Choose a contiguous page span with maximum distinct query-term coverage.
// Do not concatenate disjoint PDF regions into something that looks verbatim.
const focusOriginalPdfPage=(text:string,findTerms:readonly string[],maxChars:number)=>{
  if(text.length<=maxChars)return text;
  const lower=text.toLowerCase();
  const terms=[...new Set(findTerms.map(t=>t.toLowerCase().trim()).filter(t=>t.length>=3))];
  const starts=new Set<number>([0,Math.max(0,text.length-maxChars)]);
  for(const term of terms){
    let from=0;
    for(let i=0;i<32;i++){
      const at=lower.indexOf(term,from);if(at<0)break;
      for(const shift of [0,Math.floor(maxChars/4),Math.floor(maxChars/2),Math.floor(3*maxChars/4)]){
        starts.add(Math.max(0,Math.min(text.length-maxChars,at-shift)));
      }
      from=at+term.length;
    }
  }
  let bestStart=0,bestScore=-1;
  for(const start of starts){
    const span=lower.slice(start,start+maxChars);
    const score=terms.filter(t=>span.includes(t)).reduce((sum,t)=>sum+Math.min(t.length,20),0);
    if(score>bestScore){bestStart=start;bestScore=score;}
  }
  return text.slice(bestStart,bestStart+maxChars);
};

export const fetchExternalDocument = async (
  initialUrl: string,
  requiredTier: AquariumExternalEvidenceTier,
  findTerms: readonly string[],
  config: AquariumQaNetworkProviderConfig,
  fetchImpl: FetchLike,
): Promise<{
  document: VerifiedExternalDocument | null;
  diagnostic: AquariumQaSourceFetchDiagnostic;
}> => {
  let current = canonicalUrl(initialUrl);
  if (!current || !tierSatisfies(requiredTier, current)) {
    return {
      document: null,
      diagnostic: {
        requestedUrl: initialUrl,
        finalUrl: current,
        status: 'invalid_or_untrusted_url',
        httpStatus: null,
        reason: 'candidate_url_rejected',
        usedNcbiHydration: false,
      },
    };
  }

  // Explicit local G3 only. Different original representation of the
  // SAME PMC article, not a trusted claim or an answer shortcut.
  if(config.exactOriginalAnchorRecoveryForG3===true
   &&new URL(current).hostname==='pmc.ncbi.nlm.nih.gov'){
   const xml=await fetchAquaG3EuropePmcVerifiedOriginal(
    current,fetchImpl,Math.min(11000,config.fetchTimeoutMs+1500));
   if(xml.ok){
    if(!hasFindTerm(xml.text,findTerms))return{document:null,diagnostic:{
     requestedUrl:initialUrl,finalUrl:current,status:'source_evidence_not_verified',
     httpStatus:xml.httpStatus,reason:'europe_pmc_original_find_terms_missing',
     usedNcbiHydration:false,elapsedMs:xml.elapsedMs
    }};
    return{document:Object.freeze({
     url:current,title:'Europe PMC verified full-text XML',publisher:'Europe PMC',
     text:queryFocusedExcerpt(xml.text,findTerms,config.maxSourceChars),
     sourceContext:{licenseId:'CC-BY-4.0' as const,sourceContentSha256:xml.sha256,
      sourceDocumentFormat:'europe_pmc_fulltext_xml' as const,
      sourceRepresentationUrl:xml.representationUrl,
      windows:queryFocusedContextWindows(xml.text,findTerms,config.maxSourceChars)}
    }),diagnostic:{
     requestedUrl:initialUrl,finalUrl:current,status:'verified',
     httpStatus:xml.httpStatus,
     reason:'europe_pmc_xml_id_license_raw_sha_verified',
     usedNcbiHydration:false,sourceContentSha256:xml.sha256,
     sourceDocumentFormat:'europe_pmc_fulltext_xml' as const,
     sourceRepresentationUrl:xml.representationUrl,elapsedMs:xml.elapsedMs
    }};
   }
   // Wrong identity, missing or restrictive licence, invalid XML and
   // non-200 content are hard refusals, NOT permission for HTML downgrade.
   if(xml.ok===false && !xml.network)return{document:null,diagnostic:{
    requestedUrl:initialUrl,finalUrl:current,status:'source_evidence_not_verified',
    httpStatus:xml.httpStatus,reason:xml.ok===false?xml.reasonCode:'unknown',usedNcbiHydration:false,
    elapsedMs:xml.elapsedMs
   }};
   // On transient network failure, legacy exact-URL HTML fetch remains
   // guarded and independently verified inside the overall G3 deadline.
  }

  if(config.searchStrategy==='clinical_index'
    &&new URL(current).hostname==='pmc.ncbi.nlm.nih.gov'){
    const rawXml=await fetchClinicalPmcFulltextXml(current,config,fetchImpl);
    if(rawXml.ok&&hasFindTerm(rawXml.text,findTerms)){
      return{
        document:Object.freeze({
          url:current,title:'NCBI PMC full-text article',publisher:'NCBI PMC',
          text:queryFocusedExcerpt(rawXml.text,findTerms,config.maxSourceChars),
          sourceContext:{licenseId:'CC-BY-4.0' as const,sourceContentSha256:rawXml.sha256,
           sourceDocumentFormat:'ncbi_pmc_fulltext_xml' as const,
           sourceRepresentationUrl:rawXml.representationUrl,
           windows:queryFocusedContextWindows(rawXml.text,findTerms,config.maxSourceChars)},
        }),
        diagnostic:{
          requestedUrl:initialUrl,finalUrl:current,status:'verified',
          httpStatus:rawXml.httpStatus,
          reason:'ncbi_original_machine_readable_xml_identity_and_license_checked',
          usedNcbiHydration:true,
          sourceContentSha256:rawXml.sha256,
          sourceDocumentFormat:'ncbi_pmc_fulltext_xml' as const,
          sourceRepresentationUrl:rawXml.representationUrl,
          elapsedMs:rawXml.elapsedMs,
        },
      };
    }
    // The legacy generic PMC hydration does not validate article identity
    // or usage rights, so it must not be used as a fallback in this pilot.
    return{
      document:null,
      diagnostic:{
        requestedUrl:initialUrl,finalUrl:current,
        status:rawXml.ok?'source_evidence_not_verified'
          :(!rawXml.ok&&(rawXml as any).network)?'network_error':'source_evidence_not_verified',
        httpStatus:rawXml.ok?rawXml.httpStatus:rawXml.httpStatus,
        reason:rawXml.ok?'pmc_original_find_terms_missing':(!rawXml.ok&&(rawXml as any).reasonCode)||'unknown',
        usedNcbiHydration:false,
        elapsedMs:rawXml.elapsedMs,
      },
    };
  }


  // A publisher may reply 307 Location=<the same URL> indefinitely.
  // Detect canonical cycles immediately; no extra fetch or source authority.
  const visitedOriginalUrls=new Set<string>([current]);
  for (let redirectCount = 0; redirectCount <= 3; redirectCount += 1) {
    let response: Response;
    try {
      // P01 original has succeeded in ~1.7s but intermittently stalls
      // until the entire 6–7s deadline. Permit ONE fresh connection retry
      // within the SAME bounded timeout for this exact previously checked
      // plant article; do not multiply network latency or modify other
      // source publishers' fetch budgets.
      const plantTransientRetry=current===AQUARIUM_PLANT_REFERENCE_URLS.yellowHolesOriginal
        && config.fetchTimeoutMs>=4_000;
      response = await fetchWithRetry(
        fetchImpl,
        current,
        {
          method: 'GET',
          redirect: 'manual',
          headers: {
            accept: 'text/html,application/xhtml+xml,text/plain;q=0.9',
            'user-agent': 'AquaGuide-QAResearch/1.0',
          },
        },
        plantTransientRetry?Math.floor(config.fetchTimeoutMs/2):config.fetchTimeoutMs,
        plantTransientRetry?2:1, // One source URL; same overall budget, no global retry storm.
      );
    } catch (error) {
      const hydrated = await hydrateNcbiText(current, config, fetchImpl);
      if (hydrated) {
        const hostname = new URL(current).hostname;
        return {
          document: Object.freeze({
            url: current,
            title: hostname,
            publisher: hostname,
            text: queryFocusedExcerpt(hydrated, findTerms, config.maxSourceChars),
          }),
          diagnostic: {
            requestedUrl: initialUrl,
            finalUrl: current,
            status: 'verified',
            httpStatus: null,
            reason: 'ncbi_machine_readable_hydration_after_network_error',
            usedNcbiHydration: true,
          },
        };
      }
      return {
        document: null,
        diagnostic: {
          requestedUrl: initialUrl,
          finalUrl: current,
          status: 'network_error',
          httpStatus: null,
          reason: classifyAquariumQaSourceNetworkFailure(error),
          usedNcbiHydration: false,
        },
      };
    }

    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = response.headers.get('location');
      if (!location) {
        return {
          document: null,
          diagnostic: {
            requestedUrl: initialUrl,
            finalUrl: current,
            status: 'redirect_missing_location',
            httpStatus: response.status,
            reason: 'redirect_without_location',
            usedNcbiHydration: false,
          },
        };
      }
      const redirected = canonicalUrl(new URL(location, current).toString());
      if (!redirected || !tierSatisfies(requiredTier, redirected)) {
        return {
          document: null,
          diagnostic: {
            requestedUrl: initialUrl,
            finalUrl: current,
            status: 'unsafe_redirect',
            httpStatus: response.status,
            reason: 'redirect_target_rejected',
            usedNcbiHydration: false,
          },
        };
      }
      if(visitedOriginalUrls.has(redirected))return{
       document:null,diagnostic:{requestedUrl:initialUrl,finalUrl:current,
        status:'redirect_limit',httpStatus:response.status,
        reason:'redirect_cycle_detected',usedNcbiHydration:false}
      };
      visitedOriginalUrls.add(redirected);
      current = redirected;
      continue;
    }

    // 203 is not an original HTTP 200 publication even if response.ok.
    if (response.status !== 200) {
      return {
        document: null,
        diagnostic: {
          requestedUrl: initialUrl,
          finalUrl: current,
          status: 'http_error',
          httpStatus: response.status,
          reason: 'http_' + response.status,
          usedNcbiHydration: false,
        },
      };
    }
    const contentType = (response.headers.get('content-type') || '').toLowerCase();
    // Restrict initial PDF support to the local ordinary-knowledge path and
    // already-authoritative publishers. Do not change remote/high-risk policy.
    const localPdfEligible=requiredTier==='trusted'
      && resolveAquariumExternalSourceTrust(sourceForTrustCheck(current)).tier==='authoritative'
      && (()=>{try{return ['127.0.0.1','localhost'].includes(new URL(config.baseUrl).hostname)
        &&config.model.toLowerCase().startsWith('qwen3.5:');}catch{return false;}})();
    if(contentType.includes('application/pdf')&&localPdfEligible){
      try{
        const page=await readBoundedOriginalPdf(response,findTerms);
        const hostname=new URL(current).hostname;
        return {document:Object.freeze({
          url:current,title:hostname+' · PDF page '+page.page,publisher:hostname,
          text:focusOriginalPdfPage(page.text,findTerms,config.maxSourceChars),
        }),diagnostic:{requestedUrl:initialUrl,finalUrl:current,status:'verified',
          httpStatus:200,reason:'pdf_text_layer_verified_page_'+page.page,usedNcbiHydration:false}};
      }catch{
        return {document:null,diagnostic:{requestedUrl:initialUrl,finalUrl:current,
          status:'source_evidence_not_verified',httpStatus:200,
          reason:'pdf_text_layer_unavailable_or_outside_budget',usedNcbiHydration:false}};
      }
    }
    if (
      !contentType.includes('text/html')
      && !contentType.includes('application/xhtml+xml')
      && !contentType.includes('text/plain')
    ) {
      return {
        document: null,
        diagnostic: {
          requestedUrl: initialUrl,
          finalUrl: current,
          status: 'unsupported_content_type',
          httpStatus: response.status,
          reason: contentType || 'missing_content_type',
          usedNcbiHydration: false,
        },
      };
    }

    // Shopify article pages can carry >250K of navigation/JSON before the
    // actual paragraph. Only the two explicitly vetted plant-reference URLs
    // get a larger bounded HTML window; all other external sites retain
    // the original 250K cap. Quote and tier validation remain unchanged.
    const raw = (await response.text()).slice(
      0, (isExactAquariumPlantReference(current)
        || (isExactAquariumFilterContinuityReference(current)
          && current===AQUARIUM_FILTER_CONTINUITY_REFERENCES.outage))
        ? 600_000 : 250_000,
    );
    let fullText = contentType.includes('text/plain')
      ? raw.replace(/\s+/g, ' ').trim()
      : htmlToText(raw);
    let usedNcbiHydration = false;
    if (fullText.length < 200 || !hasFindTerm(fullText, findTerms)) {
      const hydrated = await hydrateNcbiText(current, config, fetchImpl);
      if (hydrated) {
        fullText = hydrated;
        usedNcbiHydration = true;
      }
    }
    if (fullText.length < 200) {
      return {
        document: null,
        diagnostic: {
          requestedUrl: initialUrl,
          finalUrl: current,
          status: 'content_too_short',
          httpStatus: response.status,
          reason: 'verified_text_below_minimum_length',
          usedNcbiHydration,
        },
      };
    }

    const finalUrl = canonicalUrl(current);
    if (!finalUrl || !tierSatisfies(requiredTier, finalUrl)) {
      return {
        document: null,
        diagnostic: {
          requestedUrl: initialUrl,
          finalUrl,
          status: 'invalid_or_untrusted_url',
          httpStatus: response.status,
          reason: 'final_source_not_trusted',
          usedNcbiHydration,
        },
      };
    }
    const hostname = new URL(finalUrl).hostname;
    return {
      document: Object.freeze({
        url: finalUrl,
        title: usedNcbiHydration || contentType.includes('text/plain')
          ? hostname
          : htmlTitle(raw) || hostname,
        publisher: hostname,
        text: queryFocusedExcerpt(fullText, findTerms, config.maxSourceChars),
        ...(!usedNcbiHydration && !contentType.includes('text/plain')
          ? { publishedAt: extractAquariumQaHtmlPublicationDate(raw) }
          : {}),
      }),
      diagnostic: {
        requestedUrl: initialUrl,
        finalUrl,
        status: 'verified',
        httpStatus: response.status,
        reason: usedNcbiHydration ? 'ncbi_machine_readable_hydration' : null,
        usedNcbiHydration,
      },
    };
  }

  return {
    document: null,
    diagnostic: {
      requestedUrl: initialUrl,
      finalUrl: current,
      status: 'redirect_limit',
      httpStatus: null,
      reason: 'redirect_limit_exceeded',
      usedNcbiHydration: false,
    },
  };
};

const normalizeExcerpt = (value: string) => value.replace(/\s+/g, ' ').trim();

const extractionPrompt = (
  request: AquariumExternalEvidenceRequest,
  documents: readonly VerifiedExternalDocument[],
) => [
  'Extract evidence for the aquarium question from the supplied server-fetched documents only.',
  'Question: ' + request.query,
  'Do not answer from memory. Do not use web search.',
  'For each useful document, return at most one strongest item.',
  'evidenceText MUST be an exact contiguous quote from that document after whitespace normalization.',
  'Use queryRelevance=direct only when the passage directly addresses the question.',
  'Use claimSupport=supports only when the quoted passage actually supports the claim.',
  'claimSupport is relative to the source-backed answer to the user’s question, not whether the source agrees with the action the user proposes.',
  'A source that answers "No" to "Can I turn off the filter?" and says the filter must remain on directly supports the negative answer; mark supports, not contradicts.',
  'Use contradicts only when the passage states the opposite of the extracted answer, not merely because it rejects the user’s proposed action.',  'If a passage is merely background, use context_only/partial. If it conflicts, use contradicts.',
  'Never invent a medication, dose, duration, diagnosis, threshold, or causal claim not present in the quoted passage.',
  'If no document directly supports the question, return {"items":[]}.',
  'JSON shape: {"items":[{"sourceUrl":"https://...","claim":"...","evidenceText":"verbatim quote","queryRelevance":"direct|partial|none","claimSupport":"supports|context_only|contradicts"}]}',
  '',
  ...documents.map((document, index) => [
    'DOCUMENT ' + (index + 1),
    'URL: ' + document.url,
    'TITLE: ' + document.title,
    'TEXT:',
    document.text,
  ].join('\n')),
].join('\n');

const classifyAquaVerbatimQuoteMismatch=(source:string,proposed:string):string=>{
 const clean=(s:string)=>s.normalize('NFKC').replace(/\s+/gu,' ').trim();
 const doc=clean(source),quote=clean(proposed);
 if(!quote)return 'empty_quote';
 if(doc.includes(quote))return 'whitespace_or_unicode_only';
 if(doc.toLocaleLowerCase('en').includes(quote.toLocaleLowerCase('en')))
  return 'letter_case_only';
 const simplify=(s:string)=>s.toLocaleLowerCase('en')
  .replace(/[\u2018\u2019]/gu,"'").replace(/[\u201c\u201d]/gu,'"')
  .replace(/[\u2013\u2014]/gu,'-').replace(/\s+/gu,' ');
 if(simplify(doc).includes(simplify(quote)))return 'typography_only';
 const head=quote.slice(0,Math.min(65,Math.floor(quote.length/2)));
 const tail=quote.slice(-Math.min(65,Math.floor(quote.length/2)));
 const lower=doc.toLocaleLowerCase('en');
 if(head.length>=20&&lower.includes(head.toLocaleLowerCase('en')))
  return 'prefix_present_but_body_changed';
 if(tail.length>=20&&lower.includes(tail.toLocaleLowerCase('en')))
  return 'suffix_present_but_body_changed';
  const words:string[]=Array.from(quote.matchAll(/[A-Za-z]{3,}/gu),m=>m[0]);
 const docWords=new Set(doc.toLocaleLowerCase('en').match(/[a-z]{3,}/gu)??[]);
 const overlap=words.length?words.filter(w=>docWords.has(w.toLowerCase())).length/words.length:0;
 return overlap>=0.7?'related_words_not_verbatim':'unmatched_or_rewritten';
};

/** Local G3 candidate navigation only. Recover an EXACT continuous sentence
 * from the fetched publisher TEXT, not a softened match to an LLM quote.
 * A long unique original anchor is mandatory; no stitched snippets, no
 * missing-source reconstruction. Review of relation/conditions is separate.
 */
export const recoverAquaG3LiteralOriginalFromAnchor=(
 sourceText:string,modelProposed:string,
):string|null=>{
 const source=normalizeExcerpt(sourceText);
 const proposed=normalizeExcerpt(modelProposed);
 if(proposed.length<96||source.length<100)return null;
 const anchor=proposed.slice(0,72).toLocaleLowerCase('en');
 if((anchor.match(/[a-z]/gu)?.length??0)<48)return null;
 const lower=source.toLocaleLowerCase('en');
 const at=lower.indexOf(anchor);
 if(at<0||lower.indexOf(anchor,at+1)>=0)return null;
 // An exact model prefix only LOCATES a literal source sentence. The
 // model-supplied continuation is discarded, never surfaced as evidence.
 const slice=source.slice(at,at+500);
 const sentenceEnd=[...slice.matchAll(/[.!?](?=\s|$)/gu)]
  .find(m=>(m.index??-1)>=72&&(m.index??500)<=430);
 if(!sentenceEnd)return null;
 const quote=slice.slice(0,(sentenceEnd.index??0)+1).trim();
 if(quote.length<80||quote.length>450
  ||quote.includes(' … ')||quote.includes('...'))return null;
 const sourceWords=new Set((quote.match(/[A-Za-z]{3,}/gu)??[])
  .map(w=>w.toLowerCase()));
  const proposedWords:string[]=Array.from(proposed.matchAll(/[A-Za-z]{3,}/gu),m=>m[0]);
 const wordOverlap=proposedWords.length?
  proposedWords.filter(w=>sourceWords.has(w.toLowerCase())).length
   /proposedWords.length:0;
 if(sourceWords.size<10||wordOverlap<0.7)return null;
 if(!source.includes(quote))return null;
 return quote;
};

const extractEvidenceItems = async (
  request: AquariumExternalEvidenceRequest,
  documents: readonly VerifiedExternalDocument[],
  config: AquariumQaNetworkProviderConfig,
  fetchImpl: FetchLike,
) => {
  if (documents.length === 0) return { items: [] as AquariumExternalEvidenceItem[], model: null as string | null,
    audit:{proposedCount:0,unknownSourceCount:0,quoteMismatchCount:0,acceptedCount:0} };

  const result = await postModelJson(
    extractionOutputSchema,
    config,
    fetchImpl,
    {
      stream: false,
      temperature: 0,
      max_tokens: 1800,
      enable_thinking: false,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: 'You are a strict evidence extractor. Use only supplied document text and preserve verbatim evidence.',
        },
        {
          role: 'user',
          content: extractionPrompt(request, documents),
        },
      ],
    },
    config.timeoutMs,
  );

  const documentByUrl = new Map(documents.map(document => [document.url, document] as const));
  const items: AquariumExternalEvidenceItem[] = [];
  let unknownSourceCount=0;
  let quoteMismatchCount=0;
  const mismatchClasses:Record<string,number>={};
  let originalAnchorRecovered=0;


  for (const item of result.data.items) {
    const normalizedUrl = canonicalUrl(item.sourceUrl);
    if (!normalizedUrl) { unknownSourceCount++; continue; }
    const document = documentByUrl.get(normalizedUrl);
    if (!document) { unknownSourceCount++; continue; }

    const normalizedDocument = normalizeExcerpt(document.text);
    const normalizedEvidence = normalizeExcerpt(item.evidenceText);
    let originalQuote:string|null=normalizedDocument.includes(normalizedEvidence)
      &&normalizedEvidence?normalizedEvidence:null;
    if(!originalQuote){
      quoteMismatchCount++;
      const category=classifyAquaVerbatimQuoteMismatch(
       normalizedDocument,normalizedEvidence);
      mismatchClasses[category]=(mismatchClasses[category]??0)+1;
      if(config.exactOriginalAnchorRecoveryForG3===true
        &&item.queryRelevance==='direct'&&item.claimSupport==='supports'){
       originalQuote=recoverAquaG3LiteralOriginalFromAnchor(
        normalizedDocument,normalizedEvidence);
       if(originalQuote)originalAnchorRecovered++;
      }
      if(!originalQuote)continue;
    }

    // One verified verbatim passage is the only text allowed to act as an
    // external claim for *all* fetched originals. The extractor's free-form
    // paraphrase is unverified: it has repeatedly added fish/device-specific
    // actions to correct quotes across multiple unrelated topics. This
    // fail-closed boundary does not approve the passage as an individual
    // diagnosis or treatment; claimSupport/queryRelevance and downstream
    // action safeguards remain separate. Avoid keyword-by-keyword whitelists.
    const supportedClaim = originalQuote;

    const source: AquariumExternalSource = Object.freeze({
      id: 'external-source-' + createHash('sha256').update(document.url).digest('hex').slice(0, 18),
      title: document.title,
      publisher: document.publisher,
      url: document.url,
      ...(document.publishedAt
        ? { publishedAt: document.publishedAt, publicationDateEvidence: 'server_page_metadata' as const }
        : {}),
    });
    items.push(Object.freeze({
      id: 'external-evidence-' + createHash('sha256')
        .update(document.url + '|' + supportedClaim)
        .digest('hex')
        .slice(0, 18),
      source,
      claim: supportedClaim,
      evidenceText: supportedClaim,
      queryRelevance: item.queryRelevance,
      claimSupport: item.claimSupport,
      ...(document.sourceContext?.windows.some(w=>
       normalizeExcerpt(w.text).includes(originalQuote))
       ?{sourceContext:document.sourceContext}:{}),
    }));
  }
  return { items, model: result.model,
     audit:{proposedCount:result.data.items.length,unknownSourceCount,
       quoteMismatchCount,acceptedCount:items.length,
       quoteMismatchClasses:mismatchClasses,originalAnchorRecovered} };
};

export const retrieveBailianAquariumQaExternalEvidence = async (
  request: AquariumExternalEvidenceRequest,
  config: AquariumQaNetworkProviderConfig = buildAquariumQaNetworkProviderConfig(),
  fetchImpl: FetchLike = fetch,
): Promise<{
  items: readonly AquariumExternalEvidenceItem[];
  diagnostics: AquariumQaNetworkProviderDiagnostics;
}> => {
  // Do not erase a successfully fetched and verified source when a later
  // extraction-model request fails. Preserve provenance, not evidence:
  // no source can be cited until its quote passes the existing gates.
  let observedDiscovery: Awaited<ReturnType<typeof discoverAquariumQaExternalUrls>> | null = null;
  let observedTrustedCandidateCount=0;
  const observedDocuments:VerifiedExternalDocument[]=[];
  const observedSourceFetches:AquariumQaSourceFetchDiagnostic[]=[];
  try {
    const discovery = await discoverAquariumQaExternalUrls(request, config, fetchImpl);
    observedDiscovery=discovery;
    const trustedCandidates = discovery.candidates.filter(candidate => (
      tierSatisfies(request.requiredTier, candidate.url)
    ));

    observedTrustedCandidateCount=trustedCandidates.length;
    const documents=observedDocuments;
    const sourceFetches=observedSourceFetches;
    // Before: the first three verified pages were fetched one after another
    // (~9.5 s for a real NOAA fish-sleep response). Fetch at most three at
    // once, with the existing per-source timeout and trust gate unchanged.
    // Process Promise.all results in *discovery order* for stable citations.
    // A failed source is replenished only when fewer than the configured
    // maxFetchedSources produced usable distinct documents.
    let nextCandidate=0;
    // Two additional verified candidates beyond the source target are
    // sufficient fallback budget for unreliable pages. Previously six
    // candidate pages, each retried twice, led to 12 failed requests and
    // a 77-second no-evidence answer. Don't extend the search indefinitely.
    // For the exact, low-risk NOAA-first lane, one verified original
    // should finish the job. Fetch the PMC review only if NOAA fails.
    // Otherwise the default 3-source batch waits for a slow second page
    // even when the authoritative NOAA original is already available.
    // The local clinical pilot only needs one original with verified identity and license.
    const sourceTarget=(discovery.model==='verified-fish-sleep-source-navigation'
      ||discovery.model==='verified-plant-yellow-holes-original-navigation'
      ||discovery.model==='clinical-index-original-page-navigation')
      ? 1:config.maxFetchedSources;
    const sourceAttemptBudget=Math.min(trustedCandidates.length,config.maxFetchedSources+2);
    while (nextCandidate < sourceAttemptBudget && documents.length < sourceTarget) {
      const remaining=sourceTarget-documents.length;
      const batch=trustedCandidates.slice(nextCandidate,
        nextCandidate+Math.min(3,remaining,sourceAttemptBudget-nextCandidate));
      nextCandidate+=batch.length;
      const results=await Promise.all(batch.map(candidate=>fetchExternalDocument(
        candidate.url,
        request.requiredTier,
        candidate.findTerms,
        config,
        fetchImpl,
      )));
      for (const result of results) {
        sourceFetches.push(result.diagnostic);
        if (result.document && !documents.some(existing=>existing.url===result.document!.url)) {
          documents.push(result.document);
        }
      }
    }

    let extraction = await extractEvidenceItems(request, documents, config, fetchImpl);
    // A fetched page is not necessarily useful evidence. For low-risk local
    // research, spend the remaining ORIGINAL candidate budget once if the
    // first extraction was empty or background-only. Do not retry an already
    // fetched document, drop contradictory passages or relax any evidence gate.
    const localLowRisk = request.risk === 'low' && (() => {
      try { return ['127.0.0.1','localhost'].includes(new URL(config.baseUrl).hostname)
        && config.model.toLowerCase().startsWith('qwen3.5:'); } catch { return false; }
    })();
    if (localLowRisk && documents.length>0
      && !extraction.items.some(item=>item.queryRelevance==='direct'
        && (item.claimSupport==='supports'||item.claimSupport==='contradicts'))
      && nextCandidate<sourceAttemptBudget) {
      const remaining=trustedCandidates.slice(nextCandidate,Math.min(sourceAttemptBudget,nextCandidate+2));
      nextCandidate+=remaining.length;
      const extraResults=await Promise.all(remaining.map(candidate=>fetchExternalDocument(
        candidate.url,request.requiredTier,candidate.findTerms,config,fetchImpl,
      )));
      const extraDocuments:VerifiedExternalDocument[]=[];
      for(const result of extraResults){
        sourceFetches.push(result.diagnostic);
        if(result.document&&!documents.some(existing=>existing.url===result.document!.url)){
          documents.push(result.document);extraDocuments.push(result.document);
        }
      }
      if(extraDocuments.length){
        const supplemental=await extractEvidenceItems(request,extraDocuments,config,fetchImpl);
        const firstAudit=extraction.audit,secondAudit=supplemental.audit;
        const quoteMismatchClasses:Record<string,number>={};
        for(const audit of [firstAudit,secondAudit]) {
          for(const [key,value] of Object.entries(audit.quoteMismatchClasses??{}))
            quoteMismatchClasses[key]=(quoteMismatchClasses[key]??0)+Number(value);
        }
        const mergedItems=[...extraction.items,...supplemental.items].filter((item,index,all)=>
          all.findIndex(other=>other.id===item.id)===index);
        // Put directly relevant items first so a background passage cannot
        // occupy the final result cap and hide a later direct passage.
        mergedItems.sort((a,b)=>Number(b.queryRelevance==='direct')-Number(a.queryRelevance==='direct'));
        extraction={items:mergedItems,model:supplemental.model??extraction.model,
          audit:{proposedCount:firstAudit.proposedCount+secondAudit.proposedCount,
            unknownSourceCount:firstAudit.unknownSourceCount+secondAudit.unknownSourceCount,
            quoteMismatchCount:firstAudit.quoteMismatchCount+secondAudit.quoteMismatchCount,
            acceptedCount:mergedItems.length,quoteMismatchClasses,
            originalAnchorRecovered:(firstAudit.originalAnchorRecovered??0)+(secondAudit.originalAnchorRecovered??0)}};
      }
    }
    return {
      items: Object.freeze(extraction.items.slice(0, request.maxResults)),
      diagnostics: Object.freeze({
        status: 'completed',
        requiredTier: request.requiredTier,
        searchModel: discovery.model,
        extractionModel: extraction.model,
        discoveredCount: discovery.urls.length,
        trustedCandidateCount: trustedCandidates.length,
        fetchedSourceCount: documents.length,
        extractedItemCount: extraction.items.length,
        extractionAudit: extraction.audit,
        sourceFetches: Object.freeze(sourceFetches),
        errorCode: null,
      }),
    };
  } catch (error) {
    return {
      items: Object.freeze([]),
      diagnostics: Object.freeze({
        status: 'failed',
        requiredTier: request.requiredTier,
        searchModel: observedDiscovery?.model??null,
        extractionModel: null,
        discoveredCount: observedDiscovery?.urls.length??0,
        trustedCandidateCount: observedTrustedCandidateCount,
        fetchedSourceCount: observedDocuments.length,
        extractedItemCount: 0,
        sourceFetches: Object.freeze(observedSourceFetches),
        errorCode: error instanceof Error ? error.message : 'aquarium_qa_network_provider_failed',
      }),
    };
  }
};

export const createBailianAquariumQaExternalEvidenceProvider = (
  config: AquariumQaNetworkProviderConfig = buildAquariumQaNetworkProviderConfig(),
  fetchImpl: FetchLike = fetch,
  onDiagnostics?: (diagnostics: AquariumQaNetworkProviderDiagnostics) => void,
): AquariumExternalEvidenceProvider => async request => {
  const result = await retrieveBailianAquariumQaExternalEvidence(request, config, fetchImpl);
  onDiagnostics?.(result.diagnostics);
  if (result.diagnostics.status === 'failed') {
    throw new Error(result.diagnostics.errorCode || 'aquarium_qa_network_provider_failed');
  }
  return result.items;
};

export const runAquariumQaExternalEvidenceWithBailian = async (
  query: string,
  options: Readonly<{
    config?: AquariumQaNetworkProviderConfig;
    fetchImpl?: FetchLike;
    topK?: number;
    maxExternalResults?: number;
    /** Search even when lexical baseline found a topic hit but V2 rejected it as irrelevant. */
    forceExternalRetrieval?: boolean;
    onProgress?: (stage:'web_search'|'evidence_check') => void;
    onKnowledgeSummary?: (planned: {retrievalResults:readonly unknown[];answerMode:string|null}) => void;
  }> = {},
): Promise<AquariumQaNetworkRuntimeResult> => {
  let providerDiagnostics: AquariumQaNetworkProviderDiagnostics = Object.freeze({
    status: 'not_called',
    requiredTier: null,
    searchModel: null,
    extractionModel: null,
    discoveredCount: 0,
    trustedCandidateCount: 0,
    fetchedSourceCount: 0,
    extractedItemCount: 0,
    errorCode: null,
    sourceFetches: Object.freeze([]),
  });
  const provider = createBailianAquariumQaExternalEvidenceProvider(
    options.config ?? buildAquariumQaNetworkProviderConfig(),
    options.fetchImpl ?? fetch,
    diagnostics => {
      providerDiagnostics = diagnostics;
    },
  );
  const runtime = await runAquariumExternalEvidenceRuntime(
    query,
    provider,
    {
      topK: options.topK,
      maxExternalResults: options.maxExternalResults,
      forceExternalRetrieval: options.forceExternalRetrieval,
      onPlanned: planned => {
        options.onKnowledgeSummary?.(planned);
        if (planned.status === 'external_retrieval_required' && planned.externalRetrievalPolicy !== 'none') {
          options.onProgress?.('web_search');
        }
      },
      onEvidenceCheckStarted: () => options.onProgress?.('evidence_check'),
    },
  );
  return { runtime, providerDiagnostics };
};
