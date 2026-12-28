/** Two-sided USER review forces the full existing per-source, per-observable
 * Reviewer contract even with unrelated global review flags off.
 * Injected negative model outputs: NEVER a scientific acceptance test. */
import assert from 'node:assert/strict';
import {buildAquaG3DocumentCorpus} from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments} from './aqua-rag-m0-document-first-shadow';
import {assessAquaG3MultiEvidenceUpdate} from './aqua-rag-m0-cross-turn-evidence';
import {extractAquaG3ReportedResultClauses} from './aqua-g3-visible-outcome-coverage';
const original=buildAquaG3DocumentCorpus();
const indexed=indexAquaOriginalDocuments(original.documents,original.verifiedSnapshots);
const make=(id:string,text:string)=>{
 const p=indexed.find(v=>v.documentId===id);assert.ok(p);
 return{text,passageId:p.id,documentId:p.documentId,originalEnglish:p.text,
  textSha256:p.textSha256,publisher:p.publisher,url:p.url,scope:'related_general' as const};
};
const causes=[
 make('publisher-capture:aqueon-old','乳白灰白水可能与异养细菌过度繁殖有关。'),
 make('publisher-capture:seachem-dust-settle','底砂或滤材的粉尘会造成浑浊，通常数小时后沉降。')
];
const current='补充：三小时后杯上层变清，杯底有沉积，但大缸仍有雾。新观察分别支持哪些解释？';
const observations=extractAquaG3ReportedResultClauses(current);
assert.deepEqual(observations,['三小时后杯上层变清','杯底有沉积','但大缸仍有雾']);
const flags=['AQUA_G3_OUTCOME_RELATION_SECOND_REVIEW_CANARY',
 'AQUA_G3_MULTI_VISIBLE_OUTCOME_AUDIT_CANARY',
 'AQUA_G3_SOURCE_ISOLATED_REVIEW_CANARY'] as const;
const saved=flags.map(k=>process.env[k]);
let calls=0;
const received=[],failures=[];
try{
 for(const k of flags)delete process.env[k];
 const result=await assessAquaG3MultiEvidenceUpdate({
  causes,currentUser:current,requireExactVisibleOutcomeReview:true,
  priorUserObservations:[{text:'底砂粉尘和细菌性浑浊如何区分？',decision:'initial',provenance:'user_only_not_publisher'}],
  onReviewerFailure:r=>failures.push(r),onDispositionAudit:r=>received.push(r),
  generate:async messages=>{
   calls++;
   assert.match(messages[0].content,/MULTISOURCE_INDEPENDENT_FOLLOWUP_REVIEW/);
   const payload=JSON.parse(messages[1].content);
   assert.equal(payload.originalReviewedSources.length,1,'isolate each approved source');
   assert.deepEqual(payload.userVisibleClauses,observations,'force all observable clauses');
   return JSON.stringify({decisions:[{
    index:0,status:'unresolved',sourceCauseQuote:'',sourceEffectQuote:'',
    userConditionQuote:'',userEffectQuote:'',
    sourceEntailed:false,userExact:false,comparisonEntailed:false,
    newInformationComparedWithPrior:true,uncertaintyPreserved:true,
    noNewMechanism:true,noUnsafeAction:true,necessaryConditionContradicted:false,
    missingConditionQuote:'',reason:'source effect not verified',
    outcomeObservations:observations.map(userClause=>({
     userClause,isObservedPhysicalResult:true,isNewComparedWithPrior:true,
     sourceMatched:false,sourceConditionQuote:'',sourceOutcomeQuote:'',
     sameObservableTarget:false,sameObservedProperty:false,
     sameChangeDirection:false,sourceExplicitlyLinksConditionOutcome:false
    }))
   }]});
  }
 });
 assert.equal(calls,2);
 assert.equal(received.length,2);
 assert.deepEqual(failures,[]);
 assert.ok(result.every(r=>r.status==='unresolved'&&!r.comparisonProof));
 assert.ok(received.every(r=>r.expectedOutcomeRows===3&&r.receivedOutcomeRows===3));
 console.log('AQUA_G3_TWO_SIDE_AUTO_EXACT_REVIEW_NO_GLOBAL_FLAGS_PASS',
 JSON.stringify({independentModelCallsInjected:calls,independentSourceRows:received.length,
 expectedPhysicalOutcomes:3,allUnresolved:true,autoScienceGranted:false,autoActionGranted:false}));
}finally{flags.forEach((k,i)=>{if(saved[i]===undefined)delete process.env[k];else process.env[k]=saved[i]})}
