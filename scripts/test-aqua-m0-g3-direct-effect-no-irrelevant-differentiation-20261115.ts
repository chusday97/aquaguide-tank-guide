import assert from 'node:assert/strict';
import {buildAquaG3DocumentCorpus} from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments,runAquaDocumentFirstShadow,verifyAquaSpecificEffectProof}
 from './aqua-rag-m0-document-first-shadow';
const corpus=buildAquaG3DocumentCorpus();
const refs=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots);
const direct=refs.find(p=>p.documentId==='original-atom:public:aquariumcoop:filter-efficiency-debris');
const broad=refs.find(p=>p.documentId==='publisher-capture:merck-water-quality-essential');
assert.ok(direct&&broad);
const question='过滤器积攒了杂质，过滤效率明显下降，可能是什么原因？';
const run=async(source:typeof direct,relation:'direct'|'specific_function'|'generic_background')=>{
 const evidence=source!;
 return runAquaDocumentFirstShadow({
  question,historyUser:[],documents:corpus.documents,verifiedSnapshots:corpus.verifiedSnapshots,
  requireFourAxis:true,requireTaskEffectProof:true,requireCausalDifferentiation:true,
  rank:async()=>[evidence.id],
  write:async()=>({claims:[{id:'one',kind:'cause',passageId:evidence.id,
   text:evidence.id===direct.id
     ?'如果过滤器内的杂质持续积累，过滤效率就可能下降。'
     :'水质较差可能导致环境相关疾病。'}],
   articlePlan:{leadClaimIds:['one'],distinctionClaimIds:[]},
   nextCheck:'观察过滤水流是否比前几天明显变弱'}),
  review:async({claims})=>claims.map(c=>({
   id:c.id,passageId:c.passageId,status:'supported' as const,
   verifiedRelation:'cause' as const,questionRelevance:true,
   originalSpan:evidence.text,
   supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
   taskEffectProof:{relation,questionFocusQuote:'过滤效率明显下降',
    originalEffectQuote:evidence.id===direct.id
     ?'no longer work as efficiently':'environmentally induced diseases'},
   reason:'Source cause independently checked; task effect relation separately evaluated'
  }))
 });
};
const supported=await run(direct,'direct');
console.log('DIRECT_EFFECT_DIAG',JSON.stringify({complete:supported.completeForQuestion,status:supported.status,claims:supported.claims,specific:supported.specificCauseIds,rejected:supported.rejected,check:supported.readOnlyCheck}));
assert.equal(supported.completeForQuestion,true,
 'direct source proves exactly the reported effect; do not force a second irrelevant citation');
assert.equal(supported.specificCauseIds?.length,1);
const nonDirect=await run(direct,'specific_function');
assert.equal(nonDirect.completeForQuestion,false,
 'only a related function, not a direct effect, still needs distinguishing evidence');
const unrelated=await run(broad,'generic_background');
assert.equal(unrelated.completeForQuestion,false,
 'source-supported broad environmental disease must not close an equipment-effect question');
// Adversarial: reviewer says DIRECT while its genuine Merck quote discusses
// environmental disease rather than user-reported filter efficiency.
const fakeDirect={
 id:'a',passageId:broad.id,status:'supported' as const,
 verifiedRelation:'cause' as const,originalSpan:broad.text,
 supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
 questionRelevance:true,reason:'mislabeled direct-effect review',
 taskEffectProof:{relation:'direct' as const,
  questionFocusQuote:'过滤效率明显下降',
  originalEffectQuote:'environmentally induced diseases'}
};
assert.equal(verifyAquaSpecificEffectProof(fakeDirect,broad,question,[],
 '水质差可能导致环境相关疾病。'),false,
 'independent reviewer direct self-label and authentic original quote do not suffice if Chinese cause never addresses user effect');
console.log('AQUA_G3_FALSE_DIRECT_REVIEW_BACKGROUND_EFFECT_NOT_ADMITTED_PASS');
console.log('AQUA_G3_DIRECT_EFFECT_ONE_SOURCE_COMPLETE_FUNCTIONAL_INDIRECT_NOT_COMPLETE_PASS');
