import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  COMPATIBILITY_HARD_DECISION_FIELDS,
  buildCompatibilityCoreFieldCoverage,
} from '../src/services/compatibility/compatibility-field-coverage.service';

const report = JSON.parse(readFileSync('docs/compatibility_predation_decision_impact_audit.json', 'utf8'));
const coverage = buildCompatibilityCoreFieldCoverage();
const predationBacklog = coverage.backlog.filter(item => item.field === 'predation');

assert.deepEqual(report.policy.hardDecisionFields, [...COMPATIBILITY_HARD_DECISION_FIELDS]);
assert.equal(report.policy.noCounterfactualAuthority, true);
assert.equal(predationBacklog.length, 47);
assert.equal(coverage.summary.hardDecisionResearchDebtFields, 0);
assert.equal(coverage.summary.softRiskDiscoveryResearchDebtFields, 50);
assert.equal(report.summary.predationResearchBacklogFields, predationBacklog.length);
assert.equal(report.summary.hardDecisionResearchDebtFields, 0);
assert.equal(report.summary.softRiskDiscoveryResearchDebtFields, 50);
assert.equal(report.summary.riskDiscoveryReadyCatalogObjects, 0);
assert.equal(report.summary.noCurrentDecisionImpactCatalogObjects, 6);
assert.equal(report.summary.blockedByIdentityOrVariantCatalogObjects, 40);
assert.equal(report.summary.blockedByOtherHardEvidenceCatalogObjects, 1);
assert.equal(report.summary.currentPredationHardInsufficientDataBlockerFields, 0);
assert.equal(
  report.summary.riskDiscoveryReadyCatalogObjects
    + report.summary.noCurrentDecisionImpactCatalogObjects
    + report.summary.blockedByIdentityOrVariantCatalogObjects
    + report.summary.blockedByOtherHardEvidenceCatalogObjects,
  47,
);

assert.equal(report.riskDiscoveryReady.length, 0, 'the L240 prey-scope conflict remains explicitly terminal-unknown, not silently safe');
assert.equal(report.noCurrentDecisionImpact.length, 6);
for (const item of report.noCurrentDecisionImpact) {
  assert.deepEqual(item.hardHolds, [], `${item.speciesId} zero-impact candidate must have no unresolved hard decision field`);
  assert.equal(item.pairSurface.totalCounterpartPairs, 307);
  assert.equal(
    item.pairSurface.compatible + item.pairSurface.caution + item.pairSurface.not_recommended + item.pairSurface.insufficient_data,
    307,
    `${item.speciesId} pair surface must partition all fish-domain counterparts`,
  );
  assert.equal(item.pairSurface.riskManagementReviewSurfacePairs, 0, `${item.speciesId} must not be active predation research when all current decisions are already not_recommended`);
  assert.equal(item.pairSurface.compatible, 0);
  assert.equal(item.pairSurface.caution, 0);
  assert.equal(item.pairSurface.not_recommended, 307);
}

for (const item of report.blockedByIdentityOrVariant) {
  assert.ok(item.hardHolds.length > 0);
  assert.ok(item.hardHolds.every((hold: { authoritySource: string }) => (
    hold.authoritySource === 'identity_boundary' || hold.authoritySource === 'variant_evidence_ceiling'
  )));
}
for (const item of report.blockedByOtherHardEvidence) {
  assert.ok(item.hardHolds.length > 0);
  assert.ok(item.hardHolds.some((hold: { authoritySource: string }) => (
    hold.authoritySource !== 'identity_boundary' && hold.authoritySource !== 'variant_evidence_ceiling'
  )));
}

assert.equal(report.summary.riskDiscoveryReadyUniqueTaxa, report.taxonResearchPriority.length);
assert.equal(report.summary.riskDiscoveryReadyUniqueTaxa, 0);
assert.deepEqual(report.taxonResearchPriority, []);

console.log(`Compatibility predation decision-impact audit PASS: ${report.summary.predationResearchBacklogFields} predation gaps split into ${report.summary.riskDiscoveryReadyCatalogObjects} decision-impacting research targets / ${report.summary.noCurrentDecisionImpactCatalogObjects} hard-ready but zero-impact objects / ${report.summary.blockedByIdentityOrVariantCatalogObjects} identity-or-variant held / ${report.summary.blockedByOtherHardEvidenceCatalogObjects} other hard-held, with zero current hard insufficient-data blocker fields.`);
