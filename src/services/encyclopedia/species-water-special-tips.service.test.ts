import test from 'node:test';
import assert from 'node:assert/strict';
import { fishData } from '../../data/fishData';
import { getCompatibilitySpeciesOverview } from '../compatibility/compatibility-species-overview.service';
import { buildSpeciesWaterMaintenancePlan } from './species-water-maintenance.service';
import { getSpeciesWaterSpecialTip } from './species-water-special-tips.service';

const supported = [
  ['sp_0011', '中硬', 'Seriously Fish'],
  ['sp_0013', '成熟', 'Aquarium Co-Op'],
  ['sp_0018', '偏碱', 'Seriously Fish'],
  ['sp_0019', '偏软', 'Seriously Fish'],
  ['sp_0020', '成熟过滤', 'Seriously Fish'],
  ['sp_0039', '溶氧', 'Loaches Online'],
  ['sp_0126', '富氧', 'Seriously Fish'],
  ['sp_0437', '加盐', 'Seriously Fish'],
  ['sp_0438', '稳定', 'Seriously Fish'],
  ['sp_0448', '水温', 'Seriously Fish'],
] as const;

test('all ten audited species have an evidenced, linked, practical tip', () => {
  for (const [id, cue, publisher] of supported) {
    const f = fishData.find(item => item.id === id);
    assert.ok(f, id);
    const held = getCompatibilitySpeciesOverview(f).identityHeld;
    assert.equal(held, false, id);
    const plan = buildSpeciesWaterMaintenancePlan(f);
    const tip = plan.specialTip;
    assert.ok(tip, id);
    assert.equal(tip.id, id);
    assert.ok(tip.detailZh.includes(cue), id);
    assert.equal(tip.sourcePublisher, publisher);
    assert.ok(tip.sourceUrl.startsWith('https://'));
    assert.equal(getSpeciesWaterSpecialTip(f, held)?.sourceUrl, tip.sourceUrl);
    assert.equal(plan.steps.length, 4, id);
    // Supplemental guidance never becomes a compatibility or stocking limit.
    assert.equal(plan.conditions.length, 3, id);
  }
});

test('catalog held identity and name mismatch cannot get special tips', () => {
  const f = fishData.find(item => item.id === 'sp_0013');
  assert.ok(f);
  assert.equal(getSpeciesWaterSpecialTip(f, true), null);
  assert.equal(getSpeciesWaterSpecialTip({ ...f, scientificName: 'Otocinclus affinis' }, false), null);
  assert.equal(buildSpeciesWaterMaintenancePlan({ ...f, scientificName: 'Otocinclus affinis' }).specialTip, null);
  for (const id of ['sp_0110', 'sp_0372', 'sp_0416', 'sp_0217', 'sp_0270']) {
    const held = fishData.find(item => item.id === id);
    assert.ok(held);
    const plan = buildSpeciesWaterMaintenancePlan(held);
    assert.equal(plan.identityHeld, true, id);
    assert.equal(plan.specialTip, null, id);
  }
});

test('no generic template is presented as independently reviewed special knowledge', () => {
  const f = fishData.find(item => item.id === 'sp_0053');
  assert.ok(f);
  const plan = buildSpeciesWaterMaintenancePlan(f);
  assert.equal(plan.specialTip, null);
  assert.equal(plan.steps.length, 4);
});

test('special tips must have original publisher links and never fabricate numeric water targets', () => {
  for (const [id] of supported) {
    const f = fishData.find(item => item.id === id);
    assert.ok(f);
    const plan = buildSpeciesWaterMaintenancePlan(f);
    const tip = plan.specialTip;
    assert.ok(tip);
    assert.doesNotMatch(tip.detailZh + tip.detailEn, /(?:每周|weekly)\s*\d+\s*%|盐度\s*\d+|\d+\s*ppt/i);
    assert.ok(!plan.sources.some(s => s.url === tip.sourceUrl),
      'Special-tip publisher link is shown beside the tip, not repeated in the numeric-source footer');
  }
});
