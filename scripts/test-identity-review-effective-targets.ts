import assert from 'node:assert/strict';
import fs from 'node:fs';
import { getCatalogIdentityBoundary } from '../src/data/catalogIdentityBoundaries';

const artifact = JSON.parse(fs.readFileSync('evaluation/product/identity-review-effective-targets.v1.json', 'utf8'));
const source = JSON.parse(fs.readFileSync('evaluation/product/compatibility-identity-review-queue.v1.json', 'utf8'));
const humanPack = fs.readFileSync('evaluation/product/identity-review-human-pack.v1.md', 'utf8');

assert.equal(artifact.kind, 'identity_review_effective_targets');
assert.equal(artifact.policy.crossSpeciesFactProjectionAllowed, false);
assert.equal(artifact.policy.automaticPromotionAllowed, false);
assert.equal(artifact.policy.humanReviewRequired, true);
assert.equal(artifact.summary.sourcePromotionAllowed, false);
assert.equal(artifact.summary.sourceWritesAuthority, false);

const activeQueues = new Set(['manual_label_disambiguation','trade_name_disambiguation','hybrid_object_hold']);
const historicalActive = source.items.filter((item: any) => activeQueues.has(item.queue));
const active = historicalActive.filter((item: any) => Boolean(getCatalogIdentityBoundary(item.speciesId)));
assert.equal(historicalActive.length, 27, 'current live source excludes reviewed L240; historical 28-row cohort is preserved in the adjudication artifact');
assert.equal(source.items.some((item: any) => item.speciesId === 'sp_0201'), false);
assert.equal(active.length, 27);
assert.equal(artifact.summary.historicalActionableRows, 28);
assert.equal(artifact.summary.supersededByReviewedAuthorityRows, 1);
assert.equal(artifact.summary.actionableRows, 27);
assert.equal(artifact.summary.effectiveReviewTargets, 25);
assert.equal(artifact.summary.avoidableDuplicateReviewSlots, 2);
assert.equal(artifact.summary.sharedEvidenceTargetGroups, 2);

const flattened = artifact.effectiveTargets.flatMap((target: any) => target.speciesIds);
assert.equal(flattened.length, 27);
assert.equal(new Set(flattened).size, 27);
assert.equal(flattened.includes('sp_0201'), false, 'reviewed L240 identity must leave the current active target pack');
assert.deepEqual(artifact.supersededByReviewedAuthority.map((item: any) => item.speciesId), ['sp_0201']);
assert.deepEqual([...flattened].sort(), active.map((item: any) => item.speciesId).sort());

const shared = artifact.sharedEvidenceTargetGroups
  .map((group: any) => [...group.speciesIds].sort().join('|'))
  .sort();
assert.deepEqual(shared, [
  ['sp_0230','sp_0280'].sort().join('|'),
  ['sp_0429','sp_0456'].sort().join('|'),
].sort());

const cohortCounts = Object.fromEntries(artifact.rootCauseCohorts.map((cohort: any) => [cohort.boundaryCode, cohort.rowCount]));
assert.deepEqual(cohortCounts, {
  catalog_parent_taxon_unresolved: 11,
  trade_name_taxon_ambiguous: 10,
  commercial_hybrid_identity_unresolved: 3,
  catalog_variant_identity_unresolved: 2,
  accepted_taxon_alias_trade_ambiguous: 1,
});

const pineappleTarget = artifact.effectiveTargets.find((target: any) => target.speciesIds.includes('sp_0056'));
assert.ok(pineappleTarget, 'sp_0056 must be present as an explicit identity-review target');
assert.equal(pineappleTarget.boundaryCode, 'trade_name_taxon_ambiguous');
assert.equal(pineappleTarget.requiresHumanReview, true);
assert.equal(pineappleTarget.automatedResearchAllowed, false);

for (const target of artifact.effectiveTargets) {
  assert.equal(target.requiresHumanReview, true, target.targetId);
  assert.equal(target.automatedResearchAllowed, false, target.targetId);
  assert.equal(target.promotionAllowed, false, target.targetId);
  assert.equal(target.writesAuthority, false, target.targetId);
}

assert.match(humanPack, /human-review packet only/i);
assert.match(humanPack, /Automated research: \*\*forbidden\*\*/);
assert.match(humanPack, /Automatic promotion: \*\*forbidden\*\*/);
assert.match(humanPack, /Authority writes: \*\*forbidden\*\*/);
assert.match(humanPack, /If no new qualifying object-level provenance is available, stop\./);
for (const target of artifact.effectiveTargets) {
  assert.ok(humanPack.includes(target.targetId), `human pack missing ${target.targetId}`);
  for (const speciesId of target.speciesIds) {
    assert.ok(humanPack.includes(speciesId), `human pack missing ${speciesId}`);
  }
}
assert.equal((humanPack.match(/^\| \d+ \| identity-target-/gm) ?? []).length, 25, 'current human pack must contain exactly 25 active target rows');
assert.equal(humanPack.includes('sp_0201 黑白双星异型'), false, 'resolved L240 must not remain in the current human-review packet');

console.log('identity review effective targets PASS: historical 28-row / 26-target cohort now yields 27 currently unresolved rows / 25 active evidence targets after reviewed L240 supersession; all remaining targets stay fail-closed');
