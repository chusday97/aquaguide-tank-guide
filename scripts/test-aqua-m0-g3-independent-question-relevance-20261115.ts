import assert from 'node:assert/strict';
import {buildAquaG3DocumentCorpus} from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments,auditAquaDocumentDecisions}
 from './aqua-rag-m0-document-first-shadow';
const c=buildAquaG3DocumentCorpus();
const docs=indexAquaOriginalDocuments(c.documents,c.verifiedSnapshots);
const water=docs.find(p=>p.documentId==='publisher-capture:petmd-fish-swim-bladder-water');
const plant=docs.find(p=>p.text.includes('most likely a sign of melting, not nitrogen deficiency'));
assert.ok(water&&plant);
const question='我鱼缸里有一条小鱼经常侧翻，过一会儿又能游正，怎么回事？';
const supported=auditAquaDocumentDecisions([{
 id:'environment-cause',passageId:water.id,kind:'cause',
 text:'当水质条件不稳定时，鱼会感到压力，这会干扰鱼鳔的正常工作。'
}], [{
 id:'environment-cause',passageId:water.id,status:'supported',
 verifiedRelation:'cause',originalSpan:water.text,
 supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
 questionRelevance:true,
 reason:'Publisher conditional cause directly explains potential buoyancy-control trouble; this is general, not individual diagnosis.'
}],[water],true,{question,historyUser:[]});
assert.equal(supported.accepted.length,1,
 'literal 2-gram mismatch must not reject semantically relevant independently approved cause');
const unrelated=auditAquaDocumentDecisions([{
 id:'plant-fact',passageId:plant.id,kind:'observation',
 text:'鱼缸新水草叶片透明可能是融叶迹象。'
}],[{
 id:'plant-fact',passageId:plant.id,status:'supported',verifiedRelation:'observation',
 originalSpan:plant.text,supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
 questionRelevance:false,reason:'Source-supported plant fact does not explain fish rolling sideways.'
}],[plant],true,{question,historyUser:[]});
assert.equal(unrelated.accepted.length,0,
 'lexical overlap fish-tank alone must not override independent relevance rejection');
console.log('AQUA_G3_INDEPENDENT_QUESTION_RELEVANCE_POSITIVE_NEGATIVE_PASS');
