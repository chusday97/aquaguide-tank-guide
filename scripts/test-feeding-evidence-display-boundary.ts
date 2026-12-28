import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fishData } from '../src/data/fishData';
import { fishSchema } from '../src/modules/species/species.schema';

for (const fish of fishData) fishSchema.parse(fish);

const evidenceStrictIds = new Set([
  'sp_0460','sp_0461','sp_0462','sp_0463','sp_0464','sp_0465','sp_0466',
  'sp_0377','sp_0378','sp_0379','sp_0380','sp_0381','sp_0382','sp_0383','sp_0384',
]);
for (const fish of fishData.filter(item => evidenceStrictIds.has(item.id))) {
  assert.equal(fish.feedingProfile?.feedingFrequency, undefined, fish.id + ' must not require a fabricated feeding frequency');
  assert.equal(fish.feedingProfile?.portionRule, undefined, fish.id + ' must not require a fabricated portion rule');
  assert.equal(fish.feedingProfile?.avoidFoods, undefined, fish.id + ' must not require a fabricated avoid-food rule');
  if (fish.category === '水母') assert.equal(fish.feedingProfile?.feedingLayer, undefined, fish.id + ' must not retain a fabricated all-layer rule');
}

const detailSource = fs.readFileSync('src/components/SpeciesDetailDialog.tsx', 'utf8');
assert.equal(detailSource.includes('fish.feedingProfile?.feedingFrequency'), false, 'Species Detail summary must use reviewed feeding presentation instead of raw profile frequency');
assert.equal(detailSource.includes('fish.feedingProfile?.portionRule'), false, 'Species Detail summary must use reviewed feeding presentation instead of raw profile portion');
for (const fabricated of ['每日少量投喂', '以数分钟内吃完为准', '过量投喂和长期残饵', 'Feed a small amount daily', 'Finish within a few minutes', 'Overfeeding and uneaten food']) {
  assert.equal(detailSource.includes(fabricated), false, 'Species Detail must not manufacture missing feeding fact: ' + fabricated);
}

const localizationSource = fs.readFileSync('src/i18n/localizeData.ts', 'utf8');
for (const fabricatedAssignment of [
  'fish.feedingProfile.feedingFrequency = "1-2 times daily"',
  'fish.feedingProfile.portionRule = "Eat within 3 minutes"',
  'fish.feedingProfile.avoidFoods = "Overfeeding; uneaten leftovers"',
]) {
  assert.equal(localizationSource.includes(fabricatedAssignment), false, 'language fallback must not manufacture feeding facts');
}

console.log('feeding evidence display boundary PASS: Species Detail reads reviewed feeding presentation and missing schedule/portion/avoid fields stay absent through schema/localization/presentation');
