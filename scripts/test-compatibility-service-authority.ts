import { COMPATIBILITY_RULE_VERSION } from '../packages/domain-rules/src';
import assert from 'node:assert/strict';
import {
  evaluateTankCompatibility,
  getCompatibilityDecision,
} from '../src/services/compatibility/compatibility.service';
import { evaluateTankCompatibility as evaluateLegacyEntry } from '../src/lib/tankCompatibilityEngine';
import { reviewSpeciesAdditions } from '../src/services/aquarium/species-addition.service';
import type { Aquarium, Fish } from '../src/types';
import { fishData } from '../src/data/fishData';
import { getPublicApprovedCatalogGhReview } from '../src/data/catalogReviewedPublicProjection';

const makeFish = (id: string, waterType?: Fish['waterType']): Fish => ({
  id,
  name: id,
  scientificName: id,
  category: '小型观赏鱼',
  image: '',
  difficulty: 'Easy',
  waterTemperature: '22-26°C',
  phLevel: '6-8',
  waterChangeCycle: 7,
  description: '',
  diet: '杂食',
  tankSize: '40L',
  temperament: 'Peaceful',
  size: 'Small',
  housingMode: '适合混养',
  ...(waterType ? { waterType } : {}),
});

const tank: Aquarium = {
  id: 'authority-tank',
  name: 'authority tank',
  fishes: [],
  dimensions: { length: '60', width: '30', height: '30' },
  waterType: 'Freshwater',
  targetTemperature: '25',
};

const reviewedA = makeFish('sp_0431', 'freshwater');
const reviewedB = makeFish('sp_0432', 'freshwater');
const reviewedDecision = evaluateTankCompatibility({
  tank,
  existingSpecies: [{ species: reviewedA, record: { quantity: 5 } }],
  candidateSpecies: reviewedB,
  intent: 'planned_addition',
});
// GH source references alone do not authorize a hard conflict. Exact GH
// Field Authority for both fish must be public and source-matched before this
// safety rule can become a cited red block. In the current snapshot neither
// ID has that approval; preserve the missing-evidence fail-closed policy.
const ghA = getPublicApprovedCatalogGhReview(reviewedA.id);
const ghB = getPublicApprovedCatalogGhReview(reviewedB.id);
const approvedGhDisjoint = Boolean(ghA && ghB && (
  Math.max((ghA.proposedValue as {min:number;max:number}).min, (ghB.proposedValue as {min:number;max:number}).min)
    > Math.min((ghA.proposedValue as {min:number;max:number}).max, (ghB.proposedValue as {min:number;max:number}).max)
));
if (approvedGhDisjoint) {
  assert.equal(reviewedDecision.status, 'not_recommended');
  assert.equal(getCompatibilityDecision(reviewedDecision).addPolicy, 'block');
  assert.ok(reviewedDecision.blockingRules.some(rule => rule.code === 'gh_range_conflict'
    && rule.citations.length > 0), 'approved disjoint GH must produce a cited hard block');
} else {
  assert.equal(reviewedDecision.status, 'caution');
  assert.equal(getCompatibilityDecision(reviewedDecision).addPolicy, 'complete_information');
  assert.ok(!reviewedDecision.blockingRules.some(rule => rule.code === 'gh_range_conflict'),
    'unapproved GH references must not fabricate a hard conflict');
  assert.ok(reviewedDecision.missingData.some(rule => rule.code === 'positive_pair_direct_evidence_missing'),
    'unapproved direct positive evidence must still prohibit immediate stocking');
}
assert.equal(getCompatibilityDecision(reviewedDecision).decisionReadiness, 'reviewed');
assert.equal(reviewedDecision.metadata.domainStatus, reviewedDecision.status);
assert.equal(reviewedDecision.metadata.ruleVersion, COMPATIBILITY_RULE_VERSION);
assert.ok(reviewedDecision.warningRules.some(rule => rule.code === 'pair_rule_group_size_and_shared_water_window'));


const reviewedShrimp = fishData.find(item => item.id === 'sp_0001');
const unresolvedSnail = fishData.find(item => item.id === 'sp_0428');
assert.ok(reviewedShrimp && unresolvedSnail, 'identity-boundary service fixture requires reviewed shrimp + unresolved snail');
const identityUnresolvedSnail = evaluateTankCompatibility({
  tank: { ...tank, dimensions: { length: '60', width: '35', height: '35' }, targetTemperature: '24' },
  existingSpecies: [{ species: reviewedShrimp, record: { quantity: 6 } }],
  candidateSpecies: unresolvedSnail,
  candidateQuantity: 1,
  intent: 'planned_addition',
});
assert.equal(identityUnresolvedSnail.status, 'insufficient_data');
assert.equal(identityUnresolvedSnail.metadata.domainStatus, 'insufficient_data');
assert.equal(getCompatibilityDecision(identityUnresolvedSnail).decisionReadiness, 'unknown');
assert.equal(getCompatibilityDecision(identityUnresolvedSnail).addPolicy, 'complete_information');
assert.ok(identityUnresolvedSnail.missingData.length > 0);
assert.doesNotMatch(identityUnresolvedSnail.summary, /没有发现明确.*阻断|未发现明确.*阻断/);

// Existing real catalog IDs, but altered presentation-only strings.
// An identity-held fish cannot gain a sourced hard temperature conflict.
const identityHeldFish = fishData.find(item => item.id === 'sp_0021');
const reviewedNeon = fishData.find(item => item.id === 'sp_0431');
assert.ok(identityHeldFish && reviewedNeon);
const displayOnlyTank: Aquarium = {
  ...tank, id: 'display-text-authority-boundary',
  dimensions: { length: '120', width: '45', height: '45' },
  fishes: [{ id: 'neon-display', fishId: reviewedNeon.id, quantity: 10, entryDate: '2026-11-17' }],
};
const baselineTextReview = reviewSpeciesAdditions({
  aquarium: displayOnlyTank,
  items: [{ fishId: identityHeldFish.id, quantity: 2 }],
  speciesCatalog: fishData,
});
const alteredPresentationCatalog = fishData.map(fish =>
  fish.id === identityHeldFish.id ? { ...fish, waterTemperature: '10-12°C', phLevel: '4-5', tankSize: '10000 L' }
  : fish.id === reviewedNeon.id ? { ...fish, waterTemperature: '30-35°C', phLevel: '8-9', tankSize: '1 L' }
  : fish,
);
const changedTextReview = reviewSpeciesAdditions({
  aquarium: displayOnlyTank,
  items: [{ fishId: identityHeldFish.id, quantity: 2 }],
  speciesCatalog: alteredPresentationCatalog,
});
assert.ok(baselineTextReview && changedTextReview);
assert.equal(baselineTextReview.status, 'insufficient_data');
assert.equal(changedTextReview.status, 'insufficient_data',
  'catalog display text must not gain reviewed hard incompatibility authority');
assert.equal(changedTextReview.policy, 'complete_information');
assert.ok(changedTextReview.decision.missingData.some(rule => rule.code === 'species_identity_unresolved'));
assert.ok(!changedTextReview.decision.blockingRules.some(rule => rule.code === 'temperature_range_conflict'),
  'unverified catalog temperature strings cannot turn into cited hard conflicts');


const reviewedPlaty = fishData.find(item => item.id === 'sp_0011');
const reviewedCherryBarb = fishData.find(item => item.id === 'sp_0012');
assert.ok(reviewedPlaty && reviewedCherryBarb, 'positive summary fixture requires two fully reviewed identity-ready fish');
const canonicalCompatible = evaluateTankCompatibility({
  tank: { ...tank, dimensions: { length: '120', width: '50', height: '50' }, targetTemperature: '25' },
  existingSpecies: [{ species: reviewedPlaty, record: { quantity: 6 } }],
  candidateSpecies: reviewedCherryBarb,
  candidateQuantity: 6,
  intent: 'planned_addition',
});
// Science correction (2026-11-21): two individually reviewed fish do NOT
// amount to a reviewed direct affirmative pair. The old positive fixture
// had no matching pair rule; preserve its reviewed source fields while
// refusing the previously green add authorization.
assert.equal(canonicalCompatible.status, 'insufficient_data');
assert.equal(getCompatibilityDecision(canonicalCompatible).decisionReadiness, 'unknown');
assert.equal(getCompatibilityDecision(canonicalCompatible).addPolicy, 'complete_information');
assert.equal(canonicalCompatible.warningRules.length, 0);
assert.ok(canonicalCompatible.missingData.some(rule => rule.code === 'positive_pair_direct_evidence_missing'
  && rule.reviewStatus === 'draft' && rule.citations.length === 0));
assert.doesNotMatch(canonicalCompatible.summary, /没有发现明确.*阻断|未发现明确.*阻断/);
assert.ok(!canonicalCompatible.passedRules.some(rule => rule.code === 'compatibility_clear'));

const domainOnlyWaterConflict = evaluateTankCompatibility({
  tank,
  existingSpecies: [{ species: reviewedA, record: { quantity: 5 } }],
  candidateSpecies: makeFish('saltwater-candidate', 'saltwater'),
  intent: 'planned_addition',
});
assert.equal(domainOnlyWaterConflict.status, 'not_recommended');
assert.ok(domainOnlyWaterConflict.blockingRules.some(rule => rule.code === 'candidate_tank_water_type_conflict'));

const legacyCompatibleDomainInsufficient = evaluateTankCompatibility({
  tank,
  existingSpecies: [],
  candidateSpecies: makeFish('unreviewed-candidate'),
  intent: 'planned_addition',
});
assert.equal(legacyCompatibleDomainInsufficient.metadata.domainStatus, 'insufficient_data');
assert.equal(legacyCompatibleDomainInsufficient.status, 'insufficient_data');
assert.equal(getCompatibilityDecision(legacyCompatibleDomainInsufficient).addPolicy, 'complete_information');
assert.equal(getCompatibilityDecision(legacyCompatibleDomainInsufficient).decisionReadiness, 'unknown');
assert.ok(legacyCompatibleDomainInsufficient.metadata.domainRuleCodes.includes('species_identity_unresolved'));
assert.ok(legacyCompatibleDomainInsufficient.metadata.domainRuleCodes.includes('identity_water_unresolved'));
const legacyEntryDecision = evaluateLegacyEntry({
  tank,
  existingSpecies: [],
  candidateSpecies: makeFish('unreviewed-candidate'),
  intent: 'planned_addition',
});
assert.equal(legacyEntryDecision.status, 'insufficient_data', 'legacy entry must not soften an unreviewed identity into caution');
assert.equal(legacyEntryDecision.metadata.domainStatus, legacyEntryDecision.status);

const recordExistingDecision = evaluateTankCompatibility({
  tank,
  existingSpecies: [],
  candidateSpecies: makeFish('unreviewed-candidate'),
  intent: 'record_existing',
});
assert.equal(recordExistingDecision.status, 'insufficient_data');
assert.equal(getCompatibilityDecision(recordExistingDecision, 'record_existing').addPolicy, 'allow', 'record-existing stays saveable even when identity authority is unknown');
assert.equal(getCompatibilityDecision(recordExistingDecision, 'record_existing').decisionReadiness, 'unknown');
const recordReview = reviewSpeciesAdditions({
  aquarium: tank,
  items: [{ fishId: 'unreviewed-candidate', quantity: 1 }],
  speciesCatalog: [makeFish('unreviewed-candidate')],
  intent: 'record_existing',
});
assert.equal(recordReview?.status, 'insufficient_data');
assert.equal(recordReview?.policy, 'save_with_unknown');

// This fixture tests the missing-tank path, not the separately proven GH hard conflict.
const plannedWithoutTank = evaluateTankCompatibility({
  existingSpecies: [{ species: reviewedPlaty, record: { quantity: 6 } }],
  candidateSpecies: reviewedCherryBarb,
});
assert.equal(plannedWithoutTank.status, 'insufficient_data');
assert.equal(getCompatibilityDecision(plannedWithoutTank).addPolicy, 'complete_information');

console.log('compatibility service authority verified: Domain status/policy wins and record-existing remains saveable');
