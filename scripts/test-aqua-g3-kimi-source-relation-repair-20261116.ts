/** Proof: a source-reviewed but wrongly CAUSAL general-pattern claim
 * cannot be promoted as cause; instead retry ONLY the original source's
 * bounded observational clause with a NEW independent 4-axis review.
 * No preset answer, source replacement, or physical-action permission.
 */
import assert from 'node:assert/strict';
import {buildAquaG3DocumentCorpus,projectAquaG3DocumentResponse}
 from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments,runAquaDocumentFirstShadow}
 from './aqua-rag-m0-document-first-shadow';
const corpus=buildAquaG3DocumentCorpus();
const original=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots)
 .find(x=>x.documentId==='original-atom:public:aqueon:fish-day-night-rest-cause');
assert.ok(original);
const question='为什么鱼缸里的鱼熄灯后会停止游动，而天亮后又活动？';
for(const reviewerInitiallyApproved of [true,false]){
 let ranks=0,writes=0,reviews=0;
 const row=await runAquaDocumentFirstShadow({
  question,historyUser:[],documents:corpus.documents,
  verifiedSnapshots:corpus.verifiedSnapshots,
  requireFourAxis:true,requireTaskEffectProof:true,
  requireCausalDifferentiation:true,requireDiscriminatingNextCheck:true,
  requireEvidenceTaskRelation:true,
  rank:async()=>{ranks++;return ranks===1?[original.id]:[];},
  write:async()=>{
   writes++;
   return{claims:[{id:'general-oversold',passageId:original.id,
    kind:'cause' as const,
    text:'多数水族鱼是昼行性的，也就是白天四处活动、夜晚休息，所以这条鱼熄灯后肯定正常。'}],
    nextCheck:'观察鱼白天活动晚上休息是否持续变化',
    nextCheckChoices:[],articlePlan:{leadClaimIds:['general-oversold'],
     distinctionClaimIds:[]}};
  },
  review:async({claims})=>{
   reviews++;
   return claims.map(c=>({
    id:c.id,passageId:c.passageId,
    status:(reviewerInitiallyApproved?'supported':'insufficient') as
     'supported'|'insufficient',
    verifiedRelation:(c.kind==='observation'?'observation':'cause') as
     'observation'|'cause',
    originalSpan:original.text,questionRelevance:true,
    supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
    reason:reviewerInitiallyApproved?'reviewed original: general pattern'
     :'NLI reviewer did not support text',
    taskEffectProof:{relation:'generic_background' as const,
     questionFocusQuote:'熄灯后会停止游动',
     originalEffectQuote:'they move about during the day and rest at night'}
   }));
  }
 });
 if(reviewerInitiallyApproved){
  assert.equal(ranks,1,'no second broad ranking for a recoverable same-source pattern');
  assert.equal(writes,1,'no second Kimi Writer for a deterministic safe bounded clause');
  assert.equal(reviews,2,'bounded clause MUST undergo fresh independent review');
  assert.equal(row.status,'partial');
  assert.equal(row.completeForQuestion,false);
  assert.equal(row.claims.length,1);
  assert.equal(row.claims[0].kind,'observation','general pattern cannot be source CAUSE');
  assert.ok(!row.claims[0].text.includes('所以'),
   'unreviewed individual inference must be removed before fresh review');
  const shown=projectAquaG3DocumentResponse(row);
  assert.ok(shown?.text.includes('一般规律'));
  assert.ok(shown?.sources.some(x=>x.id===original.documentId));
 }else{
  assert.equal(reviews,1,'an independently rejected claim cannot get automatic rewrite authority');
  assert.equal(row.claims.length,0);
  assert.equal(projectAquaG3DocumentResponse(row),null);
 }
 console.log('AQUA_KIMI_RELATION_SAME_SOURCE_REVIEW_CASE',JSON.stringify({
  reviewerInitiallyApproved,ranks,writes,reviews,status:row.status,
  approvedClaims:row.claims.map(c=>({kind:c.kind,id:c.id})),
  complete:row.completeForQuestion
 }));
}
console.log('AQUA_KIMI_REVIEWER_SOURCE_RELATION_REPAIR_WITH_FOUR_AXIS_PASS');
