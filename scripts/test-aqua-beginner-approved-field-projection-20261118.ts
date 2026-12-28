/** The beginner summary must not display '待核验' when a SOURCE-VALID
 * direct reviewed catalog fact already exists. This is presentation-only:
 * never infer variant identity, social group count, or mixed-tank permission.
 */
import assert from 'node:assert/strict';
import {fishData} from '../src/data/fishData';
import {getApprovedCatalogFieldReviews} from '../src/data/catalogFieldReviews';
import {getCatalogIdentityBoundary} from '../src/data/catalogIdentityBoundaries';
import {getCompatibilityCoreFieldCoverageRow} from '../src/services/compatibility/compatibility-field-coverage.service';
import {buildBeginnerSpeciesSummary} from '../src/modules/knowledge/speciesBeginnerSummary';
import {getLifeType} from '../src/modules/species/species.service';
import {isCompatibilitySupportedLifeType} from '../src/services/compatibility/compatibility-domain-scope.service';
const recovered={temperature:0,tank_size:0,social_behavior:0};
for(const fish of fishData){
 const summary=buildBeginnerSpeciesSummary(fish);
 if(!isCompatibilitySupportedLifeType(getLifeType(fish))||getCatalogIdentityBoundary(fish.id))
  continue;
 const coverage=getCompatibilityCoreFieldCoverageRow(fish);
 const approved=new Map(getApprovedCatalogFieldReviews(fish.id)
  .map(r=>[r.field,r.proposedValue]));
 const temp=approved.get('temperature') as {min:number|null;max:number|null}|undefined;
 const space=approved.get('tank_size') as {liters:number|null;lengthCm:number|null}|undefined;
 const social=approved.get('social_behavior') as
  {mode:string;minimumGroupSize:number|null}|undefined;
 if(coverage.fields.temperature.disposition==='ready'
   &&temp?.min!=null&&temp.max!=null){
  assert.ok(summary.facts[0].verified,fish.id+' temperature reviewed but shown pending');
  recovered.temperature++;
 }
 if(coverage.fields.tank_size.disposition==='ready'
  &&space&&(Number(space.liters)>0||Number(space.lengthCm)>0)){
  assert.ok(summary.facts[1].verified,fish.id+' tank reviewed but shown pending');
  recovered.tank_size++;
 }
 if(coverage.fields.social_behavior.disposition==='ready'
   &&social&&(social.minimumGroupSize!=null||social.mode!=='unknown')){
  assert.ok(summary.facts[2].verified,fish.id+' group reviewed but shown pending');
  recovered.social_behavior++;
 }
}
const fish=(id:string)=>{const f=fishData.find(x=>x.id===id);assert.ok(f);return f};
const small=buildBeginnerSpeciesSummary(fish('sp_0013'));
assert.match(small.facts[1].value,/≥60L/);
assert.match(small.facts[2].value,/至少6条/);
const paired=buildBeginnerSpeciesSummary(fish('sp_0016'));
assert.match(paired.facts[1].value,/缸长≥60cm/);
assert.match(paired.facts[2].value,/成对行为/);
const held=buildBeginnerSpeciesSummary(fish('sp_0021'));
assert.equal(held.readiness,'identity_hold');
assert.match(held.facts[3].value,/身份未核清/);
assert.ok(recovered.temperature>=20&&recovered.tank_size>=25
 &&recovered.social_behavior>=50,
 'meaningful multi-field reuse should remain verified: '+JSON.stringify(recovered));
console.log('AQUA_BEGINNER_APPROVED_FIELD_PROJECTION_NO_RESEARCH_DUPLICATION_PASS',
 JSON.stringify({fishRecords:fishData.length,recovered,identityHoldProtected:true}));
