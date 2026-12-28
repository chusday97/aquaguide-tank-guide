/** A single accepted source about effect A may not smuggle effect B via
 * a comma "导致..." even when an independent Reviewer is overconfident. */
import assert from 'node:assert/strict';
import {buildAquaG3DocumentCorpus} from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments,runAquaDocumentFirstShadow}
 from './aqua-rag-m0-document-first-shadow';
const corpus=buildAquaG3DocumentCorpus();
const source=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots)
 .find(p=>p.documentId==='original-atom:public:aquariumcoop:filter-efficiency-debris');
assert.ok(source,'must bind exact publisher source, not a fabricated test document');
let writer=0,reviewer=0;
const result=await runAquaDocumentFirstShadow({
 question:'过滤器堆满碎屑后过滤效率明显变差，水看起来也不清澈，能解释原因吗？',
 historyUser:[],documents:corpus.documents,verifiedSnapshots:corpus.verifiedSnapshots,
 requireFourAxis:true,
 rank:async()=>[source.id],
 write:async()=>{
  writer++;
  return {claims:[{
   id:'c1',passageId:source.id,kind:'cause' as const,
   text:'如果过滤器堆积太多碎屑，过滤效率可能下降，导致水变得不清澈。'
  }],nextCheck:''};
 },
 review:async({claims})=>{
  reviewer++;
  // Intentionally optimistic reviewer to stress the structural boundary.
  return claims.map(c=>({
   id:c.id,passageId:c.passageId,status:'supported' as const,
   verifiedRelation:'cause' as const,originalSpan:source.text,
   supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
   questionRelevance:true,reason:'synthetic over-confident review: DO NOT TRUST'
  }));
 }
});
assert.ok(writer>=1&&writer<=2,'existing G3 loop may perform one bounded repair attempt');
assert.ok(reviewer>=1&&reviewer<=2,'each Writer attempt still requires separate Reviewer');
assert.equal(result.claims.length,1,'safe first clause must survive');
assert.match(result.claims[0].text,/过滤效率可能下降/);
assert.doesNotMatch(result.claims[0].text,/水变得不清澈/);
assert.ok(result.rejected.some(d=>d.reason===
 'elliptical_derived_effect_not_standalone_source_fact'),
 'unsourced comma consequence must remain excluded despite reviewer false positive');
console.log('AQUA_G3_COMMA_CAUSAL_CHAIN_EXTRA_EFFECT_FAIL_CLOSED_PASS');
