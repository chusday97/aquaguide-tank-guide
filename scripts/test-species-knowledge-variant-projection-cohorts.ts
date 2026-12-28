import assert from 'node:assert/strict';
import fs from 'node:fs';

const report = JSON.parse(fs.readFileSync(
  'evaluation/product/species-knowledge-variant-projection-cohorts.v1.json',
  'utf8',
));

assert.equal(report.kind, 'species_knowledge_variant_projection_cohorts');
assert.equal(report.policy.automaticPromotionAllowed, false);
assert.equal(report.policy.identityBeforeInheritance, true);
assert.equal(report.policy.parentAuthorityBeforeInheritance, true);
assert.equal(report.policy.feedingInheritanceDoesNotGrantSpaceOrSocialInheritance, true);
assert.equal(report.policy.nonFishAutomaticInheritanceAllowed, false);
assert.equal(report.policy.compatibilityPolicyIsPrecedentNotAuthority, true);

assert.equal(report.summary.variantProjectionRows, 87);
assert.deepEqual(report.summary.byLifeType, {
  fish: 45,
  invertebrate: 24,
  coral: 18,
});
assert.equal(report.summary.canonicalIdentityPresent, 1);
assert.equal(report.summary.canonicalIdentityMissing, 86);
assert.equal(report.summary.parentFeedingSupported, 0);
assert.equal(report.summary.parentFeedingNotSupported, 1);
assert.equal(report.summary.fieldPolicyCandidates, 0);
assert.deepEqual(report.summary.fieldPolicyCandidatesByRelationship, {});
assert.deepEqual(report.summary.byCohort, {
  identity_first: 86,
  parent_feeding_authority_gap: 1,
});

const candidates = report.rows.filter((row: any) => ![
  'identity_first',
  'parent_feeding_authority_gap',
].includes(row.cohort));
assert.equal(candidates.length, 0, 'all reviewed-identity + reviewed-parent-feeding candidates must leave variant projection after Batches97-98');

const batch99ExplicitParentResolved = ['sp_0242','sp_0284','sp_0338'];
assert.ok(batch99ExplicitParentResolved.every(id => !report.rows.some((row: any) => row.speciesId === id)), 'Batch99 reviewed explicit-parent feeding authority must remove these variants from projection debt without cross-object borrowing');

const nonFish = report.rows.filter((row: any) => row.lifeType !== 'fish');
assert.equal(nonFish.length, 42);
assert.ok(nonFish.every((row: any) => row.autoPromotionAllowed === false));

const redRose = report.rows.filter((row: any) => ['sp_0370','sp_0401'].includes(row.speciesId));
assert.equal(redRose.length, 2);
assert.ok(redRose.every((row: any) => row.cohort === 'identity_first'), 'Entacmaea trade variants must stay outside generic parent feeding inheritance');

const resolvedFeedingCandidateIds = ['sp_0155','sp_0361','sp_0240','sp_0272','sp_0221','sp_0266','sp_0407','sp_0411','sp_0143','sp_0144','sp_0242','sp_0284','sp_0338','sp_0408','sp_0224','sp_0258','sp_0156','sp_0445'];
assert.ok(resolvedFeedingCandidateIds.every(id => !report.rows.some((row: any) => row.speciesId === id)), 'Batches97-99 feeding candidates must leave variant_projection_review');
const parentGap = report.rows.filter((row: any) => row.cohort === 'parent_feeding_authority_gap');
assert.deepEqual(parentGap.map((row: any) => row.speciesId), ['sp_0065'], 'Butterfly Tail must remain the sole object-specific trophic gate after Batch99');

console.log('species knowledge variant cohort audit PASS: 87 rows remain -> 86 identity-first + 1 Butterfly Tail object-specific feeding gate; Batch99 closes the other nine parent-feeding gaps');
