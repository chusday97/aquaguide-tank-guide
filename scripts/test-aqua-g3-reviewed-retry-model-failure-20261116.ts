/** Regression: a failing second ModelScope call must preserve only the
 * independently approved first-pass source content, never complete the task.
 * No API call and no source-to-answer fixture map. */
import assert from 'node:assert/strict';
import {buildAquaG3DocumentCorpus} from './aqua-rag-m0-document-first-runtime';
import {runAquaDocumentFirstShadow,indexAquaOriginalDocuments,
 type AquaDocumentDecision} from './aqua-rag-m0-document-first-shadow';

const corpus=buildAquaG3DocumentCorpus();
const passage=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots)
 .find(p=>p.documentId==='original-atom:public:aquariumcoop:filter-efficiency-debris');
assert.ok(passage,'reviewed publisher source must exist');
const question='我的鱼缸过滤器积了碎屑，出水比以前弱，为什么？';
const approvedClaim={id:'first',kind:'cause' as const,passageId:passage.id,
 text:'过滤器会收集碎屑，当碎屑持续积累且没有清理时，工作效率可能下降。'};
const reviewer=(args:{claims:readonly {id:string;passageId:string}[]}):AquaDocumentDecision[]=>
 args.claims.map(c=>({id:c.id,passageId:c.passageId,
  originalSpan:passage.text,status:'supported',verifiedRelation:'cause',
  supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
  questionRelevance:true,reason:'independently reviewed literal publisher original'}));

let writes=0, reviews=0, ranks=0;
const partial=await runAquaDocumentFirstShadow({
 question,historyUser:[],documents:corpus.documents,
 verifiedSnapshots:corpus.verifiedSnapshots,
 requireFourAxis:true,requireDiscriminatingNextCheck:true,
 rank:async()=>{ranks++;return[passage.id];},
 write:async()=>{writes++;if(writes===2)throw Error('AQUA_MODELSCOPE_HTTP_503');
  return{claims:[approvedClaim],nextCheck:''};},
 review:async args=>{reviews++;return reviewer(args);}
});
assert.equal(writes,2);
assert.equal(reviews,1,'never approve a missing second model response');
assert.equal(ranks,1,'do not repeat retrieval when repairing the same source');
assert.equal(partial.status,'partial');
assert.equal(partial.completeForQuestion,false);
assert.equal(partial.claims.length,1);
assert.equal(partial.claims[0].id,'first');
assert.ok(partial.rejected.some(x=>x.reason==='audited_retry_model_failed'));
assert.match(partial.answer,/碎屑/u);
assert.equal(partial.readOnlyCheck,null);

for(const fail of ['AQUA_MODELSCOPE_HTTP_503','INTERNAL_BUG']){
 let calls=0;
 await assert.rejects(runAquaDocumentFirstShadow({
  question,historyUser:[],documents:corpus.documents,
  verifiedSnapshots:corpus.verifiedSnapshots,requireFourAxis:true,
  rank:async()=>[passage.id],
  write:async()=>{calls++;throw Error(fail);},
  review:async args=>reviewer(args)
 }),new RegExp(fail));
 assert.equal(calls,1,'first failed pass must not spawn repeat model calls');
}
console.log('AQUA_G3_RETRY_FAILURE_PRESERVES_REVIEWED_PARTIAL PASS',
 JSON.stringify({ranks,writes,reviews,approved:partial.claims.length,
 complete:partial.completeForQuestion,status:partial.status}));
