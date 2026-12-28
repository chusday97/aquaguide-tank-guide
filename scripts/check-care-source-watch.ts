import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  buildCareSourceWatchlist, compareCareSourceChecks, inspectCareSourceFetch,
  type CareSourceCheck,
} from '../src/modules/knowledge/retrieval/care-source-watch';
import { inspectCarePdfSource } from '../src/modules/knowledge/retrieval/care-source-pdf-watch';

// Deliberately bounded, user-invoked diagnostic: zero model calls, zero DB
// writes, one canonical source per call. PDF-only known same-institution 301
// migration adds one bounded request. No generic redirects or auto repairs.
const watchlist = buildCareSourceWatchlist();
const sourceId = process.argv.find(x => x.startsWith('--source='))?.slice(9);
const probe = process.argv.includes('--probe');
const recordBaseline = process.argv.includes('--record-baseline');
if (recordBaseline && !probe) throw new Error('A baseline requires an explicit --probe');
if (!sourceId) {
  if (probe || recordBaseline) throw new Error('Provide a single --source=<canonical-id>');
  const eligibleHtml = watchlist.filter(x => x.tier !== 'untrusted'
    && !x.url.toLowerCase().endsWith('.pdf') && !x.url.toLowerCase().endsWith('/pdf'));
  const baselined: string[] = [];
  const missingBaseline: string[] = [];
  for (const source of eligibleHtml) {
    const path = resolve('evaluation/product', 'care-source-watch-baseline-' + source.id + '.v1.json');
    if (!existsSync(path)) { missingBaseline.push(source.id); continue; }
    const snapshot = JSON.parse(readFileSync(path, 'utf8')) as {schemaVersion?: number; observation?: CareSourceCheck};
    const observation = snapshot.observation;
    if (snapshot.schemaVersion !== 1 || !observation || observation.sourceId !== source.id
      || observation.url !== source.url || observation.status !== 'ok'
      || !/^[a-f0-9]{64}$/.test(observation.contentSha256 || ''))
      throw new Error('Stale/corrupt Care source baseline: ' + path);
    baselined.push(source.id);
  }
  const eligiblePdfs = watchlist.filter(x => x.tier !== 'untrusted' && x.url.endsWith('/pdf'));
  const pdfBaselines: string[] = [];
  const missingPdfs: string[] = [];
  for (const source of eligiblePdfs) {
    const path = resolve('evaluation/product', 'care-source-watch-baseline-' + source.id + '.v1.json');
    if (!existsSync(path)) { missingPdfs.push(source.id); continue; }
    const snapshot = JSON.parse(readFileSync(path, 'utf8')) as {schemaVersion?: number; observation?: CareSourceCheck};
    const o = snapshot.observation;
    const expectedUrl = source.url.replace('https://edis.ifas.ufl.edu/', 'https://ask.ifas.ufl.edu/');
    if (snapshot.schemaVersion !== 1 || !o || o.sourceId !== source.id || o.url !== source.url
      || o.resolvedUrl !== expectedUrl || o.status !== 'ok'
      || !/^[a-f0-9]{64}$/.test(o.contentSha256 || ''))
      throw new Error('Stale/corrupt Care PDF source baseline: ' + path);
    pdfBaselines.push(source.id);
  }
  console.log(JSON.stringify({
    sources: watchlist.length,
    verifiedLocalBaselines: baselined.length,
    missingBaselineSourceIds: missingBaseline,
    pdfCandidateSources: eligiblePdfs.length,
    verifiedPdfBaselines: pdfBaselines.length,
    missingPdfBaselines: missingPdfs,
    trustedHtmlCandidates: watchlist.filter(x => x.tier !== 'untrusted'
      && !/(?:\.pdf|\/pdf)(?:$|[?#])/i.test(x.url)).length,
    untrustedHold: watchlist.filter(x => x.tier === 'untrusted').map(x => x.id),
    unsupportedPdfHold: [], // IFAS PDFs are now supported by the separately verified path.
    sourceActionsTotal: [...new Set(watchlist.flatMap(x => x.actionIds))].length,
    // No sources are fetched by --list. This is source-bindings analysis only.
  }, null, 2));
} else {
  if (!/^[a-z0-9-]{1,100}$/.test(sourceId)) throw new Error('Invalid source id');
  const source = watchlist.find(x => x.id === sourceId);
  if (!source) throw new Error('Source not bound to current 34 Care Guides: ' + sourceId);
  const path = resolve('evaluation/product', 'care-source-watch-baseline-' + sourceId + '.v1.json');
  let prior: CareSourceCheck | null = null;
  if (existsSync(path)) {
    const parsed: unknown = JSON.parse(readFileSync(path,'utf8'));
    if (!parsed || typeof parsed !== 'object' || !('schemaVersion' in parsed)
      || parsed.schemaVersion !== 1 || !('observation' in parsed)) {
      throw new Error('Invalid previous Care source baseline: ' + path);
    }
    const old = parsed.observation as CareSourceCheck;
    if (old.sourceId !== source.id || old.url !== source.url
      || old.status !== 'ok' || !/^[a-f0-9]{64}$/.test(old.contentSha256 || ''))
      throw new Error('Stale/invalid previous Care source baseline: ' + path);
    prior = old;
  }
  if (recordBaseline && prior)
    throw new Error('Refusing automatic baseline overwrite before any network call; inspect candidate diff first.');
  if (!probe) {
    console.log(JSON.stringify({
      sourceId, url: source.url, tier: source.tier,
      impactedGuides: source.guideIds.length, impactedActions: source.actionIds.length,
      baselineExists: !!prior, networkCalled: false,
    }, null, 2));
  } else {
    const options = {
      ...(prior?.etag ? {previousEtag: prior.etag} : {}),
      ...(prior?.lastModified ? {previousLastModified: prior.lastModified} : {}),
    };
    const observation = source.url.endsWith('/pdf')
      ? await inspectCarePdfSource(source, options)
      : await inspectCareSourceFetch(source, options);
    const comparison = compareCareSourceChecks(prior ? [prior] : [], [observation], [source]);
    const status = comparison.changes[0]?.status;
    if (recordBaseline) {
      if (observation.status !== 'ok') {
        console.log(JSON.stringify({sourceId, observation, status, baselineSaved:false,
          canonicalChangesApplied:false, clinicalApprovalsGranted:false},null,2));
        throw new Error('Cannot save source baseline: '+observation.status+'/'+(observation.failureReason||'unknown'));
      }
      writeFileSync(path, JSON.stringify({schemaVersion:1,observation},null,2) + '\n','utf8');
    }
    console.log(JSON.stringify({
      sourceId, observation, status, impactedGuides:source.guideIds.length,
      impactedActions:source.actionIds.length,
      candidateReviewOnly: status === 'possible_content_change',
      canonicalChangesApplied:false, clinicalApprovalsGranted:false,
      baselineSaved:recordBaseline,
      // A genuine content drift needs source-context and action-level review.
      // No transformed conflict candidate is created automatically.
    },null,2));
  }
}
