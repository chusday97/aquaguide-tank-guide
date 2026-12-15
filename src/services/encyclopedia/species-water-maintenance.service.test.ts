import assert from 'node:assert/strict';
import test from 'node:test';
import { fishData } from '../../data/fishData';
import { getAtlasHouseholdCareReferences } from '../../data/householdCareFieldReferences';
import { normalizeHouseholdCareFact } from '../../data/householdCareFieldNormalization';
import { getLifeType } from '../../modules/species/species.service';
import { buildSpeciesWaterMaintenancePlan } from './species-water-maintenance.service';

const species = (id: string) => {
  const fish = fishData.find(item => item.id === id);
  assert.ok(fish, `Missing catalogue fish ${id}`);
  return fish;
};

test('real beginner freshwater fish shows reviewed care conditions and four practical steps', () => {
  const plan = buildSpeciesWaterMaintenancePlan(species('sp_0053'));
  assert.equal(plan.speciesId, 'sp_0053');
  assert.equal(plan.identityHeld, false);
  assert.deepEqual(plan.conditions.map(x => x.key), ['temperature', 'ph', 'gh']);
  assert.equal(plan.conditions[0].evidence, 'reviewed');
  assert.equal(plan.conditions[0].display, '22–26℃');
  assert.match(plan.steps[0].detailZh, /22–26℃/);
  assert.match(plan.steps[1].detailZh, /pH/);
  assert.match(plan.steps[2].detailZh, /总氨.*亚硝酸盐.*硝酸盐/);
  assert.match(plan.steps[2].detailZh, /氯／氯胺/);
  assert.match(plan.steps[3].detailZh, /检查过滤与供氧/);
  assert.equal(plan.steps.length, 4);
});

test('held Blue Moon snakehead keeps all water targets unknown and does not borrow another taxon', () => {
  const plan = buildSpeciesWaterMaintenancePlan(species('sp_0110'));
  assert.equal(plan.identityHeld, true);
  assert.ok(plan.conditions.every(x => x.evidence === 'missing' && x.display === null));
  assert.match(plan.steps[0].detailZh, /身份/);
  assert.match(plan.steps[1].detailZh, /暂无/);
  assert.deepEqual(plan.sources, []);
});

test('identity-held balloon variant cannot silently inherit parent water values', () => {
  const plan = buildSpeciesWaterMaintenancePlan(species('sp_0372'));
  assert.equal(plan.identityHeld, true);
  assert.ok(plan.conditions.every(x => x.display === null && x.evidence === 'identity_reference' && x.contextDisplay));
  assert.equal(plan.steps.length, 4);
});

test('mislabeled Orinoco catfish page cannot become Tachysurus household advice', () => {
  const plan = buildSpeciesWaterMaintenancePlan(species('sp_0047'));
  assert.equal(plan.conditions[0].evidence, 'reviewed');
  assert.equal(plan.conditions[1].evidence, 'publisher_reference');
  assert.equal(plan.conditions[2].evidence, 'publisher_reference');
  assert.ok(plan.sources.every(x => !x.url.includes('squeaking-orinoco-catfish')));
});

test('source-only reference is distinct from independently reviewed limits where present', () => {
  const plans = fishData.filter(f => getLifeType(f) === 'fish').map(buildSpeciesWaterMaintenancePlan);
  const referred = plans.flatMap(p => p.conditions.filter(c => c.evidence === 'publisher_reference'));
  assert.ok(referred.length > 0, 'Expect at least one exact-taxon attributed publisher reference');
  for (const item of referred) {
    assert.match(item.url || '', /^https:\/\//);
    assert.ok(item.publisher);
  }
  assert.ok(plans.every(p => p.steps.length === 4));
  assert.ok(plans.every(p => p.conditions.length === 3));
});

test('marine and brackish species never receive invented salinity goals', () => {
  // The existing seed fixture covers home freshwater fish only. Exercise
  // marine and brackish copy via their explicit water-type inputs, without
  // fabricating new catalogue identities or salinity values.
  const base = species('sp_0053');
  const m = buildSpeciesWaterMaintenancePlan({ ...base, waterType: 'saltwater' });
  const b = buildSpeciesWaterMaintenancePlan({ ...base, waterType: 'brackish' });
  assert.match(m.steps[2].detailZh, /海水缸.*盐度/);
  assert.match(b.steps[2].detailZh, /汽水物种.*盐度/);
  assert.ok(!/\d+\s*(?:‰|ppt)/.test(m.steps[2].detailZh + b.steps[2].detailZh));
});


test('291 household fish water guide consumes the same canonical references without approving held identities', () => {
  const records = fishData.filter(f => ['灯科鱼','鱼类','鲶鱼/异型','慈鲷/斗鱼'].includes(f.category));
  assert.equal(records.length, 291);
  const totals = { reviewed: 0, publisher_reference: 0, shared_reference: 0, identity_reference: 0, missing: 0 };
  for (const fish of records) {
    const plan = buildSpeciesWaterMaintenancePlan(fish);
    const refs = getAtlasHouseholdCareReferences(fish, plan.identityHeld);
    for (const condition of plan.conditions) {
      totals[condition.evidence]++;
      if (plan.identityHeld) assert.equal(condition.display, null, fish.id);
      if (condition.evidence === 'reviewed') continue;
      const ref = refs.findReference(condition.key);
      if (!ref) { assert.equal(condition.evidence, 'missing', fish.id); continue; }
      assert.equal(condition.url, ref.url, fish.id);
      assert.equal(condition.publisher, ref.publisher, fish.id);
      assert.equal(condition.display || condition.contextDisplay, normalizeHouseholdCareFact(condition.key, ref.value).display, fish.id);
      assert.equal(condition.evidence, plan.identityHeld ? 'identity_reference' : ref.scope === 'shared' ? 'shared_reference' : 'publisher_reference', fish.id);
    }
  }
  assert.deepEqual(totals, { reviewed: 304, publisher_reference: 144, shared_reference: 158, identity_reference: 255, missing: 12 });
});
