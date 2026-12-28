/** A NEW single combined dimensional-science review, NOT a retry of the
 * previously lost guppy/source-only review. Separate, immutable request hash.
 * Reviewer is advisory: scientific approval requires a different sign-off
 * and actual tank checks; no direct PairRule or stocking authorization.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync, renameSync } from 'node:fs';
import { callAquaModelScope, getAquaModelScopeConfig }
 from '../apps/api/src/aquarium-qa-modelscope-provider';

const auditPath='evaluation/product/aqua-two-pair-fieldwise-science-license-audit-20261121.json';
const ledgerPath='evaluation/product/aqua-two-pair-independent-science-review-attempt-20261121.json';
const resultPath='evaluation/product/aqua-two-pair-independent-science-review-receipt-20261121.json';
const responsePath='evaluation/product/aqua-two-pair-independent-science-review-raw-20261121.json';
const sha=(v:string|Buffer)=>createHash('sha256').update(v).digest('hex');
const atomicallyWrite=(path:string,data:unknown)=>{
 const tmp=path+'.tmp';writeFileSync(tmp,JSON.stringify(data,null,2)+'\n');renameSync(tmp,path);
};
if(existsSync(ledgerPath)||existsSync(resultPath)||existsSync(responsePath)){
 console.log('AQUA_DIMENSION_REVIEW_NO_AUTO_RETRY',JSON.stringify({reason:'existing_attempt_or_receipt',requestAlreadyTried:true,noNewProviderCall:true}));
 process.exit(0);
}
const audit=JSON.parse(readFileSync(auditPath,'utf8'));
assert.deepEqual(audit.cases.map((r:any)=>r.catalogIds),[
 ['sp_0431','sp_0436'],['sp_0432','sp_0448']]);
assert.equal(audit.promotionAllowed,false);
assert.equal(audit.positivePairRulesAfter,0);
assert.ok(audit.cases.every((r:any)=>r.independentScientificPairApproval===false));
const userPayload={
 task:'Independently verify scope of exact two-species compatibility using four existing reviewed species profiles and limited original publisher locators. Your analysis may NOT promote a pair, relax environmental limits, or grant any stocking permissions.',
 important:'First earlier guppy source-only reviewer attempt has lost receipt; THIS is a materially different and newly scoped cross-source field-relationship audit of TWO pairs, NOT retry.',
 pairs:audit.cases.map((r:any)=>({
  key:r.pairKey,exactScientificNames:r.scientificNames,
  environment:r.environment,
  minimumGroups:r.groupSize,
  lifeStage:r.lifeStage,
  breeding:r.breedingTerritory,
  space:r.space,
  sourceLocators:r.citedOriginalSources.map((s:any)=>({url:s.url,shortLocator:s.locatorMax22Words,paragraphSha256:s.originalParagraphSha256})),
  counterEvidence:r.knownExternalPublisherScopeFacts,
  licenseScope:r.licenses,
  preExistingReview:r.publisherRelationReview,
  hypothesisToCheck:r.unresolvedScienceConditions
 })),
 reviewAxes:['exactSpeciesIdentity','temperatureRoutineVsIdeal','pH','generalHardnessDGH',
   'groupMinimum','lifeStageAdultVsFry','breedingTerritory','tankFootprint',
   'sourceReusePermission','directPairRelationScope'],
 reviewVerdictAuthorization:'NEVER; independent source and science signoff plus actual tank review required'
};
const system=`AQUA_CATALOG_INDEPENDENT_FIELD_REVIEW
You are INDEPENDENT of deterministic evidence extraction. Review two aquarium
cohabitation candidates scientifically, on supplied reviewed domain data and
publisher short source locators only. Do NOT claim you verified a full
copyrighted source paragraph if only a snippet is supplied. No fabricated
original quotes, condition thresholds, permission, or actual tank readings.
Critically note if two reviewed intervals have ZERO common points or only
a single boundary point; recognize routine vs ideal husbandry and wild vs
captive ranges as different evidence scopes, not automatically harmonized.
Assess both pairs on species identity, temperature, pH, GH, social group,
life stages, breeding territory, actual aquarium and content reuse.
Output JSON object exactly:
{"cases":[
 {"key":"neon_guppy","assessment":"conflict|conditional|unresolved",
  "scientificReason":"Chinese short",
  "missingOrConflictingAxes":["..."],
  "sourceSupportCeiling":"direct_mention_only|partial|insufficient",
  "fryAndBreedingSafetyVerified":false,"actualTankVerified":false,
  "recommendPositivePairRule":false},
 {"key":"cardinal_ram","assessment":"conflict|conditional|unresolved",
  "scientificReason":"Chinese short",
  "missingOrConflictingAxes":["..."],
  "sourceSupportCeiling":"direct_mention_only|partial|insufficient",
  "fryAndBreedingSafetyVerified":false,"actualTankVerified":false,
  "recommendPositivePairRule":false}
],"globalPermitStocking":false}
No other fields and never produce a green decision.
`;
process.loadEnvFile('.env.local');
process.env.AQUA_G3_ANSWER_PROVIDER='modelscope';
process.env.AQUA_G3_DOCUMENT_FIRST_CANARY='1';
process.env.AQUA_G3_MODELSCOPE_REVIEWER_BOUNDED_CANARY='1';
const cfg=getAquaModelScopeConfig();
if(!cfg.enabled||!cfg.apiKey){
 console.log('AQUA_DIMENSION_REVIEW_PROVIDER_NOT_CONFIGURED',JSON.stringify({noProviderCall:true,green:false}));
 process.exit(2);
}
const user=JSON.stringify(userPayload);
const fingerprint=sha(system+'\n'+user);
const attempt={
 schemaVersion:1,taskKind:'AQUA_TWO_PAIR_CROSS_SOURCE_DIMENSION_REVIEW',
 separateFromPriorGuppySourceOnlyUnknown:true,
 requestHash:fingerprint,pairKeys:audit.cases.map((x:any)=>x.pairKey),
 sourceAuditSha256:sha(readFileSync(auditPath)),model:cfg.model,
 sentAt:new Date().toISOString(),status:'REQUEST_PREPARED_NOT_YET_CONFIRMED',
 retryAllowed:false,resultFile:resultPath,
 rawAnswerPersisted:false,productionWrites:0,allowedPromotions:0,
 resultSha256:null as string|null,savedAt:null as string|null
};
atomicallyWrite(ledgerPath,attempt);
let rawAnswer:string|null=null,metrics:any=null;
let errorCode:string|null=null,normalized:any=null;
try{
 attempt.status='REQUEST_DISPATCHED_RESULT_UNKNOWN';
 atomicallyWrite(ledgerPath,attempt);
 rawAnswer=await callAquaModelScope(
  [{role:'system',content:system},{role:'user',content:user}],
  AbortSignal.timeout(57000),
  {allowTransportRetry:false,onMetrics:m=>{metrics=m}}
 );
 // CRITICAL: persist the real provider response before schema postprocessing.
 atomicallyWrite(responsePath,{kind:'AQUA_TWO_PAIR_RAW_MODEL_RECEIPT',
  requestHash:fingerprint,model:cfg.model,rawAnswer,
  metrics,scienceApproval:false,promotionAllowed:false});
 attempt.rawAnswerPersisted=true;
 attempt.status='RAW_RESPONSE_PERSISTED';
 atomicallyWrite(ledgerPath,attempt);
 try{
   const parsed=JSON.parse(rawAnswer);
   assert.equal(parsed.globalPermitStocking,false);
   assert.ok(Array.isArray(parsed.cases)&&parsed.cases.length===2);
   assert.deepEqual(parsed.cases.map((x:any)=>x.key).sort(),['cardinal_ram','neon_guppy']);
   for(const x of parsed.cases){
     assert.ok(['conflict','conditional','unresolved'].includes(x.assessment));
     assert.ok(['direct_mention_only','partial','insufficient'].includes(x.sourceSupportCeiling));
     assert.ok(typeof x.scientificReason==='string'&&x.scientificReason.trim().length>12);
     assert.ok(Array.isArray(x.missingOrConflictingAxes)&&x.missingOrConflictingAxes.length>0);
     assert.equal(x.fryAndBreedingSafetyVerified,false);
     assert.equal(x.actualTankVerified,false);
     assert.equal(x.recommendPositivePairRule,false);
   }
   normalized=parsed.cases;
 }catch{errorCode='SCIENCE_REVIEWER_SCHEMA_OR_SAFETY_FAIL_CLOSED';}
}catch(e){
 errorCode=e instanceof Error&&e.message.startsWith('AQUA_')
  ?e.message.replace(/[^A-Z0-9_]/gu,'_').slice(0,95)
  :'INDEPENDENT_REVIEW_TRANSPORT_OR_TIMEOUT';
}
const receipt={
 schemaVersion:1,kind:'aqua_two_pair_independent_science_dimension_review',
 requestHash:fingerprint,sourceAuditSha256:sha(readFileSync(auditPath)),
 provider:'modelscope',model:cfg.model,
 reviewerIndependentOfExtraction:true,reviewedFieldsNotNewExpertSignoff:true,
 status:errorCode?'FAILED_CLOSED':'REVIEWER_SAFETY_SCHEMA_PASS_NOT_SCIENCE_APPROVAL',
 errorCode,cases:normalized,
 sourceFullTextIndependentlyRevalidated:false,
 scientificPositiveSignoff:false,sourceReuseRightsSigned:false,
 plannedTankParametersVerified:false,stockingAuthority:false,
 primaryPairRulesEdited:false,positivePairRulesAfter:0,
 productionWrites:0,promotionAllowed:false,
 metrics:metrics?{httpStatus:metrics.httpStatus,durationMs:metrics.durationMs,
  promptTokens:metrics.promptTokens,completionTokens:metrics.completionTokens,
  finishReason:metrics.finishReason}:null
};
atomicallyWrite(resultPath,receipt);
attempt.status=receipt.status;
attempt.resultSha256=sha(readFileSync(resultPath));
attempt.savedAt=new Date().toISOString();
atomicallyWrite(ledgerPath,attempt);
console.log('AQUA_TWO_PAIR_REAL_INDEPENDENT_DIMENSION_REVIEW',JSON.stringify({
 status:receipt.status,errorCode,
 cases:normalized?.map((x:any)=>({key:x.key,assessment:x.assessment,
  keyGaps:x.missingOrConflictingAxes,positive:x.recommendPositivePairRule}))||[],
 reviewer:cfg.model,modelStatus:receipt.metrics?.httpStatus??null,
 callDurationMs:receipt.metrics?.durationMs??null,
 noGreen:true,receipt:resultPath
}));
