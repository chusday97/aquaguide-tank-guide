import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GENERIC_COMPATIBILITY_ONBOARDING_REQUIRED_FACTS } from '../packages/contracts/src';
import { fishData } from '../src/data/fishData';
import { getReviewedCompatibilityProfileForFish } from '../src/data/compatibilityEvidence';
import { getApprovedCatalogFieldReviews } from '../src/data/catalogFieldReviews';
import { getKnowledgeEvidenceCeilings } from '../src/data/knowledgeEvidenceCeilings';
import { getLifeType } from '../src/modules/species/species.service';
import { resolveKnowledgeSources } from '../src/modules/knowledge/knowledgeSources';
import {
  buildCompatibilityCoreFieldCoverage,
  buildCompatibilityFastLaneResearchPackets,
  buildCompatibilityTaxonResearchPlan,
  isCompatibilityResearchGapCompletionEligible,
} from '../src/services/compatibility/compatibility-field-coverage.service';
import { buildCompatibilityVariantExactEvidenceQueue } from '../src/services/compatibility/variant-exact-evidence-queue.service';
import { buildCompatibilityGenusAuthorityResearchPlan } from '../src/services/compatibility/taxon-authority-research.service';

const { rows, summary, backlog } = buildCompatibilityCoreFieldCoverage();
const fastLanePackets = buildCompatibilityFastLaneResearchPackets();
const taxonResearchPlan = buildCompatibilityTaxonResearchPlan();
const genusAuthorityResearchPlan = buildCompatibilityGenusAuthorityResearchPlan();
const variantExactEvidenceQueue = buildCompatibilityVariantExactEvidenceQueue();
const fields = [...GENERIC_COMPATIBILITY_ONBOARDING_REQUIRED_FACTS];
assert.equal(rows.length, fishData.length);
assert.equal(rows.length, 486);
assert.deepEqual(summary.coreFields, fields);
assert.ok(summary.runtimeReviewedProfileSpecies >= 101);
assert.ok(summary.coreFieldCompleteSpecies >= summary.genericOnboardingReadySpecies);
assert.ok(summary.oneFieldGapSpecies > 0);
assert.ok(summary.genericOnboardingReadySpecies >= 43, 'High-yield source-first coverage should preserve at least 43 fully sourced generic-ready profiles');
assert.equal(summary.decisionReadySpecies, 144, 'reviewed L240 joins decision-ready after its audited identity and four hard facts; sp_0056 remains held');
assert.equal(summary.decisionReadyButRiskIncompleteSpecies, 23, 'reviewed L240 joins the decision-ready cohort while four optional soft-risk gaps remain');
assert.equal(summary.hardDecisionHeldSpecies, 164, 'hard-decision held cohort drops by one after reviewed L240 resolution');
const profilelessHardReady = rows.find(row => row.speciesId === 'sp_0047');
assert.ok(profilelessHardReady, 'Pseudobagrus regression fixture must remain in catalog coverage');
assert.equal(profilelessHardReady.reviewedProfile, 'none');
assert.equal(profilelessHardReady.identityReadiness, 'reviewed_direct_identity');
assert.equal(profilelessHardReady.decisionReady, true, 'reviewed identity plus water/temperature/adult-size authority must be enough for a usable decision without a hand-authored Compatibility profile');
assert.ok(summary.decisionReadySpecies > summary.genericOnboardingReadySpecies, 'decision-ready coverage must exceed strict generic 8/8 readiness');
assert.equal(summary.fishCompatibilityDomainSpecies, 308, 'fish Compatibility scope should contain only fish-domain catalog objects');
const unresolvedFishIdentityRows = rows.filter(row => row.lifeType === 'fish'
  && row.identityReadiness === 'unresolved_identity');
assert.equal(summary.fishIdentityHeldSpecies, unresolvedFishIdentityRows.length,
  'fish identity holds count unresolved objects, not new unreviewed catalog candidates');
assert.equal(summary.fishIdentityHeldSpecies, 94,
  'current unresolved identity cohort has three additional protected objects vs prior 91');
assert.equal(rows.filter(row => row.lifeType === 'fish'
  && row.identityReadiness === 'unreviewed_new_object').length, 55,
  'unreviewed new catalog objects are tracked separately and not treated as reviewed');
assert.equal(summary.unsupportedDomainSpecies, 167, 'unsupported-domain objects must not inflate fish identity debt');assert.deepEqual(summary.unsupportedDomainSpeciesByLifeType, {
  plant: 66,
  invertebrate: 48,
  coral: 43,
  reptile: 10,
});
assert.equal(
  summary.domainOrIdentityHeldSpecies,
  summary.fishIdentityHeldSpecies + summary.unsupportedDomainSpecies,
  'legacy aggregate hold metric must equal fish identity holds plus unsupported-domain objects',
);
assert.equal(summary.visibleResearchDebtFields, backlog.length, 'visible research debt must equal the field backlog ledger');
assert.equal(summary.visibleResearchDebtFields, 47,
  'three additional identity-held fish remove three source-only soft-risk opportunities');
assert.equal(summary.completionEligibleResearchDebtFields, 0);
assert.equal(summary.deferredResearchDebtFields, 47);
assert.equal(summary.activeCompletionResearchDebtFields, 0);
assert.equal(summary.deferredResearchOpportunityFields, 47);
assert.equal(summary.deferredResearchOpportunitySpecies, 45);
assert.equal(summary.hardDecisionResearchDebtFields, 0, 'source expansion cannot bypass hard decisions');
assert.equal(summary.softRiskDiscoveryResearchDebtFields, 47);
assert.equal(summary.predationRiskDiscoveryFields, 44);
assert.equal(summary.predationRiskDiscoveryHardReadySpecies, 6);
assert.equal(summary.predationRiskDiscoveryVariantIdentityHeldSpecies, 37,
  'identity-held fish must not be queued for unsupported predation research');
assert.equal(summary.predationRiskDiscoveryOtherHardHeldSpecies, 1);
assert.equal(backlog.filter(item => item.decisionImpact === 'hard_decision_blocker').length, 0);
assert.equal(backlog.filter(item => item.decisionImpact === 'soft_risk_discovery').length, 47);
assert.equal(
  isCompatibilityResearchGapCompletionEligible('temperature', ['predation']),
  true,
  'a soft terminal predation ceiling must not defer future hard temperature research',
);
assert.equal(
  isCompatibilityResearchGapCompletionEligible('adult_size', ['territoriality', 'tank_size']),
  true,
  'soft terminal behavior/space ceilings must not block hard adult-size completion',
);
assert.equal(
  isCompatibilityResearchGapCompletionEligible('temperature', ['water']),
  false,
  'another hard terminal field must still hold hard-decision completion',
);
assert.equal(
  isCompatibilityResearchGapCompletionEligible('predation', ['territoriality']),
  false,
  'soft risk-discovery completion remains conservative when companion soft fields are terminal',
);

for (const speciesId of ['sp_0017','sp_0018','sp_0020','sp_0045','sp_0048','sp_0050','sp_0053','sp_0057','sp_0058','sp_0114','sp_0126','sp_0131','sp_0133','sp_0140','sp_0181','sp_0184','sp_0197','sp_0202','sp_0214','sp_0218','sp_0440','sp_0443','sp_0445','sp_0446','sp_0447','sp_0448','sp_0449','sp_0451','sp_0469']) {
  const row = rows.find(item => item.speciesId === speciesId);
  const fish = fishData.find(item => item.id === speciesId);
  const profile = fish ? getReviewedCompatibilityProfileForFish(fish) : undefined;
  assert.equal(row?.genericOnboardingReady, true, `${speciesId} should be promoted only from already-reviewed 8/8 field authority`);
  assert.ok(profile);
  const citationIds = new Set(profile.citations.map(source => source.id));
  for (const field of fields) {
    assert.ok(row?.fields[field].evidenceIds.length, `${speciesId}/${field} must retain field-level provenance`);
    assert.ok(row?.fields[field].evidenceIds.every(id => citationIds.has(id)), `${speciesId}/${field} evidence must already be contained in the reviewed Profile citations before requiredFacts sync`);
  }
}
assert.equal(rows.find(row => row.speciesId === 'sp_0015')?.fields.predation.status, 'reviewed_supported');
assert.equal(rows.find(row => row.speciesId === 'sp_0059')?.fields.predation.status, 'reviewed_supported');
assert.equal(rows.find(row => row.speciesId === 'sp_0441')?.fields.predation.status, 'reviewed_neutral_or_negative');
assert.equal(rows.find(row => row.speciesId === 'sp_0450')?.fields.predation.status, 'reviewed_supported');
assert.equal(rows.find(row => row.speciesId === 'sp_0050')?.fields.tank_size.status, 'reviewed_supported');
assert.equal(rows.find(row => row.speciesId === 'sp_0214')?.fields.predation.status, 'reviewed_neutral_or_negative');
for (const speciesId of ['sp_0018','sp_0058','sp_0121','sp_0122','sp_0123','sp_0181','sp_0200','sp_0202','sp_0440','sp_0449']) {
  assert.equal(rows.find(row => row.speciesId === speciesId)?.fields.predation.status, 'reviewed_neutral_or_negative', `${speciesId} should only close predation from reviewed diet + tankmate/community evidence`);
}
const pineappleIdentityHold = rows.find(row => row.speciesId === 'sp_0056');
assert.ok(pineappleIdentityHold);
assert.equal(pineappleIdentityHold.identityReadiness, 'unresolved_identity');
assert.equal(pineappleIdentityHold.genericOnboardingReady, false);
assert.equal(pineappleIdentityHold.decisionReady, false);
assert.equal(pineappleIdentityHold.authoritativeFieldCount, 0);
assert.equal(pineappleIdentityHold.terminalGapCount, 8);
assert.ok(fields.every(field => pineappleIdentityHold.fields[field].status === 'missing_identity_or_domain'));
assert.ok(fields.every(field => pineappleIdentityHold.fields[field].reasonCode === 'trade_name_taxon_ambiguous'));

const rowOf = (speciesId: string) => rows.find(row => row.speciesId === speciesId);
assert.equal(rowOf('sp_0445')?.genericOnboardingReady, true);
assert.equal(rowOf('sp_0445')?.authoritativeFieldCount, 8);
assert.equal(rowOf('sp_0216')?.genericOnboardingReady, true, 'same-taxon Golden Cobra alias should reuse reviewed Channa aurantimaculata authority');
assert.equal(rowOf('sp_0216')?.authoritativeFieldCount, 8);
const redGrassGoldfish = rowOf('sp_0162');
assert.ok(redGrassGoldfish);
assert.equal(redGrassGoldfish.genericOnboardingReady, true);
assert.equal(redGrassGoldfish.authoritativeFieldCount, 8);
assert.equal(redGrassGoldfish.actionableGapCount, 0);
assert.equal(redGrassGoldfish.terminalGapCount, 0);
assert.equal(redGrassGoldfish.reviewedProfile, 'field_review_derived');
assert.ok(fields.every(field => redGrassGoldfish.fields[field].disposition === 'ready'));
const variantExpectations = {
  sp_0065: { authoritative: [...fields], unresolved: [], genericReady: true, profile: 'field_review_derived' },
  sp_0066: { authoritative: ['water', 'temperature', 'ph', 'adult_size', 'tank_size', 'social_behavior', 'predation'], unresolved: ['territoriality'], genericReady: false, profile: 'none' },
  sp_0067: { authoritative: [...fields], unresolved: [], genericReady: true, profile: 'field_review_derived' },
  sp_0068: { authoritative: ['water', 'temperature', 'ph', 'adult_size', 'tank_size', 'social_behavior', 'predation'], unresolved: ['territoriality'], genericReady: false, profile: 'none' },
  sp_0143: { authoritative: [...fields], unresolved: [], genericReady: true, profile: 'field_review_derived' },
  sp_0144: { authoritative: ['water', 'temperature', 'ph', 'adult_size', 'tank_size', 'social_behavior', 'predation'], unresolved: ['territoriality'], genericReady: false, profile: 'none' },
  sp_0155: { authoritative: ['water', 'temperature', 'ph', 'adult_size', 'tank_size', 'social_behavior'], unresolved: ['territoriality', 'predation'], genericReady: false, profile: 'none' },
  sp_0361: { authoritative: ['water', 'temperature', 'ph', 'adult_size', 'tank_size', 'social_behavior', 'predation'], unresolved: ['territoriality'], genericReady: false, profile: 'none' },
} as const;
for (const [speciesId, expected] of Object.entries(variantExpectations)) {
  const row = rowOf(speciesId);
  assert.ok(row);
  assert.equal(row.genericOnboardingReady, expected.genericReady, `${speciesId} generic readiness must track exact reviewed 8/8 authority`);
  assert.equal(row.authoritativeFieldCount, expected.authoritative.length);
  assert.equal(row.actionableGapCount, 0);
  assert.equal(row.terminalGapCount, expected.unresolved.length);
  assert.equal(row.reviewedProfile, expected.profile);
  for (const field of expected.authoritative) assert.equal(row.fields[field].disposition, 'ready', `${speciesId}/${field} should be closed by exact-variant evidence`);
  for (const field of expected.unresolved) {
    assert.equal(row.fields[field].status, 'reviewed_unknown', `${speciesId}/${field} must remain unknown rather than guessed`);
    assert.equal(row.fields[field].disposition, 'terminal_hold', `${speciesId}/${field} must stop repeated ordinary research after two empty discovery rounds`);
    assert.equal(row.fields[field].authoritySource, 'variant_evidence_ceiling');
    assert.equal(row.fields[field].reasonCode, 'variant_exact_object_research_exhausted');
  }
}
assert.equal(rowOf('sp_0014')?.fields.tank_size.status, 'reviewed_supported');
assert.equal(rowOf('sp_0014')?.fields.social_behavior.status, 'reviewed_supported');
assert.equal(rowOf('sp_0443')?.fields.tank_size.status, 'reviewed_supported');
assert.equal(rowOf('sp_0443')?.fields.social_behavior.status, 'reviewed_supported');
assert.equal(rowOf('sp_0443')?.fields.territoriality.status, 'reviewed_neutral_or_negative');
assert.equal(rowOf('sp_0443')?.fields.predation.status, 'reviewed_neutral_or_negative');
assert.equal(rowOf('sp_0444')?.fields.territoriality.status, 'reviewed_supported');
assert.equal(rowOf('sp_0446')?.fields.adult_size.status, 'reviewed_supported');
assert.equal(rowOf('sp_0446')?.fields.territoriality.status, 'reviewed_supported');
assert.equal(rowOf('sp_0446')?.fields.predation.status, 'reviewed_supported');
assert.equal(rowOf('sp_0447')?.fields.tank_size.status, 'reviewed_supported');
assert.equal(rowOf('sp_0447')?.fields.territoriality.status, 'reviewed_supported');
assert.equal(rowOf('sp_0447')?.genericOnboardingReady, true);
assert.equal(rowOf('sp_0197')?.fields.predation.status, 'reviewed_neutral_or_negative');
assert.equal(rowOf('sp_0197')?.genericOnboardingReady, true);
for (const field of ['ph', 'tank_size', 'social_behavior', 'territoriality', 'predation'] as const) assert.equal(rowOf('sp_0451')?.fields[field].status, 'reviewed_supported');
assert.equal(rowOf('sp_0451')?.genericOnboardingReady, true);
assert.equal(rowOf('sp_0140')?.genericOnboardingReady, true);
assert.equal(rowOf('sp_0140')?.fields.ph.status, 'reviewed_supported');
assert.equal(rowOf('sp_0140')?.fields.predation.status, 'reviewed_supported');
assert.equal(rowOf('sp_0181')?.fields.territoriality.status, 'reviewed_supported');
assert.equal(rowOf('sp_0449')?.fields.territoriality.status, 'reviewed_supported');
assert.equal(rowOf('sp_0012')?.fields.predation.status, 'reviewed_neutral_or_negative');
assert.equal(rowOf('sp_0468')?.fields.predation.status, 'reviewed_neutral_or_negative');
assert.equal(rowOf('sp_0139')?.fields.predation.status, 'reviewed_supported');
assert.equal(rowOf('sp_0184')?.genericOnboardingReady, true);
for (const field of ['temperature', 'ph', 'adult_size', 'predation'] as const) assert.ok(['reviewed_supported', 'reviewed_neutral_or_negative'].includes(rowOf('sp_0184')?.fields[field].status ?? ''));
assert.equal(rowOf('sp_0218')?.genericOnboardingReady, true);
assert.equal(rowOf('sp_0218')?.fields.territoriality.status, 'reviewed_supported');
assert.equal(rowOf('sp_0218')?.fields.predation.status, 'reviewed_neutral_or_negative');
assert.equal(rowOf('sp_0187')?.fields.adult_size.status, 'reviewed_supported', 'Chrysiptera adult size may close only from the reviewed exact-taxon Fishipedia page, not the older AI-generated migration page');
assert.equal(rowOf('sp_0187')?.fields.tank_size.status, 'reviewed_supported', 'Chrysiptera tank size may close only from the reviewed exact-taxon Fishipedia maintenance recommendation, not the older AI-generated migration page');
assert.equal(rowOf('sp_0187')?.genericOnboardingReady, true, 'Chrysiptera becomes generic-ready only after both verified numeric gaps are source-reviewed');
assert.equal(rowOf('sp_0057')?.fields.tank_size.status, 'reviewed_supported');
assert.equal(rowOf('sp_0057')?.fields.predation.status, 'reviewed_neutral_or_negative');
assert.equal(rowOf('sp_0057')?.authoritativeFieldCount, 8);
for (const speciesId of ['sp_0103', 'sp_0104', 'sp_0116', 'sp_0283']) {
  assert.equal(rowOf(speciesId)?.fields.tank_size.status, 'reviewed_supported', `${speciesId} should inherit only the exact reviewed 200 cm base-taxon tank-length minimum`);
  assert.equal(rowOf(speciesId)?.fields.territoriality.status, 'reviewed_supported', `${speciesId} territoriality must require the new explicit Scleropages territoriality source plus its reviewed taxon/variant bridge`);
}
assert.equal(rowOf('sp_0447')?.fields.social_behavior.status, 'reviewed_supported');
assert.equal(rowOf('sp_0447')?.fields.predation.status, 'reviewed_neutral_or_negative');
assert.equal(rowOf('sp_0013')?.fields.social_behavior.status, 'reviewed_supported', 'later reviewed Otocinclus group evidence must supersede the older field-level reviewed_unknown');
assert.equal(rowOf('sp_0013')?.fields.social_behavior.authoritySource, 'catalog_field_review');
assert.equal(rowOf('sp_0013')?.fields.territoriality.status, 'reviewed_neutral_or_negative', 'explicit reviewed non-territorial Otocinclus evidence must supersede the older reviewed_unknown');
assert.equal(rowOf('sp_0013')?.fields.territoriality.authoritySource, 'catalog_field_review');
assert.equal(rowOf('sp_0013')?.fields.predation.status, 'reviewed_neutral_or_negative', 'exact Otocinclus tankmate-harm evidence must close fish predation without relying on diet inference');

const approvedValue = (speciesId: string, field: string) => getApprovedCatalogFieldReviews(speciesId).find(review => review.field === field)?.proposedValue;
assert.deepEqual(approvedValue('sp_0014', 'tank_size'), { liters: 72, lengthCm: 80 });
assert.deepEqual(approvedValue('sp_0014', 'social_behavior'), { mode: 'group', minimumGroupSize: 4 });
assert.deepEqual(approvedValue('sp_0443', 'social_behavior'), { mode: 'group', minimumGroupSize: 6 });
assert.deepEqual(approvedValue('sp_0443', 'territoriality'), { traits: [] });
assert.deepEqual(approvedValue('sp_0446', 'territoriality'), { traits: ['breeding_male_territoriality'] });
assert.deepEqual(approvedValue('sp_0451', 'tank_size'), { liters: 540, lengthCm: 150 });
assert.deepEqual(approvedValue('sp_0181', 'social_behavior'), { mode: 'group', minimumGroupSize: 5 });
assert.deepEqual(approvedValue('sp_0062', 'social_behavior'), { mode: 'group', minimumGroupSize: 6 });
assert.deepEqual(approvedValue('sp_0184', 'temperature'), { min: 24, max: 28 });
assert.deepEqual(approvedValue('sp_0184', 'ph'), { min: 8.1, max: 8.4 });
assert.deepEqual(approvedValue('sp_0184', 'adult_size'), { min: null, max: 10 });
assert.deepEqual(approvedValue('sp_0187', 'adult_size'), { min: null, max: 8 });
assert.deepEqual(approvedValue('sp_0187', 'tank_size'), { liters: 200, lengthCm: null });
assert.deepEqual(approvedValue('sp_0218', 'social_behavior'), { mode: 'group', minimumGroupSize: 8 });
assert.deepEqual(approvedValue('sp_0057', 'tank_size'), { liters: 250, lengthCm: null });
assert.deepEqual(approvedValue('sp_0057', 'predation'), { targets: [] });
assert.deepEqual(approvedValue('sp_0156', 'predation'), { targets: [] });
assert.equal(rowOf('sp_0156')?.genericOnboardingReady, true);
for (const speciesId of ['sp_0103', 'sp_0104', 'sp_0116', 'sp_0283']) {
  assert.deepEqual(approvedValue(speciesId, 'tank_size'), { liters: null, lengthCm: 200 }, `${speciesId} must not invent a tank-volume minimum`);
}
assert.deepEqual(approvedValue('sp_0447', 'social_behavior'), { mode: 'group', minimumGroupSize: null });
assert.deepEqual(approvedValue('sp_0447', 'predation'), { targets: [] });
assert.deepEqual(approvedValue('sp_0447', 'territoriality'), { traits: ['breeding_territoriality'] });
assert.deepEqual(approvedValue('sp_0451', 'territoriality'), { traits: ['territorial', 'territory_defense'] });
assert.deepEqual(approvedValue('sp_0197', 'predation'), { targets: [] });
assert.deepEqual(approvedValue('sp_0438', 'territoriality'), { traits: ['male_conspecific_territoriality'] });
assert.equal(rowOf('sp_0438')?.genericOnboardingReady, true, 'reviewed swordtail territoriality plus existing reviewed tank-size/predation authority should complete the generic onboarding contract');
assert.deepEqual(
  resolveKnowledgeSources([
    'australian-government-xiphophorus-hellerii-territoriality',
    'fishbase-xiphophorus-hellerii-male-aggression',
  ]).map(source => source.id).sort(),
  [
    'australian-government-xiphophorus-hellerii-territoriality',
    'fishbase-xiphophorus-hellerii-male-aggression',
  ].sort(),
  'new exact-taxon swordtail territoriality evidence must resolve to source metadata',
);
assert.deepEqual(approvedValue('sp_0013', 'tank_size'), { liters: 60, lengthCm: null });
assert.deepEqual(approvedValue('sp_0013', 'social_behavior'), { mode: 'group', minimumGroupSize: 6 });
assert.deepEqual(approvedValue('sp_0013', 'territoriality'), { traits: [] });
assert.deepEqual(approvedValue('sp_0013', 'predation'), { targets: [] }, 'direct exact-taxon tankmate-harm evidence must close Otocinclus fish-predation authority');
assert.equal(rowOf('sp_0013')?.fields.tank_size.status, 'reviewed_supported');
assert.equal(rowOf('sp_0013')?.fields.predation.status, 'reviewed_neutral_or_negative');
assert.equal(rowOf('sp_0013')?.actionableGapCount, 0);
assert.equal(rowOf('sp_0013')?.authoritativeFieldCount, 8);
assert.equal(rowOf('sp_0013')?.genericOnboardingReady, true);

// L240: evidence-ceiling UNKNOWN prey scope must not become a no-predation finding.
const l240Coverage = rowOf('sp_0201');
assert.ok(l240Coverage);
assert.equal(l240Coverage.identityReadiness, 'reviewed_direct_identity');
assert.equal(l240Coverage.decisionReady, true);
assert.equal(l240Coverage.genericOnboardingReady, false);
assert.equal(l240Coverage.fields.predation.status, 'reviewed_unknown');
assert.equal(l240Coverage.fields.predation.disposition, 'terminal_hold');
assert.equal(l240Coverage.fields.predation.authoritySource, 'evidence_ceiling');
assert.equal(l240Coverage.fields.predation.reasonCode, 'species_fish_predation_not_established');
assert.equal(getApprovedCatalogFieldReviews('sp_0201').find(review => review.field === 'predation'), undefined);
const l240Ceiling = getKnowledgeEvidenceCeilings('sp_0201').find(item => item.field === 'predation');
assert.ok(l240Ceiling);
assert.equal(l240Ceiling.researchDisposition, 'terminal_unknown_hold');
assert.equal(l240Ceiling.sourceIds.length, 4);
assert.deepEqual(
  resolveKnowledgeSources(l240Ceiling.sourceIds).map(source => source.id).sort(),
  [...l240Ceiling.sourceIds].sort(),
);
assert.deepEqual(
  resolveKnowledgeSources(['fishipedia-otocinclus-vittatus-direct-husbandry']).map(source => source.id),
  ['fishipedia-otocinclus-vittatus-direct-husbandry'],
  'new exact-taxon Otocinclus evidence must resolve to source metadata',
);
assert.deepEqual(approvedValue('sp_0112', 'tank_size'), { liters: 50, lengthCm: null });
assert.deepEqual(approvedValue('sp_0115', 'temperature'), { min: 24, max: 27 });
assert.deepEqual(approvedValue('sp_0115', 'ph'), { min: 5.3, max: 6.5 });
assert.deepEqual(approvedValue('sp_0115', 'tank_size'), { liters: 50, lengthCm: null });
assert.deepEqual(approvedValue('sp_0112', 'social_behavior'), { mode: 'group', minimumGroupSize: 6 });
assert.deepEqual(approvedValue('sp_0112', 'territoriality'), { traits: [] });
assert.deepEqual(approvedValue('sp_0112', 'predation'), { targets: [] });
assert.equal(rowOf('sp_0112')?.authoritativeFieldCount, 8);
assert.equal(rowOf('sp_0112')?.genericOnboardingReady, true);
assert.deepEqual(
  resolveKnowledgeSources(['aquaristatlas-poropanchax-normani-behavior-phase2-05']).map(source => source.id),
  ['aquaristatlas-poropanchax-normani-behavior-phase2-05'],
  'new exact-taxon Poropanchax behavior evidence must resolve to source metadata',
);
assert.deepEqual(approvedValue('sp_0115', 'social_behavior'), { mode: 'group', minimumGroupSize: 8 });
assert.deepEqual(approvedValue('sp_0115', 'territoriality'), { traits: [] });
assert.deepEqual(approvedValue('sp_0115', 'predation'), { targets: [] });
assert.equal(rowOf('sp_0115')?.authoritativeFieldCount, 8);
assert.equal(rowOf('sp_0115')?.genericOnboardingReady, true);
assert.deepEqual(
  resolveKnowledgeSources(['seriouslyfish-hyphessobrycon-amapaensis-behavior-phase2-05']).map(source => source.id),
  ['seriouslyfish-hyphessobrycon-amapaensis-behavior-phase2-05'],
  'new exact-taxon Amapá tetra behavior evidence must resolve to source metadata',
);
assert.deepEqual(approvedValue('sp_0362', 'temperature'), { min: 24, max: 28 });
assert.deepEqual(approvedValue('sp_0362', 'ph'), { min: 6, max: 6.5 });
assert.deepEqual(approvedValue('sp_0362', 'adult_size'), { min: null, max: 5 });
assert.deepEqual(approvedValue('sp_0362', 'tank_size'), { liters: 80, lengthCm: null });
assert.equal(approvedValue('sp_0362', 'water'), undefined, 'Hemigrammus rodwayi freshwater authority must remain unresolved until the exact source states it directly');
assert.deepEqual(approvedValue('sp_0134', 'water'), 'freshwater');
assert.deepEqual(approvedValue('sp_0134', 'temperature'), { min: 26, max: 30 });
assert.deepEqual(approvedValue('sp_0134', 'ph'), { min: 5.5, max: 7.5 });
assert.deepEqual(approvedValue('sp_0134', 'adult_size'), { min: null, max: 5 });
assert.deepEqual(approvedValue('sp_0134', 'tank_size'), { liters: 60, lengthCm: null });
assert.deepEqual(approvedValue('sp_0458', 'water'), 'freshwater');
assert.deepEqual(approvedValue('sp_0458', 'temperature'), { min: 24, max: 28 });
assert.deepEqual(approvedValue('sp_0458', 'ph'), { min: 6.8, max: 7.2 });
assert.deepEqual(approvedValue('sp_0458', 'adult_size'), { min: null, max: 14 });
assert.deepEqual(approvedValue('sp_0458', 'tank_size'), { liters: 250, lengthCm: null });
assert.deepEqual(approvedValue('sp_0473', 'temperature'), { min: 24, max: 26 });
assert.deepEqual(approvedValue('sp_0473', 'ph'), { min: 6, max: 6.8 });
assert.deepEqual(approvedValue('sp_0473', 'adult_size'), { min: null, max: 6.5 }, 'Nannostomus beckfordi adult size must conservatively retain the larger exact-page maximum');
assert.deepEqual(approvedValue('sp_0473', 'tank_size'), { liters: 80, lengthCm: null });
assert.deepEqual(approvedValue('sp_0473', 'water'), 'freshwater', 'water-direct-wave29 exact-taxon review must expose Nannostomus beckfordi freshwater authority');
const numericWave1SourceIds = [
  'fishipedia-poropanchax-normani-numeric-husbandry',
  'fishipedia-hyphessobrycon-amapaensis-numeric-husbandry',
  'fishipedia-hemigrammus-rodwayi-numeric-husbandry',
  'fishipedia-iriatherina-werneri-numeric-husbandry',
  'fishipedia-kryptopterus-vitreolus-numeric-husbandry',
  'fishipedia-nannostomus-beckfordi-numeric-husbandry',
];
assert.deepEqual(
  resolveKnowledgeSources(numericWave1SourceIds).map(source => source.id).sort(),
  [...numericWave1SourceIds].sort(),
  'numeric wave1 exact-taxon evidence must resolve to reviewed source metadata',
);
assert.deepEqual(approvedValue('sp_0041', 'temperature'), { min: 16, max: 24 });
assert.deepEqual(approvedValue('sp_0041', 'ph'), { min: 6, max: 8 });
assert.deepEqual(approvedValue('sp_0041', 'adult_size'), { min: null, max: 15 });
assert.deepEqual(approvedValue('sp_0041', 'tank_size'), { liters: 304, lengthCm: 150 });
assert.equal(approvedValue('sp_0041', 'water'), undefined);
assert.deepEqual(approvedValue('sp_0037', 'temperature'), { min: 14, max: 22 });
assert.deepEqual(approvedValue('sp_0037', 'ph'), { min: 6, max: 8 });
assert.deepEqual(approvedValue('sp_0037', 'adult_size'), { min: null, max: 27.5 });
assert.deepEqual(approvedValue('sp_0037', 'tank_size'), { liters: 648, lengthCm: 180 });
assert.equal(approvedValue('sp_0037', 'water'), undefined);
assert.deepEqual(approvedValue('sp_0128', 'temperature'), { min: 16, max: 24 });
assert.deepEqual(approvedValue('sp_0128', 'ph'), { min: 6.5, max: 8 });
assert.deepEqual(approvedValue('sp_0128', 'adult_size'), { min: null, max: 7.5 });
assert.deepEqual(approvedValue('sp_0128', 'tank_size'), { liters: 54, lengthCm: 60 });
assert.deepEqual(approvedValue('sp_0128', 'water'), 'freshwater', 'sp_0128 historical water unknown is superseded only by Wave27 direct exact-taxon freshwater evidence');
assert.deepEqual(approvedValue('sp_0113', 'temperature'), { min: 20, max: 26 });
assert.deepEqual(approvedValue('sp_0113', 'ph'), { min: 4, max: 7 });
assert.deepEqual(approvedValue('sp_0113', 'adult_size'), { min: null, max: 3.5 });
assert.deepEqual(approvedValue('sp_0113', 'tank_size'), { liters: 41, lengthCm: 45 });
assert.deepEqual(approvedValue('sp_0113', 'water'), 'freshwater', 'sp_0113 historical water unknown is superseded only by Wave27 direct exact-taxon freshwater evidence');
assert.deepEqual(approvedValue('sp_0470', 'temperature'), { min: 20, max: 28 });
assert.deepEqual(approvedValue('sp_0470', 'ph'), { min: 5, max: 7.5 });
assert.deepEqual(approvedValue('sp_0470', 'adult_size'), { min: null, max: 3.5 });
assert.deepEqual(approvedValue('sp_0470', 'tank_size'), { liters: 72, lengthCm: 80 });
assert.deepEqual(approvedValue('sp_0470', 'water'), 'freshwater', 'sp_0470 historical water unknown is superseded only by Wave27 direct exact-taxon freshwater evidence');
assert.deepEqual(approvedValue('sp_0467', 'temperature'), { min: 20, max: 28 });
assert.deepEqual(approvedValue('sp_0467', 'ph'), { min: 5, max: 7 });
assert.deepEqual(approvedValue('sp_0467', 'adult_size'), { min: null, max: 3.6 });
assert.deepEqual(approvedValue('sp_0467', 'tank_size'), { liters: 72, lengthCm: 80 });
assert.deepEqual(approvedValue('sp_0467', 'water'), 'freshwater', 'sp_0467 historical water unknown is superseded only by Wave27 direct exact-taxon freshwater evidence');
const numericWave2SourceIds = [
  'seriouslyfish-abbottina-rivularis-numeric-husbandry',
  'seriouslyfish-acheilognathus-macropterus-numeric-husbandry',
  'seriouslyfish-beaufortia-kweichowensis-numeric-husbandry',
  'seriouslyfish-epiplatys-annulatus-numeric-husbandry',
  'seriouslyfish-hyphessobrycon-herbertaxelrodi-numeric-husbandry',
  'seriouslyfish-hyphessobrycon-megalopterus-numeric-husbandry',
];
assert.deepEqual(
  resolveKnowledgeSources(numericWave2SourceIds).map(source => source.id).sort(),
  [...numericWave2SourceIds].sort(),
  'numeric wave2 exact-taxon evidence must resolve to reviewed source metadata',
);
assert.deepEqual(approvedValue('sp_0135', 'temperature'), { min: 24, max: 28 });
assert.deepEqual(approvedValue('sp_0135', 'ph'), { min: 7, max: 8 });
assert.deepEqual(approvedValue('sp_0135', 'adult_size'), { min: null, max: 6 });
assert.deepEqual(approvedValue('sp_0135', 'tank_size'), { liters: 54, lengthCm: 60 });
assert.deepEqual(approvedValue('sp_0135', 'water'), 'freshwater', 'sp_0135 historical water unknown is superseded only by Wave27 direct exact-taxon freshwater evidence');

assert.deepEqual(approvedValue('sp_0111', 'temperature'), { min: 18, max: 22 });
assert.deepEqual(approvedValue('sp_0111', 'ph'), { min: 6, max: 8 });
assert.deepEqual(approvedValue('sp_0111', 'adult_size'), { min: null, max: 3.5 });
assert.deepEqual(approvedValue('sp_0111', 'tank_size'), { liters: 54, lengthCm: 60 });
assert.deepEqual(approvedValue('sp_0111', 'water'), 'freshwater', 'sp_0111 historical water unknown is superseded only by Wave27 direct exact-taxon freshwater evidence');

assert.deepEqual(approvedValue('sp_0132', 'water'), 'freshwater');
assert.deepEqual(approvedValue('sp_0132', 'temperature'), { min: 20, max: 30 });
assert.deepEqual(approvedValue('sp_0132', 'ph'), { min: 6.5, max: 8 });
assert.deepEqual(approvedValue('sp_0132', 'adult_size'), { min: null, max: 8 });
assert.deepEqual(approvedValue('sp_0132', 'tank_size'), { liters: 72, lengthCm: 80 });

assert.deepEqual(approvedValue('sp_0471', 'temperature'), { min: 24, max: 28 });
assert.deepEqual(approvedValue('sp_0471', 'ph'), { min: 5.5, max: 7 });
assert.deepEqual(approvedValue('sp_0471', 'adult_size'), { min: null, max: 6 });
assert.deepEqual(approvedValue('sp_0471', 'tank_size'), { liters: 68, lengthCm: 60 });
assert.deepEqual(approvedValue('sp_0471', 'water'), 'freshwater', 'sp_0471 historical water unknown is superseded only by Wave27 direct exact-taxon freshwater evidence');

for (const chocolateId of ['sp_0060', 'sp_0136']) {
  assert.deepEqual(approvedValue(chocolateId, 'temperature'), { min: 26, max: 31 });
  assert.deepEqual(approvedValue(chocolateId, 'ph'), { min: 4, max: 6.5 });
  assert.deepEqual(approvedValue(chocolateId, 'adult_size'), { min: null, max: 5 });
  assert.deepEqual(approvedValue(chocolateId, 'tank_size'), { liters: 54, lengthCm: 60 });
  assert.deepEqual(approvedValue(chocolateId, 'water'), 'freshwater', chocolateId + ' historical water unknown is superseded only by Wave27 direct FishBase evidence');
}

const numericWave3SourceIds = [
  'seriouslyfish-pseudomugil-furcatus-numeric-husbandry',
  'seriouslyfish-sawbwa-resplendens-numeric-husbandry',
  'seriouslyfish-chanda-ranga-numeric-husbandry',
  'seriouslyfish-makunaima-pittieri-numeric-husbandry',
  'seriouslyfish-sphaerichthys-osphromenoides-numeric-husbandry',
];
assert.deepEqual(
  resolveKnowledgeSources(numericWave3SourceIds).map(source => source.id).sort(),
  [...numericWave3SourceIds].sort(),
  'numeric wave3 exact-taxon evidence must resolve to reviewed source metadata',
);
const wave4SpeciesBindings: Array<[string, string]> = [
  ['sp_0106', 'Erpetoichthys calabaricus'],
  ['sp_0061', 'Semaprochilodus insignis'],
  ['sp_0137', 'Semaprochilodus insignis'],
  ['sp_0107', 'Semaprochilodus taeniurus'],
  ['sp_0472', 'Thayeria boehlkei'],
];
for (const [speciesId, expectedScientificName] of wave4SpeciesBindings) {
  assert.equal(
    fishData.find(fish => fish.id === speciesId)?.scientificName,
    expectedScientificName,
    'numeric wave4 speciesId must stay bound to the exact reviewed taxon: ' + speciesId,
  );
}

assert.deepEqual(approvedValue('sp_0106', 'temperature'), { min: 23, max: 30 });
assert.deepEqual(approvedValue('sp_0106', 'ph'), { min: 6, max: 7.5 });
assert.deepEqual(approvedValue('sp_0106', 'adult_size'), { min: null, max: 90 });
assert.deepEqual(approvedValue('sp_0106', 'tank_size'), { liters: 540, lengthCm: 150 });
assert.deepEqual(approvedValue('sp_0106', 'water'), 'freshwater', 'sp_0106 historical water unknown is superseded only by Wave27 direct exact-taxon freshwater evidence');

for (const insignisId of ['sp_0061', 'sp_0137']) {
  assert.deepEqual(approvedValue(insignisId, 'temperature'), { min: 23, max: 29 });
  assert.deepEqual(approvedValue(insignisId, 'ph'), { min: 5.5, max: 7.2 });
  assert.deepEqual(approvedValue(insignisId, 'adult_size'), { min: null, max: 35 });
  assert.deepEqual(approvedValue(insignisId, 'tank_size'), { liters: 540, lengthCm: 150 });
  assert.deepEqual(approvedValue(insignisId, 'water'), 'freshwater', insignisId + ' historical water unknown is superseded only by Wave27 direct Fishipedia evidence');
}

assert.deepEqual(approvedValue('sp_0107', 'temperature'), { min: 23, max: 29 });
assert.deepEqual(approvedValue('sp_0107', 'ph'), { min: 5.5, max: 7.5 });
assert.deepEqual(approvedValue('sp_0107', 'adult_size'), { min: null, max: 30 });
assert.deepEqual(approvedValue('sp_0107', 'tank_size'), { liters: 540, lengthCm: 150 });
assert.deepEqual(approvedValue('sp_0107', 'water'), 'freshwater', 'sp_0107 historical water unknown is superseded only by Wave27 direct exact-taxon freshwater evidence');

assert.deepEqual(approvedValue('sp_0472', 'temperature'), { min: 22, max: 28 });
assert.deepEqual(approvedValue('sp_0472', 'adult_size'), { min: null, max: 3.6 });
assert.deepEqual(approvedValue('sp_0472', 'tank_size'), { liters: 68, lengthCm: 60 });
assert.deepEqual(approvedValue('sp_0472', 'ph'), { min: 6, max: 8 }, 'Thayeria historical pH unknown is superseded only by Wave28 concordant exact-taxon direct evidence');
assert.deepEqual(approvedValue('sp_0472', 'water'), 'freshwater', 'Thayeria historical water unknown is superseded only by Wave28 direct exact-taxon freshwater evidence');

const numericWave4SourceIds = [
  'seriouslyfish-erpetoichthys-calabaricus-numeric-husbandry',
  'seriouslyfish-semaprochilodus-insignis-numeric-husbandry',
  'seriouslyfish-semaprochilodus-taeniurus-numeric-husbandry',
  'seriouslyfish-thayeria-boehlkei-numeric-husbandry',
];
assert.deepEqual(
  resolveKnowledgeSources(numericWave4SourceIds).map(source => source.id).sort(),
  [...numericWave4SourceIds].sort(),
  'numeric wave4 exact-taxon evidence must resolve to reviewed source metadata',
);
const wave5SpeciesBindings: Array<[string, string]> = [
  ['sp_0186', 'Chaetodon auriga'],
  ['sp_0025', 'Pterapogon kauderni'],
];
for (const [speciesId, expectedScientificName] of wave5SpeciesBindings) {
  assert.equal(
    fishData.find(fish => fish.id === speciesId)?.scientificName,
    expectedScientificName,
    'numeric wave5 speciesId must stay bound to the exact reviewed taxon: ' + speciesId,
  );
}

assert.deepEqual(approvedValue('sp_0186', 'water'), 'saltwater');
assert.deepEqual(approvedValue('sp_0186', 'temperature'), { min: 23, max: 27 });
assert.deepEqual(approvedValue('sp_0186', 'adult_size'), { min: null, max: 23 });
assert.equal(approvedValue('sp_0186', 'ph'), undefined, 'Chaetodon auriga aquarium pH must remain unresolved without direct species-specific authority');
assert.equal(approvedValue('sp_0186', 'tank_size'), undefined, 'Chaetodon auriga minimum tank size must remain unresolved without direct species-specific authority');

assert.deepEqual(approvedValue('sp_0025', 'water'), 'saltwater');
assert.deepEqual(approvedValue('sp_0025', 'temperature'), { min: 25, max: 28 });
assert.deepEqual(approvedValue('sp_0025', 'ph'), { min: 8.2, max: 8.4 });
assert.deepEqual(approvedValue('sp_0025', 'adult_size'), { min: null, max: 8 });
assert.deepEqual(approvedValue('sp_0025', 'tank_size'), { liters: 150, lengthCm: null });

const numericWave5SourceIds = [
  'fishipedia-chaetodon-auriga-numeric-husbandry',
  'fishipedia-pterapogon-kauderni-numeric-husbandry',
];
assert.deepEqual(
  resolveKnowledgeSources(numericWave5SourceIds).map(source => source.id).sort(),
  [...numericWave5SourceIds].sort(),
  'numeric wave5 exact-taxon evidence must resolve to reviewed source metadata',
);
const wave6SpeciesBindings: Array<[string, string]> = [
  ['sp_0042', 'Pseudorasbora parva'],
  ['sp_0052', 'Corydoras hastatus'],
];
for (const [speciesId, expectedScientificName] of wave6SpeciesBindings) {
  assert.equal(
    fishData.find(fish => fish.id === speciesId)?.scientificName,
    expectedScientificName,
    'numeric wave6 speciesId must stay bound to the exact reviewed taxon: ' + speciesId,
  );
}

assert.deepEqual(approvedValue('sp_0042', 'temperature'), { min: 5, max: 22 });
assert.deepEqual(approvedValue('sp_0042', 'ph'), { min: 6, max: 7 });
assert.deepEqual(approvedValue('sp_0042', 'tank_size'), { liters: 200, lengthCm: null });
assert.deepEqual(approvedValue('sp_0042', 'territoriality'), { traits: [] });
assert.deepEqual(approvedValue('sp_0042', 'predation'), { targets: ['fish_fry'] }, 'later peer-reviewed evidence may close Pseudorasbora predation only at the narrow fish-fry scope');
assert.ok(!(approvedValue('sp_0042', 'predation') as { targets: string[] }).targets.includes('small_fish'), 'fish-egg/fry evidence must never be widened to generic small-fish predation');

assert.deepEqual(approvedValue('sp_0052', 'tank_size'), { liters: 54, lengthCm: 60 });
assert.deepEqual(approvedValue('sp_0052', 'territoriality'), { traits: [] }, 'Corydoras hastatus may close territoriality only from direct exact-taxon non-territorial evidence');
assert.deepEqual(approvedValue('sp_0052', 'predation'), { targets: ['fish_fry'] }, 'Corydoras hastatus must not close predation from diet wording alone, but later direct peer-reviewed fry-consumption evidence may close the narrow fish-fry scope');

const numericWave6SourceIds = [
  'fishipedia-pseudorasbora-parva-wave6',
  'seriouslyfish-gastrodermus-hastatus-wave6',
];
assert.deepEqual(
  resolveKnowledgeSources(numericWave6SourceIds).map(source => source.id).sort(),
  [...numericWave6SourceIds].sort(),
  'numeric wave6 exact-taxon evidence must resolve to reviewed source metadata',
);
const wave7SpeciesBindings: Array<[string, string]> = [
  ['sp_0118', 'Osteoglossum ferreirai'],
];
for (const [speciesId, expectedScientificName] of wave7SpeciesBindings) {
  assert.equal(
    fishData.find(fish => fish.id === speciesId)?.scientificName,
    expectedScientificName,
    'numeric wave7 speciesId must stay bound to the exact reviewed taxon: ' + speciesId,
  );
}

assert.deepEqual(approvedValue('sp_0118', 'tank_size'), { liters: 4500, lengthCm: 500 });
assert.deepEqual(approvedValue('sp_0118', 'territoriality'), { traits: [] });
assert.equal(rowOf('sp_0118')?.authoritativeFieldCount, 8);
assert.equal(rowOf('sp_0118')?.genericOnboardingReady, true, 'Osteoglossum ferreirai must become generic-ready once all 8 reviewed core facts are declared');

const numericWave7SourceIds = [
  'fishipedia-osteoglossum-ferreirai-wave7',
];
assert.deepEqual(
  resolveKnowledgeSources(numericWave7SourceIds).map(source => source.id).sort(),
  [...numericWave7SourceIds].sort(),
  'numeric wave7 exact-taxon evidence must resolve to reviewed source metadata',
);
const wave8SpeciesBindings: Array<[string, string]> = [
  ['sp_0026', 'Hypostomus plecostomus'],
];
for (const [speciesId, expectedScientificName] of wave8SpeciesBindings) {
  assert.equal(
    fishData.find(fish => fish.id === speciesId)?.scientificName,
    expectedScientificName,
    'numeric wave8 speciesId must stay bound to the exact reviewed taxon: ' + speciesId,
  );
}

assert.deepEqual(approvedValue('sp_0026', 'tank_size'), { liters: 600, lengthCm: null });
assert.deepEqual(approvedValue('sp_0026', 'social_behavior'), { mode: 'variable', minimumGroupSize: null });
assert.deepEqual(approvedValue('sp_0026', 'territoriality'), { traits: ['male_conspecific_territoriality'] });
assert.deepEqual(approvedValue('sp_0026', 'predation'), { targets: [] });
assert.equal(rowOf('sp_0026')?.authoritativeFieldCount, 8);
assert.equal(rowOf('sp_0026')?.genericOnboardingReady, true, 'Hypostomus plecostomus must become generic-ready after the four exact-taxon Wave8 gaps close');

const numericWave8SourceIds = [
  'fishipedia-hypostomus-plecostomus-wave8',
];
assert.deepEqual(
  resolveKnowledgeSources(numericWave8SourceIds).map(source => source.id).sort(),
  [...numericWave8SourceIds].sort(),
  'numeric wave8 exact-taxon evidence must resolve to reviewed source metadata',
);
const wave9SpeciesBindings: Array<[string, string]> = [
  ['sp_0019', 'Pterophyllum altum'],
];
for (const [speciesId, expectedScientificName] of wave9SpeciesBindings) {
  assert.equal(
    fishData.find(fish => fish.id === speciesId)?.scientificName,
    expectedScientificName,
    'numeric wave9 speciesId must stay bound to the exact reviewed taxon: ' + speciesId,
  );
}

assert.deepEqual(approvedValue('sp_0019', 'tank_size'), { liters: 600, lengthCm: null });
assert.deepEqual(approvedValue('sp_0019', 'territoriality'), { traits: ['territorial', 'breeding_territoriality'] });
assert.equal(rowOf('sp_0019')?.authoritativeFieldCount, 8);
assert.equal(rowOf('sp_0019')?.genericOnboardingReady, true, 'Pterophyllum altum must become generic-ready after the final two exact-taxon gaps close');

const numericWave9SourceIds = [
  'fishipedia-pterophyllum-altum-wave9',
];
assert.deepEqual(
  resolveKnowledgeSources(numericWave9SourceIds).map(source => source.id).sort(),
  [...numericWave9SourceIds].sort(),
  'numeric wave9 exact-taxon evidence must resolve to reviewed source metadata',
);
const wave10SpeciesBindings: Array<[string, string]> = [
  ['sp_0453', 'Pterois volitans'],
];
for (const [speciesId, expectedScientificName] of wave10SpeciesBindings) {
  assert.equal(
    fishData.find(fish => fish.id === speciesId)?.scientificName,
    expectedScientificName,
    'numeric wave10 speciesId must stay bound to the exact reviewed taxon: ' + speciesId,
  );
}

assert.deepEqual(approvedValue('sp_0453', 'temperature'), { min: 22, max: 26 });
assert.deepEqual(approvedValue('sp_0453', 'ph'), { min: 8.2, max: 8.4 });
assert.deepEqual(approvedValue('sp_0453', 'tank_size'), { liters: 1200, lengthCm: null });
assert.deepEqual(approvedValue('sp_0453', 'territoriality'), { traits: [] });
assert.equal(rowOf('sp_0453')?.authoritativeFieldCount, 8);
assert.equal(rowOf('sp_0453')?.genericOnboardingReady, true, 'Pterois volitans must become generic-ready after the four exact-taxon Wave10 gaps close');

const numericWave10SourceIds = [
  'fishipedia-pterois-volitans-wave10',
];
assert.deepEqual(
  resolveKnowledgeSources(numericWave10SourceIds).map(source => source.id).sort(),
  [...numericWave10SourceIds].sort(),
  'numeric wave10 exact-taxon evidence must resolve to reviewed source metadata',
);
const wave11SpeciesBindings: Array<[string, string]> = [
  ['sp_0183', 'Xanthichthys mento'],
];
for (const [speciesId, expectedScientificName] of wave11SpeciesBindings) {
  assert.equal(
    fishData.find(fish => fish.id === speciesId)?.scientificName,
    expectedScientificName,
    'numeric wave11 speciesId must stay bound to the exact reviewed taxon: ' + speciesId,
  );
}

assert.deepEqual(approvedValue('sp_0183', 'temperature'), { min: 22.2, max: 25.6 });
assert.deepEqual(approvedValue('sp_0183', 'ph'), { min: 8.1, max: 8.4 });
assert.deepEqual(approvedValue('sp_0183', 'tank_size'), { liters: 681, lengthCm: null });
assert.deepEqual(approvedValue('sp_0183', 'territoriality'), { traits: ['breeding_territoriality'] });
assert.equal(rowOf('sp_0183')?.authoritativeFieldCount, 8);
assert.equal(rowOf('sp_0183')?.genericOnboardingReady, true, 'Xanthichthys mento must become generic-ready after the four exact-taxon Wave11 gaps close');

const numericWave11SourceIds = [
  'saltcorner-xanthichthys-mento-wave11',
  'liveaquaria-xanthichthys-mento-wave11',
  'kawase-2003-xanthichthys-mento-spawning-territory',
];
assert.deepEqual(
  resolveKnowledgeSources(numericWave11SourceIds).map(source => source.id).sort(),
  [...numericWave11SourceIds].sort(),
  'numeric wave11 evidence must resolve to reviewed source metadata',
);
const wave12SpeciesBindings: Array<[string, string]> = [
  ['sp_0013', 'Otocinclus vittatus'],
];
for (const [speciesId, expectedScientificName] of wave12SpeciesBindings) {
  assert.equal(
    fishData.find(fish => fish.id === speciesId)?.scientificName,
    expectedScientificName,
    'numeric wave12 speciesId must stay bound to the exact reviewed taxon: ' + speciesId,
  );
}

assert.deepEqual(approvedValue('sp_0013', 'predation'), { targets: [] });
assert.equal(rowOf('sp_0013')?.authoritativeFieldCount, 8);
assert.equal(rowOf('sp_0013')?.genericOnboardingReady, true);

const numericWave12SourceIds = [
  'aquainfo-otocinclus-vittatus-wave12',
];
assert.deepEqual(
  resolveKnowledgeSources(numericWave12SourceIds).map(source => source.id).sort(),
  [...numericWave12SourceIds].sort(),
  'numeric wave12 exact-taxon evidence must resolve to reviewed source metadata',
);
const wave13SpeciesBindings: Array<[string, string]> = [
  ['sp_0042', 'Pseudorasbora parva'],
];
for (const [speciesId, expectedScientificName] of wave13SpeciesBindings) {
  assert.equal(
    fishData.find(fish => fish.id === speciesId)?.scientificName,
    expectedScientificName,
    'numeric wave13 speciesId must stay bound to the exact reviewed taxon: ' + speciesId,
  );
}

assert.deepEqual(approvedValue('sp_0042', 'predation'), { targets: ['fish_fry'] });
assert.equal(rowOf('sp_0042')?.authoritativeFieldCount, 8);
assert.equal(rowOf('sp_0042')?.genericOnboardingReady, true, 'Pseudorasbora parva must become generic-ready once fry-only predation scope is reviewed');

const numericWave13SourceIds = [
  'wiley-pseudorasbora-parva-fry-predation-wave13',
];
assert.deepEqual(
  resolveKnowledgeSources(numericWave13SourceIds).map(source => source.id).sort(),
  [...numericWave13SourceIds].sort(),
  'numeric wave13 peer-reviewed predation evidence must resolve to reviewed source metadata',
);
const wave14SpeciesBindings: Array<[string, string]> = [
  ['sp_0022', 'Lutjanus kasmira'],
];
for (const [speciesId, expectedScientificName] of wave14SpeciesBindings) {
  assert.equal(
    fishData.find(fish => fish.id === speciesId)?.scientificName,
    expectedScientificName,
    'numeric wave14 speciesId must stay bound to the exact reviewed taxon: ' + speciesId,
  );
}

assert.deepEqual(approvedValue('sp_0022', 'temperature'), { min: 22.2, max: 25.6 });
assert.deepEqual(approvedValue('sp_0022', 'ph'), { min: 8.1, max: 8.4 });
assert.deepEqual(approvedValue('sp_0022', 'tank_size'), { liters: 1136, lengthCm: null });
assert.deepEqual(approvedValue('sp_0022', 'territoriality'), { traits: [] });
assert.deepEqual(approvedValue('sp_0022', 'predation'), { targets: ['small_fish'] });
assert.equal(rowOf('sp_0022')?.authoritativeFieldCount, 8);
assert.equal(rowOf('sp_0022')?.genericOnboardingReady, true, 'Lutjanus kasmira must become generic-ready after the five exact-taxon Wave14 gaps close');

const numericWave14SourceIds = [
  'fishipedia-lutjanus-kasmira-wave14',
  'liveaquaria-lutjanus-kasmira-wave14',
];
assert.deepEqual(
  resolveKnowledgeSources(numericWave14SourceIds).map(source => source.id).sort(),
  [...numericWave14SourceIds].sort(),
  'numeric wave14 exact-taxon evidence must resolve to reviewed source metadata',
);
const numericWave15SpeciesBindings: Array<[string, string]> = [
  ['sp_0052', 'Corydoras hastatus'],
  ['sp_0062', 'Moenkhausia sanctaefilomenae'],
  ['sp_0125', 'Hypancistrus inspector'],
];
for (const [speciesId, expectedScientificName] of numericWave15SpeciesBindings) {
  assert.equal(
    fishData.find(fish => fish.id === speciesId)?.scientificName,
    expectedScientificName,
    'numeric wave15 speciesId must stay bound to the exact reviewed taxon: ' + speciesId,
  );
}

assert.deepEqual(approvedValue('sp_0052', 'territoriality'), { traits: [] });
assert.deepEqual(approvedValue('sp_0062', 'territoriality'), { traits: [] });
assert.deepEqual(approvedValue('sp_0125', 'territoriality'), { traits: ['territorial'] });
for (const speciesId of ['sp_0062', 'sp_0125']) {
  assert.equal(approvedValue(speciesId, 'predation'), undefined, speciesId + ' predation must remain fail-closed without direct fish-prey authority');
  assert.equal(rowOf(speciesId)?.authoritativeFieldCount, 7, speciesId + ' must remain 7/8 while predation is unresolved');
  assert.equal(rowOf(speciesId)?.genericOnboardingReady, false, speciesId + ' must not become generic-ready while predation remains unresolved');
}
const numericWave15SourceIds = [
  'fishipedia-corydoras-hastatus-wave15',
  'fishipedia-moenkhausia-sanctaefilomenae-wave15',
  'fishipedia-hypancistrus-inspector-wave15',
];
assert.deepEqual(
  resolveKnowledgeSources(numericWave15SourceIds).map(source => source.id).sort(),
  [...numericWave15SourceIds].sort(),
  'numeric wave15 exact-taxon territoriality evidence must resolve to reviewed source metadata',
);
const predationWave16SpeciesBindings: Array<[string, string]> = [
  ['sp_0052', 'Corydoras hastatus'],
  ['sp_0151', 'Gymnocorymbus ternetzi var. Color morph'],
];
for (const [speciesId, expectedScientificName] of predationWave16SpeciesBindings) {
  assert.equal(
    fishData.find(fish => fish.id === speciesId)?.scientificName,
    expectedScientificName,
    'predation wave16 speciesId must stay bound to the reviewed exact taxon/catalog morph: ' + speciesId,
  );
}
assert.deepEqual(approvedValue('sp_0052', 'predation'), { targets: ['fish_fry'] });
assert.deepEqual(approvedValue('sp_0151', 'predation'), { targets: ['fish_fry'] });
for (const speciesId of ['sp_0052', 'sp_0151']) {
  assert.equal(rowOf(speciesId)?.authoritativeFieldCount, 8, speciesId + ' must become 8/8 after narrow fry-predation authority closes the final gap');
  assert.equal(rowOf(speciesId)?.genericOnboardingReady, true, speciesId + ' must become generic-ready after the final reviewed field closes');
}
assert.deepEqual(
  approvedValue('sp_0011', 'predation'),
  { targets: [] },
  'sp_0011 historical Wave16 unknown may be superseded only by the later Wave26 direct no-fry-predation authority',
);
assert.equal(rowOf('sp_0011')?.authoritativeFieldCount, 8, 'sp_0011 must become 8/8 only after the later direct predation review');
assert.equal(rowOf('sp_0011')?.genericOnboardingReady, true, 'sp_0011 may enter generic onboarding only after all eight reviewed facts are declared');
for (const speciesId of ['sp_0062', 'sp_0125', 'sp_0433']) {
  assert.equal(approvedValue(speciesId, 'predation'), undefined, speciesId + ' predation must remain fail-closed because direct scope is still conflicting or incomplete');
  assert.equal(rowOf(speciesId)?.authoritativeFieldCount, 7, speciesId + ' must remain exactly 7/8');
  assert.equal(rowOf(speciesId)?.genericOnboardingReady, false, speciesId + ' must stay out of generic onboarding until predation is directly resolved');
}
const predationWave16SourceIds = [
  'jaalas-corydoras-hastatus-fry-predation-wave16',
  'tfh-gymnocorymbus-ternetzi-fry-predation-wave16',
];
assert.deepEqual(
  resolveKnowledgeSources(predationWave16SourceIds).map(source => source.id).sort(),
  [...predationWave16SourceIds].sort(),
  'predation wave16 fry-scoped evidence must resolve to reviewed source metadata',
);
const highImpactWave17SpeciesBindings: Array<[string, string]> = [
  ['sp_0069', 'Cyprinus carpio var.'],
  ['sp_0070', 'Cyprinus carpio var. Longfin'],
];
for (const [speciesId, expectedScientificName] of highImpactWave17SpeciesBindings) {
  assert.equal(
    fishData.find(fish => fish.id === speciesId)?.scientificName,
    expectedScientificName,
    'high-impact wave17 catalog object must retain its reviewed ornamental Cyprinus identity: ' + speciesId,
  );
  assert.deepEqual(approvedValue(speciesId, 'temperature'), { min: 17.8, max: 23.9 });
  assert.deepEqual(approvedValue(speciesId, 'ph'), { min: 7, max: 8.6 });
  assert.deepEqual(approvedValue(speciesId, 'adult_size'), { min: null, max: 91.4 });
  assert.deepEqual(approvedValue(speciesId, 'territoriality'), { traits: [] });
  assert.deepEqual(approvedValue(speciesId, 'predation'), { targets: ['small_fish'] });
  assert.equal(rowOf(speciesId)?.authoritativeFieldCount, 8, speciesId + ' must become 8/8 after the reviewed koi variant bridge closes all five remaining fields');
  assert.equal(rowOf(speciesId)?.genericOnboardingReady, true, speciesId + ' must become generic-ready after Wave17');
}
const highImpactWave17SourceIds = [
  'petmd-koi-husbandry-wave17',
  'fishipedia-cyprinus-carpio-wave17',
  'plos-cyprinus-carpio-small-fish-predation-wave17',
];
assert.deepEqual(
  resolveKnowledgeSources(highImpactWave17SourceIds).map(source => source.id).sort(),
  [...highImpactWave17SourceIds].sort(),
  'high-impact wave17 koi husbandry, territoriality and rare small-fish predation evidence must resolve to reviewed source metadata',
);
const highImpactWave18SpeciesBindings: Array<[string, string]> = [
  ['sp_0038', 'Opsariichthys bidens'],
  ['sp_0130', 'Opsariichthys bidens'],
];
for (const [speciesId, expectedScientificName] of highImpactWave18SpeciesBindings) {
  assert.equal(
    fishData.find(fish => fish.id === speciesId)?.scientificName,
    expectedScientificName,
    'high-impact wave18 duplicate catalog object must remain bound to exact Opsariichthys bidens: ' + speciesId,
  );
  assert.deepEqual(approvedValue(speciesId, 'temperature'), { min: 18, max: 25 });
  assert.deepEqual(approvedValue(speciesId, 'ph'), { min: 7, max: 8 });
  assert.equal(approvedValue(speciesId, 'tank_size'), undefined, speciesId + ' must not invent a household tank minimum from production or experimental vessel dimensions');
  assert.equal(approvedValue(speciesId, 'territoriality'), undefined, speciesId + ' must not translate aggression or dominance hierarchy into territoriality');
  const row = rowOf(speciesId);
  assert.equal(row?.authoritativeFieldCount, 6);
  assert.equal(row?.actionableGapCount, 0);
  assert.equal(row?.terminalGapCount, 2);
  assert.equal(row?.genericOnboardingReady, false);
  assert.equal(row?.fields.tank_size.disposition, 'terminal_hold');
  assert.equal(row?.fields.tank_size.authoritySource, 'evidence_ceiling');
  assert.equal(row?.fields.tank_size.reasonCode, 'species_space_minimum_not_established');
  assert.equal(row?.fields.territoriality.disposition, 'terminal_hold');
  assert.equal(row?.fields.territoriality.authoritySource, 'evidence_ceiling');
  assert.equal(row?.fields.territoriality.reasonCode, 'species_territoriality_not_established');
  assert.equal(backlog.some(item => item.speciesId === speciesId), false, speciesId + ' must leave ordinary research backlog after all remaining gaps become terminal evidence holds');
}
const highImpactWave18SourceIds = ['cnipa-opsariichthys-bidens-parent-culture-wave18'];
assert.deepEqual(
  resolveKnowledgeSources(highImpactWave18SourceIds).map(source => source.id).sort(),
  [...highImpactWave18SourceIds].sort(),
  'high-impact wave18 exact-taxon managed husbandry evidence must resolve to reviewed source metadata',
);
assert.equal(fishData.find(fish => fish.id === 'sp_0051')?.scientificName, 'Acrossocheilus fasciatus');
assert.deepEqual(approvedValue('sp_0051', 'ph'), { min: 7.2, max: 7.8 });
assert.deepEqual(approvedValue('sp_0051', 'temperature'), { min: 12, max: 28 });
for (const field of ['tank_size', 'territoriality', 'predation'] as const) {
  assert.equal(approvedValue('sp_0051', field), undefined, 'sp_0051 must not force-promote terminally unresolved field ' + field);
}
const acrossocheilusRow = rowOf('sp_0051');
assert.equal(acrossocheilusRow?.authoritativeFieldCount, 5);
assert.equal(acrossocheilusRow?.actionableGapCount, 0);
assert.equal(acrossocheilusRow?.terminalGapCount, 3);
assert.equal(acrossocheilusRow?.genericOnboardingReady, false);
assert.equal(acrossocheilusRow?.fields.temperature.status, 'reviewed_supported');
assert.equal(acrossocheilusRow?.fields.temperature.disposition, 'ready');
assert.equal(acrossocheilusRow?.fields.temperature.authoritySource, 'catalog_field_review');
assert.equal(acrossocheilusRow?.fields.temperature.reasonCode, null);
assert.equal(acrossocheilusRow?.fields.tank_size.reasonCode, 'species_space_minimum_not_established');
assert.equal(acrossocheilusRow?.fields.territoriality.reasonCode, 'species_territoriality_not_established');
assert.equal(acrossocheilusRow?.fields.predation.reasonCode, 'species_fish_predation_not_established');
for (const field of ['tank_size', 'territoriality', 'predation'] as const) {
  assert.equal(acrossocheilusRow?.fields[field].disposition, 'terminal_hold');
  assert.equal(acrossocheilusRow?.fields[field].authoritySource, 'evidence_ceiling');
}
assert.equal(backlog.some(item => item.speciesId === 'sp_0051'), false, 'sp_0051 must leave ordinary backlog after all unresolved fields receive explicit evidence ceilings');
assert.equal(taxonResearchPlan.find(item => item.baseScientificName === 'Acrossocheilus fasciatus'), undefined, 'Acrossocheilus fasciatus must leave the actionable taxon plan after targeted evidence review reaches terminal boundaries');
const highImpactWave19SourceIds = [
  'cnipa-acrossocheilus-fasciatus-growout-wave19',
  'cnipa-acrossocheilus-fasciatus-breeding-wave19',
  'jwas-acrossocheilus-fasciatus-temperature-wave19',
  'dlou-acrossocheilus-fasciatus-diet-wave19',
];
assert.deepEqual(
  resolveKnowledgeSources(highImpactWave19SourceIds).map(source => source.id).sort(),
  [...highImpactWave19SourceIds].sort(),
  'high-impact wave19 grow-out, breeding, temperature-study and diet evidence must resolve to reviewed source metadata',
);
assert.deepEqual(approvedValue('sp_0173', 'temperature'), { min: 22, max: 28 });
assert.deepEqual(approvedValue('sp_0173', 'ph'), { min: 6, max: 7.5 });
assert.deepEqual(approvedValue('sp_0173', 'tank_size'), { liters: null, lengthCm: 610 });
assert.equal(approvedValue('sp_0173', 'territoriality'), undefined, 'sp_0173 aggression must not be translated into territoriality without direct territory evidence');
const salminusRow = rowOf('sp_0173');
assert.equal(salminusRow?.authoritativeFieldCount, 7);
assert.equal(salminusRow?.actionableGapCount, 0);
assert.equal(salminusRow?.terminalGapCount, 1);
assert.equal(salminusRow?.genericOnboardingReady, false);
assert.equal(salminusRow?.fields.territoriality.disposition, 'terminal_hold');
assert.equal(salminusRow?.fields.territoriality.authoritySource, 'evidence_ceiling');
assert.equal(salminusRow?.fields.territoriality.reasonCode, 'species_territoriality_not_established');
assert.equal(backlog.some(item => item.speciesId === 'sp_0173'), false, 'sp_0173 must leave ordinary backlog after the final unresolved field is terminally classified');
assert.equal(taxonResearchPlan.find(item => item.baseScientificName === 'Salminus brasiliensis'), undefined, 'Salminus brasiliensis must leave the actionable taxon plan after Wave20');
const highImpactWave20SourceIds = [
  'wave05-seriouslyfish-salminus-brasiliensis',
  'wave05-fishbase-salminus-brasiliensis',
  'aquaculture-international-salminus-aggression-wave20',
];
assert.deepEqual(
  resolveKnowledgeSources(highImpactWave20SourceIds).map(source => source.id).sort(),
  [...highImpactWave20SourceIds].sort(),
  'high-impact wave20 husbandry plus peer-reviewed aggression evidence must resolve to reviewed source metadata',
);
const newSourceIds = ['animaldiversity-astronotus-ocellatus-behavior', 'icar-cifa-channa-stewartii-live-fish'];
assert.deepEqual(resolveKnowledgeSources(newSourceIds).map(source => source.id).sort(), [...newSourceIds].sort(), 'new Fast Lane evidence must resolve to source metadata');
for (const field of fields) {
  assert.equal(Object.values(summary.fieldCounts[field]).reduce((sum, value) => sum + value, 0), rows.length);
}
for (const row of rows) {
  assert.equal(Object.keys(row.fields).length, fields.length);
  if (row.genericOnboardingReady) {
    assert.equal(row.lifeType, 'fish');
    assert.notEqual(row.reviewedProfile, 'none');
    assert.equal(row.authoritativeFieldCount, fields.length);
    assert.ok(fields.every(field => ['reviewed_supported', 'reviewed_neutral_or_negative'].includes(row.fields[field].status)));
  }
  if (row.lifeType === 'hardscape') assert.ok(fields.every(field => row.fields[field].status === 'not_applicable'));
  else if (row.lifeType !== 'fish') {
    assert.ok(fields.every(field => row.fields[field].status === 'missing_identity_or_domain'));
    assert.equal(row.genericOnboardingReady, false);
  }
}
const pterapogon = rowOf('sp_0025');
assert.equal(pterapogon?.fields.social_behavior.status, 'reviewed_supported');
assert.equal(pterapogon?.fields.social_behavior.disposition, 'ready');
assert.equal(pterapogon?.fields.social_behavior.authoritySource, 'species_knowledge');
assert.deepEqual(pterapogon?.fields.social_behavior.evidenceIds, ['batch31-fishbase-pterapogon-kauderni']);
assert.equal(pterapogon?.fields.territoriality.status, 'reviewed_unknown');
assert.equal(pterapogon?.fields.territoriality.disposition, 'terminal_hold');
assert.equal(pterapogon?.fields.territoriality.authoritySource, 'evidence_ceiling');
assert.equal(pterapogon?.fields.territoriality.reasonCode, 'species_social_not_established');
assert.equal(pterapogon?.fields.predation.status, 'reviewed_supported');
assert.equal(pterapogon?.fields.predation.disposition, 'ready');
assert.equal(pterapogon?.fields.predation.authoritySource, 'catalog_field_review');
assert.equal(pterapogon?.fields.predation.reasonCode, null);
assert.deepEqual(pterapogon?.fields.predation.evidenceIds, ['noaa-pterapogon-kauderni-guppy-fry-predation-wave35']);

const tachysurus = rowOf('sp_0047');
assert.equal(tachysurus?.fields.predation.status, 'reviewed_unknown');
assert.equal(tachysurus?.fields.predation.disposition, 'terminal_hold');
assert.equal(tachysurus?.fields.predation.authoritySource, 'evidence_ceiling');
assert.equal(tachysurus?.fields.predation.reasonCode, 'species_fish_predation_not_established');

for (const row of rows) {
  if (row.fields.predation.authoritySource !== 'evidence_ceiling') continue;
  assert.ok(
    getKnowledgeEvidenceCeilings(row.speciesId).some(item => item.field === 'predation'),
    `${row.speciesId} predation evidence ceiling must be predation-specific and must never fall back to social evidence`,
  );
}

assert.equal(backlog.length, 47, 'source-controlled research debt excludes three newly unresolved identities');
assert.ok(backlog.every(item => ['reviewed_unknown', 'needs_research'].includes(item.status)));
const completionEligibleBacklog = backlog.filter(item => item.completionEligible);
const deferredBacklog = backlog.filter(item => !item.completionEligible);
assert.equal(completionEligibleBacklog.length, 0);
assert.equal(deferredBacklog.length, 47);
assert.deepEqual(completionEligibleBacklog, []);
assert.equal(deferredBacklog.filter(item => item.field === 'predation').length, 44);
assert.deepEqual(deferredBacklog.filter(item => item.speciesId === 'sp_0201').map(item => item.field).sort(), ['social_behavior', 'tank_size', 'territoriality']);
assert.ok(deferredBacklog.every(item => item.companionTerminalGapCount > 0), 'legacy field gaps with companion terminal holds must stay visible but deferred from active completion');
assert.ok(deferredBacklog.every(item => item.deferReason === 'companion_terminal_holds'));
assert.ok(deferredBacklog.every(item => item.blockingTerminalFields.length === item.companionTerminalGapCount));
assert.ok(deferredBacklog.every(item => item.blockingTerminalFields.length > 0));
assert.ok(deferredBacklog.every(item => item.blockingTerminalReasons.length > 0));
assert.ok(deferredBacklog.every(item => item.blockingTerminalAuthoritySources.length > 0));
assert.ok(backlog.every(item => rows.find(row => row.speciesId === item.speciesId)?.fields[item.field].disposition === 'targeted_source_expansion'));
assert.ok(backlog.every((item, index) => item.rank === index + 1));
assert.ok(!backlog.some(item => getLifeType(fishData.find(fish => fish.id === item.speciesId)!) !== 'fish'));
assert.ok(summary.fieldActionableGaps.every((item, index, all) => index === 0 || all[index - 1].count >= item.count));
assert.equal(taxonResearchPlan.length, 0, 'L240 predation stays terminal unknown; no auto-research');
const plannedCatalogObjects = new Set(taxonResearchPlan.flatMap(item => item.catalogObjects.map(object => object.speciesId)));
assert.deepEqual([...plannedCatalogObjects], []);
const exactOnlyCompletionKeys = completionEligibleBacklog.map(item => item.speciesId + ':' + item.field).sort();
assert.deepEqual(exactOnlyCompletionKeys, []);
const queuedExactObjectKeys = new Set(variantExactEvidenceQueue.items.filter(item => item.sourceLane === 'exact_object_policy').map(item => item.speciesId + ':' + item.field));
const identityResolvedGoldfishExactObjectKeys = [
  'sp_0063',
  'sp_0149',
  'sp_0180',
  'sp_0348',
  'sp_0349',
  'sp_0351',
  'sp_0386',
].flatMap(speciesId => [
  speciesId + ':adult_size',
  speciesId + ':predation',
  speciesId + ':social_behavior',
  speciesId + ':tank_size',
  speciesId + ':territoriality',
]);
assert.deepEqual([...queuedExactObjectKeys].sort(), [
  ...identityResolvedGoldfishExactObjectKeys,
  'sp_0066:territoriality',
  'sp_0068:territoriality',
  'sp_0144:territoriality',
  'sp_0155:predation',
  'sp_0155:territoriality',
  'sp_0361:territoriality',
].sort(), 'exact-object queue must remain as the unresolved audit ledger after identity resolution; adding a reviewed field-research policy must not make terminal or targeted exact-object gaps disappear');
assert.equal(taxonResearchPlan.find(item => item.baseScientificName === 'Carassius auratus'), undefined, 'Red Grass Goldfish leaves taxon research after reviewed 8/8 field authority');

const guppyTaxonJob = taxonResearchPlan.find(item => item.baseScientificName === 'Poecilia reticulata');
assert.equal(guppyTaxonJob, undefined, 'Blue Grass exact evidence closes its base-candidate fields; Red Grass Guppy now has only exact-object behavioral gaps');
for (const taxon of ['Paracheirodon innesi', 'Tanichthys albonubes']) {
  assert.equal(taxonResearchPlan.find(item => item.baseScientificName === taxon), undefined, `${taxon} should leave taxon research once only exact-object behavioral gaps remain`);
}
assert.ok(taxonResearchPlan.filter(item => item.unresolvedObjectCount > 0).every(item => item.researchDisposition === 'identity_resolution_required' && item.baseScientificName === null));
for (const closedVariantTaxon of ['Betta splendens', 'Channa argus', 'Channa asiatica', 'Crossocheilus langei', 'Danio rerio', 'Melanotaenia praecox', 'Pangio kuhlii', 'Poecilia latipinna', 'Poecilia sphenops', 'Sahyadria denisonii', 'Synchiropus splendidus', 'Synodontis nigriventris', 'Trichopodus leerii']) {
  assert.equal(taxonResearchPlan.find(item => item.baseScientificName === closedVariantTaxon), undefined, `${closedVariantTaxon} must not enter active completion while remaining field gaps are terminally blocked elsewhere`);
}
const opsariichthysTaxonJob = taxonResearchPlan.find(item => item.baseScientificName === 'Opsariichthys bidens');
assert.equal(opsariichthysTaxonJob, undefined, 'Opsariichthys bidens must leave the actionable taxon research plan once its supported fields are promoted and the two remaining fields are terminally classified');

const ocellaris = rowOf('sp_0452');
assert.equal(ocellaris?.fields.ph.disposition, 'terminal_hold');
assert.equal(ocellaris?.fields.ph.authoritySource, 'research_evidence_ceiling');
assert.equal(ocellaris?.fields.ph.reasonCode, 'compatibility_field_source_strategy_exhausted');
assert.equal(ocellaris?.fields.predation.disposition, 'terminal_hold');
assert.equal(ocellaris?.fields.predation.authoritySource, 'research_evidence_ceiling');
assert.equal(ocellaris?.fields.water.status, 'reviewed_supported', 'research ceiling must never override supported reviewed authority');

const koiBetta = rowOf('sp_0258');
assert.equal(koiBetta?.genericOnboardingReady, false);
assert.equal(koiBetta?.authoritativeFieldCount, 7);
assert.equal(koiBetta?.fields.tank_size.disposition, 'ready');
assert.equal(koiBetta?.fields.tank_size.authoritySource, 'canonical_inheritance');
assert.equal(koiBetta?.fields.tank_size.reasonCode, 'reviewed_canonical_variant_inheritance');
assert.equal(koiBetta?.fields.predation.disposition, 'ready');
assert.equal(koiBetta?.fields.predation.authoritySource, 'canonical_inheritance');
assert.equal(koiBetta?.fields.social_behavior.disposition, 'terminal_hold');
assert.equal(koiBetta?.fields.social_behavior.authoritySource, 'evidence_ceiling');
assert.equal(koiBetta?.fields.social_behavior.reasonCode, 'variant_social_not_established');
assert.equal(koiBetta?.fields.territoriality.authoritySource, 'catalog_field_review');
const platinumChanna = rowOf('sp_0224');
assert.equal(platinumChanna?.actionableGapCount, 0);
assert.equal(platinumChanna?.fields.ph.authoritySource, 'variant_evidence_ceiling');
assert.equal(platinumChanna?.fields.tank_size.authoritySource, 'variant_evidence_ceiling');
for (const terminalVariantId of ['sp_0295', 'sp_0413', 'sp_0419']) {
  const row = rowOf(terminalVariantId);
  assert.equal(row?.actionableGapCount, 1, `${terminalVariantId} must expose the independent predation evidence gap instead of hiding it behind a social/identity ceiling`);
  assert.equal(row?.fields.predation.disposition, 'targeted_source_expansion');
  assert.ok((row?.terminalGapCount ?? 0) > 0, `${terminalVariantId} must retain its independent terminal boundary`);
  const predationDebt = backlog.find(item => item.speciesId === terminalVariantId && item.field === 'predation');
  assert.ok(predationDebt);
  assert.equal(predationDebt.completionEligible, false);
  assert.ok(predationDebt.companionTerminalGapCount > 0);
  assert.equal(predationDebt.deferReason, 'companion_terminal_holds');
  assert.ok(predationDebt.blockingTerminalFields.length > 0);
  assert.ok(predationDebt.blockingTerminalReasons.length > 0);
  assert.equal(taxonResearchPlan.some(item => item.catalogObjects.some(object => object.speciesId === terminalVariantId)), false, `${terminalVariantId} deferred predation debt must not consume active completion research`);
}

const matrixArtifact = JSON.parse(readFileSync('docs/compatibility_core_field_coverage.json', 'utf8')) as Record<string, unknown> & { rows: unknown[] };
const backlogArtifact = JSON.parse(readFileSync('docs/compatibility_core_field_backlog.json', 'utf8')) as Record<string, unknown> & { items: unknown[] };
const fastLaneArtifact = JSON.parse(readFileSync('docs/compatibility_fast_lane_research_packets.json', 'utf8')) as Record<string, unknown> & { packets: unknown[] };
const taxonResearchArtifact = JSON.parse(readFileSync('docs/compatibility_taxon_research_plan.json', 'utf8')) as Record<string, unknown> & { items: unknown[] };
const genusAuthorityResearchArtifact = JSON.parse(readFileSync('docs/compatibility_genus_authority_research_plan.json', 'utf8')) as Record<string, unknown> & { items: unknown[] };
assert.equal(matrixArtifact.generatedAt, undefined);
assert.equal(backlogArtifact.generatedAt, undefined);
assert.equal(fastLaneArtifact.generatedAt, undefined);
assert.equal(taxonResearchArtifact.generatedAt, undefined);
assert.equal(genusAuthorityResearchArtifact.generatedAt, undefined);
assert.equal(matrixArtifact.speciesCount, summary.speciesCount);
assert.equal(matrixArtifact.coreFieldCompleteSpecies, summary.coreFieldCompleteSpecies);
assert.equal(matrixArtifact.genericOnboardingReadySpecies, summary.genericOnboardingReadySpecies);
assert.deepEqual(matrixArtifact.fieldActionableGaps, summary.fieldActionableGaps);
assert.deepEqual(matrixArtifact.rows, rows, 'source-controlled core-field matrix must be regenerated with current authority');
assert.equal(genusAuthorityResearchArtifact.totalResearchJobs, genusAuthorityResearchPlan.length);
assert.equal(genusAuthorityResearchArtifact.impactedSpecies, new Set(genusAuthorityResearchPlan.flatMap(item => item.impactedSpeciesIds)).size);
assert.deepEqual(genusAuthorityResearchArtifact.items, genusAuthorityResearchPlan, 'source-controlled genus-authority research plan must track current identity-ready reusable gaps');
assert.equal(backlogArtifact.totalItems, backlog.length);
assert.equal(backlogArtifact.activeCompletionItems, 0);
assert.equal(backlogArtifact.deferredOpportunityItems, 47);
const deferredBlockerSummary = backlogArtifact.deferredBlockerSummary as {
  items: number;
  species: number;
  fields: Record<string, number>;
  blockingTerminalFields: Record<string, number>;
  blockingTerminalReasons: Record<string, number>;
  blockingTerminalAuthoritySources: Record<string, number>;
};
assert.equal(deferredBlockerSummary.items, 47);
assert.equal(deferredBlockerSummary.species, 45);
assert.deepEqual(deferredBlockerSummary.fields, { predation: 44, social_behavior: 1, tank_size: 1, territoriality: 1 });
for (const reason of [
  'variant_identity_research_exhausted',
  'variant_social_not_established',
  'species_social_not_established',
  'compatibility_field_source_strategy_exhausted',
] as const) {
  const expectedCount = backlog.filter(item => item.blockingTerminalReasons.includes(reason)).length;
  assert.equal(
    deferredBlockerSummary.blockingTerminalReasons[reason] ?? 0,
    expectedCount,
    `deferred blocker summary must derive current ${reason} count from current backlog membership`,
  );
}
assert.deepEqual(backlogArtifact.items, backlog, 'source-controlled field backlog must be regenerated with current authority');
assert.equal(fastLaneArtifact.totalPackets, fastLanePackets.length);
assert.deepEqual(fastLaneArtifact.packets, fastLanePackets, 'Fast Lane research packets must be regenerated with current authority');
assert.equal(taxonResearchArtifact.totalResearchJobs, taxonResearchPlan.length);
assert.equal(taxonResearchArtifact.catalogObjects, plannedCatalogObjects.size);
assert.deepEqual(taxonResearchArtifact.items, taxonResearchPlan, 'source-controlled taxon research plan must be regenerated with current actionable backlog');
assert.ok(fastLanePackets.every(packet => packet.existingEvidenceIds.length > 0), 'near-ready research packet must preserve existing provenance');
assert.ok(fastLanePackets.every(packet => packet.existingSources.length > 0), 'near-ready research packet must resolve existing field provenance to source metadata');
const channaDiplogramma = rowOf('sp_0198');
assert.ok(channaDiplogramma, 'sp_0198 coverage row must exist');
assert.equal(channaDiplogramma.fields.tank_size.status, 'reviewed_unknown');
assert.equal(channaDiplogramma.fields.tank_size.disposition, 'terminal_hold');
assert.equal(channaDiplogramma.fields.tank_size.authoritySource, 'evidence_ceiling');
assert.equal(channaDiplogramma.fields.tank_size.reasonCode, 'species_space_minimum_conflicted');
assert.equal(fastLanePackets.find(item => item.speciesId === 'sp_0198'), undefined, 'sp_0198 must leave Fast Lane after its exact-taxon numeric minimum is classified as a terminal evidence conflict');
assert.equal(backlog.find(item => item.speciesId === 'sp_0198' && item.field === 'tank_size'), undefined, 'terminal evidence conflict must not be repeatedly queued as ordinary actionable research');

for (const speciesId of ['sp_0105', 'sp_0468', 'sp_0197', 'sp_0447', 'sp_0451', 'sp_0054', 'sp_0012', 'sp_0103', 'sp_0104', 'sp_0116', 'sp_0283']) {
  assert.equal(fastLanePackets.find(item => item.speciesId === speciesId), undefined, `${speciesId} must leave Fast Lane only after its final core field is resolved or terminally classified`);
  if (speciesId !== 'sp_0198') assert.equal(rowOf(speciesId)?.authoritativeFieldCount, 8, `${speciesId} must have 8/8 authoritative core fields after Fast Lane closure`);
}
assert.deepEqual(
  fastLanePackets.map(packet => [packet.speciesId, packet.missingField]),
  [],
  'Fast Lane must be empty once every remaining exact-object behavior gap has reached an explicit evidence ceiling',
);
console.log(`Compatibility core-field coverage PASS: ${rows.length} catalog objects × ${fields.length} fields; ${summary.genericOnboardingReadySpecies} generic-ready; ${summary.visibleResearchDebtFields} visible research-debt fields (${summary.completionEligibleResearchDebtFields} completion-eligible / ${summary.deferredResearchDebtFields} deferred behind terminal holds).`);
