/** Full 308-fish pairing matrix and final RAG SSE verdict parity.
 * Conservatively reuse already reviewed social traits without ever approving stocking.
 */
import assert from 'node:assert/strict';
import {readFileSync, writeFileSync} from 'node:fs';
import {fishData} from '../src/data/fishData';
import {getReviewedSpeciesKnowledgeForFish} from '../src/modules/knowledge/speciesKnowledge';
import {getCatalogIdentityBoundary} from '../src/data/catalogIdentityBoundaries';
import {evaluateSpeciesCombination,evaluateTankCompatibility,getTankCompatibilityAddPolicy} from '../src/services/compatibility/compatibility.service';
import {projectAquaCompatibilityRagAnswer,createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';

const baseline=JSON.parse(readFileSync('evals/AQUA_COMPATIBILITY_47278_FALSE_YELLOW_REGRESSION_20261130.json','utf8'));
const categories=new Set(['灯科鱼','鱼类','鲶鱼/异型','慈鲷/斗鱼','海水鱼']);
const fish=fishData.filter(f=>categories.has(f.category));
assert.equal(fish.length,308);
const counts={compatible:0,caution:0,not_recommended:0,insufficient_data:0};
const yellowCodes:Record<string,number>={};
const hardCodes:Record<string,number>={};
let total=0,invalidGreen=0,reviewedBehaviorPairs=0,onlyCatalogWarnings=0,partialGreen=0;
for(let i=0;i<fish.length;i++)for(let j=i+1;j<fish.length;j++){
 const left=fish[i],right=fish[j],result=evaluateSpeciesCombination([left,right]);
 total++;counts[result.status]++;
 if(result.status==='not_recommended')
  for(const code of new Set(result.blockingRules.map(rule=>rule.code)))
   hardCodes[code]=(hardCodes[code]??0)+1;
 const warnings=new Set(result.warningRules.map(rule=>rule.code));
 if(result.status==='caution'){
  for(const code of warnings)yellowCodes[code]=(yellowCodes[code]??0)+1;
  if(warnings.size>0&&[...warnings].every(code=>code.startsWith('catalog_')))onlyCatalogWarnings++;
  if([...warnings].some(code=>code.startsWith('reviewed_behavior_')))reviewedBehaviorPairs++;
 }
 if(result.status==='compatible'){
  if(result.blockingRules.length||result.warningRules.length
   ||getCatalogIdentityBoundary(left.id)||getCatalogIdentityBoundary(right.id))invalidGreen++;
  if(result.metadata.decisionReadiness==='partial')partialGreen++;
 }
}
assert.equal(total,47278);
assert.equal(counts.not_recommended,baseline.counts.not_recommended,'hard red count cannot change');
for(const [code,n] of Object.entries(baseline.hardBlocksUnchanged?JSON.parse(readFileSync('evaluation/product/aqua-compatibility-308-fish-four-verdict-matrix-readonly-20261130.json','utf8')).topHardBlockCodes.reduce((out:Record<string,number>,x:{code:string,count:number})=>(out[x.code]=x.count,out),{}):{}))
 assert.equal(hardCodes[code],n,'existing original hard block code changed: '+code);
assert.equal(invalidGreen,0,'never turn a real warning or identity hold green');
assert.equal(yellowCodes.catalog_temperament_caution??0,0,'generic temperament warning must be differentiated');
assert.ok(onlyCatalogWarnings<19713,'must reduce unqualified generic cautions');
assert.ok(reviewedBehaviorPairs>0,'retain reviewed behavioural risk contexts');
const pair=(leftId:string,rightId:string)=>[fishData.find(f=>f.id===leftId)!,fishData.find(f=>f.id===rightId)!];
const fixtures:Record<string,[string,string]>={
 phBoundary:['sp_0432','sp_0443'],
 ghBoundary:['sp_0431','sp_0433'],
 territory:['sp_0021','sp_0446'],
 predation:['sp_0021','sp_0224'],
 crossWater:['sp_0436','sp_0452'],
 reviewedLowTerritory:['sp_0012','sp_0017'],
 ordinaryGreen:['sp_0011','sp_0012'],
};
for(const [label,[a,b]] of Object.entries(fixtures)){
 const v=evaluateSpeciesCombination(pair(a,b)).status;
 const expected=['phBoundary','ghBoundary','territory'].includes(label)?'caution':
  ['predation','crossWater'].includes(label)?'not_recommended':'compatible';
 assert.equal(v,expected,'fixture '+label);
}
let eligibleOverrides=0;
for(const f of fish.filter(f=>f.temperament==='Territorial')){
 const social=getReviewedSpeciesKnowledgeForFish(f)?.socialBehavior;
 if(social?.evidence?.reviewStatus!=='reviewed'||!['none','low'].includes(social.territoriality??'')
  ||['medium','high'].includes(social.finNipping??'')
  ||['medium','high'].includes(social.predationRisk??''))continue;
 eligibleOverrides++;
}
assert.ok(eligibleOverrides>0);
for(const [left,right] of [pair('sp_0012','sp_0017'),pair('sp_0011','sp_0012')]){
 const result=evaluateTankCompatibility({scope:'tank',intent:'planned_addition',tank:null,
  existingSpecies:[left],candidateSpecies:right,candidateQuantity:1,candidateLifeStage:'unknown'});
 assert.notEqual(getTankCompatibilityAddPolicy(result.status),'allow','preview green cannot authorize adding to tank');
}
let ragStreamedCases=0;
const checkRag=async(label:string,species:typeof fish)=>{
 const expected=evaluateSpeciesCombination(species);
 const question=species.map(f=>f.name).join('和')+'能一起养吗？';
 const projection=projectAquaCompatibilityRagAnswer(question);
 assert.ok(projection&&projection.selectedSpeciesIds.length===species.length
  &&new Set(projection.selectedSpeciesIds).size===species.length
  &&species.every(f=>projection.selectedSpeciesIds.includes(f.id)),label+' RAG identity must equal calculator');
 assert.equal(projection.status,expected.status,label+' status');
 assert.equal(projection.scope,expected.metadata.scope,label+' scope');
 assert.deepEqual(new Set(projection.ruleCodes),new Set(expected.metadata.domainRuleCodes),label+' rule codes');
 let calls=0;
 const runner=createAquaM0TypedRunner({generate:async()=>{
   calls++;throw Error('PAIR_DOMAIN_MUST_NOT_USE_LLM');},
  getManifest:async()=>({sources:[],actions:[]})});
 const events:any[]=[];
 for await(const event of runner({question,history:[]})){
  events.push(event);
  if(event.type==='result'||event.type==='error')break;
 }
 const final=events.find(event=>event.type==='result');
 assert.ok(final,label+' missing actual result event');
 assert.equal(calls,0,'pair response must not call model');
 assert.equal(final.text,projection.text,label+' visible result text is not engine projection');
 assert.match(final.text,/入缸权限/u);
 assert.equal(events.some(event=>event.type==='error'),false);
 ragStreamedCases++;
};
for(const [label,[a,b]] of Object.entries(fixtures))await checkRag(label,pair(a,b));
await checkRag('three_fish',[...pair('sp_0010','sp_0011'),fishData.find(f=>f.id==='sp_0012')!]);
const report={
 gate:'AQUA_TEMPERAMENT_47278_AND_RAG_VISIBLE_PARITY',total,
 before:baseline.counts,after:counts,onlyCatalogWarnings,
 reviewedBehaviorPairs,eligibleOverrides,invalidGreen,partialGreen,
 yellowReasonTop:Object.entries(yellowCodes).sort((a,b)=>b[1]-a[1]).slice(0,15),
 fixtures:Object.fromEntries(Object.entries(fixtures).map(([k,[a,b]])=>[k,evaluateSpeciesCombination(pair(a,b)).status])),
 ragStreamedCases,modelCalls:0,productionWrites:0,newScientificApprovals:0,
};
writeFileSync('evals/AQUA_COMPATIBILITY_TEMPERAMENT_RAG_PARITY_20261130.json',JSON.stringify(report,null,2)+'\n');
console.log('AQUA_TEMPERAMENT_RAG_PARITY_PASS '+JSON.stringify(report));
