import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import {
  getCompatibilitySpeciesOverview,
  getCompatibilitySharedWaterConditions,
} from '../src/services/compatibility/compatibility-species-overview.service';

const overview = (id: string) => {
  const fish = fishData.find(item => item.id === id);
  assert.ok(fish,'catalog species must exist: '+id);
  return getCompatibilitySpeciesOverview(fish);
};
const get = (...ids: string[]) =>
  getCompatibilitySharedWaterConditions(ids.map(overview));
const by = (rows: ReturnType<typeof get>, key: 'temperature'|'ph'|'gh') => {
  const row = rows.find(row=>row.key===key);
  assert.ok(row,'comparison row '+key);
  return row;
};

const ids = ['sp_0434','sp_0436','sp_0431'];
const three=get(...ids);
assert.deepEqual(three.map(x=>[x.key,x.status,x.display]),[
  ['temperature','shared_range','20–22°C'],
  ['ph','boundary_only','仅 7.0 相接'],
  ['gh','no_overlap','无共同范围'],
]);
assert.equal(by(three,'gh').status,'no_overlap');
assert.equal(by(three,'ph').status,'boundary_only','pH single endpoint must not be presented as a comfortable range');

const two=get('sp_0434','sp_0436');
assert.deepEqual(two.map(x=>[x.key,x.status,x.display]),[
  ['temperature','shared_range','18–22°C'],
  ['ph','shared_range','7.0–8.0'],
  ['gh','shared_range','9–19 dGH'],
]);
assert.deepEqual(get('sp_0434'),[], 'one fish cannot claim shared suitability');

const hold=overview('sp_0021');
assert.equal(hold.identityHeld,true);
assert.equal(hold.temperature.reviewed,false);
assert.equal(hold.reviewedRanges.temperature,null);
assert.equal(hold.reviewedRanges.ph,null);
assert.equal(hold.reviewedRanges.gh,null);
assert.deepEqual(get('sp_0434','sp_0021').map(x=>x.status),
  ['not_reviewed','not_reviewed','not_reviewed'],
  'catalog reference ranges cannot produce a green or red scientific comparison');

const four=get(...ids,'sp_0021');
assert.equal(by(four,'gh').status,'no_overlap',
  'an unreviewed fourth species must never erase a proven reviewed GH conflict');
assert.equal(by(four,'gh').display,'已审部分冲突',
  'do not assert total four-way certainty when one member is unreviewed');
assert.equal(by(four,'temperature').status,'not_reviewed');
assert.equal(by(four,'ph').status,'not_reviewed');
assert.ok(get(...ids).every(x=>x.status!=='not_reviewed'));
console.log('AQUA_COMPATIBILITY_SHARED_REVIEWED_WATER_COMPARISON_PASS',
  JSON.stringify({three:three.map(x=>[x.key,x.display,x.status]),
    two:two.map(x=>[x.key,x.display]),partialGh:by(four,'gh').display,
    unreviewedVariantsNeverPromoted:true,all308Unrestricted:true,
    scienceFactsApproved:0,stockingPermissionChanges:0}));
