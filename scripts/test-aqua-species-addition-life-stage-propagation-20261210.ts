import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { reviewSpeciesAdditions, executeSpeciesAddition } from '../src/services/aquarium/species-addition.service';
import { getReviewedCompatibilityProfile, getReviewedStageRiskProfile } from '../src/data/compatibilityEvidence';
import type { CompatibilityEvidenceProvider } from '../src/services/compatibility/compatibility.service';
import { evaluateCompatibilityDecision } from '../src/modules/knowledge/compatibilityKnowledge';
import type { Aquarium, AquariumSpeciesBatch, LifeStage } from '../src/types';

const pick = (id: string) => { const fish = fishData.find(item => item.id === id); assert.ok(fish); return fish; };
const [neon, panda, ember, guppy] = ['sp_0431', 'sp_0443', 'sp_0469', 'sp_0436'].map(pick);
const batch = (lifeStage: LifeStage, id: string = lifeStage): AquariumSpeciesBatch => ({
  id, quantity: 8, entryDate: '2026-12-01T00:00:00Z', lifeStage,
  reproductiveState: 'normal', stateUpdatedAt: '2026-12-10T00:00:00Z',
});
const tank: Aquarium = { id: 'stage-propagation-qa', name: 'QA only', fishes: [],
  waterType: 'Freshwater', targetTemperature: '25', ph: '7', hardnessDgh: '8',
  dimensions: { length: '120', width: '45', height: '45' } };
const withResidents = (fishId: string, batches: AquariumSpeciesBatch[]): Aquarium => ({ ...tank,
  fishes: [{ id: 'resident', fishId, quantity: batches.reduce((n, item) => n + item.quantity, 0),
    entryDate: '2026-12-01T00:00:00Z', batches }] });
const stageGaps = (result: { missingData: Array<{ code: string }> }) => result.missingData.filter(rule => rule.code === 'positive_life_stage_unverified');
let checks = 0;
for (const stages of [['adult'], ['adult', 'juvenile']] as LifeStage[][]) {
  const aquarium = withResidents(neon.id, stages.map((stage, i) => batch(stage, `known-${i}`)));
  const review = reviewSpeciesAdditions({ aquarium, items: [{ fishId: panda.id, quantity: 8, lifeStage: 'adult' }], speciesCatalog: fishData });
  assert.ok(review);
  assert.equal(stageGaps(review.evaluations[0].result).length, 0, `known resident ${stages} and candidate stages must reach per-candidate assessment`);
  assert.equal(stageGaps(review.decision).length, 0, `known resident ${stages} must not become unknown when pair roles reverse`);
  assert.equal(review.policy, 'complete_information', 'missing direct positive evidence still prevents admission');
  checks++;
}
for (const residentBatches of [[], [batch('unknown')], [batch('adult'), batch('unknown')]]) {
  const aquarium = withResidents(neon.id, residentBatches);
  const review = reviewSpeciesAdditions({ aquarium, items: [{ fishId: panda.id, quantity: 8, lifeStage: 'adult' }], speciesCatalog: fishData });
  assert.ok(review);
  assert.ok(stageGaps(review.decision).length > 0, 'empty/unknown/mixed-unknown resident stages must remain unknown');
  assert.notEqual(review.policy, 'allow');
  checks++;
}
for (const ids of [[neon.id, panda.id], [neon.id, panda.id, ember.id]]) {
  const review = reviewSpeciesAdditions({ aquarium: tank, items: ids.map(fishId => ({ fishId, quantity: 8, lifeStage: 'adult' })), speciesCatalog: fishData });
  assert.ok(review);
  assert.equal(stageGaps(review.decision).length, 0, 'all planned peers have explicit adult stages');
  assert.ok(review.evaluations.every(item => stageGaps(item.result).length === 0));
  assert.equal(review.policy, 'complete_information', 'explicit stages cannot create a positive PairRule');
  checks++;
}
const adultTank = withResidents(neon.id, [batch('adult')]);
const unknownCandidate = reviewSpeciesAdditions({ aquarium: adultTank, items: [{ fishId: panda.id, quantity: 8 }], speciesCatalog: fishData });
assert.ok(unknownCandidate && stageGaps(unknownCandidate.decision).length > 0);
checks++;
const guppyTank = withResidents(guppy.id, [batch('adult')]);
const fry = reviewSpeciesAdditions({ aquarium: guppyTank, items: [{ fishId: guppy.id, quantity: 2, lifeStage: 'fry' }], speciesCatalog: fishData });
assert.ok(fry);
assert.ok(fry.decision.blockingRules.some(rule => rule.code === 'conspecific_fry_predation'), 'actual adult residents + planned fry must retain reviewed cannibalism block');
assert.equal(fry.policy, 'block');
const execute = executeSpeciesAddition({ aquarium: guppyTank, aquariums: [guppyTank], items: [{ fishId: guppy.id, quantity: 2, lifeStage: 'fry' }], speciesCatalog: fishData, confirmedCaution: true });
assert.equal(execute.added, false);
assert.deepEqual(execute.aquariums, [guppyTank]);
checks++;
// The generic combination API must also retain stage and batches while merging
// an existing and planned entry for the SAME species.
const merged = evaluateCompatibilityDecision({ tank: guppyTank, items: [
  { species: guppy, quantity: 8, origin: 'existing', existingBatches: [batch('adult')] },
  { species: guppy, quantity: 2, origin: 'candidate', candidateLifeStage: 'fry' },
] });
assert.ok(merged.blockingRules.some(rule => rule.code === 'conspecific_fry_predation'));
checks++;
// A planned same-species peer cannot supply the age of an unrecorded resident.
const legacyTank = withResidents(neon.id, []);
delete legacyTank.fishes[0].batches;
const overlap = reviewSpeciesAdditions({ aquarium: legacyTank, items: [
  { fishId: neon.id, quantity: 8, lifeStage: 'adult' },
  { fishId: panda.id, quantity: 8, lifeStage: 'adult' },
], speciesCatalog: fishData });
assert.ok(overlap);
assert.ok(stageGaps(overlap.evaluations.find(item => item.fish.id === panda.id)!.result).length > 0,
  'planned adult neon must not fill the unknown age of legacy resident neon');
checks++;
// Synthetic positive pair below is ONLY a mechanical persistence fixture,
// never a species fact, approved PairRule, runtime mutation or safety claim.
const fixtureProvider: CompatibilityEvidenceProvider = {
  getProfile: getReviewedCompatibilityProfile,
  getStageRisks: id => { const risk = getReviewedStageRiskProfile(id); return risk ? [risk] : []; },
  getPairRule: (left, right) => ({
    speciesIds: [left, right], verdict: 'compatible', riskType: 'TEST_ONLY',
    reason: 'SYNTHETIC_AUTHORIZATION_MECHANICS_ONLY', mitigation: [],
    basis: 'pair_rule', confidence: 'high', reviewStatus: 'reviewed',
    affectedSpeciesIds: [left, right], citations: [{ id: 'SYNTHETIC_TEST_ONLY',
      title: 'Not scientific evidence', publisher: 'TEST_ONLY', url: 'https://example.invalid/test-only',
      sourceType: 'curated_husbandry', reviewStatus: 'reviewed' }],
  }),
  authorityVersion: 'SYNTHETIC_MECHANICS_ONLY',
};
// Unknown age must remain blocked even when pair authorization is supplied
// by the mechanical fixture; missing PairRules must not mask a stage bypass.
for (const batches of [[], [batch('unknown')], [batch('adult'), batch('unknown')]]) {
  const unknownReview = reviewSpeciesAdditions({ aquarium: withResidents(neon.id, batches),
    items: [{ fishId: panda.id, quantity: 8, lifeStage: 'adult' }], speciesCatalog: fishData,
    evidenceProvider: fixtureProvider });
  assert.ok(unknownReview);
  assert.ok(stageGaps(unknownReview.decision).length > 0);
  assert.notEqual(unknownReview.policy, 'allow');
  checks++;
}
const refillWithPeer = reviewSpeciesAdditions({ aquarium: adultTank, items: [
  { fishId: neon.id, quantity: 2, lifeStage: 'adult' },
  { fishId: panda.id, quantity: 8, lifeStage: 'adult' },
], speciesCatalog: fishData, evidenceProvider: fixtureProvider });
assert.ok(refillWithPeer);
assert.equal(refillWithPeer.policy, 'allow', 'auxiliary same-species stage check cannot demand a new distinct pair');
assert.equal(refillWithPeer.decision.missingData.length, 0);
checks++;
const newFish = executeSpeciesAddition({ aquarium: adultTank, aquariums: [adultTank],
  items: [{ fishId: panda.id, quantity: 8, lifeStage: 'adult' }], speciesCatalog: fishData,
  evidenceProvider: fixtureProvider, confirmedCaution: true });
assert.equal(newFish.added, true, 'synthetic admission fixture must reach in-memory write path');
assert.equal(newFish.aquariums[0].fishes.find(item => item.fishId === panda.id)?.batches?.[0].lifeStage, 'adult');
const nextTank = newFish.aquariums[0];
const repeat = executeSpeciesAddition({ aquarium: nextTank, aquariums: [nextTank],
  items: [{ fishId: panda.id, quantity: 2, lifeStage: 'juvenile' }], speciesCatalog: fishData,
  evidenceProvider: fixtureProvider, confirmedCaution: true });
assert.equal(repeat.added, true);
const savedBatches = repeat.aquariums[0].fishes.find(item => item.fishId === panda.id)!.batches!;
assert.equal(savedBatches.length, 2);
assert.equal(savedBatches[0].lifeStage, 'adult');
assert.equal(savedBatches[1].lifeStage, 'juvenile');
assert.equal(nextTank.fishes.find(item => item.fishId === panda.id)!.batches!.length, 1, 'original aquarium immutable');
checks += 2;
console.log('AQUA_ADDITION_STAGE_PROPAGATION_PASS', JSON.stringify({ checks, realCatalog: true, positivePairEvidenceRequired: true, productionWrites: 0 }));
