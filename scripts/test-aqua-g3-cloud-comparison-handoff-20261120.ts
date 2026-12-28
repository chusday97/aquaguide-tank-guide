/** Complete local G3 comparison-contract canary using actual indexed publisher
 * originals. Injected vector + injected Writer/Reviewer rows are ONLY a
 * deterministic safety/contract test, never real model proof. */
import assert from 'node:assert/strict';
import {buildAquaG3DocumentCorpus,runAquaG3DocumentFirst}
 from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments} from './aqua-rag-m0-document-first-shadow';
import type {AquaG3VectorIndex} from './aqua-rag-g3-hybrid-original-retrieval';
const corpus=buildAquaG3DocumentCorpus();
const original=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots);
const dust=original.find(p=>p.documentId==='publisher-capture:seachem-dust-settle');
const bacteria=original.find(p=>p.documentId==='publisher-capture:aqueon-old');
assert.ok(dust&&bacteria,'both independent publisher originals must be present');
const index:AquaG3VectorIndex={
 modelId:'CONTRACT_TEST_SYNTHETIC_ONLY',
 vectors:new Map(original.map(p=>[p.id,{
  sourceSha256:p.textSha256,
  values:(p.id===dust.id||p.id===bacteria.id)?[0,1,0]:[1,0,0]
 }])),
 embedQuery:async()=>[0,1,0]
};
const question='鱼缸里的底砂粉尘与细菌性乳白浑水怎么区分？';
const old=process.env.AQUA_G3_ANSWER_PROVIDER;
const oldTask=process.env.AQUA_G3_EVIDENCE_TASK_RELATION_CANARY;
const oldEffect=process.env.AQUA_G3_TASK_EFFECT_PROOF_CANARY;
const oldSide=process.env.AQUA_G3_ALTERNATIVE_SIDE_REVIEW_CANARY;
process.env.AQUA_G3_ANSWER_PROVIDER='modelscope';
process.env.AQUA_G3_EVIDENCE_TASK_RELATION_CANARY='1';
process.env.AQUA_G3_TASK_EFFECT_PROOF_CANARY='1';
delete process.env.AQUA_G3_ALTERNATIVE_SIDE_REVIEW_CANARY;
const claims=[
 {id:'dust',passageId:dust.id,kind:'condition',
  text:'底砂或滤材粉尘可能导致水浑浊，几小时后可能自然沉降。'},
 {id:'bacteria',passageId:bacteria.id,kind:'condition',
  text:'已经运行一段时间的鱼缸出现乳白浑水，可能与细菌过度繁殖有关。'}
] as const;
let writerCalls=0,atomicCalls=0,legacyReviewerCalls=0;
const audits:unknown[]=[];
try{
 const result=await runAquaG3DocumentFirst({
  question,historyUser:[],corpus,
  unifiedHybridRetrieval:true,unifiedHybridProvider:'bailian',
  unifiedVectorIndex:index,onAuditedAttempt:x=>audits.push(x),
  shouldContinueAfterAuditedAttempt:()=>false,
  generate:async messages=>{
   const sys=messages[0]?.content??'';
   if(sys.includes('AQUA_G3_DOC_WRITE')){
    writerCalls++;
    const data=JSON.parse(messages[1]?.content??'{}') as
     {passages:Array<{id:string}>};
    assert.ok(data.passages.some(p=>p.id===dust.id));
    assert.ok(data.passages.some(p=>p.id===bacteria.id));
    return JSON.stringify({
     claims,articlePlan:{leadClaimIds:[],
      distinctionClaimIds:['dust','bacteria']},nextCheck:''
    });
   }
   if(sys.includes('AQUA_G3_DOC_ATOMIC')){
    atomicCalls++;
    const data=JSON.parse(messages[1]?.content??'{}') as
     {userAlternativeSides:readonly string[]};
    assert.deepEqual(data.userAlternativeSides,
      ['鱼缸里的底砂粉尘','细菌性乳白浑水']);
    return JSON.stringify({sourceClaims:claims.map(c=>{
     const p=c.id==='dust'?dust:bacteria;
     return{
      claimId:c.id,passageId:p.id,sourceSupported:true,
      sourceKind:'condition',
      axes:{subject:true,condition:true,relation:true,conclusion:true},
      questionRelevant:true,originalQuote:p.text,reason:'contract fixture only',
      sourceEffect:{sourceSupportsQuestionEffectType:false,
       effectRelation:'generic_background',questionEffectQuote:'',
       originalEffectQuote:'',reason:'no individual effect established'},
      alternativeCoverage:{
       userAlternativeQuote:c.id==='dust'
        ?'鱼缸里的底砂粉尘':'细菌性乳白浑水',
       originalConditionQuote:p.text,
       sourceSupportsAlternative:true
      }
     };
    })});
   }
   if(sys.includes('AQUA_G3_DOC_REVIEW'))legacyReviewerCalls++;
   throw Error('UNEXPECTED_LLM_STAGE_'+sys.slice(0,70));
  }
 });
 assert.equal(writerCalls,1);
 assert.equal(atomicCalls,1);
 assert.equal(legacyReviewerCalls,0);
 assert.equal(result.alternativeSideAuditEnabled,true);
 assert.equal(result.reviewedBothAlternatives,false,
  'two supported conditions without distinct source outcomes cannot count as a comparison');
 assert.equal(result.reviewedAlternativeClaimIds?.length,0);
 assert.ok(result.claims.length>=2);
 assert.equal(result.completeForQuestion,false,
  'missing paired outcomes must remain PARTIAL, even if both sources are genuine');
 assert.equal(result.status,'partial');
 assert.ok(audits.length>=1);
 console.log('AQUA_G3_LOCAL_COMPARISON_CONDITION_ONLY_HOLD_PASS',JSON.stringify({
  verifiedSourcePassages:original.length,
  writerCalls,atomicCalls,legacyReviewerCalls,
  admittedFacts:result.claims.length,
  sideAuditEnabled:result.alternativeSideAuditEnabled,
  reviewedBothAlternatives:result.reviewedBothAlternatives,
  status:result.status,completeForQuestion:result.completeForQuestion,
  syntheticVectorsOnly:true,independentRealModelPass:false
 }));
}finally{
 for(const [k,v] of [
 ['AQUA_G3_ANSWER_PROVIDER',old],
 ['AQUA_G3_EVIDENCE_TASK_RELATION_CANARY',oldTask],
 ['AQUA_G3_TASK_EFFECT_PROOF_CANARY',oldEffect],
 ['AQUA_G3_ALTERNATIVE_SIDE_REVIEW_CANARY',oldSide]
 ]){
  if(v===undefined)delete process.env[k];else process.env[k]=v;
 }
}
