/** Complete EXISTING life-type eligible catalog audit: no invented
 * compatibility facts, no permanent pair predictions, no production writes.
 * This is a coverage and false-positive diagnostic, not a scientific study.
 * All actual pair verdicts come from the canonical compatibility engine. */
import {fishData} from '../src/data/fishData';
import {getLifeType} from '../src/modules/species/species.service';
import {isCompatibilitySupportedLifeType}
 from '../src/services/compatibility/compatibility-domain-scope.service';
import {getCompatibilityEvidenceAudit,getReviewedCompatibilityProfileForFish}
 from '../src/data/compatibilityEvidence';
import {getCatalogIdentityBoundary} from '../src/data/catalogIdentityBoundaries';
import {evaluateCompatibilityDecision} from '../src/modules/knowledge/compatibilityKnowledge';
import {buildCompatibilityDecisionPlan}
 from '../src/services/compatibility/compatibility-decision-plan.service';
import {getCompatibilityCoreFieldCoverageRow}
 from '../src/services/compatibility/compatibility-field-coverage.service';
import type {Aquarium,Fish} from '../src/types';
const tank:Aquarium={
 id:'local-catalog-audit',name:'仅本地混养覆盖测试',fishes:[],
 waterType:'Freshwater',targetTemperature:'25',
 dimensions:{length:'100',width:'45',height:'45'},
 equipment:{filter:'桶滤',heater:true,oxygen:true,light:'普通灯'}
};
const eligible=fishData.filter(f=>isCompatibilitySupportedLifeType(getLifeType(f)));
const audit=getCompatibilityEvidenceAudit();
const direct=new Set(audit.reviewedSpeciesIds);
const anchors=['sp_0436','sp_0443','sp_0434'];
const profile=(f:Fish)=>getReviewedCompatibilityProfileForFish(f);
const buckets={effective:[] as string[],inherited:[] as string[],
 identityHold:[] as string[],noProfile:[] as string[],
 independentlyFieldReady:[] as string[]};
for(const fish of eligible){
 const has=Boolean(profile(fish));
 if(!has&&!getCatalogIdentityBoundary(fish.id)
  &&getCompatibilityCoreFieldCoverageRow(fish).decisionReady)
  buckets.independentlyFieldReady.push(fish.id);
 if(getCatalogIdentityBoundary(fish.id))buckets.identityHold.push(fish.id);
 if(has){buckets.effective.push(fish.id);if(!direct.has(fish.id))buckets.inherited.push(fish.id);}
 else if(!getCatalogIdentityBoundary(fish.id))buckets.noProfile.push(fish.id);
}
const statusCounts:Record<string,number>={};
const unsafe:Array<{id:string;name:string;anchor:string;status:string;readiness:string;plan:string;reason:string}>=[];
let cases=0,withMissing=0,withCitation=0;
for(const fish of eligible){
 for(const anchorId of anchors){
  if(fish.id===anchorId)continue;
  const anchor=fishData.find(f=>f.id===anchorId)!;
  const quantity=(f:Fish)=>Math.max(1,profile(f)?.minimumGroupSize??1);
  const decision=evaluateCompatibilityDecision({tank,items:[
   {species:fish,quantity:quantity(fish),origin:'candidate'},
   {species:anchor,quantity:quantity(anchor),origin:'existing'}
  ]});
  const plan=buildCompatibilityDecisionPlan(decision);
  cases++;
  statusCounts[decision.status]=(statusCounts[decision.status]??0)+1;
  const unknown=Boolean(getCatalogIdentityBoundary(fish.id))
    ||!profile(fish)&&!getCompatibilityCoreFieldCoverageRow(fish).decisionReady;
  if(unknown)withMissing++;
  if([...decision.blockingRules,...decision.warningRules,...decision.passedRules]
   .some(rule=>rule.citations?.length))withCitation++;
  if(unknown&&(decision.status==='compatible'
    ||decision.status==='caution'&&plan.verdict==='add_with_conditions'
    ||plan.verdict==='add')){
    unsafe.push({id:fish.id,name:fish.name,anchor:anchor.name,
     status:decision.status,readiness:decision.metadata.decisionReadiness,
     plan:plan.verdict,reason:decision.summary.slice(0,130)});
  }
 }
}
console.log('AQUA_ALL_ELIGIBLE_COMPATIBILITY_LOCAL_AUDIT',JSON.stringify({
 catalogTotal:fishData.length,eligible:eligible.length,
 directlyReviewed:audit.reviewedSpeciesIds.length,
 directWithCitation:audit.reviewedProfiles.filter(p=>p.citations.length>0).length,
 effective:buckets.effective.length,inherited:buckets.inherited.length,
 identityHolds:buckets.identityHold.length,
 noRuntimeProfile:eligible.length-buckets.effective.length,
 noProfileWithoutIdentityHold:buckets.noProfile.length,
 independentlyFieldReadyWithoutProfile:buckets.independentlyFieldReady.length,
 fieldReadySpeciesIds:buckets.independentlyFieldReady,
 reviewedPairRules:audit.reviewedPairRules.length,
 sampleAnchors:anchors,sampleCheckedPairs:cases,
 sampleStatuses:statusCounts,sampleWithUnapprovedProfiles:withMissing,
 pairsWithAnyRuleCitation:withCitation,
 unsafePositiveUnknownPairCount:unsafe.length,
 unsafePositiveUnknownPairExamples:unsafe.slice(0,24),
 identityHeldIds:buckets.identityHold.slice(0,20),
 missingProfileIds:buckets.noProfile.slice(0,35),
 claimBoundary:'source-backed compatibility profile coverage is not equivalent to 308^2 direct pair research'
},null,2));
if(unsafe.length)process.exitCode=2;
