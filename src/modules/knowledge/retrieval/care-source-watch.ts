import { createHash } from 'node:crypto';
import { careTopicsData } from '../../../data/careTopicsData';
import { getCareActionEvidence } from '../../../data/careEvidence';
import { careGuideVersionManifest } from '../../../data/careGuideVersionManifest.generated';
import { resolveAquariumExternalSourceTrust } from './external-evidence.runtime';

// A source URL is evidence of where to CHECK, not proof that its text supports
// all linked actions. Current broad source bindings must not turn a changed
// common reference into 199 alleged treatment contradictions.
export type CareSourceWatchTarget = Readonly<{
  id: string;
  url: string;
  title: string;
  tier: 'authoritative' | 'trusted' | 'untrusted';
  guideIds: readonly string[];
  guideVersions: readonly string[];
  actionIds: readonly string[];
}>;

export type CareSourceCheck = Readonly<{
  sourceId: string;
  url: string;
  status: 'ok' | 'not_modified' | 'unavailable' | 'unsupported' | 'identity_mismatch';
  observedTitle?: string;
  /** Actual verified document URL after the single allowed UF/IFAS migration. */
  resolvedUrl?: string;
  httpStatus?: number;
  failureReason?: 'untrusted_source' | 'unsupported_pdf' | 'http_non_200' | 'non_html' | 'body_too_large'
    | 'missing_body' | 'missing_main_article' | 'empty_article' | 'network_failure' | 'timed_out'
    | 'unsafe_redirect' | 'non_pdf' | 'invalid_pdf' | 'pdf_parse_failure' | 'empty_pdf_text';
  contentSha256?: string;
  etag?: string;
  lastModified?: string;
}>;

export type CareSourceChangeStatus =
  | 'not_checked'
  | 'baseline_only'
  | 'unchanged'
  | 'possible_content_change'
  | 'fetch_failed'
  | 'unsupported'
  | 'source_url_mismatch'
  | 'source_identity_mismatch';

const sha = (value: string) => createHash('sha256').update(value, 'utf8').digest('hex');

export const buildCareSourceWatchlist = (): CareSourceWatchTarget[] => {
  const records = new Map<string, {
    id: string; url: string; title: string; tier: 'authoritative' | 'trusted' | 'untrusted';
    guideIds: Set<string>; guideVersions: Set<string>; actionIds: Set<string>;
  }>();
  for (const topic of careTopicsData) {
    const version = careGuideVersionManifest[topic.id as keyof typeof careGuideVersionManifest];
    if (!version) throw new Error('Care source watch: missing current Guide version ' + topic.id);
    for (const action of getCareActionEvidence(topic)) {
      for (const citation of action.citations) {
        const trust = resolveAquariumExternalSourceTrust({
          id: citation.id, title: citation.title, publisher: citation.publisher, url: citation.url,
        });
        // Keep untrusted candidates visible as source debt, but NEVER
        // fetch them without a separate source-trust review.
        const tier = trust.tier;
        const current = records.get(citation.id);
        if (current && current.url !== citation.url)
          throw new Error('Care source ID resolves to competing URLs: ' + citation.id);
        const row = current ?? {
          id: citation.id, url: citation.url, title: citation.title, tier,
          guideIds: new Set<string>(), guideVersions: new Set<string>(), actionIds: new Set<string>(),
        };
        row.guideIds.add(topic.id);
        row.guideVersions.add(topic.id + ':' + version.textSha256);
        row.actionIds.add(action.id);
        records.set(citation.id, row);
      }
    }
  }
  return [...records.values()].map(r => ({
    id: r.id, url: r.url, title: r.title, tier: r.tier,
    guideIds: [...r.guideIds].sort(), guideVersions: [...r.guideVersions].sort(),
    actionIds: [...r.actionIds].sort(),
  })).sort((a, b) => a.id.localeCompare(b.id));
};

export const compareCareSourceChecks = (
  previous: readonly CareSourceCheck[],
  current: readonly CareSourceCheck[],
  watchlist: readonly CareSourceWatchTarget[] = buildCareSourceWatchlist(),
) => {
  const old = new Map(previous.map(x => [x.sourceId, x]));
  const recent = new Map(current.map(x => [x.sourceId, x]));
  const changes = watchlist.map(source => {
    const prev = old.get(source.id);
    const now = recent.get(source.id);
    const status: CareSourceChangeStatus = !now
      ? 'not_checked'
      : now.url !== source.url || (prev && prev.url !== source.url)
        ? 'source_url_mismatch'
        : now.status === 'identity_mismatch'
          ? 'source_identity_mismatch'
          : now.status === 'unsupported'
            ? 'unsupported'
            : now.status === 'unavailable'
            ? 'fetch_failed'
            : !prev || prev.status !== 'ok' || !prev.contentSha256
              ? 'baseline_only'
              : now.status === 'not_modified'
                ? 'unchanged'
                : !now.contentSha256 || !/^[a-f0-9]{64}$/.test(now.contentSha256)
                  ? 'fetch_failed'
                  : now.contentSha256 === prev.contentSha256
                    ? 'unchanged'
                    : 'possible_content_change';
    return {
      sourceId: source.id, sourceUrl: source.url, status,
      previousContentSha256: prev?.contentSha256 ?? null,
      currentContentSha256: now?.contentSha256 ?? null,
      impactedGuideIds: source.guideIds,
      impactedActionIds: source.actionIds,
      currentGuideVersions: source.guideVersions,
      // Critical: a changed page, even if linked to 34 Guides, is NEVER an
      // evidence-backed contradiction or instruction to change canonical text.
      autoDeclaredContradiction: false as const,
      autoChangedCanonical: false as const,
      eligibleForCareConflictReview: false as const,
    };
  });
  const possible = changes.filter(row => row.status === 'possible_content_change');
  return {
    schemaVersion: 1 as const,
    purpose: 'Source text drift only; NOT a semantic conflict, signed review or automatic replacement.',
    summary: {
      watchedSources: watchlist.length,
      observedSources: current.length,
      possibleContentChanges: possible.length,
      affectedActions: new Set(possible.flatMap(item => item.impactedActionIds)).size,
      affectedGuides: new Set(possible.flatMap(item => item.impactedGuideIds)).size,
      unavailableSources: changes.filter(x => x.status === 'fetch_failed').length,
      noBaselineSources: changes.filter(x => x.status === 'baseline_only').length,
    },
    changes,
  };
};

// Heuristic page-text drift monitor only. Pages with dynamic primary content
// may still cause false positives; therefore no content changes are approved.
const normalizeArticleText = (html: string): string => {
  const withoutChrome = html
    .replace(/<(script|style|noscript|svg|nav|header|footer)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ');
  const inner = /<main\b[^>]*>([\s\S]*?)<\/main>/i.exec(withoutChrome)?.[1]
    ?? /<article\b[^>]*>([\s\S]*?)<\/article>/i.exec(withoutChrome)?.[1]
    ?? /<body\b[^>]*>([\s\S]*?)<\/body>/i.exec(withoutChrome)?.[1]
    ?? '';
  return inner
    .replace(/<[^>]*>/g, ' ')
    .replace(/&(?:nbsp|#160);/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim();
};

// Original citation title must retain at least one distinctive content word
// in the served page title. Publisher boilerplate alone must not qualify.
const titleStopWords = new Set(['with','from','this','that','your','their','about','fish','fishes','aquarium',
  'aquariums','pets','animals','animal','merck','veterinary','manual','rspca','guide','article','advice','information']);
const titleTerms = (text: string) => new Set(text.toLowerCase().split(/[^a-z0-9]+/)
  .filter(word => word.length >= 4 && !titleStopWords.has(word)));
const htmlTitleMatchesBoundSource = (html: string, title: string) => {
  const observed = /<title\b[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1]
    ?.replace(/&amp;/gi, '&').replace(/<[^>]*>/g, '').trim();
  if (!observed) return { matches: true, observed: undefined }; // no invented title evidence
  const originalTerms = titleTerms(title);
  const pageTerms = titleTerms(observed);
  return { matches: originalTerms.size === 0 || [...originalTerms].some(term => pageTerms.has(term)), observed };
};

export const inspectCareSourceFetch = async (
  source: CareSourceWatchTarget,
  options: Readonly<{
    fetchImpl?: typeof fetch;
    timeoutMs?: number;
    maxBytes?: number;
    previousEtag?: string;
    previousLastModified?: string;
  }> = {},
): Promise<CareSourceCheck> => {
  const origin = { sourceId: source.id, url: source.url };
  const independentlyTrusted = resolveAquariumExternalSourceTrust({
    id: source.id, title: source.title, publisher: source.title, url: source.url,
  });
  if (!source.url.startsWith('https://') || independentlyTrusted.tier === 'untrusted')
    return { ...origin, status: 'unsupported', failureReason: 'untrusted_source' };
  if (/(?:\.pdf|\/pdf)(?:$|[?#])/i.test(source.url))
    return { ...origin, status: 'unsupported', failureReason: 'unsupported_pdf' };
  // Verified Merck veterinary documents can exceed 800 KiB of page chrome.
  // One-source bounded 896 KiB default, hard 1 MiB maximum; hash article only.
  const maxBytes = Math.min(Math.max(options.maxBytes ?? 917504, 512), 1048576);
  const timeoutMs = Math.min(Math.max(options.timeoutMs ?? 7000, 1000), 10000);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const headers: Record<string, string> = { accept: 'text/html' };
    if (options.previousEtag) headers['if-none-match'] = options.previousEtag;
    if (options.previousLastModified) headers['if-modified-since'] = options.previousLastModified;
    const response = await (options.fetchImpl ?? fetch)(source.url, {
      headers, method: 'GET', redirect: 'manual', signal: controller.signal,
    });
    const details = {
      ...origin,
      ...(response.headers.get('etag') ? { etag: response.headers.get('etag')! } : {}),
      ...(response.headers.get('last-modified') ? { lastModified: response.headers.get('last-modified')! } : {}),
    };
    if (response.status === 304) return { ...details, status: 'not_modified' };
    if (response.status !== 200)
      return { ...details, status: 'unavailable', failureReason: 'http_non_200', httpStatus: response.status };
    const contentType = response.headers.get('content-type')?.toLowerCase() ?? '';
    if (!contentType.includes('text/html')) return { ...details, status: 'unsupported', failureReason: 'non_html' };
    if (Number(response.headers.get('content-length') || 0) > maxBytes)
      return { ...details, status: 'unavailable', failureReason: 'body_too_large' };
    const reader = response.body?.getReader();
    if (!reader) return { ...details, status: 'unavailable', failureReason: 'missing_body' };
    const chunks: Uint8Array[] = [];
    let length = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > maxBytes) {
        await reader.cancel();
        return { ...details, status: 'unavailable', failureReason: 'body_too_large' };
      }
      chunks.push(value);
    }
    const html = new TextDecoder().decode(Buffer.concat(chunks));
    const titleIdentity = htmlTitleMatchesBoundSource(html, source.title);
    if (!titleIdentity.matches)
      return { ...details, status: 'identity_mismatch', observedTitle: titleIdentity.observed };
    // Without a primary content section, the body may be pure site navigation.
    if (!/<(?:main|article)\b/i.test(html))
      return { ...details, status: 'unavailable', failureReason: 'missing_main_article' };
    const normalized = normalizeArticleText(html);
    // A shell or bot-block page is not usable article evidence.
    if (normalized.length < 120)
      return { ...details, status: 'unavailable', failureReason: 'empty_article' };
    return { ...details, status: 'ok', contentSha256: sha(normalized) };
  } catch {
    return { ...origin, status: 'unavailable', failureReason: controller.signal.aborted ? 'timed_out' : 'network_failure' };
  } finally {
    clearTimeout(timeout);
  }
};
