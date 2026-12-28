/** Source-isolated generic Reviewer partition: injected adversarial output,
 * not proof of a live model or scientific approval. */
import assert from 'node:assert/strict';
import {buildAquaG3DocumentCorpus} from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments} from './aqua-rag-m0-document-first-shadow';
import {assessAquaG3MultiEvidenceUpdate} from './aqua-rag-m0-cross-turn-evidence';
process.env.AQUA_G3_SOURCE_ISOLATED_REVIEW_CANARY='1';
process.env.AQUA_G3_MULTI_VISIBLE_OUTCOME_AUDIT_CANARY='1';
process.env.AQUA_G3_OUTCOME_RELATION_SECOND_REVIEW_CANARY='1';
const corpus=buildAquaG3DocumentCorpus();
const list=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots);
const docs=['publisher-capture:coop-cloudy-particles','publisher-capture:aqueon-old','publisher-capture:seachem-dust-settle'];
const causes=docs.map(documentId=>{
 const p=list.find(x=>x.documentId===documentId);
 assert.ok(p,documentId);
 return {text:'已四轴审核的通用水体条件事实',passageId:p.id,documentId:p.documentId,
  originalEnglish:p.text,publisher:p.publisher,url:p.url,textSha256:p.textSha256,
  scope:'related_general' as const};
});
let calls=0;
const indices:number[]=[];
const result=await assessAquaG3MultiEvidenceUpdate({
 currentUser:'补充：经过几个小时颗粒少了，水中仍有淡淡白雾。',
 causes,priorUserObservations:[{text:'我的鱼缸灰白色且能看到悬浮细粉。',
  decision:'initial',provenance:'user_only_not_publisher'}],
 generate:async messages=>{
  calls++;
  const request=JSON.parse(messages[1].content);
  assert.equal(request.originalReviewedSources?.length,1,
   'never overload Reviewer with three publishers in one envelope');
  assert.equal(request.originalReviewedSources?.[0]?.index,0);
  return JSON.stringify({decisions:[]});
 },
 onDispositionAudit:x=>indices.push(x.index)
});
assert.equal(calls,3,'one bounded Reviewer invocation per source with rejected rows');
assert.deepEqual(indices,[0,1,2],'preserve original publisher index in audit');
assert.deepEqual(result.map(x=>x.status),['unresolved','unresolved','unresolved']);
assert.deepEqual(result.map(x=>x.cause.documentId),docs);
assert.ok(result.every(x=>!x.comparisonProof&&x.approval==='conservative_no_inference'));
console.log('AQUA_G3_BOUNDED_THREE_SOURCE_REVIEW_NO_FALSE_PROMOTION_PASS',
 JSON.stringify({calls,indices,allUnresolved:true,sourceCount:result.length}));
