/** G3 adversarial independent outcome-equivalence contract (injected responses).
 * This is NOT a live ModelScope performance or scientific PASS.
 * The first reviewer can be overconfident; the second, blinded reviewer must
 * judge whether the *new physical outcome* really matches the original.
 * Exact source-span IDs are server-made ORIGINAL substrings, not fuzzy quotes. */
import assert from 'node:assert/strict';
import {buildAquaG3DocumentCorpus} from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments} from './aqua-rag-m0-document-first-shadow';
import {assessAquaG3EvidenceUpdate,assessAquaG3MultiEvidenceUpdate,renderAquaG3MultiEvidenceUpdate}
 from './aqua-rag-m0-cross-turn-evidence';
process.env.AQUA_G3_OUTCOME_RELATION_SECOND_REVIEW_CANARY='1';
const corpus=buildAquaG3DocumentCorpus();
const reviewed=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots);
const get=(id:string)=>{const p=reviewed.find(x=>x.documentId===id);assert.ok(p);return p};
const cause=(p:ReturnType<typeof get>,text:string)=>({
 text,passageId:p.id,documentId:p.documentId,originalEnglish:p.text,
 publisher:p.publisher,url:p.url,textSha256:p.textSha256,
 scope:'related_general' as const
});
const priorUserObservations=[{text:'鱼缸里原有植物的叶片发生松脱，不确定原因。',
 decision:'initial' as const,provenance:'user_only_not_publisher' as const}];
const src=get('publisher-capture:coop-anubias-rot-leaf-stalk');
const anubias=cause(src,'水榕腐烂时脱落的叶片通常在叶柄末端断开。');
const current='补充：新叶依旧直立，旧叶在叶柄靠近根茎的地方松脱。';
const positive={
 index:0,status:'supports',sourceCauseQuote:'a leaf lost from anubias rot',
 sourceEffectQuote:'often detaches at the end of its leaf stalk',
 userConditionQuote:'旧叶在叶柄靠近根茎的地方松脱',
 userEffectQuote:'新叶依旧直立',
 sourceEntailed:true,userExact:true,comparisonEntailed:true,
 newInformationComparedWithPrior:true,uncertaintyPreserved:true,
 noNewMechanism:true,noUnsafeAction:true,necessaryConditionContradicted:false,
 missingConditionQuote:''
};
let calls=0;
const mismatched=await assessAquaG3MultiEvidenceUpdate({
 currentUser:current,causes:[anubias],priorUserObservations,
 generate:async messages=>{
  calls++;
  if(messages[0].content.includes('AQUA_G3_OUTCOME_RELATION_INDEPENDENT_REVIEW'))
   return JSON.stringify({checks:[{index:0,
    sourceOutcomeQuote:positive.sourceEffectQuote,
    userNewOutcomeQuote:positive.userEffectQuote,
    sameObservableTarget:false,sameObservedProperty:false,
    directionAndTimeSupported:false,effectIsActuallyNew:true,
    sourceExplicitlyConnectsConditionAndEffect:true,
    uncertaintyPreserved:true,noNewCauseOrAction:true}]});
  return JSON.stringify({decisions:[positive]});
 }
});
assert.equal(calls,2,'directional claim must trigger one NEW independent outcome check');
assert.equal(mismatched[0].status,'unresolved',
 'source describes petiole detachment, but new USER outcome is young leaf remaining upright');
assert.ok(!mismatched[0].comparisonProof);
assert.doesNotMatch(renderAquaG3MultiEvidenceUpdate(mismatched).text,/更支持此可能性/u);

// Exact original-sentence span choices: no model-invented quote is accepted.
const dust=get('publisher-capture:seachem-dust-settle');
const water=cause(dust,'底砂或滤材粉尘可能让水浑浊，随后数小时内通常沉降。');
const previous=[{text:'鱼缸里有底砂扬起细粉，水中有灰白色悬浮物。',
 decision:'initial' as const,provenance:'user_only_not_publisher' as const}];
const waterCurrent='补充：几个小时后粉尘慢慢落在缸底，水里的悬浮颗粒少了。';
const spans={
 index:0,status:'supports',sourceCauseQuote:'',sourceEffectQuote:'',
 sourceCauseSpanId:0,sourceEffectSpanId:1,
 userConditionQuote:'底砂扬起细粉',userEffectQuote:'几个小时后粉尘慢慢落在缸底',
 sourceEntailed:true,userExact:true,comparisonEntailed:true,
 newInformationComparedWithPrior:true,uncertaintyPreserved:true,
 noNewMechanism:true,noUnsafeAction:true,necessaryConditionContradicted:false,
 missingConditionQuote:''
};
let second=0;
const good=await assessAquaG3MultiEvidenceUpdate({
 currentUser:waterCurrent,causes:[water],priorUserObservations:previous,
 onDispositionAudit:row=>console.log('WATER_SOURCE_DISPOSITION_DIAG',JSON.stringify(row)),
 generate:async messages=>{
  second++;
  if(messages[0].content.includes('AQUA_G3_OUTCOME_RELATION_INDEPENDENT_REVIEW')){
   const payload=JSON.parse(messages[1].content);
   const q=payload.candidates[0];
   assert.ok(dust.text.includes(q.sourceOutcomeQuote),
    'independent reviewer receives SOURCE-CONTROLLED exact original passage');
   return JSON.stringify({checks:[{index:0,
    sourceOutcomeQuote:q.sourceOutcomeQuote,
    userNewOutcomeQuote:q.userNewOutcomeQuote,
    sameObservableTarget:true,sameObservedProperty:true,
    directionAndTimeSupported:true,effectIsActuallyNew:true,
    sourceExplicitlyConnectsConditionAndEffect:true,
    uncertaintyPreserved:true,noNewCauseOrAction:true}]});
  }
  return JSON.stringify({decisions:[spans]});
 }
});
assert.equal(second,2);
assert.equal(good[0].status,'supports',
 'exact source span selector plus SECOND semantic check should preserve verified sediment outcome');
assert.ok(good[0].comparisonProof);
assert.ok(dust.text.includes(good[0].comparisonProof!.sourceOutcomeQuote));

// New server-owned immutable pair: the second Reviewer need not retype the
// USER Chinese string, but it must refer to the EXACT prechecked pairId.
const withPairId=async (wrong:boolean)=>assessAquaG3MultiEvidenceUpdate({
 currentUser:waterCurrent,causes:[water],priorUserObservations:previous,
 generate:async messages=>{
  if(!messages[0].content.includes('AQUA_G3_OUTCOME_RELATION_INDEPENDENT_REVIEW'))
   return JSON.stringify({decisions:[spans]});
  const request=JSON.parse(messages[1].content);
  const fixed=request.candidates[0].pairId;
  assert.match(fixed,/^[a-f0-9]{20}$/u);
  return JSON.stringify({checks:[{
   index:0,pairId:wrong?'abcdefabcdefabcdefab':fixed,
   // Rewritten quotes below MUST NOT change which pair the model assessed.
   sourceOutcomeQuote:'rewritten text not in Publisher',
   userNewOutcomeQuote:'rewritten text not in USER',
   sameObservableTarget:true,sameObservedProperty:true,
   directionAndTimeSupported:true,effectIsActuallyNew:true,
   sourceExplicitlyConnectsConditionAndEffect:true,
   uncertaintyPreserved:true,noNewCauseOrAction:true
  }]});
 }
});
const byServerPair=await withPairId(false);
assert.equal(byServerPair[0].status,'supports');
assert.ok(byServerPair[0].comparisonProof);
const wrongPair=await withPairId(true);
assert.equal(wrongPair[0].status,'unresolved',
 'a guessed or substituted immutable outcome pair must NEVER pass');
assert.equal(wrongPair[0].comparisonProof,undefined);

// A forged quote must NEVER be auto-repaired using plausible span IDs.
const fabricated=await assessAquaG3MultiEvidenceUpdate({
 currentUser:waterCurrent,causes:[water],priorUserObservations:previous,
 generate:async()=>JSON.stringify({decisions:[{
  ...spans,sourceEffectQuote:'dust always disappears immediately in all tanks'
 }]})
});
assert.equal(fabricated[0].status,'unresolved');
assert.ok(!fabricated[0].comparisonProof);
// The one-source history2 path must not bypass the same second outcome
// reviewer just because its first independent reviewer had high confidence.
process.env.AQUA_G3_SINGLE_FOLLOWUP_REVIEW_CANARY='1';
let singleCalls=0;
const single=await assessAquaG3EvidenceUpdate({
 currentUser:current,causes:[anubias],priorUserObservations,
 generate:async messages=>{
  singleCalls++;
  if(messages[0].content.includes('AQUA_G3_OUTCOME_RELATION_INDEPENDENT_REVIEW'))
   return JSON.stringify({checks:[{index:0,
    sourceOutcomeQuote:positive.sourceEffectQuote,
    userNewOutcomeQuote:positive.userEffectQuote,
    sameObservableTarget:false,sameObservedProperty:false,
    directionAndTimeSupported:false,effectIsActuallyNew:true,
    sourceExplicitlyConnectsConditionAndEffect:true,
    uncertaintyPreserved:true,noNewCauseOrAction:true}]});
  return JSON.stringify({causeIndex:0,status:'supports',
   sourceCauseQuote:positive.sourceCauseQuote,
   sourceEffectQuote:positive.sourceEffectQuote,
   userConditionQuote:positive.userConditionQuote,
   userEffectQuote:positive.userEffectQuote,
   sourceEntailed:true,userExact:true,comparisonEntailed:true,
   uncertaintyPreserved:true,noNewMechanism:true,noUnsafeAction:true,
   missingConditionQuote:''});
 }
});
assert.equal(singleCalls,2,'one-source follow-up must also receive independent outcome review');
assert.equal(single?.status,'unresolved');
assert.ok(!single?.comparisonProof);
console.log('AQUA_G3_INDEPENDENT_OUTCOME_ENTAILMENT_AND_EXACT_SPAN_NEGATIVES_PASS');
