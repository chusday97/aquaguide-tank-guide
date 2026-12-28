/** Read-only planning of unresolved catalog-label-only yellow fish pairs.
 * Collapse a pairwise UX symptom into exact species/field slots for ORIGINAL
 * CatalogFieldReviews.  A source candidate is NOT a scientific approval.
 */
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {fishData} from '../src/data/fishData';
import {AQUA_M2_FOCUS_60_ID_SET} from '../src/data/aquaM2Focus60';
import {getCatalogIdentityBoundary} from '../src/data/catalogIdentityBoundaries';
import {getCatalogFieldReviews,getApprovedCatalogFieldReviews} from '../src/data/catalogFieldReviews';
import {getCatalogReviewSourceCandidates} from '../src/data/catalogReviewSourceCandidates';
import {getReviewedSpeciesKnowledgeForFish} from '../src/modules/knowledge/speciesKnowledge';
import {evaluateSpeciesCombination} from '../src/services/compatibility/compatibility.service';

const fish=fishData.filter(f=>new Set(['灯科鱼','鱼类','鲶鱼/异型','慈鲷/斗鱼','海水鱼']).has(f.category));
assert.equal(fish.length,308);
type Item=typeof fish[number];
type SpeciesRow={speciesId:string;name:string;scientificName:string;temperament:string;
  affectedPairCount:number;focus60:boolean;reviewedSocial:boolean;socialRiskFields:Record<string,string>;
  approvedBehaviorFields:string[];originalReviewStatus:Record<string,number>;
  originalSourceCandidates:Array<{id:string;reviewStatus:string;url:string}>;
  identityHold:boolean;fellowSpeciesIds:string[];
  missingBehaviorFields:string[];reviewAction:'reuse_approved'|'original_reviewer_source_check'|'original_reviewer_no_candidate';
  autoApprove:false;stockPermission:false;};
const rows=new Map<string,SpeciesRow>();
let onlyCatalogYellow=0;
const signatures:Record<string,number>={};
const pairsByLane:Record<string,number>={};
const pairSamples:Array<{ids:[string,string];names:[string,string];codes:string[]}>=[];
for(let i=0;i<fish.length;i++)for(let j=i+1;j<fish.length;j++){
 const a=fish[i],b=fish[j],d=evaluateSpeciesCombination([a,b]);
 if(d.status!=='caution'||!d.warningRules.length||!d.warningRules.every(r=>r.code.startsWith('catalog_')))continue;
 onlyCatalogYellow++;
 const codes=[...new Set(d.warningRules.map(r=>r.code))].sort();
 const signature=codes.join('+');signatures[signature]=(signatures[signature]??0)+1;
 if(pairSamples.length<8)pairSamples.push({ids:[a.id,b.id],names:[a.name,b.name],codes});
 const affected=new Set(d.warningRules.flatMap(r=>r.affectedSpeciesIds??[]));
 const focusNames=[a,b].filter(f=>AQUA_M2_FOCUS_60_ID_SET.has(f.id)).length;
 const lane=focusNames===2?'both_focus60':focusNames===1?'one_focus60':'outside_focus60';
 pairsByLane[lane]=(pairsByLane[lane]??0)+1;
 for(const f of [a,b]){
  if(!affected.has(f.id))continue;
  let row=rows.get(f.id);
  if(!row){
   const social=getReviewedSpeciesKnowledgeForFish(f)?.socialBehavior;
   const reviewItems=getCatalogFieldReviews(f.id).filter(x=>['social_behavior','territoriality','predation'].includes(x.field));
   const approved=getApprovedCatalogFieldReviews(f.id).filter(x=>['social_behavior','territoriality','predation'].includes(x.field));
   const sources=getCatalogReviewSourceCandidates(f.id);
   const missing=['territoriality','finNipping','predationRisk'].filter(k=>!(['none','low','medium','high'].includes(String(social?.[k as keyof typeof social]??''))));
   const reviewAction=approved.length?'reuse_approved':sources.length||reviewItems.length?'original_reviewer_source_check':'original_reviewer_no_candidate';
   row={speciesId:f.id,name:f.name,scientificName:f.scientificName,temperament:f.temperament,
    affectedPairCount:0,focus60:AQUA_M2_FOCUS_60_ID_SET.has(f.id),
    reviewedSocial:social?.evidence?.reviewStatus==='reviewed',
    socialRiskFields:Object.fromEntries(['territoriality','finNipping','predationRisk'].map(k=>[k,String(social?.[k as keyof typeof social]??'unknown')])),
    approvedBehaviorFields:[...new Set(approved.map(x=>x.field))],
    originalReviewStatus:reviewItems.reduce((out,x)=>(out[x.status]=(out[x.status]??0)+1,out),{} as Record<string,number>),
    originalSourceCandidates:sources.slice(0,6).map(s=>({id:s.id,reviewStatus:s.reviewStatus,url:s.url})),
    identityHold:Boolean(getCatalogIdentityBoundary(f.id)),
    fellowSpeciesIds:[],missingBehaviorFields:missing,reviewAction,autoApprove:false,stockPermission:false};
   rows.set(f.id,row);
  }
  row.affectedPairCount++;
  if(row.fellowSpeciesIds.length<12)row.fellowSpeciesIds.push(f.id===a.id?b.id:a.id);
 }
}
const originalLabelOnlyYellow=10961;
assert.ok(onlyCatalogYellow<=originalLabelOnlyYellow,'unreviewed label-only count unexpectedly increased');
const sorted=[...rows.values()].sort((a,b)=>Number(b.focus60)-Number(a.focus60)||b.affectedPairCount-a.affectedPairCount||a.speciesId.localeCompare(b.speciesId));
const laneSummary=sorted.reduce((x,r)=>(x[r.reviewAction]=(x[r.reviewAction]??0)+1,x),{} as Record<string,number>);
const reviewedCount=sorted.filter(x=>x.reviewedSocial).length;
const focusRows=sorted.filter(x=>x.focus60);
const report={gate:'AQUA_10961_LABEL_ONLY_YELLOW_ORIGINAL_REVIEWER_BATCH_DIFF',catalogFish:fish.length,
  originalLabelOnlyYellow,onlyCatalogYellow,withApprovedFieldContext:originalLabelOnlyYellow-onlyCatalogYellow,
  signatures,pairsByLane,distinctAffectedSpecies:sorted.length,focus60AffectedSpecies:focusRows.length,
  reviewedSocialSpecies:reviewedCount,laneSummary,
  prioritizedFocus60:focusRows.slice(0,30),topOutsideFocus60:sorted.filter(x=>!x.focus60).slice(0,12),
  allAffectedSpecies:sorted,representativePairs:pairSamples,
  sourceAuthorization:'original_CatalogFieldReviews_only',approvalWrites:0,domainRuleWrites:0,stockWrites:0,paidCalls:0};
writeFileSync('evals/AQUA_COMPATIBILITY_10961_LABEL_ONLY_BATCH_DIFF_20261130.json',JSON.stringify(report,null,2)+'\n');
console.log('AQUA_10961_CATALOG_BEHAVIOR_BATCH_DIFF_PASS '+JSON.stringify({
  originalLabelOnlyYellow,onlyCatalogYellow,withApprovedFieldContext:originalLabelOnlyYellow-onlyCatalogYellow,
  signatures,pairsByLane,distinctAffectedSpecies:sorted.length,
  focus60AffectedSpecies:focusRows.length,reviewedSocialSpecies:reviewedCount,laneSummary,
  priority:focusRows.slice(0,10).map(({speciesId,name,affectedPairCount,reviewAction,missingBehaviorFields,identityHold})=>({speciesId,name,affectedPairCount,reviewAction,missingBehaviorFields,identityHold})),
}));