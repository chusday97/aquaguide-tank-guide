import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import {
  buildCompatibilityResearchReviewManifest,
  reconcileCompatibilityResearchBatchReportToActiveScopes,
  reconcileCompatibilityResearchReviewManifestToActiveScopes,
  type CompatibilityResearchBatchReport,
  type CompatibilityResearchReviewManifest,
  type CompatibilityResearchReviewQueueItem,
} from '../src/services/compatibility/research-review-queue.service';
import { resolveReviewedCatalogResearchIdentity, selectCompatibilityResearchBatchJobs } from '../apps/api/src/compatibility-research-batch';

const arg = (name: string) => {
  const prefix = `--${name}=`;
  return process.argv.find(value => value.startsWith(prefix))?.slice(prefix.length);
};

const explicitInput = arg('input');
const output = arg('output') || 'evaluation/product/compatibility-research-review-queue.v1.json';
const basePath = arg('base');
const inputs = (explicitInput ?? (basePath ? '' : 'evaluation/reports/compatibility-active-completion-batch.json'))
  .split(',')
  .map(value => value.trim())
  .filter(Boolean);
const baseManifest = basePath ? JSON.parse(readFileSync(basePath, 'utf8')) as CompatibilityResearchReviewManifest : undefined;
const activeJobs = selectCompatibilityResearchBatchJobs('active_completion').jobs;
const activeResearchScopes = new Map(
  activeJobs.map(job => [job.researchKey, new Set(job.combinedGapFields)] as const),
);
const activeJobByResearchKey = new Map(activeJobs.map(job => [job.researchKey, job] as const));
const identityRecoveredBaseManifest = baseManifest
  ? {
    ...baseManifest,
    items: baseManifest.items.map(item => {
      if (item.queue !== 'identity_review') return item;
      const job = activeJobByResearchKey.get(item.researchKey);
      const reviewedIdentity = job ? resolveReviewedCatalogResearchIdentity(job) : null;
      const activeFields = activeResearchScopes.get(item.researchKey);
      if (!reviewedIdentity || !activeFields || activeFields.size === 0) return item;
      const recoveredFields = [...activeFields];
      return {
        ...item,
        identity: {
          status: reviewedIdentity.status,
          canonicalName: reviewedIdentity.canonicalName,
          reasonCode: reviewedIdentity.reasonCode,
        },
        requestedGapFields: recoveredFields,
        unresolvedFields: recoveredFields,
        reasonCodes: item.reasonCodes.filter(code => code !== 'gbif_match_requires_review'),
      };
    }),
  }
  : undefined;
const reconciledBaseManifest = identityRecoveredBaseManifest
  ? reconcileCompatibilityResearchReviewManifestToActiveScopes(identityRecoveredBaseManifest, activeResearchScopes)
  : undefined;
const baseFieldCount = baseManifest?.items.reduce((sum, item) => sum + item.requestedGapFields.length, 0) || 0;
const reconciledBaseFieldCount = reconciledBaseManifest?.items.reduce((sum, item) => sum + item.requestedGapFields.length, 0) || 0;
const reports = inputs.map(sourcePath => ({
  sourcePath,
  report: reconcileCompatibilityResearchBatchReportToActiveScopes(
    JSON.parse(readFileSync(sourcePath, 'utf8')) as CompatibilityResearchBatchReport,
    activeResearchScopes,
  ),
}));
const manifest = buildCompatibilityResearchReviewManifest(reports, new Date().toISOString(), reconciledBaseManifest);

const aquaImportSnapshotPath = arg('aqua-import');
if (aquaImportSnapshotPath) {
  // Preserve the one existing Reviewer queue; source snapshots are required
  // before field review. Private imported row hashes are NOT publisher hashes.
  const staged = JSON.parse(readFileSync(aquaImportSnapshotPath, 'utf8')) as Record<string, any>;
  const records: Array<Record<string, any>> = staged.records;
  const sha = /^[0-9a-f]{64}$/;
  const uuid = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
  if (staged.kind !== 'aqua_import_existing_reviewer_intake'
    || staged.projectRef !== 'ydiygvhuqpogmqlcvgob'
    || staged.schemaVersion !== 1 || staged.readOnly !== true
    || !/^sp_\d{4}$/.test(staged.catalogKey || '')
    || !uuid.test(staged.speciesId || '')
    || typeof staged.scientificName !== 'string'
    || !Array.isArray(records) || records.length === 0
    || new Set(records.map(item => item.candidateId)).size !== records.length
    || records.some(item => !uuid.test(item.candidateId || '')
      || !uuid.test(item.sourceRowId || '') || !uuid.test(item.batchId || '')
      || !sha.test(item.rowSha256 || '') || !sha.test(item.sourceSha256 || '')
      || item.identityStatus !== 'exact_match'
      || item.sourceLicense !== 'CC-BY-4.0'
      || item.rightsVerified !== false || item.authorizedUse !== 'unverified'
      || item.reviewState !== 'scope_hold' || item.batchStatus !== 'held'
      || item.sourceValue?.species !== staged.scientificName
      || item.sourceValue?.recommended_min_group_size !== null
      || !sha.test(item.publisherOriginalContentSha256 || '')
      || typeof item.publisherOriginalArtifactPath !== 'string'
      || !item.publisherOriginalArtifactPath.startsWith('/Users/chuchu/Aqua-Recovery/2026-11-27-sp0458-sources/')
      || typeof item.publisherOriginalUrl !== 'string'
      || !item.publisherOriginalUrl.startsWith('https://')
      || typeof item.publisherTitle !== 'string' || !item.publisherTitle.trim()
      || typeof item.publisherName !== 'string' || !item.publisherName.trim()
      || !Number.isInteger(item.sourceSpeciesProofPage) || item.sourceSpeciesProofPage <= 0
      || !Number.isInteger(item.licenseProofPage) || item.licenseProofPage <= 0
      || typeof item.sourceUri !== 'string' || !item.sourceUri.startsWith('https://')
      || typeof item.sourceId !== 'string' || !item.sourceId.startsWith('m2-ccby-'))
    || staged.field !== 'social_behavior'
    || staged.proposedValue?.mode !== 'group'
    || staged.proposedValue?.minimumGroupSize !== null
    || staged.officialReviewedFieldCountAtObservation !== 0
    || staged.writesAuthority !== false) {
    throw Error('AQUA_IMPORT_REVIEW_HANDOFF_INVALID_OR_SOURCE_STATUS_CHANGED');
  }
  // Publisher PDF hashes are independent of the private import row hashes.
  // Never mistake file integrity for scientific approval or reuse-rights signoff.
  const verifiedOriginals = records.map(record => {
    let pdfBytes: Buffer;
    try { pdfBytes = readFileSync(record.publisherOriginalArtifactPath); }
    catch { throw Error('AQUA_IMPORT_PUBLISHER_ORIGINAL_UNAVAILABLE'); }
    const actualSha = createHash('sha256').update(pdfBytes).digest('hex');
    if (pdfBytes.subarray(0, 5).toString() !== '%PDF-'
      || actualSha !== record.publisherOriginalContentSha256
      || actualSha === record.rowSha256) {
      throw Error('AQUA_IMPORT_PUBLISHER_ORIGINAL_SHA_OR_TYPE_INVALID');
    }
    return {
      id: record.sourceId,
      url: record.publisherOriginalUrl,
      title: record.publisherTitle,
      publisher: record.publisherName,
      sourceType: 'peer_reviewed',
      contentSha256: actualSha,
    };
  });
  const researchKey = staged.scientificName;
  const id = 'research-review-' + createHash('sha256')
    .update([researchKey, staged.catalogKey].join('|')).digest('hex').slice(0, 20);
  const item: CompatibilityResearchReviewQueueItem = {
    id, researchKey, scientificName: staged.scientificName,
    catalogObjects: [{
      speciesId: staged.catalogKey, name: staged.name, scientificName: staged.scientificName,
      isVariant: false, isExactBaseTaxon: true,
    }],
    requestedGapFields: [staged.field], unresolvedFields: [staged.field],
    sourceReport: aquaImportSnapshotPath, sourceReportGeneratedAt: staged.observedAt,
    sourceQueue: 'aqua_import',
    queue: 'field_review',
    reasonCodes: [
      'real_aqua_import_source_record_received',
      'publisher_original_source_pdf_sha_verified',
      'source_record_rights_unverified',
      'scientific_scope_independent_review_pending',
      'no_numeric_group_minimum_or_pairing_evidence',
    ],
    identity: { status: 'exact_match', canonicalName: staged.scientificName,
      reasonCode: 'published_catalog_species_id_matched_to_import_rows' },
    fieldCandidates: [{
      field: staged.field, proposedValue: staged.proposedValue,
      sourceIds: records.map(record => record.sourceId),
      notes: [
        'PRIVATE_IMPORT_STAGED_ONLY: original PDF SHA verified; no independent science or rights approval.',
        'Publisher PDF SHA is separate from imported row SHA and held privately outside deployable source.',
        'Each cloud source still has rights_verified=false, authorized_use=unverified and scope_hold.',
        'Experiment groups are NOT a minimum stocking number; no numeric minimum, territoriality, or interspecies compatibility.',
        ...records.map(record =>
          'DB_CANDIDATE ' + record.candidateId + ' ROW ' + record.sourceRowId +
          ' DATASET ' + record.datasetKey + ' DOI ' + record.sourceUri +
          ' ROW_SHA256 ' + record.rowSha256 + ' SCOPE ' + record.sourceSemantics),
      ],
      confidence: 'medium',
    }],
    verifiedSources: verifiedOriginals,
    researchHistory: {
      rounds: 0, attemptedUrls: records.map(record => record.sourceUri),
      attemptedSourceTypes: ['peer_reviewed'], preferredNextSourceTypes: ['peer_reviewed', 'university'],
      attemptedRouteIds: [],
    },
    nextResearch: null,
    requiresHumanReview: true, promotionAllowed: false, writesAuthority: false,
  };
  manifest.items = [...manifest.items.filter(existing => existing.id !== id), item]
    .sort((a, b) => a.queue.localeCompare(b.queue) || a.researchKey.localeCompare(b.researchKey));
  manifest.generatedFrom = [...new Set([...manifest.generatedFrom, aquaImportSnapshotPath])];
  manifest.summary = { ...manifest.summary, total: manifest.items.length };
  for (const key of Object.keys(manifest.summary) as Array<keyof typeof manifest.summary>) {
    if (key === 'total') continue;
    manifest.summary[key] = manifest.items.filter(row => row.queue === key).length;
  }
}


mkdirSync(dirname(output), { recursive: true });
writeFileSync(output, JSON.stringify(manifest, null, 2) + '\n');
console.log(JSON.stringify({
  output,
  base: basePath || null,
  staleResolvedItemsPruned: (baseManifest?.items.length || 0) - (reconciledBaseManifest?.items.length || 0),
  staleResolvedFieldsPruned: baseFieldCount - reconciledBaseFieldCount,
  ...manifest.summary,
  rawSourceTextCommitted: manifest.rawSourceTextCommitted,
  writesAuthority: manifest.writesAuthority,
  promotionAllowed: manifest.promotionAllowed,
}, null, 2));
