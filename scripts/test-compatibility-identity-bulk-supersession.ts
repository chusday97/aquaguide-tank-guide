import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import {
  assertLegacyIdentityBulkResearchAllowed,
  readCurrentIdentityAutomationAuthority,
} from './identity-bulk-supersession';

const legacyQueue = JSON.parse(readFileSync('docs/compatibility_identity_bulk_queue.json', 'utf8'));
const current = readCurrentIdentityAutomationAuthority();

assert.equal(legacyQueue.authorityStatus, 'historical_superseded');
assert.equal(legacyQueue.supersededBy, 'evaluation/product/identity-review-effective-targets.v1.json');
assert.equal(legacyQueue.summary.automatedResearchEligible, 43, 'historical 43-item count remains preserved only as audit evidence');

assert.equal(current.summary?.historicalActionableRows, 28);
assert.equal(current.summary?.actionableRows, 27);
assert.equal(current.summary?.supersededByReviewedAuthorityRows, 1);
assert.equal(current.summary?.effectiveReviewTargets, 25);
assert.equal(current.policy?.humanReviewRequired, true);
assert.ok((current.effectiveTargets || []).length > 0);
assert.ok((current.effectiveTargets || []).every(target => target.requiresHumanReview === true));
assert.ok((current.effectiveTargets || []).every(target => target.automatedResearchAllowed === false));
assert.ok((current.effectiveTargets || []).every(target => target.promotionAllowed === false));
assert.ok((current.effectiveTargets || []).every(target => target.writesAuthority === false));

assert.throws(
  () => assertLegacyIdentityBulkResearchAllowed('supersession regression'),
  /IDENTITY_BULK_SUPERSEDED/,
);

const baseRunner = readFileSync('scripts/run-compatibility-identity-bulk-research.ts', 'utf8');
const variantRunner = readFileSync('scripts/run-compatibility-identity-bulk-variant-research.ts', 'utf8');
const reviewBuilder = readFileSync('scripts/build-compatibility-identity-bulk-review.ts', 'utf8');
const generator = readFileSync('scripts/generate-compatibility-core-field-coverage.ts', 'utf8');

assert.ok(
  baseRunner.indexOf('assertLegacyIdentityBulkResearchAllowed') < baseRunner.indexOf('createGbifSpeciesIdentityResolver()'),
  'base research must fail closed before creating the live GBIF resolver',
);
assert.ok(
  variantRunner.indexOf('assertLegacyIdentityBulkResearchAllowed') < variantRunner.indexOf('const providerPreflight = await probeCompatibilityResearchSearchProvider'),
  'variant research must fail closed before provider preflight',
);
assert.ok(
  reviewBuilder.indexOf('assertLegacyIdentityBulkResearchAllowed') < reviewBuilder.indexOf('buildIdentityBulkReview(base, variant'),
  'legacy review rebuild must fail closed before producing a fresh stale review artifact',
);
assert.match(generator, /authorityStatus: 'historical_superseded'/);
assert.match(generator, /supersededBy: 'evaluation\/product\/identity-review-effective-targets\.v1\.json'/);

const assertLegacyCommandBlocked = (script: string) => {
  const result = spawnSync(process.execPath, ['--import', 'tsx', script], {
    cwd: process.cwd(),
    encoding: 'utf8',
    env: process.env,
  });
  assert.notEqual(result.status, 0, `${script} must fail closed while current P0.2 authority is human-gated`);
  assert.match(
    `${result.stdout || ''}\n${result.stderr || ''}`,
    /IDENTITY_BULK_SUPERSEDED/,
    `${script} must explain that the legacy bulk pipeline is superseded`,
  );
};

assertLegacyCommandBlocked('scripts/run-compatibility-identity-bulk-research.ts');
assertLegacyCommandBlocked('scripts/run-compatibility-identity-bulk-variant-research.ts');
assertLegacyCommandBlocked('scripts/build-compatibility-identity-bulk-review.ts');

console.log('compatibility identity bulk supersession PASS: historical 43-item pipeline is preserved as evidence; the historical 28-row / 26-target cohort remains traceable while current authority is 27 unresolved rows / 25 fail-closed targets after reviewed L240 supersession');
