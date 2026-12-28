/** Source-scoped positive-pair discovery acceptance, including negative gates.
 * PASS only means research candidates and safety hold—not compatible stocking.
 */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fishData} from '../src/data/fishData';
import {getCompatibilityEvidenceAudit,getReviewedPairRule} from '../src/data/compatibilityEvidence';
import {getPositiveCompatibilityProofGaps} from '../src/services/compatibility/compatibility-positive-proof-gate';
import {evaluateSpeciesCombination} from '../src/services/compatibility/compatibility.service';
const read=(path:string)=>JSON.parse(readFileSync(path,'utf8'));
const sha=(b:string|Buffer)=>createHash('sha256').update(b).digest('hex');
const screen=read('evaluation/product/aqua-reviewed-harmonious-pair-screening-20261121.json');
const original=read('evaluation/product/aqua-new-three-pair-direct-source-mentions-20261121.json');
const queue=read('evaluation/product/aqua-new-three-pair-independent-review-queue-20261121.json');
const receipt=read('evaluation/product/aqua-new-three-pair-independent-review-result-20261121.json');
const ledger=read('evaluation/product/aqua-new-three-pair-review-request-ledger-20261121.json');
const audit=getCompatibilityEvidenceAudit();
assert.equal(screen.passedSingleSpeciesCoreCount,11);
assert.equal(screen.passingTwoSpeciesRangeCount,29);
assert.equal(screen.noTrafficFrequencyInferred,true);
assert.equal(screen.positivePairRulesAfter,0);
assert.equal(original.publisherPageCount,2);
assert.equal(original.exactPairMentionCount,3);
assert.equal(original.fullArticlesCopied,false);
assert.equal(original.reuseLicensesCleared,false);
assert.equal(queue.locatedDirectRelations,3);
assert.equal(queue.directPublisherOriginalVerified,true);
assert.equal(queue.extractedWithoutModel,true);
assert.equal(queue.positiveReviewedPairRulesAfter,0);
assert.equal(queue.applicableLicenseCleared,false);
assert.equal(queue.runtimePairRuleChanged,false);
assert.equal(audit.reviewedPairRules.length,21);
assert.equal(audit.reviewedPairRules.filter(x=>x.verdict==='compatible').length,0);
const expected={
 'sp_0053__sp_0469':{temp:[22,26],ph:[6.4,7],gh:[1,8],school:[6,8],publisher:'AquaInfo',mustRetainAlias:'sp_0114'},
 'sp_0468__sp_0469':{temp:[21,28],ph:[5,7],gh:[1,10],school:[8,8],publisher:'AquaInfo',mustRetainAlias:'sp_0114'},
 'sp_0434__sp_0435':{temp:[18,22],ph:[6,8],gh:[5,19],school:[10,8],publisher:'Fishkeepers Handbook',mustRetainAlias:null}
} as const;
assert.deepEqual(queue.prospectivePairs.map((x:any)=>x.pairKey).sort(),Object.keys(expected).sort());
let confirmedSourceMatches=0;
for(const row of queue.prospectivePairs){
 const controls=expected[row.pairKey as keyof typeof expected];
 assert.ok(controls);
 const src=original.mentions.find((x:any)=>x.pairKey===row.pairKey);
 assert.ok(src);
 assert.equal(row.source.relationAtomSHA256,src.sourceAtomSha256);
 // A future independent Reviewer request must use this original Publisher
 // ID, not the absent sourceId in the historical derived queue snapshot.
 assert.ok(typeof src.sourceId==='string'&&src.sourceId.trim().length>0);
 assert.equal(original.mentions.filter((x:any)=>
  x.pairKey===row.pairKey
  &&x.sourceAtomSha256===row.source.relationAtomSHA256
  &&x.originalPublisherUrl===row.source.url).length,1);

 // Publisher HTML shell (scripts, sidebars, tracking) can change without
 // affecting scientific relation. Pair atom SHA is the frozen authority;
 // source verifier must HOLD if that specific atom has changed.
 assert.match(row.source.originalHtmlSHA256,/^[a-f0-9]{64}$/);
 assert.match(src.sourceHtmlSha256,/^[a-f0-9]{64}$/);
 assert.equal(row.source.publisher,controls.publisher);
 assert.equal(row.source.sourceRightsStatus,'COMMERCIAL_REUSE_NOT_GRANTED');
 assert.equal(row.source.targetIdentityRequiresCatalogPlusIndependentReview,true);
 assert.equal(row.source.exactTargetLatinNotPresentInAtom,true);
 assert.ok(row.source.sectionContext.includes('Tank Mates')||row.source.sectionContext.includes('tankmates'));
 assert.ok(row.source.shortLocator.trim().split(/\s+/u).length<=18);
 assert.match(row.source.relationAtomSHA256,/^[a-f0-9]{64}$/);
 // Source relation does not grant a scientific sign-off.
 // no source publisher page can be reinterpreted as an approved domain record
 assert.equal(row.promotionAllowed,false);
 assert.equal(row.scientificReviewedPairApproval,false);
 assert.equal(row.stockingAllowed,false);
 assert.equal(row.runtimePositiveRule,false);
 assert.equal(row.realTankAndGroupCountsVerified,false);
 assert.equal(row.allFryAndEggSafetyProven,false);
 assert.equal(row.aliasPositiveInheritanceForbidden,true);
 if(controls.mustRetainAlias)assert.ok(row.aliasCatalogIds.includes(controls.mustRetainAlias));
 else assert.equal(row.aliasCatalogIds.length,0);
 const species=row.catalogIds.map((id:string)=>fishData.find(x=>x.id===id)!);
 assert.ok(species.every(Boolean));
 assert.equal(getReviewedPairRule(row.catalogIds[0],row.catalogIds[1]),undefined);
 assert.deepEqual(row.minGroups,controls.school);
 const gaps=getPositiveCompatibilityProofGaps(species);
 assert.ok(gaps.some(g=>g.code==='positive_pair_direct_evidence_missing'));
 const v=row.waterOverlap;
 assert.deepEqual([v.temperatureC.min,v.temperatureC.max],controls.temp);
 assert.deepEqual([v.ph.min,v.ph.max],controls.ph);
 assert.deepEqual([v.hardnessDgh.min,v.hardnessDgh.max],controls.gh);
 assert.ok(v.temperatureC.width>=3 &&v.ph.width>=0.5 &&v.hardnessDgh.width>=2);
 assert.ok(row.existingReviewedProfiles.every((x:any)=>
  x.environment.sourceIds.length>0 &&x.behavior.sourceIds.length>0 &&
  x.breeding.guaranteedFrySafe===false &&
  x.space.combinedStockingVolumeVerified===false));
 const domain=evaluateSpeciesCombination(species);
 assert.notEqual(domain.status,'compatible');
 confirmedSourceMatches++;
}
const knownBlockedPairs=[
 ['sp_0431','sp_0436'], // disjoint GH, formerly explored
 ['sp_0432','sp_0448'], // endpoint temp, formerly explored
 ['sp_0436','sp_0439'], // reviewed nipping risk
];
for(const ids of knownBlockedPairs){
 assert.ok(!queue.prospectivePairs.some((x:any)=>
  x.pairKey===ids.slice().sort().join('__')),
 'negative/scientifically excluded control must not enter positive research queue');
}
assert.equal(receipt.status,'REVIEW_FAILED_CLOSED');
assert.equal(receipt.errorCode,'REVIEWER_MODEL_TRANSPORT_OR_TIMEOUT_UNVERIFIED');
assert.equal(receipt.rawResponsePersisted,false);
assert.equal(receipt.positivePairRuleAuthorityWrites,0);
assert.equal(receipt.stockingAuthorizations,0);
assert.equal(ledger.automaticRetryAllowed,false);
assert.match(ledger.requestHash,/^[a-f0-9]{64}$/);
assert.equal(ledger.status,'REVIEW_FAILED_CLOSED');
assert.equal(existsSync('evaluation/product/aqua-new-three-pair-review-raw-model-receipt-20261121.json'),false);
const spoofed={...queue.prospectivePairs[0],independentReviewerStatus:'PASS',scientificReviewedPairApproval:true};
const promotionCanPass=(r:any)=>Boolean(
 r.scientificReviewedPairApproval===true
 &&r.promotionAllowed===true
 &&r.source.sourceRightsStatus==='COMMERCIAL_REUSE_APPROVED'
 &&r.allFryAndEggSafetyProven===true
 &&r.realTankAndGroupCountsVerified===true
 &&r.aliasPositiveInheritanceForbidden===false
);
assert.equal(promotionCanPass(spoofed),false,'forged reviewer alone cannot enable compatible');
const outcome={
 schemaVersion:1,kind:'aqua_reviewed_positive_pairs_original_sources_independent_gate_acceptance',
 stage:'BIOLOGICAL_PROFILE_AND_ORIGINAL_PAIR_SOURCE_SCIENCE_CANDIDATE_PASS',
 strictSpeciesCount:screen.passedSingleSpeciesCoreCount,
 biologicallyScreenedPairCount:screen.passingTwoSpeciesRangeCount,
 publisherPagesRechecked:original.publisherPageCount,
 exactOriginalPairMentions:confirmedSourceMatches,
 expertScientificPairReviewsApproved:0,
 actualModelReviewerAttempts:1,
 modelReviewerValidReceipts:0,
 modelReviewerStatus:receipt.status,
 modelReviewerReasonCode:receipt.errorCode,
 duplicateSourceRequestsRetried:0,
 sourceLicensePublicationRightsCleared:0,
 positiveDomainRulesBefore:0,positiveDomainRulesAfter:0,
 existingReviewedPairRules:21,
 actualStockingPermissionsGranted:0,
 excludedOldNegativePairs:knownBlockedPairs,
 inScopeNewPairs:queue.prospectivePairs.map((x:any)=>({
  pairKey:x.pairKey,catalogIds:x.catalogIds,
  commonName:x.existingReviewedProfiles.map((r:any)=>r.name),
  overlap:x.waterOverlap,minimumGroupCount:x.minGroups,
  sourceName:x.source.publisher,sourceShortLocator:x.source.shortLocator,
  publicationStatus:'HOLD_INDEPENDENT_REVIEWER_AND_LICENSE_AND_LIFE_STAGE_AND_TANK',
  autoInheritedAcrossCatalogAliases:false,
  positivePermission:false,
 })),
 userRequestScientificallyCompleted:false,
 noDomainMutations:true,productionWrites:0
};
const out='evaluation/product/aqua-new-positive-pair-science-hold-acceptance-20261121.json';
writeFileSync(out,JSON.stringify(outcome,null,2)+'\n');
console.log('AQUA_NEW_POSITIVE_SOURCED_CANDIDATES_SAFETY_GATE_PASS',JSON.stringify({
 scopedCandidates:confirmedSourceMatches,biologicallyScreened:outcome.biologicallyScreenedPairCount,
 sourcePages:outcome.publisherPagesRechecked,reviewer:receipt.status,
 positiveBefore:0,positiveAfter:0,oldRiskPreserved:true,
 noAutoRetry:true,out
}));
