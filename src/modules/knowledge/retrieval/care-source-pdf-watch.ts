import { createHash } from 'node:crypto';
import type { CareSourceCheck, CareSourceWatchTarget } from './care-source-watch';

// Local-only diagnostic. Never rewrites the cited URL or upgrades the source
// into an approved Care action. An exact UF/IFAS 301 domain migration is the
// ONLY redirect authorized by this function (no generic redirect following).
const oldPdfPattern = /^https:\/\/edis\.ifas\.ufl\.edu\/publication\/(FA\d{3})\/pdf$/i;
const MAX_PDF_BYTES = 8 * 1024 * 1024;
const MAX_PDF_PAGES = 30;

type ExtractedPdf = Readonly<{ text: string; firstPageText: string; pageCount: number }>;
export type CarePdfSourceOptions = Readonly<{
  fetchImpl?: typeof fetch;
  extractTextImpl?: (bytes: Uint8Array) => Promise<ExtractedPdf>;
  timeoutMs?: number;
  maxBytes?: number;
  previousEtag?: string;
  previousLastModified?: string;
}>;

export const extractCarePdfText = async (data: Uint8Array): Promise<ExtractedPdf> => {
  const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const loading = getDocument({
    data, disableFontFace: true, useSystemFonts: false,
    stopAtErrors: true, verbosity: 0,
  });
  try {
    const document = await loading.promise;
    if (document.numPages < 1 || document.numPages > MAX_PDF_PAGES)
      throw new Error('pdf_page_count_out_of_bounds');
    const parts: string[] = [];
    let firstPageText = '';
    let totalChars = 0;
    for (let i = 1; i <= document.numPages; i++) {
      const page = await document.getPage(i);
      const content = await page.getTextContent();
      const pageText = content.items.map(item => ('str' in item ? item.str : '')).join(' ');
      totalChars += pageText.length;
      if (totalChars > 400_000) throw new Error('pdf_text_over_limit');
      if (i === 1) firstPageText = pageText;
      parts.push(pageText);
      page.cleanup();
    }
    return { text: parts.join(' '), firstPageText, pageCount: document.numPages };
  } finally {
    await loading.destroy();
  }
};

const clean = (s: string) => s.toLowerCase()
  .normalize('NFKC')
  .replace(/[^a-z0-9]+/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();

const titleMatches = (expected: string, firstPageText: string) => {
  const name = clean(expected);
  const first = clean(firstPageText);
  return name.length >= 12 && first.includes(name);
};

export const inspectCarePdfSource = async (
  source: CareSourceWatchTarget,
  opts: CarePdfSourceOptions = {},
): Promise<CareSourceCheck> => {
  const origin = { sourceId: source.id, url: source.url };
  const match = oldPdfPattern.exec(source.url);
  if (!match || source.tier === 'untrusted') {
    return { ...origin, status: 'unsupported', failureReason: 'unsupported_pdf' };
  }
  const targetUrl = 'https://ask.ifas.ufl.edu/publication/' + match[1]!.toUpperCase() + '/pdf';
  // PDF requires an institutional 301 handshake + multi-MiB download.
  // This deadline is PDF-only; existing HTML checks stay at <=10s.
  const timeoutMs = Math.min(25000, Math.max(1000, opts.timeoutMs ?? 18000));
  const maxBytes = Math.min(MAX_PDF_BYTES, Math.max(1024, opts.maxBytes ?? 7 * 1024 * 1024));
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  const doFetch = opts.fetchImpl ?? fetch;
  try {
    const migration = await doFetch(source.url, {
      redirect: 'manual', method: 'GET', signal: controller.signal,
      headers: { accept: 'application/pdf' },
    });
    let pdfResponse = migration;
    let resolvedUrl = source.url;
    if (migration.status === 301) {
      const location = migration.headers.get('location') || '';
      let target: URL;
      try { target = new URL(location, source.url); }
      catch { return { ...origin, status: 'unavailable', failureReason: 'unsafe_redirect', httpStatus: 301 }; }
      if (target.href !== targetUrl || target.search || target.hash || target.username || target.password) {
        return { ...origin, status: 'unavailable', failureReason: 'unsafe_redirect', httpStatus: 301 };
      }
      resolvedUrl = targetUrl;
      await migration.body?.cancel();
      const headers: Record<string, string> = { accept: 'application/pdf' };
      if (opts.previousEtag) headers['if-none-match'] = opts.previousEtag;
      if (opts.previousLastModified) headers['if-modified-since'] = opts.previousLastModified;
      pdfResponse = await doFetch(resolvedUrl, {
        redirect: 'manual', method: 'GET', signal: controller.signal, headers,
      });
    } else if (migration.status !== 200) {
      return { ...origin, status: 'unavailable', failureReason: 'http_non_200', httpStatus: migration.status };
    }
    const sourceInfo = {
      ...origin, resolvedUrl,
      ...(pdfResponse.headers.get('etag') ? { etag: pdfResponse.headers.get('etag')! } : {}),
      ...(pdfResponse.headers.get('last-modified') ? { lastModified: pdfResponse.headers.get('last-modified')! } : {}),
    };
    if (pdfResponse.status === 304 && (opts.previousEtag || opts.previousLastModified)) {
      return { ...sourceInfo, status: 'not_modified' };
    }
    if (pdfResponse.status !== 200) {
      return { ...sourceInfo, status: 'unavailable', failureReason: 'http_non_200', httpStatus: pdfResponse.status };
    }
    if (!pdfResponse.headers.get('content-type')?.toLowerCase().includes('application/pdf')) {
      return { ...sourceInfo, status: 'unavailable', failureReason: 'non_pdf' };
    }
    if (Number(pdfResponse.headers.get('content-length') || 0) > maxBytes) {
      return { ...sourceInfo, status: 'unavailable', failureReason: 'body_too_large' };
    }
    const reader = pdfResponse.body?.getReader();
    if (!reader) return { ...sourceInfo, status: 'unavailable', failureReason: 'missing_body' };
    const chunks: Uint8Array[] = [];
    let received = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      received += value.byteLength;
      if (received > maxBytes) {
        await reader.cancel();
        return { ...sourceInfo, status: 'unavailable', failureReason: 'body_too_large' };
      }
      chunks.push(value);
    }
    const data = Buffer.concat(chunks);
    if (data.length < 100 || !data.subarray(0, 5).equals(Buffer.from('%PDF-'))) {
      return { ...sourceInfo, status: 'unavailable', failureReason: 'invalid_pdf' };
    }
    let parsed: ExtractedPdf;
    try { parsed = await (opts.extractTextImpl ?? extractCarePdfText)(new Uint8Array(data)); }
    catch { return { ...sourceInfo, status: 'unavailable', failureReason: 'pdf_parse_failure' }; }
    if (parsed.pageCount < 1 || parsed.pageCount > MAX_PDF_PAGES || parsed.text.trim().length < 250) {
      return { ...sourceInfo, status: 'unavailable', failureReason: 'empty_pdf_text' };
    }
    if (!titleMatches(source.title, parsed.firstPageText)) {
      return {
        ...sourceInfo, status: 'identity_mismatch',
        observedTitle: parsed.firstPageText.replace(/\s+/g, ' ').slice(0, 170),
      };
    }
    const normalized = parsed.text.replace(/\s+/g, ' ').trim();
    return { ...sourceInfo, status: 'ok', contentSha256: createHash('sha256').update(normalized).digest('hex') };
  } catch {
    return {
      ...origin, status: 'unavailable',
      failureReason: controller.signal.aborted ? 'timed_out' : 'network_failure',
    };
  } finally {
    clearTimeout(timeout);
  }
};
