/** Read-only full Aqua compatibility evidence accountability ledger.
 * Every eligible species AND every review-required field is represented.
 * Reviewed generic profiles and inferred group traits are NOT presented as
 * direct pair evidence or an independent original/SHA audit. No promotions. */
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {fishData} from '../src/data/fishData';
import {getLifeType} from '../src/modules/species/species.service';
import {isCompatibilitySupportedLifeType}
 from '../src/services/compatibility/compatibility-domain-scope.service';
import {getCompatibilityCoreFieldCoverageRow}
 from '../src/services/compatibility/compatibility-field-coverage.service';
import {getCatalogIdentityBoundary}
 from '../src/data/catalogIdentityBoundaries';
import {getCatalogReviewSourceCandidates} from '../src/data/catalogReviewSourceCandidates';
import {getCompatibilityEvidenceAudit,getReviewedCompatibilityProfileForFish}
 from '../src/data/compatibilityEvidence';
import {getReviewedSpeciesKnowledgeForFish} from '../src/modules/knowledge/speciesKnowledge';
const audit=getCompatibilityEvidenceAudit();
const direct=new Set(audit.reviewedSpeciesIds);
const eligible=fishData.filter(f=>isCompatibilitySupportedLifeType(getLifeType(f)));
const outsideCurrentFishDomain=fishData
 .filter(f=>!isCompatibilitySupportedLifeType(getLifeType(f)))
 .map(f=>({speciesId:f.id,name:f.name,scientificName:f.scientificName,
  lifeType:getLifeType(f),currentFishCompatibilityRuleStatus:'OUT_OF_DOMAIN',
  releasePermission:'NOT_INFERRED',
  futureResearchLane:getLifeType(f)==='invertebrate'
   ?'fish_invertebrate_predation_and_stage_specific_mixing'
   :getLifeType(f)==='plant'?'fish_plant_grazing_and_husbandry'
    :'separate_ecology_domain_before_pair_projection',
  requiresIndependentSourceReview:true}));
const fields=['water','temperature','ph','adult_size','tank_size',
 'social_behavior','territoriality','predation'] as const;
const important=['sp_0017','sp_0436','sp_0439','sp_0021','sp_0446',
 'sp_0448','sp_0443','sp_0451','sp_0431','sp_0432'];
const statusCounts=Object.fromEntries(fields.map(f=>[f,{} as Record<string,number>]));
const needsFields=(status:string)=>status!=='reviewed_supported'
 &&status!=='reviewed_neutral_or_negative';
const rows=eligible.map(fish=>{
 const coverage=getCompatibilityCoreFieldCoverageRow(fish);
 const profile=getReviewedCompatibilityProfileForFish(fish);
 const knowledge=getReviewedSpeciesKnowledgeForFish(fish);
 const reviewedSpace=knowledge?.spaceAndGrowth?.evidence.reviewStatus==='reviewed'
  ?knowledge.spaceAndGrowth:null;
 const reviewedSocial=knowledge?.socialBehavior?.evidence.reviewStatus==='reviewed'
  ?knowledge.socialBehavior:null;
 const identity=getCatalogIdentityBoundary(fish.id);
 const fieldMap=Object.fromEntries(fields.map(field=>{
  const cell=coverage.fields[field];
  const counts=statusCounts[field];
  counts[cell.status]=(counts[cell.status]??0)+1;
  return [field,{
   status:cell.status,disposition:cell.disposition,
   authoritySource:cell.authoritySource,evidenceIds:cell.evidenceIds,
   reasonCode:cell.reasonCode,
   independentlyOriginalShaReviewed:false,
   // Existing field status proves prior AUTHORITY review, not that this
   // new ledger has reread the original publisher byte SHA/quote.
   shaVerification:'NOT_RECHECKED_IN_THIS_AUDIT'
  }];
 }));
 const missing=fields.filter(field=>needsFields(coverage.fields[field].status));
 const elevated=Boolean(profile?.behaviorTraits.some(x=>
  /predator|predator|territorial|breeding_defense|fin_nipping|aggressive/u.test(x))
  ||profile?.predationTargets.length);
 const identityHold=Boolean(identity);
 const riskScore=(identityHold?60:0)
   +(important.includes(fish.id)?65:0)
   +(elevated?35:0)
   +(missing.filter(f=>['predation','territoriality','tank_size','adult_size'].includes(f)).length*9)
   +(profile?0:12)
   +(coverage.decisionReady?0:10);
 return {
  speciesId:fish.id,name:fish.name,scientificName:fish.scientificName,
  catalogLifeType:getLifeType(fish),identityBoundary:identity?{
   code:identity.code,reviewedAt:identity.reviewedAt,
   sourceIds:identity.sourceIds,candidateTaxa:identity.candidateTaxa,
   disposition:identity.researchDisposition??'HOLD'
  }:null,
  coreDecisionReady:coverage.decisionReady,
  genericOnboardingReady:coverage.genericOnboardingReady,
  effectiveProfile:profile?'exists':'none',
  sourceMode:direct.has(fish.id)?'direct_profile'
   :profile?'inherited_or_field_derived':'no_effective_profile',
  profileReferences:profile?.citations.map(c=>({
   id:c.id,publisher:c.publisher,url:c.url,reviewStatus:c.reviewStatus
  }))??[],
  coveredBehaviorTraits:profile?.behaviorTraits??[],
  explicitPredationTargetIds:profile?.predationTargets??[],
  // Empty target array is not evidence that NO prey is at risk.
  predationTargetsEmptyMeans:'NO_SPECIFIC_TARGET_RECORDED_NOT_PROVEN_SAFE',
  reviewedMinimumGroupSize:profile?.minimumGroupSize??null,
  verifiedSpaceContext:reviewedSpace?{
   minimumLengthCm:reviewedSpace.minTankLengthCm??null,
   minimumVolumeLiters:reviewedSpace.minVolumeLiters??null,
   swimmingZone:reviewedSpace.swimmingZone??null,
   needsHidingPlaces:reviewedSpace.needsHidingPlaces??null,
   reviewedSourceIds:reviewedSpace.evidence.sourceIds,
   applicability:'source_scope_and_social_context_required'
  }:null,
  verifiedSocialContext:reviewedSocial?{
   minimumGroupSize:reviewedSocial.minimumGroupSize??null,
   territoriality:reviewedSocial.territoriality??'unknown',
   predationRisk:reviewedSocial.predationRisk??'unknown',
   reviewedSourceIds:reviewedSocial.evidence.sourceIds
  }:null,
  lifeStageSpecificEvidence:{
   conspecificOrDirectionalRiskProfile:''+(audit.reviewedStageRiskSpeciesIds.includes(fish.id)
    ?'REVIEWED_STAGE_RISK_PROFILE_EXISTS':'NO_DIRECT_STAGE_RISK_PROFILE_IN_THIS_TABLE'),
   absenceDoesNotProveNoStageRisk:true,
   allLifeStagesVerified:false
  },
  directLifeStageRiskEvidence:audit.reviewedStageRiskSpeciesIds.includes(fish.id),
  fields:fieldMap,unfinishedOrHeldFields:missing,
  riskPriorityScore:riskScore,
  priority:riskScore>=100?'P0':riskScore>=60?'P1':'P2',
  reviewDisposition:identityHold?'IDENTITY_HOLD'
   :missing.length?'FIELD_EVIDENCE_INCOMPLETE'
   :'EXISTING_CORE_FIELDS_REVIEWED_PAIR_NOT_PROVEN',
  autoPublishAllowed:false,
  directMixedPairAuthorization:'NOT_INFERRED_FROM_PROFILE'
 };
});
rows.sort((a,b)=>b.riskPriorityScore-a.riskPriorityScore||
 a.speciesId.localeCompare(b.speciesId));
const eligibleSet=new Set(eligible.map(x=>x.id));
const directPairs=audit.reviewedPairRules.filter(pair=>
 pair.speciesIds.every(id=>eligibleSet.has(id))).map(pair=>({
 speciesIds:pair.speciesIds,
 verdict:pair.verdict,riskType:pair.riskType,
 reviewStatus:pair.reviewStatus,
 basis:pair.basis,confidence:pair.confidence,
 empiricalPairStudyIndependentlyVerifiedInThisAudit:false,
 comment:'Reviewed pair-specific rule is not proof of an empirical two-species study; rule_inference is explicitly indirect.',
 citationIds:pair.citations.map(c=>c.id),
 directReviewedPair:true,
 sourceOriginalShaRecheckedInThisRun:false
}));
const possible=eligible.length*(eligible.length-1)/2;
const summary={
 catalogObjects:fishData.length,eligibleSpeciesObjects:eligible.length,
 excludedObjects:fishData.length-eligible.length,
 excludedByLifeType:outsideCurrentFishDomain.reduce<Record<string,number>>((acc,f)=>{
  acc[f.lifeType]=(acc[f.lifeType]??0)+1;return acc;
 },{}),
 fishInvertebrateCrossDomainPairsNotCovered:true,
 coreFieldsPerSpecies:fields.length,fieldSlots:eligible.length*fields.length,
 directlyReviewedProfiles:eligible.filter(x=>direct.has(x.id)).length,
 effectiveProfiles:rows.filter(x=>x.effectiveProfile==='exists').length,
 identityHolds:rows.filter(x=>x.identityBoundary!==null).length,
 decisionReady:rows.filter(x=>x.coreDecisionReady).length,
 fieldCounts:statusCounts,
 unresolvedFieldSlots:rows.reduce((n,r)=>n+r.unfinishedOrHeldFields.length,0),
 completeAllEightFields:rows.filter(r=>r.unfinishedOrHeldFields.length===0).length,
 directlyReviewedStageRiskProfiles:audit.reviewedStageRiskSpeciesIds.length,
 reviewedDirectPairs:directPairs.length,
 reviewedDirectPairRuleBasisCounts:directPairs.reduce<Record<string,number>>((acc,p)=>{
  acc[p.basis]=(acc[p.basis]??0)+1;return acc;
 },{}),
 allCatalogPairRuleBasisCounts:audit.reviewedPairRules.reduce<Record<string,number>>((acc,p)=>{
  acc[p.basis]=(acc[p.basis]??0)+1;return acc;
 },{}),
 possibleUnorderedPairs:possible,
 withoutDirectPairReview:possible-directPairs.length,
 priorities:{P0:rows.filter(r=>r.priority==='P0').length,
 P1:rows.filter(r=>r.priority==='P1').length,
 P2:rows.filter(r=>r.priority==='P2').length},
 criticalBoundaries:{
  sourceMetadataIsNotVerbatimReviewedSha:true,
  genericBehaviorFieldDoesNotProveSpecificPreyTarget:true,
  zeroPredationTargetsDoesNotMeanNoPreyRisk:true,
  speciesProfileDoesNotProveAnyUnreviewedDirectPair:true,
  commercialVariantNeedsExactIdentityOrApprovedInheritance:true,
  noDraftPromoted:true,autoStockingPermissionNotGranted:true
 }
};
assert.equal(rows.length,eligible.length);
assert.equal(new Set(rows.map(r=>r.speciesId)).size,rows.length);
assert.equal(Object.values(statusCounts).reduce((sum,counts)=>sum+
 Object.values(counts).reduce((a,b)=>a+b,0),0),summary.fieldSlots);
const output={schema:'aqua.compatibility.full-catalog-evidence-audit.v1',
 date:'2026-11-18',kind:'READ_ONLY_COVERAGE_AND_SOURCE_TRIAGE',
 requiredFields:fields,summary,reviewedDirectPairs:directPairs,rows,
 outsideCurrentFishDomain,
 promotionAllowed:false,writesAuthority:false};
const path='evaluation/product/aqua-compatibility-all-species-professional-evidence-audit-20261118.json';
mkdirSync('evaluation/product',{recursive:true});
writeFileSync(path,JSON.stringify(output,null,2)+'\n','utf8');
const fieldPriority=(field:string)=>({
 predation:0,territoriality:1,social_behavior:2,tank_size:3,
 adult_size:4,ph:5,temperature:6,water:7
} as Record<string,number>)[field]??99;
const activeFieldQueue=rows.flatMap(row=>
 (row.identityBoundary?[]:fields.filter(field=>
  row.fields[field].disposition==='targeted_source_expansion'
  &&needsFields(row.fields[field].status))
  .map(field=>({
   taskId:'aqua-evidence:'+row.speciesId+':'+field,
   speciesId:row.speciesId,name:row.name,
   scientificName:row.scientificName,
   field,priority:row.priority,
   sourceTypePriority:['government','peer_reviewed','university',
    'professional_association','curated_husbandry'],
   existingEvidenceIds:row.fields[field].evidenceIds,
   unverifiedSourceLeads:getCatalogReviewSourceCandidates(row.speciesId)
    .map(s=>({id:s.id,publisher:s.publisher,url:s.url,reviewStatus:s.reviewStatus})),
   originalRawTextSHA256:null,
   independentReviewerDecision:null,
   disposition:'TARGETED_SOURCE_EXPANSION_NOT_AUTO_APPROVAL',
   scopeRequirements:[
    'publisher_original_full_raw_SHA',
    'exact_species_or_explicitly_reviewer-approved_variant_identity',
    'field_subject_and_necessary_conditions',
    'independent_reviewer_literal_quote_and_relation',
    'no_inferred_preys_or_no-risk-from-empty-target-list'
   ],
   reviewStatus:'HOLD',promotionAllowed:false
  }))
));
activeFieldQueue.sort((a,b)=>b.priority.localeCompare(a.priority)
 ||fieldPriority(a.field)-fieldPriority(b.field)
 ||a.speciesId.localeCompare(b.speciesId));
const pairCandidateIds:[string,string][]=[
 ['sp_0017','sp_0436'],
 ['sp_0017','sp_0443'],
 ['sp_0451','sp_0436'],
 ['sp_0446','sp_0436']
];
const directPairIds=new Set(directPairs.map(p=>[...p.speciesIds].sort().join('|')));
const highRiskPairReviewTasks=pairCandidateIds.map(ids=>({
 speciesIds:ids,
 speciesNames:ids.map(id=>fishData.find(f=>f.id===id)?.name??'UNKNOWN'),
 presentReviewedPairRule:directPairIds.has([...ids].sort().join('|')),
 stageAndSizeScopeRequired:true,
 evidenceForExactPair:'NOT_CAPTURED_IN_THIS_AUDIT',
 sourceCandidateIds:[],
 status:'HOLD_FOR_DIRECT_PAIR_OR_SCOPED_RULE_REVIEW',
 promotionAllowed:false
}));
const workQueue={
 schema:'aqua.compatibility.evidence-work-queue.v1',date:'2026-11-18',
 source:'aqua-compatibility-all-species-professional-evidence-audit-20261118.json',
 policy:{existingTerminalCeilingsStayClosed:true,identityHoldsNotResearchAutopromoted:true,
 duplicateFieldsNotInvented:true,requireFullDocumentSHA:true,
 independentReviewerRequired:true,anyOneFieldNotPairProof:true},
 summary:{activeTargetedFieldSlots:activeFieldQueue.length,
  predation:activeFieldQueue.filter(x=>x.field==='predation').length,
  territoriality:activeFieldQueue.filter(x=>x.field==='territoriality').length,
  socialBehavior:activeFieldQueue.filter(x=>x.field==='social_behavior').length,
  tankSize:activeFieldQueue.filter(x=>x.field==='tank_size').length,
  identityHoldObjects:summary.identityHolds,
  terminalOrOtherMissingFieldSlots:summary.unresolvedFieldSlots-activeFieldQueue.length,
  highRiskPairTasks:highRiskPairReviewTasks.length},
 activeFieldQueue,highRiskPairReviewTasks,
 outsideFishScopeWorkQueue:outsideCurrentFishDomain,
 promotionAllowed:false,writesAuthority:false
};
writeFileSync('evaluation/product/aqua-compatibility-active-professional-evidence-queue-20261118.json',
 JSON.stringify(workQueue,null,2)+'\n');
console.log('AQUA_ALL_SPECIES_SOURCE_FIELD_GAP_AUDIT',JSON.stringify({
 path,summary,
 topPriority:rows.slice(0,17).map(r=>({
 id:r.speciesId,name:r.name,priority:r.priority,
 missing:r.unfinishedOrHeldFields,
 held:!!r.identityBoundary,
 profile:r.sourceMode
 }))
},null,2));
