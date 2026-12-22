import assert from 'node:assert/strict';
import {
  GENERIC_COMPATIBILITY_ONBOARDING_REQUIRED_FACTS,
  type ReviewedCompatibilityProfileDto,
} from '../packages/contracts/src';
import {
  evaluateCompatibility,
  getCompatibilityTraitReadiness,
  type DomainSpeciesFact,
} from '../packages/domain-rules/src/compatibility';
import { fishData } from '../src/data/fishData';
import { getCatalogCanonicalIdentity } from '../src/data/catalogCanonicalIdentity';
import { getPublicLatestReviewedFieldDecision } from '../src/data/catalogReviewedPublicProjection';
import { evaluateTankCompatibility } from '../src/services/compatibility/compatibility.service';
import { buildReviewedCompatibilityProfileFromCatalogFields, getCompatibilityEvidenceAudit, getReviewedCompatibilityProfile, getReviewedCompatibilityProfileForFish, getReviewedPairRule } from '../src/data/compatibilityEvidence';
import {
  applyReviewedCompatibilityBootstrap,
  resetRuntimeCompatibilityEvidenceForTest,
} from '../src/data/runtimeCompatibilityEvidence';
import { getCompatibilityProfileAuthorityGeneration } from '../src/data/compatibilityAuthorityRollout';
import { reviewSpeciesAdditions } from '../src/services/aquarium/species-addition.service';
import { buildBeginnerCompatibilityAction } from '../src/services/compatibility/compatibility-action.service';
import { buildCompatibilityCoreFieldCoverage } from '../src/services/compatibility/compatibility-field-coverage.service';
import type { Aquarium } from '../src/types';

const audit = getCompatibilityEvidenceAudit();
const toCitation = (source: (typeof audit.reviewedProfiles)[number]['citations'][number]) => ({
  id: source.id,
  title: source.title,
  publisher: source.publisher,
  url: source.url,
  sourceType: source.sourceType,
  reviewStatus: 'reviewed' as const,
  version: 1,
});
const stageRiskRulesFor = (catalogKey: string) => audit.reviewedStageRiskProfiles
  .filter(rule => rule.speciesId === catalogKey)
  .map(rule => ({
    ruleKey: `${rule.speciesId}:${rule.riskType}`,
    youngerStages: [...rule.youngerStages],
    olderStages: [...rule.olderStages],
    verdict: rule.verdict,
    riskType: rule.riskType,
    reason: rule.reason,
    mitigation: [...rule.mitigation],
    basis: rule.basis,
    confidence: rule.confidence,
    reviewStatus: 'reviewed' as const,
    citations: rule.citations.map(toCitation),
  }));

const staticProfiles = audit.reviewedProfiles.map(profile => ({
  catalogKey: profile.speciesId,
  behaviorTraits: [...profile.behaviorTraits],
  minimumGroupSize: profile.minimumGroupSize,
  predationTargets: [...profile.predationTargets],
  confidence: profile.confidence,
  reviewStatus: 'reviewed' as const,
  citations: profile.citations.map(toCitation),
  requiredFacts: [...(profile.requiredFacts || [])],
  ...(profile.stockingGuidance ? {
    stockingGuidance: {
      ...profile.stockingGuidance,
      constraints: [...profile.stockingGuidance.constraints],
      evidenceIds: [...profile.stockingGuidance.evidenceIds],
    },
  } : {}),
  stageRiskRules: stageRiskRulesFor(profile.speciesId),
  version: 1,
}));
const staticPairRules = audit.reviewedPairRules.map(rule => ({
  catalogKeys: [...rule.speciesIds].sort() as [string, string],
  verdict: rule.verdict,
  riskType: rule.riskType,
  reason: rule.reason,
  mitigation: [...rule.mitigation],
  basis: rule.basis,
  confidence: rule.confidence,
  reviewStatus: 'reviewed' as const,
  citations: rule.citations.map(toCitation),
  version: 1,
}));

const futureCatalogKey = 'sp_future_generic';
const firstProfile = staticProfiles[0];
assert.ok(firstProfile?.citations.length, 'fixture requires one reviewed profile citation');

const futureProfile: ReviewedCompatibilityProfileDto = {
  ...firstProfile,
  catalogKey: futureCatalogKey,
  behaviorTraits: [],
  minimumGroupSize: null,
  predationTargets: [],
  requiredFacts: [...GENERIC_COMPATIBILITY_ONBOARDING_REQUIRED_FACTS],
  stockingGuidance: undefined,
  stageRiskRules: [],
  version: 1,
};

assert.equal(
  getCompatibilityProfileAuthorityGeneration(
    [...staticProfiles.map(profile => profile.catalogKey), futureCatalogKey],
    staticProfiles.map(profile => profile.catalogKey),
  ),
  'post-target-superset',
  'full reviewed baseline must allow monotonic Profile growth without a new rollout generation',
);

resetRuntimeCompatibilityEvidenceForTest();
const acceptedStatus = applyReviewedCompatibilityBootstrap({
  authority: 'reviewed-db',
  counts: { profiles: staticProfiles.length + 1, pairRules: staticPairRules.length },
  profiles: [...staticProfiles, futureProfile],
  pairRules: staticPairRules,
});
assert.equal(acceptedStatus.source, 'reviewed-db');
assert.equal(acceptedStatus.profiles, staticProfiles.length + 1);
assert.equal(acceptedStatus.pairRules, staticPairRules.length, 'new reviewed species must not require a new Pair Rule');

const missingPredationProfile: ReviewedCompatibilityProfileDto = {
  ...futureProfile,
  requiredFacts: futureProfile.requiredFacts.filter(fact => fact !== 'predation'),
};
const rejectedStatus = applyReviewedCompatibilityBootstrap({
  authority: 'reviewed-db',
  counts: { profiles: staticProfiles.length + 1, pairRules: staticPairRules.length },
  profiles: [...staticProfiles, missingPredationProfile],
  pairRules: staticPairRules,
});
assert.equal(rejectedStatus.source, 'static-fallback', 'new Profile missing one generic onboarding fact family must fail closed');
resetRuntimeCompatibilityEvidenceForTest();

const coreRequiredFacts = [...GENERIC_COMPATIBILITY_ONBOARDING_REQUIRED_FACTS];
const genericSpecies = (id: string): DomainSpeciesFact => ({
  id,
  waterType: 'freshwater',
  temperatureMinC: 22,
  temperatureMaxC: 26,
  phMin: 6.5,
  phMax: 7.5,
  minTankLiters: 40,
  minTankLengthCm: 60,
  reviewed: true,
  compatibilityRequiredFacts: coreRequiredFacts,
  adultLengthMaxCm: 6,
  socialMode: 'group',
  territoriality: 'none',
  predationRisk: 'none',
  predationTargets: [],
  predationVulnerability: 'low',
  finNippingRisk: 'none',
  finNipVulnerability: 'none',
  swimmingPace: 'moderate',
  lifeType: 'fish',
  size: 'Small',
  evidenceIds: [`evidence-${id}`],
});

const genericExisting = genericSpecies('future-existing');
const genericCandidate = genericSpecies('future-candidate');
assert.equal(getCompatibilityTraitReadiness(genericCandidate).ready, true);

const genericCompatible = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 300, lengthCm: 120, targetTemperatureC: 24 },
  existingSpecies: [genericExisting],
  existingQuantities: { [genericExisting.id]: 1 },
  candidateSpecies: genericCandidate,
  candidateQuantity: 1,
});
assert.equal(genericCompatible.status, 'compatible');
assert.equal(genericCompatible.decisionReadiness, 'reviewed');
assert.ok(!genericCompatible.ruleCodes.includes('reviewed_pair_rule'), 'generic trait result must not depend on a Pair Rule');

const genericTemperatureBlock = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 300, lengthCm: 120, targetTemperatureC: 25 },
  existingSpecies: [{ ...genericExisting, temperatureMinC: 18, temperatureMaxC: 20 }],
  existingQuantities: { [genericExisting.id]: 1 },
  candidateSpecies: genericCandidate,
  candidateQuantity: 1,
});
assert.equal(genericTemperatureBlock.status, 'not_recommended');
assert.ok(genericTemperatureBlock.ruleCodes.includes('temperature_range_conflict'));
assert.ok(!genericTemperatureBlock.ruleCodes.includes('reviewed_pair_rule'));

const missingTemperatureCandidate = { ...genericCandidate, temperatureMaxC: null };
const incompleteReadiness = getCompatibilityTraitReadiness(missingTemperatureCandidate);
assert.equal(incompleteReadiness.ready, false);
assert.deepEqual(incompleteReadiness.missingFacts, ['temperature']);
const genericMissingFact = evaluateCompatibility({
  intent: 'planned_addition',
  tank: { waterType: 'freshwater', volumeLiters: 300, lengthCm: 120, targetTemperatureC: 24 },
  existingSpecies: [genericExisting],
  existingQuantities: { [genericExisting.id]: 1 },
  candidateSpecies: missingTemperatureCandidate,
  candidateQuantity: 1,
});
assert.equal(genericMissingFact.status, 'insufficient_data');
assert.equal(genericMissingFact.decisionReadiness, 'partial');
assert.ok(genericMissingFact.ruleCodes.includes('required_fact_temperature_missing'));

// Exact-object 8/8 Catalog authority must auto-promote without a duplicate
// static Compatibility Profile. Partial exact-object authority remains fail-closed.
assert.equal(getReviewedCompatibilityProfile('sp_0067'), undefined, 'Pearlscale fixture must not depend on a static duplicate Profile');
const pearlscaleDerivedProfile = buildReviewedCompatibilityProfileFromCatalogFields('sp_0067');
assert.ok(pearlscaleDerivedProfile, '8/8 exact reviewed fields must synthesize a runtime Compatibility Profile');
assert.deepEqual(pearlscaleDerivedProfile.requiredFacts, [...GENERIC_COMPATIBILITY_ONBOARDING_REQUIRED_FACTS]);
assert.equal(pearlscaleDerivedProfile.waterType, 'freshwater');
assert.ok(pearlscaleDerivedProfile.behaviorTraits.includes('group_living'));
assert.equal(pearlscaleDerivedProfile.behaviorTraits.some(trait => /territor/i.test(trait)), false, 'explicit non-territorial authority must not invent a territorial trait');
assert.deepEqual(pearlscaleDerivedProfile.predationTargets, ['small_fish']);
assert.deepEqual(pearlscaleDerivedProfile.citations.map(source => source.id).sort(), [
  'fishkeepingworld-pearlscale-goldfish-variant-phase2-18',
  'tankbud-pearlscale-goldfish-variant-phase2-18',
]);
assert.equal(buildReviewedCompatibilityProfileFromCatalogFields('sp_0066'), undefined, '7/8 Red Cap authority must remain fail-closed');
const redGrassGoldfishDerivedProfile = buildReviewedCompatibilityProfileFromCatalogFields('sp_0162');
assert.ok(redGrassGoldfishDerivedProfile, 'reviewed Red Grass Goldfish 8/8 authority must auto-promote');
assert.equal(redGrassGoldfishDerivedProfile.waterType, 'freshwater');
assert.ok(redGrassGoldfishDerivedProfile.behaviorTraits.includes('group_living'));
assert.equal(redGrassGoldfishDerivedProfile.minimumGroupSize, 2);
assert.deepEqual(redGrassGoldfishDerivedProfile.predationTargets, ['fish_fry']);
for (const rawVariantId of ['sp_0063', 'sp_0064', 'sp_0351']) {
  const rawVariant = fishData.find(item => item.id === rawVariantId);
  assert.ok(rawVariant);
  assert.equal(getReviewedCompatibilityProfileForFish(rawVariant), undefined, 'unreviewed raw Carassius var. labels must not inherit the new goldfish taxon authority');
}
const pearlscaleCoverage = buildCompatibilityCoreFieldCoverage().rows.find(row => row.speciesId === 'sp_0067');
assert.ok(pearlscaleCoverage);
assert.equal(pearlscaleCoverage.genericOnboardingReady, true);
assert.equal(pearlscaleCoverage.reviewedProfile, 'field_review_derived');
const pearlscaleAquarium: Aquarium = {
  id: 'field-review-auto-promotion',
  name: 'Field review auto promotion',
  fishes: [],
  dimensions: { length: '120', width: '50', height: '50' },
  waterType: 'Freshwater',
  targetTemperature: '22',
};
const pearlscaleReview = reviewSpeciesAdditions({
  aquarium: pearlscaleAquarium,
  items: [{ fishId: 'sp_0067', quantity: 1 }],
  speciesCatalog: fishData,
});
assert.ok(pearlscaleReview);
assert.equal(pearlscaleReview.status, 'insufficient_data');
assert.equal(pearlscaleReview.policy, 'complete_information');
assert.deepEqual(pearlscaleReview.decision.missingData.map(rule=>rule.code), ['positive_pair_not_selected']);
assert.ok(!pearlscaleReview.decision.metadata.domainRuleCodes.includes('required_fact_ph_missing'));
// The inheritance blacklist is not a blacklist of independently approved
// exact-object pH. Verify numerical behavior without claiming pair approval.
for (const [id, min, max, temperature] of [['sp_0067',6.5,8,'22'],['sp_0065',6,8,'22'],['sp_0143',6.8,7.8,'25']] as const) {
  const fish=fishData.find(item=>item.id===id)!;
  assert.ok(getCatalogCanonicalIdentity(id)?.inheritancePolicy.blockedFacts.includes('ph'));
  const approved=getPublicLatestReviewedFieldDecision(id,'ph');
  assert.equal(approved?.resolution,'supported');
  assert.equal(approved?.provenance,'direct');
  assert.deepEqual(approved?.proposedValue,{min,max});
  const baseTank={...pearlscaleAquarium,dimensions:{length:'180',width:'70',height:'60'},targetTemperature:temperature};
  const inside=evaluateTankCompatibility({tank:{...baseTank,ph:'7'},existingSpecies:[],candidateSpecies:fish,candidateQuantity:6,candidateLifeStage:'adult'});
  const outside=evaluateTankCompatibility({tank:{...baseTank,ph:'5.5'},existingSpecies:[],candidateSpecies:fish,candidateQuantity:6,candidateLifeStage:'adult'});
  assert.ok(!inside.metadata.domainRuleCodes.includes('required_fact_ph_missing'));
  assert.ok(!inside.metadata.domainRuleCodes.includes('tank_ph_conflict'));
  assert.ok(outside.metadata.domainRuleCodes.includes('tank_ph_conflict'));
  assert.notEqual(inside.status,'compatible');
}

for (const exactPromotedId of ['sp_0065', 'sp_0143']) {
  assert.equal(getReviewedCompatibilityProfile(exactPromotedId), undefined, `${exactPromotedId} must not depend on a duplicate static Profile`);
  const derived = buildReviewedCompatibilityProfileFromCatalogFields(exactPromotedId);
  assert.ok(derived, `${exactPromotedId} reviewed 8/8 exact authority must auto-promote`);
  assert.equal(derived.behaviorTraits.some(trait => /territor/i.test(trait)), false, `${exactPromotedId} explicit non-territorial evidence must not create a territorial trait`);
  const coverage = buildCompatibilityCoreFieldCoverage().rows.find(row => row.speciesId === exactPromotedId);
  assert.equal(coverage?.genericOnboardingReady, true);
  assert.equal(coverage?.reviewedProfile, 'field_review_derived');
}
assert.equal(buildReviewedCompatibilityProfileFromCatalogFields('sp_0066'), undefined, 'Red Cap remains fail-closed at 7/8 without direct territoriality evidence');
assert.equal(buildReviewedCompatibilityProfileFromCatalogFields('sp_0068'), undefined, 'Bubble Eye remains fail-closed at 7/8 without direct territoriality evidence');

const quantityFor = (id: string) => Math.max(1, getReviewedCompatibilityProfile(id)?.minimumGroupSize || 1);
const existingId = 'sp_0010';
const candidateId = 'sp_0012';
assert.equal(getReviewedPairRule(existingId, candidateId), undefined, 'fixture must have no reviewed Pair Rule');
const aquarium: Aquarium = {
  id: 'generic-onboarding-action-tank',
  name: 'Generic onboarding action tank',
  fishes: [{
    id: 'existing-generic-action',
    fishId: existingId,
    quantity: quantityFor(existingId),
    entryDate: '2026-10-01T00:00:00.000Z',
  }],
  dimensions: { length: '200', width: '70', height: '60' },
  waterType: 'Freshwater',
  targetTemperature: '25',
};
const productReview = reviewSpeciesAdditions({
  aquarium,
  items: [{ fishId: candidateId, quantity: quantityFor(candidateId) }],
  speciesCatalog: fishData,
});
assert.ok(productReview);
assert.equal(productReview.status,'insufficient_data');
assert.equal(productReview.policy,'complete_information');
assert.equal(productReview.decision.metadata.decisionReadiness,'unknown');
assert.deepEqual(productReview.decision.missingData.map(rule=>rule.code).sort(),['positive_life_stage_unverified','positive_pair_direct_evidence_missing','positive_tank_water_unverified'].sort());
const action = buildBeginnerCompatibilityAction(productReview.decision);
assert.ok(action.immediateAction.length > 0);
assert.ok(action.observeAfterAction?.length);
assert.ok(action.stopCondition?.length);
assert.ok(action.evidenceIds.length > 0, 'action must expose reviewed provenance');
assert.ok(action.sourceRuleCodes.length > 0);
assert.ok(!action.sourceRuleCodes.includes('reviewed_pair_rule'), 'action must be derivable without a Pair Rule');
assert.doesNotMatch(
  [action.immediateAction, action.observeAfterAction, action.stopCondition].filter(Boolean).join(' '),
  /3\s*[–-]\s*7\s*天/,
  'generic Action Contract must not invent an unsourced 3–7 day biological threshold',
);

console.log(
  'generic species onboarding PASS: reviewed object authority and exact variant pH enter runtime; missing pair/tank/stage proof remains blocked; partial facts and unreviewed inheritance fail closed.',
);
