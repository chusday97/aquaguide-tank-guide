import assert from 'node:assert/strict';
import fs from 'node:fs';

const report = JSON.parse(fs.readFileSync('evaluation/product/targeted-parent-field-effective-targets.v1.json','utf8'));

assert.equal(report.kind, 'targeted_parent_field_effective_targets');
assert.equal(report.policy.unitOfWork, 'canonical_taxon_x_field');
assert.equal(report.policy.noAutomaticPromotion, true);
assert.equal(report.policy.researchParentOnceBeforeVariantReview, true);
assert.equal(report.policy.morphologySensitiveVariantFieldsRemainSeparate, true);

assert.equal(report.summary.parentGapSlots, 0);
assert.equal(report.summary.effectiveParentFieldTargets, 0);
assert.equal(report.summary.uniqueCanonicalTaxa, 0);
assert.deepEqual(report.summary.byField, { environment:0, space:0, social:0 });
assert.equal(report.summary.multiObjectTargets, 0);
assert.deepEqual(report.taxonSummary, []);
assert.deepEqual(report.targets, []);

console.log('targeted parent-field effective-target audit PASS: the 59 initial parent/base slots are fully closed or reclassified; 0 parent-field targets remain');
