import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildAquaM2LicensedFieldBatch } from '../src/services/compatibility/aqua-m2-licensed-field-batch.service';
import { buildReviewedCompatibilityFieldAuthority, assessCompatibilitySpeciesResearchPacket } from '../src/services/compatibility/species-onboarding-research.service';
const read = (path: string): any => JSON.parse(readFileSync(path, 'utf8'));
const diff = read('evaluation/product/aqua-308-professional-licensed-field-diff-20261121.json');
const scope = read('evaluation/product/aqua-b1-b2-gh-and-diet-field-scope-review-20261121.json');
const active = read('evaluation/product/aqua-compatibility-active-professional-evidence-queue-20261118.json');
const result = buildAquaM2LicensedFieldBatch(diff, scope, active, 'noncommercial');
assert.equal(result.totalFishInDiff, 308);
assert.equal(result.candidates.length, 25);
assert.equal(result.targetedSourceDiscovery.exactSpecies.length, 7);
assert.equal(result.targetedSourceDiscovery.variantParentGroups.length, 14);
assert.equal(result.targetedSourceDiscovery.variantParentGroups.reduce((n, x) => n + x.catalogIds.length, 0), 40);
assert.equal(result.targetedSourceDiscovery.existingCatalogSourceLeads.length, 7,
  'reuse the seven existing exact-species catalog diet source URLs before further web discovery');
assert.ok(result.targetedSourceDiscovery.existingCatalogSourceLeads.every(source =>
  source.identityMatchesCatalog && source.originalSourceUrl?.startsWith('https://')
  && source.reviewerEligible === false && source.riskFieldApproval === false
  && source.positivePairPermission === false));
const coralDiet = result.targetedSourceDiscovery.existingCatalogSourceLeads.find(
  source => source.speciesId === 'sp_0186');
assert.ok(coralDiet);
assert.equal(coralDiet.sourceReuseLicenseStatus, 'noncommercial_cc_by_nc_attribution_required');
assert.equal(coralDiet.scopeClass, 'coral_or_anemone_food_not_fish_predation',
  'an exact FishBase adult coral diet fact must not be promoted to fish-eating');
assert.ok(coralDiet.sourceFields.includes('Adult diet'));
const commercialCoral = buildAquaM2LicensedFieldBatch(diff, scope, active, 'commercial')
  .targetedSourceDiscovery.existingCatalogSourceLeads.find(source => source.speciesId === 'sp_0186');
assert.equal(commercialCoral?.sourceReuseLicenseStatus, 'noncommercial_license_ineligible_for_current_mode');
assert.ok(result.targetedSourceDiscovery.existingCatalogSourceLeads
  .filter(source => /Seriously Fish/i.test(source.publisher || ''))
  .every(source => source.sourceReuseLicenseStatus === 'publisher_bulk_facts_reuse_permission_required'));
assert.equal(result.reviewerSubmissions.length, 0, 'no candidate is allowed to skip scientific scope review');
assert.equal(result.countStages.scope_hold, 1, 'only one existing source directly overlaps active field debt');
assert.equal(result.countStages.research_only, 24);
assert.ok(result.candidates.every(x => x.autoPromote === false && x.positivePairAllowed === false));
assert.ok(result.candidates.every(x => x.license.includes('cc_by_nc')));
const commercial = buildAquaM2LicensedFieldBatch(diff, scope, active, 'commercial');
assert.ok(commercial.candidates.every(x => x.stage === 'license_hold'), 'CC BY-NC cannot silently be reused by a commercial release');
const unknown = buildAquaM2LicensedFieldBatch(diff, scope, active, 'unverified');
assert.ok(unknown.candidates.every(x => x.stage === 'license_hold'));
const changedSource = structuredClone(scope);
changedSource.gh.entries[0].primaryPublisherPage.rawHtmlSha256 = null;
const changed = buildAquaM2LicensedFieldBatch(diff, changedSource, active, 'noncommercial');
assert.ok(changed.candidates.find(c => c.taskId === changedSource.gh.entries[0].taskId)
  ?.reasons.includes('publisher_species_page_or_source_sha_missing'));
const fakeScientificApproval = structuredClone(diff);
fakeScientificApproval.independentReviewQueue[0].approved = true;
const spoofed = buildAquaM2LicensedFieldBatch(fakeScientificApproval, scope, active, 'noncommercial');
assert.equal(spoofed.newlyApprovedFields, 0);
assert.ok(spoofed.candidates.every(x => x.autoPromote === false),
  'a JSON candidate approved flag cannot bypass real Field Authority');
const conditionalScope = structuredClone(scope);
const directCandidate = conditionalScope.diet.entries.find((item: any) => item.catalogId === 'sp_0186');
assert.ok(directCandidate, 'real active queue overlap must be traceable');
directCandidate.namedFishPreySpecCodes = ['fixture-only-not-real-species'];
directCandidate.originalStudyRawTextSha256 = 'a'.repeat(64);
directCandidate.originalStudyDirectFishPredationEvidence = true;
directCandidate.originalStudyLifeStagesVerified = true;
const hypotheticalReviewHandoff = buildAquaM2LicensedFieldBatch(diff, conditionalScope, active, 'noncommercial');
assert.equal(hypotheticalReviewHandoff.reviewerSubmissions.length, 1,
  'real batch router must be able to admit a *qualified* reviewer request');
assert.equal(hypotheticalReviewHandoff.reviewerSubmissions[0].speciesId, 'sp_0186');
assert.equal(hypotheticalReviewHandoff.reviewerSubmissions[0].autoPromote, false);
assert.equal(hypotheticalReviewHandoff.newlyApprovedFields, 0);
assert.equal(hypotheticalReviewHandoff.newPositivePairRules, 0);
// The above altered record exists only inside this contract test: there is
// NO verified original paper or newly approved field for actual sp_0186.
const badIdentity = structuredClone(diff);
badIdentity.species.find((x: any) => x.speciesId === 'sp_0186').identityBoundary = 'VARIANT_UNRESOLVED';
const hold = buildAquaM2LicensedFieldBatch(badIdentity, scope, active, 'noncommercial');
assert.equal(hold.candidates.find(c => c.speciesId === 'sp_0186')?.stage, 'identity_hold');
assert.equal(result.independentReviewerInvocations, 0);
assert.equal(result.writesRuntime, false);
assert.equal(result.writesProduction, false);
assert.equal(result.writesCatalogAuthority, false);
// Existing authority must reject an unauthenticated reviewed field bundle:
const fakePacket = assessCompatibilitySpeciesResearchPacket({
  packetId:'not-legal-source',providerId:'test-only',catalogKey:'sp_0186',
  scientificName:'Chaetodon auriga',commonName:'人字蝶',identityStatus:'verified',
  sources:[{id:'unreviewed-diet',title:'Diet observation',publisher:'FishBase',
    url:'https://fishbase.org',sourceType:'curated_husbandry',
    reviewStatus:'draft',contentVerified:false}],
  claims:[{field:'predation',sourceId:'unreviewed-diet',evidenceKind:'direct',
    proposedValue:{targets:['small_fish']},confidence:'medium',
    note:'Diet observation cannot show an aquarium fish prey relationship.'}]
});
assert.throws(() => buildReviewedCompatibilityFieldAuthority(fakePacket, {
  approvedAt: new Date().toISOString(), reviewedSourceIds:['unreviewed-diet'],
  fieldReviews:[{speciesId:'sp_0186',field:'predation',proposedValue:{targets:['small_fish']},
    status:'reviewed',resolution:'supported',confidence:'medium',
    citationIds:['unreviewed-diet'],conflictNotes:[],reviewedAt:new Date().toISOString()}]
}), /missing an exact reviewed decision/i);
// An invented "reviewer-ready" batch file cannot silently send a
// possibly billable model request without a bounded explicit dispatch gate.
const { spawnSync } = await import('node:child_process');
const { mkdtempSync, writeFileSync, rmSync } = await import('node:fs');
const { tmpdir } = await import('node:os');
const { join } = await import('node:path');
const dir = mkdtempSync(join(tmpdir(), 'aqua-m2-reviewer-budget-'));
try {
  const file = join(dir, 'synthetic-not-science.json');
  writeFileSync(file, JSON.stringify({
    ...result,
    independentReviewerWork: [{
      taskId: 'SYNTHETIC_TEST_DO_NOT_DISPATCH', speciesId: 'sp_0186',
      sourceId: 'test-only', field: 'predation', stage: 'ready_for_independent_review',
    }],
  }));
  const blocked = spawnSync(process.execPath, [
    '--import', 'tsx', 'scripts/run-aqua-m2-independent-field-review.ts',
    '--batch=' + file,
  ], { cwd: process.cwd(), encoding: 'utf8', timeout: 25000 });
  assert.notEqual(blocked.status, 0);
  assert.match(blocked.stderr, /AQUA_M2_REVIEWER_DISPATCH_REQUIRES_EXPLICIT_BOUNDED_COST_APPROVAL/,
    'synthetic reviewer-ready input must not automatically call the model');
} finally { rmSync(dir, { recursive: true, force: true }); }
console.log('AQUA_M2_REAL_BATCH_GATE_PASS', JSON.stringify({
  fish:308, candidates:25, exactSpecies:7, variantParentGroups:14,
  sourceScopedHolds:result.countStages.scope_hold, researchOnly:result.countStages.research_only,
  reviewerEligible:0, forgedPromotionRejected:true, commercialBlocked:true, newFacts:0
}));
