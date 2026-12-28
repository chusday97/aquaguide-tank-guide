import assert from 'node:assert/strict';
import {buildAquaG3DocumentCorpus,projectAquaG3DocumentResponse}
 from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments,runAquaDocumentFirstShadow}
 from './aqua-rag-m0-document-first-shadow';
const corpus=buildAquaG3DocumentCorpus();
const p=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots)
 .find(x=>x.documentId==='original-atom:public:buceplant:newplant-translucent-melting-cause');
assert.ok(p,'existing independently audited original must be read from REAL corpus');
const q='我刚买的水草叶子有些透光，放进鱼缸还没一周，这是怎么回事？';
let ranks=0,writer=0,review=0;
const result=await runAquaDocumentFirstShadow({
 question:q,historyUser:[],documents:corpus.documents,
 verifiedSnapshots:corpus.verifiedSnapshots,requireFourAxis:true,
 requireCausalDifferentiation:true,
 rank:async()=>{
  ranks++;
  assert.equal(ranks,1,
   'modality-only rejection on a relevant ORIGINAL must repair the same source before choosing unrelated sources');
  return[p.id];
 },
 write:async args=>{
  writer++;
  if(writer===1)return{claims:[{id:'c1',passageId:p.id,kind:'observation',
    text:'新入缸水草叶片变透明通常是融叶迹象，而不是缺氮。'}],
   nextCheck:'观察叶片变透明的范围',
   articlePlan:{leadClaimIds:['c1'],distinctionClaimIds:[]}};
  assert.ok(args.passages.some(x=>x.id===p.id),
   'the same authentic English original must remain available to repair Writer');
  assert.ok(args.rejectedReasons.some(r=>r.includes('publisher_modality_not_strong_enough_for_claim')),
   'Writer must receive concrete deterministic modality rejection reason');
  return{claims:[{id:'c2',passageId:p.id,kind:'observation',
    text:'新入缸水草叶片发黄或半透明，更可能是融叶的迹象，而不是缺氮。'}],
   nextCheck:'观察叶片变透明的范围',
   articlePlan:{leadClaimIds:[],distinctionClaimIds:['c2']}};
 },
 review:async ({claims})=>{
  review++;
  return claims.map(c=>({
   id:c.id,passageId:c.passageId,status:'supported',
   verifiedRelation:'observation' as const,questionRelevance:true,
   originalSpan:p.text,
   supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
   reason:'Exact source says most likely sign of melting, not nitrogen deficiency'
  }));
 }
});
assert.equal(ranks,1);
assert.equal(writer,1,'source-bound quantifier correction must not need another Writer call');
assert.equal(review,2);
assert.equal(result.claims.length,1);
assert.ok(result.rejected.some(x=>x.reason==='publisher_modality_not_strong_enough_for_claim'));
assert.match(projectAquaG3DocumentResponse(result)?.text??'',/可能是融叶迹象/u);
assert.doesNotMatch(projectAquaG3DocumentResponse(result)?.text??'',/通常/u);
assert.equal(result.completeForQuestion,false,
 'a sign of melting is not proof of the underlying biological mechanism; cannot be labeled complete WHY');
console.log('AQUA_G3_REAL_ENGLISH_MODALITY_REPAIR_SAME_SOURCE_PASS',
 JSON.stringify({ranks,writer,review,final:projectAquaG3DocumentResponse(result)?.text}));
