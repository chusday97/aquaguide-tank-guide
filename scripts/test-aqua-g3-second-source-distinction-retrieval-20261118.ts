/** P0 red/green: a FIRST reviewed cause with no admitted differentiator
 * must not suppress a SECOND bounded search over other publisher SHA-verified
 * originals. Uses actual general corpus + injected model choices ONLY in test.
 * Never provides canned response/facts/IDs to the production Writer. */
import assert from 'node:assert/strict';
import {buildAquaG3DocumentCorpus} from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments,runAquaDocumentFirstShadow}
 from './aqua-rag-m0-document-first-shadow';
const corpus=buildAquaG3DocumentCorpus();
const passages=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots);
const cause=passages.find(p=>p.documentId==='publisher-capture:coop-cloudy-particles');
const contrast=passages.find(p=>p.documentId==='publisher-capture:seachem-dust-settle');
assert.ok(cause&&contrast);
const question='鱼缸里能看到细小颗粒和浑浊，可能是什么来源，怎样找到真正不同的可见结果？';
const rankCalls:Array<{attempt:number;missing:string;candidates:number}>=[],seenRankIds:string[]=[];
let writerCalls=0,reviewCalls=0;
const result=await runAquaDocumentFirstShadow({
 question,historyUser:[],documents:corpus.documents,
 verifiedSnapshots:corpus.verifiedSnapshots,requireFourAxis:true,
 requireEvidenceTaskRelation:true,requireDiscriminatingNextCheck:true,
 requireCausalDifferentiation:true,
 rank:async ({candidates,gapContext})=>{
  rankCalls.push({attempt:rankCalls.length+1,missing:gapContext?.missing??'other',
   candidates:candidates.length});
  const p=rankCalls.length===1?cause:contrast;
  assert.ok(candidates.some(c=>c.id===p.id),'second search should include unread verified publisher paragraphs');
  seenRankIds.push(p.id);
  return[p.id];
 },
 write:async ({passages,previouslyApproved})=>{
  writerCalls++;
  const p=passages.find(p=>!previouslyApproved.some(c=>c.passageId===p.id));
  return{claims:p?.id===cause.id
   ?[{id:'cause-candidate',passageId:cause.id,kind:'cause' as const,
     text:'如果水里有颗粒，鱼粪、剩余食物或多尘底砂可能导致水浑浊。'}]
   :p?.id===contrast.id
    ?[{id:'different-result',passageId:contrast.id,kind:'condition' as const,
      text:'底砂或滤材粉尘可能使水变浑，通常几小时后会沉降。'}]:[],
   nextCheck:''};
 },
 review:async ({claims,passages})=>{
  reviewCalls++;
  return claims.map(c=>{
   const p=passages.find(x=>x.id===c.passageId);assert.ok(p);
   return{id:c.id,passageId:c.passageId,status:'supported' as const,
    verifiedRelation:c.kind,originalSpan:p.text,
    questionRelevance:true,supportAxes:{
     subject:true,condition:true,relation:true,conclusion:true},
    reason:'injected independent four-axis result; model-NLI NOT evaluated'};
  });
 }
});
console.log('AQUA_P0_RETRIEVAL_FIRST_DIVERGENCE',JSON.stringify({rankCalls,writerCalls,reviewCalls,status:result.status,complete:result.completeForQuestion,gap:result.sourceGapReason,approved:result.claims,rejected:result.rejected,retrievalAttempts:result.retrievalAttempts}));
assert.equal(rankCalls.length,2,
 'missing differentiator must trigger one fresh evidence retrieval, not stop after selected sources');
assert.equal(rankCalls[1].missing,'distinction');
assert.ok(result.sourcePassages.some(p=>p.documentId===contrast.documentId));
assert.equal(result.retrievalAttempts,2);
assert.ok(writerCalls>=2&&reviewCalls>=2);
assert.equal(result.completeForQuestion,false,
 'a second credible source cannot by itself bypass meaningful safe discriminator gates');
console.log('AQUA_G3_BOUNDED_SECOND_PASSAGE_RETRIEVAL_WITH_STRICT_REVIEW_PASS',
 JSON.stringify({rankCalls,writerCalls,reviewCalls,
 sourceDocs:result.sourcePassages.map(p=>p.documentId),
 status:result.status}));
