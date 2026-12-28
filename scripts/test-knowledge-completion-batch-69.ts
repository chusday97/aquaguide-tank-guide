import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { buildSpeciesKnowledgeProfile, getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';
import { getBestPhase2AuthorityField, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';

const ids = ['sp_0377','sp_0378','sp_0379','sp_0380','sp_0381','sp_0382','sp_0383','sp_0384'] as const;
assert.ok(phase2AuthorityBatchCount >= 69);

for (const id of ids) {
  const fish = fishData.find(item => item.id === id);
  assert.ok(fish, 'missing jellyfish catalog object ' + id);
  const knowledge = getReviewedSpeciesKnowledgeForFish(fish!);
  assert.equal(knowledge?.environment?.evidence.reviewStatus, 'reviewed', id + ' environment must be reviewed');
  assert.notEqual(knowledge?.environment?.evidence.confidence, 'unknown', id + ' environment must be supported');
  assert.equal(knowledge?.spaceAndGrowth?.evidence.reviewStatus, 'reviewed', id + ' space must be reviewed');
  assert.notEqual(knowledge?.spaceAndGrowth?.evidence.confidence, 'unknown', id + ' space must be supported');
  assert.equal(knowledge?.socialBehavior?.evidence.reviewStatus, 'reviewed', id + ' social must be reviewed');
  assert.notEqual(knowledge?.socialBehavior?.evidence.confidence, 'unknown', id + ' social must be supported');
  assert.equal(getBestPhase2AuthorityField(id, 'feeding')?.status, 'reviewed_supported', id + ' feeding must be supported');
  assert.ok(fish!.feedingProfile?.sourceUrl && !fish!.feedingProfile!.sourceUrl!.includes('google.com/search'), id + ' feeding source must be stable');
  assert.equal(fish!.feedingProfile?.feedingFrequency, undefined, id + ' experimental feeding schedule must not be generalized');
  assert.equal(fish!.feedingProfile?.portionRule, undefined, id + ' unsupported portion must stay absent');
  assert.equal(fish!.feedingProfile?.feedingLayer, undefined, id + ' generic all-layer template must stay absent');
  assert.equal(fish!.feedingProfile?.avoidFoods, undefined, id + ' generic avoid-food template must stay absent');

  const profile = buildSpeciesKnowledgeProfile(fish!);
  assert.equal(profile.facts.minVolumeLiters, undefined, id + ' experimental vessel or legacy liters must not become universal minimum volume');
}

for (const sourceId of [
  'aza-jellyfish-care-manual-2025',
  'springer-aurelia-aurita-metagenesis-2025',
  'pmc-aurelia-coerulea-metagenesis-2025',
  'frontiers-aurelia-coerulea-2022',
  'frontiers-jellyfish-rearing-2022',
  'pmc-cassiopea-andromeda-rearing-2025',
  'dlou-chrysaora-melanaster-2011',
]) {
  assert.equal(getKnowledgeSource(sourceId)?.reviewStatus, 'reviewed', 'missing reviewed source ' + sourceId);
}

const nettle = fishData.find(item => item.id === 'sp_0379')!;
const nettleProfile = buildSpeciesKnowledgeProfile(nettle);
assert.deepEqual(nettleProfile.facts.temperatureRange, { min: 21, max: 25 }, 'AZA exact medusa ideal temperature should surface for C. quinquecirrha');
assert.equal(nettleProfile.facts.phRange, undefined, 'legacy generic marine pH must not leak into reviewed C. quinquecirrha environment');

const melanaster = fishData.find(item => item.id === 'sp_0382')!;
const melanasterProfile = buildSpeciesKnowledgeProfile(melanaster);
assert.deepEqual(melanasterProfile.facts.phRange, { min: 7.3, max: 8.8 }, 'exact C. melanaster pH study should surface');
assert.equal(melanasterProfile.facts.temperatureRange, undefined, 'legacy 12–18°C must not leak without reviewed temperature authority');

const cassiopea = fishData.find(item => item.id === 'sp_0381')!;
assert.match(getReviewedSpeciesKnowledgeForFish(cassiopea)?.socialBehavior?.summary ?? '', /鱼类|无脊椎/);
assert.equal(buildSpeciesKnowledgeProfile(cassiopea).facts.temperatureRange, undefined, '25±1°C experimental rearing context must not be presented as universal optimum');

console.log('knowledge completion batch 69 jellyfish Wave B PASS: 8 explicit objects have field-scoped feeding/environment/space/social authority without generic liters or experimental-schedule leakage');
