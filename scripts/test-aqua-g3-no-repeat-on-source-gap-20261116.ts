/** Verify that the strict G3 answer engine cannot regenerate new
 * 'evidence' from an exhausted Publisher passage to fill a next-check gap.
 * The test's Writer/Reviewer stubs ONLY exercise control flow; actual
 * scientific correctness requires live original-source/ModelScope QA. */
import assert from 'node:assert/strict';
import {buildAquaG3DocumentCorpus} from './aqua-rag-m0-document-first-runtime';
import {runAquaDocumentFirstShadow,indexAquaOriginalDocuments}
 from './aqua-rag-m0-document-first-shadow';

const corpus=buildAquaG3DocumentCorpus();
const source=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots)
 .find(p=>p.documentId==='original-atom:public:aquariumcoop:filter-efficiency-debris');
assert.ok(source);
assert.match(source.text,/no longer work as efficiently/u);
assert.doesNotMatch(source.text,/outlet|flow rate|water flow|water pressure/iu,
 'source does not directly assert a flow-rate outcome');
const q='鱼缸过滤器里积了碎屑，出水口水流变弱，为什么？';
let ranks=0,writes=0,reviews=0;
const seen=[];
const result=await runAquaDocumentFirstShadow({
 question:q,historyUser:[],documents:corpus.documents,
 verifiedSnapshots:corpus.verifiedSnapshots,
 requireFourAxis:true,requireTaskEffectProof:true,
 requireCausalDifferentiation:true,requireDiscriminatingNextCheck:true,
 requireEvidenceTaskRelation:true,
 rank:async()=>{ranks++;return[source.id];},
 write:async()=>{
  writes++;
  return{claims:[{id:'sourced-general-efficiency',passageId:source.id,
    kind:'cause' as const,
    text:'过滤器会收集碎屑，如果不清理，过滤效率可能下降。'}],
   articlePlan:{leadClaimIds:['sourced-general-efficiency'],distinctionClaimIds:[]},
   nextCheck:'观察出水口水流是否变弱',nextCheckChoices:[]};
 },
 review:async({claims})=>{
  reviews++;
  return claims.map(c=>({id:c.id,passageId:c.passageId,
   status:'supported' as const,verifiedRelation:'cause' as const,
   originalSpan:source.text,
   questionRelevance:true,
   supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
   // The original relates filter efficiency to debris; it does not prove
   // the USER's stated visible outlet flow reduction.
   taskEffectProof:{relation:'generic_background' as const,
    questionFocusQuote:'出水口水流变弱',
    originalEffectQuote:'no longer work as efficiently'},
   reason:'general efficiency source, not a direct outlet-flow claim'}));
 },
 onAuditedAttempt:x=>seen.push(x)
});
assert.equal(ranks,1,'no broad rerank for the same approved but exhausted snippet');
assert.equal(writes,1,'no repeat Writer solely to invent a distinguishing next check');
assert.equal(reviews,1,'independent first four-axis Review remains compulsory');
assert.equal(seen.length,1);
assert.equal(seen[0].taskComplete,false);
assert.equal(seen[0].nextCheckAdmitted,false);
assert.equal(result.status,'partial');
assert.equal(result.completeForQuestion,false);
assert.equal(result.claims.length,1,'approved general evidence retained');
assert.equal(result.sourceGapReason,'exhausted_selected_source_no_discriminator');
assert.deepEqual(result.rejected,[],
 'lack of a discriminating source is a task gap, not a rejected claim');
assert.equal(result.readOnlyCheck,null);
assert.doesNotMatch(result.answer,/出水口|水流变弱/u,
 'unsupported outlet-flow explanation must not appear as Publisher truth');
console.log('AQUA_G3_NO_UNGROUNDED_SECOND_WRITER_SOURCE_GAP_PASS',
 JSON.stringify({ranks,writes,reviews,status:result.status,
  complete:result.completeForQuestion,source:source.documentId}));
