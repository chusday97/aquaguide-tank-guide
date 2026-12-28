import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { buildSpeciesKnowledgeProfile, getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';
import { getBestPhase2AuthorityField, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';

const ids = ['sp_0318','sp_0319'] as const;
assert.ok(phase2AuthorityBatchCount >= 70);

for (const id of ids) {
  const fish = fishData.find(item => item.id === id);
  assert.ok(fish, 'missing LPS catalog object ' + id);
  const knowledge = getReviewedSpeciesKnowledgeForFish(fish!);
  assert.equal(knowledge?.environment?.evidence.reviewStatus, 'reviewed', id + ' environment must be reviewed');
  assert.notEqual(knowledge?.environment?.evidence.confidence, 'unknown', id + ' environment must be supported');
  assert.equal(knowledge?.spaceAndGrowth?.evidence.reviewStatus, 'reviewed', id + ' space must be reviewed');
  assert.notEqual(knowledge?.spaceAndGrowth?.evidence.confidence, 'unknown', id + ' space must be supported');
  assert.equal(knowledge?.socialBehavior?.evidence.reviewStatus, 'reviewed', id + ' social must be reviewed');
  assert.notEqual(knowledge?.socialBehavior?.evidence.confidence, 'unknown', id + ' social must be supported');
  assert.equal(getBestPhase2AuthorityField(id, 'feeding')?.status, 'reviewed_supported', id + ' feeding must be supported');
  assert.ok(fish!.feedingProfile?.sourceUrl && !fish!.feedingProfile!.sourceUrl!.includes('google.com/search'), id + ' feeding source must be stable');
  assert.equal(fish!.feedingProfile?.feedingFrequency, undefined, id + ' culture feeding schedule must not be generalized');
  assert.equal(fish!.feedingProfile?.portionRule, undefined, id + ' unsupported portion must stay absent');
  assert.equal(fish!.feedingProfile?.feedingLayer, undefined, id + ' coral all-layer template must stay absent');
  assert.equal(fish!.feedingProfile?.avoidFoods, undefined, id + ' generic avoid-food template must stay absent');

  const profile = buildSpeciesKnowledgeProfile(fish!);
  assert.equal(profile.facts.minVolumeLiters, undefined, id + ' legacy liters must not leak through reviewed coral space');
  assert.equal(profile.facts.temperatureRange, undefined, id + ' culture temperature must remain context unless explicitly promoted as species optimum');
  assert.equal(profile.facts.phRange, undefined, id + ' genus culture pH must remain context rather than exact-species optimum');
}

for (const sourceId of [
  'vietnam-lps-culture-2014',
  'corals-world-plerogyra-sinuosa',
  'pmc-euphyllia-glabrescens-husbandry',
  'jfst-euphyllia-glabrescens-propagation-2023',
  'wa-museum-euphyllia-glabrescens',
  'peerj-euphyllia-fimbriaphyllia-2017',
]) {
  assert.equal(getKnowledgeSource(sourceId)?.reviewStatus, 'reviewed', 'missing reviewed source ' + sourceId);
}

const bubble = fishData.find(item => item.id === 'sp_0318')!;
assert.match(getReviewedSpeciesKnowledgeForFish(bubble)?.socialBehavior?.summary ?? '', /攻击|接触/);
assert.match(bubble.feedingProfile?.feedingType ?? '', /光合共生/);

const torch = fishData.find(item => item.id === 'sp_0319')!;
assert.match(getReviewedSpeciesKnowledgeForFish(torch)?.socialBehavior?.summary ?? '', /扫帚触手|相邻/);
assert.match(torch.feedingProfile?.recommendedFoods ?? '', /SPS/);

console.log('knowledge completion batch 70 LPS culture wave PASS: Plerogyra sinuosa and Euphyllia glabrescens have field-scoped feeding/environment/space/social authority without legacy liters or experimental-schedule leakage');
