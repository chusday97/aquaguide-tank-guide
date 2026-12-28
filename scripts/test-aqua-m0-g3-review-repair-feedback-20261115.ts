/** Generic source-rejection feedback reaches the second writer unchanged
 * in meaning but never grants source or action permission. Test fixtures only. */
import assert from 'node:assert/strict';
import {buildAquaG3DocumentCorpus,projectAquaG3DocumentResponse}
 from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments,runAquaDocumentFirstShadow,
 type AquaDocumentClaim,type AquaDocumentDecision}
 from './aqua-rag-m0-document-first-shadow';
const corpus=buildAquaG3DocumentCorpus();
const publisher=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots)
 .find(x=>x.text.includes('cloudy water can occur because beneficial bacteria'));
assert.ok(publisher);
let writers=0,rankers=0;
const question='新搭的鱼缸里的水泛白，为什么会出现这种现象？';
const result=await runAquaDocumentFirstShadow({
 question,historyUser:[],documents:corpus.documents,
 verifiedSnapshots:corpus.verifiedSnapshots,requireFourAxis:true,
 rank:async()=>{rankers++;return[publisher.id]},
 write:async args=>{
  writers++;
  if(writers===1)return{claims:[{
   id:'bad-independent-diagnosis',passageId:publisher.id,kind:'cause',
   text:'过滤器马达损坏是因为新缸水泛白。'
  }]};
  assert.ok(args.rejectedReasons.some(reason=>reason.includes('马达损坏')),
   'independent NLI reviewer concrete reason must reach repair writer');
  return{claims:[{
   id:'good-source-cause',passageId:publisher.id,kind:'cause',
   text:'新鱼缸水浑浊可能是因为有益细菌尚未建立。'
  }],nextCheck:'观察水泛白是否持续或变化'};
 },
 review:async args=>args.claims.map((c):AquaDocumentDecision=>({
  id:c.id,passageId:c.passageId,
  status:c.id==='good-source-cause'?'supported':'insufficient',
  verifiedRelation:c.id==='good-source-cause'?'cause':'none',
  originalSpan:publisher.text,
  supportAxes:{subject:c.id==='good-source-cause',condition:c.id==='good-source-cause',
   relation:c.id==='good-source-cause',conclusion:c.id==='good-source-cause'},
  reason:c.id==='good-source-cause'?'原文明确支持新缸浑浊的一般原因':
   '英文原文完全没有过滤器马达损坏的事实，马达损坏是额外的个体判断。',
 }))
});
assert.equal(rankers,1);
assert.equal(writers,2);
assert.equal(result.status,'complete');
assert.equal(result.rejected.length,1);
assert.equal(result.claims.length,1);
assert.equal(result.claims[0].id,'good-source-cause');
const rendered=projectAquaG3DocumentResponse(result);
assert.ok(rendered?.text.includes('有益细菌尚未建立'));
assert.ok(!rendered?.text.includes('马达损坏'));
console.log('AQUA_G3_REVIEW_REASONS_TO_REPAIR_WRITER_COMPLETE_PASS');
