/** Tests the independent atomic Reviewer SIDE fields on actual SHA-verified
 * publisher excerpts. Responses are injected for contract tests ONLY:
 * no claimed real-model scientific acceptance. */
import assert from 'node:assert/strict';
import {buildAquaG3DocumentCorpus} from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments}
 from './aqua-rag-m0-document-first-shadow';
import {reviewAquaG3RealWriterAtoms}
 from './aqua-g3-real-writer-single-atomic-review-20261117';
const before=process.env.AQUA_G3_ALTERNATIVE_SIDE_REVIEW_CANARY;
process.env.AQUA_G3_ALTERNATIVE_SIDE_REVIEW_CANARY='1';
try{
 const corpus=buildAquaG3DocumentCorpus();
 const original=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots)
  .find(p=>p.documentId==='publisher-capture:seachem-dust-settle');
 assert.ok(original);
 const question='鱼缸水里的底砂粉尘与细菌性乳白浑水怎么区分？';
 const claim={id:'c1',passageId:original.id,kind:'condition' as const,
  text:'底砂或滤材粉尘可能使水浑浊，通常几个小时后沉降。'};
 const assess=async(side:string,quote:string,approved:boolean)=>{
  let modelCalls=0;
  const output=await reviewAquaG3RealWriterAtoms({
   question,historyUser:[],claims:[claim],passages:[original],
   generate:async messages=>{
    modelCalls++;
    assert.equal(messages[0].role,'system');
    assert.match(messages[0].content,/SIDE_COVERAGE/u);
    const input=JSON.parse(messages[1].content);
    assert.equal(input.claims.length,1);
    assert.deepEqual(input.userAlternativeSides,
     ['鱼缸水里的底砂粉尘','细菌性乳白浑水']);
    return JSON.stringify({sourceClaims:[{
     claimId:'c1',passageId:original.id,sourceSupported:true,
     sourceKind:'condition',axes:{subject:true,condition:true,
      relation:true,conclusion:true},questionRelevant:true,
     originalQuote:original.text,reason:'injected source relevance',
     sourceEffect:{sourceSupportsQuestionEffectType:false,
      effectRelation:'generic_background',questionEffectQuote:'',
      originalEffectQuote:'',reason:'no personal outcome inferred'},
     alternativeCoverage:{userAlternativeQuote:side,
      originalConditionQuote:quote,sourceSupportsAlternative:approved}
    }]});
   }
  });
  assert.equal(modelCalls,1,'no extra independent call');
  assert.equal(output.length,1);
  assert.equal(output[0].status,'supported');
  return output[0];
 };
 const good=await assess('鱼缸水里的底砂粉尘','Dust from substrate or filter media',true);
 assert.equal(good.alternativeCoverage?.sourceSupportsAlternative,true);
 assert.equal(good.alternativeCoverage?.userAlternativeQuote,'鱼缸水里的底砂粉尘');
 for(const [side,quote,approved] of [
  ['细菌性乳白浑水','Dust from substrate or filter media',false],
  ['细菌性乳白浑水','FAKE QUOTE DOES NOT EXIST',true],
  ['自行编造的病因','Dust from substrate or filter media',true],
  ['鱼缸水里的底砂粉尘','Dust from substrate or filter media',false]
 ] as const){
  const denied=await assess(side,quote,approved);
  assert.equal(denied.alternativeCoverage,undefined,
   'invalid exact source/USER side may never pass Reviewer task check');
 }
 console.log('AQUA_G3_INDEPENDENT_ATOMIC_SIDE_LITERAL_POSITIVE_NEGATIVE_PASS');
}finally{
 if(before===undefined)delete process.env.AQUA_G3_ALTERNATIVE_SIDE_REVIEW_CANARY;
 else process.env.AQUA_G3_ALTERNATIVE_SIDE_REVIEW_CANARY=before;
}
