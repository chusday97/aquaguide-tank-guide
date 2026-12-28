import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { getCompatibilitySpeciesOverview } from '../src/services/compatibility/compatibility-species-overview.service';

const get = (id: string) => {
  const fish = fishData.find(item => item.id === id);
  assert.ok(fish, 'species exists: ' + id);
  return getCompatibilitySpeciesOverview(fish);
};
const white = get('sp_0434');
const guppy = get('sp_0436');
const neon = get('sp_0431');
const rummy = get('sp_0433');
const parrot = get('sp_0021');
assert.deepEqual(white.temperature, {value: '18–22°C', reviewed: true},
  'reviewed water temp must override outdated catalog 14-22');
assert.equal(white.ph.value, '6–8');
assert.deepEqual(white.gh, {value: '5–19 dGH', reviewed: true});
assert.equal(white.environment.value, '淡水 · 中层');
assert.equal(white.temperament.value, '温和 · 群游');
assert.equal(white.space.value, '≥54L');
assert.equal(guppy.environment.value, '淡水');
assert.equal(guppy.environmentNote, '另有汽水环境记录，不代表家庭饲养需要加盐');
assert.equal(guppy.gh.value, '9–19 dGH');
assert.equal(neon.gh.value, '1–2 dGH');
assert.equal(neon.temperature.value, '20–26°C');
// Rummy-nose tetra's verified Seriously Fish source specifies 90 cm length,
// not a science-reviewed litre minimum. Never substitute legacy 40 L.
assert.deepEqual(rummy.reviewedTank, {minVolumeLiters:null,minLengthCm:90});
assert.deepEqual(rummy.space, {value:'≥90cm 缸长',reviewed:true});
assert.ok(!rummy.space.value.includes('40'));
assert.equal(rummy.identityHeld,false);
assert.equal(neon.reviewedTank?.minVolumeLiters,54);
assert.equal(neon.space.value,'≥54L');
assert.equal(parrot.identityHeld, true);
assert.deepEqual(parrot.temperature, {value: '20-28°C', reviewed: false});
assert.deepEqual(parrot.gh, {value: '待核验', reviewed: false});
assert.equal(parrot.environment.value, '待核验');
assert.equal(parrot.temperament.reviewed, false);
assert.notEqual(parrot.space.reviewed, true);
// Across the current 486-species catalog, every reviewed freshwater/brackish
// occurrence must be retained as a secondary record rather than implying
// that a family freshwater tank should add salt. The engine data is untouched.
const reviewedDualEnvironmentIds = [
  'sp_0026', 'sp_0037', 'sp_0041', 'sp_0042', 'sp_0048',
  'sp_0054', 'sp_0131', 'sp_0362', 'sp_0436', 'sp_0475',
];
for (const id of reviewedDualEnvironmentIds) {
  const overview = get(id);
  assert.equal(overview.environment.reviewed, true, 'reviewed water record: ' + id);
  assert.ok(overview.environment.value.startsWith('淡水'), 'freshwater is visibly recorded: ' + id);
  assert.ok(!overview.environment.value.includes('汽水'), 'brackish is not shown as an equal daily care setting: ' + id);
  assert.equal(overview.environmentNote, '另有汽水环境记录，不代表家庭饲养需要加盐');
}
assert.equal(fishData.length, 486, 'run full current catalog inventory');
for (const fish of fishData) {
  const overview = getCompatibilitySpeciesOverview(fish);
  if (overview.environmentNote) {
    assert.ok(reviewedDualEnvironmentIds.includes(fish.id), 'only admitted reviewed multi-water records may get this note: '+fish.id);
  }
}
assert.equal(white.environmentNote, undefined, 'single freshwater environment should not fabricate brackish evidence');
assert.equal(parrot.environmentNote, undefined, 'held identity cannot inherit extra habitat claims');
console.log('AQUA_REVIEWED_MULTI_WATER_HABITAT_PRESENTATION_10_OF_486_PASS');
console.log('AQUA_SPECIES_OVERVIEW_REVIEWED_OR_CATALOG_REFERENCE_PASS',
  JSON.stringify({reviewedWhiteCloudTemp:white.temperature.value,
    reviewedWhiteCloudGh:white.gh.value,guppyWater:guppy.environment.value,
    neonGh:neon.gh.value,parrotIdentityHeld:parrot.identityHeld,
    approvedNewScientificFacts:0}));
