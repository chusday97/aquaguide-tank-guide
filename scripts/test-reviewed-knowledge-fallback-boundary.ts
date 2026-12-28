import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { buildSpeciesKnowledgeProfile, getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';

const byId = (id: string) => {
  const fish = fishData.find(item => item.id === id);
  assert.ok(fish, 'missing catalog fish ' + id);
  return fish;
};

const snapper = byId('sp_0022');
const snapperReviewed = getReviewedSpeciesKnowledgeForFish(snapper);
assert.equal(snapperReviewed?.environment?.evidence.reviewStatus, 'reviewed');
assert.equal(snapperReviewed?.environment?.temperatureRangeC, undefined);
assert.equal(snapperReviewed?.environment?.phRange, undefined);
assert.equal(snapperReviewed?.spaceAndGrowth?.minVolumeLiters, undefined);
const snapperProfile = buildSpeciesKnowledgeProfile(snapper);
assert.equal(snapperProfile.facts.temperatureRange, undefined, 'reviewed environment must not backfill unsupported legacy temperature');
assert.equal(snapperProfile.facts.phRange, undefined, 'reviewed environment must not backfill unsupported legacy pH');
assert.equal(snapperProfile.facts.minVolumeLiters, undefined, 'reviewed space must not backfill unsupported legacy tank volume');

const yellowCatfish = byId('sp_0047');
const yellowReviewed = getReviewedSpeciesKnowledgeForFish(yellowCatfish);
assert.deepEqual(yellowReviewed?.environment?.temperatureRangeC, { min: 16, max: 25 });
assert.equal(yellowReviewed?.environment?.phRange, undefined);
assert.equal(yellowReviewed?.spaceAndGrowth?.minVolumeLiters, undefined);
const yellowProfile = buildSpeciesKnowledgeProfile(yellowCatfish);
assert.deepEqual(yellowProfile.facts.temperatureRange, { min: 16, max: 25 }, 'reviewed exact temperature must still surface');
assert.equal(yellowProfile.facts.phRange, undefined, 'unsupported legacy pH must not leak beside reviewed environment');
assert.equal(yellowProfile.facts.minVolumeLiters, undefined, 'explicit reviewed note saying minimum tank is unknown must not leak legacy 160 L');

const otocinclus = byId('sp_0013');
const otoProfile = buildSpeciesKnowledgeProfile(otocinclus);
assert.deepEqual(otoProfile.facts.temperatureRange, { min: 20, max: 25 });
assert.deepEqual(otoProfile.facts.phRange, { min: 6, max: 7.5 });
assert.equal(otoProfile.facts.minVolumeLiters, undefined, 'reviewed space without volume must not leak legacy 32 L');

console.log('reviewed knowledge fallback boundary PASS: reviewed sections suppress unsupported legacy temperature/pH/volume while preserving directly reviewed subfields');
