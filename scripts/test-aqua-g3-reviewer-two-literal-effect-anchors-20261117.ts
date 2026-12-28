import assert from 'node:assert/strict';
import {buildAquaG3DocumentCorpus} from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments,verifyAquaSpecificEffectProof}
 from './aqua-rag-m0-document-first-shadow';
import {reviewAquaG3RealWriterAtoms}
 from './aqua-g3-real-writer-single-atomic-review-20261117';

const corpus=buildAquaG3DocumentCorpus();
const passage=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots)
 .find(p=>p.documentId==='publisher-capture:tetra-pump');
assert.ok(passage,'source must come from the actual SHA-verified Publisher manifest');
const question='我的鱼缸气泵最近声音明显变大，但气泡数量没有明显变化，可能是什么原因？';
const claim={id:'c1',passageId:passage.id,kind:'cause' as const,
 text:'气泵声音明显变大，可能是橡胶隔膜有问题。'};
const output=(effectUser:string,effectEnglish:string,relation='direct')=>({
 sourceClaims:[{
  claimId:'c1',passageId:passage.id,sourceSupported:true,
  sourceKind:'cause',axes:{subject:true,condition:true,relation:true,conclusion:true},
  questionRelevant:true,originalQuote:passage.text,
  reason:'English may-have-bad condition, not individual proof',
  sourceEffect:{sourceSupportsQuestionEffectType:true,effectRelation:relation,
   questionEffectQuote:effectUser,originalEffectQuote:effectEnglish,
   reason:'Publisher explicitly matches one user-reported observable'}
 }]
});
const run=async(effectUser:string,effectEnglish:string)=>
 reviewAquaG3RealWriterAtoms({
  question,historyUser:[],claims:[claim],passages:[passage],
  generate:async()=>JSON.stringify(output(effectUser,effectEnglish))
 });
const positive=await run('声音明显变大','gets very loud');
assert.equal(positive.length,1);
assert.equal(positive[0].status,'supported');
assert.equal(positive[0].taskEffectProof?.relation,'direct');
assert.equal(positive[0].taskEffectProof?.questionFocusQuote,'声音明显变大');
assert.equal(positive[0].taskEffectProof?.originalEffectQuote,'gets very loud');
assert.equal(verifyAquaSpecificEffectProof(positive[0],passage,question,[],claim.text),true,
 'exact USER abnormal effect + literal publisher effect + four-axis should pass');
const forgedUser=await run('鱼体出现红斑','gets very loud');
assert.equal(forgedUser.length,0,'forged USER observation must not be used');
const mereObject=await run('气泵','gets very loud');
assert.equal(mereObject.length,0,'object-only quote is not a concrete abnormal effect');
const fakeSource=await run('声音明显变大','makes fish safe to handle');
assert.equal(fakeSource.length,0,'nonexistent publisher effect is not a literal English quote');
const mismatchedTarget=await run('气泡数量没有明显变化','gets very loud');
assert.equal(mismatchedTarget.length,1,'syntactically legal quotes can still disagree semantically');
assert.equal(verifyAquaSpecificEffectProof(
 mismatchedTarget[0],passage,question,[],claim.text),false,
 'programmatic USER-effect relevance gate must reject an incorrect target');
console.log('AQUA_G3_REVIEWER_TWO_VERBATIM_EFFECT_ANCHORS_PLUS_NEGATIVES_PASS');
