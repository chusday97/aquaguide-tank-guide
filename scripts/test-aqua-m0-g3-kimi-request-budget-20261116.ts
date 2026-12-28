/** Deterministic replay of the Kimi 50s+45s + 70s rerank failure.
 * No real API calls. The independent source/epistemic/task gates are
 * unchanged; only the request budget prevents a third expensive model call.
 */
import assert from 'node:assert/strict';
import {createAquaG3KimiBudget,AQUA_G3_KIMI_TOTAL_BUDGET_MS}
 from './aqua-rag-m0-kimi-budget';
import {buildAquaG3DocumentCorpus,projectAquaG3DocumentResponse}
 from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments,runAquaDocumentFirstShadow}
 from './aqua-rag-m0-document-first-shadow';
let current=0;
const budget=createAquaG3KimiBudget(()=>current);
assert.equal(budget.remainingMs(),AQUA_G3_KIMI_TOTAL_BUDGET_MS);
assert.equal(budget.canStartModelCall(),true);
current=50000;
assert.equal(budget.canStartModelCall(),true,'a separate independent Reviewer can start');
current=95000;
assert.equal(budget.canStartModelCall(),false,'no new blind retrieval after 95s');
assert.throws(()=>budget.limitSignal(),/AQUA_G3_KIMI_BUDGET_NO_NEW_CALL/);
const corpus=buildAquaG3DocumentCorpus();
const source=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots)
 .find(p=>p.documentId==='original-atom:public:aqueon:fish-day-night-rest-cause');
assert.ok(source,'genuine audited original English must exist');
const question='为什么鱼缸里一些鱼熄灯后逐渐停下来，白天却又四处游动？';
for(const independentAccepts of [true,false]){
 let clock=0;
 const sessionBudget=createAquaG3KimiBudget(()=>clock);
 let ranks=0,writes=0,reviews=0,callbacks=0;
 const result=await runAquaDocumentFirstShadow({
  question,historyUser:[],documents:corpus.documents,
  verifiedSnapshots:corpus.verifiedSnapshots,
  requireFourAxis:true,requireCausalDifferentiation:true,
  requireDiscriminatingNextCheck:true,
  requireTaskEffectProof:true,requireEvidenceTaskRelation:true,
  rank:async()=>{ranks++;if(ranks>1)throw Error('BUDGET_REGRESSION_SECOND_RANK');
   return[source.id];},
  write:async()=>{writes++;clock=50000;return{
   claims:[{id:'source-original',kind:'observation' as const,
    passageId:source.id,text:'多数水族鱼是昼行性的，白天活动，夜间休息。'}],
   nextCheck:'观察白天活动与晚上休息是否持续变化',
   nextCheckChoices:[],articlePlan:{leadClaimIds:[],distinctionClaimIds:['source-original']}
  };},
  review:async({claims})=>{
   reviews++;clock=95000;
   return claims.map(c=>({
    id:c.id,passageId:c.passageId,
    status:independentAccepts?'supported' as const:'insufficient' as const,
    verifiedRelation:'observation' as const,
    originalSpan:source.text,
    supportAxes:{subject:true,condition:true,relation:independentAccepts,
     conclusion:independentAccepts},
    questionRelevance:true,
    reason:independentAccepts?'sourced general pattern only':'no original subject relation'
   }));
  },
  onAuditedAttempt:audit=>{
   callbacks++;
   assert.equal(audit.attempt,1);
   assert.equal(audit.reviewed.length,1);
   assert.equal(audit.reviewed[0].sourceId,source.id);
   assert.equal(audit.approved.length,independentAccepts?1:0);
  },
  shouldContinueAfterAuditedAttempt:()=>sessionBudget.canStartModelCall()
 });
 assert.equal(ranks,1);
 assert.equal(writes,1);
 assert.equal(reviews,1,'reviewer remains independent and mandatory');
 assert.equal(callbacks,1);
 assert.equal(result.completeForQuestion,false);
 if(independentAccepts){
  assert.equal(result.status,'partial','supported general facts do not become a confirmed cause');
  assert.equal(result.claims.length,1);
  assert.equal(result.taskQuality?.level,'bounded_explanation');
  assert.ok(projectAquaG3DocumentResponse(result)?.sources.some(s=>s.id===source.documentId),
   'the publisher-backed partial remains available');
 }else{
  assert.equal(result.status,'no_verified_passages');
  assert.equal(result.claims.length,0,'an unapproved Writer claim is never exposed');
  assert.equal(projectAquaG3DocumentResponse(result),null);
 }
 console.log('AQUA_KIMI_BUDGET_REVIEW_GATE_CASE',JSON.stringify({
  independentAccepts,modelCallsSimulated:ranks+writes+reviews,
  status:result.status,complete:result.completeForQuestion,
  sourceClaimsVisible:result.claims.length,elapsedMs:clock
 }));
}
console.log('AQUA_G3_KIMI_REQUEST_BUDGET_AND_INDEPENDENT_REVIEW_PASS');
