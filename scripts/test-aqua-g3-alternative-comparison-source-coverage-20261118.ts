/** Source-backed two-alternative task completeness regression.
 * Uses real SHA-checked Publisher original passages with INJECTED reviewer
 * verdicts strictly for deterministic negative gating. This is NOT a real
 * model/clinical acceptance and contributes no runtime canned answer. */
import assert from 'node:assert/strict';
import {buildAquaG3DocumentCorpus,projectAquaG3DocumentResponse}
 from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments,runAquaDocumentFirstShadow}
 from './aqua-rag-m0-document-first-shadow';
import {aquaG3AsksAlternativeContrast}
 from './aqua-rag-m0-discriminating-next-check';
const corpus=buildAquaG3DocumentCorpus();
const passages=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots);
const dust=passages.find(p=>p.documentId==='publisher-capture:seachem-dust-settle');
const bacteria=passages.find(p=>p.documentId==='publisher-capture:aqueon-old');
assert.ok(dust&&bacteria);
const q='鱼缸水里底砂粉尘与细菌性乳白浑水有哪些可见区别？';
assert.equal(aquaG3AsksAlternativeContrast(q),true);
assert.equal(aquaG3AsksAlternativeContrast('过滤器为什么效率变差，能观察什么？'),false);
let reviewed=0;
const one=await runAquaDocumentFirstShadow({
 question:q,historyUser:[],documents:corpus.documents,
 verifiedSnapshots:corpus.verifiedSnapshots,requireFourAxis:true,
 requireCausalDifferentiation:false,
 rank:async()=>[dust.id],
 write:async()=>({claims:[{id:'dust-source',passageId:dust.id,
  kind:'condition',text:'底砂或滤材粉尘可能使水变浑，通常几个小时后会自然沉降。'}],
  nextCheck:''}),
 review:async({claims})=>{
  reviewed++;
  return claims.map(c=>({id:c.id,passageId:c.passageId,
   status:'supported' as const,verifiedRelation:'condition' as const,
   originalSpan:dust.text,
   questionRelevance:true,
   supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
   reason:'injected four-axis decision for an adversarial product task ONLY'}));
 }
});
assert.ok(reviewed>=1);
assert.equal(one.completeForQuestion,false,
 'one source must never satisfy a question comparing two alternatives');
assert.equal(one.status,'partial');
const view=projectAquaG3DocumentResponse(one);
assert.ok(view,'reviewed partial publisher fact should remain visible');
assert.match(view.text,/PARTIAL/u);
assert.match(view.text,/缺少另一种情况的可见判断依据/u);
assert.equal(view.sources.length,1);
assert.doesNotMatch(view.text,/已确诊|肯定|必须换水|立即清洗/u);
console.log('AQUA_G3_TWO_ALTERNATIVES_SINGLE_VERIFIED_SOURCE_STAYS_PARTIAL_PASS');
