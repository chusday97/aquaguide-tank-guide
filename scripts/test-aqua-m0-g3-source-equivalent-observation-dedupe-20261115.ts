import assert from 'node:assert/strict';
import {buildAquaG3DocumentCorpus,projectAquaG3DocumentResponse} from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments,runAquaDocumentFirstShadow} from './aqua-rag-m0-document-first-shadow';
const corpus=buildAquaG3DocumentCorpus();
const d=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots);
const sign=d.find(p=>p.documentId==='publisher-capture:vetofish-abnormal-buoyancy-signs');
const cause=d.find(p=>p.documentId==='publisher-capture:petmd-fish-swim-bladder-water');
assert.ok(sign&&cause);
const q='我家鱼常常身体倾斜，是什么原因？';
const result=await runAquaDocumentFirstShadow({
 question:q,historyUser:[],documents:corpus.documents,
 verifiedSnapshots:corpus.verifiedSnapshots,requireFourAxis:true,requireCausalDifferentiation:true,
 rank:async()=>[cause.id,sign.id],
 write:async()=>({claims:[
  {id:'causal',passageId:cause.id,kind:'cause',
   text:'水质不稳定时，鱼可能受到应激，并影响鱼鳔功能。'},
  {id:'sign-1',passageId:sign.id,kind:'observation',
   text:'鱼侧翻是浮力异常的一种可见迹象，可能伴随上浮、下沉或头朝下。'},
  {id:'sign-2',passageId:sign.id,kind:'observation',
   text:'侧翻是浮力异常的一种可见迹象，可能伴随上浮、下沉或头朝下。'}
 ],articlePlan:{leadClaimIds:['causal'],distinctionClaimIds:['sign-1','sign-2']},
 nextCheck:'观察这条鱼身体倾斜的次数'}),
 review:async({claims})=>claims.map(c=>({
  id:c.id,passageId:c.passageId,status:'supported',
  verifiedRelation:c.kind,questionRelevance:true,
  originalSpan:c.passageId===sign.id?sign.text:cause.text,
  supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
  reason:'accurate separate quote'}))
});
const rendered=projectAquaG3DocumentResponse(result)?.text??'';
assert.equal(result.claims.filter(c=>c.kind==='observation').length,1,
 'paraphrases about the SAME original fact are one observation, not extra evidence');
assert.equal(result.completeForQuestion,true);
assert.equal(rendered.match(/可能伴随上浮/g)?.length,1,
 'do not pad a meaningful first reply by restating same evidence');
console.log('AQUA_G3_SAME_PASSAGE_EQUIVALENT_OBSERVATIONS_NOT_DUPLICATED_PASS');
