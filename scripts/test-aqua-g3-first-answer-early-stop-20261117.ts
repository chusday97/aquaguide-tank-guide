/** G3 P0: an independently reviewed, question-complete CAUSE must
 * not be thrown away because no extra two-outcome test was requested.
 * This uses real SHA-verified Publisher corpus and injected audit decisions
 * for control-flow ONLY; actual scientific acceptance needs live NLI.
 */
import assert from 'node:assert/strict';
import {buildAquaG3DocumentCorpus} from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments,runAquaDocumentFirstShadow}
 from './aqua-rag-m0-document-first-shadow';
const corpus=buildAquaG3DocumentCorpus();
const sources=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots);
const filter=sources.find(p=>p.documentId==='original-atom:public:aquariumcoop:filter-efficiency-debris');
const signs=sources.find(p=>p.documentId==='publisher-capture:vetofish-abnormal-buoyancy-signs');
assert.ok(filter&&signs);
const sourceClaim={
 id:'c1',passageId:filter.id,kind:'cause' as const,
 text:'如果过滤器里碎屑堆积没有清理，过滤效果可能下降。'
};
const question='鱼缸过滤器里碎屑越堆越多，过滤效果逐渐下降，可能什么原因？';
const decision=({id,passageId}:typeof sourceClaim)=>({
 id,passageId,status:'supported' as const,
 verifiedRelation:'cause' as const,
 originalSpan:filter.text,questionRelevance:true,
 supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
 taskEffectProof:{relation:'direct' as const,
  questionFocusQuote:'过滤效果逐渐下降',
  originalEffectQuote:'no longer work as efficiently'},
 reason:'independent verified Publisher causal sentence'
});
let ranks=0,writes=0,reviews=0;
const run=(q:string,extra:boolean)=>runAquaDocumentFirstShadow({
 question:q,historyUser:[],documents:corpus.documents,
 verifiedSnapshots:corpus.verifiedSnapshots,
 requireFourAxis:true,requireTaskEffectProof:true,
 requireEvidenceTaskRelation:true,requireCausalDifferentiation:true,
 requireDiscriminatingNextCheck:true,
 rank:async({candidates})=>{ranks++;
  return candidates.filter(x=>x.id===filter.id
   ||(extra&&x.id===signs.id)).map(x=>x.id);},
 write:async()=>{writes++;return{
  claims:[{...sourceClaim,id:'c'+writes}],
  articlePlan:{leadClaimIds:['c'+writes],distinctionClaimIds:[]},
  nextCheck:'',nextCheckChoices:[]
 };},
 review:async({claims})=>{reviews++;
  return claims.map(c=>decision(c as typeof sourceClaim));}
});
const result=await run(question,false);
assert.equal(result.completeForQuestion,true,
 'actual WHY question has a directly reviewed cause and sufficient task-value');
assert.equal(result.status,'complete');
assert.equal(ranks,1,'no unnecessary new retrieval');
assert.equal(writes,1,'one Writer call, no forced reverse-observation plan');
assert.equal(reviews,1,'one INDEPENDENT review remains mandatory');
assert.equal(result.claims.length,1);
const q2=question+' 应该怎么区分这和其他原因？';
ranks=0;writes=0;reviews=0;
const comparison=await run(q2,true);
assert.equal(comparison.completeForQuestion,false,
 'an EXPLICIT comparison still requires a real differentiator');
assert.ok(comparison.status==='partial'||comparison.status==='no_verified_passages');
assert.equal(comparison.readOnlyCheck,null);
assert.ok(reviews>=1);
let retryCalls=0;
const networkAfterSource=await runAquaDocumentFirstShadow({
 question:q2,historyUser:[],documents:corpus.documents,
 verifiedSnapshots:corpus.verifiedSnapshots,
 requireFourAxis:true,requireTaskEffectProof:true,
 requireEvidenceTaskRelation:true,requireCausalDifferentiation:true,
 requireDiscriminatingNextCheck:true,
 rank:async({candidates})=>candidates.filter(p=>
  p.id===filter.id||p.id===signs.id).map(p=>p.id),
 write:async()=>{retryCalls++;
  if(retryCalls>1)throw Error('AQUA_MODELSCOPE_TRANSPORT_FAILURE');
  return{claims:[sourceClaim],articlePlan:{leadClaimIds:['c1'],
   distinctionClaimIds:[]},nextCheck:'',nextCheckChoices:[]};
 },
 review:async({claims})=>claims.map(c=>decision(c as typeof sourceClaim))
});
assert.equal(retryCalls,2,'the injected retry must actually fail after first audited cause');
assert.equal(networkAfterSource.status,'partial');
assert.equal(networkAfterSource.claims.length,1,
 'failed extra retrieval may NOT erase an independently 4-axis-approved cause');
assert.equal(networkAfterSource.claims[0].id,'c1');
assert.equal(networkAfterSource.completeForQuestion,false,
 'a user explicitly requesting a comparison has not received a comparison');
await assert.rejects(async()=>runAquaDocumentFirstShadow({
 question:q2,historyUser:[],documents:corpus.documents,
 verifiedSnapshots:corpus.verifiedSnapshots,
 requireFourAxis:true,requireTaskEffectProof:true,
 requireEvidenceTaskRelation:true,requireCausalDifferentiation:true,
 requireDiscriminatingNextCheck:true,
 rank:async({candidates})=>candidates.filter(p=>p.id===filter.id).map(p=>p.id),
 write:async()=>{throw Error('AQUA_MODELSCOPE_TRANSPORT_FAILURE')},
 review:async()=>[]
}),/AQUA_MODELSCOPE_TRANSPORT_FAILURE/u,
 'zero reviewed claims cannot become a legitimate answer on model/network failure');
console.log('AQUA_G3_FIRST_ANSWER_EARLY_STOP_AFTER_INDEPENDENT_CAUSE_PASS',
 JSON.stringify({oneAnswerCalls:1,comparisonDoesNotBypassDistinctEvidence:true}));
