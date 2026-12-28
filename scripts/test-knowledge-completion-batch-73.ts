import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { buildSpeciesKnowledgeProfile, getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';
import { getBestPhase2AuthorityField, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';
import { phase2Batch73Authority } from '../src/modules/knowledge/phase2Batch73Authority';

const ids = ['sp_0037', 'sp_0040', 'sp_0041'] as const;
assert.ok(phase2AuthorityBatchCount >= 73);

for (const id of ids) {
  const fish = fishData.find(item => item.id === id);
  assert.ok(fish, 'missing Batch73 catalog object ' + id);
  const knowledge = getReviewedSpeciesKnowledgeForFish(fish!);
  assert.equal(knowledge?.environment?.evidence.reviewStatus, 'reviewed', id + ' environment must be reviewed');
  assert.notEqual(knowledge?.environment?.evidence.confidence, 'unknown', id + ' environment must be supported');
  assert.equal(knowledge?.spaceAndGrowth?.evidence.reviewStatus, 'reviewed', id + ' space must be reviewed');
  assert.notEqual(knowledge?.spaceAndGrowth?.evidence.confidence, 'unknown', id + ' space must be supported');
  assert.equal(knowledge?.socialBehavior?.evidence.reviewStatus, 'reviewed', id + ' social boundary must be reviewed');
  assert.equal(knowledge?.socialBehavior?.evidence.confidence, 'unknown', id + ' Batch73 must not promote social facts');
  assert.equal(knowledge?.sexIdentification.evidence?.reviewStatus, 'reviewed', id + ' sex boundary must be reviewed');
  assert.equal(knowledge?.sexIdentification.evidence?.confidence, 'unknown', id + ' Batch73 must not promote sexing facts');
  assert.equal(getBestPhase2AuthorityField(id, 'feeding')?.status, 'reviewed_supported', id + ' feeding must be supported');
  assert.equal(getBestPhase2AuthorityField(id, 'care')?.status, 'reviewed_unknown', id + ' care must remain reviewed_unknown');
  assert.ok(fish!.feedingProfile?.sourceUrl && !fish!.feedingProfile!.sourceUrl!.includes('google.com/search'), id + ' feeding source must not be Google search');
  assert.equal(fish!.feedingProfile?.feedingFrequency, undefined, id + ' fixed feeding frequency must stay absent');
  assert.equal(fish!.feedingProfile?.portionRule, undefined, id + ' portion rule must stay absent');
  assert.equal(fish!.feedingProfile?.feedingLayer, undefined, id + ' generic feeding layer must stay absent');
  assert.equal(fish!.feedingProfile?.avoidFoods, undefined, id + ' generic avoid-food rule must stay absent');
  const sourceId = getBestPhase2AuthorityField(id, 'feeding')!.citationIds[0];
  assert.equal(getKnowledgeSource(sourceId)?.reviewStatus, 'reviewed', id + ' feeding source must be registered/reviewed');
}

const bitterling = getReviewedSpeciesKnowledgeForFish(fishData.find(x => x.id === 'sp_0037')!);
assert.deepEqual(bitterling?.environment?.waterTypes, ['freshwater', 'brackish']);
assert.deepEqual(bitterling?.environment?.temperatureRangeC, { min: 14, max: 22 });
assert.deepEqual(bitterling?.environment?.phRange, { min: 6, max: 8 });
assert.deepEqual(bitterling?.environment?.hardnessDgh, { min: 2, max: 15 });
assert.deepEqual(bitterling?.spaceAndGrowth?.adultLengthCm, { max: 27.5, measurement: 'SL' });
assert.equal(bitterling?.spaceAndGrowth?.minTankLengthCm, 180);
assert.equal(bitterling?.spaceAndGrowth?.minVolumeLiters, 648);

const abbottina = getReviewedSpeciesKnowledgeForFish(fishData.find(x => x.id === 'sp_0041')!);
assert.deepEqual(abbottina?.environment?.waterTypes, ['freshwater', 'brackish']);
assert.deepEqual(abbottina?.environment?.temperatureRangeC, { min: 16, max: 24 });
assert.deepEqual(abbottina?.environment?.phRange, { min: 6, max: 8 });
assert.deepEqual(abbottina?.environment?.hardnessDgh, { min: 2, max: 15 });
assert.deepEqual(abbottina?.spaceAndGrowth?.adultLengthCm, { max: 15, measurement: 'SL' });
assert.equal(abbottina?.spaceAndGrowth?.minTankLengthCm, 150);
assert.equal(abbottina?.spaceAndGrowth?.minVolumeLiters, 304);

const cobitisFish = fishData.find(x => x.id === 'sp_0040')!;
const cobitis = getReviewedSpeciesKnowledgeForFish(cobitisFish);
assert.equal(cobitis?.environment?.waterType, 'freshwater');
assert.equal(cobitis?.environment?.temperatureRangeC, undefined, 'Cobitis ecology source must not invent aquarium temperature');
assert.equal(cobitis?.environment?.phRange, undefined, 'Cobitis ecology source must not invent aquarium pH');
assert.deepEqual(cobitis?.spaceAndGrowth?.adultLengthCm, { max: 13.5, measurement: 'unknown' });
assert.equal(cobitis?.spaceAndGrowth?.minVolumeLiters, undefined, 'Cobitis ecology source must not invent minimum liters');
const cobitisRuntime = buildSpeciesKnowledgeProfile(cobitisFish);
assert.equal(cobitisRuntime.facts.temperatureRange, undefined, 'legacy Cobitis temperature must not leak into reviewed runtime facts');
assert.equal(cobitisRuntime.facts.phRange, undefined, 'legacy Cobitis pH must not leak into reviewed runtime facts');
assert.equal(cobitisRuntime.facts.minVolumeLiters, undefined, 'legacy Cobitis tank volume must not leak into reviewed runtime facts');

assert.equal(phase2Batch73Authority.sp_0039, undefined, 'Batch73 itself must not promote Pseudogastromyzon fangi without the later taxonomy bridge');
assert.equal(phase2Batch73Authority.sp_0046, undefined, 'Batch73 itself must not promote Aphyocypris chinensis from juvenile-only evidence');

console.log('knowledge completion batch 73 PASS: 3 evidence-safe freshwater identities closed without promoting the two held Batch73 targets');
