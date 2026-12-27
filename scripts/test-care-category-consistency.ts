import assert from 'node:assert/strict';
import { careTopicsData } from '../src/data/careTopicsData';
import { applyLocalization } from '../src/i18n/localizeData';
import {
  getCareCategoryTopicIds,
  type CareCategoryId,
} from '../src/services/care/care-category.service';

const categoryIds: CareCategoryId[] = [
  'water_quality',
  'new_stock',
  'fish_health',
  'equipment',
  'breeding',
  'maintenance',
  'feeding',
  'death',
  'beginner',
];

applyLocalization('zh-CN');
const chineseResults = Object.fromEntries(categoryIds.map(id => [id, getCareCategoryTopicIds(careTopicsData, id)]));

applyLocalization('en');
const englishResults = Object.fromEntries(categoryIds.map(id => [id, getCareCategoryTopicIds(careTopicsData, id)]));

categoryIds.forEach(id => {
  assert.deepEqual(englishResults[id], chineseResults[id], `${id} must return the same Guide IDs in Chinese and English`);
});

assert.ok(chineseResults.new_stock.includes('care_01'), 'new_stock should include the canonical acclimation Guide');
assert.ok(chineseResults.new_stock.includes('care_02'), 'new_stock should include the canonical aquatic-plant preparation Guide');
assert.ok(chineseResults.new_stock.length >= 2, 'new_stock must not collapse into a single Guide');
assert.equal(chineseResults.death.length, 0, 'no synthetic legacy death article should be recreated when the 34-Guide catalog has no death Guide');
for (const id of ['fish_health', 'water_quality', 'new_stock', 'feeding', 'maintenance', 'breeding', 'equipment'] as CareCategoryId[]) {
  assert.ok(chineseResults[id].length > 0, `${id} should contain at least one canonical Guide`);
}

applyLocalization('zh-CN');
console.log('care category IDs verified: Chinese and English return identical article sets');
