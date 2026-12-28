/** Local full-matrix regression of the original shared species-only authority.
 * It never writes a species fact, PairRule, aquarium, external DB or Production.
 */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {fishData} from '../src/data/fishData';
import {getCatalogIdentityBoundary} from '../src/data/catalogIdentityBoundaries';
import {evaluateSpeciesCombination,evaluateTankCompatibility,getTankCompatibilityAddPolicy} from '../src/services/compatibility/compatibility.service';
const baseline=JSON.parse(readFileSync('evaluation/product/aqua-compatibility-308-fish-four-verdict-matrix-readonly-20261130.json','utf8'));
const fishCategories=new Set(['灯科鱼','鱼类','鲶鱼/异型','慈鲷/斗鱼','海水鱼']);
const fish=fishData.filter(f=>fishCategories.has(f.category));
assert.equal(fishData.length,486);
assert.equal(fish.length,308);
const counts={compatible:0,caution:0,not_recommended:0,insufficient_data:0};
const hardCodeCounts:Record<string,number>={};
let total=0,onlySciencePending=0,reviewPendingGreen=0,invalidGreen=0;
const greenSamples:Array<[typeof fish[number],typeof fish[number]]>=[];
for(let i=0;i<fish.length;i++)for(let j=i+1;j<fish.length;j++){
 const left=fish[i],right=fish[j],result=evaluateSpeciesCombination([left,right]);
 counts[result.status]++;total++;
 if(result.status==='not_recommended'){
  for(const code of new Set(result.blockingRules.map(rule=>rule.code)))
   hardCodeCounts[code]=(hardCodeCounts[code]||0)+1;
 }
 const codes=[...new Set(result.warningRules.map(rule=>rule.code))];
 if(result.status==='caution'&&codes.length>0
   &&codes.every(code=>code==='screening_science_review_pending')) onlySciencePending++;
 if(result.status==='compatible'){
  if(result.blockingRules.length||result.warningRules.length
   ||getCatalogIdentityBoundary(left.id)||getCatalogIdentityBoundary(right.id)) invalidGreen++;
  if(result.metadata.domainRuleCodes.includes('screening_science_review_pending')){
   assert.equal(result.metadata.decisionReadiness,'partial','unreviewed facts must never be approved');
   reviewPendingGreen++;
   if(greenSamples.length<16)greenSamples.push([left,right]);
  }
 }
}
assert.equal(total,47278);
assert.equal(counts.not_recommended,baseline.currentDistribution.not_recommended,
 'existing red hard-block count must never decrease');
for(const {code,count} of baseline.topHardBlockCodes)
 assert.equal(hardCodeCounts[code],count,'existing reviewed hard block altered: '+code);
assert.equal(invalidGreen,0,'green must not contain hard risk/warnings/identity holds');
assert.equal(onlySciencePending,0,
 'review pending alone must not cause a yellow status; genuine identity/environment obstacles have distinct codes');
assert.ok(reviewPendingGreen>0,'pending-review attribute screens should appear green only with partial evidence');
const getFish=(id:string)=>fish.find(f=>f.id===id)!;
const fixtures={
 cardinalPanda:evaluateSpeciesCombination([getFish('sp_0432'),getFish('sp_0443')]).status,
 neonRummy:evaluateSpeciesCombination([getFish('sp_0431'),getFish('sp_0433')]).status,
 miniParrotAngel:evaluateSpeciesCombination([getFish('sp_0021'),getFish('sp_0446')]).status,
 miniParrotSnakehead:evaluateSpeciesCombination([getFish('sp_0021'),getFish('sp_0224')]).status,
 freshwaterSaltwater:evaluateSpeciesCombination([getFish('sp_0436'),getFish('sp_0452')]).status,
};
assert.equal(fixtures.cardinalPanda,'caution');
assert.equal(fixtures.neonRummy,'caution');
assert.equal(fixtures.miniParrotAngel,'caution');
assert.equal(fixtures.miniParrotSnakehead,'not_recommended');
assert.equal(fixtures.freshwaterSaltwater,'not_recommended');
for(const [left,right] of greenSamples){
 const real=evaluateTankCompatibility({
  scope:'tank',intent:'planned_addition',tank:null,
  existingSpecies:[left],candidateSpecies:right,candidateQuantity:1,candidateLifeStage:'unknown'
 });
 assert.notEqual(getTankCompatibilityAddPolicy(real.status),'allow',
  'species-only pending-review green cannot authorize real stocking');
}
const report={gate:'AQUA_308_FISH_47278_PAIR_FALSE_YELLOW_REGRESSION',scope:'species_only',
 total,catalogFish:fish.length,counts,baselineCounts:baseline.currentDistribution,
 baselineOnlySciencePending:baseline.yellowReasons.onlySciencePending,
 remainingOnlySciencePending:onlySciencePending,
 reviewPendingGreen,invalidGreen,hardBlocksUnchanged:true,
 fixtures,realTankPermitOnPendingSamples:0,
 noNewScienceApproval:true,noPairRuleWrites:true,productionWrites:0,paidModelCalls:0};
const path='evals/AQUA_COMPATIBILITY_47278_FALSE_YELLOW_REGRESSION_20261130.json';
writeFileSync(path,JSON.stringify(report,null,2)+'\n');
console.log('AQUA_47278_FALSE_YELLOW_REGRESSION_PASS '+JSON.stringify(report));
