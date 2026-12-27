import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// Read-only projection of the EXISTING research-review queue.
// Never expose private aqua_import row IDs or local artifact paths to the browser.
const exactTask = 'research-review-6a61099631b78e794b23';
const exactSources: Record<string, { url: string; sha256: string }> = {
  'm2-ccby-gong2025-kryptopterus-schooling': {
    url: 'https://iopscience.iop.org/article/10.1088/1748-3190/ae17fd/pdf',
    sha256: '267376ced386d29c647f604fba66334bba73fb3fa1d0478b5b364b6ee407428b',
  },
  'm2-ccby-smith2023-kryptopterus-welfare': {
    url: 'https://vtechworks.lib.vt.edu/server/api/core/bitstreams/e346ab3e-b808-408e-8b87-c7adc6113d07/content',
    sha256: '49e04c475bcceecef4e857e97d5ef4dffde285e9f5bf2dabd3bc73f330b92178',
  },
};

export type CompatibilityFieldReviewInbox = {
  taskId: string;
  speciesId: 'sp_0458';
  scientificName: 'Kryptopterus vitreolus';
  field: 'social_behavior';
  queue: 'field_review';
  proposedValue: { mode: 'group'; minimumGroupSize: null };
  sources: Array<{ id: string; title: string; publisher: string; url: string; contentSha256: string }>;
  scientificSignoff: 'pending';
  rightsSignoff: 'pending';
  evidenceScope: 'conspecific_schooling_only';
  sourceState: 'local_review_manifest_not_live_db_approval';
  approvalEnabled: false;
  writesAuthority: false;
  writesPairRules: false;
};

export const projectCompatibilityFieldReviewInbox = (raw: unknown): CompatibilityFieldReviewInbox => {
  if (!raw || typeof raw !== 'object') throw Error('RESEARCH_REVIEW_MANIFEST_INVALID');
  const manifest = raw as Record<string, any>;
  if (manifest.kind !== 'compatibility_research_review_queue'
    || manifest.writesAuthority !== false || manifest.promotionAllowed !== false
    || manifest.rawSourceTextCommitted !== false
    || !Array.isArray(manifest.items) || manifest.items.length !== 1) {
    throw Error('RESEARCH_REVIEW_MANIFEST_UNSAFE');
  }

  const item: Record<string, any> = manifest.items[0];
  const field = item.fieldCandidates?.[0];
  const sources: any[] = item.verifiedSources;
  if (item.id !== exactTask || item.scientificName !== 'Kryptopterus vitreolus'
    || item.catalogObjects?.length !== 1 || item.catalogObjects[0]?.speciesId !== 'sp_0458'
    || item.queue !== 'field_review' || item.requiresHumanReview !== true
    || item.promotionAllowed !== false || item.writesAuthority !== false
    || item.fieldCandidates?.length !== 1 || field?.field !== 'social_behavior'
    || field.proposedValue?.mode !== 'group' || field.proposedValue?.minimumGroupSize !== null
    || !Array.isArray(sources) || sources.length !== 2
    || new Set(sources.map(source => source.id)).size !== 2
    || sources.some(source => !exactSources[source.id]
      || source.contentSha256 !== exactSources[source.id].sha256
      || source.url !== exactSources[source.id].url
      || typeof source.title !== 'string' || !source.title.trim()
      || typeof source.publisher !== 'string' || !source.publisher.trim())
    || !Array.isArray(item.reasonCodes)
    || !item.reasonCodes.includes('source_record_rights_unverified')
    || !item.reasonCodes.includes('scientific_scope_independent_review_pending')) {
    throw Error('RESEARCH_REVIEW_TASK_NOT_READY_OR_CHANGED');
  }

  return {
    taskId: item.id, speciesId: 'sp_0458',
    scientificName: 'Kryptopterus vitreolus', field: 'social_behavior',
    queue: 'field_review', proposedValue: { mode: 'group', minimumGroupSize: null },
    sources: sources.map(source => ({
      id: source.id, title: source.title, publisher: source.publisher,
      url: source.url, contentSha256: source.contentSha256,
    })),
    scientificSignoff: 'pending', rightsSignoff: 'pending',
    evidenceScope: 'conspecific_schooling_only',
    sourceState: 'local_review_manifest_not_live_db_approval',
    approvalEnabled: false, writesAuthority: false, writesPairRules: false,
  };
};

export const readCompatibilityFieldReviewInbox = (): CompatibilityFieldReviewInbox => {
  const relative = 'evaluation/product/compatibility-research-review-queue.v1.json';
  const paths = [
    resolve(process.cwd(), relative),
    resolve(process.cwd(), '../../', relative),
  ];
  for (const path of paths) {
    let raw: string;
    try { raw = readFileSync(path, 'utf8'); }
    catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') continue;
      throw error;
    }
    return projectCompatibilityFieldReviewInbox(JSON.parse(raw));
  }
  throw Error('RESEARCH_REVIEW_MANIFEST_UNAVAILABLE');
};
