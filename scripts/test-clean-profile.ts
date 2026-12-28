import assert from 'node:assert/strict';
import {
  formatCleanAdultLength,
  getCleanSpeciesProfile,
  getRuntimeFishById,
  parseCleanPhRange,
  parseCleanTankSize,
  parseCleanTempRange,
} from '../src/services/aquarium/clean-profile.service';

// 1. Temperature parsing across hyphen, en-dash, tilde, C / ℃
assert.deepEqual(parseCleanTempRange('15-28°C'), { min: 15, max: 28 });
assert.deepEqual(parseCleanTempRange('22–28℃'), { min: 22, max: 28 });
assert.deepEqual(parseCleanTempRange('24~26°C'), { min: 24, max: 26 });
assert.deepEqual(parseCleanTempRange('25°C'), { min: 25, max: 25 });
assert.equal(parseCleanTempRange(''), null);

// 2. pH parsing
assert.deepEqual(parseCleanPhRange('6.5-8.0'), { min: 6.5, max: 8.0 });
assert.deepEqual(parseCleanPhRange('pH 5.5–6.8'), { min: 5.5, max: 6.8 });
assert.equal(parseCleanPhRange('invalid'), null);

// 3. Tank size parsing: liters + rounding + footprint preservation (never convert footprint to liters)
assert.deepEqual(parseCleanTankSize('至少 30 升'), { liters: 30, footprintText: null, text: '≥30L' });
assert.deepEqual(parseCleanTankSize('≥37.85L'), { liters: 38, footprintText: null, text: '≥38L' });
assert.deepEqual(parseCleanTankSize('缸底≥60×30cm'), {
  liters: null,
  footprintText: '缸底≥60×30cm',
  text: '缸底≥60×30cm',
});

// 4. Adult length formatting
assert.equal(formatCleanAdultLength('3.81-5.08 cm'), '3.8–5.1 cm');
assert.equal(formatCleanAdultLength('3.0 cm'), '3 cm');

// 5. Real catalog species check (sp_0001 极火虾)
const shrimp = getRuntimeFishById('sp_0001');
assert.ok(shrimp, 'sp_0001 should exist in runtimeFishData');
const shrimpProfile = getCleanSpeciesProfile(shrimp!, false);
assert.equal(shrimpProfile.tempText, '15–28°C');
assert.equal(shrimpProfile.phText, 'pH 6.5–8.0');
assert.equal(shrimpProfile.minTankLiters, 30);
assert.equal(shrimpProfile.tankSizeText, '≥30L');
assert.equal(shrimpProfile.temperamentLabel, '温和');

console.log('✅ test-clean-profile: all assertions passed');
