import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { buildSpeciesKnowledgeProfile, getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';
import { getBestPhase2AuthorityField, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';

const ids = ['sp_0460','sp_0461','sp_0462','sp_0463','sp_0464','sp_0465','sp_0466'] as const;
assert.ok(phase2AuthorityBatchCount >= 68);

for (const id of ids) {
  const fish = fishData.find(item => item.id === id);
  assert.ok(fish, 'missing turtle catalog object ' + id);
  const knowledge = getReviewedSpeciesKnowledgeForFish(fish!);
  assert.equal(knowledge?.environment?.evidence.reviewStatus, 'reviewed', id + ' environment must be reviewed');
  assert.notEqual(knowledge?.environment?.evidence.confidence, 'unknown', id + ' environment must be supported');
  assert.equal(knowledge?.spaceAndGrowth?.evidence.reviewStatus, 'reviewed', id + ' space must be reviewed');
  assert.notEqual(knowledge?.spaceAndGrowth?.evidence.confidence, 'unknown', id + ' space must be supported');
  assert.equal(knowledge?.socialBehavior?.evidence.reviewStatus, 'reviewed', id + ' social must be reviewed');
  assert.notEqual(knowledge?.socialBehavior?.evidence.confidence, 'unknown', id + ' social must be supported');
  assert.equal(getBestPhase2AuthorityField(id, 'feeding')?.status, 'reviewed_supported', id + ' feeding must be supported');
  assert.ok(fish!.feedingProfile?.sourceUrl && !fish!.feedingProfile!.sourceUrl!.includes('google.com/search'), id + ' feeding catalog source must be stable');
  assert.equal(fish!.feedingProfile?.feedingFrequency, undefined, id + ' unsupported fixed frequency must be removed');
  assert.equal(fish!.feedingProfile?.portionRule, undefined, id + ' unsupported portion rule must be removed');
  assert.equal(fish!.feedingProfile?.avoidFoods, undefined, id + ' unsupported avoid-food template must be removed');
}

for (const sourceId of [
  'merck-reptile-husbandry',
  'merck-reptile-space-requirements',
  'merck-red-eared-slider-husbandry',
  'nies-chinemys-reevesii',
  'npust-mauremys-sinensis',
  'iucn-mauremys-sinensis',
  'usgs-sternotherus-carinatus',
  'herpconbio-sternotherus-carinatus-diet',
  'usgs-staurotypus-salvinii',
  'iucn-carettochelys-insculpta',
  'tn-sternotherus-odoratus',
]) {
  assert.equal(getKnowledgeSource(sourceId)?.reviewStatus, 'reviewed', 'missing reviewed source ' + sourceId);
}

const pigNosed = fishData.find(item => item.id === 'sp_0465')!;
const pigProfile = buildSpeciesKnowledgeProfile(pigNosed);
assert.deepEqual(pigProfile.facts.waterTypes, ['freshwater', 'brackish']);
assert.equal(pigProfile.facts.waterType, 'unknown');
assert.equal(pigProfile.facts.minVolumeLiters, 1425, 'pig-nosed turtle adult maximum should use the reviewed purely-aquatic Merck space formula');
assert.equal(pigProfile.facts.temperatureRange, undefined, 'legacy 26–30°C must not leak without reviewed temperature authority');
assert.equal(pigProfile.facts.phRange, undefined, 'legacy pH must not leak without reviewed pH authority');

const razor = fishData.find(item => item.id === 'sp_0463')!;
const razorProfile = buildSpeciesKnowledgeProfile(razor);
assert.equal(razorProfile.facts.minVolumeLiters, undefined, 'legacy 100 L must not leak through reviewed space');
assert.equal(razor.feedingProfile?.feedingLayer, '底层');

console.log('knowledge completion batch 68 turtle Wave A PASS: 7 explicit objects have field-scoped feeding/environment/space/social authority without legacy schedule or tank-volume leakage');
