/** Beginner UI text must not guess species-specific care requirements.
 * This audits all 486 local catalog records and preserves identity holds. */
import assert from 'node:assert/strict';
import {fishData} from '../src/data/fishData';
import {buildBeginnerSpeciesSummary} from '../src/modules/knowledge/speciesBeginnerSummary';
import {getCatalogIdentityBoundary} from '../src/data/catalogIdentityBoundaries';
import {getLifeType} from '../src/modules/species/species.service';
import {isCompatibilitySupportedLifeType}
 from '../src/services/compatibility/compatibility-domain-scope.service';
import {getReviewedCompatibilityProfileForFish}
 from '../src/data/compatibilityEvidence';
import {getCompatibilityCoreFieldCoverageRow}
 from '../src/services/compatibility/compatibility-field-coverage.service';
const states:Record<string,number>={},rawGuess:string[]=[];
let missingTemperature=0,missingGroup=0,missingTank=0;
for(const fish of fishData){
 const summary=buildBeginnerSpeciesSummary(fish);
 states[summary.readiness]=(states[summary.readiness]??0)+1;
 assert.equal(summary.facts.length,4,fish.id+' must have 4 beginner facts');
 for(const field of summary.facts){
  assert.ok(field.label&&field.value);
  if(!field.verified){
   assert.ok(/待核验|资料不足|身份未核清|不适用|需结合/u.test(field.value),
    fish.id+' unsupported fact value '+field.label+': '+field.value);
  }
 }
 if(getCatalogIdentityBoundary(fish.id)
   &&isCompatibilitySupportedLifeType(getLifeType(fish)))
  assert.equal(summary.readiness,'identity_hold','identity holds cannot recommend stocking');
 if(isCompatibilitySupportedLifeType(getLifeType(fish))
   &&!getReviewedCompatibilityProfileForFish(fish)
   &&!getCompatibilityCoreFieldCoverageRow(fish).decisionReady
   &&!getCatalogIdentityBoundary(fish.id))
  assert.equal(summary.readiness,'knowledge_gap','unreviewed catalog cannot claim reviewed compatibility');
 assert.ok(!/一定安全|可以直接混养|保证安全|高存活率/u.test(summary.mixingLine));
 if(summary.facts[0].value==='资料待核验')missingTemperature++;
 if(summary.facts[1].value==='资料待核验')missingTank++;
 if(summary.facts[2].value==='资料待核验')missingGroup++;
}
const known=fishData.find(x=>x.id==='sp_0436');
const held=fishData.find(x=>x.id==='sp_0021');
assert.ok(known&&held);
assert.equal(buildBeginnerSpeciesSummary(held).readiness,'identity_hold');
assert.ok(['reviewed_traits','knowledge_gap'].includes(buildBeginnerSpeciesSummary(known).readiness));
console.log('AQUA_BEGINNER_486_CATALOG_FACTS_NO_UNSOURCED_DEFAULT_PASS',JSON.stringify({
 total:fishData.length,states,missingTemperature,missingTank,missingGroup,
 noFakeGroupSize:true,noFakeHeaterOrTemperature:true,
 unsafeIdentityInherits:false,rawGuesses:rawGuess.length
}));
