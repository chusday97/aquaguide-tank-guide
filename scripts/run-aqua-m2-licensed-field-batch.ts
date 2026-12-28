import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { buildAquaM2LicensedFieldBatch, type AquaM2UseMode } from '../src/services/compatibility/aqua-m2-licensed-field-batch.service';

const read = (path: string): any => JSON.parse(readFileSync(path, 'utf8'));
const getArg = (name: string) => process.argv.find(a => a.startsWith('--' + name + '='))?.split('=').slice(1).join('=');
const useMode = (getArg('use-mode') || 'unverified') as AquaM2UseMode;
if (!['unverified', 'commercial', 'noncommercial'].includes(useMode)) throw Error('INVALID_USE_MODE');
const diffPath = 'evaluation/product/aqua-308-professional-licensed-field-diff-20261121.json';
const scopePath = 'evaluation/product/aqua-b1-b2-gh-and-diet-field-scope-review-20261121.json';
const activePath = 'evaluation/product/aqua-compatibility-active-professional-evidence-queue-20261118.json';
const outputPath = getArg('output') || 'evaluation/reports/aqua-m2-licensed-field-batch-local.json';
const attemptFile = getArg('review-attempt-ledger') || 'evaluation/product/aqua-m2-independent-field-review-attempts.json';
const existing = (await import('node:fs')).existsSync(attemptFile) ? read(attemptFile) : { entries: [] };
if (!Array.isArray(existing.entries)) throw Error('M2_REVIEW_ATTEMPT_LEDGER_INVALID');
const source = {
  diff: readFileSync(diffPath), scope: readFileSync(scopePath), active: readFileSync(activePath),
};
const result = buildAquaM2LicensedFieldBatch(
  JSON.parse(source.diff.toString()), JSON.parse(source.scope.toString()),
  JSON.parse(source.active.toString()), useMode,
);
const sourceSnapshotHashes = Object.fromEntries(Object.entries(source).map(
  ([k, v]) => [k, createHash('sha256').update(v).digest('hex')],
));
const submitted = new Set(existing.entries.map((v: any) => v.taskId + '/' + v.sourceId));
const independentReviewerWork = result.reviewerSubmissions
  .filter(c => !submitted.has(c.taskId + '/' + c.sourceId));
const heldByLedger = result.reviewerSubmissions.length - independentReviewerWork.length;
const report = {
  schemaVersion: 1, type: 'AQUA_M2_EXISTING_AUTHORITY_BATCH_REVIEW_HANDOFF',
  createdAt: new Date().toISOString(), sourceSnapshotHashes, ...result,
  independentReviewerWork, heldByLedger,
  reviewerSubmissionStatus: independentReviewerWork.length
    ? 'REQUIRES_VERIFIED_ORIGINAL_PASSAGE_AND_SEPARATE_REAL_REVIEWER'
    : 'NO_SOURCE_SCOPE_QUALIFIED_ITEMS_NO_MODEL_REQUESTS',
  stage3ExistingAdminAuthorityRoute: '/admin/compatibility/onboarding/approve-fields',
  stage3Preconditions: [
    'separate independent source reviewer receipt and exact source SHA',
    'source-specific legal reuse and scientific life-stage applicability',
    'existing buildReviewedCompatibilityFieldAuthority and administrator approval',
    'no automatic pair permission; independently verify product before/after',
  ],
  nextProductAcceptance: independentReviewerWork.length > 0
    ? 'Once a real signed-off field exists, run existing formal compatibility and real 2/3 fish browser tests'
    : 'Obtain qualifying original field-specific evidence; no false scientific promotion',
};
mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, JSON.stringify(report, null, 2) + '\n', 'utf8');
console.log('AQUA_M2_LICENSED_BATCH_HANDOFF', JSON.stringify({
  output: outputPath, useMode, count: result.candidates.length,
  stages: result.countStages, actualReviewerCalls: 0,
  reviewerReady: result.reviewerSubmissions.length, heldByLedger,
  approvedFields: 0, positivePairs: 0, productWrites: false
}, null, 2));
