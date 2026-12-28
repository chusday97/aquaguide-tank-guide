import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { resolveSpeciesFeedingPresentation } from '../src/modules/knowledge/speciesFeedingPresentation';

const byId = (id: string) => {
  const fish = fishData.find(item => item.id === id);
  assert.ok(fish, id);
  return fish!;
};

const inherited = fishData
  .map(fish => ({ fish, presentation: resolveSpeciesFeedingPresentation(fish) }))
  .filter(item => item.presentation?.mode === 'inherited');

assert.equal(inherited.length, 46, 'feeding bridge must include the prior 37 reviewed bridges plus 9 Batch99 parent/taxon feeding bridges');

const marble = resolveSpeciesFeedingPresentation(byId('sp_0176'));
assert.equal(marble?.mode, 'inherited');
assert.equal(marble?.inheritedFromSpeciesId, 'sp_0446');
assert.ok(marble?.recommendedFoods);
assert.equal(marble?.feedingFrequency, undefined);
assert.equal(marble?.portionRule, undefined);
assert.equal(marble?.feedingLayer, undefined);
assert.ok(marble?.sourceIds.length);

const redArowana = resolveSpeciesFeedingPresentation(byId('sp_0104'));
assert.equal(redArowana?.mode, 'inherited');
assert.equal(redArowana?.inheritedFromSpeciesId, 'sp_0103');
assert.ok(redArowana?.feedingType);
assert.equal(redArowana?.recommendedFoods, undefined, 'parent sourceFields only prove diet/feeding type; legacy aquarium meat menu must not leak through');
assert.equal(redArowana?.feedingFrequency, undefined);
assert.equal(redArowana?.portionRule, undefined);

const directGoldRam = resolveSpeciesFeedingPresentation(byId('sp_0016'));
assert.equal(directGoldRam?.mode, 'inherited', 'reviewed canonical parent presentation may replace a weak Google-backed public profile even when direct variant authority exists');
assert.ok(directGoldRam?.sourceIds.includes('aquarium-industries-ramirezi-care-sheet'), 'direct reviewed variant citation stays in provenance');

for (const bridged of ['sp_0242','sp_0284','sp_0338','sp_0408','sp_0224','sp_0258','sp_0156','sp_0445']) {
  const presentation = resolveSpeciesFeedingPresentation(byId(bridged));
  assert.equal(presentation?.mode, 'inherited', bridged + ' must use reviewed Batch99 parent/taxon feeding bridge');
  assert.equal(presentation?.feedingFrequency, undefined, bridged);
  assert.equal(presentation?.portionRule, undefined, bridged);
  assert.equal(presentation?.feedingLayer, undefined, bridged);
}
for (const blocked of ['sp_0370','sp_0401']) {
  assert.equal(resolveSpeciesFeedingPresentation(byId(blocked))?.mode, undefined, blocked + ' non-fish trade variant must not enter fish feeding inheritance');
}
assert.notEqual(resolveSpeciesFeedingPresentation(byId('sp_0240'))?.mode, 'inherited', 'Batch97 longfin feeding authority is direct reviewed authority rather than the generic parent/taxon presentation bridge');

const ranchu = resolveSpeciesFeedingPresentation(byId('sp_0063'));
assert.equal(ranchu?.mode, 'inherited');
assert.equal(ranchu?.inheritedFromTaxonScientificName, 'Carassius auratus');
assert.match(ranchu?.recommendedFoods ?? '', /植物|甲壳|昆虫|碎屑/);
assert.equal(ranchu?.feedingFrequency, undefined);
assert.equal(ranchu?.portionRule, undefined);
assert.equal(ranchu?.feedingLayer, undefined);
assert.ok(ranchu?.sourceIds.includes('fishbase-carassius-auratus-feeding'));
assert.ok(ranchu?.sourceIds.includes('usgs-carassius-auratus-ecology'));

assert.notEqual(resolveSpeciesFeedingPresentation(byId('sp_0065'))?.mode, 'inherited', 'sp_0065 existing reviewed trophic object-specific gate must override the Carassius taxon bridge');

const parent = resolveSpeciesFeedingPresentation(byId('sp_0446'));
assert.equal(parent?.mode, 'direct');
assert.ok(parent?.recommendedFoods);
assert.equal(parent?.feedingFrequency, undefined, 'unreviewed schedule must be filtered from direct parent presentation');
assert.equal(parent?.portionRule, undefined, 'unreviewed portion must be filtered from direct parent presentation');

console.log('species feeding presentation PASS: 46 reviewed inherited presentations expose feeding core only; Batch99 adds 9 explicit parent/taxon bridges while Butterfly Tail, hard species feeding ceilings, unsupported schedule/portion/layer and non-fish variants remain blocked');
