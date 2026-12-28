import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {fishData} from '../src/data/fishData';
import {AQUA_M2_FOCUS_60_IDS,AQUA_M2_FOCUS_60_GROUPS} from '../src/data/aquaM2Focus60';
import {buildBeginnerSpeciesSummary} from '../src/modules/knowledge/speciesBeginnerSummary';
import {buildSpeciesKnowledgeProfile} from '../src/modules/knowledge/speciesKnowledge';
import {resolveSpeciesFeedingPresentation} from '../src/modules/knowledge/speciesFeedingPresentation';
import {getCompatibilitySpeciesOverview,getCompatibilitySharedWaterConditions} from '../src/services/compatibility/compatibility-species-overview.service';
import {evaluateSpeciesCombination,getTankCompatibilityAddPolicy} from '../src/services/compatibility/compatibility.service';

/** Product-facing, read-only audit of CURRENT approved home-aquarium facts.
 * Wild diet research is not imported. Catalog reference fields are measured
 * separately and never promoted to approved husbandry or stocking permission.
 * This script neither invokes AI nor modifies scientific knowledge. */
const REPORT='evaluation/product/aqua-m2-focus60-home-aquarium-product-audit-20261201.json';
const CSV='evaluation/product/aqua-m2-focus60-home-aquarium-product-audit-20261201.csv';
const animals=new Map(fishData.map(fish=>[fish.id,fish]));
const groupOf=(id:string)=>Object.entries(AQUA_M2_FOCUS_60_GROUPS).find(([,ids])=>(ids as readonly string[]).includes(id))?.[0]??'unknown';
const zero={temperature:0,ph:0,gh:0,water:0,adult_size:0,tank_size:0,group_minimum:0,social_behavior:0,reviewed_feeding:0};
const rows=AQUA_M2_FOCUS_60_IDS.map(id=>{
 const fish=animals.get(id);
 assert.ok(fish,'MISSING_FOCUS_SPECIES_'+id);
 const novice=buildBeginnerSpeciesSummary(fish);
 const overview=getCompatibilitySpeciesOverview(fish);
 const knowledge=buildSpeciesKnowledgeProfile(fish).knowledge;
 const feeding=resolveSpeciesFeedingPresentation(fish);
 const size=knowledge.spaceAndGrowth;
 const social=knowledge.socialBehavior;
 const env=knowledge.environment;
 const f=(label:string)=>novice.facts.find(item=>item.label===label);
 const temp=f('适宜水温'),tank=f('至少多大鱼缸'),group=f('同类养几条');
 const tempApproved=Boolean(temp?.verified&&!overview.identityHeld);
 const tankApproved=Boolean(tank?.verified&&!overview.identityHeld);
 const groupMinimumApproved=Boolean(group?.verified&&!overview.identityHeld&&/^至少\s*\d+\s*条\/只/u.test(group.value));
 const socialApproved=Boolean(social?.evidence.reviewStatus==='reviewed'&&!overview.identityHeld&&overview.temperament.reviewed);
 const adultSizeApproved=Boolean(size?.evidence.reviewStatus==='reviewed'&&!overview.identityHeld&&
   Number.isFinite(size?.adultLengthCm?.max)&&Number(size?.adultLengthCm?.max)>0);
 const fieldStatus={
  temperature:tempApproved,ph:Boolean(overview.ph.reviewed),gh:Boolean(overview.gh.reviewed),
  water:Boolean(overview.environment.reviewed),adult_size:adultSizeApproved,
  tank_size:tankApproved,group_minimum:groupMinimumApproved,
  social_behavior:socialApproved,reviewed_feeding:Boolean(feeding&&!overview.identityHeld),
 };
 const reviewedCount=Object.values(fieldStatus).filter(Boolean).length;
 const sourceIds=[...new Set([
  ...(env?.evidence.sourceIds??[]),...(size?.evidence.sourceIds??[]),
  ...(social?.evidence.sourceIds??[]),...(feeding?.sourceIds??[])
 ])];
 return {
  id:fish.id,name:fish.name,scientificName:fish.scientificName,group:groupOf(id),
  readiness:novice.readiness,identityHeld:overview.identityHeld,
  fields:Object.fromEntries(Object.entries(fieldStatus).map(([k,v])=>[k,{reviewed:Boolean(v)}])),
  reviewedCount,
  householdFacts:{
   temperature:{value:temp?.value??'资料待核验',reviewed:tempApproved},
   ph:{value:overview.ph.value,reviewed:Boolean(overview.ph.reviewed)},
   gh:{value:overview.gh.value,reviewed:Boolean(overview.gh.reviewed)},
   water:{value:overview.environment.value,reviewed:Boolean(overview.environment.reviewed)},
   tank:{value:tank?.value??'资料待核验',reviewed:tankApproved},
   minimumGroup:{value:group?.value??'资料待核验',reviewed:groupMinimumApproved,
     note:group?.verified&&!groupMinimumApproved?'已审行为说明不等于最低饲养条数':null},
   adultSize:{value:adultSizeApproved?String(size?.adultLengthCm?.max)+'cm':'资料待核验',reviewed:adultSizeApproved},
   temperament:{value:overview.temperament.value,reviewed:socialApproved},
   feeding:{value:feeding?.feedingType||feeding?.recommendedFoods||'资料待核验',
    reviewed:Boolean(feeding&&!overview.identityHeld),sourceScope:feeding?.mode??null},
  },
  originalReviewedSourceIds:sourceIds,
  sourceCount:sourceIds.length,
  safety: {rawCatalogNeverGrantsStocking:true,sourceIdsAloneDoNotGrantPairRule:true},
 };
});
assert.equal(rows.length,60);
assert.equal(new Set(rows.map(x=>x.id)).size,60);
assert.equal(new Set(rows.map(x=>x.scientificName)).size,60);
const coverage=Object.fromEntries(Object.keys(zero).map(k=>[
 k,rows.filter(x=>x.fields[k as keyof typeof zero]?.reviewed).length]));
const directSourceCount=rows.filter(x=>x.sourceCount>0).length;
const groupMinimumMissing=rows.filter(x=>!x.fields.group_minimum.reviewed).map(x=>({id:x.id,name:x.name,group:x.group}));
const phMissing=rows.filter(x=>!x.fields.ph.reviewed).map(x=>({id:x.id,name:x.name,group:x.group}));
const tankMissing=rows.filter(x=>!x.fields.tank_size.reviewed).map(x=>({id:x.id,name:x.name,group:x.group}));
const readyAllEssential=rows.filter(x=>['temperature','ph','water','adult_size','tank_size','social_behavior'].every(field=>x.fields[field]?.reviewed)).length;
const fish=(id:string)=>{const item=animals.get(id);assert.ok(item,'MISSING_SAMPLE_'+id);return item};
const cases=[
 {name:'宝莲灯＋熊猫鼠',ids:['sp_0432','sp_0443']},
 {name:'迷你鹦鹉＋神仙鱼',ids:['sp_0021','sp_0446']},
 {name:'孔雀鱼＋公子小丑鱼',ids:['sp_0436','sp_0452']},
 {name:'红绿灯＋红鼻剪刀',ids:['sp_0431','sp_0433']},
 {name:'红绿灯＋熊猫鼠',ids:['sp_0431','sp_0443']},
 {name:'红绿灯＋熊猫鼠＋红鼻剪刀',ids:['sp_0431','sp_0443','sp_0433']},
 {name:'宝莲灯＋熊猫鼠＋神仙鱼',ids:['sp_0432','sp_0443','sp_0446']},
];
const examples=cases.map(({name,ids})=>{
 const items=ids.map(fish);
 const verdict=evaluateSpeciesCombination(items);
 const overviews=items.map(getCompatibilitySpeciesOverview);
 const water=getCompatibilitySharedWaterConditions(overviews);
 return {name,ids,sourceScope:'species_only_not_real_tank_permission',
  status:verdict.status,summary:verdict.summary,
  warningRules:verdict.warningRules.map(x=>({code:x.code,title:x.title})),
  blockingRules:verdict.blockingRules.map(x=>({code:x.code,title:x.title})),
  sharedWater:water,
  stockingPolicyIfUsedAsRealTankVerdict:'NOT_EVALUATED__SPECIES_ONLY_SCREEN',
  hasKnownConcreteRisk:verdict.blockingRules.length>0||verdict.warningRules.length>0,
 };
});
assert.equal(examples.find(x=>x.name==='迷你鹦鹉＋神仙鱼')?.status,'caution');
assert.equal(examples.find(x=>x.name==='孔雀鱼＋公子小丑鱼')?.status,'not_recommended');
assert.notEqual(getTankCompatibilityAddPolicy('insufficient_data'),'allow');
const sourceHash=createHash('sha256').update(readFileSync('src/data/aquaM2Focus60.ts')).digest('hex');
const summary={
 totalFocusSpecies:60,
 sourceScope:'approved_first_home_aquarium_not_fieldAuthority_rewrite',
 sourceRosterSha256:sourceHash,
 coverage,withAnyReviewedSourceIds:directSourceCount,
 fullyReviewedEssentialSix:readyAllEssential,
 numericGroupMinimumReviewed:coverage.group_minimum,
 mereReviewedGroupBehaviorWithoutMinimum:rows.filter(x=>x.householdFacts.minimumGroup.note).length,
 groupMinimumStillMissing:groupMinimumMissing.length,
 phMissing:phMissing.length,
 tankMissing:tankMissing.length,
 currentSamplePairsAndTrios:examples.length,
 newScienceFieldsApproved:0,newPairRules:0,modelCalls:0,cloudWrites:0,
 note:'Rows contain only current reviewed presentation state. sourceIds are citations, not reproduction rights or stocking permission. Missing minimum-group count must not be inferred from shoaling research or generic templates.',
};
const output={
 schema:'AQUA_M2_FOCUS60_HOME_AQUARIUM_PRODUCT_FACTS_AUDIT_V1',
 asOf:'2026-12-01',
 intent:'Can a beginner actually see reviewed household temperature, water, tank size, group minimum, behaviour and relevant risks?',
 summary,rows,
 prioritizedGaps:{groupMinimum:groupMinimumMissing,ph:phMissing,tank:tankMissing},
 representativeTwoThreeFish:examples,
 presentationFirstDivergence:{
  file:'src/components/SpeciesDetailDialog.tsx',
  bug:'Advanced parameters showed hardcoded fallback temperature 22–28 and pH 6.5–7.5 and inferred feeding layer from swimming zone; raw tankSize was promoted into minimum tank capacity without reviewed authority.',
  sourceFileCurrentlyImmutableMacFlag:'uchg',
  directFileModificationAttempt:'DENIED_OPERATION_NOT_PERMITTED',
  requiredFix:'Use reviewed field range if available; else show labeled catalog reference or pending, never manufactured numeric fallback. Feeding layer only from independently reviewed feeding field; tank minima only approved field values.',
  actualUIFixApplied:false,
 },
 next:'Protect 60-fish home care fact labels, correct the immutable species detail UI through legitimate owner write process, run real Chrome 390/1440 novice & 2/3 fish product acceptance, then remediate only actual household decision gaps.',
};
if(process.argv.includes('--verify-only')){
 const prior=JSON.parse(readFileSync(REPORT,'utf8'));
 assert.deepEqual(prior,output,'AQUA_HOME_60_AUDIT_SOURCE_DRIFT');
 console.log('AQUA_HOME_AQUARIUM_60_PRODUCT_FACT_AUDIT_VERIFY_PASS',JSON.stringify(summary));
}else{
 writeFileSync(REPORT,JSON.stringify(output,null,2)+'\n');
 const cols=['id','name','scientificName','group','readiness',...Object.keys(coverage),'reviewedCount','sourceCount'];
 const rowsCsv=rows.map(row=>[row.id,row.name,row.scientificName,row.group,row.readiness,...Object.keys(coverage).map(k=>row.fields[k]?.reviewed?'reviewed':'pending'),row.reviewedCount,row.sourceCount]);
 const esc=(v:unknown)=>'"'+String(v??'').replace(/"/g,'""')+'"';
 writeFileSync(CSV,[cols,...rowsCsv].map(row=>row.map(esc).join(',')).join('\n')+'\n');
 console.log('AQUA_HOME_AQUARIUM_60_PRODUCT_FACT_AUDIT_PASS',JSON.stringify(summary));
 console.log('EXACT_TWO_THREE_FISH',JSON.stringify(examples.map(x=>({name:x.name,status:x.status,warnings:x.warningRules.length,blocks:x.blockingRules.length}))));
}
