import {
  planAquariumQaAnswerMode,
  requiresAquariumFreshnessEvidence,
  resolveAquariumQaAnswerMode,
  type AquariumExternalEvidenceOutcome,
  type AquariumExternalEvidenceTier,
  type AquariumQaAnswerModeRuntimeDecision,
} from './answer-mode.runtime';
import { fishData } from '../../../data/fishData';
import { extractAquariumSpeciesIds } from './retrieval.baseline';
import {isExactAquariumPlantReference} from './aquarium-plant-reference-scope';
import {isExactWhiteWormGlassFaq} from './aquarium-white-worm-reference-scope';
import {isExactCorydorasAirGulpMedia} from './aquarium-cory-air-gulp-scope';
import {isExactCanisterNoiseReference} from './aquarium-canister-noise-scope';
import {isExactAquariumFilterContinuityReference} from './aquarium-filter-continuity-scope';

export type AquariumExternalResolvedSourceType =
  | 'government'
  | 'university'
  | 'veterinary_reference'
  | 'professional_association'
  | 'curated_husbandry'
  | 'untrusted';

export type AquariumExternalSource = Readonly<{
  id: string;
  title: string;
  publisher: string;
  url: string;
  publishedAt?: string;
  publicationDateEvidence?: 'server_page_metadata';
}>;

export type AquariumExternalSourceContext = Readonly<{
  licenseId:'CC-BY-4.0';
  sourceContentSha256:string;
  sourceDocumentFormat:'ncbi_pmc_fulltext_xml'|'europe_pmc_fulltext_xml';
  sourceRepresentationUrl:string;
  windows:readonly Readonly<{text:string;start:number;end:number;textSha256:string}>[];
}>;

export type AquariumExternalEvidenceItem = Readonly<{
  id: string;
  source: AquariumExternalSource;
  claim: string;
  evidenceText: string;
  queryRelevance: 'direct' | 'partial' | 'none';
  claimSupport: 'supports' | 'context_only' | 'contradicts';
  /** Licensed contiguous parent context; not itself a reviewed claim. */
  sourceContext?:AquariumExternalSourceContext;
}>;

export type AquariumExternalEvidenceRequest = Readonly<{
  query: string;
  risk: AquariumQaAnswerModeRuntimeDecision['risk'];
  requiredTier: AquariumExternalEvidenceTier;
  maxResults: number;
}>;

export type AquariumExternalEvidenceProvider = (
  request: AquariumExternalEvidenceRequest,
) => Promise<readonly AquariumExternalEvidenceItem[]>;

export type AquariumExternalSourceTrust = Readonly<{
  sourceType: AquariumExternalResolvedSourceType;
  tier: AquariumExternalEvidenceTier | 'untrusted';
}>;

export type AquariumExternalSourceTrustResolver = (
  source: AquariumExternalSource,
) => AquariumExternalSourceTrust;

export type AquariumNormalizedExternalEvidence = Readonly<{
  id: string;
  source: AquariumExternalSource;
  resolvedSourceType: AquariumExternalResolvedSourceType;
  sourceTier: AquariumExternalEvidenceTier | 'untrusted';
  claim: string;
  evidenceText: string;
  queryRelevance: AquariumExternalEvidenceItem['queryRelevance'];
  claimSupport: AquariumExternalEvidenceItem['claimSupport'];
  /** Licensed contiguous parent context; never changes source/claim authority. */
  sourceContext?:AquariumExternalSourceContext;
  sourceOrigin: 'external_ephemeral';
  reviewStatus: 'unknown';
  authorityUse: 'citation_only';
}>;

export type AquariumExternalEvidenceDiagnostics = Readonly<{
  providerStatus: 'not_called' | 'completed' | 'failed';
  requiredTier: AquariumExternalEvidenceTier | null;
  returnedCount: number;
  acceptedDirectSupportCount: number;
  authoritativeDirectSupportCount: number;
  trustedDirectSupportCount: number;
  policyQualifyingEvidenceCount: number;
  rejectedMalformedCount: number;
  rejectedUntrustedCount: number;
  contextOnlyCount: number;
  contradictoryCount: number;
}>;

export type AquariumExternalEvidenceRuntimeResult = Readonly<{
  planned: AquariumQaAnswerModeRuntimeDecision;
  resolved: AquariumQaAnswerModeRuntimeDecision;
  outcome: AquariumExternalEvidenceOutcome;
  candidates: readonly AquariumNormalizedExternalEvidence[];
  evidence: readonly AquariumNormalizedExternalEvidence[];
  diagnostics: AquariumExternalEvidenceDiagnostics;
}>;

const AUTHORITATIVE_EXACT_HOSTS = new Map<string, AquariumExternalResolvedSourceType>([
  ['www.fda.gov', 'government'],
  ['fda.gov', 'government'],
  ['www.fws.gov', 'government'],
  ['fws.gov', 'government'],
  ['www.merckvetmanual.com', 'veterinary_reference'],
  ['merckvetmanual.com', 'veterinary_reference'],
  ['edis.ifas.ufl.edu', 'university'],
]);

const TRUSTED_EXACT_HOSTS = new Map<string, AquariumExternalResolvedSourceType>([
  ['www.rspca.org.uk', 'professional_association'],
  ['rspca.org.uk', 'professional_association'],
  ['www.fishbase.se', 'curated_husbandry'],
  ['fishbase.se', 'curated_husbandry'],
  ['www.seriouslyfish.com', 'curated_husbandry'],
  ['seriouslyfish.com', 'curated_husbandry'],
]);

const getHostname = (value: string): string | null => {
  try {
    const url = new URL(value);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    return url.hostname.toLowerCase().replace(/\.$/, '');
  } catch {
    return null;
  }
};

const isGovernmentHostname = (hostname: string) => (
  hostname.endsWith('.gov')
  || /(?:^|\.)gov\.[a-z]{2,}(?:\.[a-z]{2,})?$/.test(hostname)
);

const isUniversityHostname = (hostname: string) => (
  hostname.endsWith('.edu')
  || /(?:^|\.)ac\.[a-z]{2,}$/.test(hostname)
);

/**
 * Conservative local trust resolver.
 *
 * Provider output cannot self-assign a trust tier. Hosts not covered by this
 * local policy are untrusted until Authority explicitly expands the resolver.
 */
export const resolveAquariumExternalSourceTrust: AquariumExternalSourceTrustResolver = (
  source,
) => {
  const hostname = getHostname(source.url);
  if (!hostname) return Object.freeze({ sourceType: 'untrusted', tier: 'untrusted' });

  const exactAuthoritative = AUTHORITATIVE_EXACT_HOSTS.get(hostname);
  if (exactAuthoritative) {
    return Object.freeze({ sourceType: exactAuthoritative, tier: 'authoritative' });
  }

  if (isGovernmentHostname(hostname)) {
    return Object.freeze({ sourceType: 'government', tier: 'authoritative' });
  }

  if (isUniversityHostname(hostname)) {
    return Object.freeze({ sourceType: 'university', tier: 'authoritative' });
  }

  // Two full-original, nonmedical planted-tank pages admitted by exact URL,
  // NOT the whole commercial publisher, its shop, forum or dose pages.
  // Source content remains ephemeral citation-only; professional action
  // review and high-risk authoritative eligibility are unchanged.
  if (isExactAquariumPlantReference(source.url)) {
    return Object.freeze({sourceType:'curated_husbandry',tier:'trusted'});
  }

  if (isExactWhiteWormGlassFaq(source.url)) {
    return Object.freeze({sourceType:'curated_husbandry',tier:'trusted'});
  }

  if(isExactCorydorasAirGulpMedia(source.url)) {
    return Object.freeze({sourceType:'curated_husbandry',tier:'trusted'});
  }

  if(isExactCanisterNoiseReference(source.url)) {
    return Object.freeze({sourceType:'curated_husbandry',tier:'trusted'});
  }

  if(isExactAquariumFilterContinuityReference(source.url)) {
    return Object.freeze({sourceType:'curated_husbandry',tier:'trusted'});
  }

  const exactTrusted = TRUSTED_EXACT_HOSTS.get(hostname);
  if (exactTrusted) {
    return Object.freeze({ sourceType: exactTrusted, tier: 'trusted' });
  }

  return Object.freeze({ sourceType: 'untrusted', tier: 'untrusted' });
};

const isHttpUrl = (value: string) => getHostname(value) !== null;
const hasRequiredText = (value: string) => value.trim().length > 0;

const normalizeSourceContext=(
 value:unknown,sourceUrl:string,evidenceText:string,
):AquariumExternalSourceContext|undefined=>{
 if(!value||typeof value!=='object'||Array.isArray(value))return undefined;
 const x=value as Record<string,unknown>;
 if(x.licenseId!=='CC-BY-4.0'
  ||!['ncbi_pmc_fulltext_xml','europe_pmc_fulltext_xml'].includes(String(x.sourceDocumentFormat))
  ||typeof x.sourceContentSha256!=='string'||!/^[a-f0-9]{64}$/iu.test(x.sourceContentSha256)
  ||typeof x.sourceRepresentationUrl!=='string'||!isHttpUrl(x.sourceRepresentationUrl)
  ||!Array.isArray(x.windows)||x.windows.length<1||x.windows.length>4)return undefined;
 const sourceHost=getHostname(sourceUrl),representationHost=getHostname(x.sourceRepresentationUrl);
 const expectedHost=x.sourceDocumentFormat==='europe_pmc_fulltext_xml'
  ?'www.ebi.ac.uk':'eutils.ncbi.nlm.nih.gov';
 if(sourceHost!=='pmc.ncbi.nlm.nih.gov'||representationHost!==expectedHost
  ||!x.sourceRepresentationUrl.startsWith('https://'))return undefined;
 const windows=x.windows as unknown[];
 if(windows.some(raw=>{
  if(!raw||typeof raw!=='object'||Array.isArray(raw))return true;
  const w=raw as Record<string,unknown>;
  return typeof w.text!=='string'||w.text.length<200||w.text.length>2400
   ||!Number.isSafeInteger(w.start)||!Number.isSafeInteger(w.end)
   ||(w.end as number)-(w.start as number)!==w.text.length
   ||typeof w.textSha256!=='string'||!/^[a-f0-9]{64}$/iu.test(w.textSha256);
 }))return undefined;
 const normalizedQuote=evidenceText.replace(/\s+/gu,' ').trim();
 if(!windows.some(raw=>String((raw as Record<string,unknown>).text)
  .replace(/\s+/gu,' ').includes(normalizedQuote)))return undefined;
 return Object.freeze({...x,windows:Object.freeze(windows.map(w=>Object.freeze({...w as object})))}) as AquariumExternalSourceContext;
};

const normalizeItem = (
  item: AquariumExternalEvidenceItem,
  trustResolver: AquariumExternalSourceTrustResolver,
): AquariumNormalizedExternalEvidence | null => {
  if (
    !hasRequiredText(item.id)
    || !hasRequiredText(item.source.id)
    || !hasRequiredText(item.source.title)
    || !hasRequiredText(item.source.publisher)
    || !isHttpUrl(item.source.url)
    || !hasRequiredText(item.claim)
    || !hasRequiredText(item.evidenceText)
  ) return null;

  const trust = trustResolver(item.source);
  const sourceContext=normalizeSourceContext(item.sourceContext,item.source.url,item.evidenceText);

  const normalized:AquariumNormalizedExternalEvidence={
    id: item.id,
    source: Object.freeze({ ...item.source }),
    resolvedSourceType: trust.sourceType,
    sourceTier: trust.tier,
    claim: item.claim.trim(),
    evidenceText: item.evidenceText.trim(),
    queryRelevance: item.queryRelevance,
    claimSupport: item.claimSupport,
    sourceOrigin: 'external_ephemeral',
    reviewStatus: 'unknown',
    authorityUse: 'citation_only',
  };
  // Keep full licensed context internal to the server retrieval path. It is
  // deliberately non-enumerable so ordinary API serialization/trace logging
  // continues to expose only the short attributed quote and source metadata.
  if(sourceContext)Object.defineProperty(normalized,'sourceContext',{
   value:sourceContext,enumerable:false,writable:false,configurable:false
  });
  return Object.freeze(normalized);
};

const policyToRequiredTier = (
  policy: AquariumQaAnswerModeRuntimeDecision['externalRetrievalPolicy'],
): AquariumExternalEvidenceTier | null => {
  if (policy === 'trusted') return 'trusted';
  if (policy === 'authoritative') return 'authoritative';
  return null;
};

const EMPTY_OUTCOME: AquariumExternalEvidenceOutcome = Object.freeze({
  status: 'not_attempted',
});

const notCalledDiagnostics = (): AquariumExternalEvidenceDiagnostics => Object.freeze({
  providerStatus: 'not_called',
  requiredTier: null,
  returnedCount: 0,
  acceptedDirectSupportCount: 0,
  authoritativeDirectSupportCount: 0,
  trustedDirectSupportCount: 0,
  policyQualifyingEvidenceCount: 0,
  rejectedMalformedCount: 0,
  rejectedUntrustedCount: 0,
  contextOnlyCount: 0,
  contradictoryCount: 0,
});

const hasUsablePagePublicationDate = (item: AquariumNormalizedExternalEvidence, query: string) => {
  if (item.source.publicationDateEvidence !== 'server_page_metadata') return false;
  const value = item.source.publishedAt || '';
  if (!/^20\d{2}-\d{2}-\d{2}$/.test(value)) return false;
  const millis = Date.parse(value + 'T00:00:00Z');
  if (!Number.isFinite(millis) || new Date(millis).toISOString().slice(0, 10) !== value || millis > Date.now()) return false;
  // A requested year is a minimum publication date, not proof that an
  // article is the newest available. Never manufacture missing dates.
  const year = query.match(/(20\d{2})年.{0,12}(?:最新|近期|最近|研究|指南|标准)/u)?.[1];
  return !year || Number(value.slice(0, 4)) >= Number(year);
};

// Source trust and a model's 'direct' label do not prove species identity.
// For a named, identifiable artificial morph's reproduction question,
// a parent species' passage can be background but not direct morph evidence.
// Require the distinguishing fish/morph identity in the actual quoted
// evidenceText, not only in a model-produced claim or a page title.
// This is a conservative identity *necessary condition*, not entailment.
const requiredBreedingMorphIdentity = (query: string) => {
  if (!/繁殖|产卵|下蛋|下卵|不生娃|没生娃|生不出|不生小鱼|鱼卵|鱼苗/u.test(query)) return null;
  const ids = extractAquariumSpeciesIds(query);
  if(ids.length !== 1) return null;
  const fish = fishData.find(item=>item.id===ids[0]);
  if (!fish || !/\bvar\./iu.test(fish.scientificName??'')) return null;
  return fish;
};

const evidenceNamesExactMorph = (
  evidenceText: string,
  morph: NonNullable<ReturnType<typeof requiredBreedingMorphIdentity>>,
) => {
  const quote = evidenceText.normalize('NFKC').toLowerCase();
  if (quote.includes(morph.name.normalize('NFKC').toLowerCase())) return true;
  const scientific = (morph.scientificName??'').normalize('NFKC').toLowerCase();
  // "Amatitlania nigrofasciata var." is an unspecified identity. Accept
  // a Latin name only when an actual *named* variant suffix is present.
  return /\bvar\.\s+\S/iu.test(scientific) && quote.includes(scientific);
};

// Narrow source-vs-user target gate. The exact Sera white-worm FAQ
// describes worm morphology / some oligochaetes as harmless, but does
// not directly say whether unidentified glass worms harm THIS tank's snails.
// We observed the identical original quote promoted as both direct and
// context_only in different live requests. The model's claim may mention
// snails even when the verbatim passage does not; the claim is not evidence.
// This is a necessary condition only, not a semantic entailment checker.
const whiteWormSnailSafetyWithoutQuote = (
 query:string,
 sourceUrl:string,
 evidenceText:string,
) => isExactWhiteWormGlassFaq(sourceUrl)
  && /(?:螺|snails?|gastropods?)/iu.test(query)
  && /(?:危险|危害|有害|伤害|影响|会死|受伤|风险|safe|harm|danger|risk)/iu.test(query)
  && !/(?:螺|snails?|gastropods?)/iu.test(evidenceText);

const evaluateProviderItems = (
  requiredTier: AquariumExternalEvidenceTier,
  items: readonly AquariumExternalEvidenceItem[],
  trustResolver: AquariumExternalSourceTrustResolver,
  query: string,
  freshnessQuery: string | null = null,
) => {
  const morph = requiredBreedingMorphIdentity(query);
  const candidates: AquariumNormalizedExternalEvidence[] = [];
  let rejectedMalformedCount = 0;
  let rejectedUntrustedCount = 0;
  let contextOnlyCount = 0;
  let contradictoryCount = 0;

  for (const item of items) {
    const normalized = normalizeItem(item, trustResolver);
    if (!normalized) {
      rejectedMalformedCount += 1;
      continue;
    }
    // The extracted claim may mention a cultivar even when the fetched
    // quotation discusses only the parent species. Treat it as context,
    // never as direct fact about the cultivar.
    const contextOnlyFromQuote = (morph && !evidenceNamesExactMorph(normalized.evidenceText,morph))
      || whiteWormSnailSafetyWithoutQuote(query,normalized.source.url,normalized.evidenceText);
    const eligible = contextOnlyFromQuote
      ? Object.freeze({ ...normalized,
        queryRelevance:'partial' as const,claimSupport:'context_only' as const })
      : normalized;
    candidates.push(eligible);
    if (eligible.sourceTier === 'untrusted') rejectedUntrustedCount += 1;
    if (eligible.claimSupport === 'context_only' || eligible.queryRelevance !== 'direct') {
      contextOnlyCount += 1;
    }
    if (eligible.claimSupport === 'contradicts') contradictoryCount += 1;
  }

  const directSupporting = candidates.filter(item => (
    item.queryRelevance === 'direct'
    && item.claimSupport === 'supports'
    && item.sourceTier !== 'untrusted'
  ));
  const authoritativeDirect = directSupporting.filter(item => item.sourceTier === 'authoritative');
  const trustedDirect = directSupporting.filter(item => (
    item.sourceTier === 'trusted' || item.sourceTier === 'authoritative'
  ));
  // A directly relevant contradiction from a trusted source cannot be
  // discarded just because another accepted source supports the question.
  // Keep the conflicting candidates for review, but do not synthesize a
  // definite answer from either side until the conflict is resolved.
  const hasCredibleDirectConflict = candidates.some(item => (
    item.queryRelevance === 'direct'
    && item.claimSupport === 'contradicts'
    && item.sourceTier !== 'untrusted'
  ));
  const trustedForTier = requiredTier === 'authoritative' ? authoritativeDirect : trustedDirect;
  const qualifyingEvidence = hasCredibleDirectConflict
    ? []
    : freshnessQuery
      ? trustedForTier.filter(item => hasUsablePagePublicationDate(item, freshnessQuery))
      : trustedForTier;

  let outcome: AquariumExternalEvidenceOutcome;
  if (hasCredibleDirectConflict) {
    outcome = Object.freeze({ status: 'insufficient' });
  } else if (freshnessQuery && qualifyingEvidence.length === 0) {
    outcome = Object.freeze({ status: 'insufficient' });
  } else if (requiredTier === 'authoritative' && authoritativeDirect.length > 0) {
    outcome = Object.freeze({ status: 'supported', tier: 'authoritative' });
  } else if (requiredTier === 'trusted' && trustedDirect.length > 0) {
    outcome = Object.freeze({
      status: 'supported',
      tier: authoritativeDirect.length > 0 ? 'authoritative' : 'trusted',
    });
  } else {
    const strongestTier: AquariumExternalEvidenceTier | undefined = authoritativeDirect.length > 0
      ? 'authoritative'
      : trustedDirect.length > 0
        ? 'trusted'
        : undefined;
    outcome = Object.freeze({
      status: 'insufficient',
      ...(strongestTier ? { tier: strongestTier } : {}),
    });
  }

  const diagnostics: AquariumExternalEvidenceDiagnostics = Object.freeze({
    providerStatus: 'completed',
    requiredTier,
    returnedCount: items.length,
    acceptedDirectSupportCount: directSupporting.length,
    authoritativeDirectSupportCount: authoritativeDirect.length,
    trustedDirectSupportCount: trustedDirect.length,
    policyQualifyingEvidenceCount: qualifyingEvidence.length,
    rejectedMalformedCount,
    rejectedUntrustedCount,
    contextOnlyCount,
    contradictoryCount,
  });

  return {
    outcome,
    candidates: Object.freeze(candidates),
    evidence: Object.freeze(qualifyingEvidence),
    diagnostics,
  };
};

/**
 * Provider-agnostic external evidence runtime.
 *
 * Providers may return candidate sources/evidence only. Aqua owns:
 * - source trust/tier resolution from locally governed source policy;
 * - direct-claim support qualification;
 * - trusted/authoritative policy satisfaction;
 * - final Answer Mode resolution.
 *
 * External items are always ephemeral, unknown-review, citation-only.
 */
export const runAquariumExternalEvidenceRuntime = async (
  query: string,
  provider: AquariumExternalEvidenceProvider,
  options: Readonly<{
    topK?: number;
    maxExternalResults?: number;
    trustResolver?: AquariumExternalSourceTrustResolver;
    onPlanned?: (planned: ReturnType<typeof planAquariumQaAnswerMode>) => void;
    onEvidenceCheckStarted?: () => void;
    /** V2 may search externally after its own relevance gate rejects local candidates. */
    forceExternalRetrieval?: boolean;
  }> = {},
): Promise<AquariumExternalEvidenceRuntimeResult> => {
  const basePlan = planAquariumQaAnswerMode(query, options.topK ?? 8);
  const mayForceExternal = options.forceExternalRetrieval === true
    && basePlan.domainDecision === 'aquarium'
    && basePlan.compatibilityVerdictAuthority !== 'deterministic_only'
    && !basePlan.requiresClarification;
  const forcedPolicy = basePlan.risk === 'high'
    ? 'authoritative' as const
    : basePlan.externalRetrievalPolicy === 'authoritative'
      ? 'authoritative' as const
      : 'trusted' as const;
  const planned = mayForceExternal ? Object.freeze({
    ...basePlan,
    canonicalHit: false,
    answerMode: basePlan.risk === 'high' ? 'safe_guidance' as const : null,
    answerModeCandidate: 'evidence_answer' as const,
    status: 'external_retrieval_required' as const,
    requiresClarification: false,
    externalRetrievalPolicy: forcedPolicy,
    shouldRecordKnowledgeGap: true,
  }) : basePlan;
  options.onPlanned?.(planned);
  const requiredTier = policyToRequiredTier(planned.externalRetrievalPolicy);

  if (
    planned.status !== 'external_retrieval_required'
    || !requiredTier
  ) {
    return {
      planned,
      resolved: planned,
      outcome: EMPTY_OUTCOME,
      candidates: Object.freeze([]),
      evidence: Object.freeze([]),
      diagnostics: notCalledDiagnostics(),
    };
  }

  const request: AquariumExternalEvidenceRequest = Object.freeze({
    query,
    risk: planned.risk,
    requiredTier,
    maxResults: Math.max(1, Math.min(options.maxExternalResults ?? 5, 10)),
  });

  let items: readonly AquariumExternalEvidenceItem[];
  try {
    items = await provider(request);
  } catch {
    const outcome: AquariumExternalEvidenceOutcome = Object.freeze({ status: 'failed' });
    return {
      planned,
      resolved: resolveAquariumQaAnswerMode(planned, outcome),
      outcome,
      evidence: Object.freeze([]),
      candidates: Object.freeze([]),
      diagnostics: Object.freeze({
        providerStatus: 'failed',
        requiredTier,
        returnedCount: 0,
        acceptedDirectSupportCount: 0,
        authoritativeDirectSupportCount: 0,
        trustedDirectSupportCount: 0,
        policyQualifyingEvidenceCount: 0,
        rejectedMalformedCount: 0,
        rejectedUntrustedCount: 0,
        contextOnlyCount: 0,
        contradictoryCount: 0,
      }),
    };
  }

  const boundedItems = Array.isArray(items)
    ? items.slice(0, request.maxResults)
    : [];
  // Signal actual validation start, not completion of a remote search.
  options.onEvidenceCheckStarted?.();
  const evaluated = evaluateProviderItems(
    requiredTier,
    boundedItems,
    options.trustResolver ?? resolveAquariumExternalSourceTrust,
    query,
    requiresAquariumFreshnessEvidence(query) && planned.compatibilityVerdictAuthority !== 'deterministic_only'
      ? query : null,
  );

  return {
    planned,
    resolved: resolveAquariumQaAnswerMode(planned, evaluated.outcome),
    outcome: evaluated.outcome,
    candidates: evaluated.candidates,
    evidence: evaluated.evidence,
    diagnostics: evaluated.diagnostics,
  };
};
