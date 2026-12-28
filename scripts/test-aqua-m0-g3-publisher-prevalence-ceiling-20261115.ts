import assert from 'node:assert/strict';
import {buildAquaG3DocumentCorpus} from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments,auditAquaDocumentDecisions}
 from './aqua-rag-m0-document-first-shadow';
const c=buildAquaG3DocumentCorpus();
const all=indexAquaOriginalDocuments(c.documents,c.verifiedSnapshots);
const merelyVisible=all.find(x=>x.documentId==='original-atom:public:aquariumcoop:new-plant-translucency');
const qualified=all.find(x=>x.documentId==='original-atom:public:buceplant:newplant-translucent-melting-cause');
assert.ok(merelyVisible&&qualified);
const question='一株刚放进缸里的水草，老叶片越来越透明，但还长嫩芽，这是什么情况？';
const cases=[
 {id:'not-supported-common',passage:merelyVisible,
  text:'新买水草刚入缸时，叶子发黄或透明是常见现象。',expected:false},
 {id:'direct-observation',passage:merelyVisible,
  text:'新买水草刚入缸时可能有叶子发黄或透明。',expected:true},
 {id:'not-supported-typical',passage:merelyVisible,
  text:'新入缸植物的叶片透明是典型表现。',expected:false},
 {id:'qualified-indication',passage:qualified,
  text:'新入缸植物叶片发黄或半透明，很可能是融叶迹象，而非缺氮。',expected:true}
] as const;
for(const candidate of cases){
 const p=candidate.passage;
 const c={id:candidate.id,passageId:p.id,kind:'observation' as const,text:candidate.text};
 const result=auditAquaDocumentDecisions([c],[{
  id:c.id,passageId:p.id,status:'supported' as const,verifiedRelation:'observation' as const,
  originalSpan:p.text,
  supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
  questionRelevance:true,
  reason:'Adversarial independent reviewer incorrectly asserted all-four-axis support'
 }],[p],true,{question,historyUser:[]});
 assert.equal(result.accepted.length,candidate.expected?1:0,
  candidate.id+' source evidence must not silently become unsupported frequency');
 if(!candidate.expected)
  assert.ok(result.rejected.some(x=>x.reason==='publisher_modality_not_strong_enough_for_claim'));
}
console.log('AQUA_G3_REAL_PUBLISHER_CROSS_LANGUAGE_PREVALENCE_CEILING_PASS');
