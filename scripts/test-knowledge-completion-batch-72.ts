import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { buildSpeciesKnowledgeProfile, getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';
import { getBestPhase2AuthorityField, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';
import { phase2Batch72Authority } from '../src/modules/knowledge/phase2Batch72Authority';

const ids = ['sp_0107','sp_0128','sp_0132','sp_0467','sp_0470','sp_0471','sp_0472'] as const;
assert.ok(phase2AuthorityBatchCount >= 72);

for (const id of ids) {
  const fish = fishData.find(item => item.id === id);
  assert.ok(fish, 'missing Batch72 catalog object ' + id);
  const knowledge = getReviewedSpeciesKnowledgeForFish(fish!);
  assert.equal(knowledge?.environment?.evidence.reviewStatus, 'reviewed', id + ' environment must be reviewed');
  assert.notEqual(knowledge?.environment?.evidence.confidence, 'unknown', id + ' environment must be supported');
  assert.equal(knowledge?.spaceAndGrowth?.evidence.reviewStatus, 'reviewed', id + ' space must be reviewed');
  assert.notEqual(knowledge?.spaceAndGrowth?.evidence.confidence, 'unknown', id + ' space must be supported');
  assert.equal(knowledge?.socialBehavior?.evidence.reviewStatus, 'reviewed', id + ' social field must have reviewed boundary');
  assert.equal(knowledge?.socialBehavior?.evidence.confidence, 'unknown', id + ' Batch72 must not promote social facts');
  assert.equal(knowledge?.sexIdentification.evidence?.reviewStatus, 'reviewed', id + ' sex field must have reviewed boundary');
  assert.equal(knowledge?.sexIdentification.evidence?.confidence, 'unknown', id + ' Batch72 must not promote sexing facts');
  assert.equal(getBestPhase2AuthorityField(id, 'feeding')?.status, 'reviewed_supported', id + ' feeding must be supported');
  assert.equal(getBestPhase2AuthorityField(id, 'care')?.status, 'reviewed_unknown', id + ' care must stay reviewed_unknown');
  assert.ok(fish!.feedingProfile?.sourceUrl && !fish!.feedingProfile!.sourceUrl!.includes('google.com/search'), id + ' feeding source must be stable');
  assert.equal(fish!.feedingProfile?.feedingFrequency, undefined, id + ' fixed frequency must stay unreviewed');
  assert.equal(fish!.feedingProfile?.portionRule, undefined, id + ' portion rule must stay unreviewed');
  assert.equal(fish!.feedingProfile?.feedingLayer, undefined, id + ' generic feeding layer must stay unreviewed');
  assert.equal(fish!.feedingProfile?.avoidFoods, undefined, id + ' generic avoid-food rule must stay unreviewed');
  const sourceId = getBestPhase2AuthorityField(id, 'feeding')!.citationIds[0];
  assert.equal(getKnowledgeSource(sourceId)?.reviewStatus, 'reviewed', id + ' source must be registered/reviewed');
}

const expected = {
  sp_0107: { temperature: { min: 23, max: 29 }, ph: { min: 5.5, max: 7.5 }, liters: 540 },
  sp_0128: { temperature: { min: 16, max: 24 }, ph: { min: 6.5, max: 8 }, liters: 54 },
  sp_0132: { temperature: { min: 20, max: 30 }, ph: { min: 6.5, max: 8 }, liters: 72 },
  sp_0467: { temperature: { min: 20, max: 28 }, ph: { min: 5, max: 7 }, liters: 72 },
  sp_0470: { temperature: { min: 20, max: 28 }, ph: { min: 5, max: 7.5 }, liters: 72 },
  sp_0471: { temperature: { min: 24, max: 28 }, ph: { min: 5.5, max: 7 }, liters: 68 },
} as const;
for (const [id, e] of Object.entries(expected)) {
  const profile = buildSpeciesKnowledgeProfile(fishData.find(x => x.id === id)!);
  assert.deepEqual(profile.facts.temperatureRange, e.temperature, id + ' runtime temperature mismatch');
  assert.deepEqual(profile.facts.phRange, e.ph, id + ' runtime pH mismatch');
  assert.equal(profile.facts.minVolumeLiters, e.liters, id + ' runtime tank volume mismatch');
}

const thayeria = getReviewedSpeciesKnowledgeForFish(fishData.find(x => x.id === 'sp_0472')!);
assert.deepEqual(thayeria?.environment?.temperatureRangeC, { min: 22, max: 28 });
assert.equal(thayeria?.environment?.phRange, undefined, 'Thayeria pH must remain unpromoted because the reviewed page does not record it');
assert.deepEqual(thayeria?.environment?.hardnessDgh, { min: 0, max: 20 });
assert.equal(thayeria?.spaceAndGrowth?.minVolumeLiters, 68);

assert.equal(phase2Batch72Authority.sp_0473, undefined, 'Batch72 itself must not promote Nannostomus before the later source-conflict adjudication');

console.log('knowledge completion batch 72 PASS: 7 exact freshwater/tetra identities close feeding+environment+space without prematurely promoting Nannostomus');
