import assert from 'node:assert/strict';
import { evaluateCompatibility, type DomainSpeciesFact } from '../packages/domain-rules/src/compatibility';
import { fishData } from '../src/data/fishData';
import { getApprovedCatalogGhReview } from '../src/data/catalogFieldReviews';
import { getPublicApprovedCatalogGhReview } from '../src/data/catalogReviewedPublicProjection';
import { evaluateSpeciesCombination, evaluateTankCompatibility } from '../src/services/compatibility/compatibility.service';

const base = (id: string, min?: number, max?: number): DomainSpeciesFact => ({
  id, waterType: 'freshwater',
  temperatureMinC: 22, temperatureMaxC: 26, phMin: 6.4, phMax: 7,
  hardnessMinDgh: min, hardnessMaxDgh: max,
  reviewed: true, compatibilityRequiredFacts: [], behaviorTraits: [],
});
const decide = (a: DomainSpeciesFact, b: DomainSpeciesFact) => evaluateCompatibility({
  intent: 'record_existing', tank: null, existingSpecies: [a],
  candidateSpecies: b, candidateQuantity: 1,
});
const conflict = decide(base('a', 1, 2), base('b', 9, 19));
assert.equal(conflict.status, 'not_recommended');
assert(conflict.ruleCodes.includes('gh_range_conflict'));
const boundary = decide(base('a', 1, 5), base('b', 5, 19));
assert.equal(boundary.status, 'caution');
assert(boundary.ruleCodes.includes('gh_range_edge_overlap'));
assert(!decide(base('a', 1, 2), base('b')).ruleCodes.some(x => x.startsWith('gh_range_')));

const fish = (id: string) => {
  const found = fishData.find(f => f.id === id);
  assert(found, 'Missing real species ' + id);
  return found;
};
// The earlier descriptive FishBase ranges are not approved exact-species GH
// fields in the current Reviewer/Field Authority. They must not drive a
// real-species conflict, match, or an authorization to stock.
for (const id of ['sp_0431','sp_0436','sp_0468','sp_0469','sp_0171']) {
  assert.equal(getApprovedCatalogGhReview(id), null);
  assert.equal(getPublicApprovedCatalogGhReview(id), null);
}
const neon = fish('sp_0431'), guppy = fish('sp_0436');
const rejected = evaluateSpeciesCombination([neon, guppy]);
assert.equal(rejected.status, 'caution');
assert(rejected.metadata.domainRuleCodes.includes('ph_range_edge_overlap'));
assert(!rejected.metadata.domainRuleCodes.some(x => x.startsWith('gh_range_')));
const reversed = evaluateSpeciesCombination([guppy, neon]);
assert.equal(reversed.status, rejected.status);
assert.deepEqual(reversed.metadata.domainRuleCodes, rejected.metadata.domainRuleCodes);

const screened = evaluateSpeciesCombination([fish('sp_0468'), fish('sp_0469')]);
assert(screened.metadata.domainRuleCodes.includes('species_only_basic_screening'));
assert(!screened.metadata.domainRuleCodes.some(x => x.startsWith('gh_range_')));
const matches = screened.passedRules.filter(x => x.code === 'gh_range_overlap');
assert.equal(matches.length, 0, 'Unapproved GH cannot create a match');
const unreviewedVariantGh = evaluateSpeciesCombination([fish('sp_0171'), neon]);
assert(!unreviewedVariantGh.metadata.domainRuleCodes.some(x => x.startsWith('gh_range_')),
  'Canonical variants must not inherit unapproved GH');
const tankGH = evaluateTankCompatibility({
  tank: {id:'gh-measurement',name:'GH measurement test',fishes:[],
    dimensions:{length:'120',width:'45',height:'45'},waterType:'Freshwater',
    targetTemperature:'25',ph:'6.7',hardnessDgh:'20'},
  existingSpecies:[{species:fish('sp_0468'),record:{quantity:8}}],
  candidateSpecies:fish('sp_0469'),candidateQuantity:8,
  candidateLifeStage:'adult',intent:'planned_addition',
});
assert(!tankGH.metadata.domainRuleCodes.includes('tank_gh_outside_reviewed_range'));
assert(!tankGH.warningRules.some(r => r.code === 'tank_gh_outside_reviewed_range'));
assert.equal(tankGH.status,'insufficient_data');
assert(tankGH.metadata.domainRuleCodes.includes('positive_pair_direct_evidence_missing'),
  'Species-only screening does not authorize real stocking');
const tankNoGH = evaluateTankCompatibility({
  tank: {id:'gh-unmeasured',name:'GH unmeasured test',fishes:[],
    dimensions:{length:'120',width:'45',height:'45'},waterType:'Freshwater',
    targetTemperature:'25',ph:'6.7'},
  existingSpecies:[{species:fish('sp_0468'),record:{quantity:8}}],
  candidateSpecies:fish('sp_0469'),candidateQuantity:8,
  candidateLifeStage:'adult',intent:'planned_addition',
});
assert(!tankNoGH.metadata.domainRuleCodes.includes('tank_gh_outside_reviewed_range'),
  'No measured GH is not evidence of mismatch');
assert.deepEqual(tankNoGH.metadata.domainRuleCodes, tankGH.metadata.domainRuleCodes);
assert.equal(tankNoGH.status, tankGH.status);
console.log('AQUA_REVIEWED_GH_COMPATIBILITY_PASS', JSON.stringify({
  syntheticReviewedConflict: conflict.status, syntheticReviewedEdge: boundary.status,
  realUnapprovedGhPair: rejected.status, realSpeciesOnlyScreening: screened.status,
  unsupportedGhExplanations: matches.length, plannedStocking: tankGH.status,
}));
