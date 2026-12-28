/** Deterministic two-tank navigation/authority contract (NO production writes).
 * Verifies selected-tank identity, local resumable settings, and the strict
 * distinction between user measurements and science evidence debt. */
import assert from 'node:assert/strict';
import type { Aquarium } from '../src/types';
import { requireCompatibilityTargetTank }
 from '../src/services/compatibility/compatibility-target-tank.service';
import { getCompatibilityTankSettingsPanel, getCompatibilityMissingExplanation }
 from '../src/services/compatibility/compatibility-missing-explanation.service';
import { taskRoutes, getCompatibilityReturnAfterTankSettings }
 from '../src/services/navigation/task-routes';
import { getTankCompatibilityAddPolicy }
 from '../src/services/compatibility/compatibility.service';

const tankA:Aquarium={id:'tank-A',name:'已填参数的A缸',fishes:[],
 dimensions:{length:'90',width:'35',height:'40'},waterType:'Freshwater',
 targetTemperature:'25'};
const tankB:Aquarium={id:'tank-B',name:'尺寸待补的B缸',fishes:[],
 waterType:'Freshwater',targetTemperature:'24'};
const tanks=[tankA,tankB];
assert.equal(requireCompatibilityTargetTank(tanks,tankB.id),tankB,
 'The selected B tank must not resolve to default/global A');
assert.equal(requireCompatibilityTargetTank(tanks,tankA.id),tankA);
assert.throws(()=>requireCompatibilityTargetTank(tanks,'tank-C'),/Selected aquarium/);
assert.throws(()=>requireCompatibilityTargetTank(tanks,''),/Selected aquarium/);

const missingSize=['tank_volume_missing','tank_length_missing'];
assert.equal(getCompatibilityTankSettingsPanel(missingSize),'size');
assert.equal(getCompatibilityTankSettingsPanel(['tank_temperature_missing']),'parameters');
assert.equal(getCompatibilityTankSettingsPanel(['tank_water_type_missing']),'parameters');
for(const sourceOnly of [
 ['species_identity_held'],
 ['species_runtime_profile_missing','species_evidence_unreviewed'],
 ['recorded_life_stage_missing'],
 ['some_new_unreviewed_reason'],
 []]){
 assert.equal(getCompatibilityTankSettingsPanel(sourceOnly),null,
  'Science/identity/life-stage cannot silently become a tank settings task');
}
const sourceExplanation=getCompatibilityMissingExplanation({
 status:'insufficient_data',
 missingData:[{code:'species_evidence_unreviewed'}]
} as Parameters<typeof getCompatibilityMissingExplanation>[0]);
assert.deepEqual(sourceExplanation.missingTank,[]);
assert.ok(sourceExplanation.missingScience.includes('species_evidence_unreviewed'));
assert.equal(getTankCompatibilityAddPolicy('insufficient_data'),'complete_information');

const speciesIds=['sp_0017','sp_0436'];
const route=taskRoutes.aquarium.settingsForCompatibility('size',tankB.id,speciesIds);
const url=new URL(route,'http://local.invalid');
assert.equal(url.pathname,'/aquarium');
assert.equal(url.hash,'#settings-size');
assert.equal(url.searchParams.get('tank'),tankB.id);
const returnTo=url.searchParams.get('returnTo');
assert.equal(returnTo,taskRoutes.compatibility.with({
 aquariumId:tankB.id,speciesIds,source:'tank-settings-return'
}));
assert.equal(getCompatibilityReturnAfterTankSettings(returnTo,tankB.id),returnTo);
assert.equal(getCompatibilityReturnAfterTankSettings(returnTo,tankA.id),null,
 'Saving A cannot resume a B-tank compatibility request');
for(const unsafe of ['https://external.invalid','//external.invalid',
 '/aquarium?action=record-existing','/compatibility?tank=tank-B&source=external',
 '/compatibility?tank=tank-A&source=tank-settings-return',null]){
 assert.equal(getCompatibilityReturnAfterTankSettings(unsafe,tankB.id),null);
}
console.log('AQUA_TWO_TANK_ID_AND_MEASUREMENT_RETURN_CONTRACT_PASS',
 JSON.stringify({first:tankA.id,selected:tankB.id,settingsRoute:route,
 safety:'source-and-tank-bound',productionWrites:0}));
