/** First independent Qwen reviewer canary: existing reviewed profile fields
 * and ORIGINAL publisher paragraph, separate from deterministic extraction.
 * One bounded request, no retry/fallback, no positive PairRule promotion.
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { callAquaModelScope, getAquaModelScopeConfig } from '../apps/api/src/aquarium-qa-modelscope-provider';

const input='evaluation/product/aqua-direct-pair-publisher-candidates-20261121.json';
const reviewSourceId=process.argv[2]??'aquariumcoop-guppy-care-pair';
assert.ok(['aquariumcoop-guppy-care-pair','aquariumcoop-cardinal-care-pair'].includes(reviewSourceId));
const caseLabel=reviewSourceId==='aquariumcoop-guppy-care-pair'?'guppy-neon':'cardinal-ram';
const output=`evaluation/product/aqua-direct-pair-independent-model-review-${caseLabel}-20261121.json`;
const ledgerFile='evaluation/product/aqua-direct-pair-review-attempt-ledger-20261121.json';
const ledger=JSON.parse(readFileSync(ledgerFile,'utf8'));
// Never replay a charged/unknown provider attempt for the same source.
if(ledger.entries.some((e:any)=>e.sourceId===reviewSourceId)){
 console.log('AQUA_PAIR_PROVIDER_ATTEMPT_DUPLICATE_BLOCKED',JSON.stringify({reviewSourceId,reason:'previous_attempt_receipt_or_unknown',noProviderCall:true,greenPermission:false}));
 process.exit(2);
}
const queue=JSON.parse(readFileSync(input,'utf8'));
const target=queue.directRelationLocations.find((r:any)=>
 r.sourceId===reviewSourceId
 &&r.status==='SOURCE_LOCATED_REVIEW_REQUIRED');
assert.ok(target);
const doc=queue.sources.find((s:any)=>s.sourceId===target.sourceId);
assert.ok(doc && doc.originalHtmlSha256===target.originalHtmlSha256);
const script=`import importlib.util,sys,json,hashlib
spec=importlib.util.spec_from_file_location('p','scripts/aqua-direct-pair-publisher-source-scan-20261121.py')
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
raw=m.fetch_page(sys.argv[1])
p=m.CompactPublisherParser();p.feed(raw.decode('utf-8',errors='replace'))
matched=[s for s in p.paragraphs if all(token in s.casefold() for token in sys.argv[2:])]
if not matched:raise RuntimeError('publisher_original_relation_not_found')
para=min(matched,key=len)
print(json.dumps({'originalHtmlSha256':hashlib.sha256(raw).hexdigest(),
 'originalParagraphSha256':hashlib.sha256(para.encode('utf-8')).hexdigest(),
 'sourceContext':para[:1100]}))
`;
const anchorTokens=reviewSourceId==='aquariumcoop-guppy-care-pair'
 ?['neon tetras','keep them with']
 :['german blue rams','pair them with'];
const fetched=spawnSync('python3',['-c',script,doc.url,...anchorTokens],{
 encoding:'utf8',maxBuffer:100000,timeout:28000
});
if(fetched.status!==0 || !fetched.stdout.trim())
 throw Error('ORIGINAL_SOURCE_RECHECK_FAILED');
const source=JSON.parse(fetched.stdout) as {sourceContext:string,
 originalHtmlSha256:string,originalParagraphSha256:string};
// Publisher's HTML shell can change (site navigation, ads, dynamic assets)
// while its scientific paragraph remains byte-identical. Require the exact
// normalized original paragraph digest; record both full HTML digests.
// A changed scientific paragraph is STILL a hard HOLD, never auto-reparsed.
const htmlShellChanged=source.originalHtmlSha256!==target.originalHtmlSha256;
assert.equal(source.originalParagraphSha256,target.originalParagraphSha256,
 'source scientific paragraph changed since source scanner');
assert.ok(anchorTokens.every(token=>source.sourceContext.toLowerCase().includes(token)));
process.loadEnvFile('.env.local');
process.env.AQUA_G3_ANSWER_PROVIDER='modelscope';
process.env.AQUA_G3_DOCUMENT_FIRST_CANARY='1';
process.env.AQUA_G3_MODELSCOPE_REVIEWER_BOUNDED_CANARY='1';
const cfg=getAquaModelScopeConfig();
if(!cfg.apiKey){
 console.log('AQUA_PAIR_INDEPENDENT_REVIEW_HOLD',JSON.stringify({reason:'NO_LOCAL_MODELSCOPE_CREDENTIAL',
 model:'not-called',promotionAllowed:false}));
 process.exit(0);
}
const system=`AQUA_CATALOG_INDEPENDENT_FIELD_REVIEW AQUA_CATALOG_FIELD_REVIEW_BOUNDED
You are an independent aquarium-science source-relations reviewer. Your ONLY job
is to check publisher's exact wording against the requested two fish species.
You did NOT produce the candidate. Reject indirect inference, boilerplate,
unknown variants, unsafe all-life-stage statements, missing source support.
Only use supplied publisher original and pre-reviewed species facts; no web
guessing and NEVER authorize stocking. Respond valid JSON object, compact:
{"pairExact":boolean,"explicitPairRelation":boolean,"sourceSupport":"supported|partial|insufficient|contradicted",
 "sourceVerbatimSpan":"an exact 10-24 word substring of sourceContext",
 "relevantConditions":[string],"knownRiskOrCounterEvidence":[string],
 "lifeStagesVerified":boolean,"originalSpeciesIdentityVerified":boolean,
 "canInferSafeInEveryTank":false,"canPublishGreen":false,
 "scientificExplanation":"brief Chinese"}
`;
const user=JSON.stringify({pair:{left:target.subjectScientificName,right:target.targetScientificName},
 source:{publisher:doc.publisher,url:doc.url,originalHtmlSha256:doc.originalHtmlSha256,
 originalParagraphSha256:source.originalParagraphSha256,
 originalText:source.sourceContext},
 alreadyReviewedProfileConstraints:{
 left:reviewSourceId==='aquariumcoop-guppy-care-pair'
  ?'guppy: prefers higher pH/hardness; individual age unknown'
  :'cardinal tetra: require schooling group and age confirmation',
 right:reviewSourceId==='aquariumcoop-guppy-care-pair'
  ?'neon tetra: prefers softer/acidic water and school-size requirements'
  :'ram cichlid: prefers warmer water, may defend breeding territory',
 shared:'Publisher discusses community tankmates, not guaranteed lifetime safety'
 },task:'Does original source directly recommend this exact pair, under what limitations?'});
let metrics:any=null;
let reviewer:any=null,errorCode:null|string=null;
ledger.entries.push({caseId:target.pair.join('__'),sourceId:reviewSourceId,
 provider:'modelscope',requestDispatchedAt:new Date().toISOString(),
 status:'REQUEST_DISPATCH_STARTED',receiptPersisted:false,
 automaticallyRetryable:false,reviewedClaimAdmitted:false,
 greenPermitted:false,productionWrites:0});
// Durable preflight fence BEFORE any potentially paid model request.
writeFileSync(ledgerFile,JSON.stringify(ledger,null,2)+'\n');
try {
 const answer=await callAquaModelScope([{role:'system',content:system},{role:'user',content:user}],
  AbortSignal.timeout(57000),{allowTransportRetry:false,onMetrics:m=>metrics=m});
 reviewer=JSON.parse(answer);
 const requireBoolean=(key:string)=>typeof reviewer?.[key]==='boolean';
 const excerpt=reviewer?.sourceVerbatimSpan;
 const same=typeof excerpt==='string'
  &&excerpt.trim().split(/\s+/u).length<=24
  &&excerpt.trim().split(/\s+/u).length>=10
  &&source.sourceContext.includes(excerpt);
 if(!['supported','partial','insufficient','contradicted'].includes(reviewer?.sourceSupport)
  ||!requireBoolean('pairExact')||!requireBoolean('explicitPairRelation')
  ||!requireBoolean('lifeStagesVerified')||!requireBoolean('originalSpeciesIdentityVerified')
  ||reviewer?.canInferSafeInEveryTank!==false
  ||reviewer?.canPublishGreen!==false
  ||!Array.isArray(reviewer?.relevantConditions)
  ||!Array.isArray(reviewer?.knownRiskOrCounterEvidence)||!same){
   errorCode='REVIEWER_STRUCTURED_SOURCE_ENTAILMENT_FAILED';
   reviewer=null;
 }
}catch(error){
 const msg=error instanceof Error?error.message:'UNKNOWN';
 errorCode=msg.match(/^AQUA_[A-Z0-9_]+/u)?.[0] || 'REVIEWER_JSON_OR_TRANSPORT_FAILED';
}
const result={
 schemaVersion:1,caseId:target.pair.join('__'),sourceId:target.sourceId,
 inputSourceSha256:createHash('sha256').update(JSON.stringify({url:doc.url,originalHtmlSha256:doc.originalHtmlSha256})).digest('hex'),
 originalPublisherRechecked:true,originalHtmlSha256:source.originalHtmlSha256,
 discoveryHtmlSha256:target.originalHtmlSha256,
 htmlShellChanged,originalRelationParagraphUnchanged:true,
 originalParagraphSha256:source.originalParagraphSha256,
 reviewerProvider:'modelscope',reviewerModel:cfg.model,
 reviewerSeparateFromExtractor:true,reviewerCalled:true,
 reviewStatus:errorCode?'INVALID_OR_UNAVAILABLE':'SOURCE_RELATION_REVIEWED_ONLY',
 errorCode,reviewerReceipt:reviewer?{
  pairExact:reviewer.pairExact,explicitPairRelation:reviewer.explicitPairRelation,
  sourceSupport:reviewer.sourceSupport,
  sourceVerbatimSpan:reviewer.sourceVerbatimSpan,
  relevantConditions:reviewer.relevantConditions,
  knownRiskOrCounterEvidence:reviewer.knownRiskOrCounterEvidence,
  lifeStagesVerified:reviewer.lifeStagesVerified,
  originalSpeciesIdentityVerified:reviewer.originalSpeciesIdentityVerified,
  scientificExplanation:reviewer.scientificExplanation,
  canPublishGreen:false
 }:null,
 metrics:metrics?{httpStatus:metrics.httpStatus,durationMs:metrics.durationMs,
 promptTokens:metrics.promptTokens,completionTokens:metrics.completionTokens,
 finishReason:metrics.finishReason}:null,
 separateScienceAndLicenseReviewRemaining:true,
 currentTankAndBreedingContextStillMissing:true,
 primaryEnginePairRuleMutated:false,positivePairPromotions:0,promotionAllowed:false,
 productionWrites:0
};
writeFileSync(output,JSON.stringify(result,null,2)+'\n');
const last=ledger.entries.at(-1);
last.status=result.reviewStatus;
last.receiptPersisted=true;
last.receiptFile=output;
last.receiptSha256=createHash('sha256').update(readFileSync(output)).digest('hex');
last.completedAt=new Date().toISOString();
writeFileSync(ledgerFile,JSON.stringify(ledger,null,2)+'\n');
console.log('AQUA_DIRECT_PAIR_INDEPENDENT_REVIEW_CANARY',JSON.stringify({
 caseId:result.caseId,reviewStatus:result.reviewStatus,errorCode:result.errorCode,
 sourceClaimSupport:result.reviewerReceipt?.sourceSupport??null,
 reviewerActualRequest:result.reviewerCalled,
 reviewerModel:result.reviewerModel,
 conditionsCount:result.reviewerReceipt?.relevantConditions?.length||0,
 limitationCount:result.reviewerReceipt?.knownRiskOrCounterEvidence?.length||0,
 greenPermissions:result.positivePairPromotions,
 output,metrics:result.metrics
 }));
