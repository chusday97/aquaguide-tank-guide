/**
 * Aqua product KPI baseline: run the ORIGINAL shared species-only evaluator
 * across every fish/fish pair. This is read-only scientific/domain sampling
 * with NO Supabase, model calls, repository review dispatch or tank writes.
 *
 * The catalog has 486 entities, but only 308 fish. Non-fish taxa do not
 * belong to this fish/fish denominator (308 choose 2 = 47,278).
 */
import {writeFileSync} from 'node:fs';
import {fishData} from '../src/data/fishData';
import {evaluateSpeciesCombination} from '../src/services/compatibility/compatibility.service';
import {getBasicCompatibilityScreeningGaps} from '../src/services/compatibility/compatibility-authority-guard';
const fishCategories=new Set(['灯科鱼','鱼类','鲶鱼/异型','慈鲷/斗鱼','海水鱼']);
const fish=fishData.filter(f=>fishCategories.has(f.category));
if(fishData.length!==486 || fish.length!==308)
  throw new Error('AQUA_FISH_CATALOG_COUNT_CHANGED_REBASE_KPI_UNIVERSE');
const expected=fish.length*(fish.length-1)/2;
const counts:Record<string,number>={compatible:0,caution:0,not_recommended:0,insufficient_data:0};
const perFish=new Map(fish.map(f=>[f.id,{pairs:0,compatible:0,caution:0,not_recommended:0,insufficient_data:0}]));
const yellow={onlySciencePending:0,onlyTemperamentLabel:0,sciencePlusTemperamentOnly:0,otherRiskOrContextWarnings:0,noWarning:0};
const topWarnings:Record<string,number>={},topHardRules:Record<string,number>={};
const fourBasicGaps=fish.filter(f=>getBasicCompatibilityScreeningGaps(f).length>0)
  .map(f=>({id:f.id,name:f.name,missing:getBasicCompatibilityScreeningGaps(f)}));
let total=0;
for(let i=0;i<fish.length;i++)for(let j=i+1;j<fish.length;j++){
  const result=evaluateSpeciesCombination([fish[i],fish[j]]);
  const status=result.status;
  if(!(status in counts))throw new Error('UNKNOWN_COMPATIBILITY_STATUS_'+status);
  counts[status]++;total++;
  const a=perFish.get(fish[i].id)!,b=perFish.get(fish[j].id)!;
  a.pairs++;b.pairs++;a[status]++;b[status]++;
  if(status==='caution'){
    const codes=[...new Set(result.warningRules.map(rule=>rule.code))];
    if(!codes.length)yellow.noWarning++;
    else if(codes.every(code=>code==='screening_science_review_pending'))yellow.onlySciencePending++;
    else if(codes.every(code=>code==='catalog_temperament_caution'))yellow.onlyTemperamentLabel++;
    else if(codes.every(code=>['screening_science_review_pending','catalog_temperament_caution'].includes(code)))
      yellow.sciencePlusTemperamentOnly++;
    else yellow.otherRiskOrContextWarnings++;
    for(const code of codes)topWarnings[code]=(topWarnings[code]||0)+1;
  }
  if(status==='not_recommended')
    for(const code of new Set(result.blockingRules.map(rule=>rule.code)))
      topHardRules[code]=(topHardRules[code]||0)+1;
}
const sorted=(dict:Record<string,number>,limit:number)=>Object.entries(dict)
  .sort((a,b)=>b[1]-a[1]).slice(0,limit).map(([code,count])=>({code,count}));
const percent=(v:number)=>Math.round(v/total*10000)/100;
const fixtureIds:Record<string,[string,string]>={
  cardinalPanda:['sp_0432','sp_0443'],
  neonRummy:['sp_0431','sp_0433'],
  miniParrotAngelfish:['sp_0021','sp_0446'],
  tigerBarbZebrafish:['sp_0439','sp_0435'],
  snakeheadMiniParrot:['sp_0049','sp_0021'],
  ocellarisGuppy:['sp_0452','sp_0436']
};
const cases=Object.fromEntries(Object.entries(fixtureIds).map(([key,[leftId,rightId]])=>{
  const left=fish.find(f=>f.id===leftId),right=fish.find(f=>f.id===rightId);
  if(!left||!right)throw new Error('TEST_SPECIES_ID_NOT_FOUND_'+key);
  const verdict=evaluateSpeciesCombination([left,right]);
  return [key,{ids:[leftId,rightId],names:[left.name,right.name],status:verdict.status,
    hardRuleCodes:verdict.blockingRules.map(rule=>rule.code),
    warningCodes:verdict.warningRules.map(rule=>rule.code),
    previewScope:verdict.metadata.scope}];
}));
if(total!==expected||counts.insufficient_data!==0||cases.cardinalPanda.status!=='caution'
  ||cases.neonRummy.status!=='caution'||cases.ocellarisGuppy.status!=='not_recommended'
  ||Object.values(yellow).reduce((a,b)=>a+b,0)!==counts.caution)
  throw new Error('AQUA_MATRIX_GUARD_BASELINE_NOT_MATCHING_CURRENT_ENGINE');
const audit={
  schemaVersion:1,
  kind:'AQUA_COMPATIBILITY_CURRENT_PRODUCT_FOUR_VERDICT_MATRIX_READ_ONLY',
  date:'2026-11-30',
  auditInput:{catalogRecords:fishData.length,fishSpecies:fish.length,nonFishCatalogRecords:fishData.length-fish.length,
    fishPairCount:total,allCatalogPairs:fishData.length*(fishData.length-1)/2,
    mode:'species_only',engine:'src/services/compatibility/compatibility.service.ts',
    rulePermissionsMutated:false,realAquariumMutated:false},
  currentDistribution:counts,
  percentage:Object.fromEntries(Object.entries(counts).map(([status,n])=>[status,percent(n)])),
  yellowReasons:yellow,
  yellowReasonPercentOfYellow:Object.fromEntries(Object.entries(yellow)
    .map(([k,n])=>[k,Math.round(n/counts.caution*10000)/100])),
  topWarningCodes:sorted(topWarnings,16),
  topHardBlockCodes:sorted(topHardRules,12),
  fishWithAllPairsInsufficient:[...perFish].filter(([,s])=>s.insufficient_data===s.pairs).length,
  fishWithoutAnyCompatiblePairs:[...perFish].filter(([,s])=>s.compatible===0).length,
  fishMissingCurrentFourBasicScreeningFields:fourBasicGaps.length,
  currentFourBasicScreeningFields:['waterTemperature','phLevel','size','temperament'],
  userDesiredFourBasicScreeningFields:['waterType','waterTemperature','size','temperament'],
  exactSpeciesIdExamples:cases,
  userKpiInterpretation:{
    historicAllCatalogZeroGreen:'NOT_CURRENT_FISH_ONLY_BASELINE',
    historic65PercentSpeciesAlwaysInsufficient:'NOT_CURRENT_FISH_ONLY_BASELINE',
    missingInfoBelow5PercentAlreadyMetInSpeciesOnly:true,
    currentMainQualityIssue:'Yellow generic catalog temperament / science review pending conflated with concrete compatibility risk, while 271 fish have zero green screening pairs.',
    doNotForceFalseGreen:['sp_0432+sp_0443 reviewed pH only edge meet',
      'sp_0431+sp_0433 reviewed GH only edge meet'],
    greenMeaning:'theoretical_preliminary_not_a_tank_stocking_permit',
    tankModePermissionUnchanged:true,
    recommendedNextScope:'Prioritize screening_science_review_pending distinct from actual risk; break out catalog temperament caution; preserve hard red; expand safe reviewed alternatives; test RAG parity.',
  },
  cloudWrites:0,productionWrites:0,paidModelCalls:0,
};
const target='evaluation/product/aqua-compatibility-308-fish-four-verdict-matrix-readonly-20261130.json';
writeFileSync(target,JSON.stringify(audit,null,2)+'\n');
console.log('AQUA_ALL_308_FISH_47278_PAIR_SCREENING_KPI_BASELINE_PASS',
 JSON.stringify({target,total,categories:fish.length,distribution:counts,yellowReasons:yellow,
   fishWithoutCompatible: audit.fishWithoutAnyCompatiblePairs,
   allFishInsufficient: audit.fishWithAllPairsInsufficient}));
