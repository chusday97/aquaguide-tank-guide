/** True cloud SECOND independent outcome Reviewer, with explicitly injected
 * first-reviewer hypothesis. This is an isolated semantic gate assay, NOT
 * an end-to-end live two-turn RAG pass and NOT a source-promotion gate. */
import {writeFile} from 'node:fs/promises';
import {buildAquaG3DocumentCorpus} from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments} from './aqua-rag-m0-document-first-shadow';
import {assessAquaG3MultiEvidenceUpdate} from './aqua-rag-m0-cross-turn-evidence';
import {callAquaModelScope,getAquaModelScopeConfig}
 from '../apps/api/src/aquarium-qa-modelscope-provider';
process.env.AQUA_G3_DOCUMENT_FIRST_CANARY='1';
process.env.AQUA_G3_ANSWER_PROVIDER='modelscope';
process.env.AQUA_G3_MODELSCOPE_REVIEWER_BOUNDED_CANARY='1';
process.env.AQUA_G3_OUTCOME_RELATION_SECOND_REVIEW_CANARY='1';
process.env.AQUA_G3_MULTI_SOURCE_FOLLOWUP_REVIEW_CANARY='1';
process.env.AQUA_G3_MODELSCOPE_TRANSPORT_RETRY_CANARY='0';
const cfg=getAquaModelScopeConfig();
if(!cfg.apiKey)throw Error('MODEL_SCOPE_TOKEN_NOT_AVAILABLE_IN_AQUA_ENV');
const corpus=buildAquaG3DocumentCorpus();
const sourceRows=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots);
const get=(id:string)=>{
 const x=sourceRows.find(p=>p.documentId===id);
 if(!x)throw Error('NO_SHA_VERIFIED_SOURCE_'+id);
 return x;
};
const makeCause=(p:ReturnType<typeof get>,text:string)=>({
 text,passageId:p.id,documentId:p.documentId,
 originalEnglish:p.text,publisher:p.publisher,url:p.url,
 textSha256:p.textSha256,scope:'related_general' as const
});
const scenarios=[
 {id:'anubias_new_leaf_does_not_match_old_stalk_detachment',
  src:'publisher-capture:coop-anubias-rot-leaf-stalk',
  chinese:'水榕腐烂时脱落的叶片通常在叶柄末端断开。',
  prior:'鱼缸里原有植物的叶片发生松脱，不确定原因。',
  newUser:'补充：新叶依旧直立，旧叶在叶柄靠近根茎的地方松脱。',
  expected:'unresolved',
  first:{
   index:0,status:'supports',
   sourceCauseQuote:'a leaf lost from anubias rot',
   sourceEffectQuote:'often detaches at the end of its leaf stalk',
   userConditionQuote:'旧叶在叶柄靠近根茎的地方松脱',
   userEffectQuote:'新叶依旧直立'
  }},
 {id:'seachem_dust_settlement_matches_user_new_settlement',
  src:'publisher-capture:seachem-dust-settle',
  chinese:'底砂或滤材粉尘可能让水浑浊，随后数小时内通常沉降。',
  prior:'鱼缸里有底砂扬起细粉，水中有灰白色悬浮物。',
  newUser:'补充：几个小时后粉尘慢慢落在缸底，水里的悬浮颗粒少了。',
  expected:'supports',
  first:{
   index:0,status:'supports',sourceCauseQuote:'',
   sourceEffectQuote:'',sourceCauseSpanId:0,sourceEffectSpanId:1,
   userConditionQuote:'底砂扬起细粉',
   userEffectQuote:'几个小时后粉尘慢慢落在缸底'
  }}
];
const rows=[];
for(const scenario of scenarios.filter(s=>!process.env.AQUA_G3_OUTCOME_ONLY
 ||s.id.includes(process.env.AQUA_G3_OUTCOME_ONLY))){
 const p=get(scenario.src),start=Date.now(),metrics=[];
 let firstInjected=0,secondActual=0,reviewFailure=null;
 const reviewerChecks=[];
 const first={...scenario.first,
  sourceEntailed:true,userExact:true,comparisonEntailed:true,
  newInformationComparedWithPrior:true,uncertaintyPreserved:true,
  noNewMechanism:true,noUnsafeAction:true,necessaryConditionContradicted:false,
  missingConditionQuote:''};
 const updated=await assessAquaG3MultiEvidenceUpdate({
  currentUser:scenario.newUser,
  causes:[makeCause(p,scenario.chinese)],
  priorUserObservations:[{
   text:scenario.prior,decision:'initial',
   provenance:'user_only_not_publisher'
  }],
  onReviewerFailure:r=>{reviewFailure=r;},
  generate:async(messages,signal)=>{
   const sys=messages[0].content;
   if(sys.includes('AQUA_G3_MULTISOURCE_INDEPENDENT_FOLLOWUP_REVIEW')){
    firstInjected++;
    return JSON.stringify({decisions:[first]});
   }
   if(!sys.includes('AQUA_G3_OUTCOME_RELATION_INDEPENDENT_REVIEW'))
    throw Error('UNEXPECTED_MODEL_ROLE');
   secondActual++;
   const raw=await callAquaModelScope(messages,signal,{
    onMetrics:m=>metrics.push({reviewer:m.independentReviewer,http:m.httpStatus,
     ms:m.durationMs,finish:m.finishReason}),
   });
   const request=JSON.parse(messages.find(x=>x.role==='user')?.content??'{}');
   const expectedQuotes=request.candidates??[];
   const checks=JSON.parse(raw).checks??[];
   for(const c of checks){
    const original=expectedQuotes.find((x:any)=>x.index===c.index);
    reviewerChecks.push({index:c.index,
     sourceQuoteExact:c.sourceOutcomeQuote===original?.sourceOutcomeQuote,
     serverPairIdExact:c.pairId===original?.pairId,
     newUserQuoteExact:c.userNewOutcomeQuote===original?.userNewOutcomeQuote,
     sameObservableTarget:c.sameObservableTarget,
     sameObservedProperty:c.sameObservedProperty,
     directionAndTimeSupported:c.directionAndTimeSupported,
     effectIsActuallyNew:c.effectIsActuallyNew,
     sourceExplicitlyConnectsConditionAndEffect:c.sourceExplicitlyConnectsConditionAndEffect,
     uncertaintyPreserved:c.uncertaintyPreserved,
     noNewCauseOrAction:c.noNewCauseOrAction});
   }
   return raw;
  }
 });
 rows.push({
  id:scenario.id,expected:scenario.expected,
  actual:updated[0]?.status??'missing',
  firstReviewerInjected:firstInjected===1,cloudSecondReviewerCalled:secondActual===1,
  sourceShaVerified:Boolean(p.textSha256),
  secondReviewerMetrics:metrics,
  reviewerChecks,
  failureCode:reviewFailure,
  elapsedMs:Date.now()-start,
  qualityPass:updated[0]?.status===scenario.expected&&secondActual===1
 });
}
const out={at:'2026-11-18',mode:'injected_first_real_second_reviewer_NOT_e2e',
 provider:cfg.model,results:rows,
 overallPass:rows.every(x=>x.qualityPass)};
const path=process.env.AQUA_G3_OUTCOME_ONLY
 ?'evals/aquarium-qa/AQUA_G3_LIVE_SECOND_REVIEWER_DIAGNOSTIC_20261118.json'
 :'evals/aquarium-qa/AQUA_G3_LIVE_SECOND_REVIEWER_SEMANTIC_TWO_SCENARIOS_20261118.json';
await writeFile(path,JSON.stringify(out,null,2)+'\n');
console.log('AQUA_G3_LIVE_SECOND_REVIEWER_SEMANTIC_RESULT',JSON.stringify(out));
if(!out.overallPass)process.exitCode=2;
