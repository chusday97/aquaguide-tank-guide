/**
 * Aqua M2 business acceptance: distinguish a species-only "no known conflict"
 * from a source-reviewed pair stocking authorization, over the real focus60.
 *
 * This is a deterministic READ-ONLY QA matrix. No publisher scraping, no AI
 * calls, no state mutation, no new PairRule, no production database writes.
 */
import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { AQUA_M2_FOCUS_60_IDS } from '../src/data/aquaM2Focus60';
import { evaluateSpeciesCombination } from '../src/services/compatibility/compatibility.service';
import { getCompatibilityEvidenceAudit } from '../src/data/compatibilityEvidence';
import { getPositiveCompatibilityProofGaps } from '../src/services/compatibility/compatibility-positive-proof-gate';
import type { Aquarium } from '../src/types';

const fishById=new Map(fishData.map(fish=>[fish.id,fish]));
const getFish=(id:string)=>{
  const fish=fishById.get(id);
  assert.ok(fish,'AQUA_M2_FOCUS60_MISSING_SPECIES_'+id);
  return fish;
};
const statuses={compatible:0,caution:0,not_recommended:0,insufficient_data:0};
const cleanGreen:Array<{ids:string[];names:string[]}>=[],
  heldGreen:Array<{ids:string[];names:string[];codes:string[]}>=[],
  otherMissingGreen:Array<{ids:string[];codes:string[]}>=[];

for(let i=0;i<AQUA_M2_FOCUS_60_IDS.length;i++){
 for(let j=i+1;j<AQUA_M2_FOCUS_60_IDS.length;j++){
  const ids=[AQUA_M2_FOCUS_60_IDS[i],AQUA_M2_FOCUS_60_IDS[j]];
  const fish=ids.map(getFish);
  const result=evaluateSpeciesCombination(fish);
  statuses[result.status]++;
  if(result.status!=='compatible')continue;
  const record={ids,names:fish.map(x=>x.name)};
  if(!result.missingData.length) cleanGreen.push(record);
  else if(result.missingData.some(x=>x.code==='behavior_evidence_unreviewed'))
    heldGreen.push({...record,codes:result.missingData.map(x=>x.code)});
  else otherMissingGreen.push({ids,codes:result.missingData.map(x=>x.code)});
 }
}
const count=Object.values(statuses).reduce((a,b)=>a+b,0);
assert.equal(count,60*59/2);
assert.equal(statuses.compatible,cleanGreen.length+heldGreen.length+otherMissingGreen.length);
assert.equal(otherMissingGreen.length,0,'Unexpected new green missing-code family needs a distinct visible warning');
const sample=(ids:string[])=>evaluateSpeciesCombination(ids.map(getFish));
const safeSample=sample(['sp_0468','sp_0469']);
assert.equal(safeSample.status,'compatible');
assert.equal(safeSample.missingData.length,0);
const pendingSample=sample(['sp_0431','sp_0470']);
assert.equal(pendingSample.status,'compatible');
assert.ok(pendingSample.missingData.some(rule=>rule.code==='behavior_evidence_unreviewed'));
const reviewSample=sample(['sp_0432','sp_0443']);
assert.equal(reviewSample.status,'caution');
assert.ok(reviewSample.warningRules.some(rule=>rule.code==='ph_range_edge_overlap'));
// GH is not a universal admission requirement for ordinary community-fish
// screening. Never invent an unreviewed GH-edge warning merely to show yellow.
// This is only the species-level risk screen; full tank approval is separate.
const ghSample=sample(['sp_0431','sp_0433']);
assert.equal(ghSample.status,'compatible','community fish may pass preliminary risk screening');
assert.ok(!ghSample.warningRules.some(rule=>rule.code==='gh_range_edge_overlap'),
  'unreviewed GH edge must not create a positive or caution rule');
const negativeSample=sample(['sp_0439','sp_0436']);assert.equal(negativeSample.status,'not_recommended');
const directRules=getCompatibilityEvidenceAudit().reviewedPairRules;
const affirmative=directRules.filter(rule=>rule.verdict==='compatible'&&rule.reviewStatus==='reviewed'
  &&rule.citations.length>0&&rule.citations.every(c=>c.reviewStatus==='reviewed'));
assert.equal(affirmative.length,0,'If affirmative PairRules are finally approved, update the real-tank QA stage');
const tank:Aquarium={
 id:'focus60-no-stock',name:'qa only',fishes:[],waterType:'Freshwater',ph:'6.5',
 targetTemperature:'25',dimensions:{length:'120',width:'50',height:'50'},
 equipment:{filter:'桶滤',heater:true,oxygen:true,light:'普通灯'},
};
const realTankGaps=getPositiveCompatibilityProofGaps(
 ['sp_0468','sp_0469'].map(getFish),undefined,
 {scope:'tank',tank,candidateSpecies:getFish('sp_0469'),candidateLifeStage:'adult',
  existingSpecies:[{species:getFish('sp_0468'),record:{quantity:8,batches:[]}}]},
);
assert.ok(realTankGaps.some(rule=>rule.code==='positive_pair_direct_evidence_missing'),
  'Even a clean species-only green is not a real-tank direct positive rule');
const ghTankGaps=getPositiveCompatibilityProofGaps(
 ['sp_0431','sp_0433'].map(getFish),undefined,
 {scope:'tank',tank,candidateSpecies:getFish('sp_0433'),candidateLifeStage:'adult',
  existingSpecies:[{species:getFish('sp_0431'),record:{quantity:8,batches:[]}}]},
);
assert.ok(ghTankGaps.some(rule=>rule.code==='positive_pair_direct_evidence_missing'),
 'preliminary GH-neutral pairing must not be promoted to authorized stocking');
console.log('AQUA_M2_FOCUS60_SPECIES_SCREEN_EVIDENCE_SPLIT_PASS',JSON.stringify({ fish:60,combinations:count,statuses,
 clearPreliminaryCompatible:cleanGreen.length,
 preliminarilyCompatibleButBehaviorUnreviewed:heldGreen.length,
 preliminarilyCompatibleOtherMissing:otherMissingGreen.length,
 examples:{
  fullyScreened:['金三角灯','喷火灯'],behaviorHeld:['红绿灯','黑莲灯'],
   phEdge:['宝莲灯','熊猫鼠'],ghNoUniversalBlock:['红绿灯','红鼻剪刀'],
   hardConflict:['虎皮鱼','孔雀鱼'] },
 reviewedPositiveDirectPairRules:affirmative.length,
 realTankCleanGreenProofGap:realTankGaps.filter(x=>x.code==='positive_pair_direct_evidence_missing').length,
 interpretGreenAsStockingApproval:false,liveAquariumWrites:0,
}));
