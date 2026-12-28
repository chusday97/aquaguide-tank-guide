import assert from 'node:assert/strict';
import {buildAquaG3DocumentCorpus,projectAquaG3DocumentResponse} from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments,runAquaDocumentFirstShadow} from './aqua-rag-m0-document-first-shadow';
const q='新放进缸里的水草有些叶片变得透明，但还在长新叶，这是否就能确定是氮肥不足？';
const corpus=buildAquaG3DocumentCorpus();
const p=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots)
 .find(x=>x.text.includes('most likely a sign of melting, not nitrogen deficiency'));
assert.ok(p,'the original Buce Plant English quotation is mandatory');
let writerAttempts=0,reviewCalls=0;
const outcome=await runAquaDocumentFirstShadow({
 question:q,historyUser:[],documents:corpus.documents,
 verifiedSnapshots:corpus.verifiedSnapshots,requireFourAxis:true,
 rank:async()=>[p.id],
 write:async args=>{
  writerAttempts++;
  if(writerAttempts===1)return{claims:[{id:'denial',passageId:p.id,
   kind:'observation',text:'这并不一定是氮肥不足造成的。'}],
   nextCheck:'观察新放进缸里的水草有些叶片变得透明是否持续变化'};
  assert.ok(args.previouslyApproved.some(c=>c.id==='denial'),
   'already admitted claim must remain in scope and not be replaced');
  assert.ok(args.rejectedReasons.some(x=>x.includes('ANSWER_VALUE_GAP')),
   'positive explanation gap must reach writer as non-authorizing feedback');
  return{claims:[{id:'explanation',passageId:p.id,kind:'observation',
   text:'新放进缸的水草叶片透明可能是融叶的迹象，不一定是缺氮。'}],
   nextCheck:''};
 },
 review:async ({claims})=>{
  reviewCalls++;
  return claims.map(c=>({id:c.id,passageId:c.passageId,
   status:'supported',verifiedRelation:'observation',
   originalSpan:p.text,supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
   reason:'exact English sign of melting with conditional scope'}));
 }
});
const visible=projectAquaG3DocumentResponse(outcome);
console.log('AQUA_SOURCE_RESCUE_DIAG',JSON.stringify({status:outcome.status,claims:outcome.claims,rejected:outcome.rejected,attempts:writerAttempts,complete:outcome.completeForQuestion}));
assert.equal(outcome.status,'complete');
assert.equal(outcome.completeForQuestion,true);
assert.equal(writerAttempts,2);
assert.equal(reviewCalls,2);
assert.equal(outcome.rejected.length,0);
assert.equal(outcome.claims.length,2);
assert.ok(visible?.text.includes('融叶')&&visible.text.includes('氮肥不足'));
assert.ok(visible?.sources.some(s=>s.url.includes('buceplant.com')));
console.log('AQUA_G3_SOURCE_POSITIVE_EXPLANATION_WITHOUT_CANNED_ANSWER_PASS',JSON.stringify({
 writerAttempts,reviewCalls,status:outcome.status,text:visible?.text
}));
// A genuinely source-scarce case is allowed to remain partial rather than
// being falsely counted as a complete product-quality answer.
let emptyAttempts=0;
const partial=await runAquaDocumentFirstShadow({
 question:q,historyUser:[],documents:corpus.documents,
 verifiedSnapshots:corpus.verifiedSnapshots,requireFourAxis:true,
 rank:async()=>[p.id],
 write:async()=>{emptyAttempts++;return{claims:[{id:'denial-'+emptyAttempts,passageId:p.id,
  kind:'observation',text:'这并不一定是氮肥不足造成的。'}],nextCheck:''};},
 review:async ({claims})=>claims.map(c=>({id:c.id,passageId:c.passageId,
  status:'supported',verifiedRelation:'observation',
  originalSpan:p.text,supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
  reason:'only a denial survived'}))
});
assert.equal(partial.status,'partial');
assert.equal(partial.completeForQuestion,false);
assert.equal(emptyAttempts,2,'bounded rescue must not run indefinitely');
console.log('AQUA_G3_NO_POSITIVE_FACT_NO_FALSE_COMPLETE_PASS');
