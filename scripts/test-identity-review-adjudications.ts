import assert from 'node:assert/strict';
import fs from 'node:fs';

const adjudications = JSON.parse(fs.readFileSync('evaluation/product/identity-review-adjudications.v1.json', 'utf8'));
const targets = JSON.parse(fs.readFileSync('evaluation/product/identity-review-effective-targets.v1.json', 'utf8'));
const markdown = fs.readFileSync('evaluation/product/identity-review-adjudications.v1.md', 'utf8');

assert.equal(adjudications.kind, 'identity_review_adjudications');
assert.equal(adjudications.adjudicationAuthority, 'explicit_user_instruction');
assert.equal(adjudications.policy.longTermHoldIsLaunchBlocking, false);
assert.equal(adjudications.policy.identityBoundaryRemainsFailClosed, true);
assert.equal(adjudications.policy.candidateTaxaRemainHypotheses, true);
assert.equal(adjudications.policy.husbandryProjectionFromHeldIdentityAllowed, false);
assert.equal(adjudications.policy.compatibilityProjectionFromHeldIdentityAllowed, false);
assert.equal(adjudications.policy.reopenOnlyWithNewQualifyingObjectLevelProvenanceOrExplicitCatalogCorrection, true);

assert.deepEqual(adjudications.summary, {
  catalogRows: 28,
  effectiveTargets: 26,
  confirmedIdentities: 1,
  explicitCatalogCorrections: 1,
  longTermHolds: 25,
  failClosedTargets: 25,
  activeLaunchBlockers: 0,
});

assert.equal(adjudications.adjudications.length, 26);
const adjudicatedTargetIds = adjudications.adjudications.map((item: any) => item.targetId).sort();
const effectiveTargetIds = targets.effectiveTargets.map((item: any) => item.targetId).sort();
const activeAdjudicationIds = adjudicatedTargetIds.filter((targetId: string) => !targetId.startsWith('identity-superseded-'));
const supersededAdjudications = adjudications.adjudications.filter((item: any) => item.targetId.startsWith('identity-superseded-'));
assert.deepEqual(activeAdjudicationIds, effectiveTargetIds, 'every current active identity target must have exactly one terminal adjudication');
assert.equal(supersededAdjudications.length, 1, 'historical closure must retain exactly one reviewed-superseded target');
assert.deepEqual(supersededAdjudications[0].speciesIds, ['sp_0201']);

const adjudicatedSpeciesIds = adjudications.adjudications.flatMap((item: any) => item.speciesIds);
const currentTargetSpeciesIds = targets.effectiveTargets.flatMap((item: any) => item.speciesIds);
const supersededSpeciesIds = (targets.supersededByReviewedAuthority ?? []).map((item: any) => item.speciesId);
const historicalTargetSpeciesIds = [...currentTargetSpeciesIds, ...supersededSpeciesIds];
assert.equal(adjudicatedSpeciesIds.length, 28);
assert.equal(new Set(adjudicatedSpeciesIds).size, 28);
assert.deepEqual([...adjudicatedSpeciesIds].sort(), [...historicalTargetSpeciesIds].sort());

const l240 = adjudications.adjudications.find((item: any) => item.speciesIds.length === 1 && item.speciesIds[0] === 'sp_0201');
assert.ok(l240, 'original 26-target cohort must retain the L240 adjudication');
assert.equal(l240.disposition, 'confirmed_identity');
assert.equal(l240.failClosed, false);
assert.equal(l240.resolvedIdentity.scientificName, 'Leporacanthicus galaxias');
assert.equal(l240.resolvedIdentity.variantKey, 'L240 / upper Orinoco form');
assert.deepEqual(l240.resolvedIdentity.sourceIds, [
  'phase2-25-csg-leporacanthicus-galaxias-l240',
  'phase2-25-eschmeyer-leporacanthicus-galaxias',
]);
assert.equal(l240.catalogCorrection.fromScientificName, 'Leporacanthicus cf. galaxias');
assert.equal(l240.catalogCorrection.toScientificName, 'Leporacanthicus galaxias');
assert.equal(l240.reopenRequirement, null);
assert.equal(l240.researchPolicy.authorityWriteAllowed, true);

for (const item of adjudications.adjudications.filter((entry: any) => entry !== l240)) {
  assert.equal(item.disposition, 'long_term_hold', item.targetId);
  assert.equal(item.failClosed, true, item.targetId);
  assert.equal(item.resolvedIdentity, null, item.targetId);
  assert.equal(item.catalogCorrection, null, item.targetId);
  assert.ok(item.decisionReason?.trim(), item.targetId);
  assert.ok(item.reopenRequirement?.trim(), item.targetId);
  assert.equal(item.researchPolicy.automatedResearchAllowed, false, item.targetId);
  assert.equal(item.researchPolicy.automaticPromotionAllowed, false, item.targetId);
  assert.equal(item.researchPolicy.authorityWriteAllowed, false, item.targetId);
  assert.equal(item.researchPolicy.repeatWebResearchWithoutNewProvenanceAllowed, false, item.targetId);
  assert.deepEqual(item.sourceQueueDisposition, ['terminal_unknown_hold'], item.targetId);
}

assert.match(markdown, /Confirmed identities: \*\*1\*\*/);
assert.match(markdown, /Long-term holds: \*\*25\/26 targets/);
assert.match(markdown, /Launch blockers from this lane: \*\*0\*\*/);
assert.equal((markdown.match(/^\| \d+ \| identity-(?:target|superseded)-/gm) ?? []).length, 26);

console.log('identity review adjudications PASS: original 26-target cohort is closed as 1 reviewed L240 identity correction + 25 explicit fail-closed long-term holds; husbandry authority remains independent and launch blockers from this lane stay 0');
