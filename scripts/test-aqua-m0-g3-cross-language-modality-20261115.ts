import assert from 'node:assert/strict';
import {auditAquaDocumentDecisions,indexAquaOriginalDocuments}
 from './aqua-rag-m0-document-first-shadow';
import {buildAquaG3DocumentCorpus} from './aqua-rag-m0-document-first-runtime';
const corpus=buildAquaG3DocumentCorpus();
const passages=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots);
const aqueous=passages.find(p=>p.text.includes('cloudy water can occur because beneficial bacteria'));
const daytime=passages.find(p=>p.text.includes('Most aquarium fish are diurnal'));
assert.ok(aqueous&&daytime);
const question='新开的鱼缸水泛白怎么回事？';
const claims=[
 {id:'high-probability',passageId:aqueous.id,kind:'cause' as const,
  text:'新鱼缸水泛白通常是因为有益细菌还没有建立好。'},
 {id:'bounded-possibility',passageId:aqueous.id,kind:'cause' as const,
  text:'新鱼缸水泛白可能是因为有益细菌还没有建立好。'},
];
const decisions=claims.map(c=>({
 id:c.id,passageId:c.passageId,status:'supported' as const,
 verifiedRelation:'cause' as const,originalSpan:aqueous.text,
 supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
 reason:'Reviewer accepted candidate'}));
const audited=auditAquaDocumentDecisions(claims,decisions,[aqueous],true,
 {question,historyUser:[]});
console.log('AQUA_G3_MODALITY_AUDIT',JSON.stringify(audited));
assert.ok(audited.rejected.some(c=>c.claimId==='high-probability'),
 'English CAN occur must not certify Chinese USUALLY is caused by');
assert.ok(audited.accepted.some(c=>c.id==='bounded-possibility'),
 'same real English original still supports Chinese MAY be caused by');
const general=auditAquaDocumentDecisions([
 {id:'most-fish',passageId:daytime.id,kind:'observation',
  text:'大多数水族鱼白天活动，夜间休息。'},
],[{id:'most-fish',passageId:daytime.id,status:'supported',
 verifiedRelation:'observation',originalSpan:daytime.text,
 supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
 reason:'publisher quantifies most'}],[daytime],true,
 {question:'鱼白天活动晚上停下来，为什么？',historyUser:[]});
assert.equal(general.rejected.length,0,'original MOST must retain its actual scope');
console.log('AQUA_G3_CROSS_LANGUAGE_MODALITY_SCOPE_POSITIVE_NEGATIVE_PASS');
