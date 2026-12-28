/** Synthetic logic contract ONLY: independently verify an explicit
 * necessary condition and user-observed contradictory result. This does not
 * certify any aquarium biology, product device, or new Publisher source. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {assessAquaG3MultiEvidenceUpdate}
 from './aqua-rag-m0-cross-turn-evidence';
process.env.AQUA_G3_OUTCOME_RELATION_SECOND_REVIEW_CANARY='1';
process.env.AQUA_G3_MULTI_VISIBLE_OUTCOME_AUDIT_CANARY='1';
const original='The indicator turns blue only if the chamber is full, because the fluid reaches the mark.';
const cause={text:'指示标记变蓝以舱室装满为必要条件。',
 passageId:'synthetic-logic-only#0',documentId:'synthetic-logic-only',
 originalEnglish:original,url:'https://example.invalid/no-scientific-approval',
 publisher:'SYNTHETIC LOGIC CONTRACT',textSha256:createHash('sha256')
 .update(original).digest('hex'),scope:'related_general' as const};
const prior=[{text:'我之前看到指示灯变成了蓝色。',
 decision:'initial' as const,provenance:'user_only_not_publisher' as const}];
const current='补充：指示灯仍旧是蓝色，但我确认舱室现在没有装满。';
const first={index:0,status:'weakens',
 sourceCauseQuote:'only if the chamber is full',
 sourceEffectQuote:'The indicator turns blue',
 userConditionQuote:'舱室现在没有装满',
 userEffectQuote:'指示灯仍旧是蓝色',
 sourceEntailed:true,userExact:true,comparisonEntailed:true,
 newInformationComparedWithPrior:true,uncertaintyPreserved:true,
 noNewMechanism:true,noUnsafeAction:true,
 necessaryConditionContradicted:true,missingConditionQuote:'',
 outcomeObservations:[
  {userClause:'指示灯仍旧是蓝色',isObservedPhysicalResult:true,
   isNewComparedWithPrior:true,sourceMatched:true,
   sourceConditionQuote:'only if the chamber is full',
   sourceOutcomeQuote:'The indicator turns blue',
   sameObservableTarget:true,sameObservedProperty:true,
   sameChangeDirection:true,sourceExplicitlyLinksConditionOutcome:true},
  {userClause:'但我确认舱室现在没有装满',isObservedPhysicalResult:true,
   isNewComparedWithPrior:true,sourceMatched:false,sourceConditionQuote:'',
   sourceOutcomeQuote:'',sameObservableTarget:false,
   sameObservedProperty:false,sameChangeDirection:false,
   sourceExplicitlyLinksConditionOutcome:false}
 ]};
async function assay(variant:'valid'|'wrong_necessity'|'no_user_negation'){
 let calls=0;
 const result=await assessAquaG3MultiEvidenceUpdate({
  currentUser:current,causes:[cause],priorUserObservations:prior,
  generate:async messages=>{
   calls++;
   if(!messages[0].content.includes('AQUA_G3_OUTCOME_RELATION_INDEPENDENT_REVIEW'))
    return JSON.stringify({decisions:[first]});
   const x=JSON.parse(messages[1].content).candidates[0];
   return JSON.stringify({checks:[{index:0,pairId:x.pairId,
    sameObservableTarget:true,sameObservedProperty:true,
    directionAndTimeSupported:true,effectIsActuallyNew:true,
    sourceExplicitlyConnectsConditionAndEffect:true,
    uncertaintyPreserved:true,noNewCauseOrAction:true,
    necessaryConditionIsExplicit:true,sameNecessaryConditionTarget:true,
    userExplicitlyNegatedNecessary:true,
    necessarySourceQuote:variant==='wrong_necessity'
     ?'because the fluid reaches the mark':'only if the chamber is full',
    userNegatedConditionQuote:variant==='no_user_negation'
     ?'指示灯仍旧是蓝色':'舱室现在没有装满',
    outcomes:[{userClause:'指示灯仍旧是蓝色',
     isObservedPhysicalResult:true,isNewComparedWithPrior:true,
     relation:'weakens',sourceConditionQuote:'only if the chamber is full',
     sourceOutcomeQuote:'The indicator turns blue',
     sameObservableTarget:true,sameObservedProperty:true,
     directionAndTimeSupported:true,sourceConnectsConditionAndOutcome:true},
     {userClause:'但我确认舱室现在没有装满',
      isObservedPhysicalResult:true,isNewComparedWithPrior:true,
      relation:'unresolved',sourceConditionQuote:'',sourceOutcomeQuote:'',
      sameObservableTarget:false,sameObservedProperty:false,
      directionAndTimeSupported:false,sourceConnectsConditionAndOutcome:false}]
   }]});
  }
 });
 assert.equal(calls,2,'only the original first and second Reviewer calls');
 return result[0];
}
const yes=await assay('valid');
assert.equal(yes.status,'weakens','explicit source necessity and USER contradictory observation can be weakened');
assert.deepEqual(yes.outcomeCoverage?.map(x=>x.status),['weakens','unresolved']);
const noSource=await assay('wrong_necessity');
assert.equal(noSource.status,'unresolved','an unrelated original quote cannot prove necessity');
const noUser=await assay('no_user_negation');
assert.equal(noUser.status,'unresolved','a non-negated USER observation cannot prove a necessary condition false');
console.log('AQUA_G3_NECESSARY_CONDITION_WEAKENING_REQUIRES_BOTH_EXACT_ANCHORS_PASS');
