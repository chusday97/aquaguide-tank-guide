/** G3 P0: a single second Reviewer request must compare EACH newly reported
 * visible outcome against the exact SHA-verified Publisher source.
 * Model outputs are INJECTED to adversarially test the contract, not a
 * scientific certification. No additional model/retrieval call allowed. */
import assert from 'node:assert/strict';
import {buildAquaG3DocumentCorpus} from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments} from './aqua-rag-m0-document-first-shadow';
import {extractAquaG3ReportedResultClauses} from './aqua-g3-visible-outcome-coverage';
// User's request about what the results mean is NOT a physical observation.
const waterUser='补充：几个小时后细粉沉到缸底，同时水里颗粒少了，但仍有白雾。这些新结果分别支持什么？';
assert.deepEqual(extractAquaG3ReportedResultClauses(waterUser),[
 '几个小时后细粉沉到缸底','同时水里颗粒少了','但仍有白雾'
]);
import {assessAquaG3MultiEvidenceUpdate,renderAquaG3MultiEvidenceUpdate}
 from './aqua-rag-m0-cross-turn-evidence';
process.env.AQUA_G3_OUTCOME_RELATION_SECOND_REVIEW_CANARY='1';
process.env.AQUA_G3_MULTI_VISIBLE_OUTCOME_AUDIT_CANARY='1';
const d=buildAquaG3DocumentCorpus();
const originals=indexAquaOriginalDocuments(d.documents,d.verifiedSnapshots);
const src=originals.find(x=>x.documentId==='publisher-capture:seachem-dust-settle');
assert.ok(src);
const cause={text:'底砂或滤材粉尘可能让水浑浊，通常数小时内沉降。',
 passageId:src.id,documentId:src.documentId,originalEnglish:src.text,
 publisher:src.publisher,url:src.url,textSha256:src.textSha256,
 scope:'related_general' as const};
const prior=[{text:'鱼缸里底砂扬起细粉，有灰白色悬浮颗粒。',
 provenance:'user_only_not_publisher' as const,decision:'initial' as const}];
const current='补充：几个小时后粉尘慢慢落在缸底，水里的悬浮颗粒少了。';
const clauses=extractAquaG3ReportedResultClauses(current,prior.map(x=>x.text));
assert.deepEqual(clauses,['几个小时后粉尘慢慢落在缸底','水里的悬浮颗粒少了']);
const proposed={index:0,status:'supports',sourceCauseQuote:'',sourceEffectQuote:'',
 sourceCauseSpanId:0,sourceEffectSpanId:1,
 userConditionQuote:'底砂扬起细粉',userEffectQuote:clauses[0],
 sourceEntailed:true,userExact:true,comparisonEntailed:true,
 newInformationComparedWithPrior:true,uncertaintyPreserved:true,
 noNewMechanism:true,noUnsafeAction:true,necessaryConditionContradicted:false,
 missingConditionQuote:''};
const span=(source:string)=>src.text.includes(source);
const effect=src.text.split(', ')[1];assert.ok(effect&&span(effect));
const condition=src.text.split(', ')[0];assert.ok(condition&&span(condition));
function output(q:{pairId:string;reportedVisibleClauses:readonly string[]},variant:string){
 assert.deepEqual(q.reportedVisibleClauses,clauses);
 const row=(userClause:string,relation:'supports'|'unresolved',same:boolean)=>({
  userClause,isObservedPhysicalResult:true,isNewComparedWithPrior:true,
  relation,sourceConditionQuote:condition,sourceOutcomeQuote:effect,
  sameObservableTarget:same,sameObservedProperty:same,
  directionAndTimeSupported:same,sourceConnectsConditionAndOutcome:true
 });
 const outcomes=[row(clauses[0],'supports',true),row(clauses[1],'unresolved',false)];
 if(variant==='forge_second')outcomes[1]=row(clauses[1],'supports',true);
 if(variant==='skip_second')outcomes.pop();
 if(variant==='substitute_clause')outcomes[1]={...outcomes[1],userClause:'用户根本没报告的现象'};
 if(variant==='only_wrong_primary')outcomes[0]=row(clauses[0],'unresolved',false);
 if(variant==='second_only_unapproved')outcomes.splice(0,2,row(clauses[1],'supports',true));
 if(variant==='duplicate')outcomes[1]=outcomes[0];
 return {checks:[{index:0,pairId:q.pairId,
  sameObservableTarget:true,sameObservedProperty:true,
  directionAndTimeSupported:true,effectIsActuallyNew:true,
  sourceExplicitlyConnectsConditionAndEffect:true,
  uncertaintyPreserved:true,noNewCauseOrAction:true,outcomes}]};
}
async function run(variant:string){
 let calls=0;
 const result=await assessAquaG3MultiEvidenceUpdate({
  currentUser:current,priorUserObservations:prior,causes:[cause],
  generate:async messages=>{
   calls++;
   if(!messages[0].content.includes('AQUA_G3_OUTCOME_RELATION_INDEPENDENT_REVIEW')){
    const payload=JSON.parse(messages[1].content);
    assert.deepEqual(payload.userVisibleClauses,clauses);
    const outcomeObservations=clauses.map((userClause,index)=>({
     userClause,isObservedPhysicalResult:true,isNewComparedWithPrior:true,
     sourceMatched:index===0,sourceConditionQuote:condition,
     sourceOutcomeQuote:effect,sameObservableTarget:index===0,
     sameObservedProperty:index===0,sameChangeDirection:index===0,
     sourceExplicitlyLinksConditionOutcome:index===0
    }));
    const sourceBound=variant==='first_span_ids'||variant==='first_forged_text'
     ?outcomeObservations.map((entry,index)=>index===0?{
       ...entry,sourceConditionQuote:variant==='first_forged_text'
        ?'faked original never said this':'',sourceOutcomeQuote:'',
       sourceConditionSpanId:0,sourceOutcomeSpanId:1}:entry)
     :outcomeObservations;
    return JSON.stringify({decisions:[{
     ...proposed,
     ...(variant==='first_unresolved'?{status:'unresolved'}:{}),
     ...(variant==='first_incomplete'?{}:{outcomeObservations:sourceBound})
    }]});
   }
   const request=JSON.parse(messages[1].content);
   return JSON.stringify(output(request.candidates[0],variant));
  }
 });
 assert.equal(calls,
  variant==='first_unresolved'||variant==='first_incomplete'
   ||variant==='first_forged_text'?1:2,
  'no third retrieval, Writer or model call');
 return result[0];
}
const partial=await run('partial');
assert.equal(partial.status,'supports','one genuinely matched observable is limited support');
assert.deepEqual(partial.outcomeCoverage?.map(r=>r.status),['supports','unresolved']);
const shown=renderAquaG3MultiEvidenceUpdate([partial]).text;
assert.match(shown,/仅部分新观察更符合此来源/u);
assert.match(shown,/「水里的悬浮颗粒少了」：原文未证明/u);
assert.doesNotMatch(shown,/已确诊|继续观察|更换设备|进行换水/u);
const noMatch=await run('only_wrong_primary');
assert.equal(noMatch.status,'unresolved',
 'cannot substitute different supported USER outcome for first Reviewer target');
const missingSecond=await run('skip_second');
assert.equal(missingSecond.status,'supports',
 'a double-reviewed FIRST result survives an omitted second result only as partial');
assert.deepEqual(missingSecond.outcomeCoverage?.map(r=>r.status),
 ['supports','unresolved']);
assert.match(renderAquaG3MultiEvidenceUpdate([missingSecond]).text,
 /仅部分新观察更符合此来源/u);
for(const variant of ['substitute_clause','duplicate','second_only_unapproved']){
 const negative=await run(variant);
 assert.equal(negative.status,'unresolved',variant);
 assert.ok(!negative.comparisonProof,variant);
}const firstUnresolved=await run('first_unresolved');
assert.equal(firstUnresolved.status,'unresolved');
assert.deepEqual(firstUnresolved.outcomeCoverage?.map(x=>x.status),
 ['unresolved','unresolved'],
 'one existing independent call still lists both unproven results');
assert.match(renderAquaG3MultiEvidenceUpdate([firstUnresolved]).text,
 /「水里的悬浮颗粒少了」：原文未证明/u);
const firstIncomplete=await run('first_incomplete');
assert.equal(firstIncomplete.status,'unresolved',
 'missing a user-visible outcome in Reviewer-1 cannot trigger false support');
assert.ok(!firstIncomplete.comparisonProof);
const withExactSpans=await run('first_span_ids');
assert.equal(withExactSpans.status,'supports',
 'server-derived exact SHA passage indices should preserve valid outcome proof');
const forgedFirst=await run('first_forged_text');
assert.equal(forgedFirst.status,'unresolved',
 'an invented literal phrase must not be repaired with an otherwise real span index');
assert.ok(!forgedFirst.comparisonProof);
const attemptedSecond=await run('forge_second');
assert.equal(attemptedSecond.outcomeCoverage?.length,2);
assert.equal(attemptedSecond.status,'supports');
console.log('AQUA_G3_TWO_VISIBLE_OUTCOMES_IN_ONE_INDEPENDENT_REVIEW_NO_EXTRA_CALLS_PASS',
 JSON.stringify({cases:6,partial:partial.outcomeCoverage,sourceSha:src.textSha256}));
