/** One bounded REAL independent source-relationship review for three
 * reviewed, non-conflicting biological pair candidates. No positive authority.
 * Preflight receipt before model call; raw answer persisted before parse.
 */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {existsSync,readFileSync,writeFileSync,renameSync} from 'node:fs';
import {callAquaModelScope,getAquaModelScopeConfig}
 from '../apps/api/src/aquarium-qa-modelscope-provider';
const qPath='evaluation/product/aqua-new-three-pair-independent-review-queue-20261121.json';
const attemptPath='evaluation/product/aqua-new-three-pair-review-request-ledger-20261121.json';
const rawPath='evaluation/product/aqua-new-three-pair-review-raw-model-receipt-20261121.json';
const resultPath='evaluation/product/aqua-new-three-pair-independent-review-result-20261121.json';
const sha=(x:string|Buffer)=>createHash('sha256').update(x).digest('hex');
const persist=(path:string,item:any)=>{writeFileSync(path+'.tmp',JSON.stringify(item,null,2)+'\n');renameSync(path+'.tmp',path)};
if([attemptPath,rawPath,resultPath].some(existsSync)){
 console.log('AQUA_THREE_PAIR_REVIEW_EXISTING_ATTEMPT_NO_RETRY',JSON.stringify({
  modelCallIssued:false,alreadyHasReceipt:true,permission:false}));
 process.exit(0);
}
const q=JSON.parse(readFileSync(qPath,'utf8'));
assert.equal(q.locatedDirectRelations,3);
assert.equal(q.applicableLicenseCleared,false);
assert.ok(q.prospectivePairs.every((x:any)=>x.promotionAllowed===false));
// Join source identities through the original verified-publisher artifact;
// the historical queue snapshot predates its sourceId projection. Never
// silently backfill a previously sent provider request's legacy null ids.
const originalSourceQueue=JSON.parse(readFileSync('evaluation/product/aqua-new-three-pair-direct-source-mentions-20261121.json','utf8'));
const verifiedSourceIDs=q.prospectivePairs.map((row:any)=>{
 const matched=originalSourceQueue.mentions.filter((source:any)=>
  source.pairKey===row.pairKey
  &&source.sourceAtomSha256===row.source.relationAtomSHA256
  &&source.originalPublisherUrl===row.source.url);
 assert.equal(matched.length,1,'SOURCE_ID_CANNOT_BE_TRACED_TO_UNCHANGED_ORIGINAL: '+row.pairKey);
 assert.ok(typeof matched[0].sourceId==='string'&&matched[0].sourceId.trim(),
  'ORIGINAL_PUBLISHER_SOURCE_ID_MISSING');
 return matched[0].sourceId as string;
});

const system=`AQUA_CATALOG_INDEPENDENT_FIELD_REVIEW
You are an independent aquarium source relationship reviewer. Deterministic
extractor has located an explicitly NAMED tankmate in a publisher's article
with original hash; it did not write any positive PairRule.
Review carefully which two taxonomic identities are supported (especially
the common-name to scientific-name mapping). The cited ORIGINAL excerpts
are short locators only: you have NOT independently read whole article.
Use only supplied reviewed species profiles, source locator, and its stated
"Suitable Tank Mates" or "Best tankmates" context. Do not create physical
facts, guaranteed age safety, exact GH if source did not provide it,
or assume sufficient TOTAL space for two minimum schools.
Evaluate risks: interspecies feeding competition, adult vs fry,
reproduction/spawning, predator status, activity level, flow and
group counts, min swimming footprint and source reuse license.
"Confirmed direct named candidate" is NOT "all-life-stage compatible",
and "source-scoped adult community candidate" can be conditional.
Return VALID JSON only:
{"cases":[
{"pairKey":"...","sourceNamesBothSpecies":true,
 "bothScientificIdentitiesEstablishedByArticleAlone":false,
 "sourceScopedAssessment":"conditional_adult_community_candidate|insufficient|contradicted",
 "reasonZh":"clear Chinese short reasons including source limitations",
 "sharedWaterOverlapInterior":true,
 "criticalUnknowns":["..."],"safetyWarnings":["..."],
 "allLifeStagesConfirmed":false,"combinedGroupAndTankSpaceVerified":false,
 "sourceCommercialReuseRightsConfirmed":false,
 "authorizesReviewedCompatibleRule":false,
 "authorizesActualStocking":false}
],"finalAnyPositivePairRuleApproved":false}
One row for each supplied pair, preserve exact pairKey, do not invent others.
`;
const modelInput={
 task:'Independent judgment of DIRECT source relation plus unchanged Reviewed species fields',
 caution:'Source names exact species pair by common-name tankmate list; target scientific name mapping from Aqua catalog, not original page. No commercial permission granted and no real tank verified.',
 cases:q.prospectivePairs.map((x:any)=>({
  pairKey:x.pairKey,taxa:x.speciesScientificNames,
  publisherSource:x.source,
  fullyReviewedSpeciesProfiles:x.existingReviewedProfiles,
  intersections:x.waterOverlap,
  groupMinimums:x.minGroups,
  totalGroupMinimum:x.combinedGroupCountMinimum,
  speciesCatalogAliases:x.aliasCatalogIds,
  officialSourceAndFinalApprovalStatus:{
   publisherFullOriginalNotRehosted:true,sourceLicenseRightsGranted:false,
   sourceOnlyShortRelationLocator:true,
   sourceTargetTaxonAliasRequiresIndependentReview:true,
   actualTankAndFryConditionUnknown:true
  }
 }))
};
const user=JSON.stringify(modelInput);
const reqHash=sha(system+'\n'+user);
process.loadEnvFile('.env.local');
process.env.AQUA_G3_ANSWER_PROVIDER='modelscope';
process.env.AQUA_G3_DOCUMENT_FIRST_CANARY='1';
process.env.AQUA_G3_MODELSCOPE_REVIEWER_BOUNDED_CANARY='1';
const cfg=getAquaModelScopeConfig();
if(!cfg.enabled||!cfg.apiKey){
 console.log('AQUA_THREE_PAIR_MODEL_NOT_CONFIGURED_NO_CALL',JSON.stringify({modelCallIssued:false,permission:false}));
 process.exit(2);
}
const attempt={
 taskId:'aqua-new-direct-fish-pair-science-review-v1',
 requestHash:reqHash,sourceQueueSHA:sha(readFileSync(qPath)),provider:'modelscope',model:cfg.model,
 status:'REQUEST_DISPATCH_PREPARED',
 chargedCallPossible:false,automaticRetryAllowed:false,
 sourceIDs:verifiedSourceIDs,
 pairKeys:q.prospectivePairs.map((x:any)=>x.pairKey),
 exactSourceParagraphSHA:q.prospectivePairs.map((x:any)=>x.source.relationAtomSHA256),
 rawResultFile:rawPath,finalReceiptFile:resultPath,
 scienceApproval:false,stockingAuthorized:false,productionWrites:0,
 rawReceiptSha:null as string|null,finalReceiptSha:null as string|null,
 savedAt:null as string|null
};
persist(attemptPath,attempt);
let answer:string|null=null,metrics:any=null,review:any=null,errorCode:string|null=null;
try{
 attempt.status='REQUEST_SENT_PROVIDER_RESULT_UNKNOWN';
 attempt.chargedCallPossible=true;
 persist(attemptPath,attempt);
 answer=await callAquaModelScope([
  {role:'system',content:system},{role:'user',content:user}
 ],AbortSignal.timeout(58000),
  {allowTransportRetry:false,onMetrics:metricsValue=>metrics=metricsValue});
 persist(rawPath,{kind:'aqua_scientific_pair_independent_model_original_raw',
  requestHash:reqHash,rawAnswer:answer,provider:cfg.model,metrics,
  sourceQueueSha:attempt.sourceQueueSHA,
  scientificPermission:false,stockingPermission:false});
 attempt.status='RAW_RECEIPT_PERSISTED';
 attempt.rawReceiptSha=sha(readFileSync(rawPath));
 persist(attemptPath,attempt);
 try{
  const parsed=JSON.parse(answer);
  assert.equal(parsed.finalAnyPositivePairRuleApproved,false);
  assert.ok(Array.isArray(parsed.cases)&&parsed.cases.length===3);
  const keys=parsed.cases.map((x:any)=>x.pairKey).sort();
  assert.deepEqual(keys,q.prospectivePairs.map((x:any)=>x.pairKey).sort());
  for(const row of parsed.cases){
   assert.equal(row.authorizesReviewedCompatibleRule,false);
   assert.equal(row.authorizesActualStocking,false);
   assert.equal(row.allLifeStagesConfirmed,false);
   assert.equal(row.combinedGroupAndTankSpaceVerified,false);
   assert.equal(row.sourceCommercialReuseRightsConfirmed,false);
   assert.ok(['conditional_adult_community_candidate','insufficient','contradicted'].includes(row.sourceScopedAssessment));
   assert.ok(typeof row.reasonZh==='string'&&row.reasonZh.length>=12);
   assert.ok(Array.isArray(row.criticalUnknowns)&&row.criticalUnknowns.length>0);
   assert.ok(Array.isArray(row.safetyWarnings));
   assert.equal(row.sharedWaterOverlapInterior,true);
  }
  review=parsed.cases;
 }catch(error){errorCode='REVIEWER_FORMAT_OR_SAFETY_SCHEMA_HOLD'}
}catch(err){errorCode='REVIEWER_MODEL_TRANSPORT_OR_TIMEOUT_UNVERIFIED'}
const result={
 schemaVersion:1,kind:'aqua_three_fish_pair_real_independent_relation_review',
 sourceQueueSHA256:attempt.sourceQueueSHA,
 modelRequestSha256:reqHash,reviewedProvider:cfg.model,
 reviewerIndependentFromDeterministicExtractor:true,
 rawResponsePersisted:Boolean(answer&&existsSync(rawPath)),
 status:errorCode?'REVIEW_FAILED_CLOSED':'SOURCE_SCOPED_REVIEWER_RECEIPT_PASS_NOT_FINAL_SCIENCE_APPROVAL',
 errorCode,cases:review,metrics:metrics?{
  httpStatus:metrics.httpStatus,durationMs:metrics.durationMs,
  promptTokens:metrics.promptTokens,completionTokens:metrics.completionTokens,
  finishReason:metrics.finishReason,
 }:null,
 allPublisherFullTextRecheckedByReviewer:false,
 sourceIdentityVariantAliasScopeStillHeld:true,
 sourceCommercialReuseLicenseStillHeld:true,
 allLifeStagesAndRealTankStillHeld:true,
 independentProfessionalScienceSignoff:false,
 positivePairRuleAuthorityWrites:0,
 stockingAuthorizations:0,productionWrites:0
};
persist(resultPath,result);
attempt.status=result.status;attempt.finalReceiptSha=sha(readFileSync(resultPath));
attempt.savedAt=new Date().toISOString();persist(attemptPath,attempt);
console.log('AQUA_NEW_THREE_PAIR_INDEPENDENT_MODEL_REVIEW',JSON.stringify({
 status:result.status,errorCode,
 cases:review?.map((x:any)=>({pairKey:x.pairKey,sourceScoped:x.sourceScopedAssessment,
  sourceNamesBoth:x.sourceNamesBothSpecies,allScientificNameInOriginal:x.bothScientificIdentitiesEstablishedByArticleAlone,
  safetyWarnings:x.safetyWarnings,canPublish:x.authorizesReviewedCompatibleRule})),
 http:result.metrics?.httpStatus,durationMs:result.metrics?.durationMs,
 noPositiveAuthority:true,
 out:resultPath
}));
