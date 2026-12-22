import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  buildCompatibilityCoreFieldCoverage,
  buildCompatibilityTaxonResearchPlan,
} from '../src/services/compatibility/compatibility-field-coverage.service';

const audit = JSON.parse(readFileSync('docs/compatibility_decision_audit.json', 'utf8'));
const leverage = audit.leverageQueues;
assert.ok(leverage, 'decision audit must expose leverage queues');

const plan = buildCompatibilityTaxonResearchPlan();
const coverage = buildCompatibilityCoreFieldCoverage();
const rows = new Map(coverage.rows.map(row => [row.speciesId, row]));

const allQueue = leverage.taxonDecisionImpactQueue ?? [];
const eligible = leverage.completionEligibleTaxonQueue ?? [];
const variantEvidence = leverage.variantObjectEvidenceTaxonQueue ?? [];
const blocked = leverage.terminalBlockedTaxonQueue ?? [];
const summary = leverage.taxonQueueSummary;

assert.equal(summary.totalResearchJobs, plan.length);
assert.equal(summary.completionEligibleJobs + summary.variantObjectEvidenceBlockedJobs + summary.terminalBlockedJobs, summary.totalResearchJobs);
assert.equal(
  summary.completionEligibleCatalogObjects + summary.variantObjectEvidenceBlockedCatalogObjects + summary.terminalBlockedCatalogObjects,
  plan.reduce((sum, job) => sum + job.catalogObjectCount, 0),
);
assert.equal(summary.completionEligibleJobs, eligible.length);
assert.equal(summary.variantObjectEvidenceBlockedJobs, variantEvidence.length);
assert.equal(summary.terminalBlockedJobs, blocked.length);
assert.equal(
  summary.completionEligibleCatalogObjects,
  eligible.reduce((sum: number, item: { catalogObjectCount: number }) => sum + item.catalogObjectCount, 0),
);
assert.equal(
  summary.variantObjectEvidenceBlockedCatalogObjects,
  variantEvidence.reduce((sum: number, item: { catalogObjectCount: number }) => sum + item.catalogObjectCount, 0),
);
assert.equal(
  summary.terminalBlockedCatalogObjects,
  blocked.reduce((sum: number, item: { catalogObjectCount: number }) => sum + item.catalogObjectCount, 0),
);


assert.equal(allQueue.length, summary.totalResearchJobs);
assert.deepEqual(allQueue.slice(0, eligible.length), eligible, 'completion-eligible work must lead the queue');
assert.deepEqual(allQueue.slice(eligible.length, eligible.length + variantEvidence.length), variantEvidence, 'variant object-evidence work must remain a distinct middle lane');
assert.deepEqual(allQueue.slice(eligible.length + variantEvidence.length), blocked, 'terminal-blocked work must remain a separate tail queue');
for (const item of variantEvidence) {
  assert.equal(item.completionEligible, false);
  assert.equal(item.variantObjectEvidenceBlocked, true);
  assert.equal(item.canCompleteFromBaseTaxonResearch, false);
  assert.deepEqual(item.combinedGapFields, ['water', 'temperature', 'ph']);
  assert.deepEqual(item.exactObjectEvidenceGapFields, ['adult_size', 'tank_size', 'social_behavior', 'territoriality', 'predation']);
}

for (const item of eligible) {
  assert.equal(item.completionEligible, true);
  assert.equal(item.terminalGapInstances, 0);
  const job = plan.find(candidate => candidate.researchKey === item.researchKey);
  assert.ok(job, 'eligible queue item must resolve to a taxon research job: ' + item.researchKey);
  assert.ok(job.catalogObjects.every(object => (rows.get(object.speciesId)?.terminalGapCount ?? 0) === 0));
}

for (const item of blocked) {
  assert.equal(item.completionEligible, false);
  assert.ok(item.terminalGapInstances > 0);
}

const maxEligibleImpact = eligible.reduce((max: number, item: { affectedUnknownPairs: number }) => Math.max(max, item.affectedUnknownPairs), 0);
const fastLane = eligible.filter((item: { affectedUnknownPairs: number; gapInstances: number; nearReadyCatalogObjects: number }) => (
  item.affectedUnknownPairs === maxEligibleImpact
  && item.affectedUnknownPairs > 0
  && item.gapInstances === 1
  && item.nearReadyCatalogObjects > 0
));
const hasNearReadySingleGapWork = eligible.some((item: { affectedUnknownPairs: number; gapInstances: number; nearReadyCatalogObjects: number }) => (
  item.affectedUnknownPairs > 0
  && item.gapInstances === 1
  && item.nearReadyCatalogObjects > 0
));
if (hasNearReadySingleGapWork) {
  assert.ok(fastLane.length > 0, 'current decision-impact audit must surface high-impact near-ready single-gap taxa when such work exists');
  assert.deepEqual(
    eligible.slice(0, fastLane.length).map((item: { researchKey: string }) => item.researchKey),
    fastLane.map((item: { researchKey: string }) => item.researchKey),
    'highest-impact near-ready single-gap taxa must lead the completion-eligible queue dynamically',
  );
} else {
  assert.equal(fastLane.length, 0, 'Fast Lane must be empty when there is no actionable near-ready single-gap research');
}
for (const item of fastLane) {
  assert.equal(item.impactPerGap, item.affectedUnknownPairs, 'single-gap Fast Lane impact-per-gap must track the current dynamic pair impact');
}

const hemigrammusRodwayiRow = rows.get('sp_0362');
assert.ok(hemigrammusRodwayiRow, 'Hemigrammus rodwayi coverage row must remain observable');
assert.equal(hemigrammusRodwayiRow.actionableGapCount, 0, 'reviewed Hemigrammus rodwayi authority must not re-enter ordinary research');
assert.equal(hemigrammusRodwayiRow.terminalGapCount, 0, 'exact-taxon reviewed behavior authority must clear the former terminal behavior holds');
assert.deepEqual(
  ['social_behavior', 'territoriality', 'predation'].filter(field => hemigrammusRodwayiRow.fields[field]?.disposition === 'ready'),
  ['social_behavior', 'territoriality', 'predation'],
);
assert.equal(plan.find(item => item.researchKey === 'Hemigrammus rodwayi'), undefined, 'completed Hemigrammus rodwayi authority must stay out of the actionable taxon research plan');
assert.equal(blocked.find((item: { researchKey: string }) => item.researchKey === 'Hemigrammus rodwayi'), undefined, 'completed work must not remain in the blocked research queue');

assert.equal(audit.fullyInformedUnknownPairs, 0, 'fully informed compatibility pairs must never collapse to UNKNOWN');
assert.equal(audit.systemGapPairs, 0, 'complete-input pair audit must not contain unexplained system-gap UNKNOWN results');
assert.equal(audit.unknownReasons?.system_gap, 0, 'all UNKNOWN outcomes must map to an explicit product/evidence boundary');
assert.equal(audit.unknownReasons?.missing_species_fact, 0, 'internal species-review backlog must never surface as a user-facing UNKNOWN');
assert.equal(audit.unknownReasons?.missing_user_input, 0, 'complete synthetic tank inputs must not be mislabeled as missing user input');
assert.equal(
  (audit.unknownReasons?.unresolved_identity || 0) + (audit.unknownReasons?.public_evidence_insufficient || 0)
    + (audit.unknownReasons?.positive_admission_proof_missing || 0) + (audit.unknownReasons?.reviewed_field_hold || 0),
  audit.statuses?.insufficient_data,
  'every UNKNOWN must be explained by a concrete reviewed or affirmative-admission boundary',
);

const proofPatterns = Object.entries(audit.admissionProofPatterns || {});
assert.ok(proofPatterns.length > 0);
assert.equal(proofPatterns.reduce((n, [,count])=>n+Number(count),0),audit.unknownReasons.positive_admission_proof_missing);
for (const [pattern] of proofPatterns) {
  const codes = pattern.split('|');
  assert.ok(codes.includes('positive_pair_direct_evidence_missing'));
  assert.ok(codes.every(code=>['positive_pair_direct_evidence_missing','positive_life_stage_unverified','positive_tank_water_unverified','positive_species_risk_fields_unverified'].includes(code)));
}
const heldIds=Object.keys(audit.reviewedFieldHoldSpecies || {}).sort();
assert.deepEqual(heldIds,['sp_0266','sp_0411']);
for(const id of heldIds) {
  const ph=rows.get(id)?.fields.ph;
  assert.equal(ph?.status,'reviewed_unknown');
  assert.equal(ph?.disposition,'terminal_hold');
  assert.equal(ph?.reasonCode,'reviewed_inheritance_not_allowed');
  assert.ok(ph?.evidenceIds.length);
}
assert.ok(audit.unknownReasons.reviewed_field_hold>0);
assert.ok(Object.values(audit.reviewedFieldHoldSpecies).reduce((n:number,count)=>n+Number(count),0)>=audit.unknownReasons.reviewed_field_hold);
console.log(
  'Compatibility decision-impact queue PASS:',
  JSON.stringify({
    total: summary.totalResearchJobs,
    completionEligible: summary.completionEligibleJobs,
    variantObjectEvidenceBlocked: summary.variantObjectEvidenceBlockedJobs,
    terminalBlocked: summary.terminalBlockedJobs,
    completionEligibleCatalogObjects: summary.completionEligibleCatalogObjects,
    terminalBlockedCatalogObjects: summary.terminalBlockedCatalogObjects,
    fastLane: fastLane.map((item: { researchKey: string }) => item.researchKey),
  }),
);
