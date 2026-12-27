import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import {
  buildCompatibilityResearchDebtRoutingReport,
} from '../src/services/compatibility/taxon-authority-research.service';

const report = buildCompatibilityResearchDebtRoutingReport();
const { summary } = report;

assert.equal(summary.catalogObjects, 486);
assert.equal(summary.fullAuthorityReadySpecies, 121);
assert.equal(summary.decisionReadySoftDebtSpecies, 23);
assert.equal(summary.decisionReadySoftDebtFields, 41);
assert.equal(summary.immediateDecisionResearchSpecies, 0, 'no current catalog object should spend source-research capacity unless it can unlock a hard decision');
assert.equal(summary.immediateDecisionResearchFields, 0);
assert.equal(summary.optionalRiskResearchSpecies, 3);
assert.equal(summary.optionalRiskResearchFields, 5);
assert.equal(summary.identityFirstSpecies, 157, 'reviewed sp_0201 L240 identity is no longer an identity-first hold; sp_0056 still remains held');
assert.equal(summary.domainExtensionSpecies, 167, 'non-fish catalog objects must be separated from fish identity debt before prioritization');
assert.equal(summary.hardEvidenceCeilingSpecies, 7);
assert.equal(summary.notApplicableSpecies, 11);
assert.equal(summary.otherHoldSpecies, 0);

assert.equal(summary.legacyVisibleBacklogItems, 50);
assert.equal(summary.legacyBacklogImmediateResearchItems, 0, 'L240 predation is an evidence-ceiling hold; remaining soft risk research has companion terminal holds');
assert.equal(summary.legacyBacklogIdentityFirstItems, 37);
assert.equal(summary.legacyBacklogDeferredSpeciesResearchItems, 13);

const decisionReadyDebt = report.items.filter(item => item.lane === 'decision_ready_soft_debt');
assert.equal(decisionReadyDebt.length, 23);
assert.ok(decisionReadyDebt.every(item => item.decisionReady));
assert.ok(decisionReadyDebt.every(item => item.hardDecisionGaps.length === 0), 'decision-ready soft debt must never contain hard-decision gaps');
assert.ok(decisionReadyDebt.every(item => item.immediateResearchFields.length === 0));
assert.equal(
  decisionReadyDebt.reduce((count, item) => count + item.optionalResearchFields.length, 0),
  5,
  'L240 predation remains terminal-unknown while three other soft-risk gaps stay visible',
);

const l240 = decisionReadyDebt.find(item => item.speciesId === 'sp_0201');
assert.ok(l240, 'reviewed L240 identity must route to decision-ready soft debt');
assert.equal(l240.identityReadiness, 'reviewed_direct_identity');
assert.equal(l240.hardDecisionGaps.length, 0);
assert.equal(l240.immediateResearchFields.length, 0, 'L240 soft-risk gaps must not create decision-blocking research');
assert.deepEqual(
  l240.optionalResearchFields.map(field => field.field).sort(),
  ['social_behavior', 'tank_size', 'territoriality'],
);

const identityFirst = report.items.filter(item => item.lane === 'identity_first');
assert.ok(identityFirst.some(item => item.speciesId === 'sp_0056'), 'sp_0056 菠萝鱼 must remain identity-first until Heros trade-name provenance is adjudicated');
assert.ok(identityFirst.every(item => item.hardDecisionGaps.some(field => field.route === 'identity_resolution_required')));
const hardCeilings = report.items.filter(item => item.lane === 'hard_evidence_ceiling');
assert.ok(hardCeilings.every(item => item.hardDecisionGaps.some(field => field.route === 'public_evidence_ceiling')));
const domainExtension = report.items.filter(item => item.lane === 'domain_extension');
assert.ok(domainExtension.every(item => item.lifeType !== 'fish'), 'species-level domain routing must separate non-fish objects before interpreting field-level identity holds');

assert.equal(report.legacyBacklogRouting.length, 50);
const newlyEligible = report.legacyBacklogRouting.filter(item => item.completionEligible);
assert.equal(newlyEligible.length, 0, 'no active completion item is permitted while L240 predation is a field-specific terminal unknown');
assert.ok(newlyEligible.every(item => (
  item.speciesId === 'sp_0201'
  && item.lane === 'decision_ready_soft_debt'
  && item.route === 'species_targeted_research'
)), 'only optional L240 soft-risk rows may be newly completion-eligible');
assert.equal(report.legacyBacklogRouting.filter(item => item.route === 'identity_resolution_required').length, 37);
assert.equal(report.legacyBacklogRouting.filter(item => item.route === 'species_targeted_research').length, 13);

const artifact = JSON.parse(readFileSync('docs/compatibility_research_debt_routing.json', 'utf8')) as ReturnType<typeof buildCompatibilityResearchDebtRoutingReport> & { generatedFrom?: string; generatedAt?: string };
assert.equal(artifact.generatedAt, undefined);
assert.equal(artifact.generatedFrom, 'compatibility_core_field_coverage.json');
assert.equal(artifact.policy, report.policy);
assert.deepEqual(artifact.summary, report.summary);
assert.deepEqual(artifact.items, report.items);
assert.deepEqual(artifact.legacyBacklogRouting, report.legacyBacklogRouting);

console.log('PASS research debt is routed by decision impact rather than raw missing-field count');
console.log('PASS L240 predation has a field-scoped terminal unknown and still cannot create an immediate hard-decision research task');
console.log('PASS identity-first is the dominant current blocker and decision-ready soft debt remains non-blocking');
