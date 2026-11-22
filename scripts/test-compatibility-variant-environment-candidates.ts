import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { buildCompatibilityTaxonResearchPlan, type CompatibilityTaxonResearchPlanItem } from '../src/services/compatibility/compatibility-field-coverage.service';
import { getCompatibilityVariantFieldResearchPolicy } from '../src/data/compatibilityVariantFieldResearchPolicy';
import { buildCompatibilityVariantEnvironmentCandidateReview, selectCompatibilityVariantEnvironmentResearchJobs } from '../src/services/compatibility/variant-environment-candidate-review.service';

const raw = readFileSync('evaluation/product/compatibility-variant-environment-candidates.v1.json', 'utf8');
const audit = JSON.parse(raw) as {
  version: number;
  kind: string;
  policy: {
    writesAuthority: boolean;
    promotionAllowed: boolean;
    grantsInheritance: boolean;
    exactObjectFieldsExcluded: string[];
  };
  summary: {
    taxonJobs: number;
    variantObjects: number;
    candidateFieldsPerObject: number;
    requestedCandidateSlots: number;
    supportedCandidateSlots: number;
    unresolvedCandidateSlots: number;
    supportedTaxonFacts: number;
    unresolvedTaxonFacts: number;
    exactObjectSlotsExcluded: number;
  };
  jobs: Array<{
    researchKey: string;
    speciesIds: string[];
    objectCount: number;
    fields: Array<{
      field: string;
      status: 'draft_candidate' | 'blocked_by_contract';
      proposedValue: unknown;
      reasonCode?: string;
      evidenceSummary?: string;
      source: { id: string; title: string; publisher: string; url: string; sourceType: string };
    }>;
  }>;
};

const generated = buildCompatibilityVariantEnvironmentCandidateReview();
assert.deepEqual(audit, generated, 'candidate artifact must be generated deterministically from the source-controlled evidence registry and current research plan');

assert.equal(audit.version, 1);
assert.equal(audit.kind, 'compatibility_variant_environment_candidate_review');
assert.equal(audit.policy.writesAuthority, false);
assert.equal(audit.policy.promotionAllowed, false);
assert.equal(audit.policy.grantsInheritance, false);
assert.deepEqual(audit.policy.exactObjectFieldsExcluded, ['adult_size', 'tank_size', 'social_behavior', 'territoriality', 'predation']);
assert.equal(audit.summary.taxonJobs, 0);
assert.equal(audit.summary.variantObjects, 0);
assert.equal(audit.summary.candidateFieldsPerObject, 3);
assert.equal(audit.summary.requestedCandidateSlots, 0);
assert.equal(audit.summary.supportedCandidateSlots, 0);
assert.equal(audit.summary.unresolvedCandidateSlots, 0);
assert.equal(audit.summary.supportedTaxonFacts, 0);
assert.equal(audit.summary.unresolvedTaxonFacts, 0);
assert.equal(audit.summary.exactObjectSlotsExcluded, 0);

const allTaxonResearch = buildCompatibilityTaxonResearchPlan();
const plan = selectCompatibilityVariantEnvironmentResearchJobs(allTaxonResearch);

// Non-empty, synthetic plan fixtures exercise the actual candidate selector.
// A zero-job production backlog alone cannot prove exact-taxon/variant isolation.
const reviewedVariant: CompatibilityTaxonResearchPlanItem['catalogObjects'][number] = {
  speciesId: 'fixture_variant', name: 'Fixture variety', scientificName: 'Fixture species variety',
  gaps: ['water'], baseTaxonCandidateGaps: ['water'], exactObjectEvidenceGaps: [],
  variantResearchPolicyApplied: true, isVariant: true, isExactBaseTaxon: false,
};
const exactBase: CompatibilityTaxonResearchPlanItem['catalogObjects'][number] = {
  ...reviewedVariant,
  speciesId: 'fixture_exact', name: 'Fixture species', scientificName: 'Fixture species',
  variantResearchPolicyApplied: false, isVariant: false, isExactBaseTaxon: true,
};
const mixedGroup: CompatibilityTaxonResearchPlanItem = {
  researchKey: 'Fixture species', baseScientificName: 'Fixture species', priorityScore: 1,
  catalogObjectCount: 2, exactObjectCount: 1, variantObjectCount: 1, unresolvedObjectCount: 0,
  combinedGapFields: ['water'], exactObjectEvidenceGapFields: [],
  requiresVariantBridgeReview: true, canCompleteFromBaseTaxonResearch: true,
  researchDisposition: 'base_taxon_candidate_research_with_variant_bridge',
  promotionPolicy: 'fixture: requires independent field review',
  catalogObjects: [exactBase, reviewedVariant],
};
const exactOnly: CompatibilityTaxonResearchPlanItem = {
  ...mixedGroup, researchKey: 'Fixture exact only', catalogObjects: [exactBase],
  catalogObjectCount: 1, exactObjectCount: 1, variantObjectCount: 0,
  requiresVariantBridgeReview: false, researchDisposition: 'exact_taxon_research',
};
const unresolvedIdentity: CompatibilityTaxonResearchPlanItem = {
  ...mixedGroup, researchKey: 'Fixture unresolved', unresolvedObjectCount: 1,
  researchDisposition: 'identity_resolution_required',
};
const selectedFixtures = selectCompatibilityVariantEnvironmentResearchJobs([
  exactOnly, unresolvedIdentity, mixedGroup,
]);
assert.equal(selectedFixtures.length, 1, 'only reviewed variant research group enters candidate queue');
assert.deepEqual(selectedFixtures[0].catalogObjects.map(item => item.speciesId), ['fixture_variant'],
  'an exact base taxon in the same research group must not leak into variant candidates');
assert.equal(selectedFixtures[0].catalogObjectCount, 1);
assert.equal(selectedFixtures[0].exactObjectCount, 0);
assert.equal(selectedFixtures[0].variantObjectCount, 1);
assert.equal(mixedGroup.catalogObjectCount, 2, 'selection cannot mutate the canonical research plan');
assert.deepEqual(selectCompatibilityVariantEnvironmentResearchJobs([
  { ...mixedGroup, requiresVariantBridgeReview: false },
  { ...mixedGroup, unresolvedObjectCount: 1 },
  { ...mixedGroup, catalogObjects: [{ ...reviewedVariant, variantResearchPolicyApplied: false }] },
]), [], 'no bridge review, unresolved identity, or unreviewed variant policy must fail closed');
assert.equal(plan.length, 0, 'no completion-eligible variant environment jobs remain; exact-taxon research is a separate lane');
assert.equal(allTaxonResearch.length, 0, 'L240 predation is a documented terminal-unknown prey-scope hold, not an automatic taxon-research job');
assert.deepEqual(audit.jobs.map(job => job.researchKey).sort(), plan.map(job => job.researchKey).sort());

let supportedSlots = 0;
let unresolvedSlots = 0;
let supportedTaxonFacts = 0;
let unresolvedTaxonFacts = 0;
for (const job of audit.jobs) {
  const planned = plan.find(item => item.researchKey === job.researchKey);
  assert.ok(planned, job.researchKey + ' must remain a current guarded research job');
  assert.deepEqual(job.speciesIds, planned.catalogObjects.map(item => item.speciesId));
  assert.equal(job.objectCount, job.speciesIds.length);
  assert.deepEqual(job.fields.map(item => item.field), ['water', 'temperature', 'ph']);

  for (const speciesId of job.speciesIds) {
    const policy = getCompatibilityVariantFieldResearchPolicy(speciesId);
    assert.ok(policy, speciesId + ' must retain a reviewed variant research policy');
    assert.deepEqual(policy.baseTaxonCandidateFacts, ['water', 'temperature', 'ph']);
    assert.deepEqual(policy.exactObjectEvidenceFacts, ['adult_size', 'tank_size', 'social_behavior', 'territoriality', 'predation']);
    assert.equal(policy.grantsInheritance, false);
  }

  for (const field of job.fields) {
    assert.ok(/^https:\/\//.test(field.source.url));
    assert.ok(field.source.publisher.length > 0);
    assert.ok(field.source.title.length > 0);
    assert.equal(new Set<string>(audit.policy.exactObjectFieldsExcluded).has(field.field), false);
    if (field.status === 'draft_candidate') {
      assert.notEqual(field.proposedValue, null);
      supportedTaxonFacts += 1;
      supportedSlots += job.objectCount;
    } else {
      assert.equal(field.proposedValue, null);
      assert.ok(field.reasonCode);
      assert.ok(field.evidenceSummary);
      unresolvedTaxonFacts += 1;
      unresolvedSlots += job.objectCount;
    }
  }
}

assert.equal(supportedSlots, audit.summary.supportedCandidateSlots);
assert.equal(unresolvedSlots, audit.summary.unresolvedCandidateSlots);
assert.equal(supportedTaxonFacts, audit.summary.supportedTaxonFacts);
assert.equal(unresolvedTaxonFacts, audit.summary.unresolvedTaxonFacts);
assert.equal(supportedSlots + unresolvedSlots, audit.summary.requestedCandidateSlots);

assert.deepEqual(audit.jobs, [], 'deferred variant evidence must not be emitted as active completion research');

assert.doesNotMatch(raw, /"resumeBundle"|"text"\s*:|"apiKey"|"contentSha256"/, 'draft candidate artifact must not retain raw fetched text, resume bundles, credentials, or content hashes');

console.log('Compatibility variant environment candidates PASS: no completion-eligible variant environment jobs remain; deferred/terminal variant evidence stays outside active research and writes no authority.');
