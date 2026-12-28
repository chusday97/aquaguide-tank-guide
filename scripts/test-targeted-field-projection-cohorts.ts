import assert from 'node:assert/strict';
import fs from 'node:fs';

const report = JSON.parse(fs.readFileSync('evaluation/product/targeted-field-projection-cohorts.v1.json','utf8'));

assert.equal(report.kind, 'targeted_field_projection_cohorts');
assert.equal(report.policy.automaticPromotionAllowed, false);
assert.equal(report.policy.compatibilityPolicyIsPrecedentNotAuthority, true);
assert.equal(report.policy.parentKnowledgeMustBeReviewed, true);
assert.equal(report.policy.evidenceCeilingWins, true);
assert.equal(report.policy.morphologySensitiveSpaceSocialStayBlocked, true);
assert.equal(report.policy.nonFishAutomaticInheritanceAllowed, false);

assert.equal(report.summary.rows, 7);
assert.equal(report.summary.fieldSlots, 7);
assert.deepEqual(report.summary.byLifeType, { fish: 7 });
assert.deepEqual(report.summary.byRelationship, { selectively_bred_variant: 7 });
assert.deepEqual(report.summary.byField, { space: 7 });
assert.deepEqual(report.summary.byDisposition, { morphology_sensitive_hold: 7 });
assert.equal(report.summary.reviewCandidateFieldSlots, 0);
assert.equal(report.summary.parentAuthorityGapSlots, 0);
assert.equal(report.summary.directFieldResearchSlots, 0);
assert.equal(report.summary.evidenceCeilingSlots, 0);
assert.equal(report.summary.environmentBridgeEvidenceHoldSlots, 0);
assert.equal(report.summary.morphologySensitiveHoldSlots, 7);
assert.equal(report.summary.relationshipSpecificHoldSlots, 0);
assert.equal(report.summary.nonFishObjectReviewSlots, 0);

const environmentHolds = report.rows.flatMap((row:any) => row.fields
  .filter((field:any) => field.disposition === 'environment_bridge_evidence_hold')
  .map((field:any) => row.speciesId));
assert.deepEqual(environmentHolds, []);

assert.deepEqual(
  report.rows.map((row:any) => row.speciesId).sort(),
  ['sp_0063','sp_0149','sp_0180','sp_0348','sp_0349','sp_0351','sp_0386'],
);
assert.ok(report.rows.every((row:any) => row.fields.length === 1 && row.fields[0].field === 'space'));
assert.ok(report.rows.every((row:any) => row.fields[0].disposition === 'morphology_sensitive_hold'));

for (const row of report.rows) {
  for (const field of row.fields) {
    assert.equal(field.autoPromotionAllowed, false, row.speciesId + ':' + field.field);
  }
}

console.log('targeted field projection audit PASS: 7 rows / 7 space slots remain; all are morphology-sensitive selectively bred goldfish holds with no exact reviewed space authority');
